// closed form of the kicked mode on the free walk against kick.mjs's printed frame-end values (H1, s = 0.2)
const J1 = (x) => { let s = 0, t = x / 2; for (let k = 0; k < 40; k++) { s += t; t *= -(x * x / 4) / ((k + 1) * (k + 2)); } return s; };
const got = { 18: [-0.196027, -0.151418, -0.034709, 0.099501, 0.184639, 0.184639, 0.099501, -0.034709, -0.151418, -0.196027, -0.151418, -0.034709, 0.099501],
              24: [-0.196027, -0.170620, -0.099501, -0.000000, 0.099501, 0.170620, 0.196027, 0.170620, 0.099501, 0.000000, -0.099501, -0.170620, -0.196027] };
for (const L of [18, 24]) { let worst = 0; const row = got[L].map((g, t) => { const f = -J1(2 * 0.2 * Math.cos(4 * Math.PI * t / L)); worst = Math.max(worst, Math.abs(f - g)); return f.toFixed(6); });
  console.log('L', L, row.join(' '), ' worst |closed form - printed| =', worst.toExponential(1)); }
