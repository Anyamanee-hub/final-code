// ============================================================
// AMBIENT BACKGROUND FX (whole experience)
// - soft bokeh lights drifting slowly
// - a shooting star now and then (every ~5-10 s)
// Drawn on one full-screen canvas between the background and the UI,
// kept faint and few so it never feels busy.
// ============================================================

(function () {
  const BOKEH_COUNT = 0; // bubbles turned off (set a number, e.g. 16, to bring them back)
  const BOKEH_COLORS = [
    [255, 182, 222],  // pink
    [255, 223, 140],  // gold
    [150, 215, 255],  // sky blue
    [200, 175, 255],  // lavender
    [255, 255, 255]   // white
  ];

  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const canvas = document.createElement('canvas');
  canvas.id = 'ambientFxCanvas';
  canvas.setAttribute('aria-hidden', 'true');
  const ctx = canvas.getContext('2d');
  let W = 0, H = 0, dpr = 1;
  const bokeh = [];
  const stars = [];
  let nextStarAt = 0;
  let last = 0;

  // pre-render one soft circle per color (fast to draw every frame)
  const sprites = BOKEH_COLORS.map(([r, g, b]) => {
    const c = document.createElement('canvas');
    c.width = c.height = 128;
    const x = c.getContext('2d');
    // real out-of-focus light: a soft-edged disc with a slightly brighter rim
    const grad = x.createRadialGradient(64, 64, 0, 64, 64, 62);
    grad.addColorStop(0, `rgba(${r},${g},${b},0.75)`);
    grad.addColorStop(0.55, `rgba(${r},${g},${b},0.6)`);
    grad.addColorStop(0.82, `rgba(${r},${g},${b},0.8)`);
    grad.addColorStop(0.92, `rgba(${r},${g},${b},0.35)`);
    grad.addColorStop(1, `rgba(${r},${g},${b},0)`);
    x.fillStyle = grad;
    x.fillRect(0, 0, 128, 128);
    // small highlight for a glassy feel
    const hl = x.createRadialGradient(46, 44, 0, 46, 44, 26);
    hl.addColorStop(0, 'rgba(255,255,255,0.55)');
    hl.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = hl;
    x.fillRect(0, 0, 128, 128);
    return c;
  });

  const rand = (a, b) => a + Math.random() * (b - a);

  function makeBokeh(initial) {
    const size = rand(30, Math.min(140, Math.max(80, W * 0.11)));
    return {
      x: rand(0, W),
      y: initial ? rand(0, H) : H + size,
      size,
      sprite: Math.floor(Math.random() * sprites.length),
      alpha: rand(0.35, 0.65),   // clearly visible, still see-through
      vy: -rand(12, 28),         // px per second, drifting upward
      swayAmp: rand(24, 60),
      swaySpeed: rand(0.25, 0.6),
      phase: rand(0, Math.PI * 2),
      pulse: rand(0.3, 0.8),
      life: 0
    };
  }

  function resize() {
    dpr = Math.min(2, window.devicePixelRatio || 1);
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    canvas.style.width = `${W}px`;
    canvas.style.height = `${H}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function spawnShootingStar(now) {
    // start somewhere along the top, fly diagonally down
    const fromLeft = Math.random() < 0.5;
    const angle = (fromLeft ? 1 : -1) * rand(0.35, 0.6) + (fromLeft ? 0 : Math.PI);
    const speed = rand(Math.max(500, W * 0.7), Math.max(800, W * 1.1)); // px/s
    stars.push({
      x: fromLeft ? rand(-40, W * 0.55) : rand(W * 0.45, W + 40),
      y: rand(-20, H * 0.3),
      vx: Math.cos(angle) * speed,
      vy: Math.abs(Math.sin(angle)) * speed,
      len: rand(110, 190),
      life: 0,
      maxLife: rand(0.9, 1.3)
    });
    nextStarAt = now + rand(5000, 10000);
  }

  function frame(now) {
    const dt = Math.min(0.05, (now - (last || now)) / 1000);
    last = now;
    ctx.clearRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'lighter';

    // ---- bokeh ----
    const t = now / 1000;
    for (let i = 0; i < bokeh.length; i++) {
      const b = bokeh[i];
      b.life += dt;
      b.y += b.vy * dt;
      const x = b.x + Math.sin(t * b.swaySpeed + b.phase) * b.swayAmp;
      // fade in at birth, breathe gently
      const fadeIn = Math.min(1, b.life / 3);
      const breathe = 0.75 + 0.25 * Math.sin(t * b.pulse + b.phase);
      ctx.globalAlpha = b.alpha * fadeIn * breathe;
      ctx.drawImage(sprites[b.sprite], x - b.size / 2, b.y - b.size / 2, b.size, b.size);
      if (b.y < -b.size) bokeh[i] = makeBokeh(false);
    }

    // ---- shooting stars ----
    if (!reduceMotion && now >= nextStarAt) spawnShootingStar(now);
    for (let i = stars.length - 1; i >= 0; i--) {
      const s = stars[i];
      s.life += dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      const p = s.life / s.maxLife;
      if (p >= 1) { stars.splice(i, 1); continue; }
      // fade in quickly, fade out at the end
      const a = Math.min(1, p * 6) * (1 - p) * 0.9;
      const speed = Math.hypot(s.vx, s.vy);
      const tx = s.x - (s.vx / speed) * s.len;
      const ty = s.y - (s.vy / speed) * s.len;
      const tail = ctx.createLinearGradient(s.x, s.y, tx, ty);
      tail.addColorStop(0, `rgba(255,255,255,${a})`);
      tail.addColorStop(0.3, `rgba(255,230,160,${a * 0.6})`);
      tail.addColorStop(1, 'rgba(200,180,255,0)');
      ctx.globalAlpha = 1;
      ctx.strokeStyle = tail;
      ctx.lineWidth = 2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(s.x, s.y);
      ctx.lineTo(tx, ty);
      ctx.stroke();
      // glowing head
      ctx.globalAlpha = a;
      ctx.drawImage(sprites[4], s.x - 9, s.y - 9, 18, 18);
    }

    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
    requestAnimationFrame(frame);
  }

  function start() {
    document.body.appendChild(canvas);
    resize();
    window.addEventListener('resize', resize);
    const count = reduceMotion ? Math.min(5, BOKEH_COUNT) : BOKEH_COUNT;
    for (let i = 0; i < count; i++) bokeh.push(makeBokeh(true));
    if (reduceMotion) bokeh.forEach(b => { b.vy *= 0.2; b.swayAmp *= 0.3; });
    nextStarAt = performance.now() + 2500; // first one soon after loading
    requestAnimationFrame(frame);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
