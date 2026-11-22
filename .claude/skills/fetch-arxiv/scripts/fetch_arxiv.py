#!/usr/bin/env python3
"""
fetch_arxiv.py - Fetch arXiv papers as Markdown and archive them under raw/papers/.

Usage (run from the repo root):
    python .claude/skills/fetch-arxiv/scripts/fetch_arxiv.py --chapter <unit> <arxiv url or id> [...]
    python .claude/skills/fetch-arxiv/scripts/fetch_arxiv.py --chapter 02-tools-and-harness --dry-run 2302.04761
    python .claude/skills/fetch-arxiv/scripts/fetch_arxiv.py --chapter 02-tools-and-harness --pdf 2305.11554

<unit> is the unit folder name used in notes/, e.g. 02-tools-and-harness.

Sources, in order:
    1. ar5iv HTML, then arxiv.org/html  -> clean Markdown with figures
    2. arxiv.org/pdf + poppler          -> used when there is no HTML, when the
                                           HTML looks truncated (no bibliography),
                                           or when --pdf is given

For each paper it writes raw/papers/{chapter}/{year}_{slug}/:
    paper.pdf     original PDF (always downloaded)
    paper.html    raw HTML (only when the HTML source was used)
    paper.md      Markdown with an arXiv header
    images/       figures (HTML: <figure> images; PDF: embedded raster images)
    figures.json  figure index with captions

Requires:
    HTML path: beautifulsoup4, markdownify  (pip install beautifulsoup4 markdownify)
    PDF path:  poppler (pdftotext, pdfimages)  (brew install poppler)
"""

import argparse
import glob
import json
import os
import re
import shutil
import subprocess
import sys
import urllib.error
import urllib.request
import xml.etree.ElementTree as ET
from urllib.parse import urljoin

UA = {"User-Agent": "Mozilla/5.0 (fetch-arxiv)"}
OUT_ROOT = os.path.join("raw", "papers")
CHAPTER_RE = re.compile(r"^\d{2}-[a-z0-9]+(-[a-z0-9]+)*$")


def extract_id(arg):
    m = re.search(r"(\d{4}\.\d{4,5})(v\d+)?", arg)
    if not m:
        raise ValueError(f"cannot find an arXiv ID in: {arg}")
    return m.group(1)


def get(url, timeout=60):
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        return resp.geturl(), resp.read()


def slugify(title):
    s = re.sub(r"[^a-z0-9]+", "-", title.lower()).strip("-")
    return s[:55].rstrip("-")


# ---------- metadata ----------

def api_title(paper_id):
    _, data = get(f"https://export.arxiv.org/api/query?id_list={paper_id}", timeout=30)
    ns = {"a": "http://www.w3.org/2005/Atom"}
    entry = ET.fromstring(data).find("a:entry", ns)
    title = entry.findtext("a:title", default="", namespaces=ns) if entry is not None else ""
    title = re.sub(r"\s+", " ", title).strip()
    if not title or title.lower() == "error":
        raise RuntimeError(f"arXiv API has no entry for {paper_id}")
    return title


# ---------- HTML path ----------

def fetch_html(paper_id):
    sources = [
        f"https://ar5iv.labs.arxiv.org/html/{paper_id}",
        f"https://arxiv.org/html/{paper_id}",
    ]
    for url in sources:
        try:
            final_url, data = get(url)
        except (urllib.error.URLError, OSError) as e:
            print(f"  WARN: {url}: {e}", file=sys.stderr)
            continue
        html = data.decode("utf-8", errors="replace")
        # ar5iv redirects to arxiv.org/abs when it has no rendering
        if "/abs/" in final_url or "<article" not in html:
            print(f"  WARN: {url}: no HTML rendering", file=sys.stderr)
            continue
        # ar5iv sometimes stops converting part-way; a complete render ends with a bibliography
        if "ltx_bibliography" not in html:
            print(f"  WARN: {url}: HTML looks truncated (no bibliography)", file=sys.stderr)
            continue
        return final_url, html
    return None, None


def clean_title(soup):
    h1 = soup.find("h1")
    if not h1:
        return None
    for tag in h1.find_all(["sup", "a", "annotation", "annotation-xml"]):
        tag.decompose()
    for br in h1.find_all("br"):
        br.replace_with(" ")
    return re.sub(r"\s+", " ", h1.get_text("")).strip()


