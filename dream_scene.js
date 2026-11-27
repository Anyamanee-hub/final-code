// ============================================================
// DREAM CITY ILLUSTRATED BACKGROUND
// - bg/city_color.jpg is the full-color painting (1920 x 1080)
// - The whole city starts gray (CSS filter on the base image, driven by
//   the chapter color stage), and every answered question brings back the
//   color + window lights of ONE house.
// - Gentle camera breathing / parallax, flickering lights, pulsing moon.
// All coordinates below are pixels on the 1920 x 1080 painting.
// ============================================================

const SCENE_W = 1920;
const SCENE_H = 1080;
const SCENE_IMG = 'bg/city_color.jpg';

// 12 houses = 12 questions. Order = the order they light up.
// glow: soft ellipse that reveals the color of the house
// windows: [x, y, w, h] window panes that light up with the house
const SCENE_HOUSES = [
  { name: 'pink-shop',     glow: { cx: 560,  cy: 690, rx: 165, ry: 270 }, windows: [[550, 590, 60, 56], [532, 806, 62, 64], [614, 778, 28, 40]] },
  { name: 'dome-shop',     glow: { cx: 1455, cy: 740, rx: 175, ry: 230 }, windows: [[1450, 626, 52, 42], [1434, 772, 140, 44], [1398, 860, 34, 70]] },
  { name: 'witch-tower',   glow: { cx: 690,  cy: 520, rx: 160, ry: 330 }, windows: [[682, 530, 44, 88], [762, 528, 38, 84]] },
  { name: 'pink-tower',    glow: { cx: 1255, cy: 430, rx: 140, ry: 215 }, windows: [[1208, 404, 48, 60], [1300, 384, 40, 30]] },
  { name: 'left-tower',    glow: { cx: 290,  cy: 360, rx: 135, ry: 160 }, windows: [[250, 384, 52, 68], [332, 386, 48, 64]] },
  { name: 'right-house',   glow: { cx: 1790, cy: 660, rx: 175, ry: 280 }, windows: [[1802, 608, 84, 100]] },
  { name: 'blue-house',    glow: { cx: 115,  cy: 500, rx: 160, ry: 190 }, windows: [[120, 516, 80, 92]] },
  { name: 'purple-shop',   glow: { cx: 1205, cy: 790, rx: 120, ry: 175 }, windows: [[1186, 830, 38, 104], [1304, 766, 26, 26]] },
  { name: 'yellow-house',  glow: { cx: 845,  cy: 590, rx: 85,  ry: 210 }, windows: [[868, 688, 34, 30]] },
  { name: 'beige-tower',   glow: { cx: 1100, cy: 560, rx: 95,  ry: 210 }, windows: [[1124, 466, 56, 26]] },
  { name: 'lower-left',    glow: { cx: 140,  cy: 810, rx: 165, ry: 150 }, windows: [[180, 778, 60, 58]] },
  { name: 'far-houses',    glow: { cx: 995,  cy: 620, rx: 80,  ry: 90  }, windows: [[974, 602, 22, 18], [1002, 626, 14, 18]] }
];

// Street lamps (always on, softly pulsing)
const SCENE_LAMPS = [
  { x: 392, y: 652, r: 95 },
  { x: 748, y: 744, r: 62 },
  { x: 868, y: 686, r: 58 },
  { x: 1640, y: 752, r: 78 }
];

// Painted glowing stars that twinkle
const SCENE_SPARKS = [
  { x: 206, y: 80, r: 55 },
  { x: 1620, y: 158, r: 55 },
  { x: 470, y: 268, r: 45 }
];

class DreamScene {
  constructor() {
    this.root = document.getElementById('skyBackground');
    this.stage = document.getElementById('sceneStage');
    this.litCount = 0;
    this.houseEls = [];
    this.pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    this.reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!this.root || !this.stage) return;

    this.build();

    window.addEventListener('pointermove', (e) => {
      this.pointer.tx = (e.clientX / window.innerWidth) * 2 - 1;
      this.pointer.ty = (e.clientY / window.innerHeight) * 2 - 1;
    }, { passive: true });
    window.addEventListener('deviceorientation', (e) => {
      // lite mode: phone sensors jitter all the time, which would keep the
      // whole background (and every blurred panel over it) redrawing
      if (window.PERF && window.PERF.lite) return;
      if (e.gamma == null || e.beta == null) return;
      this.pointer.tx = Math.max(-1, Math.min(1, e.gamma / 25));
      this.pointer.ty = Math.max(-1, Math.min(1, (e.beta - 45) / 25));
    });

