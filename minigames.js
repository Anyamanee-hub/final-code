// ============================================================
// MINI-GAMES BETWEEN CHAPTERS
//   1. Rhythm door knock      (after chapter 1)  -> chapter 2
//   2. Catch the color drops  (after chapter 2)  -> chapter 3
//   3. Paint the city back    (after chapter 5)  -> final gate
// Every game: intro card -> play -> celebration, no way to fail,
// and a "skip" button that appears after 10 seconds.
// ============================================================

const MG_SKIP_DELAY = 10000;

function mgVibrate(ms) {
  // only after a real tap (browsers block vibration otherwise)
  const active = !navigator.userActivation || navigator.userActivation.hasBeenActive;
  try { if (navigator.vibrate && active) navigator.vibrate(ms); } catch (e) { }
}

// Soft round glow, drawn once per color and reused (much cheaper than shadowBlur)
const MG_GLOW_CACHE = {};
function mgGlow(color) {
  if (MG_GLOW_CACHE[color]) return MG_GLOW_CACHE[color];
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const x = c.getContext('2d');
  const g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, color);
  g.addColorStop(0.35, color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  x.globalAlpha = 0.55;
  x.fillStyle = g;
  x.fillRect(0, 0, 64, 64);
  MG_GLOW_CACHE[color] = c;
  return c;
}

function mgPointer(e, el) {
  const r = el.getBoundingClientRect();
  const p = (e.touches && e.touches[0]) || (e.changedTouches && e.changedTouches[0]) || e;
  return { x: p.clientX - r.left, y: p.clientY - r.top, w: r.width, h: r.height };
}

class MiniGames {
  constructor(app) {
    this.app = app;
    this.loops = {};
    this.timers = [];
    this.bindDoor();
    this.bindCatch();
    this.bindPaint();
    this.bindGate();
    window.addEventListener('resize', () => {
      if (this.catchState && this.catchState.running) this.resizeCatch();
    });
  }

  // ---------- shared helpers ----------
  later(fn, ms) {
    const id = setTimeout(fn, ms);
    this.timers.push(id);
    return id;
  }

  clearTimers() {
    this.timers.forEach(clearTimeout);
    this.timers = [];
  }

  // Intro card: icon, title, how-to line, animated hint, start button
  showIntro(screen, { icon, title, desc, demo }, onStart) {
    screen.querySelectorAll('.mg-intro').forEach(el => el.remove());
    const card = document.createElement('div');
    card.className = 'mg-intro';
    card.innerHTML = `
      <div class="mg-intro-card">
        <div class="mg-intro-badge">มินิเกม</div>
        <div class="mg-intro-icon">${icon}</div>
        <h3 class="mg-intro-title">${title}</h3>
        <p class="mg-intro-desc">${desc}</p>
        <div class="mg-intro-demo">${demo}</div>
        <button type="button" class="landing-start-btn mg-intro-start">
          <span class="btn-text">เริ่มเลย!</span>
          <span class="btn-arrow">❯</span>
        </button>
      </div>`;
    screen.appendChild(card);
    card.querySelector('.mg-intro-start').addEventListener('click', (e) => {
      e.stopPropagation();
      sounds.playClick();
      card.classList.add('is-leaving');
      setTimeout(() => card.remove(), 350);
      onStart();
    });
  }

  // Skip button that fades in after a while
  armSkip(screen, onSkip) {
    let btn = screen.querySelector('.mg-skip');
    if (!btn) {
      btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'mg-skip';
      btn.innerHTML = 'ข้ามมินิเกม ❯';
      screen.appendChild(btn);
    }
    btn.classList.remove('show');
    btn.onclick = (e) => {
      e.stopPropagation();
      sounds.playClick();
      btn.classList.remove('show');
      onSkip();
    };
    this.later(() => btn.classList.add('show'), MG_SKIP_DELAY);
  }

  hideSkip(screen) {
    const btn = screen.querySelector('.mg-skip');
    if (btn) btn.classList.remove('show');
  }

  // Floating text feedback ("ตรงจังหวะ!")
  flashText(el, text, kind) {
    if (!el) return;
    el.textContent = text;
    el.className = `mg-feedback show ${kind || ''}`;
    clearTimeout(el._t);
    el._t = setTimeout(() => el.classList.remove('show'), 900);
  }

