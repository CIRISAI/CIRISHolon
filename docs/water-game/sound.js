// Every sound is made here from noise and a few tones when something happens in the water; there are no recordings.
const MATTER = { // ratios of the tones, how long they ring, the lowest tone of a middle-sized ball
  nickel: [[1, 2.76, 5.4, 8.9], 0.55, 620], iron: [[1, 2.4, 4.8, 7.7], 0.8, 460], gold: [[1, 2.5, 4.4], 0.2, 380], granite: [[1, 1.8, 3.1], 0.05, 340], glass: [[1, 2.3, 4.1, 6.2], 0.28, 1500], oak: [[1, 2.2, 3.4], 0.08, 260], cork: [[1, 1.7], 0.035, 330], rubber: [[1, 1.5], 0.09, 120], foam: [[1], 0.04, 150], plastic: [[1, 2.1, 3.3], 0.05, 520], ice: [[1, 1.9, 3.7, 5.8], 0.07, 1900],
};
export class Sound {
  constructor() { this.on = true; this.last = {}; this.busy = 0; }
  /// Browsers let sound begin only after a touch, so the page calls this from one.
  wake() {
    if (this.c) { if (this.c.state !== 'running') this.c.resume().catch(() => {}); return; } const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
    try { const c = this.c = new A(); const out = this.out = c.createGain(), press = c.createDynamicsCompressor(); out.gain.value = this.on ? 0.9 : 0; press.threshold.value = -16; press.ratio.value = 6; out.connect(press); press.connect(c.destination); const n = c.sampleRate * 2, b = this.noise = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
      const room = c.createConvolver(), r = c.createBuffer(2, c.sampleRate * 0.9, c.sampleRate); for (let k = 0; k < 2; k++) { const q = r.getChannelData(k); for (let i = 0; i < q.length; i++) q[i] = (Math.random() * 2 - 1) * (1 - i / q.length) ** 4; } room.buffer = r; this.room = c.createGain(); this.room.gain.value = 0.16; this.room.connect(room); room.connect(out);
      this.hiss = this.bed('highpass', 3800, 0.5); this.roar = this.bed('lowpass', 520, 0.4); this.flame = this.bed('bandpass', 420, 0.6); this.tap = this.bed('bandpass', 1300, 0.7); } catch { this.c = null; }
  }
  mute(on) { this.on = !on; if (this.c) this.out.gain.setTargetAtTime(this.on ? 0.9 : 0, this.c.currentTime, 0.03); }
  bed(kind, f, q) { const c = this.c, s = c.createBufferSource(), a = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.noise; s.loop = true; a.type = kind; a.frequency.value = f; a.Q.value = q; g.gain.value = 0; s.connect(a); a.connect(g); g.connect(this.out); s.start(0, Math.random()); return g.gain; }
  spot(side = 0, wet = 1) { const c = this.c, g = c.createGain(); if (c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = Math.max(-0.8, Math.min(0.8, side)); g.connect(p); p.connect(this.out); p.connect(this.room); } else g.connect(this.out); return g; }
  puff(to, t, long, loud, from, till, kind = 'bandpass', q = 0.8) { const c = this.c, s = c.createBufferSource(), a = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.noise; a.type = kind; a.Q.value = q; a.frequency.setValueAtTime(from, t); a.frequency.exponentialRampToValueAtTime(till, t + long); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(loud, t + Math.min(0.012, long / 4)); g.gain.exponentialRampToValueAtTime(0.0001, t + long); s.connect(a); a.connect(g); g.connect(to); s.start(t, Math.random() * 1.5, long + 0.05); }
  tone(to, t, long, loud, f, till = f, kind = 'sine') { const c = this.c, o = c.createOscillator(), g = c.createGain(); o.type = kind; o.frequency.setValueAtTime(f, t); if (till !== f) o.frequency.exponentialRampToValueAtTime(till, t + long); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(loud, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + long); o.connect(g); g.connect(to); o.start(t); o.stop(t + long + 0.02); }
  /// Two reeds, the second lower. A small duck is higher.
  quack(to, t, loud, f) { const c = this.c; for (const [at, long, k] of [[0, 0.13, 1], [0.17, 0.2, 0.9]]) { const o = c.createOscillator(), a = c.createBiquadFilter(), g = c.createGain(), s = t + at; o.type = 'sawtooth'; o.frequency.setValueAtTime(f * k * 1.25, s); o.frequency.exponentialRampToValueAtTime(f * k * 0.8, s + long); a.type = 'bandpass'; a.Q.value = 3; a.frequency.setValueAtTime(700, s); a.frequency.linearRampToValueAtTime(1500, s + long * 0.4); a.frequency.linearRampToValueAtTime(800, s + long); g.gain.setValueAtTime(0.0001, s); g.gain.exponentialRampToValueAtTime(1.2 * loud, s + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, s + long); o.connect(a); a.connect(g); g.connect(to); o.start(s); o.stop(s + long + 0.02); } }
  /// What happened in the last steps. `where(x)` says how far left or right of the middle a place is on the screen.
  play(news, where) {
    const c = this.c; if (!c || c.state !== 'running') return; const t = c.currentTime; let hiss = 0, flame = 0, tap = 0; const wait = { quack: 0.22, splash: 0.05, crack: 0.03, chink: 0.05, knock: 0.05 };
    for (const n of news.noises) {
      if (n.what === 'hiss') { hiss = Math.max(hiss, n.loud); continue; } if (n.what === 'torch') { flame = 1; continue; } if (n.what === 'tap') { tap = 1; continue; } if (!this.on || t - (this.last[n.what] || 0) < wait[n.what]) continue; this.last[n.what] = t; const to = this.spot(where(n.x)), l = n.loud;
      if (n.what === 'splash') { const big = Math.min(2.5, n.size || 1); this.puff(to, t, 0.16 + 0.5 * l, 0.1 + 0.55 * l, 2600 - 500 * big, 420); this.tone(to, t, 0.13 + 0.1 * l, 0.5 * l, 260 / big, 70 / big); this.tone(to, t + 0.1 + 0.05 * big, 0.12, 0.32 * l, 170 / big, 420 / big); for (let i = 0; i < 3 + 6 * l; i++) { const f = 500 + Math.random() * 1300; this.tone(to, t + 0.12 + Math.random() * 0.5, 0.035 + Math.random() * 0.03, 0.05 + 0.05 * l, f, f * 1.5); } }
      else if (n.what === 'quack') this.quack(to, t, l, 330 * Math.sqrt(2.9 / n.size));
      else if (n.what === 'crack') { this.puff(to, t, 0.03 + 0.05 * l, 0.25 + 0.6 * l, 5200, 1400, 'highpass'); for (let i = 0; i < 3; i++) this.tone(to, t + i * 0.012, 0.05 + 0.16 * l * Math.random(), 0.1 + 0.12 * l, 1700 + Math.random() * 3600); if (l > 0.4) this.tone(to, t, 0.16, 0.5 * l, 130, 55); }
      else { const m = MATTER[n.what === 'chink' ? 'ice' : n.of] || MATTER.granite, f = m[2] * 1.9 / Math.max(0.6, n.size || 1.9) * (0.97 + 0.06 * Math.random()); m[0].forEach((r, i) => this.tone(to, t, m[1] * (0.5 + 0.8 * l) / (1 + 0.5 * i), 0.3 * l / (1 + i * 0.7), f * r)); this.puff(to, t, 0.02, 0.16 * l, 3000, 900); if (n.what === 'chink' && n.of !== 'ice') { const o = MATTER[n.of]; if (o) this.tone(to, t, o[1] * 0.4, 0.12 * l, o[2] * 1.9 / (n.size || 1.9)); } }
    }
    this.hiss.setTargetAtTime(Math.min(0.2, hiss * 0.24), t, hiss ? 0.05 : 0.25); this.flame.setTargetAtTime(flame * 0.32, t, 0.06); this.tap.setTargetAtTime(tap * 0.16, t, 0.06); this.roar.setTargetAtTime(Math.min(0.42, Math.max(0, (news.white || 0) - 0.015) * 3.2 * Math.min(1, (news.water || 0) / 9000)), t, 0.2);
  }
  whoosh(power) { if (!this.c || !this.on) return; const t = this.c.currentTime; this.puff(this.spot(), t, 0.12 + 0.14 * power, 0.06 + 0.12 * power, 500, 1500 + 1200 * power); }
  tick() { if (!this.c || !this.on) return; this.tone(this.spot(), this.c.currentTime, 0.03, 0.06, 900, 1300); }
  /// Three wooden bars, for a dare that is met.
  cheer() { if (!this.c || !this.on) return; const t = this.c.currentTime + 0.05, to = this.spot(); [392, 523.25, 659.25, 783.99].forEach((f, i) => { this.tone(to, t + i * 0.09, 0.42, 0.24, f); this.tone(to, t + i * 0.09, 0.1, 0.07, f * 4); }); }
  quiet() { if (!this.c) return; const t = this.c.currentTime; for (const g of [this.hiss, this.roar, this.flame, this.tap]) g.setTargetAtTime(0, t, 0.05); }
}
