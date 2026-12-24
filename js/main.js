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

// ---------- Work images: colour when scrolled to (touch devices) ----------
if (matchMedia('(hover: none)').matches) {
  const colourIo = new IntersectionObserver(entries => {
    entries.forEach(e => e.target.classList.toggle('in-view', e.isIntersecting));
  }, { rootMargin: '-35% 0px -35% 0px' });
  document.querySelectorAll('.g-item, .index-row').forEach(el => colourIo.observe(el));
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

// ---------- Work index: image follows cursor ----------
const floatBox = document.querySelector('.float-img');
if (floatBox) {
  const imgs = [...floatBox.querySelectorAll('img')];
  let fx = mx, fy = my;
  const follow = () => {
    fx += (mx - fx) * 0.12; fy += (my - fy) * 0.12;
    floatBox.style.left = fx + 'px'; floatBox.style.top = fy + 'px';
    requestAnimationFrame(follow);
  };
  follow();
  document.querySelectorAll('.index-row').forEach((row, i) => {
    row.addEventListener('mouseenter', () => {
      floatBox.classList.add('show');
      imgs.forEach((im, j) => im.classList.toggle('on', j === i));
    });
    row.addEventListener('mouseleave', () => floatBox.classList.remove('show'));
  });
}

// ---------- Footer year ----------
document.querySelectorAll('.year-now').forEach(el => el.textContent = new Date().getFullYear());

// ---------- Contact form (placeholder, no backend yet) ----------
const form = document.querySelector('.form');
if (form) {
  form.addEventListener('submit', e => {
    e.preventDefault();
    form.querySelector('.circle-btn span').textContent = 'Thank you';
  });
}
