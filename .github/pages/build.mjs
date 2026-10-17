// Builds the GitHub Pages site: every Markdown file in the repo is rendered to
// an HTML page, and every other file (HTML pages, images, code) is copied as-is.
//
// Usage: node .github/pages/build.mjs [output-dir]   (default: _site)
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import MarkdownIt from 'markdown-it';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = execFileSync('git', ['rev-parse', '--show-toplevel'], { cwd: here, encoding: 'utf8' }).trim();
const git = (...args) => execFileSync('git', args, { cwd: root, encoding: 'utf8' }).trim();

const outDir = path.resolve(process.argv[2] ?? path.join(root, '_site'));
const outRel = path.relative(root, outDir).split(path.sep).join('/');

// Tracked files plus new, not-ignored ones, minus dotfiles/dot-dirs and the output itself.
const files = git('ls-files', '-z', '--cached', '--others', '--exclude-standard')
  .split('\0')
  .filter(Boolean)
  .filter((f) => !f.split('/').some((seg) => seg.startsWith('.') || seg === 'node_modules'))
  .filter((f) => outRel.startsWith('..') || !(f === outRel || f.startsWith(`${outRel}/`)))
  .filter((f) => fs.existsSync(path.join(root, f)));
const fileSet = new Set(files);

const isMarkdown = (f) => /\.md$/i.test(f);

// README.md becomes the folder's index.html unless the folder already has an index.md.
function outputPath(file) {
  if (!isMarkdown(file)) return file;
  const dir = path.posix.dirname(file);
  const base = path.posix.basename(file).replace(/\.md$/i, '');
  const asIndex = base.toLowerCase() === 'readme' && !fileSet.has(path.posix.join(dir, 'index.md'));
  return path.posix.join(dir, `${asIndex ? 'index' : base}.html`);
}

const escapeHtml = (s) =>
  s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

// Relative href from one output page to another output path.
function relHref(fromOut, toOut) {
  const rel = path.posix.relative(path.posix.dirname(fromOut), toOut);
  return encodeURI(rel || path.posix.basename(toOut));
}

