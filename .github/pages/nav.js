// Keep the page list in place as the reader moves through the site.
(() => {
  const nav = document.getElementById('site-nav');
  const toggle = document.querySelector('.nav-toggle');
  const close = nav.querySelector('.nav-close');
  const backdrop = document.querySelector('.nav-backdrop');
  const main = document.querySelector('main');
  const narrow = matchMedia('(max-width: 900px)');
  const inner = nav.querySelector('.nav-inner');
  const folders = nav.querySelectorAll('details[data-dir]');
  const storageKey = 'agent-atlas:sidebar:' + document.querySelector('.brand').pathname;
  const scroller = () => narrow.matches ? nav : inner;
  const isOpen = () => document.body.classList.contains('nav-open');

  function setOpen(open) {
    document.body.classList.toggle('nav-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    main.inert = open;
    if (open) {
      close.focus({ preventScroll: true });
    } else if (nav.contains(document.activeElement)) {
      toggle.focus();
    }
  }

  function saveState() {
    const state = {
      openDirs: Array.from(nav.querySelectorAll('details[open]'), folder => folder.dataset.dir),
      scrollTop: scroller().scrollTop,
      drawerOpen: isOpen(),
    };
    try {
      sessionStorage.setItem(storageKey, JSON.stringify(state));
    } catch {
      // Storage can be disabled by the browser.
    }
  }

  function restoreState() {
    let state;
    try {
      state = JSON.parse(sessionStorage.getItem(storageKey));
    } catch {
      return;
    }
    if (!Array.isArray(state?.openDirs)) return;
    const openDirs = new Set(state.openDirs);
    for (const folder of folders) folder.open = openDirs.has(folder.dataset.dir);
    if (narrow.matches) setOpen(state.drawerOpen === true);
    scroller().scrollTop = state.scrollTop;
  }

  restoreState();
  window.addEventListener('pagehide', saveState);
  window.addEventListener('pageshow', event => {
    if (event.persisted) restoreState();
  });

  toggle.addEventListener('click', () => setOpen(!isOpen()));
  close.addEventListener('click', () => setOpen(false));
  backdrop.addEventListener('click', () => setOpen(false));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && isOpen()) setOpen(false);
  });
  narrow.addEventListener('change', () => isOpen() && setOpen(false));
})();
