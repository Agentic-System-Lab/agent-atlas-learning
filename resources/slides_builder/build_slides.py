#!/usr/bin/env python3
"""把講義 PDF 與帶時間戳的逐字稿合成一份可直接開啟的 HTML 投影片。

每頁 PDF 轉成圖片（版面與頁序不變），旁邊顯示對應的逐字稿片段，
保留原稿的時間戳，並標出無法可靠配對的頁面與段落。

需求：Python 3.9+、poppler-utils（pdftoppm、pdftotext、pdfinfo），不需要其他套件。

用法（全部參數都有預設值，直接執行即可重產）：
    python3 build_slides.py
    python3 build_slides.py --pdf X.pdf --transcript Y.txt --out site --youtube Z/youtube.txt

影片網址從 youtube.txt 讀取（預設找逐字稿同一資料夾的 youtube.txt），
接受 youtu.be/ID、youtube.com/watch?v=ID 等寫法，會去掉 ?si= 之類的追蹤參數。

逐字稿格式：每行 "[HH:MM:SS] 文字"（也接受 [MM:SS]）；沒有時間戳的行併入上一行。

對齊方法（詳見 README.md）：
  1. 每頁的字詞 = pdftotext 抽出的文字 + slide_hints.json 裡人工抄錄的圖片文字。
  2. 字詞權重 = 投影片間的稀有度 × 在逐字稿時間軸上的集中度（到處都講的字權重低）。
  3. 每行逐字稿對每頁算命中分數，再前後各 K 行平滑。
  4. 用動態規劃找出單調遞增的頁序路徑（頁碼只能前進，可跳過頁面但要扣分）。
  5. 邊界微調到句子結尾，最後依命中關鍵字的數量與區別性給每頁信心等級。
"""
import argparse
import collections
import hashlib
import html
import json
import math
import os
import re
import shutil
import subprocess
import sys
import tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
DEFAULT_PDF = os.path.join(HERE, "input", "lecture01", "lecture01.pdf")
DEFAULT_TRANSCRIPT = os.path.join(HERE, "input", "lecture01", "transcript.txt")
DEFAULT_HINTS = os.path.join(HERE, "slide_hints.json")
DEFAULT_OUT = os.path.join(HERE, "site")
DEFAULT_TITLE = "CS 329Z Lecture 1：Intro to Agentic Systems — 投影片與逐字稿"

# ---- 對齊參數 ----
SMOOTH_K = 4          # 平滑視窗：前後各 K 行（約 ±10 秒）
MAX_JUMP = 4          # 一次最多前進幾頁（>1 代表跳過頁面）
SKIP_PENALTY = 0.35   # 每跳過一頁的扣分
SNAP_RADIUS = 3       # 邊界可往前後移動幾行以對齊句子
SHORT_SECONDS = 8     # 短於此秒數的段落視為「可能只是翻頁經過」
GAP_LINES = 8         # 兩頁證據之間超過幾行沒有關鍵字，就把這些行標成邊界不確定
DUP_JACCARD = 0.6     # 兩頁字詞重疊超過此比例視為重複頁

STOP = set("""
a an the and or but if then else of to in on for with at by from as is are was were be been being
this that these those it its i you we they he she them our your my me us his her their there here
what which who whom how why when where do does did done doing have has had having can could will
would should may might must shall not no yes so just like um uh okay ok yeah right really very also
about into over under than too more most some any all each other such only own same few both s t
don now get got going go gonna kind sort lot lots thing things think know see say said one actually
basically maybe well way let let's want look looking show mean means let us
http https www com org html github io edu et al pdf vs etc eg ie
""".split())


# ---------------------------------------------------------------- 工具函式
def run(cmd):
    try:
        return subprocess.run(cmd, check=True, capture_output=True, text=True).stdout
    except FileNotFoundError:
        sys.exit(f"找不到指令 {cmd[0]}：請先安裝 poppler-utils")
    except subprocess.CalledProcessError as e:
        sys.exit(f"{' '.join(cmd)} 失敗：{e.stderr.strip()}")


def stem(w):
    if len(w) > 4 and w.endswith("ies"):
        return w[:-3] + "y"
    for suf, min_len in (("ing", 6), ("ed", 5)):
        if w.endswith(suf) and len(w) >= min_len:
            w = w[: -len(suf)]
            if len(w) > 2 and w[-1] == w[-2] and w[-1] not in "lsz":
                w = w[:-1]
            return w
    if len(w) > 3 and w.endswith("s") and not w.endswith(("ss", "us", "is")):
        return w[:-1]
    return w


def raw_words(text):
    return re.findall(r"[a-z0-9]+", text.lower().replace("’", "'"))


def keep(w):
    if w in STOP or len(w) < 2:
        return False
    if w.isdigit() and len(w) < 3:
        return False
    return True


def tokens(words, vocab=None):
    """字詞集合；相鄰兩字的連寫（baby agi → babyagi）只在投影片字表裡有時才加入。"""
    out = {stem(w) for w in words if keep(w)}
    if vocab is not None:
        for a, b in zip(words, words[1:]):
            j = stem(a + b)
            if j in vocab:
                out.add(j)
    return out


