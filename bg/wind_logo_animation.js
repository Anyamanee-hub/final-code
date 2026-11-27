// ============================================================
// WIND STREAM LOGO CONVERGENCE & PANORAMIC DREAM CITY SKYLINE ENGINE
// Performance notes:
//  - sky stars are drawn at ~30 fps (twinkling doesn't need 60)
//  - the wind canvas only draws while there are ribbons / particles,
//    then clears once and sleeps (no empty full-screen redraws)
//  - glows use a cheap "bigger faint circle" instead of shadowBlur
//  - particle counts are capped so fast mouse moves can't pile up
// ============================================================

const WIND_MAX_PARTICLES = 260;

class WindLogoEngine {
  constructor() {
    this.skyCanvas = document.getElementById('cosmicSkyCanvas');
    this.windCanvas = document.getElementById('windConvergenceCanvas');
    this.skyCtx = this.skyCanvas ? this.skyCanvas.getContext('2d') : null;
    this.windCtx = this.windCanvas ? this.windCanvas.getContext('2d') : null;

    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.skyDpr = 1;

    // Background Stars & Meteors
    this.stars = [];
    this.meteors = [];
    this.lastSkyDraw = 0;

    // Wind Streams for Logo Convergence
    this.windRibbons = [];
    this.stardustParticles = [];
    this.converged = false;
    this.animatingConvergence = false;
    this.convergenceStartTime = 0;
    this.windDirty = false;   // something is on the wind canvas
    this.windRunning = false; // wind draw loop is active

    // Interactive Touch/Mouse Wind Trails
    this.pointerTrails = [];
    this.pendingBreeze = null; // latest pointer position, spawned once per frame
    this.mouse = { x: -1000, y: -1000, active: false };

    this.init();
  }

