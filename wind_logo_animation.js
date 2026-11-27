// ============================================================
// WIND STREAM LOGO CONVERGENCE & PANORAMIC DREAM CITY SKYLINE ENGINE
// ============================================================

class WindLogoEngine {
  constructor() {
    this.skyCanvas = document.getElementById('cosmicSkyCanvas');
    this.windCanvas = document.getElementById('windConvergenceCanvas');
    this.skyCtx = this.skyCanvas ? this.skyCanvas.getContext('2d') : null;
    this.windCtx = this.windCanvas ? this.windCanvas.getContext('2d') : null;

    this.width = window.innerWidth;
    this.height = window.innerHeight;

    // Background Stars & Meteors
    this.stars = [];
    this.meteors = [];

    // Wind Streams for Logo Convergence
    this.windRibbons = [];
    this.stardustParticles = [];
    this.converged = false;
    this.animatingConvergence = false;
    this.convergenceStartTime = 0;

    // Interactive Touch/Mouse Wind Trails
    this.pointerTrails = [];
    this.mouse = { x: -1000, y: -1000, active: false };

    this.init();
  }

  init() {
    this.resize();
    window.addEventListener('resize', () => this.resize());

    // Generate Ambient Stars
    this.generateSkyStars(70);

    // Bind Global Pointer Interaction Across Entire Window (No container limits!)
    window.addEventListener('pointermove', (e) => {
      this.mouse.x = e.clientX;
      this.mouse.y = e.clientY;
      this.mouse.active = true;
      this.spawnInteractiveBreeze(e.clientX, e.clientY);
    });

    window.addEventListener('pointerdown', (e) => {
      this.spawnInteractiveBurst(e.clientX, e.clientY);
    });

    // Start Animation Loop
    requestAnimationFrame((t) => this.loop(t));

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
      this.skyCanvas.width = this.width;
      this.skyCanvas.height = this.height;
    }

    if (this.windCanvas) {
      this.windCanvas.width = this.width;
      this.windCanvas.height = this.height;
    }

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
    const W = this.windCanvas ? this.windCanvas.width : window.innerWidth;
    const H = this.windCanvas ? this.windCanvas.height : window.innerHeight;
    let targetX = W / 2;
    let targetY = H * 0.38;

    const logoContainer = document.getElementById('motionLogoContainer');
    if (logoContainer) {
      const containerRect = logoContainer.getBoundingClientRect();
      targetX = containerRect.left + containerRect.width / 2;
      targetY = containerRect.top + containerRect.height / 2;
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
  }

