// Local preview of the GitHub Pages site: builds it into _site, serves it, and
// rebuilds and reloads the browser whenever a file in the repo changes.
//
// Usage: node .github/pages/serve.mjs [port]   (default: 4000)
import { execFileSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = execFileSync('git', ['rev-parse', '--show-toplevel'], { cwd: here, encoding: 'utf8' }).trim();
const outDir = path.join(root, '_site');
const port = Number(process.argv[2] ?? 4000);

if (!fs.existsSync(path.join(here, 'node_modules', 'markdown-it'))) {
  console.error('Dependencies are missing. Run `npm ci` in .github/pages first.');
  process.exit(1);
}

const runBuild = () =>
  new Promise((resolve) => {
    spawn(process.execPath, [path.join(here, 'build.mjs'), outDir], { stdio: 'inherit' }).on('exit', (code) =>
      resolve(code === 0),
    );
  });

// Open pages listen on /__reload and reload after each successful rebuild.
const clients = new Set();
const reloadScript = `<script>new EventSource('/__reload').onmessage = () => location.reload();</script>`;

let building = false;
let again = false;
async function rebuild() {
  if (building) {
    again = true;
    return;
  }
  building = true;
  do {
    again = false;
    if (await runBuild()) {
      for (const res of clients) res.write('data: reload\n\n');
    } else {
      console.error('Build failed; still serving the previous build.');
    }
  } while (again);
  building = false;
}

// Rebuild on changes to site content or to the build itself, but not to the
// output, dependencies, or other dot-directories such as .git.
function affectsSite(filename) {
  if (!filename) return true;
  const segs = filename.split(/[\\/]/);
  if (segs[0] === '_site' || segs.includes('node_modules')) return false;
  if (segs[0] === '.github' && segs[1] === 'pages') return true;
  return !segs.some((s) => s.startsWith('.'));
}

const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.pdf': 'application/pdf',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
};

const statOrNull = (f) => fs.statSync(f, { throwIfNoEntry: false }) ?? null;

function send(req, res, status, headers, body) {
  res.writeHead(status, { 'Cache-Control': 'no-store', ...headers });
  res.end(req.method === 'HEAD' ? undefined : body);
}

// Resolves URLs the way GitHub Pages does: /dir/ serves dir/index.html, /dir
// redirects to /dir/, and /page serves page.html.
function handle(req, res) {
  const url = new URL(req.url, 'http://localhost');
  if (url.pathname === '/__reload') {
    res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-store' });
    res.write(': connected\n\n');
    clients.add(res);
    req.on('close', () => clients.delete(res));
    return;
  }

  let pathname;
  try {
    pathname = decodeURIComponent(url.pathname);
  } catch {
    return send(req, res, 400, { 'Content-Type': 'text/plain; charset=utf-8' }, 'Bad request');
  }
  let file = path.join(outDir, pathname);
  let stat = file === outDir || file.startsWith(outDir + path.sep) ? statOrNull(file) : null;
  if (stat?.isDirectory()) {
    if (!url.pathname.endsWith('/')) return send(req, res, 301, { Location: `${url.pathname}/${url.search}` });
    file = path.join(file, 'index.html');
    stat = statOrNull(file);
  } else if (!stat && statOrNull(`${file}.html`)?.isFile()) {
    file = `${file}.html`;
    stat = statOrNull(file);
  }

  if (!stat?.isFile()) {
    const page = `<!doctype html>\n<meta charset="utf-8">\n<title>404</title>\n<p>找不到這個頁面。<a href="/">回首頁</a></p>\n${reloadScript}\n`;
    return send(req, res, 404, { 'Content-Type': types['.html'] }, page);
  }
  const type = types[path.extname(file).toLowerCase()] ?? 'application/octet-stream';
  let body = fs.readFileSync(file);
  if (type === types['.html']) {
    const html = body.toString('utf8');
    const i = html.lastIndexOf('</body>');
    body = i < 0 ? html + reloadScript : html.slice(0, i) + reloadScript + html.slice(i);
  }
  send(req, res, 200, { 'Content-Type': type }, body);
}

if (!(await runBuild())) process.exit(1);

let timer;
fs.watch(root, { recursive: true }, (event, filename) => {
  if (!affectsSite(filename)) return;
  clearTimeout(timer);
  timer = setTimeout(rebuild, 100);
});

http
  .createServer(handle)
  .on('error', (err) => {
    if (err.code !== 'EADDRINUSE') throw err;
    console.error(`Port ${port} is in use. Pick another one: npm run preview -- ${port + 1}`);
    process.exit(1);
  })
  .listen(port, '127.0.0.1', () => {
    console.log(`\nPreview: http://localhost:${port}/\nWatching for changes. Press Ctrl+C to stop.`);
  });