def fmt_dur(sec):
    m, s = divmod(int(sec), 60)
    return f"{m} 分 {s:02d} 秒" if m else f"{s} 秒"


def parse_ts(s):
    parts = [int(x) for x in s.split(":")]
    while len(parts) < 3:
        parts.insert(0, 0)
    return parts[0] * 3600 + parts[1] * 60 + parts[2]


YOUTUBE_ID = re.compile(
    r"(?:youtu\.be/|youtube(?:-nocookie)?\.com/(?:watch\?(?:[^#\s]*&)?v=|embed/|live/|shorts/|v/))"
    r"([A-Za-z0-9_-]{11})")


def read_video_url(path):
    """從 youtube.txt 取出影片網址，正規化成 https://youtu.be/ID。path 為空字串代表不加連結。"""
    if not path:
        return ""
    if not os.path.exists(path):
        print(f"警告：找不到 {path}，時間戳不加影片連結", file=sys.stderr)
        return ""
    with open(path, encoding="utf-8") as f:
        m = YOUTUBE_ID.search(f.read())
    if not m:
        sys.exit(f"{path} 裡找不到 YouTube 影片網址")
    return f"https://youtu.be/{m.group(1)}"


def video_link(url, sec):
    if not url:
        return None
    return f"{url}{'&' if '?' in url else '?'}t={int(sec)}"


# ---------------------------------------------------------------- 讀檔
def read_pdf_text(pdf):
    info = run(["pdfinfo", pdf])
    n = int(re.search(r"^Pages:\s+(\d+)", info, re.M).group(1))
    size = re.search(r"^Page size:\s+([\d.]+) x ([\d.]+)", info, re.M)
    pages = run(["pdftotext", "-enc", "UTF-8", pdf, "-"]).split("\f")[:n]
    if len(pages) != n:
        sys.exit(f"pdftotext 回傳 {len(pages)} 頁，但 PDF 有 {n} 頁")
    texts = []
    for p in pages:
        t = re.sub(r"(^|\s+)\d{1,3}\s*$", "", p.strip())  # 去掉頁尾頁碼
        texts.append(t)
    return texts, (float(size.group(1)), float(size.group(2)))


def read_transcript(path):
    lines, orphan = [], 0
    with open(path, encoding="utf-8-sig") as f:
        for raw in f:
            raw = raw.rstrip("\n")
            m = re.match(r"^\s*\[(\d{1,2}:\d{2}(?::\d{2})?)\]\s?(.*)$", raw)
            if m:
                lines.append({"ts": m.group(1), "sec": parse_ts(m.group(1)), "text": m.group(2).strip()})
            elif raw.strip():
                orphan += 1
                if lines:
                    lines[-1]["text"] += " " + raw.strip()
    if not lines:
        sys.exit("逐字稿裡找不到任何 [HH:MM:SS] 時間戳")
    for a, b in zip(lines, lines[1:]):
        if b["sec"] < a["sec"]:
            sys.exit(f"逐字稿時間倒退：{a['ts']} → {b['ts']}")
    return lines, orphan


def read_hints(path):
    if not path or not os.path.exists(path):
        return {}
    with open(path, encoding="utf-8") as f:
        return {int(k): v for k, v in json.load(f).get("slides", {}).items()}


# ---------------------------------------------------------------- 轉圖
def render_images(pdf, out_dir, n_pages):
    img_dir = os.path.join(out_dir, "img")
    with open(pdf, "rb") as f:
        digest = hashlib.sha256(f.read()).hexdigest()
    stamp = os.path.join(img_dir, ".source")
    want = f"{digest} v1 1600/360"
    def cached(prefix):
        return all(os.path.exists(os.path.join(img_dir, f"{prefix}-{i:02d}.jpg"))
                   for i in range(1, n_pages + 1))

    if os.path.exists(stamp) and open(stamp, encoding="utf-8").read() == want and cached("slide") and cached("thumb"):
        return False
    shutil.rmtree(img_dir, ignore_errors=True)
    os.makedirs(img_dir)
    with tempfile.TemporaryDirectory() as tmp:
        for prefix, width, q in (("slide", 1600, 85), ("thumb", 360, 75)):
            run(["pdftoppm", "-jpeg", "-jpegopt", f"quality={q},optimize=y",
                 "-scale-to-x", str(width), "-scale-to-y", "-1", pdf, os.path.join(tmp, prefix)])
            files = sorted(f for f in os.listdir(tmp) if f.startswith(prefix + "-"))
            if len(files) != n_pages:
                sys.exit(f"pdftoppm 產生 {len(files)} 張 {prefix} 圖，預期 {n_pages}")
            for i, name in enumerate(files, 1):
                shutil.move(os.path.join(tmp, name), os.path.join(img_dir, f"{prefix}-{i:02d}.jpg"))
    with open(stamp, "w") as f:
        f.write(want)
    return True


