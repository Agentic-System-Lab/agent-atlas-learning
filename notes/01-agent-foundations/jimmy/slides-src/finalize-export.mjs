// Turns open-slide's "Export as HTML" output into a single self-contained file.
//
// The export bundles the open-slide UI stylesheet, whose Geist @font-face rules
// point at ./assets/*.woff2. The slides never use Geist, so those rules are
// dropped instead of shipping an assets/ folder. Images the slides do use (the
// AIMA cover and the Agent Loop visualizer screenshot) are inlined from the
// unzipped assets/ folder as data URIs. The page language is also set to
// Traditional Chinese so browsers pick the right Han glyphs.
//
// The exported player only listens for keys, so on a phone there is no way to
// change pages. A small script is added that turns taps and swipes into the
// arrow keys the player already handles (see touchNav below). Running this on
// its own output replaces that script instead of adding a second copy.
//
// The same block also turns off text autosizing in mobile WebKit. The exported
// stylesheet only keeps the unprefixed text-size-adjust, which iOS ignores, so
// an iPhone held sideways enlarges paragraph text by about 20% and pushes it
// out of fixed-height boxes such as the page 29 math panel.
//
// Usage: node finalize-export.mjs <exported.html> <output.html>
import fs from 'node:fs';
import path from 'node:path';

const [input, output] = process.argv.slice(2);
if (!input || !output) {
  console.error('Usage: node finalize-export.mjs <exported.html> <output.html>');
  process.exit(1);
}

const imageTypes = { '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp' };

// Tap the right half or swipe left: next. Tap the left half or swipe right: previous.
// Gestures are replayed as ArrowRight / ArrowLeft keydowns on window, so pages with
// <Step>s reveal one step per tap exactly as they do with the keyboard. Taps on links
// are left alone, and nothing happens while the page is pinch-zoomed, so a one-finger
// drag still pans. touch-action: manipulation stops quick taps from zooming the page.
// -webkit-text-size-adjust keeps every font at the size the slide sets.
const touchNav = `<!-- touch-nav:start -->
<style>html, body { touch-action: manipulation; -webkit-text-size-adjust: 100%; text-size-adjust: 100%; }</style>
<script>
(function () {
  var start = null;
  function zoomed() {
    return window.visualViewport ? window.visualViewport.scale > 1.01 : false;
  }
  document.addEventListener('touchstart', function (e) {
    start = null;
    if (e.touches.length !== 1 || zoomed()) return;
    if (e.target.closest && e.target.closest('a, button, input, select, textarea')) return;
    start = { x: e.touches[0].clientX, y: e.touches[0].clientY, time: Date.now() };
  }, { passive: true });
  document.addEventListener('touchcancel', function () { start = null; }, { passive: true });
  document.addEventListener('touchend', function (e) {
    if (!start || e.touches.length) return;
    var t = e.changedTouches[0];
    var dx = t.clientX - start.x;
    var dy = t.clientY - start.y;
    var quick = Date.now() - start.time < 700;
    start = null;
    if (!quick) return;
    var key = null;
    if (Math.abs(dx) > 40 && Math.abs(dx) > 1.5 * Math.abs(dy)) key = dx < 0 ? 'ArrowRight' : 'ArrowLeft';
    else if (Math.abs(dx) < 12 && Math.abs(dy) < 12) key = t.clientX < window.innerWidth / 2 ? 'ArrowLeft' : 'ArrowRight';
    if (!key) return;
    // Without this the browser follows up with a click on whatever the new page has under the finger.
    e.preventDefault();
    window.dispatchEvent(new KeyboardEvent('keydown', { key: key, cancelable: true }));
  }, { passive: false });
})();
</script>
<!-- touch-nav:end -->
`;

let html = fs.readFileSync(input, 'utf8');
const before = html.length;
html = html.replace(/@font-face\s*\{[^}]*url\(["']?\.\/assets\/[^}]*\}/g, '');
html = html.replace(/(src=")(?:\.\/)?assets\/([^"]+)"/g, (match, attr, name) => {
  const type = imageTypes[path.extname(name).toLowerCase()];
  const file = path.join(path.dirname(input), 'assets', name);
  if (!type || !fs.existsSync(file)) return match;
  return `${attr}data:${type};base64,${fs.readFileSync(file).toString('base64')}"`;
});
html = html.replace('<html lang="en">', '<html lang="zh-Hant-TW">');
html = html.replace(/<!-- touch-nav:start -->[\s\S]*?<!-- touch-nav:end -->\n?/, '');
const bodyEnd = html.lastIndexOf('</body>');
if (bodyEnd < 0) {
  console.error('No </body> to add the touch navigation before');
  process.exit(1);
}
html = html.slice(0, bodyEnd) + touchNav + html.slice(bodyEnd);

const leftover = html.match(/["'(]\.?\/?assets\/[^"')]+/g);
if (leftover) {
  console.error(`Still references local assets: ${[...new Set(leftover)].join(', ')}`);
  process.exit(1);
}

fs.writeFileSync(output, html);
console.log(`Wrote ${output} (${before} → ${html.length} bytes)`);