def download_figures(soup, base_url, paper_dir):
    images_dir = os.path.join(paper_dir, "images")
    os.makedirs(images_dir, exist_ok=True)
    manifest = []
    # ltx_table figures are tables, not images
    figures = [
        f for f in soup.find_all("figure")
        if not f.find_parent("figure") and "ltx_table" not in (f.get("class") or [])
    ]
    for i, fig in enumerate(figures, 1):
        # ar5iv embeds SVG figures as <object data=...>, raster ones as <img src=...>
        node = fig.find(lambda t: (t.name == "img" and t.get("src", "").split(":")[0] != "data")
                        or (t.name == "object" and t.get("data")))
        if node is None:
            continue
        url = urljoin(base_url, node.get("src") or node.get("data"))
        m = re.search(r"\.(png|jpe?g|svg|gif|webp)(\?.*)?$", url, re.I)
        filename = f"fig{i:02d}.{m.group(1).lower() if m else 'png'}"
        cap = fig.find("figcaption")
        caption = re.sub(r"\s+", " ", cap.get_text(" ")).strip() if cap else ""
        try:
            _, data = get(url, timeout=30)
            with open(os.path.join(images_dir, filename), "wb") as f:
                f.write(data)
            manifest.append({"index": i, "file": filename, "caption": caption})
        except (urllib.error.URLError, OSError) as e:
            print(f"  WARN: figure {i}: {url}: {e}", file=sys.stderr)
    with open(os.path.join(paper_dir, "figures.json"), "w", encoding="utf-8") as f:
        json.dump(manifest, f, ensure_ascii=False, indent=2)
    return len(manifest), len(figures)


def html_to_markdown(soup):
    from markdownify import markdownify as md
    article = soup.find("article") or soup.find("body") or soup
    for tag in article.find_all(["script", "style", "nav"]):
        tag.decompose()
    return md(str(article), heading_style="ATX", strip=["script", "style"])


# ---------- PDF path ----------

def need_poppler():
    missing = [t for t in ("pdftotext", "pdfimages") if not shutil.which(t)]
    if missing:
        raise RuntimeError(f"PDF conversion needs poppler ({', '.join(missing)} not found); "
                           "install it with `brew install poppler`")


def download_pdf(paper_id, paper_dir):
    _, data = get(f"https://arxiv.org/pdf/{paper_id}", timeout=120)
    if not data.startswith(b"%PDF"):
        raise RuntimeError(f"arxiv.org/pdf/{paper_id} did not return a PDF")
    path = os.path.join(paper_dir, "paper.pdf")
    with open(path, "wb") as f:
        f.write(data)
    return path


CAPTION_RE = re.compile(r"^(Figure|Fig\.)\s*(\d+)\s*[:.|]\s*(.*)", re.I)


def pdf_to_markdown(pdf_path):
    """Plain-text conversion: one '## Page N' section per page, paragraphs reflowed."""
    text = subprocess.run(["pdftotext", "-enc", "UTF-8", pdf_path, "-"],
                          check=True, capture_output=True, text=True).stdout
    pages = text.split("\f")
    out, captions = [], {}
    for n, page in enumerate(pages, 1):
        if not page.strip():
            continue
        paras = []
        for block in re.split(r"\n\s*\n", page):
            lines = [l.strip() for l in block.splitlines() if l.strip()]
            if not lines:
                continue
            para = " ".join(lines)
            para = re.sub(r"(\w)- (\w)", r"\1\2", para)  # undo end-of-line hyphenation
            m = CAPTION_RE.match(para)
            if m and m.group(2) not in captions:
                captions[m.group(2)] = {"figure": int(m.group(2)), "page": n,
                                        "caption": para}
            paras.append(para)
        out.append(f"## Page {n}\n\n" + "\n\n".join(paras))
    return "\n\n".join(out) + "\n", sorted(captions.values(), key=lambda c: c["figure"])


def pdf_images(pdf_path, paper_dir, captions):
    images_dir = os.path.join(paper_dir, "images")
    os.makedirs(images_dir, exist_ok=True)
    # -p adds the page number to each file name: img-<page>-<n>.png
    subprocess.run(["pdfimages", "-png", "-p", pdf_path, os.path.join(images_dir, "img")],
                   check=True, capture_output=True)
    files = []
    for path in sorted(glob.glob(os.path.join(images_dir, "img-*.png"))):
        # drop tiny images (logos, icons, masks)
        if os.path.getsize(path) < 5_000:
            os.remove(path)
            continue
        m = re.match(r"img-(\d+)-(\d+)\.png", os.path.basename(path))
        files.append({"file": os.path.basename(path), "page": int(m.group(1)) if m else None})
    manifest = {
        "source": "pdf",
        "note": "Images are embedded raster images from the PDF; vector figures are not "
                "extracted. Read paper.pdf at the listed page to see a figure.",
        "captions": captions,
        "images": files,
    }
    with open(os.path.join(paper_dir, "figures.json"), "w", encoding="utf-8") as f:
        json.dump(manifest, f, ensure_ascii=False, indent=2)
    return len(files), len(captions)