  init() {
    this.resize();
    let resizeTimer = null;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => this.resize(), 120);
    });
    window.addEventListener('perfmodechange', () => this.resize());

    // Bind Global Pointer Interaction Across Entire Window (No container limits!)
    window.addEventListener('pointermove', (e) => {
      this.mouse.x = e.clientX;
      this.mouse.y = e.clientY;
      this.mouse.active = true;
      // only remember the position; particles are spawned once per frame
      this.pendingBreeze = { x: e.clientX, y: e.clientY };
      this.wakeWind();
    }, { passive: true });

    window.addEventListener('pointerdown', (e) => {
      this.spawnInteractiveBurst(e.clientX, e.clientY, e.target);
    }, { passive: true });

    // Start the sky loop (stars + city parallax)
    requestAnimationFrame((t) => this.skyLoop(t));

    // Automatically trigger the Wind Convergence Animation on load
    setTimeout(() => {
      this.startConvergenceAnimation();
    }, 300);

    // Replay Button
    const replayBtn = document.getElementById('btnReplayWind');
    if (replayBtn) {
      replayBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.startConvergenceAnimation();
      });
    }
  }

  resize() {
    this.width = window.innerWidth;
    this.height = window.innerHeight;

    if (this.skyCanvas) {
      // sharp stars on high-density screens (capped for speed)
      this.skyDpr = window.PERF ? window.PERF.dpr : Math.min(2, window.devicePixelRatio || 1);
      this.skyCanvas.width = Math.round(this.width * this.skyDpr);
      this.skyCanvas.height = Math.round(this.height * this.skyDpr);
      this.skyCtx.setTransform(this.skyDpr, 0, 0, this.skyDpr, 0, 0);
    }

    if (this.windCanvas) {
      this.windCanvas.width = this.width;
      this.windCanvas.height = this.height;
    }

    // re-scatter the stars over the new sky (e.g. after rotating a phone)
    const lite = window.PERF && window.PERF.lite;
    this.generateSkyStars(lite ? 45 : 70);
    this.lastSkyDraw = 0;
    this.skyStatic = false;
  }

  generateSkyStars(count) {
    this.stars = [];
    for (let i = 0; i < count; i++) {
      this.stars.push({
        x: Math.random() * this.width,
        y: Math.random() * this.height * 0.28,
        r: Math.random() * 1.8 + 0.4,
        alpha: Math.random() * 0.8 + 0.2,
        twinkleSpeed: Math.random() * 0.03 + 0.01,
        twinklePhase: Math.random() * Math.PI * 2,
        color: ['#ffffff', '#ffd54f', '#ff7ebb', '#38bdf8', '#c084fc'][Math.floor(Math.random() * 5)]
      });
    }
  }


  // ============================================================
  // LOGO CONVERGENCE MOTION ANIMATION (Wind breeze flowing together)
  // ============================================================
  startConvergenceAnimation() {
    this.converged = false;
    this.animatingConvergence = true;
    this.convergenceStartTime = performance.now();

    // Reset UI elements state
    const topText = document.getElementById('logoTopText');
    const imageBox = document.getElementById('logoImageBox');
    const burstFx = document.getElementById('windBurstFx');

    if (topText) topText.classList.remove('revealed');
    if (imageBox) imageBox.classList.remove('revealed');
    if (burstFx) burstFx.classList.remove('active');

    // Get Target coordinates (center of the logo area)
    const W = this.width;
    const H = this.height;
    let targetX = W / 2;
    let targetY = H * 0.38;

    const logoContainer = document.getElementById('motionLogoContainer');
    if (logoContainer) {
      const containerRect = logoContainer.getBoundingClientRect();
      if (containerRect.width > 0) {
        targetX = containerRect.left + containerRect.width / 2;
        targetY = containerRect.top + containerRect.height / 2;
      }
    }

    // Play celestial wind chime sound
    if (window.sounds) {
      sounds.playWindConvergence();
    }

    // Spawn 8 Majestic Wind Stream Ribbons from across the whole screen boundaries
    this.windRibbons = [];
    this.stardustParticles = [];

    const ribbonConfigs = [
      { sx: -120, sy: targetY - 180, color1: '#ff4d94', color2: '#ff7ebb', delay: 0, amp: 70, freq: 0.015, width: 11 },
      { sx: -120, sy: targetY + 220, color1: '#ffdf58', color2: '#ffd54f', delay: 80, amp: 80, freq: 0.018, width: 10 },
      { sx: W + 120, sy: targetY - 160, color1: '#38bdf8', color2: '#818cf8', delay: 40, amp: 75, freq: 0.016, width: 10.5 },
      { sx: W + 120, sy: targetY + 180, color1: '#a855f7', color2: '#c084fc', delay: 120, amp: 85, freq: 0.014, width: 11 },
      { sx: -160, sy: targetY + 20, color1: '#34d399', color2: '#38bdf8', delay: 180, amp: 60, freq: 0.02, width: 9 },
      { sx: W + 160, sy: targetY + 40, color1: '#ffd54f', color2: '#ff7ebb', delay: 160, amp: 65, freq: 0.018, width: 9.5 },
      { sx: W * 0.25, sy: -100, color1: '#ff7ebb', color2: '#38bdf8', delay: 220, amp: 70, freq: 0.022, width: 8.5 },
      { sx: W * 0.75, sy: -100, color1: '#38bdf8', color2: '#ffd54f', delay: 240, amp: 70, freq: 0.022, width: 8.5 }
    ];

    ribbonConfigs.forEach((cfg) => {
      this.windRibbons.push({
        sx: cfg.sx,
        sy: cfg.sy,
        tx: targetX,
        ty: targetY,
        color1: cfg.color1,
        color2: cfg.color2,
        delay: cfg.delay,
        amp: cfg.amp,
        freq: cfg.freq,
        maxWidth: cfg.width,
        progress: 0,
        trail: [],
        converged: false
      });
    });

    // Trigger visual reveal at convergence milestone (1.2s)
    setTimeout(() => {
      if (burstFx) burstFx.classList.add('active');
      if (imageBox) imageBox.classList.add('revealed');
      this.converged = true;
      this.spawnConvergenceBurst(targetX, targetY);
    }, 1200);

    // Completely clear all convergence wind ribbons so NO lines remain on screen!
    setTimeout(() => {
      this.windRibbons = [];
      this.animatingConvergence = false;
    }, 2200);

    this.wakeWind();
  }

  roomFor(n) {
    const used = this.stardustParticles.length + this.pointerTrails.length;
    const cap = (window.PERF && window.PERF.lite) ? WIND_MAX_PARTICLES * 0.6 : WIND_MAX_PARTICLES;
    return Math.max(0, Math.min(n, Math.floor(cap - used)));
  }

  spawnConvergenceBurst(x, y) {
    const colors = ['#ffd54f', '#ff7ebb', '#38bdf8', '#a855f7', '#ffffff', '#34d399'];
    const n = (window.PERF && window.PERF.lite) ? 60 : 90;
    for (let i = 0; i < n; i++) {
      const angle = (Math.PI * 2 * i) / n + (Math.random() - 0.5) * 0.3;
      const speed = Math.random() * 6.5 + 2.5;
      this.stardustParticles.push({
        x: x,
        y: y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        r: Math.random() * 3.5 + 1.2,
        alpha: 1,
        decay: Math.random() * 0.025 + 0.015,
        color: colors[Math.floor(Math.random() * colors.length)],
        sparkle: Math.random() > 0.5
      });
    }
    this.wakeWind();
  }

  spawnInteractiveBreeze(x, y) {
    const colors = ['#ff7ebb', '#38bdf8', '#ffd54f', '#a855f7', '#34d399', '#ffffff'];
    const n = this.roomFor(3);
    for (let i = 0; i < n; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 2.8 + 0.8;
      this.pointerTrails.push({
        x: x + (Math.random() - 0.5) * 16,
        y: y + (Math.random() - 0.5) * 16,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 0.6,
        r: Math.random() * 3.5 + 1.2,
        alpha: 1,
        decay: Math.random() * 0.025 + 0.015,
        color: colors[Math.floor(Math.random() * colors.length)],
        sparkle: Math.random() > 0.35
      });
    }
  }

  spawnInteractiveBurst(x, y, target) {
    // buttons, links, form fields and mini-game canvases play their own sounds;
    // only a tap on empty space gets the little "pop"
    const interactive = target && target.closest &&
      target.closest('button, a, input, select, textarea, label, canvas, [role="button"], .sound-control, .mg-intro, .tc-card, .receipt-ticket, .grand-gate, .stone-door-container');
    if (window.sounds && !interactive) sounds.playClick();
    const colors = ['#ffd54f', '#ff7ebb', '#38bdf8', '#a855f7', '#ffffff'];
    const n = this.roomFor(28);
    for (let i = 0; i < n; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 5.5 + 1.8;
      this.pointerTrails.push({
        x: x,
        y: y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        r: Math.random() * 3.2 + 1.2,
        alpha: 1,
        decay: 0.025,
        color: colors[Math.floor(Math.random() * colors.length)],
        sparkle: true
      });
    }
    this.wakeWind();
  }

  // ============================================================
  // LOOPS
  // ============================================================
  // Sky: city parallax every frame (cheap, GPU transform), stars at ~30 fps
  skyLoop(currentTime) {
    if (window.dreamScene) window.dreamScene.update(currentTime);
    if (window.PERF && window.PERF.lite) {
      // lite: draw the stars once (no twinkle) so the sky stays still and
      // the blurred panels above it don't have to be recomputed every frame
      if (!this.skyStatic) {
        this.meteors = [];
        this.renderSky(currentTime, true);
        this.skyStatic = true;
      }
    } else if (currentTime - this.lastSkyDraw >= 32) {
      this.skyStatic = false;
      this.lastSkyDraw = currentTime;
      this.renderSky(currentTime, false);
    }
    requestAnimationFrame((t) => this.skyLoop(t));
  }

  // Wind: only runs while there is something to draw
  wakeWind() {
    if (this.windRunning || !this.windCtx) return;
    this.windRunning = true;
    requestAnimationFrame((t) => this.windLoop(t));
  }

  windLoop(currentTime) {
    if (this.pendingBreeze) {
      this.spawnInteractiveBreeze(this.pendingBreeze.x, this.pendingBreeze.y);
      this.pendingBreeze = null;
    }
    const busy = this.animatingConvergence || this.windRibbons.length > 0 ||
      this.stardustParticles.length > 0 || this.pointerTrails.length > 0;
    if (!busy) {
      if (this.windDirty) {
        this.windCtx.clearRect(0, 0, this.windCanvas.width, this.windCanvas.height);
        this.windDirty = false;
      }
      this.windRunning = false;
      return;
    }
    this.renderWindCanvas(currentTime);
    this.windDirty = true;
    requestAnimationFrame((t) => this.windLoop(t));
  }

  renderSky(currentTime, frozen) {
    if (!this.skyCtx) return;
    const ctx = this.skyCtx;
    const W = this.width;
    const H = this.height;

    ctx.clearRect(0, 0, W, H);

    // Twinkling Ambient Stars (the city painting itself is HTML underneath)
    ctx.lineWidth = 0.5;
    for (let i = 0; i < this.stars.length; i++) {
      const star = this.stars[i];
      if (!frozen) star.twinklePhase += star.twinkleSpeed * 2; // drawn at 30 fps -> same speed
      ctx.globalAlpha = star.alpha * (0.6 + 0.4 * Math.sin(star.twinklePhase));
      ctx.fillStyle = star.color;
      ctx.beginPath();
      ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
      ctx.fill();

      // Delicate 4-point star ray for larger stars
      if (star.r > 1.6) {
        ctx.strokeStyle = star.color;
        ctx.beginPath();
        ctx.moveTo(star.x - star.r * 2.8, star.y);
        ctx.lineTo(star.x + star.r * 2.8, star.y);
        ctx.moveTo(star.x, star.y - star.r * 2.8);
        ctx.lineTo(star.x, star.y + star.r * 2.8);
        ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;

    // Random Shooting Meteor (rare: ambient_fx.js handles most shooting stars)
    if (!frozen && Math.random() < 0.003 && this.meteors.length < 1) {
      this.meteors.push({
        x: Math.random() * W,
        y: Math.random() * H * 0.35,
        vx: (Math.random() * 7 + 9) * (Math.random() > 0.5 ? 1 : -1) * 2,
        vy: (Math.random() * 4 + 3) * 2,
        len: Math.random() * 60 + 40,
        alpha: 1,
        decay: 0.05
      });
    }

    for (let i = this.meteors.length - 1; i >= 0; i--) {
      const m = this.meteors[i];
      m.x += m.vx;
      m.y += m.vy;
      m.alpha -= m.decay;

      if (m.alpha <= 0) {
        this.meteors.splice(i, 1);
        continue;
      }

      const grad = ctx.createLinearGradient(m.x, m.y, m.x - m.vx * 2, m.y - m.vy * 2);
      grad.addColorStop(0, `rgba(255, 255, 255, ${m.alpha})`);
      grad.addColorStop(0.5, `rgba(255, 213, 79, ${m.alpha * 0.7})`);
      grad.addColorStop(1, 'rgba(255, 255, 255, 0)');

      ctx.strokeStyle = grad;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(m.x, m.y);
      ctx.lineTo(m.x - m.vx * 1.75, m.y - m.vy * 1.75);
      ctx.stroke();
    }
  }

  // ============================================================
  // WIND STREAMS & INTERACTIVE POINTER RENDERING
  // ============================================================
  // one soft particle: faint halo + solid core (replaces shadowBlur)
  drawParticle(ctx, x, y, r, color, alpha, glow, sparkle, rayLen) {
    ctx.fillStyle = color;
    if (glow) {
      ctx.globalAlpha = alpha * 0.28;
      ctx.beginPath();
      ctx.arc(x, y, r * 2.4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = alpha;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    if (sparkle) {
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.moveTo(x - r * rayLen, y);
      ctx.lineTo(x + r * rayLen, y);
      ctx.moveTo(x, y - r * rayLen);
      ctx.lineTo(x, y + r * rayLen);
      ctx.stroke();
    }
  }

  renderWindCanvas(currentTime) {
    const ctx = this.windCtx;
    ctx.clearRect(0, 0, this.windCanvas.width, this.windCanvas.height);

    const elapsed = currentTime - this.convergenceStartTime;
    const lite = window.PERF && window.PERF.lite;

    // A. Render Convergence Wind Stream Ribbons
    if (this.windRibbons.length > 0) {
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      this.windRibbons.forEach((ribbon) => {
        if (elapsed < ribbon.delay) return;

        const activeTime = elapsed - ribbon.delay;
        const duration = 1200; // ms to reach center
        ribbon.progress = Math.min(1, activeTime / duration);

        // Ease-out cubic curve
        const t = 1 - Math.pow(1 - ribbon.progress, 3);

        const headX = ribbon.sx + (ribbon.tx - ribbon.sx) * t;
        const headY = ribbon.sy + (ribbon.ty - ribbon.sy) * t;

        // Add oscillation wave
        const wave = Math.sin(t * Math.PI * 4 + ribbon.freq) * ribbon.amp * (1 - t);
        const curX = headX;
        const curY = headY + wave;

        ribbon.trail.push({ x: curX, y: curY });
        if (ribbon.trail.length > 40) ribbon.trail.shift();

        // Spawn stardust along the ribbon
        if (Math.random() < (lite ? 0.25 : 0.45) && ribbon.progress < 0.98 && this.roomFor(1)) {
          this.stardustParticles.push({
            x: curX + (Math.random() - 0.5) * 12,
            y: curY + (Math.random() - 0.5) * 12,
            vx: (Math.random() - 0.5) * 1.5,
            vy: (Math.random() - 0.5) * 1.5,
            r: Math.random() * 2.8 + 1,
            alpha: 1,
            decay: Math.random() * 0.03 + 0.02,
            color: Math.random() > 0.5 ? ribbon.color1 : ribbon.color2,
            sparkle: Math.random() > 0.4
          });
        }

        if (ribbon.trail.length > 2) {
          const grad = ctx.createLinearGradient(ribbon.sx, ribbon.sy, ribbon.tx, ribbon.ty);
          grad.addColorStop(0, ribbon.color1);
          grad.addColorStop(1, ribbon.color2);
          const w = ribbon.maxWidth * (1 - ribbon.progress * 0.5);

          const path = () => {
            ctx.beginPath();
            ctx.moveTo(ribbon.trail[0].x, ribbon.trail[0].y);
            for (let i = 1; i < ribbon.trail.length - 1; i++) {
              const xc = (ribbon.trail[i].x + ribbon.trail[i + 1].x) / 2;
              const yc = (ribbon.trail[i].y + ribbon.trail[i + 1].y) / 2;
              ctx.quadraticCurveTo(ribbon.trail[i].x, ribbon.trail[i].y, xc, yc);
            }
          };
          ctx.strokeStyle = grad;
          // soft outer glow stroke, then the ribbon itself
          path();
          ctx.globalAlpha = 0.25;
          ctx.lineWidth = w * 2.6;
          ctx.stroke();
          ctx.globalAlpha = 1;
          ctx.lineWidth = w;
          ctx.stroke();
        }
      });
    }

    // B. Render Stardust Particles
    for (let i = this.stardustParticles.length - 1; i >= 0; i--) {
      const p = this.stardustParticles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.alpha -= p.decay;
      if (p.alpha <= 0) {
        this.stardustParticles.splice(i, 1);
        continue;
      }
      this.drawParticle(ctx, p.x, p.y, p.r, p.color, p.alpha, !lite, p.sparkle && p.r > 1.8, 2);
    }

    // C. Render Interactive Pointer Breezes
    for (let i = this.pointerTrails.length - 1; i >= 0; i--) {
      const pt = this.pointerTrails[i];
      pt.x += pt.vx;
      pt.y += pt.vy;
      pt.alpha -= pt.decay;
      if (pt.alpha <= 0) {
        this.pointerTrails.splice(i, 1);
        continue;
      }
      this.drawParticle(ctx, pt.x, pt.y, pt.r, pt.color, pt.alpha, false, pt.sparkle && pt.r > 2, 2.2);
    }
    ctx.globalAlpha = 1;
  }
}

// Instantiate engine when DOM is ready (exposed on window so app.js can replay it)
let windEngine = null;
window.windEngine = null;
window.addEventListener('DOMContentLoaded', () => {
  windEngine = new WindLogoEngine();
  window.windEngine = windEngine;
});
