// ============================================================
// CHARACTER CARD REVEAL
// Shown after the traveler pass ticket, before the character
// description. The card arrives face-down (event logo), flips to the
// character with a burst of sparkles, tilts with your finger/mouse,
// has a moving holographic shine, and can be flipped any time.
// ============================================================

// ------------------------------------------------------------
// Save a canvas as a PNG.
//  - phones (iPhone / Android): opens the share sheet -> "Save Image"
//  - computers: downloads the file
// Returns 'shared' | 'downloaded' | 'cancelled'. Throws if the canvas can't
// be exported (e.g. the game was opened straight from a folder, file://).
// ------------------------------------------------------------
async function saveCanvasImage(canvas, filename) {
  const blob = await new Promise((ok, no) => {
    try {
      canvas.toBlob((b) => (b ? ok(b) : no(new Error('empty image'))), 'image/png');
    } catch (e) { no(e); }
  });
  const coarse = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
  if (coarse && navigator.share && window.File) {
    try {
      const file = new File([blob], filename, { type: 'image/png' });
      if (!navigator.canShare || navigator.canShare({ files: [file] })) {
        await navigator.share({ files: [file], title: 'Dream City' });
        return 'shared';
      }
    } catch (e) {
      if (e && e.name === 'AbortError') return 'cancelled'; // user closed the sheet
      // anything else (e.g. not allowed) -> fall back to a normal download
    }
  }
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.download = filename;
  link.href = url;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
  return 'downloaded';
}
window.saveCanvasImage = saveCanvasImage;

// message for a failed save (the common cause is opening index.html directly)
function saveFailedText() {
  return location.protocol === 'file:' ? '⚠️ เปิดผ่าน start-game.bat ก่อน' : '⚠️ บันทึกไม่สำเร็จ';
}
window.saveFailedText = saveFailedText;

// Card info per branch (names, colors and meanings from the branch color sheet)
const CARD_DATA = {
  DGD: {
    colorEn: 'BLUE', colorTh: 'สีน้ำเงิน', color: '#2563EB',
    title: 'ประกายแสงกราฟิกดิจิทัล',
    meaning: 'สื่อถึงความทันสมัย ความคิดสร้างสรรค์ และเทคโนโลยี',
    img: 'cards/char_dgd.webp'
  },
  DGA: {
    colorEn: 'PURPLE', colorTh: 'สีม่วง', color: '#A855F7',
    title: 'ประกายแสงศิลปะดิจิทัล',
    meaning: 'สื่อถึงจินตนาการ ศิลปะ และความเป็นเอกลักษณ์',
    img: 'cards/char_dga.webp'
  },
  AFX: {
    colorEn: 'ORANGE', colorTh: 'สีส้ม', color: '#F97316',
    title: 'อนิเมชันและวิชวลเอฟเฟกต์',
    meaning: 'สื่อถึงพลัง ความเคลื่อนไหว และความตื่นเต้น',
    img: 'cards/char_afx.webp'
  },
  IGD: {
    colorEn: 'GREEN', colorTh: 'สีเขียว', color: '#16A34A',
    title: 'การออกแบบสื่อปฏิสัมพันธ์และเกม',
    meaning: 'สื่อถึงความสนุก การเติบโต และการผจญภัย',
    img: 'cards/char_igd.webp'
  },
  DEN: {
    colorEn: 'PINK', colorTh: 'สีชมพู', color: '#EC4899',
    title: 'สื่อบันเทิงแสง โลกบันเทิงดิจิทัล',
    meaning: 'สื่อถึงความสนุกสนาน ความบันเทิง และความสดใส',
    img: 'cards/char_den.webp'
  }
};

