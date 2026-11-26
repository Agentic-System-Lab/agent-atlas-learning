const D = JSON.parse(document.getElementById('data').textContent);
const S = D.slides;
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const vlink = sec => D.video ? D.video + (D.video.includes('?') ? '&' : '?') + 't=' + sec : null;
const flagged = x => x.status === 'low' || x.status === 'skipped' || x.lines.some(l => l.unc);
const statusLabel = slide => slide.status === 'skipped' ? '未配對' : slide.label;
let cur = 0;

$('title').textContent = D.title;
document.title = D.title;
const C = D.counts;
$('legend').innerHTML = [['high','對應明確'],['medium','大致可靠'],['low','需確認'],['skipped','未配對'],['manual','人工指定']]
  .filter(([k]) => C[k]).map(([k,l]) => `<span class="st-${k}"><span class="dot"></span>${l} ${C[k]}</span>`).join('')
  + (D.uncertain_lines ? `<span><span class="dot" style="background:#e0a100"></span>邊界不確定 ${D.uncertain_lines} 行</span>` : '');
if (!D.total_lines){
  document.body.classList.add('slides-only');
  $('legend').textContent = D.chapters ? '錄影章節' : '投影片版';
  $('modeBtn').title = '依序展開所有投影片';
}

function metaHTML(x){
  let h = `<div class="row1"><span class="badge st-${x.status}">${esc(statusLabel(x))}</span><b>第 ${x.page} 頁</b>`;
  if (x.lines.length && document.body.dataset.transcriptFormat === 'segments'){
    h += `<span class="time">首段 ${esc(x.start)}</span><span style="color:var(--mute)">${x.lines.length} 段轉錄</span>`;
  } else if (x.lines.length){
    const d = x.duration >= 60 ? `${Math.floor(x.duration/60)} 分 ${String(x.duration%60).padStart(2,'0')} 秒` : `${x.duration} 秒`;
    h += `<span class="time">${esc(x.start)} – ${esc(x.end)}</span><span style="color:var(--mute)">${d}・${x.lines.length} 行</span>`;
  }
  h += `</div>`;
  if (x.keywords.length){
    h += `<p class="why"><b>配對依據：</b>這段講到本頁的 `
      + x.keywords.map(k => `<span class="kw${k.from_image?' img':''}" title="${k.from_image?'來自圖片文字（人工抄錄）':'來自 PDF 文字'}・出現 ${k.n} 次">${esc(k.w)}</span>`).join('') + `</p>`;
  }
  if (x.status === 'skipped'){
    h += `<div class="warn">本頁尚未配到獨立的轉錄段落。可從鄰近頁面的時間戳回看（參考位置在 ${esc(x.position)} 之後）。</div>`;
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
  $('thumbs').innerHTML = S.map((x,i) => `<button class="th" data-i="${i}" title="第 ${x.page} 頁${D.total_lines ? '・'+esc(statusLabel(x)) : ''}${x.start?'・'+esc(x.start):''}">
    <img loading="lazy" src="${x.thumb}" alt="第 ${x.page} 頁縮圖"><span class="n st-${x.status}"><span class="dot"></span><b>${x.page}</b>${D.total_lines ? esc(x.start ? x.start.replace(/^00:/,'') : statusLabel(x)) : ''}</span></button>`).join('');
  $('thumbs').addEventListener('click', e => { const b = e.target.closest('.th'); if (b) {
    show(+b.dataset.i);
    if (matchMedia('(max-width:1100px)').matches) $('stage').scrollIntoView({block:'start'});
  } });
}
function visible(){ return $('filter').value === 'flag' ? S.map((x,i)=>i).filter(i => flagged(S[i])) : S.map((x,i)=>i); }
function show(i, push=true){
  const shouldReveal = push && matchMedia('(max-width:1100px)').matches &&
    $('stage').getBoundingClientRect().bottom < document.querySelector('header').offsetHeight;
  cur = Math.max(0, Math.min(S.length-1, i));
  const x = S[cur];
  $('slideImg').src = x.img;
  $('slideImg').alt = `第 ${x.page} 頁：${x.title}`;
  $('slideTitle').textContent = x.title;
  if (D.chapters) {
    const chapter = D.chapters.filter(item => item.page && item.page <= x.page).pop();
    const anchor = $('chapterLink');
    anchor.href = vlink(chapter.sec);
    anchor.textContent = chapter.time + '　' + chapter.title;
  }
  $('counter').textContent = `${x.page} / ${S.length}`;
  $('meta').innerHTML = metaHTML(x);
  $('lines').innerHTML = linesHTML(x);
  $('lines').scrollTop = 0;
  document.querySelectorAll('.th').forEach(b => b.setAttribute('aria-current', +b.dataset.i === cur));
  const t = document.querySelector(`.th[data-i="${cur}"]`); if (t){
    const rail = $('thumbs'), view = rail.getBoundingClientRect(), item = t.getBoundingClientRect();
    if (item.left < view.left) rail.scrollLeft += item.left - view.left;
    else if (item.right > view.right) rail.scrollLeft += item.right - view.right;
    if (item.top < view.top) rail.scrollTop += item.top - view.top;
    else if (item.bottom > view.bottom) rail.scrollTop += item.bottom - view.bottom;
  }
  if (document.body.classList.contains('mode-all')) {
    document.getElementById('s' + x.page)?.scrollIntoView({block:'start'});
  } else if (shouldReveal) {
    $('stage').scrollIntoView({block:'start'});
  }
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
  if (e.target.matches('input,select,textarea') || (e.key === ' ' && e.target.closest('button,a,summary')) || document.body.classList.contains('mode-all')) return;
  if (['ArrowRight','PageDown',' '].includes(e.key)){ e.preventDefault(); step(1); }
  else if (['ArrowLeft','PageUp'].includes(e.key)){ e.preventDefault(); step(-1); }
  else if (e.key === 'Home') show(0); else if (e.key === 'End') show(S.length-1);
});
window.addEventListener('hashchange', () => { const n = parseInt(location.hash.slice(1)); if (n) show(n-1, false); });
const chaptersMenu = document.querySelector('.chapter-pick');
if (chaptersMenu) {
  document.addEventListener('click', event => {
    const pageLink = event.target.closest('.chapter-list a[href^="#"]');
    if (pageLink) {
      event.preventDefault();
      chaptersMenu.open = false;
      chaptersMenu.querySelector('summary').focus({preventScroll:true});
      show(Number(pageLink.hash.slice(1)) - 1);
    } else if (!chaptersMenu.contains(event.target)) {
      chaptersMenu.open = false;
    }
  });
  chaptersMenu.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      chaptersMenu.open = false;
      chaptersMenu.querySelector('summary').focus();
    }
  });
}
const header = document.querySelector('header');
function measureHeader(){ document.documentElement.style.setProperty('--header-height', header.offsetHeight+'px'); }
measureHeader();
if ('ResizeObserver' in window) new ResizeObserver(measureHeader).observe(header);
buildThumbs();
const n0 = parseInt(location.hash.slice(1));
show(n0 ? n0 - 1 : 0, false);
const q = new URLSearchParams(location.search);
if (D.total_lines && q.get('filter') === 'flag'){ $('filter').value = 'flag'; applyFilter(); }
if (q.get('view') === 'all') $('modeBtn').click();
