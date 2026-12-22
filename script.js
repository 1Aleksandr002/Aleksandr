// ---------- Мобильное меню ----------
const burger = document.getElementById('burger');
const nav = document.getElementById('nav');
burger.addEventListener('click', () => {
  const open = nav.classList.toggle('is-open');
  burger.classList.toggle('is-open', open);
  burger.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
});
nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
  nav.classList.remove('is-open');
  burger.classList.remove('is-open');
}));

// ---------- Обратный отсчёт до Нового года ----------
const cd = {
  d: document.querySelector('[data-cd="d"]'),
  h: document.querySelector('[data-cd="h"]'),
  m: document.querySelector('[data-cd="m"]'),
  s: document.querySelector('[data-cd="s"]'),
};
function tick() {
  const now = new Date();
  let target = new Date(now.getFullYear() + 1, 0, 1);
  let diff = Math.max(0, target - now);
  const pad = n => String(n).padStart(2, '0');
  cd.d.textContent = pad(Math.floor(diff / 864e5));
  cd.h.textContent = pad(Math.floor(diff / 36e5) % 24);
  cd.m.textContent = pad(Math.floor(diff / 6e4) % 60);
  cd.s.textContent = pad(Math.floor(diff / 1e3) % 60);
}
tick();
setInterval(tick, 1000);

// ---------- Калькулятор калорий (Миффлин — Сан Жеор) ----------
const form = document.getElementById('calcForm');
const ranges = ['height', 'weight', 'age'].map(id => document.getElementById(id));
const out = id => document.getElementById(id);

function paintRange(r) {
  const p = ((r.value - r.min) / (r.max - r.min)) * 100;
  r.style.setProperty('--p', p + '%');
  out(r.id + 'Out').textContent = r.value;
}

let shownKcal = 0;
function animateTo(el, to) {
  const from = shownKcal;
  const start = performance.now();
  const step = t => {
    const k = Math.min(1, (t - start) / 500);
    const v = Math.round(from + (to - from) * (1 - Math.pow(1 - k, 3)));
    el.textContent = v.toLocaleString('ru-RU');
    if (k < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
  shownKcal = to;
}

function calc() {
  ranges.forEach(paintRange);
  const sex = form.sex.value;
  const h = +ranges[0].value, w = +ranges[1].value, a = +ranges[2].value;
  const act = +form.act.value;
  const goal = +form.goal.value;

  const bmr = 10 * w + 6.25 * h - 5 * a + (sex === 'm' ? 5 : -161);
  const kcal = Math.round((bmr * act * (1 + goal)) / 10) * 10;

  // белки: 1.6–2 г/кг в зависимости от цели, жиры: 0.9 г/кг, остальное — углеводы
  const protPerKg = goal < 0 ? 2 : goal > 0 ? 1.8 : 1.6;
  const prot = Math.round(w * protPerKg);
  const fat = Math.round(w * 0.9);
  const carb = Math.max(0, Math.round((kcal - prot * 4 - fat * 9) / 4));

  animateTo(out('kcal'), kcal);
  out('prot').textContent = prot + ' г';
  out('fat').textContent = fat + ' г';
  out('carb').textContent = carb + ' г';

  let plan;
  if (kcal < 1650) plan = 'Fit — 1200–1500 ккал';
  else if (kcal < 2300) plan = 'Balance — 1800–2000 ккал';
  else plan = 'Sport — 2500+ ккал';
  out('plan').textContent = plan;
}
form.addEventListener('input', calc);
calc();

// ---------- Появление блоков при прокрутке ----------
const io = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.classList.add('is-visible');
      io.unobserve(e.target);
    }
  });
}, { threshold: 0.12 });
document.querySelectorAll('.reveal').forEach((el, i) => {
  el.style.transitionDelay = (i % 5) * 70 + 'ms';
  io.observe(el);
});

// ---------- Лёгкий снег ----------
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const c = document.getElementById('snow');
  const ctx = c.getContext('2d');
  let W, H, flakes;
  const resize = () => {
    W = c.width = innerWidth;
    H = c.height = innerHeight;
    const n = Math.min(70, Math.round(W / 22));
    flakes = Array.from({ length: n }, () => ({
      x: Math.random() * W,
      y: Math.random() * H,
      r: Math.random() * 1.8 + 0.6,
      s: Math.random() * 0.5 + 0.25,
      d: Math.random() * Math.PI * 2,
    }));
  };
  resize();
  addEventListener('resize', resize);
  (function draw() {
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#ffffff';
    for (const f of flakes) {
      f.y += f.s;
      f.d += 0.01;
      f.x += Math.sin(f.d) * 0.3;
      if (f.y > H) { f.y = -5; f.x = Math.random() * W; }
      ctx.globalAlpha = f.r / 3;
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fill();
    }
    requestAnimationFrame(draw);
  })();
})();