# ---------- main flow ----------

def header(paper_id, year, title, source_line, extra=""):
    return (
        f"---\nsource: https://arxiv.org/abs/{paper_id}\n{source_line}\n---\n\n"
        f"# {title}\n\n- **arXiv**: https://arxiv.org/abs/{paper_id}\n"
        f"- **Year**: {year}\n{extra}\n---\n\n"
    )


def fetch(arg, chapter, dry_run=False, force_pdf=False):
    paper_id = extract_id(arg)
    year = "20" + paper_id[:2]

    base_url = html = soup = None
    if not force_pdf:
        base_url, html = fetch_html(paper_id)
    if html:
        from bs4 import BeautifulSoup
        soup = BeautifulSoup(html, "html.parser")
        title = clean_title(soup) or api_title(paper_id)
    else:
        title = api_title(paper_id)

    paper_dir = os.path.join(OUT_ROOT, chapter, f"{year}_{slugify(title)}")
    mode = "html" if html else "pdf"
    print(f"{paper_id} ({year}) {title}\n  -> {paper_dir}/  [{mode}]")
    if dry_run:
        return
    if mode == "pdf":
        need_poppler()

    os.makedirs(paper_dir, exist_ok=True)
    try:
        pdf_path = download_pdf(paper_id, paper_dir)
    except (urllib.error.URLError, OSError, RuntimeError) as e:
        if mode == "pdf":
            raise
        pdf_path = None
        print(f"  WARN: PDF download failed: {e}", file=sys.stderr)

    if mode == "html":
        with open(os.path.join(paper_dir, "paper.html"), "w", encoding="utf-8") as f:
            f.write(html)
        if not base_url.endswith("/"):
            base_url += "/"
        saved, total = download_figures(soup, base_url, paper_dir)
        body_md = html_to_markdown(soup)
        head = header(paper_id, year, title, f"html: {base_url}")
        summary = f"figures {saved}/{total}"
    else:
        # a stale paper.html from an earlier (truncated) HTML run would be misleading
        stale = os.path.join(paper_dir, "paper.html")
        if os.path.exists(stale):
            os.remove(stale)
        old_images = os.path.join(paper_dir, "images")
        if os.path.isdir(old_images):
            shutil.rmtree(old_images)
        body_md, captions = pdf_to_markdown(pdf_path)
        n_images, n_captions = pdf_images(pdf_path, paper_dir, captions)
        head = header(paper_id, year, title, f"pdf: https://arxiv.org/pdf/{paper_id}",
                      "- **Converted from**: PDF (plain text, one section per page; "
                      "check equations and tables against paper.pdf)\n")
        summary = f"captions {n_captions}, raster images {n_images}"

    with open(os.path.join(paper_dir, "paper.md"), "w", encoding="utf-8") as f:
        f.write(head + body_md)
    print(f"  paper.md {len(body_md):,} chars, {summary}" + ("" if pdf_path else ", no PDF"))


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("papers", nargs="+", help="arXiv URLs or IDs")
    ap.add_argument("--chapter", required=True,
                    help="unit folder name, same as notes/, e.g. 02-tools-and-harness")
    ap.add_argument("--dry-run", action="store_true", help="only print title, target folder and source")
    ap.add_argument("--pdf", action="store_true", help="skip HTML and convert the PDF with poppler")
    args = ap.parse_args()
    if not CHAPTER_RE.match(args.chapter):
        ap.error(f"--chapter must look like 02-tools-and-harness, got: {args.chapter}")
    failed = []
    for p in args.papers:
        try:
            fetch(p, args.chapter, args.dry_run, args.pdf)
        except Exception as e:  # keep going on batch runs
            print(f"ERROR {p}: {e}", file=sys.stderr)
            failed.append(p)
    if failed:
        print(f"\nFailed: {' '.join(failed)}", file=sys.stderr)
        sys.exit(1)


if __name__ == "__main__":
    main()
