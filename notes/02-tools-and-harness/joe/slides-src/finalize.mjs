// Turns Marp's HTML export into a single self-contained file one folder up.
//
// Marp leaves images as relative paths (assets/xxx.png, in <img src> and in
// background-image:url(...) for ![bg] images). The output lives in the parent
// folder, so those paths would break; instead each image is inlined as a data
// URI. The screenshots are large PNGs (about 10 MB for the ones in use), so on
// macOS they are first scaled to fit 1280 px and re-encoded as JPEG with `sips`
// to keep the page small;
// elsewhere they are inlined as-is.
//
// Relative links (e.g. ../human_note.md) are written for the source folder, so
// they are re-resolved against the output folder, and .md becomes .html, the
// same as the site build does for Markdown pages.
//
// Usage: node finalize.mjs <marp-export.html> <output.html>
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const [input, output] = process.argv.slice(2);
if (!input || !output) {
  console.error('Usage: node finalize.mjs <marp-export.html> <output.html>');
  process.exit(1);
}

const srcDir = path.dirname(new URL(import.meta.url).pathname);
const outDir = path.dirname(path.resolve(output));
const jpegQuality = 75;
const maxSide = 1280; // Marp's 16:9 canvas is 1280×720, so larger screenshots are scaled down.
const hasSips = process.platform === 'darwin' && (() => {
  try { execFileSync('which', ['sips'], { stdio: 'ignore' }); return true; } catch { return false; }
})();
const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'marp-finalize-'));

const mime = { '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.gif': 'image/gif', '.svg': 'image/svg+xml' };
const cache = new Map();

function dataUri(rel) {
  if (cache.has(rel)) return cache.get(rel);
  const file = path.join(srcDir, rel);
  if (!fs.existsSync(file)) {
    console.warn(`missing image: ${rel}`);
    return null;
  }
  let bytes;
  let type = mime[path.extname(file).toLowerCase()];
  if (hasSips && type === 'image/png') {
    const jpg = path.join(tmpDir, `${cache.size}.jpg`);
    execFileSync('sips', ['-Z', String(maxSide), '-s', 'format', 'jpeg', '-s', 'formatOptions', String(jpegQuality), file, '--out', jpg], { stdio: 'ignore' });
    bytes = fs.readFileSync(jpg);
    type = 'image/jpeg';
  } else {
    bytes = fs.readFileSync(file);
  }
  const uri = `data:${type};base64,${bytes.toString('base64')}`;
  cache.set(rel, uri);
  return uri;
}

let html = fs.readFileSync(input, 'utf8');

// Images: assets/<name>.<ext>, wherever Marp put them (src="..." or url(&quot;...&quot;)).
html = html.replace(/assets\/[\w.-]+\.(?:png|jpe?g|webp|gif|svg)/gi, (rel) => dataUri(rel) ?? rel);

// Relative links: re-resolve from the source folder to the output folder.
html = html.replace(/href="([^"]+)"/g, (whole, href) => {
  if (/^(?:[a-z][a-z0-9+.-]*:|#|\/)/i.test(href)) return whole;
  const [p, hash = ''] = href.split(/(?=#)/);
  let target = path.relative(outDir, path.resolve(srcDir, p)).split(path.sep).join('/');
  target = target.replace(/\.md$/i, '.html');
  return `href="${target}${hash}"`;
});

html = html.replace(/<html lang="[^"]*"/, '<html lang="zh-Hant-TW"');

fs.writeFileSync(output, html);
fs.rmSync(tmpDir, { recursive: true, force: true });
console.log(`${output}: ${(fs.statSync(output).size / 1024 / 1024).toFixed(1)} MB, ${cache.size} images inlined${hasSips ? ' (as JPEG)' : ''}`);
