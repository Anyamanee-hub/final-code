// ============================================================
// AUDIO EFFECTS SYNTHESIZER (Web Audio API - Zero External Files)
// ============================================================

class SoundManager {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.bgmPlaying = false;
    this.bgmTimer = null;
  }

  init() {
    if (!this.ctx) {
      // iPhone: play even when the ring/silent switch is on (Safari 16.4+)
      try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) { }
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioContext();
      // phones: pause everything while the app is in the background
      document.addEventListener('visibilitychange', () => {
        if (!this.ctx) return;
        if (document.hidden) this.ctx.suspend();
        else if (!this.muted || this.bgmPlaying) this.ctx.resume();
      });
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    const icon = document.getElementById('soundIcon');
    if (icon) {
      icon.textContent = this.muted ? '🔇' : '🔊';
    }
    // the sound button also turns the background music off / on
    if (this.muted) this.fadeMusic(0, 0.6);
    else if (this.bgmStarted) {
      this.init();
      this.fadeMusic(this.bgmVolume, 1.2);
    }
    return this.muted;
  }

  // ============================================================
  // BACKGROUND MUSIC (composed in code - no music file needed)
  // A gentle dreamy music-box lullaby: soft pad + music-box arpeggio +
  // warm bass + little twinkles, with a big soft reverb. Loops forever.
  // ============================================================
  startMusic() {
    if (this.bgmStarted) return;
    this.init();
    if (!this.ctx) return;
    this.bgmStarted = true;
    this.bgmVolume = 0.55;
    const ctx = this.ctx;

    // music bus -> (dry + reverb) -> speakers
    this.musicGain = ctx.createGain();
    this.musicGain.gain.value = 0;
    const dry = ctx.createGain();
    dry.gain.value = 0.75;
    const wet = ctx.createGain();
    wet.gain.value = 0.5;
    const reverb = ctx.createConvolver();
    reverb.buffer = this.makeReverb(3.2);
    this.musicIn = ctx.createGain();
    this.musicIn.connect(dry);
    this.musicIn.connect(reverb);
    reverb.connect(wet);
    dry.connect(this.musicGain);
    wet.connect(this.musicGain);
    this.musicGain.connect(ctx.destination);

    // C major, dreamy progression: Cmaj7 - Am7 - Fmaj7 - G6 (2 bars each)
    const N = (n) => 440 * Math.pow(2, (n - 69) / 12); // MIDI note -> Hz
    this.bgmChords = [
      { bass: 48, pad: [60, 64, 67, 71], arp: [72, 76, 79, 83, 79, 76] },   // Cmaj7
      { bass: 45, pad: [57, 60, 64, 67], arp: [69, 72, 76, 79, 76, 72] },   // Am7
      { bass: 41, pad: [57, 60, 64, 65], arp: [69, 72, 77, 81, 77, 72] },   // Fmaj7
      { bass: 43, pad: [55, 59, 62, 64], arp: [67, 71, 74, 76, 79, 74] }    // G6
    ];
    this.bgmMelody = [ // music-box melody, one note per beat (null = rest)
      [79, null, 76, null, 74, 76, 72, null],
      [76, null, 72, null, 69, 72, 76, null],
      [77, null, 76, 72, 69, null, 72, null],
      [74, 76, 79, null, 81, 79, 74, null]
    ];
    this.bgmN = N;
    this.bgmBeat = 0;
    this.bgmTempo = 76; // beats per minute
    this.bgmNext = ctx.currentTime + 0.1;

    // schedule notes slightly ahead of time (smooth even on phones)
    clearInterval(this.bgmTimer);
    this.bgmTimer = setInterval(() => this.scheduleMusic(), 50);
    this.bgmPlaying = true;
    if (!this.muted) this.fadeMusic(this.bgmVolume, 2.5);
  }

  fadeMusic(target, seconds) {
    if (!this.musicGain || !this.ctx) return;
    const g = this.musicGain.gain;
    const t = this.ctx.currentTime;
    g.cancelScheduledValues(t);
    g.setValueAtTime(g.value, t);
    g.linearRampToValueAtTime(target, t + seconds);
  }

  // soft hall reverb made from fading noise
  makeReverb(seconds) {
    const ctx = this.ctx;
    const len = Math.floor(ctx.sampleRate * seconds);
    const buf = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = buf.getChannelData(ch);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6);
    }
    return buf;
  }

  scheduleMusic() {
    if (!this.ctx || !this.bgmPlaying) return;
    const beatLen = 60 / this.bgmTempo;
    while (this.bgmNext < this.ctx.currentTime + 0.3) {
      this.playBeat(this.bgmBeat, this.bgmNext, beatLen);
      this.bgmBeat++;
      this.bgmNext += beatLen;
    }
  }

  playBeat(beat, t, beatLen) {
    const N = this.bgmN;
    const barOfLoop = Math.floor(beat / 8) % 4;   // each chord lasts 2 bars (8 beats)
    const inChord = beat % 8;
    const chord = this.bgmChords[barOfLoop];

    // pad + bass at the start of each chord
    if (inChord === 0) {
      chord.pad.forEach((n) => this.musicNote(N(n), t, beatLen * 8.2, 'sine', 0.028, 1.2, 1.6));
      chord.pad.forEach((n) => this.musicNote(N(n) * 1.003, t, beatLen * 8.2, 'triangle', 0.012, 1.4, 1.6));
      this.musicNote(N(chord.bass), t, beatLen * 7.5, 'sine', 0.06, 0.08, 1.2);
    }

    // music-box arpeggio: two soft notes per beat
    const a1 = chord.arp[(inChord * 2) % chord.arp.length];
    const a2 = chord.arp[(inChord * 2 + 1) % chord.arp.length];
    this.musicBox(N(a1), t, 0.032);
    this.musicBox(N(a2), t + beatLen / 2, 0.024);

    // melody on top (rests every other loop so it doesn't get tiring)
    const loop = Math.floor(beat / 32);
    if (loop % 2 === 0) {
      const m = this.bgmMelody[barOfLoop][inChord];
      if (m) this.musicBox(N(m), t, 0.05, true);
    }

    // a little twinkle now and then
    if (inChord === 6 && Math.random() < 0.55) {
      const sparkle = [84, 88, 91, 93, 96][Math.floor(Math.random() * 5)];
      this.musicBox(N(sparkle), t + beatLen * 0.25, 0.018);
    }
  }

  // one smooth note (pad / bass)
  musicNote(freq, t, dur, type, vol, attack, release) {
    const ctx = this.ctx;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    const f = ctx.createBiquadFilter();
    o.type = type;
    o.frequency.value = freq;
    f.type = 'lowpass';
    f.frequency.value = 1400;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + attack);
    g.gain.setValueAtTime(vol, t + Math.max(attack, dur - release));
    g.gain.linearRampToValueAtTime(0, t + dur);
    o.connect(f);
    f.connect(g);
    g.connect(this.musicIn);
    o.start(t);
    o.stop(t + dur + 0.05);
  }

  // music-box / celesta tone: quick attack, long shimmering decay
  musicBox(freq, t, vol, lead) {
    const ctx = this.ctx;
    const g = ctx.createGain();
    const o1 = ctx.createOscillator();
    const o2 = ctx.createOscillator();
    o1.type = 'sine';
    o2.type = 'sine';
    o1.frequency.value = freq;
    o2.frequency.value = freq * 4.01; // bell overtone
    const g2 = ctx.createGain();
    g2.gain.value = lead ? 0.22 : 0.14;
    const decay = lead ? 1.8 : 1.2;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t + decay);
    o1.connect(g);
    o2.connect(g2);
    g2.connect(g);
    g.connect(this.musicIn);
    o1.start(t);
    o2.start(t);
    o1.stop(t + decay + 0.05);
    o2.stop(t + decay + 0.05);
  }

  // Gentle Click / Tap Pop
  playClick() {
    if (this.muted) return;
    this.init();
    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(520, this.ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(880, this.ctx.currentTime + 0.08);

      gain.gain.setValueAtTime(0.18, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.08);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start();
      osc.stop(this.ctx.currentTime + 0.08);
    } catch (e) {}
  }

  // Choice Selection Chime
  playSelect() {
    if (this.muted) return;
    this.init();
    try {
      const notes = [659.25, 880]; // E5 -> A5
      notes.forEach((freq, idx) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, this.ctx.currentTime + idx * 0.06);

        gain.gain.setValueAtTime(0.15, this.ctx.currentTime + idx * 0.06);
        gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + idx * 0.06 + 0.18);

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(this.ctx.currentTime + idx * 0.06);
        osc.stop(this.ctx.currentTime + idx * 0.06 + 0.18);
      });
    } catch (e) {}
  }

  // Celestial Wind Stream Swoosh & Sparkle (Logo convergence)
  playWindConvergence() {
    if (this.muted) return;
    this.init();
    try {
      const t = this.ctx.currentTime;
      
      // Filtered noise for wind breeze
      const bufferSize = this.ctx.sampleRate * 1.5;
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }

      const noise = this.ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(400, t);
      filter.frequency.exponentialRampToValueAtTime(1400, t + 1.2);
      filter.Q.value = 3.0;

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.01, t);
      gain.gain.linearRampToValueAtTime(0.25, t + 0.8);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 1.8);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);
      noise.start(t);
      noise.stop(t + 1.8);

      // Celestial Chimes at convergence point
      const chimeTuning = [523.25, 659.25, 783.99, 1046.50, 1318.51];
      chimeTuning.forEach((freq, i) => {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, t + 1.1 + i * 0.08);

        g.gain.setValueAtTime(0, t + 1.1 + i * 0.08);
        g.gain.linearRampToValueAtTime(0.18, t + 1.1 + i * 0.08 + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 1.1 + i * 0.08 + 0.8);

        osc.connect(g);
        g.connect(this.ctx.destination);
        osc.start(t + 1.1 + i * 0.08);
        osc.stop(t + 1.1 + i * 0.08 + 0.8);
      });
    } catch (e) {}
  }

  // Heavy Stone Door Knock
  playKnock() {
    if (this.muted) return;
    this.init();
    try {
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(130, t);
      osc.frequency.exponentialRampToValueAtTime(38, t + 0.16);

      gain.gain.setValueAtTime(0.45, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.16);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.16);
    } catch (e) {}
  }

  // Stone Door Opened Magic Fanfare
  playDoorOpen() {
    if (this.muted) return;
    this.init();
    try {
      const chords = [392, 523.25, 659.25, 783.99, 1046.5];
      const t = this.ctx.currentTime;
      chords.forEach((f, i) => {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, t + i * 0.07);

        g.gain.setValueAtTime(0.18, t + i * 0.07);
        g.gain.exponentialRampToValueAtTime(0.001, t + i * 0.07 + 0.9);

        osc.connect(g);
        g.connect(this.ctx.destination);
        osc.start(t + i * 0.07);
        osc.stop(t + i * 0.07 + 0.9);
      });
    } catch (e) {}
  }

  // Paint Stroke Sparkle
  playPaintScratch() {
    if (this.muted) return;
    this.init();
    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      const randomFreq = 900 + Math.random() * 800;
      osc.frequency.setValueAtTime(randomFreq, this.ctx.currentTime);
      gain.gain.setValueAtTime(0.06, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.08);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start();
      osc.stop(this.ctx.currentTime + 0.08);
    } catch (e) {}
  }

  // Ticket Dispenser Machine Click-Whirr
  playTicketPrint() {
    if (this.muted) return;
    this.init();
    try {
      const t = this.ctx.currentTime;
      for (let i = 0; i < 6; i++) {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'square';
        osc.frequency.setValueAtTime(240 + (i % 2) * 80, t + i * 0.12);

        gain.gain.setValueAtTime(0.08, t + i * 0.12);
        gain.gain.exponentialRampToValueAtTime(0.001, t + i * 0.12 + 0.06);

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(t + i * 0.12);
        osc.stop(t + i * 0.12 + 0.06);
      }
    } catch (e) {}
  }

  // Grand Result Fanfare
  playVictory() {
    if (this.muted) return;
    this.init();
    try {
      const melody = [
        { f: 523.25, d: 0.18, gap: 0 },
        { f: 659.25, d: 0.18, gap: 0.18 },
        { f: 783.99, d: 0.22, gap: 0.36 },
        { f: 1046.50, d: 0.6, gap: 0.58 }
      ];
      const t = this.ctx.currentTime;
      melody.forEach(item => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(item.f, t + item.gap);

        gain.gain.setValueAtTime(0.2, t + item.gap);
        gain.gain.exponentialRampToValueAtTime(0.001, t + item.gap + item.d);

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(t + item.gap);
        osc.stop(t + item.gap + item.d);
      });
    } catch (e) {}
  }
}

const sounds = new SoundManager();
