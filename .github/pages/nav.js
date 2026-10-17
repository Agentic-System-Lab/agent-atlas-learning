// On narrow screens the page list is a drawer that slides in from the left.
(() => {
  const nav = document.getElementById('site-nav');
  const toggle = document.querySelector('.nav-toggle');
  const close = nav.querySelector('.nav-close');
  const backdrop = document.querySelector('.nav-backdrop');
  const main = document.querySelector('main');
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

  toggle.addEventListener('click', () => setOpen(!isOpen()));
  close.addEventListener('click', () => setOpen(false));
  backdrop.addEventListener('click', () => setOpen(false));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && isOpen()) setOpen(false);
  });
  matchMedia('(max-width: 900px)').addEventListener('change', () => isOpen() && setOpen(false));
})();
