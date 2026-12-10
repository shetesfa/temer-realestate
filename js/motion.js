/* Scroll progress line and payment calculator */
(function () {
  const line = document.createElement('div');
  line.className = 'scroll-line';
  document.body.appendChild(line);
  const move = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    line.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
  };
  addEventListener('scroll', move, { passive: true });
  move();

  const box = document.getElementById('calculator');
  if (!box) return;
  const floors = [...box.querySelectorAll('.tower-floors i')];
  const out = document.getElementById('calc-now');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fmt = n => Math.round(n).toLocaleString('en-US') + ' ETB';
  let shown = 0, frame, seen = false;

  function count(to) {
    cancelAnimationFrame(frame);
    if (still) { shown = to; out.textContent = fmt(to); return; }
    const from = shown, start = performance.now();
    const step = now => {
      const p = Math.max(0, Math.min((now - start) / 600, 1));
      shown = from + (to - from) * (1 - Math.pow(1 - p, 3));
      out.textContent = fmt(shown);
      if (p < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
  }

  function update() {
    const home = box.querySelector('[name="home"]:checked');
    const price = +home.value;
    const pct = +box.querySelector('[name="plan"]:checked').value;
    const now = price * pct / 100;
    const size = home.nextElementSibling.textContent;
    let note = `Guide price ${fmt(price)}. Remaining ${fmt(price - now)}.`;
    if (pct === 30) note = `Guide price ${fmt(price)}. Then ${fmt(price / 100)} each month (Aware site).`;
    if (pct === 40) note += ' This plan has a 10% discount.';
    document.getElementById('calc-note').textContent = note;
    document.getElementById('calc-pct').textContent = pct;
    document.getElementById('calc-send').href = 'https://wa.me/251941246658?text=' +
      encodeURIComponent(`Hello Temer, I am interested in: ${size}. Guide price ${fmt(price)}, first payment ${pct}% = ${fmt(now)}. Please confirm.`);
    if (!seen) return;
    count(now);
    const lit = Math.round(floors.length * pct / 100);
    floors.forEach((f, i) => {
      f.style.transitionDelay = '0s';
      f.querySelectorAll('b').forEach(b => b.style.transitionDelay = still ? '0s' : i * 40 + 'ms');
      f.classList.toggle('lit', i < lit);
    });
  }

  box.addEventListener('change', update);
  update();
  new IntersectionObserver((e, o) => {
    if (e[0].isIntersecting) { seen = true; update(); o.disconnect(); }
  }, { threshold: 0.25 }).observe(box);
})();
