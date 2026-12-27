// ---------- Smooth scroll (Lenis) ----------
let lenis;
if (window.Lenis && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  lenis = new Lenis({ duration: 1.2, smoothWheel: true });
  const raf = t => { lenis.raf(t); requestAnimationFrame(raf); };
  requestAnimationFrame(raf);
}

// ---------- Mobile menu ----------
const menuBtn = document.querySelector('.menu-btn');
const overlay = document.querySelector('.overlay');
if (menuBtn && overlay) {
  menuBtn.addEventListener('click', () => {
    const open = overlay.classList.toggle('open');
    document.body.classList.toggle('menu-open', open);
    menuBtn.textContent = open ? 'Close' : 'Menu';
    menuBtn.setAttribute('aria-expanded', open);
    if (lenis) open ? lenis.stop() : lenis.start();
  });
}

// ---------- Smart header ----------
const header = document.querySelector('.header');
let lastY = window.scrollY;
const onScroll = () => {
  const y = window.scrollY;
  if (!header || document.body.classList.contains('menu-open')) { lastY = y; return; }
  header.classList.toggle('scrolled', y > 40);
  if (y > 200 && y > lastY + 4) header.classList.add('hidden');      // scrolling down
  else if (y < lastY - 4 || y <= 200) header.classList.remove('hidden'); // scrolling up / near top
  lastY = y;
};
addEventListener('scroll', onScroll, { passive: true });
onScroll();

// ---------- Home: show the small logo only after the big title ----------
const heroTitle = document.querySelector('.home .hero-title');
if (heroTitle) {
  new IntersectionObserver(([e]) => {
    document.body.classList.toggle('past-title', !e.isIntersecting);
  }).observe(heroTitle);
}

// ---------- Home hero image: 3D tilt that straightens on scroll ----------
const tiltImg = document.querySelector('.home .hero-img');
if (tiltImg && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  tiltImg.classList.add('tilt');
  let dist = 300, ticking = false;
  const measure = () => {
    const r = tiltImg.getBoundingClientRect();
    // scroll distance until the image sits in the middle of the screen
    dist = Math.max(260, r.top + window.scrollY + r.height / 2 - innerHeight / 2);
  };
  const apply = () => {
    ticking = false;
    tiltImg.style.setProperty('--p', Math.min(1, Math.max(0, window.scrollY / dist)).toFixed(3));
  };
  const onTilt = () => { if (!ticking) { ticking = true; requestAnimationFrame(apply); } };
  measure(); apply();
  addEventListener('scroll', onTilt, { passive: true });
  addEventListener('resize', () => { measure(); apply(); });
  addEventListener('load', () => { measure(); apply(); });
}

// ---------- Active nav link ----------
const here = location.pathname.split('/').pop() || 'index.html';
document.querySelectorAll('.nav a, .overlay-link').forEach(a => {
  if (a.getAttribute('href') === here) a.classList.add('active');
});

// ---------- Reveal on scroll ----------
const io = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
  });
}, { threshold: 0.15, rootMargin: '0px 0px -5% 0px' });
document.querySelectorAll('.reveal, .line, .fade, .hero-img').forEach(el => io.observe(el));

// ---------- Work strip: side-by-side projects ----------
const strip = document.querySelector('.strip');
if (strip) {
  const items = [...strip.querySelectorAll('.s-item')];
  const countEl = document.querySelector('.strip-count b');
  const bar = document.querySelector('.strip-progress span');
  const prev = document.querySelector('.strip-prev');
  const next = document.querySelector('.strip-next');
  const pad = () => parseFloat(getComputedStyle(strip).paddingLeft) || 0;
  const maxScroll = () => strip.scrollWidth - strip.clientWidth;
  const current = () => {
    if (strip.scrollLeft >= maxScroll() - 2) return items.length - 1;
    let best = 0, dist = Infinity;
    items.forEach((el, i) => {
      const d = Math.abs(el.offsetLeft - pad() - strip.scrollLeft);
      if (d < dist) { dist = d; best = i; }
    });
    return best;
  };
  const update = () => {
    const i = current(), max = maxScroll();
    if (countEl) countEl.textContent = String(i + 1).padStart(2, '0');
    if (bar) bar.style.transform = 'scaleX(' + (max > 0 ? Math.max(.08, strip.scrollLeft / max) : 1) + ')';
    if (prev) prev.disabled = strip.scrollLeft <= 2;
    if (next) next.disabled = strip.scrollLeft >= max - 2;
  };
  const go = dir => {
    const i = Math.min(items.length - 1, Math.max(0, current() + dir));
    strip.scrollTo({ left: items[i].offsetLeft - pad(), behavior: 'smooth' });
  };
  if (prev) prev.addEventListener('click', () => go(-1));
  if (next) next.addEventListener('click', () => go(1));
  strip.addEventListener('scroll', update, { passive: true });
  addEventListener('resize', update);
  update();

  // Drag with the mouse (touch screens swipe natively)
  let down = false, moved = false, startX = 0, startLeft = 0;
  strip.addEventListener('pointerdown', e => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    down = true; moved = false; startX = e.clientX; startLeft = strip.scrollLeft;
  });
  addEventListener('pointermove', e => {
    if (!down) return;
    const dx = e.clientX - startX;
    if (!moved && Math.abs(dx) > 6) { moved = true; strip.classList.add('dragging'); }
    if (moved) strip.scrollLeft = startLeft - dx;
  });
  const release = () => {
    if (!down) return;
    down = false;
    if (moved) { strip.classList.remove('dragging'); go(0); }
  };
  addEventListener('pointerup', release);
  addEventListener('pointercancel', release);
  strip.addEventListener('click', e => { if (moved) { e.preventDefault(); moved = false; } }, true);

  // Touch screens: the project in the middle of the screen shows in colour
  if (matchMedia('(hover: none)').matches) {
    const colourIo = new IntersectionObserver(entries => {
      entries.forEach(e => e.target.classList.toggle('in-view', e.isIntersecting));
    }, { root: strip, rootMargin: '0px -35% 0px -35%' });
    items.forEach(el => colourIo.observe(el));
  }
}

// ---------- Custom cursor ----------
const cursor = document.querySelector('.cursor');
let mx = innerWidth / 2, my = innerHeight / 2, cx = mx, cy = my;
addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; });
if (cursor && matchMedia('(hover: hover)').matches) {
  const loop = () => {
    cx += (mx - cx) * 0.2; cy += (my - cy) * 0.2;
    cursor.style.left = cx + 'px'; cursor.style.top = cy + 'px';
    requestAnimationFrame(loop);
  };
  loop();
  document.querySelectorAll('a, button, .index-row').forEach(el => {
    el.addEventListener('mouseenter', () => cursor.classList.add('big'));
    el.addEventListener('mouseleave', () => cursor.classList.remove('big'));
  });
}

// ---------- Footer year ----------
document.querySelectorAll('.year-now').forEach(el => el.textContent = new Date().getFullYear());

// ---------- Contact form (placeholder, no backend yet) ----------
const form = document.querySelector('.form');
if (form) {
  form.addEventListener('submit', e => {
    e.preventDefault();
    form.querySelector('.btn-link span').textContent = 'Thank you';
  });
}
