// wm13: the camera of cube-port.md B9, checked for this page's canvas shapes. Scratch only; writes no file.
function viewProj(yaw, pitch, dist, aspect) {
  const cp = Math.cos(pitch), sp = Math.sin(pitch), ex = dist * cp * Math.cos(yaw), ey = dist * cp * Math.sin(yaw), ez = dist * sp;
  let fx = -ex, fy = -ey, fz = -ez; const fl = Math.hypot(fx, fy, fz); fx /= fl; fy /= fl; fz /= fl;
  let rx = fy, ry = -fx; const rl = Math.hypot(rx, ry) || 1; rx /= rl; ry /= rl;
  const ux = ry * fz, uy = -rx * fz, uz = rx * fy - ry * fx;
  const f = 1 / Math.tan(21 * Math.PI / 180), near = 0.05, far = 50, nf = 1 / (near - far);
  const V = [rx, ux, -fx, 0, ry, uy, -fy, 0, 0, uz, -fz, 0, -(rx * ex + ry * ey), -(ux * ex + uy * ey + uz * ez), fx * ex + fy * ey + fz * ez, 1];
  const P = [f / aspect, 0, 0, 0, 0, f, 0, 0, 0, 0, (far + near) * nf, -1, 0, 0, 2 * far * near * nf, 0];
  const o = new Float32Array(16);
  for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) { let s = 0; for (let t = 0; t < 4; t++) s += P[t * 4 + r] * V[c * 4 + t]; o[c * 4 + r] = s; }
  return o;
}
const fit = (aspect) => 1.12 * 0.8660254 / Math.sin(Math.atan(Math.tan(21 * Math.PI / 180) * Math.min(1, aspect)));
let fails = 0; const ok = (c, s) => { if (!c) fails++; console.log((c ? 'ok   ' : 'FAIL ') + s); };
const clip = (m, p) => { const x = m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12], y = m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13], w = m[3] * p[0] + m[7] * p[1] + m[11] * p[2] + m[15]; return [x / w, y / w, w]; };
for (const [W, H] of [[900, 700], [390, 844], [390, 390], [320, 320], [1200, 720]]) {
  const a = W / H, d = fit(a);
  let worst = 0, behind = 0;
  for (let yaw = 0; yaw < 6.3; yaw += 0.1) for (let pitch = -1.4; pitch <= 1.4001; pitch += 0.1) {
    const m = viewProj(yaw, pitch, d, a);
    for (let i = 0; i < 8; i++) { const c = clip(m, [(i & 1) - 0.5, ((i >> 1) & 1) - 0.5, ((i >> 2) & 1) - 0.5]); if (c[2] <= 0) behind++; worst = Math.max(worst, Math.abs(c[0]), Math.abs(c[1])); }
  }
  const o = clip(viewProj(0.6, 0.42, d, a), [0, 0, 0]);
  ok(worst < 1 && behind === 0 && Math.abs(o[0]) < 1e-6 && Math.abs(o[1]) < 1e-6, `${W} x ${H}: fit ${d.toFixed(4)}; the eight corners over every yaw and pitch within 1.4 rad: largest clip coordinate ${worst.toFixed(4)}; boxPx at dpr 1 = ${(H / (2 * d * Math.tan(21 * Math.PI / 180))).toFixed(1)}`);
}
// the camera this design had before: 35 degrees, distance 2.2
{ const need = 0.8660254 / Math.sin(17.5 * Math.PI / 180); console.log(`a 35 degree view needs the eye at ${need.toFixed(3)} or farther to hold the box's bounding sphere; 2.2 is nearer`); }
console.log(fails === 0 ? 'wm13: PASS' : 'wm13: ' + fails + ' FAIL');
