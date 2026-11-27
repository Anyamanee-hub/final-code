// ============================================================
// PERFORMANCE MODE (loaded first, in <head>)
// Picks "lite" effects on phones / slower machines so the game stays smooth:
//   - html.perf-lite  -> CSS turns off the always-running background flicker
//   - window.PERF     -> scripts read PERF.lite / PERF.dpr every frame
// Also watches the frame rate for a few seconds after loading and switches
// to lite by itself if the device can't keep up.
// Force a mode for testing:  index.html?fx=full   or   index.html?fx=lite
// ============================================================
(function () {
  const mm = (q) => !!(window.matchMedia && window.matchMedia(q).matches);
  const coarse = mm('(pointer: coarse)');
  const reduce = mm('(prefers-reduced-motion: reduce)');
  const cores = navigator.hardwareConcurrency || 4;
  const mem = navigator.deviceMemory || 4;
  const saveData = !!(navigator.connection && navigator.connection.saveData);

  let force = null;
  try { force = new URLSearchParams(location.search).get('fx'); } catch (e) { }

  const auto = reduce || saveData || coarse || cores <= 4 || mem <= 4;
  const PERF = {
    lite: force === 'lite' ? true : force === 'full' ? false : auto,
    coarse,
    reduce,
    forced: !!force,
    // canvas resolution cap (full-screen canvases get expensive fast at 3x)
    get dpr() { return Math.min(this.lite ? 1.5 : 2, window.devicePixelRatio || 1); }
  };
  window.PERF = PERF;

  const root = document.documentElement;
  const apply = () => root.classList.toggle('perf-lite', PERF.lite);
  apply();
  if (coarse) root.classList.add('is-touch');

  PERF.setLite = (on) => {
    if (PERF.lite === on) return;
    PERF.lite = on;
    apply();
    window.dispatchEvent(new CustomEvent('perfmodechange', { detail: { lite: on } }));
  };

  // Frame-rate watchdog: after the page settles, sample ~3 s of frames.
  // A slow average (< ~45 fps) switches to lite once, for the rest of the visit.
  if (!PERF.lite && !PERF.forced) {
    window.addEventListener('load', () => {
      setTimeout(() => {
        let frames = 0, start = 0, slow = 0, last = 0;
        const tick = (t) => {
          if (document.hidden) { start = 0; frames = 0; slow = 0; last = 0; requestAnimationFrame(tick); return; }
          if (!start) { start = last = t; requestAnimationFrame(tick); return; }
          if (t - last > 34) slow++; // dropped at least one frame
          last = t;
          frames++;
          if (t - start < 3000) { requestAnimationFrame(tick); return; }
          const avg = (t - start) / frames;
          if (avg > 22 || slow > frames * 0.25) PERF.setLite(true);
        };
        requestAnimationFrame(tick);
      }, 1500);
    });
  }
})();