// Links to other Markdown files point at their rendered pages instead.
function rewriteHref(href, fromFile) {
  if (/^([a-z][a-z0-9+.-]*:|\/\/|\/|#)/i.test(href)) return href;
  const [, p, rest] = href.match(/^([^?#]*)(.*)$/);
  if (!isMarkdown(p)) return href;
  let target;
  try {
    target = path.posix.normalize(path.posix.join(path.posix.dirname(fromFile), decodeURI(p)));
  } catch {
    return href;
  }
  const out = fileSet.has(target) ? outputPath(target) : target.replace(/\.md$/i, '.html');
  return relHref(outputPath(fromFile), out) + rest;
}

// GitHub-style heading ids, so links like #注意事項 keep working.
function slugify(text) {
  return text
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}\p{Pc}\- ]/gu, '')
    .replace(/ /g, '-');
}

const md = new MarkdownIt({ html: true, linkify: true });

md.core.ruler.push('heading_ids', (state) => {
  const seen = new Map();
  const tokens = state.tokens;
  for (let i = 0; i < tokens.length; i++) {
    if (tokens[i].type !== 'heading_open') continue;
    const inline = tokens[i + 1];
    const text = inline.children
      .filter((t) => t.type === 'text' || t.type === 'code_inline')
      .map((t) => t.content)
      .join('');
    let id = slugify(text) || 'section';
    const n = seen.get(id) ?? 0;
    seen.set(id, n + 1);
    if (n) id = `${id}-${n}`;
    tokens[i].attrSet('id', id);
    if (tokens[i].tag !== 'h1') {
      const anchor = new state.Token('html_inline', '', 0);
      anchor.content = ` <a class="anchor" href="#${escapeHtml(id)}" aria-label="連結到這個標題">#</a>`;
      inline.children.push(anchor);
    }
  }
});

// GFM task lists: "- [ ] todo" / "- [x] done".
md.core.ruler.push('task_lists', (state) => {
  const tokens = state.tokens;
  for (let i = 2; i < tokens.length; i++) {
    const inline = tokens[i];
    const item = tokens[i - 2];
    if (inline.type !== 'inline' || tokens[i - 1].type !== 'paragraph_open' || item.type !== 'list_item_open') continue;
    const first = inline.children[0];
    const m = first?.type === 'text' && first.content.match(/^\[([ xX])\](?:[ \t]|$)/);
    if (!m) continue;
    first.content = first.content.slice(m[0].length);
    const box = new state.Token('html_inline', '', 0);
    box.content = `<input type="checkbox" disabled${m[1] === ' ' ? '' : ' checked'}> `;
    inline.children.unshift(box);
    item.attrJoin('class', 'task-list-item');
    for (let j = i - 3; j >= 0; j--) {
      if (/_list_open$/.test(tokens[j].type) && tokens[j].level === item.level - 1) {
        tokens[j].attrJoin('class', 'contains-task-list');
        break;
      }
    }
  }
});

const renderToken = (tokens, idx, options, env, self) => self.renderToken(tokens, idx, options);
const linkOpen = md.renderer.rules.link_open ?? renderToken;
md.renderer.rules.link_open = (tokens, idx, options, env, self) => {
  const href = tokens[idx].attrGet('href');
  if (href) tokens[idx].attrSet('href', rewriteHref(href, env.file));
  return linkOpen(tokens, idx, options, env, self);
};
md.renderer.rules.table_open = () => '<div class="table-wrap">\n<table>\n';
md.renderer.rules.table_close = () => '</table>\n</div>\n';

function firstHeading(tokens) {
  const i = tokens.findIndex((t) => t.type === 'heading_open' && t.tag === 'h1');
  if (i < 0) return null;
  return tokens[i + 1].children
    .filter((t) => t.type === 'text' || t.type === 'code_inline')
    .map((t) => t.content)
    .join('')
    .trim();
}

// Parse every Markdown file first so the navigation can list all pages.
const pages = files.map((file) => {
  const out = outputPath(file);
  if (!isMarkdown(file)) return { file, out, html: /\.html?$/i.test(file) };
  const env = { file };
  const tokens = md.parse(fs.readFileSync(path.join(root, file), 'utf8'), env);
  return { file, out, html: true, markdown: true, env, tokens, title: firstHeading(tokens) };
});
const navPages = pages.filter((p) => p.html);
const siteTitle = pages.find((p) => p.out === 'index.html')?.title ?? path.basename(root);

// Pages linked from the site header on every page, when they exist.
const headerLinks = [['CONTRIBUTORS.md', '貢獻者']]
  .map(([file, text]) => ({ page: pages.find((p) => p.file === file), text }))
  .filter((l) => l.page);

function buildTree() {
  const tree = { dirs: new Map(), pages: [], index: null };
  for (const p of navPages) {
    const parts = p.out.split('/');
    const name = parts.pop();
    let node = tree;
    for (const part of parts) {
      if (!node.dirs.has(part)) node.dirs.set(part, { dirs: new Map(), pages: [], index: null });
      node = node.dirs.get(part);
    }
    if (name === 'index.html') node.index = p;
    else node.pages.push(p);
  }
  return tree;
}
const tree = buildTree();
const byName = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
const label = (p) => path.posix.basename(p.file);

function navLink(current, p, text) {
  const cur = p.out === current.out ? ' aria-current="page"' : '';
  const title = p.title ? ` title="${escapeHtml(p.title)}"` : '';
  return `<a href="${relHref(current.out, p.out)}"${cur}${title}>${escapeHtml(text)}</a>`;
}

function renderNode(current, node) {
  const items = [];
  for (const p of [...node.pages].sort((a, b) => byName(a.out, b.out))) {
    items.push(`<li>${navLink(current, p, label(p))}</li>`);
  }
  for (const [name, child] of [...node.dirs].sort(([a], [b]) => byName(a, b))) {
    const head = child.index
      ? navLink(current, child.index, `${name}/`)
      : `<span class="dir">${escapeHtml(name)}/</span>`;
    const sub = child.pages.length || child.dirs.size ? renderNode(current, child) : '';
    items.push(`<li>${head}${sub}</li>`);
  }
  return `<ul>${items.join('')}</ul>`;
}

function renderNav(current) {
  const home = tree.index ? `<li>${navLink(current, tree.index, '首頁')}</li>` : '';
  const rest = renderNode(current, tree).replace(/^<ul>|<\/ul>$/g, '');
  return `<nav class="site-nav" id="site-nav" aria-label="所有頁面">
    <div class="nav-inner">
      <div class="nav-head"><h2>所有頁面</h2><button class="nav-close" type="button" aria-label="關閉選單">×</button></div>
      <ul>${home}${rest}</ul>
    </div>
  </nav>
  <div class="nav-backdrop"></div>`;
}

function renderBreadcrumbs(current) {
  if (current.out === 'index.html') return '';
  const parts = current.out.split('/');
  const name = parts.pop();
  const crumbs = [tree.index ? navLink(current, tree.index, '首頁') : '<span>首頁</span>'];
  let node = tree;
  for (const part of parts) {
    node = node.dirs.get(part);
    const isCurrent = node.index === current;
    crumbs.push(node.index && !isCurrent ? navLink(current, node.index, part) : `<span>${escapeHtml(part)}</span>`);
  }
  if (name !== 'index.html') crumbs.push(`<span>${escapeHtml(label(current))}</span>`);
  return `<nav class="breadcrumbs" aria-label="目前位置">${crumbs.join('<span class="sep">/</span>')}</nav>`;
}

const css = fs.readFileSync(path.join(here, 'style.css'), 'utf8');
const navScript = fs.readFileSync(path.join(here, 'nav.js'), 'utf8');
const favicon =
  "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>📚</text></svg>";

function renderPage(p) {
  const body = md.renderer.render(p.tokens, md.options, p.env);
  const title = p.out === 'index.html' || !p.title ? siteTitle : `${p.title} · ${siteTitle}`;
  const home = tree.index ? relHref(p.out, tree.index.out) : '#';
  return `<!doctype html>
<html lang="zh-Hant-TW">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light dark">
<title>${escapeHtml(title)}</title>
<link rel="icon" href="${favicon}">
<style>
${css}</style>
<script>document.documentElement.classList.add('js');</script>
</head>
<body>
<header class="site-header">
  <a class="brand" href="${home}">${escapeHtml(siteTitle)}</a>
  <div class="header-links">
    ${headerLinks.map((l) => navLink(p, l.page, l.text)).join('\n    ')}
    <button class="nav-toggle" type="button" aria-controls="site-nav" aria-expanded="false">
      <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M2 4h12M2 8h12M2 12h12" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>
      <span class="nav-toggle-label">所有頁面</span>
    </button>
  </div>
</header>
<div class="layout">
  <main class="content">
    ${renderBreadcrumbs(p)}
    <article class="markdown-body">
${body}    </article>
  </main>
  ${renderNav(p)}
</div>
<script>
${navScript}</script>
</body>
</html>
`;
}

fs.rmSync(outDir, { recursive: true, force: true });
for (const p of pages) {
  const dest = path.join(outDir, p.out);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  if (p.markdown) {
    fs.writeFileSync(dest, renderPage(p));
  } else if (p.html) {
    // Hand-written HTML pages can link to Markdown files too.
    const src = fs.readFileSync(path.join(root, p.file), 'utf8');
    fs.writeFileSync(dest, src.replace(/(\shref=)(["'])([^"']*)\2/gi, (m, attr, q, href) => `${attr}${q}${rewriteHref(href, p.file)}${q}`));
  } else {
    fs.copyFileSync(path.join(root, p.file), dest);
  }
}
console.log(`Built ${navPages.length} pages (${pages.length} files) into ${outDir}`);