  spawnConvergenceBurst(x, y) {
    const colors = ['#ffd54f', '#ff7ebb', '#38bdf8', '#a855f7', '#ffffff', '#34d399'];
    for (let i = 0; i < 90; i++) {
      const angle = (Math.PI * 2 * i) / 90 + (Math.random() - 0.5) * 0.3;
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
  }

  spawnInteractiveBreeze(x, y) {
    const colors = ['#ff7ebb', '#38bdf8', '#ffd54f', '#a855f7', '#34d399', '#ffffff'];
    for (let i = 0; i < 3; i++) {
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

  spawnInteractiveBurst(x, y) {
    if (window.sounds) sounds.playClick();
    const colors = ['#ffd54f', '#ff7ebb', '#38bdf8', '#a855f7', '#ffffff'];
    for (let i = 0; i < 28; i++) {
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
  }

  // ============================================================
  // MAIN RENDER LOOP
  // ============================================================
  loop(currentTime) {
    // 1. Render Sky Background (Ambient Stars, Moon & Panoramic Skyline)
    this.renderSky(currentTime);

    // 2. Render Wind Streams on Landing Canvas
    this.renderWindCanvas(currentTime);

    requestAnimationFrame((t) => this.loop(t));
  }

  renderSky(currentTime) {
    if (!this.skyCtx) return;
    const ctx = this.skyCtx;
    const W = this.width;
    const H = this.height;

    ctx.clearRect(0, 0, W, H);

    // A. Sky is the illustrated painting underneath (bg/city_color.jpg),
    //    this canvas only adds twinkling stars + shooting stars on top of it.
    if (window.dreamScene) window.dreamScene.update(currentTime);

    // B. Twinkling Ambient Stars
    this.stars.forEach((star) => {
      star.twinklePhase += star.twinkleSpeed;
      const curAlpha = star.alpha * (0.6 + 0.4 * Math.sin(star.twinklePhase));

      ctx.save();
      ctx.globalAlpha = curAlpha;
      ctx.fillStyle = star.color;
      ctx.beginPath();
      ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
      ctx.fill();

      // Delicate 4-point star ray for larger stars
      if (star.r > 1.6) {
        ctx.strokeStyle = star.color;
        ctx.lineWidth = 0.5;
        ctx.beginPath();
        ctx.moveTo(star.x - star.r * 2.8, star.y);
        ctx.lineTo(star.x + star.r * 2.8, star.y);
        ctx.moveTo(star.x, star.y - star.r * 2.8);
        ctx.lineTo(star.x, star.y + star.r * 2.8);
        ctx.stroke();
      }
      ctx.restore();
    });

    // Random Shooting Meteor (Every few seconds)
    // rare: the ambient FX layer (ambient_fx.js) now handles most shooting stars
    if (Math.random() < 0.0015 && this.meteors.length < 1) {
      this.meteors.push({
        x: Math.random() * W,
        y: Math.random() * H * 0.35,
        vx: (Math.random() * 7 + 9) * (Math.random() > 0.5 ? 1 : -1),
        vy: Math.random() * 4 + 3,
        len: Math.random() * 60 + 40,
        alpha: 1,
        decay: 0.025
      });
    }

    // Render Shooting Stars
    for (let i = this.meteors.length - 1; i >= 0; i--) {
      const m = this.meteors[i];
      m.x += m.vx;
      m.y += m.vy;
      m.alpha -= m.decay;

      if (m.alpha <= 0) {
        this.meteors.splice(i, 1);
        continue;
      }

      ctx.save();
      const grad = ctx.createLinearGradient(m.x, m.y, m.x - m.vx * 4, m.y - m.vy * 4);
      grad.addColorStop(0, `rgba(255, 255, 255, ${m.alpha})`);
      grad.addColorStop(0.5, `rgba(255, 213, 79, ${m.alpha * 0.7})`);
      grad.addColorStop(1, 'rgba(255, 255, 255, 0)');

      ctx.strokeStyle = grad;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(m.x, m.y);
      ctx.lineTo(m.x - m.vx * 3.5, m.y - m.vy * 3.5);
      ctx.stroke();
      ctx.restore();
    }

  }

  // ============================================================
  // WIND STREAMS & INTERACTIVE POINTER RENDERING
  // ============================================================
  renderWindCanvas(currentTime) {
    if (!this.windCtx) return;
    this.windCtx.clearRect(0, 0, this.windCanvas.width, this.windCanvas.height);

    const elapsed = currentTime - this.convergenceStartTime;

    // A. Render Convergence Wind Stream Ribbons
    if (this.animatingConvergence || this.windRibbons.length > 0) {
      this.windRibbons.forEach((ribbon) => {
        if (elapsed < ribbon.delay) return;

        // Progress rate (0 to 1)
        const activeTime = elapsed - ribbon.delay;
        const duration = 1200; // ms to reach center
        ribbon.progress = Math.min(1, activeTime / duration);

        // Ease-out cubic curve
        const t = 1 - Math.pow(1 - ribbon.progress, 3);

        // Current head position along the flow
        const headX = ribbon.sx + (ribbon.tx - ribbon.sx) * t;
        const headY = ribbon.sy + (ribbon.ty - ribbon.sy) * t;

        // Add oscillation wave
        const wave = Math.sin(t * Math.PI * 4 + ribbon.freq) * ribbon.amp * (1 - t);
        const curX = headX;
        const curY = headY + wave;

          // Store trail
          ribbon.trail.push({ x: curX, y: curY, time: currentTime });
          if (ribbon.trail.length > 40) ribbon.trail.shift();

          // Spawn stardust along the ribbon
          if (Math.random() < 0.45 && ribbon.progress < 0.98) {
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

          // Draw flowing ribbon stroke
          if (ribbon.trail.length > 2) {
            this.windCtx.save();
            const grad = this.windCtx.createLinearGradient(ribbon.sx, ribbon.sy, ribbon.tx, ribbon.ty);
            grad.addColorStop(0, ribbon.color1);
            grad.addColorStop(1, ribbon.color2);

              this.windCtx.strokeStyle = grad;
              this.windCtx.lineCap = 'round';
              this.windCtx.lineJoin = 'round';
              this.windCtx.lineWidth = ribbon.maxWidth * (1 - ribbon.progress * 0.5);
              this.windCtx.shadowColor = ribbon.color1;
              this.windCtx.shadowBlur = 12;

                this.windCtx.beginPath();
                this.windCtx.moveTo(ribbon.trail[0].x, ribbon.trail[0].y);
                for (let i = 1; i < ribbon.trail.length - 1; i++) {
                  const xc = (ribbon.trail[i].x + ribbon.trail[i + 1].x) / 2;
                  const yc = (ribbon.trail[i].y + ribbon.trail[i + 1].y) / 2;
                  this.windCtx.quadraticCurveTo(ribbon.trail[i].x, ribbon.trail[i].y, xc, yc);
                }
                this.windCtx.stroke();
                this.windCtx.restore();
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

      this.windCtx.save();
      this.windCtx.globalAlpha = p.alpha;
      this.windCtx.fillStyle = p.color;
      this.windCtx.shadowColor = p.color;
      this.windCtx.shadowBlur = 8;
      this.windCtx.beginPath();
      this.windCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      this.windCtx.fill();

      // Sparkle twinkle cross
      if (p.sparkle && p.r > 1.8) {
        this.windCtx.strokeStyle = '#ffffff';
        this.windCtx.lineWidth = 0.8;
        this.windCtx.beginPath();
        this.windCtx.moveTo(p.x - p.r * 2, p.y);
        this.windCtx.lineTo(p.x + p.r * 2, p.y);
        this.windCtx.moveTo(p.x, p.y - p.r * 2);
        this.windCtx.lineTo(p.x, p.y + p.r * 2);
        this.windCtx.stroke();
      }
      this.windCtx.restore();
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

      this.windCtx.save();
      this.windCtx.globalAlpha = pt.alpha;
      this.windCtx.fillStyle = pt.color;
      this.windCtx.beginPath();
      this.windCtx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
      this.windCtx.fill();

      if (pt.sparkle && pt.r > 2) {
        this.windCtx.strokeStyle = '#ffffff';
        this.windCtx.lineWidth = 0.8;
        this.windCtx.beginPath();
        this.windCtx.moveTo(pt.x - pt.r * 2.2, pt.y);
        this.windCtx.lineTo(pt.x + pt.r * 2.2, pt.y);
        this.windCtx.moveTo(pt.x, pt.y - pt.r * 2.2);
        this.windCtx.lineTo(pt.x, pt.y + pt.r * 2.2);
        this.windCtx.stroke();
      }
      this.windCtx.restore();
    }
  }
}

// Instantiate engine when DOM is ready
let windEngine = null;
window.addEventListener('DOMContentLoaded', () => {
  windEngine = new WindLogoEngine();
});
