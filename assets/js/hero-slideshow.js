// Landing page slideshow (_includes/hero-slideshow.html).
//
// The page is built with every slide in place and only the first image
// loaded. This script loads the rest after the page, rotates every 7 s, and
// wires up the controls. Rotation pauses while the banner is hovered or has
// focus, and stops for good when the visitor uses any control. With reduced
// motion set it never starts on its own.

(() => {
  const INTERVAL = 7000;

  const root = document.querySelector('.hero-slideshow');
  const controls = root && root.querySelector('.hero-controls');
  const slides = root ? [...root.querySelectorAll('.hero-slide')] : [];
  if (!controls || slides.length < 2) return;

  const live = root.querySelector('.hero-slides');
  const toggle = controls.querySelector('.hero-toggle');
  const dots = [...controls.querySelectorAll('.hero-dot')];
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let current = 0;
  let timer = null;
  let stopped = reduceMotion;
  let hovered = false;
  let focused = false;

  function load(slide) {
    const img = slide.querySelector('img[data-src]');
    if (!img) return;
    img.src = img.dataset.src;
    img.removeAttribute('data-src');
  }

  function show(index) {
    current = (index + slides.length) % slides.length;
    load(slides[current]);
    slides.forEach((slide, i) => slide.classList.toggle('is-active', i === current));
    dots.forEach((dot, i) => {
      dot.classList.toggle('is-active', i === current);
      if (i === current) dot.setAttribute('aria-current', 'true');
      else dot.removeAttribute('aria-current');
    });
  }

  function schedule() {
    clearTimeout(timer);
    timer = null;
    if (stopped || hovered || focused || document.hidden) return;
    timer = setTimeout(() => {
      show(current + 1);
      schedule();
    }, INTERVAL);
  }

  function setStopped(value) {
    stopped = value;
    toggle.setAttribute('aria-label', stopped ? 'Play slideshow' : 'Pause slideshow');
    toggle.firstElementChild.className = stopped ? 'fas fa-play' : 'fas fa-pause';
    // Announce slide changes only when the visitor is driving them.
    live.setAttribute('aria-live', stopped ? 'polite' : 'off');
    schedule();
  }

  function go(index) {
    setStopped(true);
    show(index);
  }

  slides.forEach((slide) => {
    const img = slide.querySelector('img');
    if (img) img.addEventListener('error', () => slide.classList.add('is-broken'));
  });

  controls.querySelector('.hero-prev').addEventListener('click', () => go(current - 1));
  controls.querySelector('.hero-next').addEventListener('click', () => go(current + 1));
  toggle.addEventListener('click', () => setStopped(!stopped));
  dots.forEach((dot, i) => dot.addEventListener('click', () => go(i)));

  root.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft') go(current - 1);
    else if (event.key === 'ArrowRight') go(current + 1);
    else return;
    event.preventDefault();
  });

  root.addEventListener('mouseenter', () => { hovered = true; schedule(); });
  root.addEventListener('mouseleave', () => { hovered = false; schedule(); });
  root.addEventListener('focusin', () => { focused = true; schedule(); });
  root.addEventListener('focusout', (event) => {
    if (root.contains(event.relatedTarget)) return;
    focused = false;
    schedule();
  });
  document.addEventListener('visibilitychange', schedule);

  if (document.readyState === 'complete') slides.forEach(load);
  else window.addEventListener('load', () => slides.forEach(load), { once: true });

  controls.hidden = false;
  setStopped(stopped);
})();
