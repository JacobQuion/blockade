// Sound effects matched to the 61A dashboard's Time Pressure timer.
const SFX = (() => {
  let ctx = null, brownBuf = null, noise = null;
  const ac = () => {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === "suspended") ctx.resume();
    return ctx;
  };
  // Start: quick arcade power-up, rising square-wave arpeggio (C5 E5 G5 C6 E6 G6, 45 ms apart).
  function powerUp() {
    const c = ac(), t0 = c.currentTime + 0.02;
    [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => {
      const at = t0 + i * 0.045, o = c.createOscillator(), g = c.createGain();
      o.type = "square"; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, at);
      g.gain.exponentialRampToValueAtTime(0.09, at + 0.005);
      g.gain.exponentialRampToValueAtTime(0.0001, at + 0.07);
      o.connect(g).connect(c.destination); o.start(at); o.stop(at + 0.09);
    });
  }
  // End: soft bell arpeggio (C5 E5 G5 C6), sine plus a quiet octave overtone, repeated `reps` times.
  function bell(reps = 3) {
    const c = ac();
    for (let r = 0; r < reps; r++) {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
        const at = c.currentTime + r * 2.4 + i * 0.16, g = c.createGain();
        g.gain.setValueAtTime(0.0001, at);
        g.gain.exponentialRampToValueAtTime(0.18, at + 0.015);
        g.gain.exponentialRampToValueAtTime(0.0001, at + 1.6);
        g.connect(c.destination);
        [[f, 1], [f * 2, 0.25]].forEach(([freq, level]) => {
          const o = c.createOscillator(), og = c.createGain();
          o.type = "sine"; o.frequency.value = freq; og.gain.value = level;
          o.connect(og).connect(g); o.start(at); o.stop(at + 1.7);
        });
      });
    }
  }
  // Deep brown noise: 12 s looped buffer through a 280 Hz low-pass, fading in after the power-up cue.
  function brown(c) {
    if (brownBuf) return brownBuf;
    const sr = c.sampleRate, n = sr * 12, f = Math.floor(sr * 0.25), b = c.createBuffer(2, n, sr);
    for (let ch = 0; ch < 2; ch++) {
      const d = b.getChannelData(ch); let last = 0, peak = 0;
      for (let i = 0; i < n; i++) { last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02; d[i] = last; peak = Math.max(peak, Math.abs(last)); }
      for (let i = 0; i < f; i++) { const k = i / f; d[n - f + i] = d[n - f + i] * (1 - k) + d[i] * k; }
      for (let i = 0; i < n; i++) d[i] /= peak;
    }
    return (brownBuf = b);
  }
  function noiseOn(delay = 0.35) {
    if (noise) return;
    const c = ac(), src = c.createBufferSource(), lp = c.createBiquadFilter(), gain = c.createGain();
    src.buffer = brown(c); src.loop = true; src.loopStart = 0.25; src.loopEnd = 12;
    lp.type = "lowpass"; lp.frequency.value = 280; lp.Q.value = 0.7;
    const at = c.currentTime + delay;
    gain.gain.setValueAtTime(0.0001, at); gain.gain.exponentialRampToValueAtTime(0.66, at + 1.2);
    src.connect(lp).connect(gain).connect(c.destination); src.start(at, 0.25);
    noise = { src, gain };
  }
  function noiseOff() {
    if (!noise) return;
    const c = ac(), { src, gain } = noise; noise = null;
    gain.gain.cancelScheduledValues(c.currentTime);
    gain.gain.setValueAtTime(Math.max(0.0001, gain.gain.value), c.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + 0.4);
    src.stop(c.currentTime + 0.45);
  }
  return { ctx: ac, powerUp, bell, noiseOn, noiseOff, chime: powerUp };
})();