class CharacterCard {
  constructor(app) {
    this.app = app;
    this.el = {
      screen: document.getElementById('screenCard'),
      stage: document.getElementById('tcStage'),
      tilt: document.getElementById('tcTilt'),
      card: document.getElementById('tcCard'),
      deco: document.getElementById('tcDeco'),
      sparkles: document.getElementById('tcSparkles'),
      burst: document.getElementById('tcBurst'),
      rays: document.getElementById('tcRays'),
      hint: document.getElementById('tcHint'),
      colorEn: document.getElementById('tcColorEn'),
      colorTh: document.getElementById('tcColorTh'),
      char: document.getElementById('tcChar'),
      code: document.getElementById('tcCode'),
      name: document.getElementById('tcName'),
      meaning: document.getElementById('tcMeaning')
    };
    this.flipped = false;
    this.timers = [];
    if (!this.el.card) return;
    this.bind();
  }

  bind() {
    const { card, stage, tilt } = this.el;

    // flip by tapping the card, the flip button, or Enter/Space
    const flip = () => { if (!this.revealing) this.flip(); };
    card.addEventListener('click', flip);
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flip(); }
    });
    // save the card as a picture
    const saveBtn = document.getElementById('btnSaveCard');
    if (saveBtn) saveBtn.addEventListener('click', () => this.saveImage());

    // go on to the character description
    const next = document.getElementById('btnCardToResult');
    if (next) {
      next.addEventListener('click', () => {
        sounds.playVictory();
        this.app.showScreen('screenResult');
      });
    }

    // 3D tilt + holographic shine follow the pointer
    // pointer / sensor events can fire far more often than the screen
    // refreshes, so only the latest position is applied, once per frame
    let pendingTilt = null;
    let tiltRaf = 0;
    const queueTilt = (px, py) => {
      pendingTilt = [px, py];
      if (tiltRaf) return;
      tiltRaf = requestAnimationFrame(() => {
        tiltRaf = 0;
        if (!pendingTilt) return;
        this.setTilt(pendingTilt[0], pendingTilt[1]);
        tilt.classList.add('is-tilting');
        pendingTilt = null;
      });
    };
    const move = (e) => {
      const r = card.getBoundingClientRect();
      const px = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
      const py = Math.max(0, Math.min(1, (e.clientY - r.top) / r.height));
      queueTilt(px, py);
    };
    stage.addEventListener('pointermove', move, { passive: true });
    stage.addEventListener('pointerleave', () => {
      pendingTilt = null;
      tilt.classList.remove('is-tilting');
      this.setTilt(0.5, 0.5);
    });

    // phones: tilt the device
    window.addEventListener('deviceorientation', (e) => {
      if (document.body.dataset.screen !== 'screenCard' || e.gamma == null) return;
      const px = 0.5 + Math.max(-1, Math.min(1, e.gamma / 30)) / 2;
      const py = 0.5 + Math.max(-1, Math.min(1, (e.beta - 45) / 30)) / 2;
      queueTilt(px, py);
    });
  }

  setTilt(px, py) {
    const t = this.el.tilt;
    t.style.setProperty('--rx', `${((0.5 - py) * 22).toFixed(2)}deg`);
    t.style.setProperty('--ry', `${((px - 0.5) * 26).toFixed(2)}deg`);
    t.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`);
    t.style.setProperty('--my', `${(py * 100).toFixed(1)}%`);
  }

  later(fn, ms) {
    this.timers.push(setTimeout(fn, ms));
  }

  // Fill the card for this branch and play the reveal
  show(branch) {
    const data = CARD_DATA[branch] || CARD_DATA.DGD;
    const { card, tilt, screen, hint } = this.el;
    this.timers.forEach(clearTimeout);
    this.timers = [];

    screen.style.setProperty('--card', data.color);
    this.el.colorEn.textContent = data.colorEn;
    this.el.colorTh.textContent = data.colorTh;
    this.el.char.src = data.img;
    this.el.char.alt = data.title;
    this.el.code.textContent = branch;
    this.branch = branch;
    this.data = data;
    // each character has its own way of moving (see card.css [data-branch])
    card.dataset.branch = branch;
    if (this.app.setPhrases) {
      this.app.setPhrases(this.el.name, data.title);
      this.app.setPhrases(this.el.meaning, data.meaning);
    } else {
      this.el.name.textContent = data.title;
      this.el.meaning.textContent = data.meaning;
    }
    this.buildDecorations();
    this.buildSparkles();
    this.buildRisingLights();

    // start face-down, drop in, then flip to the character
    this.revealing = true;
    this.flipped = true;
    card.classList.add('no-anim', 'is-flipped');
    void card.offsetWidth;
    card.classList.remove('no-anim');
    tilt.classList.remove('is-entering', 'is-revealed');
    this.el.stage.classList.remove('is-revealed');
    void tilt.offsetWidth;
    tilt.classList.add('is-entering');
    this.setTilt(0.5, 0.5);
    if (hint) hint.textContent = 'กำลังเปิดการ์ด...';

    this.app.showScreen('screenCard');
    sounds.playTicketPrint();

    // light ribbons fly into the logo on the back (like the first screen),
    // then the card flips to the character
    this.later(() => this.playLogoRibbons(), 450);
    this.later(() => {
      this.flip(true);
      this.burst();
      sounds.playWindConvergence();
      tilt.classList.add('is-revealed');
      this.el.stage.classList.add('is-revealed');
    }, 2500);
    this.later(() => {
      this.revealing = false;
      if (hint) hint.textContent = 'แตะการ์ดเพื่อพลิกดูด้านหลัง ✦ ลองเลื่อนนิ้ว/เมาส์บนการ์ดดูสิ';
    }, 3400);
  }

  flip(silent) {
    this.flipped = !this.flipped;
    this.el.card.classList.toggle('is-flipped', this.flipped);
    // turning to the back: replay the light ribbons into the logo
    if (this.flipped && !this.revealing) this.later(() => this.playLogoRibbons(), 350);
    if (!silent) sounds.playSelect();
    try {
      const active = !navigator.userActivation || navigator.userActivation.hasBeenActive;
      if (navigator.vibrate && active) navigator.vibrate(20);
    } catch (e) { }
  }

  // same-hue shapes in the background of the card (like the reference cards)
  buildDecorations() {
    const deco = this.el.deco;
    deco.innerHTML = '';
    const shapes = ['✦', '★', '✧', '•', '✺', '❋', '◦', '✶'];
    const spots = this.decoSpots = [
      [8, 12], [86, 10], [14, 34], [90, 30], [6, 58], [92, 56],
      [20, 74], [80, 76], [50, 8], [30, 20], [70, 22], [12, 86], [88, 88]
    ];
    spots.forEach(([x, y], i) => {
      const s = document.createElement('span');
      s.className = 'tc-deco-item';
      s.textContent = shapes[i % shapes.length];
      s.style.left = `${x}%`;
      s.style.top = `${y}%`;
      s.style.fontSize = `${(i % 3 === 0 ? 7 : i % 3 === 1 ? 4.5 : 3) + Math.random() * 2}cqw`;
      s.style.animationDelay = `${(-Math.random() * 6).toFixed(2)}s`;
      s.style.animationDuration = `${(4 + Math.random() * 4).toFixed(2)}s`;
      deco.appendChild(s);
    });
  }

  // little lights floating up around the character
  buildRisingLights() {
    const box = document.getElementById('tcRise');
    if (!box) return;
    box.innerHTML = '';
    for (let i = 0; i < 12; i++) {
      const s = document.createElement('span');
      s.className = 'tc-rise-dot';
      s.style.left = `${6 + Math.random() * 88}%`;
      s.style.setProperty('--size', `${1 + Math.random() * 1.8}cqw`);
      s.style.setProperty('--drift', `${(Math.random() - 0.5) * 10}cqw`);
      s.style.animationDelay = `${(-Math.random() * 4).toFixed(2)}s`;
      s.style.animationDuration = `${(2.8 + Math.random() * 2.4).toFixed(2)}s`;
      box.appendChild(s);
    }
  }

  // twinkling sparkles that pop in and out over the character
  buildSparkles() {
    const box = this.el.sparkles;
    box.innerHTML = '';
    for (let i = 0; i < 14; i++) {
      const s = document.createElement('span');
      s.className = 'tc-twinkle';
      s.textContent = i % 3 === 0 ? '✦' : '✧';
      s.style.left = `${8 + Math.random() * 84}%`;
      s.style.top = `${10 + Math.random() * 64}%`;
      s.style.fontSize = `${3 + Math.random() * 4}cqw`;
      s.style.animationDelay = `${(Math.random() * 3).toFixed(2)}s`;
      s.style.animationDuration = `${(1.6 + Math.random() * 1.8).toFixed(2)}s`;
      box.appendChild(s);
    }
  }

  // burst of stars & confetti out of the card when it is revealed
  burst() {
    const box = this.el.burst;
    box.innerHTML = '';
    const colors = ['#ffd54f', '#ff7ebb', '#38bdf8', '#a855f7', '#34d399', '#ffffff', 'var(--card)'];
    for (let i = 0; i < 46; i++) {
      const s = document.createElement('span');
      const star = i % 3 !== 0;
      s.className = star ? 'tc-burst-star' : 'tc-burst-dot';
      if (star) s.textContent = ['✦', '★', '✧'][i % 3];
      const a = (Math.PI * 2 * i) / 46 + (Math.random() - 0.5) * 0.4;
      const d = 120 + Math.random() * 170;
      s.style.setProperty('--dx', `${Math.cos(a) * d}px`);
      s.style.setProperty('--dy', `${Math.sin(a) * d}px`);
      s.style.setProperty('--rot', `${Math.round(Math.random() * 360)}deg`);
      s.style.color = colors[i % colors.length];
      s.style.background = star ? 'none' : colors[i % colors.length];
      s.style.animationDelay = `${(Math.random() * 0.15).toFixed(2)}s`;
      box.appendChild(s);
    }
    setTimeout(() => { box.innerHTML = ''; }, 2000);
  }

  // ------------------------------------------------------------
  // SAVE: draw the front of the card on a 1000 x 1400 canvas and download it
  // ------------------------------------------------------------
  async saveImage() {
    const data = this.data || CARD_DATA.DGD;
    const branch = this.branch || 'DGD';
    const btn = document.getElementById('btnSaveCard');
    sounds.playClick();
    if (btn) { btn.disabled = true; btn.textContent = '⏳ กำลังบันทึก...'; }

    try {
      if (document.fonts && document.fonts.ready) await document.fonts.ready;
      const img = await new Promise((ok, no) => {
        const i = new Image();
        i.onload = () => ok(i);
        i.onerror = no;
        i.src = data.img;
      });

      const W = 1000, H = 1400, R = 60;
      const c = document.createElement('canvas');
      c.width = W;
      c.height = H;
      const ctx = c.getContext('2d');

      // color helpers (mix the branch color with white / black)
      const hex = data.color.replace('#', '');
      const rgb = [0, 2, 4].map(i => parseInt(hex.slice(i, i + 2), 16));
      const mix = (to, t) => `rgb(${rgb.map((v, i) => Math.round(v + (to[i] - v) * t)).join(',')})`;
      const light = (t) => mix([255, 255, 255], t);
      const dark = (t) => mix([0, 0, 0], t);

      const round = (x, y, w, h, r) => {
        ctx.beginPath();
        ctx.moveTo(x + r, y);
        ctx.arcTo(x + w, y, x + w, y + h, r);
        ctx.arcTo(x + w, y + h, x, y + h, r);
        ctx.arcTo(x, y + h, x, y, r);
        ctx.arcTo(x, y, x + w, y, r);
        ctx.closePath();
      };

      // card shape + background
      round(0, 0, W, H, R);
      ctx.save();
      ctx.clip();
      const bg = ctx.createRadialGradient(W / 2, H * 0.42, 0, W / 2, H * 0.42, H * 0.75);
      bg.addColorStop(0, light(0.55));
      bg.addColorStop(0.52, data.color);
      bg.addColorStop(1, dark(0.28));
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      // same-hue decorations
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = light(0.45);
      ctx.globalAlpha = 0.55;
      const shapes = ['✦', '★', '✧', '•', '✺', '❋', '◦', '✶'];
      (this.decoSpots || []).forEach(([x, y], i) => {
        ctx.font = `${i % 3 === 0 ? 70 : i % 3 === 1 ? 46 : 32}px sans-serif`;
        ctx.fillText(shapes[i % shapes.length], (x / 100) * W, (y / 100) * H);
      });
      ctx.globalAlpha = 1;

      // inner white frame
      round(35, 35, W - 70, H - 70, 40);
      ctx.lineWidth = 6;
      ctx.strokeStyle = 'rgba(255,255,255,0.55)';
      ctx.stroke();

      // color name on top (spaced letters)
      ctx.fillStyle = '#ffffff';
      ctx.font = '700 46px Fredoka, Prompt, sans-serif';
      const letters = data.colorEn.split('');
      const gap = 22;
      const widths = letters.map(l => ctx.measureText(l).width);
      let lx = W / 2 - (widths.reduce((a, b) => a + b, 0) + gap * (letters.length - 1)) / 2;
      ctx.textAlign = 'left';
      letters.forEach((l, i) => { ctx.fillText(l, lx, 112); lx += widths[i] + gap; });
      ctx.textAlign = 'center';
      ctx.font = '32px Prompt, sans-serif';
      ctx.fillText(data.colorTh, W / 2, 162);

      // glow + character
      const glow = ctx.createRadialGradient(W / 2, H * 0.43, 0, W / 2, H * 0.43, 360);
      glow.addColorStop(0, 'rgba(255,255,255,0.65)');
      glow.addColorStop(0.45, 'rgba(255,255,255,0.18)');
      glow.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, W, H);
      const box = { x: 90, y: 230, w: W - 180, h: 700 };
      const s = Math.min(box.w / img.naturalWidth, box.h / img.naturalHeight);
      const iw = img.naturalWidth * s, ih = img.naturalHeight * s;
      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,0.28)';
      ctx.shadowBlur = 30;
      ctx.shadowOffsetY = 20;
      ctx.drawImage(img, box.x + (box.w - iw) / 2, box.y + (box.h - ih) / 2, iw, ih);
      ctx.restore();

      // wrap Thai text only at spaces
      const wrap = (text, maxW) => {
        const words = String(text).trim().split(/\s+/);
        const lines = [];
        let line = '';
        words.forEach((w) => {
          const t = line ? `${line} ${w}` : w;
          if (ctx.measureText(t).width > maxW && line) { lines.push(line); line = w; } else line = t;
        });
        if (line) lines.push(line);
        return lines;
      };

      // bottom text, laid out from the bottom up
      ctx.font = '34px Prompt, sans-serif';
      const meaningLines = wrap(data.meaning, 840);
      ctx.font = '700 66px Mali, Prompt, sans-serif';
      const nameLines = wrap(data.title, 840);
      let y = H - 90 - (meaningLines.length - 1) * 50;
      ctx.fillStyle = 'rgba(255,255,255,0.95)';
      ctx.font = '34px Prompt, sans-serif';
      meaningLines.forEach((l, i) => ctx.fillText(l, W / 2, y + i * 50));
      y -= 72 + (nameLines.length - 1) * 92;
      ctx.fillStyle = '#ffffff';
      ctx.font = '700 66px Mali, Prompt, sans-serif';
      ctx.shadowColor = 'rgba(0,0,0,0.3)';
      ctx.shadowBlur = 16;
      nameLines.forEach((l, i) => ctx.fillText(l, W / 2, y + i * 92));
      ctx.shadowBlur = 0;

      // code pill
      const py = y - 82;
      ctx.font = '700 34px Fredoka, Prompt, sans-serif';
      const pw = ctx.measureText(branch).width + 70;
      round(W / 2 - pw / 2, py - 28, pw, 56, 28);
      ctx.fillStyle = 'rgba(255,255,255,0.22)';
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = 'rgba(255,255,255,0.6)';
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.fillText(branch, W / 2, py + 2);

      // sparkles
      ctx.font = '40px sans-serif';
      [[180, 300], [830, 360], [210, 760], [800, 820], [500, 250]].forEach(([x, yy], i) => {
        ctx.globalAlpha = 0.85;
        ctx.fillText(i % 2 ? '✧' : '✦', x, yy);
      });
      ctx.globalAlpha = 1;
      ctx.restore();

      // download
      const nick = this.app.displayName ? this.app.displayName() : 'traveler';
      const how = await saveCanvasImage(c, `DreamCity_Card_${branch}_${nick}.png`);
      if (how !== 'cancelled') sounds.playSelect();
      if (btn) btn.textContent = how === 'cancelled' ? '📸 บันทึกการ์ด' : '✅ บันทึกแล้ว';
    } catch (e) {
      if (btn) btn.textContent = saveFailedText();
    }
    setTimeout(() => {
      if (btn) { btn.disabled = false; btn.textContent = '📸 บันทึกการ์ด'; }
    }, 2200);
  }

  // ------------------------------------------------------------
  // CARD BACK: colored light ribbons fly in from the edges and merge into
  // the logo, which then pops in with a burst of stardust (same idea as
  // the wind ribbons on the first screen).
  // ------------------------------------------------------------
  playLogoRibbons() {
    const canvas = document.getElementById('tcBackFx');
    const logo = document.querySelector('#tcCard .tc-back-logo');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const W = this.el.card.offsetWidth;
    const H = this.el.card.offsetHeight;
    if (!W || !H) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // hide the logo until the ribbons arrive
    if (logo) {
      logo.classList.remove('is-arriving');
      logo.classList.add('is-waiting');
    }

    const cx = W / 2, cy = H / 2;
    const u = W / 100; // 1% of card width
    const rib = [
      { sx: -10 * u, sy: H * 0.18, c1: '#ff4d94', c2: '#ff9ecf', delay: 0, amp: 9 },
      { sx: W + 10 * u, sy: H * 0.22, c1: '#38bdf8', c2: '#818cf8', delay: 60, amp: 10 },
      { sx: -10 * u, sy: H * 0.78, c1: '#ffdf58', c2: '#ffd54f', delay: 110, amp: 11 },
      { sx: W + 10 * u, sy: H * 0.82, c1: '#a855f7', c2: '#c084fc', delay: 150, amp: 10 },
      { sx: W * 0.3, sy: -8 * u, c1: '#ff7ebb', c2: '#38bdf8', delay: 200, amp: 8 },
      { sx: W * 0.72, sy: H + 8 * u, c1: '#34d399', c2: '#38bdf8', delay: 230, amp: 8 },
      { sx: -10 * u, sy: H * 0.5, c1: '#34d399', c2: '#ffdf58', delay: 260, amp: 7 },
      { sx: W + 10 * u, sy: H * 0.5, c1: '#ffd54f', c2: '#ff7ebb', delay: 280, amp: 7 }
    ].map(r => ({ ...r, trail: [], done: false }));

    const dust = [];
    const DURATION = 1100; // ms for a ribbon to reach the logo
    const t0 = performance.now();
    let burstDone = false;
    const runId = (this.ribbonRun || 0) + 1;
    this.ribbonRun = runId;

    const frame = (now) => {
      if (this.ribbonRun !== runId) return; // a newer run took over
      const el = now - t0;
      ctx.clearRect(0, 0, W, H);
      ctx.globalCompositeOperation = 'lighter';

      // ribbons
      rib.forEach((r) => {
        if (el < r.delay) return;
        const p = Math.min(1, (el - r.delay) / DURATION);
        const e = 1 - Math.pow(1 - p, 3); // ease-out
        const hx = r.sx + (cx - r.sx) * e;
        const hy = r.sy + (cy - r.sy) * e;
        // swirl sideways while travelling, settling as it arrives
        const dx = cx - r.sx, dy = cy - r.sy;
        const len = Math.hypot(dx, dy) || 1;
        const wave = Math.sin(e * Math.PI * 3) * r.amp * u * (1 - e);
        const x = hx + (-dy / len) * wave;
        const y = hy + (dx / len) * wave;
        if (p < 1) {
          r.trail.push({ x, y });
          if (r.trail.length > 22) r.trail.shift();
          if (Math.random() < 0.5) {
            dust.push({ x, y, vx: (Math.random() - 0.5) * 0.6 * u, vy: (Math.random() - 0.5) * 0.6 * u, life: 1, r: (0.4 + Math.random() * 0.8) * u, c: Math.random() < 0.5 ? r.c1 : r.c2 });
          }
        } else if (r.trail.length) {
          r.trail.shift(); // tail catches up after arriving
        }
        if (r.trail.length > 2) {
          const g = ctx.createLinearGradient(r.trail[0].x, r.trail[0].y, x, y);
          g.addColorStop(0, 'rgba(255,255,255,0)');
          g.addColorStop(0.4, r.c2);
          g.addColorStop(1, r.c1);
          ctx.strokeStyle = g;
          ctx.lineWidth = Math.max(1.5, 2.2 * u * (1 - p * 0.5));
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
          ctx.shadowColor = r.c1;
          ctx.shadowBlur = 3 * u;
          ctx.beginPath();
          ctx.moveTo(r.trail[0].x, r.trail[0].y);
          for (let i = 1; i < r.trail.length - 1; i++) {
            const mx = (r.trail[i].x + r.trail[i + 1].x) / 2;
            const my = (r.trail[i].y + r.trail[i + 1].y) / 2;
            ctx.quadraticCurveTo(r.trail[i].x, r.trail[i].y, mx, my);
          }
          ctx.stroke();
          ctx.shadowBlur = 0;
        }
      });

      // ribbons meet: logo pops in + burst of stardust
      if (!burstDone && el > DURATION + 120) {
        burstDone = true;
        if (logo) {
          logo.classList.remove('is-waiting');
          logo.classList.add('is-arriving');
        }
        const colors = ['#ffd54f', '#ff7ebb', '#38bdf8', '#a855f7', '#ffffff', '#34d399'];
        for (let i = 0; i < 46; i++) {
          const a = (Math.PI * 2 * i) / 46;
          const sp = (0.8 + Math.random() * 1.6) * u;
          dust.push({ x: cx, y: cy, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 1.2, r: (0.5 + Math.random()) * u, c: colors[i % colors.length] });
        }
      }

      // stardust
      for (let i = dust.length - 1; i >= 0; i--) {
        const d = dust[i];
        d.x += d.vx; d.y += d.vy; d.vx *= 0.97; d.vy *= 0.97; d.life -= 0.022;
        if (d.life <= 0) { dust.splice(i, 1); continue; }
        ctx.globalAlpha = Math.min(1, d.life);
        ctx.fillStyle = d.c;
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';

      const ribbonsLeft = rib.some(r => r.trail.length > 0 || el < r.delay + DURATION);
      if (ribbonsLeft || dust.length) requestAnimationFrame(frame);
      else ctx.clearRect(0, 0, W, H);
    };
    requestAnimationFrame(frame);
  }
}