  // ============================================================
  // 1) RHYTHM DOOR KNOCK
  // A ring of light shrinks onto the knocker; tap when it touches.
  // 3 good knocks light the 3 runes and the door opens.
  // ============================================================
  bindDoor() {
    this.door = {
      screen: document.getElementById('screenDoorMiniGame'),
      box: document.getElementById('doorContainer'),
      ring: document.getElementById('knockApproach'),
      knocker: document.getElementById('doorKnocker'),
      runes: [...document.querySelectorAll('#doorContainer .door-rune')],
      pills: [...document.querySelectorAll('#knockPills .knock-pill')],
      feedback: document.getElementById('doorFeedback'),
      period: 1300,
      hits: 0,
      running: false
    };
    const d = this.door;
    if (!d.box) return;
    d.box.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      this.knock();
    });
  }

  startDoor(nextChapter) {
    const d = this.door;
    if (!d.box) return this.app.startChapter(nextChapter);
    this.clearTimers();
    d.next = nextChapter;
    d.hits = 0;
    d.running = false;
    d.done = false;
    d.lastBeat = -1;
    d.box.classList.remove('door-open', 'door-shake', 'beat-now');
    d.runes.forEach(r => r.classList.remove('lit'));
    d.pills.forEach(p => p.classList.remove('filled'));
    if (d.ring) d.ring.style.opacity = '0';
    this.app.showScreen('screenDoorMiniGame');

    this.showIntro(d.screen, {
      icon: '🚪',
      title: 'เคาะประตูให้ตรงจังหวะ',
      desc: 'วงแสงจะหดเข้าหาห่วงเคาะประตู แตะประตูตอนที่วงแสงเป็นสีทอง 3 ครั้ง เพื่อปลุกอักษรเวท',
      demo: '<span class="demo-ring"></span><span class="demo-dot"></span><span class="demo-hand">👆</span>'
    }, () => {
      d.running = true;
      d.t0 = performance.now();
      this.doorLoop();
      this.armSkip(d.screen, () => this.finishDoor(true));
    });
  }

  doorLoop() {
    const d = this.door;
    if (!d.running) return;
    const t = performance.now() - d.t0;
    const p = (t % d.period) / d.period; // 0 -> 1 every beat
    const scale = 1 + 2.4 * (1 - p);
    const perfect = p >= 0.78;
    if (d.ring) {
      d.ring.style.opacity = String(Math.min(1, p * 3));
      d.ring.style.transform = `translate(-50%, -50%) scale(${scale})`;
    }
    d.box.classList.toggle('beat-now', perfect);
    requestAnimationFrame(() => this.doorLoop());
  }

  knock() {
    const d = this.door;
    if (!d.running || d.done) return;
    const t = performance.now() - d.t0;
    const beat = Math.floor(t / d.period);
    const p = (t % d.period) / d.period;
    const inWindow = p >= 0.74 || p <= 0.07;
    const beatId = p <= 0.07 ? beat - 1 : beat;

    sounds.playKnock();
    d.box.classList.remove('door-shake');
    void d.box.offsetWidth;
    d.box.classList.add('door-shake');

    if (inWindow && beatId !== d.lastBeat) {
      d.lastBeat = beatId;
      const rune = d.runes[d.hits];
      if (rune) rune.classList.add('lit');
      if (d.pills[d.hits]) d.pills[d.hits].classList.add('filled');
      d.hits++;
      sounds.playSelect();
      mgVibrate(40);
      this.flashText(d.feedback, ['ตรงจังหวะ! ✨', 'เยี่ยมเลย! 🌟', 'สุดยอด! 💫'][d.hits - 1] || 'เยี่ยม!', 'good');
      this.doorSparks(d.hits);
      if (d.hits >= 3) this.finishDoor(false);
    } else {
      mgVibrate(15);
      this.flashText(d.feedback, p < 0.74 ? 'เร็วไปนิด รอให้วงแสงเป็นสีทองนะ' : 'อีกนิดเดียว!', 'miss');
    }
  }

  doorSparks(n) {
    const wrap = document.getElementById('doorParticles');
    if (!wrap) return;
    for (let i = 0; i < 10 + n * 4; i++) {
      const s = document.createElement('span');
      s.className = 'door-spark';
      s.textContent = ['✦', '✧', '★', '·'][i % 4];
      const a = Math.random() * Math.PI * 2;
      const dist = 50 + Math.random() * 70;
      s.style.setProperty('--dx', `${Math.cos(a) * dist}px`);
      s.style.setProperty('--dy', `${Math.sin(a) * dist}px`);
      s.style.color = ['#ffd54f', '#ff7ebb', '#38bdf8', '#c084fc'][i % 4];
      wrap.appendChild(s);
      setTimeout(() => s.remove(), 900);
    }
  }

  finishDoor(skipped) {
    const d = this.door;
    if (d.done) return;
    d.done = true;
    d.running = false;
    this.hideSkip(d.screen);
    d.box.classList.remove('beat-now');
    if (d.ring) d.ring.style.opacity = '0';
    d.runes.forEach(r => r.classList.add('lit'));
    d.pills.forEach(p => p.classList.add('filled'));
    if (!skipped) this.flashText(d.feedback, 'ประตูเปิดแล้ว!', 'good');
    sounds.playDoorOpen();
    mgVibrate([30, 40, 60]);
    this.later(() => d.box.classList.add('door-open'), 350);
    this.later(() => this.app.startChapter(d.next), 2600);
  }

  // ============================================================
  // 2) CATCH THE COLOR DROPS
  // Drag the glass jar left/right to catch falling color drops.
  // ============================================================
  bindCatch() {
    const arena = document.getElementById('catchArena');
    const canvas = document.getElementById('catchCanvas');
    if (!arena || !canvas) return;
    this.catchEls = {
      screen: document.getElementById('screenCatchMiniGame'),
      arena, canvas,
      ctx: canvas.getContext('2d'),
      count: document.getElementById('catchCount'),
      timer: document.getElementById('catchTimerFill'),
      feedback: document.getElementById('catchFeedback')
    };
    const move = (e) => {
      const s = this.catchState;
      if (!s || !s.running) return;
      const p = mgPointer(e, canvas);
      s.targetX = Math.max(s.jarW / 2, Math.min(s.w - s.jarW / 2, p.x));
    };
    arena.addEventListener('pointermove', move, { passive: true });
    arena.addEventListener('pointerdown', move, { passive: true });
    window.addEventListener('keydown', (e) => {
      const s = this.catchState;
      if (!s || !s.running) return;
      if (e.key === 'ArrowLeft') s.targetX = Math.max(s.jarW / 2, s.targetX - s.w * 0.12);
      if (e.key === 'ArrowRight') s.targetX = Math.min(s.w - s.jarW / 2, s.targetX + s.w * 0.12);
    });
  }

  resizeCatch() {
    const { canvas, arena, ctx } = this.catchEls;
    const s = this.catchState;
    const r = arena.getBoundingClientRect();
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(r.width * dpr);
    canvas.height = Math.round(r.height * dpr);
    canvas.style.width = `${r.width}px`;
    canvas.style.height = `${r.height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    s.w = r.width;
    s.h = r.height;
    s.jarW = Math.max(64, Math.min(96, r.width * 0.2));
    s.jarH = s.jarW * 1.15;
    if (!s.x) s.x = s.targetX = r.width / 2;
  }

  startCatch(nextChapter) {
    const E = this.catchEls;
    if (!E) return this.app.startChapter(nextChapter);
    this.clearTimers();
    this.app.showScreen('screenCatchMiniGame');
    this.catchState = {
      next: nextChapter, running: false, done: false,
      drops: [], sparks: [], layers: [],
      caught: 0, goal: 12, duration: 22000,
      x: 0, targetX: 0, spawnIn: 600, wobble: 0
    };
    this.resizeCatch();
    if (E.count) E.count.textContent = '0';
    if (E.timer) E.timer.style.width = '100%';
    this.drawCatch(0);

    this.showIntro(E.screen, {
      icon: '🫙',
      title: 'เก็บหยดสีที่ร่วงจากฟ้า',
      desc: 'ลากนิ้วหรือเมาส์ซ้าย-ขวา เพื่อเลื่อนโหลแก้วไปรับหยดสีให้เต็มโหล ดาวสีทองได้ 2 แต้ม!',
      demo: '<span class="demo-drop d1"></span><span class="demo-drop d2"></span><span class="demo-jar"></span><span class="demo-hand slide">👆</span>'
    }, () => {
      const s = this.catchState;
      s.running = true;
      s.start = s.last = performance.now();
      this.catchLoop();
      this.armSkip(E.screen, () => this.finishCatch(true));
    });
  }

  spawnDrop() {
    const s = this.catchState;
    const palette = ['#ff7ebb', '#ffd54f', '#38bdf8', '#a855f7', '#34d399', '#fb923c'];
    const star = Math.random() < 0.18;
    s.drops.push({
      x: 24 + Math.random() * (s.w - 48),
      y: -20,
      vy: (s.h * (0.32 + Math.random() * 0.22)) * (star ? 1.15 : 1),
      r: star ? 13 : 10 + Math.random() * 3,
      color: star ? '#ffd54f' : palette[Math.floor(Math.random() * palette.length)],
      star,
      spin: Math.random() * Math.PI
    });
  }

  catchLoop() {
    const s = this.catchState;
    if (!s || !s.running) return;
    const now = performance.now();
    const dt = Math.min(0.05, (now - s.last) / 1000);
    s.last = now;
    const elapsed = now - s.start;

    // spawn
    s.spawnIn -= dt * 1000;
    if (s.spawnIn <= 0) {
      this.spawnDrop();
      s.spawnIn = 420 + Math.random() * 380;
    }

    // jar follows pointer smoothly
    s.x += (s.targetX - s.x) * Math.min(1, dt * 14);
    s.wobble *= 0.9;

    const jarTop = s.h - s.jarH - 10;
    const mouthHalf = s.jarW * 0.42;
    for (let i = s.drops.length - 1; i >= 0; i--) {
      const d = s.drops[i];
      d.y += d.vy * dt;
      d.spin += dt * 3;
      // caught by the jar mouth
      if (d.y + d.r >= jarTop && d.y - d.r <= jarTop + 24 && Math.abs(d.x - s.x) <= mouthHalf + d.r * 0.4) {
        s.drops.splice(i, 1);
        this.onCatch(d, jarTop);
        continue;
      }
      if (d.y - d.r > s.h) s.drops.splice(i, 1);
    }

    // sparks
    for (let i = s.sparks.length - 1; i >= 0; i--) {
      const p = s.sparks[i];
      p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 260 * dt; p.life -= dt * 1.6;
      if (p.life <= 0) s.sparks.splice(i, 1);
    }

    const left = Math.max(0, 1 - elapsed / s.duration);
    if (this.catchEls.timer) this.catchEls.timer.style.width = `${left * 100}%`;
    this.drawCatch(now);

    if (s.caught >= s.goal || left <= 0) {
      this.finishCatch(false);
      return;
    }
    requestAnimationFrame(() => this.catchLoop());
  }

  onCatch(d, jarTop) {
    const s = this.catchState;
    const pts = d.star ? 2 : 1;
    s.caught = Math.min(s.goal, s.caught + pts);
    for (let k = 0; k < pts; k++) s.layers.push(d.color);
    s.wobble = 1;
    if (this.catchEls.count) this.catchEls.count.textContent = String(s.caught);
    for (let k = 0; k < 14; k++) {
      const a = -Math.PI * Math.random();
      const sp = 80 + Math.random() * 160;
      s.sparks.push({ x: d.x, y: jarTop, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 1, color: d.color });
    }
    sounds.playPaintScratch();
    if (d.star) sounds.playSelect();
    mgVibrate(d.star ? 35 : 15);
    if (d.star) this.flashText(this.catchEls.feedback, 'ดาวทอง +2 ⭐', 'good');
  }

  drawCatch(now) {
    const s = this.catchState;
    const ctx = this.catchEls.ctx;
    const { w, h } = s;
    ctx.clearRect(0, 0, w, h);

    // drops
    s.drops.forEach((d) => {
      ctx.save();
      ctx.translate(d.x, d.y);
      const gs = d.r * 3.6;
      ctx.drawImage(mgGlow(d.color), -gs / 2, -gs / 2, gs, gs);
      ctx.fillStyle = d.color;
      if (d.star) {
        ctx.rotate(d.spin);
        ctx.beginPath();
        for (let i = 0; i < 10; i++) {
          const rr = i % 2 ? d.r * 0.45 : d.r;
          const a = (Math.PI / 5) * i - Math.PI / 2;
          ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
        }
        ctx.closePath();
        ctx.fill();
      } else {
        // teardrop
        ctx.beginPath();
        ctx.moveTo(0, -d.r * 1.7);
        ctx.bezierCurveTo(d.r * 0.9, -d.r * 0.4, d.r, d.r * 0.2, d.r, d.r * 0.3);
        ctx.arc(0, d.r * 0.3, d.r, 0, Math.PI);
        ctx.bezierCurveTo(-d.r, d.r * 0.2, -d.r * 0.9, -d.r * 0.4, 0, -d.r * 1.7);
        ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.75)';
        ctx.beginPath();
        ctx.ellipse(-d.r * 0.35, -d.r * 0.05, d.r * 0.22, d.r * 0.36, -0.4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    });

    // jar
    const jw = s.jarW, jh = s.jarH;
    const wob = Math.sin((now || 0) / 60) * 3 * s.wobble;
    const x0 = s.x - jw / 2 + wob;
    const y0 = h - jh - 10;
    const neck = jh * 0.16;
    const bodyPath = () => {
      ctx.beginPath();
      ctx.moveTo(x0 + jw * 0.14, y0);
      ctx.lineTo(x0 + jw * 0.86, y0);
      ctx.lineTo(x0 + jw * 0.86, y0 + neck);
      ctx.quadraticCurveTo(x0 + jw, y0 + neck, x0 + jw, y0 + neck + jw * 0.18);
      ctx.lineTo(x0 + jw, y0 + jh - 14);
      ctx.quadraticCurveTo(x0 + jw, y0 + jh, x0 + jw - 14, y0 + jh);
      ctx.lineTo(x0 + 14, y0 + jh);
      ctx.quadraticCurveTo(x0, y0 + jh, x0, y0 + jh - 14);
      ctx.lineTo(x0, y0 + neck + jw * 0.18);
      ctx.quadraticCurveTo(x0, y0 + neck, x0 + jw * 0.14, y0 + neck);
      ctx.closePath();
    };

    // glow under the jar grows as it fills
    const fill = s.caught / s.goal;
    const glow = ctx.createRadialGradient(s.x, y0 + jh * 0.6, 4, s.x, y0 + jh * 0.6, jw * (0.9 + fill));
    glow.addColorStop(0, `rgba(255, 236, 170, ${0.25 + fill * 0.45})`);
    glow.addColorStop(1, 'rgba(255, 236, 170, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(s.x - jw * 2, y0 - jw, jw * 4, jh + jw * 2);

    // glass body
    bodyPath();
    ctx.fillStyle = 'rgba(220, 235, 255, 0.16)';
    ctx.fill();

    // liquid: one band per caught drop, wavy top
    if (s.layers.length) {
      ctx.save();
      bodyPath();
      ctx.clip();
      const innerTop = y0 + neck + 4;
      const fullH = (y0 + jh) - innerTop;
      const bandH = fullH / s.goal;
      const t = (now || 0) / 400;
      s.layers.forEach((c, i) => {
        const yb = y0 + jh - bandH * i;
        const yt = yb - bandH - 1;
        ctx.fillStyle = c;
        ctx.beginPath();
        ctx.moveTo(x0, yb);
        for (let xx = 0; xx <= jw; xx += 6) {
          ctx.lineTo(x0 + xx, yt + Math.sin(t + xx / 9 + i) * (i === s.layers.length - 1 ? 2.5 + s.wobble * 3 : 1.2));
        }
        ctx.lineTo(x0 + jw, yb);
        ctx.closePath();
        ctx.fill();
      });
      // sparkle inside the liquid
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      ctx.fillRect(x0 + jw * 0.18, y0 + neck, jw * 0.1, jh);
      ctx.restore();
    }

    // glass outline + shine
    bodyPath();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.beginPath();
    ctx.ellipse(x0 + jw * 0.24, y0 + jh * 0.48, jw * 0.05, jh * 0.22, 0, 0, Math.PI * 2);
    ctx.fill();
    // cork rim
    ctx.fillStyle = '#c08a5a';
    ctx.fillRect(x0 + jw * 0.1, y0 - 5, jw * 0.8, 7);

    // sparks
    s.sparks.forEach((p) => {
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 2.6, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalAlpha = 1;
  }

  finishCatch(skipped) {
    const s = this.catchState;
    const E = this.catchEls;
    if (!s || s.done) return;
    s.done = true;
    s.running = false;
    this.hideSkip(E.screen);
    if (!skipped) {
      const full = s.caught >= s.goal;
      this.flashText(E.feedback, full ? 'เต็มโหลแล้ว! สีสันกลับมาแล้ว 🌈' : `เก็บได้ ${s.caught} หยด เก่งมาก! 🌈`, 'good big');
      sounds.playVictory();
      mgVibrate([30, 50, 30]);
      // little fountain of colors from the jar
      for (let k = 0; k < 60; k++) {
        const a = -Math.PI / 2 + (Math.random() - 0.5) * 1.6;
        const sp = 180 + Math.random() * 260;
        s.sparks.push({
          x: s.x, y: s.h - s.jarH - 10, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 1.4,
          color: ['#ff7ebb', '#ffd54f', '#38bdf8', '#a855f7', '#34d399'][k % 5]
        });
      }
      const t0 = performance.now();
      const celebrate = () => {
        const now = performance.now();
        s.sparks.forEach((p) => { p.x += p.vx / 60; p.y += p.vy / 60; p.vy += 4.5; p.life -= 0.02; });
        s.sparks = s.sparks.filter(p => p.life > 0);
        this.drawCatch(now);
        if (now - t0 < 1800) requestAnimationFrame(celebrate);
      };
      celebrate();
    }
    this.later(() => this.app.startChapter(s.next), skipped ? 300 : 2300);
  }

  // ============================================================
  // 3) PAINT THE CITY BACK
  // The real city painting starts gray; rub to bring its color back.
  // ============================================================
  bindPaint() {
    const wrap = document.getElementById('paintCanvasWrapper');
    const canvas = document.getElementById('scratchPaintCanvas');
    const fx = document.getElementById('paintFxCanvas');
    if (!wrap || !canvas) return;
    this.paint = {
      screen: document.getElementById('screenPaintMiniGame'),
      wrap, canvas, ctx: canvas.getContext('2d'),
      fx, fxCtx: fx ? fx.getContext('2d') : null,
      fill: document.getElementById('paintProgressFill'),
      text: document.getElementById('paintPercentText'),
      overlay: document.getElementById('paintCelebrateOverlay'),
      img: null, painting: false, last: null, sparks: [], percent: 0, done: true
    };
    const P = this.paint;

    const down = (e) => {
      if (P.done || !P.ready) return;
      P.painting = true;
      P.last = null;
      this.paintAt(e);
    };
    const move = (e) => { if (P.painting) this.paintAt(e); };
    const up = () => {
      if (P.painting) this.checkPaint();
      P.painting = false;
      P.last = null;
    };
    canvas.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      try { canvas.setPointerCapture(e.pointerId); } catch (err) { }
      down(e);
    });
    canvas.addEventListener('pointermove', (e) => {
      if (!P.painting) return;
      // fast strokes: use every point the browser collected since the last event
      const list = e.getCoalescedEvents ? e.getCoalescedEvents() : null;
      if (list && list.length > 1) list.forEach(move);
      else move(e);
    });
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
  }

  startPaint() {
    const P = this.paint;
    if (!P) return this.startGate();
    this.clearTimers();
    P.done = false;
    P.ready = false;
    P.percent = 0;
    P.sparks = [];
    P.lastCheck = 0;
    if (P.overlay) P.overlay.classList.remove('show');
    P.canvas.style.opacity = '1';
    this.setPaintPercent(0);
    this.app.showScreen('screenPaintMiniGame');

    const prepare = () => this.preparePaintCanvas();
    if (!P.img) {
      P.img = new Image();
      P.img.onload = prepare;
      P.img.src = 'bg/city_color.jpg';
    } else {
      requestAnimationFrame(prepare);
    }

    this.showIntro(P.screen, {
      icon: '🎨',
      title: 'คืนสีให้ทั้งเมือง',
      desc: 'ใช้นิ้วหรือเมาส์ถูไปบนภาพเมืองสีเทา ตรงไหนที่ถู สีจริงของเมืองจะกลับมา ระบายจนแถบด้านล่างเต็ม',
      demo: '<span class="demo-swatch"></span><span class="demo-hand rub">👆</span>'
    }, () => {
      P.ready = true;
      this.paintFxLoop();
      this.armSkip(P.screen, () => this.finishPaint(true));
    });
  }

  // Draw the gray, darker version of the city painting on the canvas
  preparePaintCanvas() {
    const P = this.paint;
    const r = P.wrap.getBoundingClientRect();
    const dpr = window.PERF ? window.PERF.dpr : Math.min(2, window.devicePixelRatio || 1);
    const W = Math.max(10, Math.round(r.width * dpr));
    const H = Math.max(10, Math.round(r.height * dpr));
    [P.canvas, P.fx].forEach((c) => {
      if (!c) return;
      c.width = W;
      c.height = H;
    });
    P.dpr = dpr;
    P.brush = Math.max(26, r.width * 0.085) * dpr;

    // cover-crop the painting (same framing as the colored <img> below)
    const img = P.img;
    const scale = Math.max(W / img.naturalWidth, H / img.naturalHeight);
    const dw = img.naturalWidth * scale;
    const dh = img.naturalHeight * scale;
    const ctx = P.ctx;
    ctx.globalCompositeOperation = 'source-over';
    ctx.clearRect(0, 0, W, H);
    ctx.drawImage(img, (W - dw) / 2, (H - dh) / 2, dw, dh);
    // Make it gray + darker WITHOUT reading pixels back (reading pixels is
    // blocked when index.html is opened straight from a folder, file://).
    ctx.globalCompositeOperation = 'saturation';
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'multiply';
    ctx.fillStyle = 'rgb(160, 160, 168)';
    ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'source-over';

    // Progress is tracked on a small grid of cells that the brush has touched
    P.gridW = 40;
    P.gridH = Math.max(1, Math.round(P.gridW * H / W));
    P.cell = W / P.gridW;
    P.cells = new Uint8Array(P.gridW * P.gridH);
    P.painted = 0;
  }

  // mark grid cells covered by a brush stamp at (sx, sy) in canvas pixels
  markPainted(sx, sy) {
    const P = this.paint;
    if (!P.cells) return;
    const r = P.brush * 0.8;
    const c0 = Math.max(0, Math.floor((sx - r) / P.cell));
    const c1 = Math.min(P.gridW - 1, Math.floor((sx + r) / P.cell));
    const r0 = Math.max(0, Math.floor((sy - r) / P.cell));
    const r1 = Math.min(P.gridH - 1, Math.floor((sy + r) / P.cell));
    for (let gy = r0; gy <= r1; gy++) {
      for (let gx = c0; gx <= c1; gx++) {
        const cx = (gx + 0.5) * P.cell;
        const cy = (gy + 0.5) * P.cell;
        if ((cx - sx) * (cx - sx) + (cy - sy) * (cy - sy) <= r * r) {
          const i = gy * P.gridW + gx;
          if (!P.cells[i]) { P.cells[i] = 1; P.painted++; }
        }
      }
    }
  }

  paintAt(e) {
    const P = this.paint;
    const p = mgPointer(e, P.canvas);
    const x = p.x * P.dpr;
    const y = p.y * P.dpr;
    const ctx = P.ctx;
    ctx.save();
    ctx.globalCompositeOperation = 'destination-out';
    const stamp = (sx, sy) => {
      const g = ctx.createRadialGradient(sx, sy, 0, sx, sy, P.brush);
      g.addColorStop(0, 'rgba(0,0,0,1)');
      g.addColorStop(0.6, 'rgba(0,0,0,0.85)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(sx, sy, P.brush, 0, Math.PI * 2);
      ctx.fill();
      this.markPainted(sx, sy);
    };
    // fill gaps between pointer events for a smooth stroke
    if (P.last) {
      const dx = x - P.last.x, dy = y - P.last.y;
      const steps = Math.ceil(Math.hypot(dx, dy) / (P.brush * 0.35));
      for (let i = 1; i <= steps; i++) stamp(P.last.x + dx * i / steps, P.last.y + dy * i / steps);
    } else {
      stamp(x, y);
    }
    ctx.restore();
    P.last = { x, y };

    // sparkles that follow the finger
    const colors = ['#ff7ebb', '#ffd54f', '#38bdf8', '#a855f7', '#34d399', '#ffffff'];
    const sparkCap = (window.PERF && window.PERF.lite) ? 120 : 220;
    for (let i = 0; i < 2 && P.sparks.length < sparkCap; i++) {
      P.sparks.push({
        x, y,
        vx: (Math.random() - 0.5) * 3 * P.dpr,
        vy: (Math.random() - 0.9) * 3 * P.dpr,
        r: (1.5 + Math.random() * 2.5) * P.dpr,
        life: 1,
        color: colors[Math.floor(Math.random() * colors.length)]
      });
    }

    const now = performance.now();
    if (now - (P.lastSound || 0) > 90) {
      sounds.playPaintScratch();
      P.lastSound = now;
    }
    this.checkPaint();
  }

  // 100% on the meter = 65% of the picture painted (corners are hard to reach)
  checkPaint() {
    const P = this.paint;
    if (P.done || !P.cells) return;
    const covered = P.painted / P.cells.length;
    const pct = Math.min(100, Math.round((covered / 0.65) * 100));
    this.setPaintPercent(pct);
    if (pct >= 100) this.finishPaint(false);
  }

  setPaintPercent(pct) {
    const P = this.paint;
    P.percent = pct;
    if (P.fill) P.fill.style.width = `${pct}%`;
    if (P.text) P.text.textContent = `${pct}%`;
  }

  paintFxLoop() {
    const P = this.paint;
    if (!P.fxCtx || P.fxRunning) return;
    P.fxRunning = true;
    const step = () => {
      const keepGoing = this.paintFxFrame();
      if (keepGoing) requestAnimationFrame(step);
      else P.fxRunning = false;
    };
    step();
  }

  paintFxFrame() {
    const P = this.paint;
    const ctx = P.fxCtx;
    ctx.clearRect(0, 0, P.fx.width, P.fx.height);
    for (let i = P.sparks.length - 1; i >= 0; i--) {
      const s = P.sparks[i];
      s.x += s.vx; s.y += s.vy; s.vy += 0.06 * P.dpr; s.life -= s.big ? 0.012 : 0.03;
      if (s.life <= 0) { P.sparks.splice(i, 1); continue; }
      ctx.globalAlpha = Math.min(1, Math.max(0, s.life));
      const gs = s.r * 4;
      ctx.drawImage(mgGlow(s.color), s.x - gs / 2, s.y - gs / 2, gs, gs);
      ctx.fillStyle = s.color;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    return !P.done || P.sparks.length > 0;
  }

  // Fireworks over the restored painting
  paintFireworks() {
    const P = this.paint;
    const colors = ['#ff7ebb', '#ffd54f', '#38bdf8', '#a855f7', '#34d399', '#ffffff'];
    const W = P.canvas.width, H = P.canvas.height;
    for (let b = 0; b < 5; b++) {
      setTimeout(() => {
        const cx = W * (0.2 + Math.random() * 0.6);
        const cy = H * (0.15 + Math.random() * 0.35);
        for (let i = 0; i < 40; i++) {
          const a = (Math.PI * 2 * i) / 40;
          const sp = (2 + Math.random() * 2.5) * P.dpr;
          P.sparks.push({ x: cx, y: cy, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, r: 2.2 * P.dpr, life: 1.2, big: true, color: colors[(b + i) % colors.length] });
        }
        sounds.playSelect();
        this.paintFxLoop();
      }, b * 260);
    }
  }

  finishPaint(skipped) {
    const P = this.paint;
    if (P.done) return;
    P.done = true;
    P.painting = false;
    this.hideSkip(P.screen);
    this.setPaintPercent(100);
    P.canvas.style.opacity = '0'; // fade out the rest of the gray
    if (window.dreamScene) window.dreamScene.lightAllHouses();
    this.app.updateCityColorState(100); // the whole city is back in color
    sounds.playVictory();
    mgVibrate([40, 60, 40, 60, 80]);
    this.paintFireworks();
    this.paintFxLoop();
    this.later(() => { if (P.overlay) P.overlay.classList.add('show'); }, 700);
    this.later(() => this.startGate(), skipped ? 1600 : 3200);
  }

  // ============================================================
  // 4) FINAL GATE: tap the big double door fast to open it.
  // Every tap adds power, power slowly drains, at 100% the gate
  // swings open and white light floods into the traveler pass form.
  // ============================================================
  bindGate() {
    const gate = document.getElementById('grandGate');
    if (!gate) return;
    this.gate = {
      el: gate,
      fill: document.getElementById('gatePowerFill'),
      crack: document.getElementById('gateCrack'),
      aura: document.getElementById('gateAura'),
      hint: document.getElementById('gateHint'),
      sparks: document.getElementById('gateSparks'),
      flash: document.getElementById('gateFlash'),
      power: 0, done: true
    };
    gate.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      this.gateTap(e);
    });
  }

  startGate() {
    const G = this.gate;
    if (!G) return this.app.showScreen('screenPassForm');
    this.clearTimers();
    G.power = 0;
    G.done = false;
    G.started = false;
    G.el.classList.remove('gate-open', 'gate-shake', 'gate-hot');
    if (G.hint) G.hint.textContent = '👆 คลิก/แตะประตูรัว ๆ เพื่อเปิดประตู & กรอกบัตรผ่าน';
    this.updateGate();
    this.app.showScreen('screenFinalGate');
    G.last = performance.now();
    this.gateLoop();
  }

  gateTap(e) {
    const G = this.gate;
    if (G.done) return;
    G.started = true;
    G.power = Math.min(100, G.power + 9);
    sounds.playKnock();
    mgVibrate(18);
    G.el.classList.remove('gate-shake');
    void G.el.offsetWidth;
    G.el.classList.add('gate-shake');

    // sparks fly from where you tapped
    if (G.sparks) {
      const r = G.el.getBoundingClientRect();
      const x = e && e.clientX ? e.clientX - r.left : r.width / 2;
      const y = e && e.clientY ? e.clientY - r.top : r.height / 2;
      for (let i = 0; i < 8; i++) {
        const s = document.createElement('span');
        s.className = 'gate-spark';
        s.textContent = ['✦', '✧', '★', '·'][i % 4];
        const a = Math.random() * Math.PI * 2;
        const d = 30 + Math.random() * 60;
        s.style.left = `${x}px`;
        s.style.top = `${y}px`;
        s.style.setProperty('--dx', `${Math.cos(a) * d}px`);
        s.style.setProperty('--dy', `${Math.sin(a) * d}px`);
        s.style.color = ['#ffd54f', '#ff7ebb', '#38bdf8', '#fff'][i % 4];
        G.sparks.appendChild(s);
        setTimeout(() => s.remove(), 700);
      }
    }

    if (G.hint) {
      G.hint.textContent = G.power >= 70 ? '✨ อีกนิดเดียว! รัวอีก!' : G.power >= 35 ? '💥 เก่งมาก! เคาะรัว ๆ ต่อเลย!' : '👆 เคาะรัว ๆ อีก!';
    }
    if (G.power >= 100) this.openGate();
  }

  gateLoop() {
    const G = this.gate;
    if (!G || G.done) return;
    const now = performance.now();
    const dt = Math.min(0.05, (now - G.last) / 1000);
    G.last = now;
    // power drains slowly, so you have to tap fast (but it's easy for kids)
    if (G.started) G.power = Math.max(0, G.power - 13 * dt);
    this.updateGate();
    requestAnimationFrame(() => this.gateLoop());
  }

  updateGate() {
    const G = this.gate;
    const p = G.power / 100;
    if (G.fill) G.fill.style.width = `${G.power}%`;
    if (G.crack) G.crack.style.opacity = String(0.15 + p * 0.85);
    G.el.style.setProperty('--gate-power', p.toFixed(3));
    G.el.classList.toggle('gate-hot', p >= 0.7);
  }

  openGate() {
    const G = this.gate;
    if (G.done) return;
    G.done = true;
    G.power = 100;
    this.updateGate();
    if (G.hint) G.hint.textContent = '🌟 ประตูเปิดแล้ว!';
    sounds.playDoorOpen();
    mgVibrate([40, 60, 120]);
    G.el.classList.add('gate-open');

    // light floods the whole screen, then the pass form appears
    this.later(() => {
      if (G.flash) G.flash.classList.add('show');
      sounds.playWindConvergence();
    }, 900);
    this.later(() => this.app.showScreen('screenPassForm'), 1900);
    this.later(() => { if (G.flash) G.flash.classList.remove('show'); }, 2100);
  }
}
