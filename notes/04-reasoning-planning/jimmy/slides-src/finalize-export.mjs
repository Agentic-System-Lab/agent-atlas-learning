// Turns open-slide's "Export as HTML" output into a single self-contained file.
//
// The export bundles the open-slide UI stylesheet, whose Geist @font-face rules
// point at ./assets/*.woff2. The slides never use Geist, so those rules are
// dropped instead of shipping an assets/ folder. Any image the slides use is
// inlined from the unzipped assets/ folder as a data URI. Original course slides
// are compressed once per key from resources/. The page language is also set to
// Traditional Chinese so browsers pick the right Han glyphs.
//
// The exported player only listens for keys, so on a phone there is no way to
// change pages. A small script is added that turns taps and swipes into the
// arrow keys the player already handles (see touchNav below). Running this on
// its own output replaces that script instead of adding a second copy.
//
// The same block also turns off text autosizing in mobile WebKit. The exported
// stylesheet only keeps the unprefixed text-size-adjust, which iOS ignores, so
// an iPhone held sideways enlarges paragraph text by about 20% and can push it
// out of its box.
//
// Every page also gets its own URL: slides.html#31 opens page 31 before any of
// its steps are revealed, and the address bar follows along as you change pages
// (see pageLinks below). Like the touch script, it is replaced on a re-run.
//
// Usage: node finalize-export.mjs <exported.html> <output.html>
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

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
    if (document.documentElement.classList.contains('orig-lb-open') || e.touches.length !== 1 || zoomed()) return;
    if (e.target.closest && e.target.closest('a, button, input, select, textarea, [data-no-touch-nav]')) return;
    start = { x: e.touches[0].clientX, y: e.touches[0].clientY, time: Date.now() };
  }, { passive: true });
  document.addEventListener('touchcancel', function () { start = null; }, { passive: true });
  document.addEventListener('touchend', function (e) {
    if (document.documentElement.classList.contains('orig-lb-open')) start = null;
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

// slides.html#29 opens page 29 the way it looks when you arrive with →, before any of
// its steps are revealed. The player keeps its page index to itself, so this drives it
// with keys it already handles: Home shows page 1, and each ArrowRight reveals the next
// step or moves on to the next page, where the steps start hidden. After every key the
// hash is rewritten with replaceState, so the address bar always links to the current
// page without adding one back-button entry per page. Editing the hash jumps there too.
const pageLinks = `<!-- page-links:start -->
<script>
(function () {
  var pages = document.querySelectorAll('.os-page');
  if (!pages.length) return;
  var maxPresses = pages.length + document.querySelectorAll('[data-osd-step]').length;
  var jumping = false;
  function current() {
    for (var i = 0; i < pages.length; i++) if (!pages[i].hidden) return i + 1;
    return 1;
  }
  function press(key) {
    window.dispatchEvent(new KeyboardEvent('keydown', { key: key, cancelable: true }));
  }
  function wanted() {
    var raw = location.hash.slice(1);
    if (!/^[0-9]+$/.test(raw)) return 0;
    return Math.max(1, Math.min(pages.length, parseInt(raw, 10)));
  }
  function sync() {
    var hash = '#' + current();
    if (location.hash !== hash) history.replaceState(history.state, '', hash);
  }
  function open(n) {
    jumping = true;
    press('Home');
    // Home shows page 1 complete, so step back to before its first step.
    if (n === 1) for (var s = pages[0].querySelectorAll('[data-osd-step]').length; s > 0; s--) press('ArrowLeft');
    for (var k = 0; current() < n && k < maxPresses; k++) press('ArrowRight');
    jumping = false;
    sync();
  }
  window.addEventListener('keydown', function () {
    if (!jumping) sync();
  });
  window.addEventListener('hashchange', function () {
    var n = wanted();
    if (n) open(n);
    else sync();
  });
  var n = wanted();
  if (n) open(n);
})();
</script>
<!-- page-links:end -->
`;

// Only the serialized buttons survive open-slide's static export. Read their keys
// directly, so moving a page can never detach its gallery from the slide.
async function embedOriginals(html) {
  const root = path.resolve(import.meta.dirname, '../../../../resources');
  const groups = [...html.matchAll(/\bdata-orig="([^"]+)"/g)].map(([, value]) =>
    JSON.parse(value.replaceAll('&quot;', '"').replaceAll('&amp;', '&')),
  );
  if (!groups.length) throw new Error('No data-orig buttons. Export the updated deck first.');
  const images = {};
  for (const group of groups) {
    if (!Array.isArray(group) || !group.length) throw new Error('Empty original slide list');
    for (const { k, t } of group) {
      // This deck only cites CMU 11-768 L05 and Stanford CS329Z L06; any other key stops the export.
      const match = /^L(05|06)-(\d{2})$/.exec(k);
      if (!match || !t) throw new Error(`Unexpected original slide key or missing title: ${k}`);
      if (images[k]) continue;
      const [, lecture, page] = match;
      const course = lecture === '06' ? 'stanford_cs329z' : 'cmu_11_768';
      const file = path.join(root, course, 'img', lecture, `slide-${page}.jpg`);
      const jpeg = await sharp(file)
        .resize({ width: 1280, withoutEnlargement: true })
        .jpeg({ quality: 62, progressive: true, chromaSubsampling: '4:2:0' })
        .toBuffer();
      images[k] = 'data:image/jpeg;base64,' + jpeg.toString('base64');
    }
  }
  console.log(`縮圖按鈕 ${groups.length} 個，原頁 ${Object.keys(images).length} 張`);
  return `<!-- orig-slides:start -->
<style>
.orig-chip:is(:hover,:focus-visible) { outline: 3px solid var(--osd-accent); }
.orig-chip img { display: block; object-fit: contain; background: white; }
.orig-lb-open { overflow: hidden; }
.orig-lb, .orig-mobile { font-family: system-ui, sans-serif; color: #f4f0e6; }
.orig-lb:not([hidden]) {
  position: fixed; inset: 0; z-index: 1000; display: grid; place-items: center;
  background: rgba(8,14,22,.95); overscroll-behavior: contain;
}
.orig-lb figure {
  margin: 0; display: grid; justify-items: center; align-items: end;
  grid-template-rows: minmax(0, 1fr) auto; width: min(96vw, 1600px);
  max-height: calc(100% - 64px); margin-top: 44px;
}
.orig-lb img {
  width: min(100%, calc((100vh - 120px) * 16 / 9)); max-height: calc(100vh - 120px);
  object-fit: contain;
  user-select: none; -webkit-user-drag: none;
}
.orig-lb figcaption {
  display: grid; grid-template-columns: auto 1fr auto; align-items: center;
  width: 100%; gap: 8px; padding-top: 8px; text-align: center;
  font-size: clamp(13px, 1.4vw, 20px); line-height: 1.35;
}
.orig-lb button, .orig-mobile {
  width: 44px; height: 44px; padding: 0; border-radius: 12px;
  background: #283440; color: #fff; border: 1px solid #85909c;
  font-size: 30px; cursor: pointer; line-height: 1;
}
.orig-lb button:disabled { opacity: .35; cursor: default; }
.orig-lb button:enabled:hover, .orig-mobile:hover { background: #b73d23; }
.orig-lb button:focus-visible, .orig-mobile:focus-visible { outline: 3px solid #f6af75; }
.orig-lb-close { position: absolute; top: 4px; right: max(8px, env(safe-area-inset-right)); }
.orig-mobile { display: none; position: fixed; right: 5px; bottom: 5px; z-index: 20; font-size: 16px; }
@media (pointer: coarse) {
  body:has(.os-page:not([hidden]) .orig-chip) .orig-mobile { display: block; }
}
@media (max-width: 520px) {
  .orig-lb figure { grid-template-rows: auto auto; }
  .orig-lb img { max-height: calc(100dvh - 182px); }
}
</style>
<button type="button" class="orig-mobile" aria-haspopup="dialog" aria-label="放大原始投影片">原頁</button>
<div class="orig-lb" role="dialog" aria-label="原始投影片" aria-modal="true" data-no-touch-nav hidden>
  <button type="button" class="orig-lb-close" aria-label="關閉原頁（Esc）">×</button>
  <figure>
    <img alt="" draggable="false">
    <figcaption>
      <button type="button" aria-label="上一張原頁">‹</button>
      <span aria-live="polite" aria-atomic="true"></span>
      <button type="button" aria-label="下一張原頁">›</button>
    </figcaption>
  </figure>
</div>
<script type="application/json" id="orig-slides-data">${JSON.stringify(images)}</script>
<script>(${installOriginals})();</script>
<!-- orig-slides:end -->
`;
}

function installOriginals() {
  const images = JSON.parse(document.getElementById('orig-slides-data').textContent);
  const stage = document.querySelector('.os-stage');
  const mobile = document.querySelector('.orig-mobile');
  const box = document.querySelector('.orig-lb');
  const picture = box.querySelector('img');
  const caption = box.querySelector('figcaption span');
  const [dismiss, prev, next] = box.querySelectorAll('button');
  const current = () => stage.querySelector('.os-page:not([hidden]) .orig-chip');
  let group, index, trigger, start;

  // On a near-16:9 touch screen the player leaves no black bar for the button.
  // Reserve a strip on the right without changing the player's own frame transform.
  const coarse = matchMedia('(pointer: coarse)');
  function fitControls() {
    const frame = document.getElementById('os-frame');
    const fit = Math.min(innerWidth / frame.offsetWidth, innerHeight / frame.offsetHeight);
    const bottom = (innerHeight - frame.offsetHeight * fit) / 2;
    const right = (innerWidth - frame.offsetWidth * fit) / 2;
    const reserve = coarse.matches && Math.max(bottom, right) < 50;
    const ratio = (innerWidth - 54) / (frame.offsetWidth * fit);
    stage.style.transform = reserve ? 'translateX(-27px) scale(' + ratio + ')' : '';
    // The footer already shows the page number if the floating counter won't fit.
    document.querySelector('.os-counter').hidden = bottom < 36;
  }
  window.addEventListener('resize', fitControls);
  coarse.addEventListener('change', fitControls);
  fitControls();

  function show(i) {
    if (i < 0 || i >= group.length) return;
    index = i;
    const { k, t } = group[i];
    const [lecture, page] = k.split('-');
    const course = lecture === 'L06' ? 'Stanford CS329Z' : 'CMU 11-768';
    picture.src = images[k];
    picture.alt = t;
    caption.textContent = `${course} ${lecture} p.${Number(page)} · ${t} · ${i + 1} / ${group.length}`;
    prev.disabled = i === 0;
    next.disabled = i === group.length - 1;
    if (!box.contains(document.activeElement)) dismiss.focus();
  }

  function open(chip, opener) {
    trigger = opener;
    group = JSON.parse(chip.dataset.orig);
    stage.inert = mobile.inert = true;
    box.hidden = false;
    document.documentElement.classList.add('orig-lb-open');
    show(0);
  }

  function close() {
    if (box.hidden) return;
    box.hidden = true;
    start = null;
    stage.inert = mobile.inert = false;
    document.documentElement.classList.remove('orig-lb-open');
    trigger.focus({ preventScroll: true });
  }

  for (const chip of stage.querySelectorAll('.orig-chip')) {
    const thumb = chip.querySelector('[data-orig-thumb]');
    thumb.src = images[JSON.parse(chip.dataset.orig)[0].k];
    thumb.hidden = false;
    chip.addEventListener('click', () => open(chip, chip));
  }
  mobile.addEventListener('click', () => open(current(), mobile));
  dismiss.addEventListener('click', close);
  prev.addEventListener('click', () => show(index - 1));
  next.addEventListener('click', () => show(index + 1));
  box.addEventListener('click', e => {
    if (e.target === box || e.target.tagName === 'FIGURE') close();
  });
  window.addEventListener('hashchange', close);

  // Capture before the player's window listener, including synthetic keydowns.
  window.addEventListener('keydown', e => {
    const toggle = (e.key === 'o' || e.key === 'O') && !e.repeat && !e.isComposing &&
      !e.ctrlKey && !e.metaKey && !e.altKey && !e.target.isContentEditable &&
      !e.target.closest?.('input, textarea, select');
    if (box.hidden) {
      if (!toggle) return;
      const chip = current();
      if (!chip) return;
      e.preventDefault();
      open(chip, chip);
      return;
    }
    if (!toggle && !['Escape', 'Tab', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown',
      'PageUp', 'PageDown', 'Home', 'End', ' '].includes(e.key)) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    if (toggle || e.key === 'Escape') close();
    else if (e.key === 'ArrowLeft') show(index - 1);
    else if (e.key === 'ArrowRight') show(index + 1);
    else if (e.key === 'Tab') {
      const buttons = [...box.querySelectorAll('button:enabled')];
      const i = buttons.indexOf(document.activeElement);
      buttons[(i + (e.shiftKey ? -1 : 1) + buttons.length) % buttons.length].focus();
    }
  }, true);

  const zoomed = () => window.visualViewport?.scale > 1.01;
  box.addEventListener('touchstart', e => {
    start = e.touches.length === 1 && !zoomed() ? e.touches[0] : null;
  }, { passive: true });
  box.addEventListener('touchcancel', () => { start = null; });
  box.addEventListener('touchend', e => {
    if (!start || e.touches.length) return;
    const dx = e.changedTouches[0].clientX - start.clientX;
    const dy = e.changedTouches[0].clientY - start.clientY;
    start = null;
    if (zoomed() || Math.abs(dx) <= 40 || Math.abs(dx) <= 1.5 * Math.abs(dy)) return;
    e.preventDefault();
    show(index + (dx < 0 ? 1 : -1));
  }, { passive: false });
}

let html = fs.readFileSync(input, 'utf8');
const before = Buffer.byteLength(html);
html = html.replace(/<!-- orig-slides:start -->[\s\S]*?<!-- orig-slides:end -->\n?/g, '');
html = html.replace(/@font-face\s*\{[^}]*url\(["']?\.\/assets\/[^}]*\}/g, '');
html = html.replace(/(src=")(?:\.\/)?assets\/([^"]+)"/g, (match, attr, name) => {
  const type = imageTypes[path.extname(name).toLowerCase()];
  const file = path.join(path.dirname(input), 'assets', name);
  if (!type || !fs.existsSync(file)) return match;
  return `${attr}data:${type};base64,${fs.readFileSync(file).toString('base64')}"`;
});
html = html.replace(/[ \t]+\n/g, '\n');
html = html.replace('<html lang="en">', '<html lang="zh-Hant-TW">');
html = html.replace(/<!-- touch-nav:start -->[\s\S]*?<!-- touch-nav:end -->\n?/, '');
html = html.replace(/<!-- page-links:start -->[\s\S]*?<!-- page-links:end -->\n?/, '');
const bodyEnd = html.lastIndexOf('</body>');
if (bodyEnd < 0) {
  console.error('No </body> to add the touch navigation and page links before');
  process.exit(1);
}
const originals = await embedOriginals(html);
html = html.slice(0, bodyEnd) + touchNav + originals + pageLinks + html.slice(bodyEnd);

const leftover = html.match(/["'(]\.?\/?assets\/[^"')]+/g);
if (leftover) {
  console.error(`Still references local assets: ${[...new Set(leftover)].join(', ')}`);
  process.exit(1);
}

fs.writeFileSync(output, html);
console.log(`Wrote ${output} (${before} → ${Buffer.byteLength(html)} bytes)`);