# ---------------------------------------------------------------- 對齊
def align(slide_texts, hints, lines):
    S, L = len(slide_texts), len(lines)

    # 每頁字表：PDF 文字 + 人工抄錄的圖片文字
    pdf_vocab = [tokens(raw_words(t)) for t in slide_texts]
    hint_vocab = [tokens(raw_words(hints.get(s + 1, {}).get("keywords", ""))) for s in range(S)]
    vocab = [pdf_vocab[s] | hint_vocab[s] for s in range(S)]
    # 顯示用：每個詞幹在投影片上最常見的原字
    surf_count = collections.defaultdict(collections.Counter)
    for t in list(slide_texts) + [h.get("keywords", "") for h in hints.values()]:
        for w in re.findall(r"[A-Za-z0-9]+", t.replace("’", "'")):
            if keep(w.lower()):
                surf_count[stem(w.lower())][w] += 1
    surface = {k: c.most_common(1)[0][0] for k, c in surf_count.items()}
    all_vocab = set().union(*vocab)

    # 逐字稿每行的字詞（跨行的連寫加到後一行）
    words = [raw_words(l["text"]) for l in lines]
    ltok = []
    for i in range(L):
        w = words[i]
        t = tokens(w, all_vocab)
        if i and words[i - 1] and w:
            j = stem(words[i - 1][-1] + w[0])
            if j in all_vocab:
                t.add(j)
        ltok.append(t)

    # 權重：投影片間的稀有度 × 時間軸上的集中度
    df = collections.Counter(w for v in vocab for w in v)
    buckets = collections.defaultdict(set)
    for l, t in zip(lines, ltok):
        for w in t:
            buckets[w].add(l["sec"] // 60)
    M = lines[-1]["sec"] // 60 + 1

    def weight(w):
        return math.log((S + 1) / (df[w] + 0.5)) * math.log((M + 1) / (len(buckets[w]) + 1))

    W = {w: weight(w) for w in all_vocab}
    norm = [(math.sqrt(sum(W[w] ** 2 for w in sorted(v))) or 1.0) ** 0.5 for v in vocab]

    # 每行對每頁的命中分數，再平滑
    eline = [[0.0] * S for _ in range(L)]
    inv = collections.defaultdict(list)
    for s, v in enumerate(vocab):
        for w in v:
            inv[w].append(s)
    for i, t in enumerate(ltok):
        row = eline[i]
        for w in sorted(t):  # 固定順序，讓浮點加總每次都一樣
            for s in inv.get(w, ()):
                row[s] += W[w] / norm[s]
    emit = [[0.0] * S for _ in range(L)]
    for s in range(S):
        pre = [0.0]
        for i in range(L):
            pre.append(pre[-1] + eline[i][s])
        for i in range(L):
            emit[i][s] = pre[min(L, i + SMOOTH_K + 1)] - pre[max(0, i - SMOOTH_K)]

    # 人工錨點：hints 裡的 start 會強制該頁從那一行開始
    forced = {}
    for s in range(S):
        st = hints.get(s + 1, {}).get("start")
        if st:
            sec = parse_ts(st)
            a = next((i for i, l in enumerate(lines) if l["sec"] >= sec), L - 1)
            forced[s] = a

    def allowed(i, s):
        for fs, a in forced.items():
            if i < a and s >= fs:
                return False
            if i >= a and s < fs:
                return False
            if i == a and s != fs:
                return False
        return True

    # 動態規劃：頁碼單調不減，一次最多前進 MAX_JUMP 頁，跳過的頁扣分
    NEG = float("-inf")
    dp = [[NEG] * S for _ in range(L)]
    bp = [[-1] * S for _ in range(L)]
    for s in range(min(MAX_JUMP, S)):
        if allowed(0, s):
            dp[0][s] = emit[0][s] - SKIP_PENALTY * s
    for i in range(1, L):
        prev, cur, back = dp[i - 1], dp[i], bp[i]
        for s in range(S):
            if not allowed(i, s):
                continue
            best, arg = prev[s], s
            for k in range(1, MAX_JUMP + 1):
                if s - k < 0:
                    break
                v = prev[s - k] - SKIP_PENALTY * (k - 1)
                if v > best:
                    best, arg = v, s - k
            if best > NEG:
                cur[s] = best + emit[i][s]
                back[s] = arg
    end = max(range(max(0, S - MAX_JUMP), S), key=lambda s: dp[L - 1][s] - SKIP_PENALTY * (S - 1 - s))
    path = [0] * L
    s = end
    for i in range(L - 1, -1, -1):
        path[i] = s
        s = bp[i][s]

    # 邊界微調：盡量切在句子結尾或「So / Now / Okay」這類轉場語之前
    def ends_sentence(i):
        return bool(re.search(r"[.?!]\s*$", lines[i]["text"]))

    def starts_cue(i):
        return bool(re.match(r"^(>>\s*)?((um|uh)\s+)?(so|now|okay|ok|next|alright|great)\b", lines[i]["text"], re.I))

    bounds = [i for i in range(1, L) if path[i] != path[i - 1]]
    snapped = list(bounds)
    for n, b in enumerate(bounds):
        if path[b] in forced:
            continue
        lo = (snapped[n - 1] + 1) if n else 1
        hi = (bounds[n + 1] - 1) if n + 1 < len(bounds) else L - 1
        best, best_c = 0.0, b
        for c in range(max(lo, b - SNAP_RADIUS), min(hi, b + SNAP_RADIUS) + 1):
            sc = 2.0 * ends_sentence(c - 1) + 1.0 * starts_cue(c) - 0.4 * abs(c - b)
            if sc > best:
                best, best_c = sc, c
        snapped[n] = best_c
    for b_old, b_new in zip(bounds, snapped):
        if b_new < b_old:
            for i in range(b_new, b_old):
                path[i] = path[b_old]
        elif b_new > b_old:
            for i in range(b_old, b_new):
                path[i] = path[b_old - 1]

    # 每頁的段落
    segs = collections.defaultdict(list)
    for i, s in enumerate(path):
        segs[s].append(i)

    def jacc(a, b):
        return len(a & b) / max(1, len(a | b))

    dups = [[t for t in range(S) if t != s and vocab[s] and jacc(vocab[s], vocab[t]) >= DUP_JACCARD]
            for s in range(S)]

    results = []
    for s in range(S):
        idx = segs.get(s, [])
        res = {"page": s + 1, "line_idx": idx, "duplicates": [t + 1 for t in dups[s]],
               "pdf_words": len(pdf_vocab[s]), "hint_words": len(hint_vocab[s] - pdf_vocab[s]),
               "uncertain_lines": []}
        if not idx:
            # 被跳過：記下它在時間軸上的位置
            before = max((i for i, p in enumerate(path) if p < s), default=None)
            res.update(status="skipped", keywords=[], score=0.0,
                       position=lines[before]["ts"] if before is not None else lines[0]["ts"])
            results.append(res)
            continue
        seg_tok = collections.Counter()
        for i in idx:
            seg_tok.update(ltok[i])

        def seg_score(t):
            return sum(W[w] for w in sorted(seg_tok) if w in vocab[t]) / norm[t]

        matched = sorted((w for w in seg_tok if w in vocab[s]), key=lambda w: (-W[w] * min(3, seg_tok[w]), w))
        informative = [w for w in matched if W[w] >= 1.0]
        mine = seg_score(s)
        rivals = [t for t in range(max(0, s - 4), min(S, s + 5)) if t != s and t not in dups[s]]
        best_rival = max(rivals, key=seg_score) if rivals else None
        distinctive = best_rival is None or mine >= seg_score(best_rival)
        dur = lines[idx[-1]]["sec"] - lines[idx[0]]["sec"] + (
            lines[idx[-1] + 1]["sec"] - lines[idx[-1]]["sec"] if idx[-1] + 1 < L else 3)
        res.update(score=round(mine, 2), duration=dur,
                   keywords=[{"w": surface.get(w, w), "from_image": w not in pdf_vocab[s], "n": seg_tok[w]} for w in matched[:12]],
                   informative=len(informative),
                   rival=(best_rival + 1) if (best_rival is not None and not distinctive) else None)
        reasons = []
        if s in forced:
            status = "manual"
            why = hints.get(s + 1, {}).get("_start_依據")
            reasons.append("起點由 slide_hints.json 人工指定" + (f"：{why}" if why else ""))
        elif len(informative) >= 3 and distinctive:
            status = "high"
        elif len(informative) >= 1 and (distinctive or res["duplicates"]):
            status = "medium"
        else:
            status = "low"
        if status == "manual":
            pass
        elif not vocab[s]:
            reasons.append("本頁沒有可比對的文字，位置由前後頁推定")
        elif not informative:
            reasons.append("這段沒有講到本頁上的關鍵字，位置由前後頁推定")
        elif len(informative) < 3:
            reasons.append(f"只命中 {len(informative)} 個有區別性的關鍵字")
        if not distinctive and best_rival is not None and status != "manual":
            reasons.append(f"這段的字詞和第 {best_rival + 1} 頁更接近")
            if status == "high":
                status = "medium"
        if res["duplicates"]:
            reasons.append("本頁和第 " + "、".join(map(str, res["duplicates"])) + " 頁內容幾乎相同，靠前後頁順序區分")
        if dur <= SHORT_SECONDS:
            reasons.append(f"段落只有 {dur} 秒，可能只是翻頁經過")
            if status in ("high", "medium"):
                status = "low"
        res["status"] = status
        res["reasons"] = reasons
        results.append(res)

    # 邊界不確定的行：上一頁最後一個證據與本頁第一個證據之間，若隔太多行就標出
    def has_ev(i, s):
        return any(W[w] >= 1.0 for w in ltok[i] & vocab[s])

    order = [r for r in results if r["line_idx"]]
    for prev, cur in zip(order, order[1:]):
        if cur["status"] == "low" or prev["status"] == "low":
            continue
        ps, cs = prev["page"] - 1, cur["page"] - 1
        last_p = max((i for i in prev["line_idx"] if has_ev(i, ps)), default=None)
        first_c = min((i for i in cur["line_idx"] if has_ev(i, cs)), default=None)
        if last_p is None or first_c is None:
            continue
        gap = list(range(last_p + 1, first_c))
        if len(gap) >= GAP_LINES:
            boundary = cur["line_idx"][0]
            for i in gap:
                owner = prev if i < boundary else cur
                owner["uncertain_lines"].append(i)
    return results, path


# ---------------------------------------------------------------- 輸出
STATUS_LABEL = {"high": "對應明確", "medium": "大致可靠", "low": "需確認", "skipped": "未講到",
                "manual": "人工指定", "no_transcript": "尚無逐字稿"}


def build(args):
    video = read_video_url(args.youtube)
    slide_texts, (pw, ph) = read_pdf_text(args.pdf)
    lines, orphan = read_transcript(args.transcript) if args.transcript else ([], 0)
    S = len(slide_texts)
    os.makedirs(args.out, exist_ok=True)
    rendered = render_images(args.pdf, args.out, S)
    if lines:
        results, _ = align(slide_texts, read_hints(args.hints), lines)
    else:
        results = [{"status": "no_transcript", "line_idx": [], "keywords": [], "uncertain_lines": []}
                   for _ in slide_texts]

    title = args.title or " ".join(slide_texts[0].split()) or os.path.basename(args.pdf)
    slides = []
    for s, r in enumerate(results):
        first = next((l for l in slide_texts[s].splitlines() if l.strip()), f"第 {s + 1} 頁").strip()
        unc = set(r["uncertain_lines"])
        seg_lines = [{"ts": lines[i]["ts"], "sec": lines[i]["sec"], "text": lines[i]["text"],
                      "unc": i in unc} for i in r["line_idx"]]
        slides.append({
            "page": s + 1, "title": first[:120],
            "img": f"img/slide-{s + 1:02d}.jpg", "thumb": f"img/thumb-{s + 1:02d}.jpg",
            "status": r["status"], "label": STATUS_LABEL[r["status"]],
            "start": seg_lines[0]["ts"] if seg_lines else None,
            "end": seg_lines[-1]["ts"] if seg_lines else None,
            "duration": r.get("duration", 0),
            "position": r.get("position"),
            "keywords": r["keywords"], "reasons": r.get("reasons", []),
            "lines": seg_lines,
        })

    counts = collections.Counter(x["status"] for x in slides)
    data = {"title": title, "video": video, "aspect": pw / ph, "slides": slides,
            "counts": counts, "total_lines": len(lines),
            "uncertain_lines": sum(len(r["uncertain_lines"]) for r in results)}

    with open(os.path.join(args.out, "index.html"), "w", encoding="utf-8") as f:
        f.write(render_html(data))
    with open(os.path.join(args.out, "alignment.json"), "w", encoding="utf-8") as f:
        json.dump({
            "source": {"pdf": os.path.basename(args.pdf), "transcript": os.path.basename(args.transcript) or None,
                       "pages": S, "transcript_lines": len(lines), "untimed_lines_merged": orphan},
            "params": {"smooth_k": SMOOTH_K, "max_jump": MAX_JUMP, "skip_penalty": SKIP_PENALTY,
                       "snap_radius": SNAP_RADIUS, "short_seconds": SHORT_SECONDS, "gap_lines": GAP_LINES},
            "slides": [{k: v for k, v in x.items() if k != "lines"} | {
                "line_count": len(x["lines"]),
                "uncertain": [l["ts"] for l in x["lines"] if l["unc"]]} for x in slides],
        }, f, ensure_ascii=False, indent=1)
    with open(os.path.join(args.out, "alignment_report.md"), "w", encoding="utf-8") as f:
        f.write(render_report(data))

    # 自我檢查：每行逐字稿恰好出現一次、頁序不變
    seen = [l["ts"] + l["text"] for x in slides for l in x["lines"]]
    assert seen == [l["ts"] + l["text"] for l in lines], "逐字稿行數或順序在輸出中被改變"
    assert [x["page"] for x in slides] == list(range(1, S + 1))

    print(f"頁數 {S}，逐字稿 {len(lines)} 行（併入無時間戳的行 {orphan}）"
          f"{'，已重新轉圖' if rendered else '，圖片沿用快取'}")
    print("狀態：" + "，".join(f"{STATUS_LABEL[k]} {counts.get(k, 0)}" for k in STATUS_LABEL if counts.get(k)))
    print(f"邊界不確定的行：{data['uncertain_lines']}")
    print(f"輸出：{os.path.join(args.out, 'index.html')}")


def render_report(data):
    out = [f"# 對齊報告：{data['title']}", "",
           "| 頁 | 狀態 | 時間 | 行數 | 命中關鍵字（* = 來自圖片抄錄） | 備註 |",
           "|---|---|---|---|---|---|"]
    for x in data["slides"]:
        if x["lines"]:
            t = f"{x['start']}–{x['end']}"
        elif x["status"] == "no_transcript":
            t = "—"
        else:
            t = f"（約在 {x['position']} 之後翻過）"
        kw = ", ".join(k["w"] + ("*" if k["from_image"] else "") for k in x["keywords"][:6])
        out.append(f"| {x['page']} | {x['label']} | {t} | {len(x['lines'])} | {kw} | {'；'.join(x['reasons'])} |")
    return "\n".join(out) + "\n"


def render_html(data):
    payload = json.dumps(data, ensure_ascii=False).replace("</", "<\\/")
    return HTML_TEMPLATE.replace("__TITLE__", html.escape(data["title"])).replace("__DATA__", payload)


HTML_TEMPLATE = r"""<!doctype html>
<html lang="zh-Hant">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>__TITLE__</title>
<style>
:root{--bg:#f4f4f2;--card:#fff;--ink:#1d1d1f;--mute:#6b6b70;--line:#e3e3e0;--accent:#8c1515;
 --high:#1f7a3f;--medium:#2f62b5;--low:#b45309;--skipped:#7a7a80;--manual:#6d3fb5;--unc:#fff4d6}
*{box-sizing:border-box}
html,body{margin:0}
body{font:15px/1.6 system-ui,-apple-system,"Segoe UI","Noto Sans TC","PingFang TC",sans-serif;background:var(--bg);color:var(--ink)}
header{position:sticky;top:0;z-index:5;display:flex;flex-wrap:wrap;gap:10px 16px;align-items:center;
 padding:10px 16px;background:var(--card);border-bottom:1px solid var(--line)}
header h1{font-size:16px;margin:0;flex:1 1 280px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
header .ctrl{display:flex;gap:8px;align-items:center;flex-wrap:wrap}
button,select{font:inherit;border:1px solid var(--line);background:var(--card);border-radius:8px;padding:5px 10px;cursor:pointer}
button:hover{border-color:#bbb}
button[aria-pressed=true]{background:var(--ink);color:#fff;border-color:var(--ink)}
.counter{font-variant-numeric:tabular-nums;color:var(--mute);min-width:70px;text-align:center}
.legend{display:flex;gap:10px;flex-wrap:wrap;font-size:13px;color:var(--mute)}
.dot{display:inline-block;width:9px;height:9px;border-radius:50%;margin-right:4px;vertical-align:middle}
.st-high{--c:var(--high)}.st-medium{--c:var(--medium)}.st-low{--c:var(--low)}.st-skipped{--c:var(--skipped)}.st-manual{--c:var(--manual)}
.dot{background:var(--c)}
.badge{display:inline-block;font-size:12px;font-weight:600;padding:1px 8px;border-radius:99px;color:#fff;background:var(--c)}
#single{display:grid;grid-template-columns:150px minmax(0,1fr) minmax(340px,34%);gap:14px;padding:14px;height:calc(100vh - 58px)}
#thumbs{overflow-y:auto;display:flex;flex-direction:column;gap:8px;padding-right:4px}
.th{position:relative;border:2px solid transparent;border-radius:6px;background:var(--card);padding:0;cursor:pointer;text-align:left}
.th img{display:block;width:100%;border-radius:4px}
.th .n{display:block;font-size:11px;color:var(--mute);padding:2px 4px 3px;font-variant-numeric:tabular-nums}
.th .n b{color:var(--ink);margin-right:4px}
.th[aria-current=true]{border-color:var(--accent)}
.th.dim{opacity:.35}
#stage{display:flex;flex-direction:column;gap:10px;min-height:0}
.slidebox{background:var(--card);border:1px solid var(--line);border-radius:10px;padding:8px;display:flex;justify-content:center;align-items:center;flex:1;min-height:0}
.slidebox img{max-width:100%;max-height:100%;object-fit:contain;display:block}
.navrow{display:flex;justify-content:space-between;align-items:center;color:var(--mute);font-size:13px}
#panel{background:var(--card);border:1px solid var(--line);border-radius:10px;display:flex;flex-direction:column;min-height:0}
.meta{padding:12px 14px;border-bottom:1px solid var(--line)}
.meta .row1{display:flex;gap:8px;align-items:center;flex-wrap:wrap}
.meta .time{font-variant-numeric:tabular-nums;font-weight:600}
.meta .why{margin:6px 0 0;font-size:13px;color:var(--mute)}
.meta .why b{color:var(--ink);font-weight:600}
.kw{display:inline-block;font-size:12px;background:#f0f0ee;border-radius:4px;padding:0 5px;margin:2px 2px 0 0}
.kw.img{background:#efe8fb}
.warn{margin:6px 0 0;padding:6px 8px;border-radius:6px;background:#fdf1e3;color:#7a3e05;font-size:13px}
.lines{list-style:none;margin:0;padding:8px 6px 14px;overflow-y:auto;flex:1}
.ln{display:grid;grid-template-columns:84px 1fr;gap:6px;padding:2px 8px;border-radius:4px;border-left:3px solid transparent}
.ln .ts{font:12px/1.9 ui-monospace,SFMono-Regular,Menlo,monospace;color:var(--accent);text-decoration:none;white-space:nowrap}
a.ts:hover{text-decoration:underline}
.ln.unc{background:var(--unc);border-left-color:#e0a100}
.ln .spk{color:var(--mute);font-weight:600}
.empty{padding:16px;color:var(--mute)}
.uncnote{font-size:12px;color:#7a5a00;background:var(--unc);border-left:3px solid #e0a100;padding:3px 8px;margin:6px 0 0;border-radius:4px}
#all{display:none;max-width:1500px;margin:0 auto;padding:14px}
#all section{display:grid;grid-template-columns:minmax(0,1.25fr) minmax(320px,1fr);gap:14px;margin-bottom:18px}
#all .slidebox{flex:none;align-self:start}
#all #panel,#all .pn{max-height:none}
#all .pn{background:var(--card);border:1px solid var(--line);border-radius:10px;display:flex;flex-direction:column}
#all .pn .lines{max-height:560px}
body.mode-all #single{display:none}
body.mode-all #all{display:block}
body.slides-only #panel, body.slides-only #filter, body.slides-only #all .pn,
body.slides-only .th .dot, body.slides-only .videoHint{display:none}
body.slides-only #all section{grid-template-columns:1fr}
@media (min-width:1101px){
 body.slides-only #single{grid-template-columns:150px minmax(0,1fr)}
}
@media (max-width:1100px){
 #single{grid-template-columns:1fr;height:auto}
 #thumbs{flex-direction:row;overflow-x:auto;overflow-y:hidden;order:3}
 .th{flex:0 0 120px}
 .slidebox{flex:none}
 #panel .lines{max-height:60vh}
 #all section{grid-template-columns:1fr}
}
</style>
</head>
<body>
<header>
 <h1 id="title"></h1>
 <div class="ctrl">
  <button id="prev" title="上一頁（←）">◀</button>
  <span class="counter" id="counter"></span>
  <button id="next" title="下一頁（→）">▶</button>
  <select id="filter" aria-label="篩選頁面">
   <option value="all">全部頁面</option>
   <option value="flag">只看有待確認處的頁面</option>
  </select>
  <button id="modeBtn" aria-pressed="false" title="把每頁和逐字稿依序全部展開">全部展開</button>
 </div>
 <div class="legend" id="legend"></div>
</header>

<main id="single">
 <nav id="thumbs" aria-label="頁面縮圖"></nav>
 <div id="stage">
  <div class="slidebox"><img id="slideImg" alt=""></div>
  <div class="navrow"><span id="slideTitle"></span><span>← → 換頁<span class="videoHint">，點時間戳在 YouTube 從該處播放</span></span></div>
 </div>
 <aside id="panel"><div class="meta" id="meta"></div><ol class="lines" id="lines"></ol></aside>
</main>
<div id="all"></div>

<script id="data" type="application/json">__DATA__</script>
<script>
const D = JSON.parse(document.getElementById('data').textContent);
const S = D.slides;
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const vlink = sec => D.video ? D.video + (D.video.includes('?') ? '&' : '?') + 't=' + sec : null;
const flagged = x => x.status === 'low' || x.status === 'skipped' || x.lines.some(l => l.unc);
let cur = 0;

$('title').textContent = D.title;
document.title = D.title;
const C = D.counts;
$('legend').innerHTML = [['high','對應明確'],['medium','大致可靠'],['low','需確認'],['skipped','未講到'],['manual','人工指定']]
  .filter(([k]) => C[k]).map(([k,l]) => `<span class="st-${k}"><span class="dot"></span>${l} ${C[k]}</span>`).join('')
  + (D.uncertain_lines ? `<span><span class="dot" style="background:#e0a100"></span>邊界不確定 ${D.uncertain_lines} 行</span>` : '');
if (!D.total_lines){
  document.body.classList.add('slides-only');
  $('legend').textContent = '尚無逐字稿';
  $('modeBtn').title = '依序展開所有投影片';
}

function metaHTML(x){
  let h = `<div class="row1"><span class="badge st-${x.status}">${x.label}</span><b>第 ${x.page} 頁</b>`;
  if (x.lines.length){
    const d = x.duration >= 60 ? `${Math.floor(x.duration/60)} 分 ${String(x.duration%60).padStart(2,'0')} 秒` : `${x.duration} 秒`;
    h += `<span class="time">${esc(x.start)} – ${esc(x.end)}</span><span style="color:var(--mute)">${d}・${x.lines.length} 行</span>`;
  }
  h += `</div>`;
  if (x.keywords.length){
    h += `<p class="why"><b>配對依據：</b>這段講到本頁的 `
      + x.keywords.map(k => `<span class="kw${k.from_image?' img':''}" title="${k.from_image?'來自圖片文字（人工抄錄）':'來自 PDF 文字'}・出現 ${k.n} 次">${esc(k.w)}</span>`).join('') + `</p>`;
  }
  if (x.status === 'skipped'){
    h += `<div class="warn">逐字稿裡找不到對應本頁的段落：可能是直接翻過，也可能和相鄰頁一起講（位置約在 ${esc(x.position)} 之後）。</div>`;
  }
  if (x.reasons.length) h += `<div class="warn">${x.reasons.map(esc).join('<br>')}</div>`;
  if (x.lines.some(l => l.unc)) h += `<div class="uncnote">黃底的行位在兩頁的關鍵字之間，歸屬是依位置推定，可能屬於相鄰頁。</div>`;
  return h;
}
function linesHTML(x){
  if (!x.lines.length) return `<li class="empty">（本頁沒有逐字稿）</li>`;
  return x.lines.map(l => {
    const u = vlink(l.sec);
    const ts = u ? `<a class="ts" href="${u}" target="_blank" rel="noopener" title="在 YouTube 從此處播放">[${esc(l.ts)}]</a>` : `<span class="ts">[${esc(l.ts)}]</span>`;
    const t = esc(l.text).replace(/^&gt;&gt;/, '<span class="spk" title="換人說話">&gt;&gt;</span>');
    return `<li class="ln${l.unc?' unc':''}"${l.unc?' title="邊界不確定：可能屬於相鄰頁"':''}>${ts}<span>${t}</span></li>`;
  }).join('');
}
function buildThumbs(){
  $('thumbs').innerHTML = S.map((x,i) => `<button class="th" data-i="${i}" title="第 ${x.page} 頁・${esc(x.label)}${x.start?'・'+esc(x.start):''}">
    <img loading="lazy" src="${x.thumb}" alt="第 ${x.page} 頁縮圖"><span class="n st-${x.status}"><span class="dot"></span><b>${x.page}</b>${D.total_lines ? esc(x.start ? x.start.replace(/^00:/,'') : x.label) : ''}</span></button>`).join('');
  $('thumbs').addEventListener('click', e => { const b = e.target.closest('.th'); if (b) show(+b.dataset.i); });
}
function visible(){ return $('filter').value === 'flag' ? S.map((x,i)=>i).filter(i => flagged(S[i])) : S.map((x,i)=>i); }
function show(i, push=true){
  cur = Math.max(0, Math.min(S.length-1, i));
  const x = S[cur];
  $('slideImg').src = x.img;
  $('slideImg').alt = `第 ${x.page} 頁：${x.title}`;
  $('slideTitle').textContent = x.title;
  $('counter').textContent = `${x.page} / ${S.length}`;
  $('meta').innerHTML = metaHTML(x);
  $('lines').innerHTML = linesHTML(x);
  $('lines').scrollTop = 0;
  document.querySelectorAll('.th').forEach(b => b.setAttribute('aria-current', +b.dataset.i === cur));
  const t = document.querySelector(`.th[data-i="${cur}"]`); if (t) t.scrollIntoView({block:'nearest', inline:'nearest'});
  if (push) history.replaceState(null, '', '#' + x.page);
  const nb = S[cur+1]; if (nb){ const p = new Image(); p.src = nb.img; }
}
function step(d){
  const v = visible(); if (!v.length) return;
  let k = v.indexOf(cur);
  if (k < 0){ k = d > 0 ? v.findIndex(i => i > cur) : v.length - 1 - [...v].reverse().findIndex(i => i < cur); if (k < 0 || k >= v.length) return; show(v[k]); return; }
  k += d; if (k >= 0 && k < v.length) show(v[k]);
}
function applyFilter(){
  const v = new Set(visible());
  document.querySelectorAll('.th').forEach(b => b.classList.toggle('dim', !v.has(+b.dataset.i)));
  if (!v.has(cur) && v.size) {
    const ids = [...v];
    let prev = -1;
    for (const i of ids) { if (i <= cur) prev = i; else break; }
    show(prev < 0 ? ids[0] : prev);
  }
  if (document.body.classList.contains('mode-all')) buildAll();
}
function buildAll(){
  const v = visible();
  $('all').innerHTML = v.map(i => { const x = S[i]; return `<section id="s${x.page}">
    <div class="slidebox"><img loading="lazy" src="${x.img}" alt="第 ${x.page} 頁：${esc(x.title)}" style="width:100%"></div>
    <div class="pn"><div class="meta">${metaHTML(x)}</div><ol class="lines">${linesHTML(x)}</ol></div></section>`; }).join('');
}
$('prev').onclick = () => step(-1);
$('next').onclick = () => step(1);
$('filter').onchange = applyFilter;
$('modeBtn').onclick = () => {
  const on = !document.body.classList.contains('mode-all');
  document.body.classList.toggle('mode-all', on);
  $('modeBtn').setAttribute('aria-pressed', on);
  if (on){ buildAll(); const el = document.getElementById('s' + S[cur].page); if (el) el.scrollIntoView(); }
};
document.addEventListener('keydown', e => {
  if (e.target.matches('input,select,textarea') || document.body.classList.contains('mode-all')) return;
  if (['ArrowRight','PageDown',' '].includes(e.key)){ e.preventDefault(); step(1); }
  else if (['ArrowLeft','PageUp'].includes(e.key)){ e.preventDefault(); step(-1); }
  else if (e.key === 'Home') show(0); else if (e.key === 'End') show(S.length-1);
});
window.addEventListener('hashchange', () => { const n = parseInt(location.hash.slice(1)); if (n) show(n-1, false); });
buildThumbs();
const n0 = parseInt(location.hash.slice(1));
show(n0 ? n0 - 1 : 0, false);
const q = new URLSearchParams(location.search);
if (D.total_lines && q.get('filter') === 'flag'){ $('filter').value = 'flag'; applyFilter(); }
if (q.get('view') === 'all') $('modeBtn').click();
</script>
</body>
</html>
"""


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--pdf", default=DEFAULT_PDF)
    ap.add_argument("--transcript", default=DEFAULT_TRANSCRIPT, help="帶時間戳的逐字稿檔案；傳空字串可建立純投影片")
    ap.add_argument("--hints", default=DEFAULT_HINTS, help="人工補充的圖片文字／錨點（JSON，可省略）")
    ap.add_argument("--out", default=DEFAULT_OUT)
    ap.add_argument("--youtube", default=None,
                    help="內含影片網址的文字檔（預設：逐字稿同資料夾的 youtube.txt）；傳空字串則不加連結")
    ap.add_argument("--title", default=DEFAULT_TITLE)
    args = ap.parse_args()
    if args.youtube is None:
        args.youtube = os.path.join(os.path.dirname(os.path.abspath(args.transcript)), "youtube.txt") if args.transcript else ""
    build(args)


if __name__ == "__main__":
    main()
