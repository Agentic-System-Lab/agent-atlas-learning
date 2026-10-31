// Turns open-slide's "Export as HTML" output into a single self-contained file.
//
// The export bundles the open-slide UI stylesheet, whose Geist @font-face rules
// point at ./assets/*.woff2. The slides never use Geist, so those rules are
// dropped instead of shipping an assets/ folder. The page language is also set
// to Traditional Chinese so browsers pick the right Han glyphs.
//
// Usage: node finalize-export.mjs <exported.html> <output.html>
import fs from 'node:fs';

const [input, output] = process.argv.slice(2);
if (!input || !output) {
  console.error('Usage: node finalize-export.mjs <exported.html> <output.html>');
  process.exit(1);
}

let html = fs.readFileSync(input, 'utf8');
const before = html.length;
html = html.replace(/@font-face\s*\{[^}]*url\(["']?\.\/assets\/[^}]*\}/g, '');
html = html.replace('<html lang="en">', '<html lang="zh-Hant-TW">');

const leftover = html.match(/["'(]\.?\/?assets\/[^"')]+/g);
if (leftover) {
  console.error(`Still references local assets: ${[...new Set(leftover)].join(', ')}`);
  process.exit(1);
}

fs.writeFileSync(output, html);
console.log(`Wrote ${output} (${before} → ${html.length} bytes)`);