    this.scheduleRoomSwitch();
  }

  // ---------- DOM construction ----------
  build() {
    const NS = 'http://www.w3.org/2000/svg';
    const vb = `0 0 ${SCENE_W} ${SCENE_H}`;

    // 1) Gray base painting (filter follows the chapter color stage)
    const base = document.createElement('img');
    base.className = 'scene-base-img';
    base.src = SCENE_IMG;
    base.alt = '';
    this.stage.appendChild(base);

    // 1b) Mascot spotlight: the guide's light brings back the city's color
    //     in a soft circle around it (first screen only, see setSpotlight)
    const spot = document.createElement('img');
    spot.className = 'scene-spot-color';
    spot.src = SCENE_IMG;
    spot.alt = '';
    this.stage.appendChild(spot);
    this.spotEl = spot;

    // 2) Full-color painting, revealed house by house through a soft mask
    const color = document.createElementNS(NS, 'svg');
    color.setAttribute('viewBox', vb);
    color.setAttribute('preserveAspectRatio', 'xMidYMid slice');
    color.setAttribute('class', 'scene-svg scene-color');
    let maskShapes = '';
    SCENE_HOUSES.forEach((h, i) => {
      const g = h.glow;
      maskShapes += `<ellipse class="house-mask" data-i="${i}" cx="${g.cx}" cy="${g.cy}" rx="${g.rx}" ry="${g.ry}" fill="url(#houseFeather)"/>`;
    });
    color.innerHTML = `
      <defs>
        <radialGradient id="houseFeather">
          <stop offset="0%" stop-color="#fff" stop-opacity="1"/>
          <stop offset="62%" stop-color="#fff" stop-opacity="1"/>
          <stop offset="100%" stop-color="#fff" stop-opacity="0"/>
        </radialGradient>
        <mask id="houseColorMask" maskUnits="userSpaceOnUse" x="0" y="0" width="${SCENE_W}" height="${SCENE_H}">
          <rect width="${SCENE_W}" height="${SCENE_H}" fill="#000"/>
          ${maskShapes}
        </mask>
      </defs>
      <image href="${SCENE_IMG}" x="0" y="0" width="${SCENE_W}" height="${SCENE_H}" mask="url(#houseColorMask)"/>`;
    this.stage.appendChild(color);

    // 3) Lights (screen-blended on top)
    const lights = document.createElementNS(NS, 'svg');
    lights.setAttribute('viewBox', vb);
    lights.setAttribute('preserveAspectRatio', 'xMidYMid slice');
    lights.setAttribute('class', 'scene-svg scene-lights');
    let html = `
      <defs>
        <radialGradient id="glowWin">
          <stop offset="0%" stop-color="#fff6c8" stop-opacity="1"/>
          <stop offset="35%" stop-color="#ffd86b" stop-opacity="0.75"/>
          <stop offset="100%" stop-color="#ff9f3a" stop-opacity="0"/>
        </radialGradient>
        <radialGradient id="glowLamp">
          <stop offset="0%" stop-color="#fffbe0" stop-opacity="0.9"/>
          <stop offset="30%" stop-color="#ffe27a" stop-opacity="0.5"/>
          <stop offset="100%" stop-color="#ffb347" stop-opacity="0"/>
        </radialGradient>
        <radialGradient id="glowBurst">
          <stop offset="0%" stop-color="#fffbe8" stop-opacity="0.9"/>
          <stop offset="45%" stop-color="#ffd1f0" stop-opacity="0.45"/>
          <stop offset="100%" stop-color="#a5b4fc" stop-opacity="0"/>
        </radialGradient>
        <radialGradient id="glowMoon">
          <stop offset="0%" stop-color="#fff7c2" stop-opacity="0.55"/>
          <stop offset="45%" stop-color="#ffe680" stop-opacity="0.2"/>
          <stop offset="100%" stop-color="#ffd84a" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <g class="lamp-group"><circle class="scene-moon-pulse" cx="1130" cy="215" r="300" fill="url(#glowMoon)"/></g>`;

    SCENE_SPARKS.forEach((s) => {
      html += `<circle class="scene-light light-spark" style="${this.rhythm(2.5, 3)}" cx="${s.x}" cy="${s.y}" r="${s.r}" fill="url(#glowLamp)"/>`;
    });
    html += '<g class="lamp-group">';
    SCENE_LAMPS.forEach((l) => {
      html += `<circle class="scene-light light-lamp" style="${this.rhythm(5, 5)}" cx="${l.x}" cy="${l.y}" r="${l.r}" fill="url(#glowLamp)"/>`;
    });
    html += '</g>';
    SCENE_HOUSES.forEach((h, i) => {
      const g = h.glow;
      html += `<g class="house-lights" data-i="${i}">`;
      html += `<ellipse class="house-burst" cx="${g.cx}" cy="${g.cy}" rx="${g.rx * 1.3}" ry="${g.ry * 1.1}" fill="url(#glowBurst)"/>`;
      h.windows.forEach(([x, y, w, hh]) => {
        html += `<g class="scene-light light-lit" style="${this.rhythm(3.2, 5)}">
            <ellipse cx="${x}" cy="${y}" rx="${w * 1.3}" ry="${hh * 1.1}" fill="url(#glowWin)" opacity="0.6"/>
            <ellipse cx="${x}" cy="${y}" rx="${w * 0.45}" ry="${hh * 0.45}" fill="url(#glowWin)"/>
          </g>`;
      });
      html += '</g>';
    });
    lights.innerHTML = html;
    this.stage.appendChild(lights);

    this.maskEls = [...color.querySelectorAll('.house-mask')];
    this.lightGroups = [...lights.querySelectorAll('.house-lights')];

    // Fade in once the painting is decoded
    const reveal = () => this.root.classList.add('scene-ready');
    (base.decode ? base.decode().catch(() => {}) : Promise.resolve()).then(reveal);
    setTimeout(reveal, 4000);
  }

  // Random duration / delay so lights never blink in sync
  rhythm(min, spread) {
    return `animation-duration:${(min + Math.random() * spread).toFixed(2)}s;animation-delay:${(-Math.random() * 8).toFixed(2)}s`;
  }

  // ---------- Houses ----------
  // Called after each answered question
  lightNextHouse() {
    if (this.litCount >= SCENE_HOUSES.length) return;
    this.lightHouse(this.litCount);
    this.litCount++;
  }

  lightHouse(i) {
    const m = this.maskEls && this.maskEls[i];
    const g = this.lightGroups && this.lightGroups[i];
    if (m) m.classList.add('is-lit');
    if (g) {
      g.classList.add('is-lit');
      g.classList.add('is-bursting');
      setTimeout(() => g.classList.remove('is-bursting'), 1600);
    }
  }

  // Light every remaining house (e.g. when the whole city gets its color back)
  // Centre (screen px) and radius of the colored circle around the mascot
  // (screen px). Converted to stage coordinates in update() from the known
  // camera transform, so nothing has to be measured from the page each frame.
  setSpotlight(x, y, r) {
    if (!this.spotEl) return;
    this.spot = { x, y, r };
  }

  applySpotlight(tx, ty, scale) {
    const sp = this.spot;
    if (!sp) return;
    // stage fills the screen; transform-origin is 50% 55%
    const ox = window.innerWidth * 0.5;
    const oy = window.innerHeight * 0.55;
    const lx = (sp.x - ox - tx) / scale + ox;
    const ly = (sp.y - oy - ty) / scale + oy;
    const lr = sp.r / scale;
    const key = `${lx.toFixed(1)}|${ly.toFixed(1)}|${lr.toFixed(1)}`;
    if (key === this.spotKey) return;
    this.spotKey = key;
    const st = this.spotEl.style;
    st.setProperty('--spot-x', `${lx.toFixed(1)}px`);
    st.setProperty('--spot-y', `${ly.toFixed(1)}px`);
    st.setProperty('--spot-r', `${lr.toFixed(1)}px`);
  }

  lightAllHouses() {
    while (this.litCount < SCENE_HOUSES.length) this.lightNextHouse();
  }

  resetHouses() {
    this.litCount = 0;
    (this.maskEls || []).forEach(m => m.classList.remove('is-lit'));
    (this.lightGroups || []).forEach(g => g.classList.remove('is-lit', 'is-bursting'));
  }

  // "Someone switched the light" moments in houses that are already lit
  scheduleRoomSwitch() {
    const tick = () => {
      const lit = [...this.stage.querySelectorAll('.house-lights.is-lit .light-lit')];
      if (lit.length) {
        const pick = lit[Math.floor(Math.random() * lit.length)];
        pick.classList.add('is-off');
        setTimeout(() => pick.classList.remove('is-off'), 600 + Math.random() * 1600);
      }
      setTimeout(tick, 1800 + Math.random() * 2600);
    };
    setTimeout(tick, 2000);
  }

  // ---------- Per-frame camera motion ----------
  update(time) {
    if (!this.stage) return;
    const p = this.pointer;
    p.x += (p.tx - p.x) * 0.05;
    p.y += (p.ty - p.y) * 0.05;
    // lite mode: no idle "breathing" - the camera only moves with the pointer,
    // so the background is still most of the time (much cheaper to draw)
    const still = this.reduceMotion || (window.PERF && window.PERF.lite);
    const idleX = still ? 0 : Math.sin(time * 0.00021) * 0.35;
    const idleY = still ? 0 : Math.cos(time * 0.00017) * 0.2;
    const breathe = 1.05 + (still ? 0 : Math.sin(time * 0.00025) * 0.015);
    const tx = -(p.x + idleX) * 12;
    const ty = -(p.y + idleY) * 7;
    // skip the style write when the change is too small to see
    const key = `${tx.toFixed(1)}|${ty.toFixed(1)}|${breathe.toFixed(4)}`;
    if (key !== this.camKey) {
      this.camKey = key;
      this.stage.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) scale(${breathe.toFixed(4)})`;
    }
    this.applySpotlight(tx, ty, breathe);
  }
}

window.dreamScene = null;
window.addEventListener('DOMContentLoaded', () => {
  window.dreamScene = new DreamScene();
});
