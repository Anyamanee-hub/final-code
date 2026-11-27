// ============================================================
// AMBIENT BACKGROUND FX (whole experience)
// - soft bokeh lights drifting slowly
// - a shooting star now and then (every ~5-10 s)
// Drawn on one full-screen canvas between the background and the UI,
// kept faint and few so it never feels busy.
// ============================================================

(function () {
  // soft bokeh lights drifting over the city (fewer on phones / lite mode)
  const BOKEH_FULL = 16;
  const BOKEH_LITE = 8;
  const bokehTarget = () => (window.PERF && window.PERF.lite ? BOKEH_LITE : BOKEH_FULL);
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
  let lastDraw = 0;
  let running = false;   // the draw loop only runs while something is on screen
  let wakeTimer = null;

  // pre-render one soft circle per color (fast to draw every frame)
  // Sprite = 256px: a wide soft aura (outer half) around a bright bokeh disc
  // (inner half, radius 64). Drawn once per color, reused every frame.
  const sprites = BOKEH_COLORS.map(([r, g, b]) => {
    const c = document.createElement('canvas');
    c.width = c.height = 256;
    const x = c.getContext('2d');
    // glowing aura so each light stands out from the painting
    const aura = x.createRadialGradient(128, 128, 40, 128, 128, 128);
    aura.addColorStop(0, `rgba(${r},${g},${b},0.45)`);
    aura.addColorStop(0.45, `rgba(${r},${g},${b},0.16)`);
    aura.addColorStop(1, `rgba(${r},${g},${b},0)`);
    x.fillStyle = aura;
    x.fillRect(0, 0, 256, 256);
    // out-of-focus disc with a brighter rim
    const grad = x.createRadialGradient(128, 128, 0, 128, 128, 64);
    grad.addColorStop(0, `rgba(${r},${g},${b},0.85)`);
    grad.addColorStop(0.55, `rgba(${r},${g},${b},0.72)`);
    grad.addColorStop(0.84, `rgba(${r},${g},${b},0.95)`);
    grad.addColorStop(0.94, `rgba(${r},${g},${b},0.45)`);
    grad.addColorStop(1, `rgba(${r},${g},${b},0)`);
    x.fillStyle = grad;
    x.beginPath();
    x.arc(128, 128, 64, 0, Math.PI * 2);
    x.fill();
    // glassy highlight
    const hl = x.createRadialGradient(108, 106, 0, 108, 106, 28);
    hl.addColorStop(0, 'rgba(255,255,255,0.75)');
    hl.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = hl;
    x.fillRect(0, 0, 256, 256);
    return c;
  });

  const rand = (a, b) => a + Math.random() * (b - a);

  function makeBokeh(initial) {
    // size = the bright disc; the aura around it is drawn twice as wide
    const size = rand(26, Math.min(110, Math.max(64, W * 0.09)));
    return {
      x: rand(0, W),
      y: initial ? rand(H * 0.2, H) : H + size,
      size,
      sprite: Math.floor(Math.random() * sprites.length),
      alpha: rand(0.6, 0.95),    // bright and eye-catching
      vy: -rand(34, 70) * (0.75 + size / 160), // rises clearly (bigger = a bit faster)
      swayAmp: rand(10, 26),     // gentle sway, so the upward motion reads
      swaySpeed: rand(0.3, 0.7),
      phase: rand(0, Math.PI * 2),
      pulse: rand(0.3, 0.8),
      life: 0
    };
  }

  function resize() {
    dpr = window.PERF ? window.PERF.dpr : Math.min(2, window.devicePixelRatio || 1);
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

  // Sleep until the next shooting star is due (no frames drawn meanwhile)
  function sleep(now) {
    running = false;
    last = 0;
    ctx.clearRect(0, 0, W, H);
    clearTimeout(wakeTimer);
    if (reduceMotion) return;
    wakeTimer = setTimeout(wake, Math.max(50, nextStarAt - now));
  }

  function wake() {
    if (running) return;
    if (document.hidden) { wakeTimer = setTimeout(wake, 1000); return; }
    running = true;
    requestAnimationFrame(frame);
  }

  function frame(now) {
    // lite mode: 30 fps is plenty for slow drifting lights
    if (window.PERF && window.PERF.lite && now - lastDraw < 31) {
      requestAnimationFrame(frame);
      return;
    }
    lastDraw = now;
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
      const fadeIn = Math.min(1, b.life / 1.5);
      const fadeTop = Math.max(0, Math.min(1, (b.y + b.size) / (H * 0.22)));
      const breathe = 0.82 + 0.18 * Math.sin(t * b.pulse + b.phase);
      ctx.globalAlpha = Math.min(1, b.alpha * fadeIn * fadeTop * breathe);
      const d = b.size * 2; // sprite includes the aura (twice the disc)
      ctx.drawImage(sprites[b.sprite], x - d / 2, b.y - d / 2, d, d);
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
      ctx.drawImage(sprites[4], s.x - 18, s.y - 18, 36, 36);
    }

    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
    if (!bokeh.length && !stars.length) return sleep(now);
    requestAnimationFrame(frame);
  }

  function start() {
    document.body.appendChild(canvas);
    resize();
    window.addEventListener('resize', resize);
    const count = reduceMotion ? Math.min(5, bokehTarget()) : bokehTarget();
    for (let i = 0; i < count; i++) bokeh.push(makeBokeh(true));
    if (reduceMotion) bokeh.forEach(b => { b.vy *= 0.2; b.swayAmp *= 0.3; });
    nextStarAt = performance.now() + 2500; // first one soon after loading
    if (bokeh.length) wake();
    else sleep(performance.now());

    // switching to lite mode later (slow device detected) -> fewer lights
    window.addEventListener('perfmodechange', () => {
      resize();
      const want = reduceMotion ? Math.min(5, bokehTarget()) : bokehTarget();
      if (bokeh.length > want) bokeh.length = want;
      while (bokeh.length < want) bokeh.push(makeBokeh(true));
      if (bokeh.length) wake();
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
