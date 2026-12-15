/* loops-app.js: the four scenes of the loops page. Mathematics from loops-math.js (window.LoopsMath). */
(function () {
'use strict';
const L = window.LoopsMath, PI = Math.PI;
const COL = { bone: '#ede9df', amber: '#d49a36', sage: '#70a68e', sage2: '#8fc3ab', sky: '#8cbee6', ground: '#0b0f0e', dim: '#c9c4b8' };
const AXC = [COL.sky, COL.sage2, COL.amber], AXN = ['x', 'y', 'z'];
const $ = (id) => document.getElementById(id);
const f = (x, d) => (x === null || x === undefined || !isFinite(x)) ? '—' : (Math.abs(x) < 0.5 * Math.pow(10, -d) ? (0).toFixed(d) : x.toFixed(d)).replace('-', '−');
const sgn = (x) => (x > 0 ? '+' : x < 0 ? '−' : '') + Math.abs(x);

// ---------------- state ----------------
const DOWN = { yaw: 5 * PI / 4, pitch: Math.atan(1 / Math.SQRT2) };
const S = {
  scene: 'cell', t: 15, playing: false, mask: L.FWD, wayName: 'forward', every: false, solids: true, down: false,
  readAxis: 'colour', nodeCls: 'all',
  views: { cell: { yaw: -0.62, pitch: 0.32 }, oct: { yaw: -2.2, pitch: 0.4 }, nodes: { yaw: -2.3, pitch: 0.38 }, ball: { yaw: -2.25, pitch: 0.38 } },
  // the ball
  k: [16, 16, 0], axis: 'colour', lam: 1, mode: 'alone', run: 'beat', fm: 'turn', mirror: true, patch: true, hull: true, h: 0.01, bt: Infinity, pat: 'thirdW',
};
(function parseHash() {
  const q = new URLSearchParams(location.hash.slice(1));
  for (const key of ['scene', 'mode', 'axis', 'run', 'fm', 'wayName', 'readAxis', 'nodeCls']) if (q.get(key)) S[key] = q.get(key);
  for (const key of ['lam', 'h', 't']) if (q.get(key)) S[key] = parseFloat(q.get(key));
  for (const key of ['mirror', 'patch', 'hull', 'every', 'solids', 'down']) if (q.get(key)) S[key] = q.get(key) === '1';
  if (q.get('p')) { const p = PATTERNS().find((x) => x.id === q.get('p')); if (p) { S.k = p.k.slice(); S.pat = p.id; } }
  if (q.get('mask')) S.mask = parseInt(q.get('mask'), 10);
  if (S.wayName === 'reverse') S.mask = L.FWD;
  if (S.down) S.views.cell = { yaw: DOWN.yaw, pitch: DOWN.pitch };
})();
function PATTERNS() {
  return [
    { id: 'light', name: 'light', k: [0, 0, 0] },
    { id: 'c1', name: 'corner (π,0,0)', k: [64, 0, 0] },
    { id: 'c2', name: 'corner (π,π,0)', k: [64, 64, 0] },
    { id: 'c3', name: 'corner (π,π,π)', k: [64, 64, 64] },
    { id: 'fastW', name: 'fast, with', k: [0, 8, 0] },
    { id: 'fastA', name: 'fast, against', k: [0, -8, 0] },
    { id: 'thirdW', name: '3 or 6, with', k: [16, 16, 0] },
    { id: 'thirdA', name: '3 or 6, against', k: [16, -16, 0] },
    { id: 'rest', name: 'at rest', k: [32, 0, 32] },
  ].concat(L.CENSUS.map((c) => ({ id: 'p' + c.P, name: 'returns ' + c.P, k: c.k.map((x) => Math.round(x / PI * 64)), P: c.P })));
}

// ---------------- the cell and the ways: computed once per way ----------------
const SPREAD = L.spread(L.SUBS);          // every way at once, after each step
const REVLIST = L.SUBS.slice().reverse(); // the beat's steps in reverse order
let WAY = null;
function buildWay() {
  const list = S.wayName === 'reverse' ? REVLIST : L.SUBS;
  const mask = S.wayName === 'reverse' ? L.FWD : S.mask;
  WAY = { list, mask, places: L.wayPlaces(list, mask), verts: L.wayVerts(list, mask), loop: L.wayLoop(list, mask),
    rev: L.wayVerts(REVLIST, L.FWD), fwdPlaces: L.wayPlaces(L.SUBS, L.FWD) };
}

// ---------------- canvas, view, labels ----------------
const cv = $('scene'), ctx = cv.getContext('2d');
const bars = $('bars'), bctx = bars.getContext('2d');
let W = 600, H = 600, DPR = 1, NARROW = false;
function layout() {
  const col = $('scenecol');
  const wide = window.innerWidth > 900;
  const w = Math.max(300, Math.min(col.clientWidth, wide ? Math.min(window.innerHeight - 150, 820) : 640));
  NARROW = w < 600;
  const h = NARROW ? Math.round(w * 1.3) : w;
  DPR = Math.min(window.devicePixelRatio || 1, 2);
  cv.style.width = w + 'px'; cv.style.height = h + 'px';
  cv.width = Math.round(w * DPR); cv.height = Math.round(h * DPR);
  W = w; H = h;
  const bw = bars.clientWidth || w; bars.width = Math.round(bw * DPR); bars.height = Math.round(150 * DPR);
}
let V = null; // the current view: { yaw, pitch, s, cx, cy, c }
function setView(c, s, cx, cy) { const v = S.views[S.scene]; V = { yaw: v.yaw, pitch: v.pitch, s, cx, cy, c }; }
function P(p) {
  const x = p[0] - V.c[0], y = p[1] - V.c[1], z = p[2] - V.c[2];
  const cy = Math.cos(V.yaw), sy = Math.sin(V.yaw), cp = Math.cos(V.pitch), sp = Math.sin(V.pitch);
  const x1 = cy * x - sy * y, y1 = sy * x + cy * y;
  const y2 = cp * y1 - sp * z, z2 = sp * y1 + cp * z;
  return { x: V.cx + V.s * x1, y: V.cy - V.s * z2, d: -y2 };
}
let placed = [];
function free(r) { return r.x >= 2 && r.y >= 2 && r.x + r.w <= W - 2 && r.y + r.h <= H - 2 && !placed.some((q) => r.x < q.x + q.w && r.x + r.w > q.x && r.y < q.y + q.h && r.y + r.h > q.y); }
function reserve(x, y, w, h) { placed.push({ x, y, w, h }); }
// a sentence beside what it names; wraps to maxW; a leader line when it sits away from its point
function say(text, x, y, color, opt) {
  const o = opt || {};
  const fs = o.size || (NARROW ? 12 : 13);
  ctx.font = `${o.bold ? '600 ' : ''}${fs}px system-ui, sans-serif`;
  const maxW = o.maxW || (NARROW ? 170 : 230);
  const words = text.split(' '), lines = []; let cur = '';
  for (const w of words) { const t = cur ? cur + ' ' + w : w; if (ctx.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t; }
  if (cur) lines.push(cur);
  const lw = Math.max(...lines.map((s) => ctx.measureText(s).width)) + 8, lh = fs + 4, h = lines.length * lh + 4;
  const near = [[10, -h - 4], [10, 6], [-lw - 10, -h - 4], [-lw - 10, 6], [-lw / 2, -h - 12], [-lw / 2, 12]];
  const far = [];
  for (const r of [40, 70, 100, 140, 180, 220]) for (let a = 0; a < 16; a++) { const t = a * PI / 8; far.push([Math.cos(t) * r - lw / 2, Math.sin(t) * r - h / 2]); }
  const offs = o.at ? [o.at] : (o.offs || near).concat(far);
  for (const [dx, dy] of offs) {
    const r = { x: x + dx, y: y + dy, w: lw, h };
    if (!free(r)) continue;
    placed.push(r);
    const cx = Math.max(r.x, Math.min(x, r.x + lw)), cy = Math.max(r.y, Math.min(y, r.y + h));
    if (Math.hypot(cx - x, cy - y) > 14 && !o.noLead) { ctx.strokeStyle = 'rgba(237,233,223,.35)'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(cx, cy); ctx.stroke(); }
    ctx.fillStyle = 'rgba(11,15,14,.78)'; ctx.fillRect(r.x, r.y, lw, h);
    ctx.fillStyle = color || COL.bone; ctx.textBaseline = 'top';
    lines.forEach((s, i) => ctx.fillText(s, r.x + 4, r.y + 3 + i * lh));
    return true;
  }
  return false;
}
function heading(text) { // the scene's own first sentence, top left, inside the scene
  ctx.font = `${NARROW ? 13 : 14}px system-ui, sans-serif`;
  const maxW = W - 16, words = text.split(' '), lines = []; let cur = '';
  for (const w of words) { const t = cur ? cur + ' ' + w : w; if (ctx.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t; }
  if (cur) lines.push(cur);
  ctx.fillStyle = COL.bone; ctx.textBaseline = 'top';
  lines.forEach((s, i) => ctx.fillText(s, 8, 8 + i * 18));
  reserve(0, 0, W, lines.length * 18 + 12);
  return lines.length * 18 + 12;
}
function seg(a, b, color, w, alpha, dash) {
  const pa = P(a), pb = P(b);
  ctx.globalAlpha = alpha === undefined ? 1 : alpha; ctx.strokeStyle = color; ctx.lineWidth = w; ctx.setLineDash(dash || []);
  ctx.beginPath(); ctx.moveTo(pa.x, pa.y); ctx.lineTo(pb.x, pb.y); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1;
}
function dot3(p, r, color, alpha) { const q = P(p); ctx.globalAlpha = alpha === undefined ? 1 : alpha; ctx.fillStyle = color; ctx.beginPath(); ctx.arc(q.x, q.y, r, 0, 2 * PI); ctx.fill(); ctx.globalAlpha = 1; return q; }
function poly(pts, fill, stroke, w) { ctx.beginPath(); pts.forEach((p, i) => { const q = P(p); if (i) ctx.lineTo(q.x, q.y); else ctx.moveTo(q.x, q.y); }); ctx.closePath(); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = w || 1; ctx.stroke(); } }
function head2d(ax, ay, bx, by, color, s) {
  const dx = bx - ax, dy = by - ay, l = Math.hypot(dx, dy); if (l < 1e-6) return; const ux = dx / l, uy = dy / l; s = s || 8;
  ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(bx + ux * s * 0.3, by + uy * s * 0.3);
  ctx.lineTo(bx - ux * s - uy * s * 0.55, by - uy * s + ux * s * 0.55); ctx.lineTo(bx - ux * s + uy * s * 0.55, by - uy * s - ux * s * 0.55); ctx.closePath(); ctx.fill();
}
const add3 = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], mul3 = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
const lerp3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
function cubeEdges(lo, hi) {
  const c = []; for (let m = 0; m < 8; m++) c.push([m & 1 ? hi[0] : lo[0], m & 2 ? hi[1] : lo[1], m & 4 ? hi[2] : lo[2]]);
  const e = []; for (let i = 0; i < 8; i++) for (let j = i + 1; j < 8; j++) { const d = i ^ j; if (d === 1 || d === 2 || d === 4) e.push([c[i], c[j]]); }
  return { c, e };
}
const tInt = () => Math.max(0, Math.min(15, Math.floor(S.t + 1e-9)));

// ======================= scene one: the cell =======================
function drawCell() {
  const top = heading(S.down ? 'Down the corner line, a cube looks like a hexagon.' : 'The cell is a cube. One frame crosses one cell.');
  const ti = tInt(), fr = Math.min(2, Math.floor(Math.max(0, ti - 1) / 5));
  if (S.every && ti > 0) {
    let ext = 2; for (const key of SPREAD[ti - 1].keys()) for (const x of key.split(',')) ext = Math.max(ext, Math.abs(+x));
    setView([0, 0, 0], Math.min(W - 10, H - top - 40) / (2.2 * ext + 1), W / 2, top + (H - top) / 2);
  } else {
    const span = S.down ? 4.4 : 9.6;
    setView([3, 3, 3], Math.min(W - 10, H - top - 40) / span, W / 2, top + (H - top) / 2);
  }
  const places = (S.wayName === 'forward' || S.wayName === 'reverse') ? WAY.places : WAY.places;
  // three cells in a row
  for (let c = 0; c < 3 && !(S.every && ti > 0); c++) {
    const { e } = cubeEdges([2 * c, 2 * c, 2 * c], [2 * c + 2, 2 * c + 2, 2 * c + 2]);
    for (const [a, b] of e) seg(a, b, COL.sage2, c === fr ? 1.3 : 0.8, c === fr ? 0.75 : 0.3);
  }
  const ctr = [2 * fr + 1, 2 * fr + 1, 2 * fr + 1];
  // the corner line
  if (!(S.every && ti > 0)) seg([-0.6, -0.6, -0.6], [6.6, 6.6, 6.6], COL.bone, 0.8, 0.35, [3, 4]);
  // the three solids of stops round the current cell's centre
  const facesM = [], edgesM = [], corners = [];
  if (S.solids && !S.down && !(S.every && ti > 0)) {
    for (let a = 0; a < 3; a++) for (const s of [1, -1]) { const v = [0, 0, 0]; v[a] = s; facesM.push(add3(ctr, v)); }
    for (let a = 0; a < 3; a++) for (const s1 of [1, -1]) for (const s2 of [1, -1]) { const v = [0, 0, 0]; v[(a + 1) % 3] = s1; v[(a + 2) % 3] = s2; edgesM.push(add3(ctr, v)); }
    for (let m = 0; m < 8; m++) corners.push(add3(ctr, [m & 1 ? 1 : -1, m & 2 ? 1 : -1, m & 4 ? 1 : -1]));
    // octahedron: face middles joined when not opposite
    for (let i = 0; i < 6; i++) for (let j = i + 1; j < 6; j++) { const d = L.dot(add3(facesM[i], mul3(ctr, -1)), add3(facesM[j], mul3(ctr, -1))); if (d === 0) seg(facesM[i], facesM[j], COL.sky, 0.9, 0.45); }
    // cuboctahedron: edge middles one step apart (distance sqrt 2)
    for (let i = 0; i < 12; i++) for (let j = i + 1; j < 12; j++) { const d = Math.hypot(...add3(edgesM[i], mul3(edgesM[j], -1))); if (Math.abs(d - Math.SQRT2) < 1e-9) seg(edgesM[i], edgesM[j], COL.amber, 0.7, 0.3); }
    facesM.forEach((p) => dot3(p, 2.6, COL.sky, 0.8)); edgesM.forEach((p) => dot3(p, 2.2, COL.amber, 0.6)); corners.forEach((p) => dot3(p, 2.6, COL.sage2, 0.8));
  }
  // down the line: the six triangles, each frame's pair, with their sense
  if (S.down) {
    const fp = WAY.fwdPlaces, dl = L.downLine;
    const area2 = (a, b, c) => { const A = dl(a), B = dl(b), C = dl(c); return (B[0] - A[0]) * (C[1] - A[1]) - (C[0] - A[0]) * (B[1] - A[1]); };
    for (let fi = 0; fi < 3; fi++) {
      if (ti < 5 * fi + 2) break;
      const Q = fp.slice(5 * fi, 5 * fi + 6);
      const tris = [[Q[0], Q[1], Q[2]]]; if (ti >= 5 * fi + 5) tris.push([Q[3], Q[4], Q[5]]);
      for (const tr of tris) {
        const s = area2(...tr) > 0 ? 1 : -1;
        poly(tr, s > 0 ? 'rgba(140,190,230,.32)' : 'rgba(212,154,54,.32)', s > 0 ? COL.sky : COL.amber, 1.2);
        const m = P(lerp3(lerp3(tr[0], tr[1], 0.5), tr[2], 0.45));
        ctx.font = `600 ${NARROW ? 13 : 15}px system-ui, sans-serif`; ctx.fillStyle = s > 0 ? COL.sky : COL.amber; ctx.textBaseline = 'middle';
        ctx.fillText(s > 0 ? '↺' : '↻', m.x - 6, m.y); reserve(m.x - 8, m.y - 9, 16, 18);
      }
    }
  }
  // every way: where the thing is after this step, sized by share
  if (S.every && ti > 0) {
    const mp = SPREAD[ti - 1]; let maxw = 0; const pts = [];
    for (const [key, A] of mp) { const w = L.cweight(A); maxw = Math.max(maxw, w); pts.push([key.split(',').map(Number), w]); }
    for (const [q, w] of pts) { if (w < 1e-20) { dot3(q, 2.2, COL.dim, 0.5); continue; } dot3(q, 1.5 + 7 * Math.sqrt(w / maxw), COL.bone, 0.55); }
    if (ti >= 5) { const { e } = cubeEdges([-2, -2, -2], [2, 2, 2]); for (const [a, b] of e) seg(a, b, COL.bone, 0.8, 0.25, [2, 3]); }
  }
  // the piece's path
  for (let i = 1; i <= ti; i++) {
    const a = places[i - 1], b = places[i], ax = WAY.list[i - 1][0];
    seg(a, b, AXC[ax], 3, 1);
    const pa = P(a), pb = P(b); head2d(pa.x, pa.y, pb.x, pb.y, AXC[ax], 8);
  }
  for (let i = 0; i <= ti; i++) dot3(places[i], 3, COL.bone, 0.9);
  const cur = places[ti]; const pc = dot3(cur, 6, COL.amber, 1);
  // sentences beside what they name
  const kind = L.placeKind(cur);
  if (S.down) {
    const c0 = P([1, 1, 1]);
    say('Each frame draws two triangles, one each way round.', c0.x, c0.y, COL.bone);
    say('The beat draws all six, turning in turn.', P([5, 5, 5]).x, P([5, 5, 5]).y, COL.bone);
  } else if (S.every && ti > 0) {
    let n = 0; for (const [, A] of SPREAD[ti - 1]) if (L.cweight(A) > 1e-20) n++;
    say(ti === 15 ? `After a beat it is on ${n} places. The start holds nothing.` : ti === 5 ? 'After one frame: 8 corners, 4 edge middles, 2 face middles.' : `Each step splits every way in two. ${n} places now.`, pc.x, pc.y, COL.bone);
    say('Dot size: how much of the thing is there.', P([-2, 2, 2]).x, P([-2, 2, 2]).y, COL.dim);
  } else {
    say(ti === 0 ? 'The piece starts at a corner.' : `Now at ${kind === 'edge middle' ? 'an edge middle' : 'a ' + kind}.`, pc.x, pc.y, COL.amber);
    if (S.solids) {
      say('Face middles make an octahedron.', P(facesM[0]).x, P(facesM[0]).y, COL.sky);
      say('Edge middles make a cuboctahedron.', P(edgesM[7]).x, P(edgesM[7]).y, COL.amber);
      say('Corners make the cube.', P(corners[7]).x, P(corners[7]).y, COL.sage2);
    }
    const lc = P(ctr); if (ti % 5 >= 3 || ti % 5 === 2) say('The long step goes straight through the centre.', lc.x, lc.y, COL.bone);
    const e = P([6, 6, 6]); say('Three frames cross three cells on the corner line.', e.x, e.y, COL.dim);
  }
}

// ======================= scene two: the six ways =======================
const OCTV = []; for (let a = 0; a < 3; a++) for (const s of [1, -1]) { const v = [0, 0, 0]; v[a] = s; OCTV.push(v); }
const OCTF = []; for (const a of [1, -1]) for (const b of [1, -1]) for (const c of [1, -1]) OCTF.push([[a, 0, 0], [0, b, 0], [0, 0, c]]);
function drawOct() {
  const top0 = heading('The arrow has six ways to point. Each step takes one.');
  const ti = tInt();
  const lp = WAY.loop;
  const lines = [`step ${ti} of 15`];
  if (ti === 15) { lines.push(`faces gone round: ${sgn(lp.faces)}`); lines.push(`turn: ${sgn(Math.round(lp.turn / (PI / 4)))} eighth${Math.abs(Math.round(lp.turn / (PI / 4))) === 1 ? '' : 's'} of a circle`); lines.push('size: 2^−7.5'); }
  const top = top0 + (NARROW ? readout(lines, W - 6 - boxW(lines), top0) + 6 : 0);
  if (!NARROW) readout(lines, W - 6 - boxW(lines), top0);
  setView([0, 0, 0], Math.min(W, H - top - 40) * 0.36, W / 2, top + (H - top) / 2);
  // faces
  for (const fc of OCTF) {
    const m = mul3(add3(add3(fc[0], fc[1]), fc[2]), 1 / 3); const front = P(m).d > -0.05;
    const isC = fc[0][0] > 0 && fc[1][1] > 0 && fc[2][2] > 0;
    poly(fc, isC ? 'rgba(237,233,223,.10)' : (front ? 'rgba(143,195,171,.05)' : null), null);
  }
  for (let i = 0; i < 6; i++) for (let j = i + 1; j < 6; j++) if (L.dot(OCTV[i], OCTV[j]) === 0) {
    const m = mul3(add3(OCTV[i], OCTV[j]), 0.5); seg(OCTV[i], OCTV[j], COL.sage2, 1, P(m).d > -0.1 ? 0.55 : 0.2);
  }
  // the read's line
  const nRead = S.readAxis === 'colour' ? [1 / 3, 1 / 3, 1 / 3] : [0, 1, 0];
  const pr = P(nRead);
  ctx.fillStyle = COL.bone; ctx.beginPath(); ctx.arc(pr.x, pr.y, 5.5, 0, 2 * PI); ctx.fill(); ctx.strokeStyle = COL.ground; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(pr.x, pr.y, 2.4, 0, 2 * PI); ctx.stroke();
  // the reversed order, as a ghost
  const drawWalk = (verts, upto, ghost, list) => {
    for (let i = 1; i <= upto && i <= verts.length; i++) {
      if (i === verts.length && upto < verts.length) break;
      const a = verts[i - 1], b = verts[i % verts.length], ax = list[i % verts.length][0];
      const out = mul3(add3(a, b), 0.5);
      const bow = (ghost ? -1 : 1) * (0.03 + 0.012 * i);
      const mid = add3(out, mul3(out, bow / Math.max(1e-9, Math.hypot(...out))));
      const N = 12; let prev = P(a);
      ctx.strokeStyle = AXC[ax]; ctx.lineWidth = ghost ? 1.3 : 2.4; ctx.globalAlpha = ghost ? 0.45 : 1; ctx.setLineDash(ghost ? [4, 3] : []);
      ctx.beginPath(); ctx.moveTo(prev.x, prev.y);
      let last = prev, beforeLast = prev;
      for (let j = 1; j <= N; j++) { const t = j / N; const p = add3(mul3(a, (1 - t) * (1 - t)), add3(mul3(mid, 2 * t * (1 - t)), mul3(b, t * t))); const q = P(p); ctx.lineTo(q.x, q.y); beforeLast = last; last = q; }
      ctx.stroke(); ctx.setLineDash([]);
      head2d(beforeLast.x, beforeLast.y, last.x, last.y, AXC[ax], ghost ? 6 : 8); ctx.globalAlpha = 1;
    }
  };
  if (S.wayName === 'forward') drawWalk(WAY.rev, 15, true, REVLIST);
  drawWalk(WAY.verts, ti >= 15 ? 15 : ti - 1, false, WAY.list);
  // the six points
  for (let i = 0; i < 6; i++) { const q = P(mul3(OCTV[i], 1.13)); ctx.font = `600 ${NARROW ? 12 : 13}px system-ui, sans-serif`; ctx.fillStyle = AXC[Math.floor(i / 2)]; ctx.textBaseline = 'middle'; const t = (i % 2 ? '−' : '+') + AXN[Math.floor(i / 2)]; ctx.fillText(t, q.x - 7, q.y); reserve(q.x - 9, q.y - 9, 20, 18); dot3(OCTV[i], 3, COL.sage2, 0.9); }
  // the lit point: the way the piece steps now
  if (ti > 0) { const lit = WAY.verts[ti - 1]; const q = dot3(lit, 8, COL.amber, 1); say('Lit: the way the piece steps now.', q.x, q.y, COL.amber); }
  // sentences
  say(S.readAxis === 'colour' ? 'The read: the middle of this face.' : 'The read: this point, the middle axis.', pr.x, pr.y, COL.bone);
  if (S.wayName === 'forward') {
    const m = P([0.45, 0.45, 0.1]);
    say('The forward piece goes once round this face.', m.x, m.y, COL.bone);
    const g = P([-0.1, 0.5, 0.5]); say('Dashed: the same steps in reverse order, round the other way.', g.x, g.y, COL.dim);
  } else if (S.wayName === 'reverse') {
    say('Steps in reverse order: round the face the other way.', P([0.4, 0.4, 0.2]).x, P([0.4, 0.4, 0.2]).y, COL.bone);
  } else {
    say('Each face gone round turns the way one eighth.', P([-0.4, -0.4, 0.4]).x, P([-0.4, -0.4, 0.4]).y, COL.bone);
  }
}

// ======================= scene three: the slow ways =======================
const NODES = L.nodes36().map((n) => ({ ...n, sign: L.beatQ(n.k)[0] > 0 ? 1 : -1 }));
const CLSN = { light: 'light', oct1: 'oct', oct2: 'oct', cubeP: 'cube', cubeN: 'cube', tetT: 'tet', tetPT: 'tet', zoneFace: 'zone', zoneEdge: 'zone', zoneCorner: 'zone' };
function drawNodes() {
  const top = heading('At 36 wave numbers the whole beat gives back + or −.');
  setView([0, 0, 0], Math.min(W, H - top - 40) / (2 * PI * 1.55), W / 2, top + (H - top) / 2);
  const show = (c) => S.nodeCls === 'all' || CLSN[c] === S.nodeCls;
  const { e } = cubeEdges([-PI, -PI, -PI], [PI, PI, PI]);
  for (const [a, b] of e) seg(a, b, COL.sage, 0.7, 0.2, [3, 5]);
  for (let a = 0; a < 3; a++) { const u = [0, 0, 0]; u[a] = PI * 1.12; seg(mul3(u, -1), u, AXC[a], 0.8, 0.35); const q = P(mul3(u, 1.05)); ctx.font = `600 12px system-ui, sans-serif`; ctx.fillStyle = AXC[a]; ctx.textBaseline = 'middle'; ctx.fillText('k' + AXN[a], q.x - 6, q.y); reserve(q.x - 8, q.y - 8, 20, 16); }
  const by = (c) => NODES.filter((n) => n.cls === c).map((n) => n.k);
  const joinNear = (pts, d, color, alpha) => { for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) if (Math.abs(Math.hypot(...add3(pts[i], mul3(pts[j], -1))) - d) < 1e-9) seg(pts[i], pts[j], color, 1, alpha); };
  if (show('oct1')) { joinNear(by('oct1'), Math.SQRT2 * PI / 3, COL.amber, 0.55); joinNear(by('oct2'), Math.SQRT2 * 2 * PI / 3, COL.sage2, 0.45); }
  if (show('cubeP')) { const c = by('cubeP').concat(by('cubeN')); joinNear(c, PI, COL.bone, 0.3); joinNear(by('cubeP'), PI * Math.SQRT2, COL.sage2, 0.45); joinNear(by('cubeN'), PI * Math.SQRT2, COL.amber, 0.45); }
  if (show('tetT')) { joinNear(by('tetT'), 2 * Math.SQRT2 * L.thetaN, COL.amber, 0.5); joinNear(by('tetPT'), 2 * Math.SQRT2 * (PI - L.thetaN), COL.amber, 0.35); }
  for (const n of NODES) { if (!show(n.cls)) continue; dot3(n.k, n.cls === 'light' ? 7 : 4.5, n.sign > 0 ? COL.sage2 : COL.amber, 1); }
  const lab = (c, text, i) => { if (!show(c)) return; const k = by(c)[i || 0]; const q = P(k); say(text, q.x, q.y, NODES.find((n) => n.cls === c).sign > 0 ? COL.sage2 : COL.amber); };
  lab('light', 'Light, at the centre: +.');
  lab('oct1', 'Octahedron at π/3: −.', 0);
  lab('oct2', 'Octahedron at 2π/3: +.', 2);
  lab('cubeP', 'Cube at π/2: a + tetrahedron and a − tetrahedron.', 1);
  lab('tetT', 'Tetrahedra at θ and π−θ, sin θ = 1/golden ratio: −.', 1);
  lab('zoneEdge', 'The zone\'s face middles −, edge middles +, corner −.', 1);
  say('Green +, amber −.', W - 70, H - 40, COL.dim, { at: [-60, -6], noLead: true });
}

// ======================= scene four: the ball =======================
let MODEL = null;
const kRad = () => S.k.map((m) => m * PI / 64);
const fmtK = (m) => { if (m === 0) return '0'; const g = gcd(Math.abs(m), 64); const a = m / g, b = 64 / g; return (a === 1 ? '' : a === -1 ? '−' : String(a).replace('-', '−')) + 'π' + (b === 1 ? '' : '/' + b); };
function gcd(a, b) { return b ? gcd(b, a % b) : a; }
const sph = (u, v) => [Math.cos(v) * Math.cos(u), Math.cos(v) * Math.sin(u), Math.sin(v)];
function buildBall() {
  const k = kRad(), n = S.axis === 'colour' ? L.COLOUR : L.MIDDLE;
  const ret = L.returns(k, S.fm, 64);
  let nFrames = 3, closed = false;
  if (S.run === 'on') { if (ret.arrow) { nFrames = ret.arrow; closed = true; } else nFrames = 36; }
  const list = L.subList(nFrames, S.fm);
  const opt = { n, lam: S.lam, withRead: S.mode === 'read', e: 1 - S.lam };
  const path = L.path(k, n, list, opt), mpath = L.path([k[0], -k[1], k[2]], n, list, opt);
  const ptsOf = (p) => { const pts = [p.hops.length ? p.hops[0].from : n]; for (const h of p.hops) for (let j = 1; j < h.arc.length; j++) pts.push(h.arc[j]); return pts; };
  const pts = ptsOf(path), mpts = ptsOf(mpath);
  const heat = []; let hmax = 0, hmin = Infinity;
  for (let i = 0; i < 40; i++) for (let j = 0; j < 20; j++) {
    const u0 = 2 * PI * i / 40, u1 = 2 * PI * (i + 1) / 40, v0 = PI * j / 20 - PI / 2, v1 = PI * (j + 1) / 20 - PI / 2;
    const c = sph((u0 + u1) / 2, (v0 + v1) / 2), val = L.Kb(S.lam, k, c);
    hmax = Math.max(hmax, val); hmin = Math.min(hmin, val);
    heat.push({ q: [sph(u0, v0), sph(u1, v0), sph(u1, v1), sph(u0, v1)], c, val });
  }
  const G = L.G(k), e = Math.exp(-S.h), phi = 1.5 * S.h * G;
  const ws = L.lineWeights(n, e, phi, 40);
  MODEL = { k, n, list, path, mpath, pts, mpts, heat, hmax, hmin, ret, nFrames, closed, G, Phi: L.Phi(k),
    area: S.mode === 'alone' ? L.solidAngle(pts) : null, marea: S.mode === 'alone' ? L.solidAngle(mpts) : null,
    Kb: L.Kb(S.lam, k, n), first: S.lam * G / 3, fb: L.fourBand(S.lam, k), speed: L.speed(k),
    line: { ws, phi, e, sum40: ws.slice(1).reduce((a, b) => a + b, 0), all: phi < 1e-12 ? Infinity : L.lineSum(n, e, phi) } };
  if (!isFinite(S.bt) || S.bt > list.length) S.bt = list.length;
}
function boxW(lines) { ctx.font = `${NARROW ? 11 : 12}px ui-monospace, monospace`; return Math.max(...lines.map((s) => ctx.measureText(s).width)) + 12; }
function readout(lines, x, y) {
  const fs = NARROW ? 11 : 12; ctx.font = `${fs}px ui-monospace, monospace`;
  const w = Math.max(...lines.map((s) => ctx.measureText(s).width)) + 12, h = lines.length * (fs + 4) + 8;
  ctx.fillStyle = 'rgba(17,24,22,.86)'; ctx.fillRect(x, y, w, h); ctx.strokeStyle = 'rgba(112,166,142,.35)'; ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
  ctx.fillStyle = COL.bone; ctx.textBaseline = 'top'; lines.forEach((s, i) => ctx.fillText(s, x + 6, y + 5 + i * (fs + 4))); reserve(x, y, w, h);
  return h;
}
function drawBall() {
  const M = MODEL, hs = M.path.hops, nh = hs.length;
  const i = Math.max(0, Math.min(nh - 1, Math.ceil(S.bt) - 1)), h = hs[i];
  let prod = 1; for (let j = i - (i % 15); j <= i; j++) prod *= hs[j].keep;
  const lines = [`step ${i + 1}/${nh}: about ${AXN[h.axis]}, turn ${f(h.phi, 3)}`, `keeps ${f(h.keep, 4)}  product ${f(prod, 4)}`,
    `mass K_b ${f(M.Kb, 4)}  first order ${f(M.first, 4)}`, `beat's turn Φ ${f(M.Phi, 4)}`,
    `share after frame 1, 2: ${M.Phi > 1e-12 ? f(L.share(M.k, 5), 4) + ', ' + f(L.share(M.k, 10), 4) : '—'}`];
  if (S.mode === 'alone') lines.push(`patch ${f(M.area, 4)}${S.mirror ? `  mirror ${f(M.marea, 4)}` : ''}`);
  const rh = readout(lines, 4, 4);
  const R = NARROW ? W * 0.4 : W * 0.37;
  setView([0, 0, 0], R, W / 2, NARROW ? rh + 18 + (H - rh - 18) / 2 : H / 2 + 14);
  const CX = V.cx, CY = V.cy;
  // heat
  const span = M.hmax - M.hmin;
  for (const cell of M.heat) { if (P(cell.c).d <= 0) continue; const a = span > 1e-9 ? Math.pow((cell.val - M.hmin) / span, 2) : 0; if (a < 0.03) continue; poly(cell.q, `rgba(237,233,223,${(0.26 * a).toFixed(3)})`); }
  ctx.strokeStyle = 'rgba(143,195,171,.45)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(CX, CY, R, 0, 2 * PI); ctx.stroke();
  for (let j = -2; j <= 2; j++) { let prev = null; for (let q = 0; q <= 72; q++) { const p = sph(2 * PI * q / 72, j * PI / 6), pp = P(p); if (prev && (pp.d > 0 || prev.d > 0)) { ctx.strokeStyle = 'rgba(143,195,171,.14)'; ctx.lineWidth = 0.6; ctx.beginPath(); ctx.moveTo(prev.x, prev.y); ctx.lineTo(pp.x, pp.y); ctx.stroke(); } prev = pp; } }
  // the octahedron inside the ball: its points are the three axes
  for (let a = 0; a < 6; a++) for (let b = a + 1; b < 6; b++) if (L.dot(OCTV[a], OCTV[b]) === 0) seg(OCTV[a], OCTV[b], COL.sage2, 0.9, 0.4);
  for (let a = 0; a < 3; a++) { const u = L.unit(a); seg(mul3(u, -1.08), mul3(u, 1.08), AXC[a], 1, 0.5); const q = P(mul3(u, 1.16)); ctx.font = `600 ${NARROW ? 12 : 13}px system-ui, sans-serif`; ctx.fillStyle = AXC[a]; ctx.textBaseline = 'middle'; ctx.fillText(AXN[a], q.x - 4, q.y); reserve(q.x - 6, q.y - 8, 14, 16); }
  // patch
  if (S.patch && S.mode === 'alone' && M.area !== null) {
    const ap = L.loopApex(M.pts.map((p) => mul3(p, 1 / (Math.hypot(...p) || 1))));
    const al = M.closed && S.run === 'on' ? 0.2 : 0.09, fill = M.area >= 0 ? `rgba(140,190,230,${al})` : `rgba(212,154,54,${al})`;
    const nrm = (p) => mul3(p, 1 / Math.hypot(...p)); const loop = M.pts.concat([M.pts[0]]);
    for (let q = 1; q < loop.length; q++) for (let s = 0; s < 6; s++) {
      const r0 = s / 6, r1 = (s + 1) / 6, a = loop[q - 1], b = loop[q];
      if (P(nrm(lerp3(ap, lerp3(a, b, 0.5), (r0 + r1) / 2))).d < -0.05) continue;
      poly([nrm(lerp3(ap, a, r0)), nrm(lerp3(ap, a, r1)), nrm(lerp3(ap, b, r1)), nrm(lerp3(ap, b, r0))], fill);
    }
  }
  const drawPath = (path, t, ghost) => {
    const hs2 = path.hops, tt = Math.min(t, hs2.length);
    for (let q = 0; q < hs2.length && q < tt; q++) {
      const hp = hs2[q], fr = Math.min(1, tt - q), last = Math.max(1, Math.round(fr * (hp.arc.length - 1))), c = AXC[hp.axis];
      if (Math.abs(hp.phi) > 1e-12) {
        ctx.setLineDash(ghost ? [5, 4] : []);
        for (let j = 1; j <= last; j++) { const a = P(hp.arc[j - 1]), b = P(hp.arc[j]); const back = (a.d + b.d) / 2 < 0 && Math.hypot(...hp.arc[j]) > 0.98; ctx.strokeStyle = c; ctx.lineWidth = ghost ? 1.6 : 2.6; ctx.globalAlpha = (ghost ? 0.42 : 1) * (back ? 0.35 : 1); ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); }
        ctx.setLineDash([]); ctx.globalAlpha = ghost ? 0.42 : 1;
        if (fr >= 1 && hs2.length <= 48) { const a = P(hp.arc[hp.arc.length - 3]), b = P(hp.arc[hp.arc.length - 1]); head2d(a.x, a.y, b.x, b.y, c, ghost ? 6 : 7.5); }
        if (!ghost && fr >= 1 && hs2.length <= 48) seg(hp.from, hp.to, COL.bone, 1, 0.7, [2, 3]);
        ctx.globalAlpha = 1;
      }
      if (S.mode === 'read' && fr >= 1 && Math.hypot(...add3(hp.to, mul3(hp.read, -1))) > 1e-6) seg(hp.to, hp.read, COL.bone, 1.2, ghost ? 0.4 : 0.9, [1.5, 3]);
    }
  };
  if (S.mirror) drawPath(M.mpath, Infinity, true);
  drawPath(M.path, S.bt, false);
  // the reads' axes
  const n = M.n, pn = P(n), other = S.axis === 'colour' ? L.MIDDLE : L.COLOUR, po = P(other);
  ctx.strokeStyle = 'rgba(237,233,223,.35)'; ctx.setLineDash([2, 4]); ctx.beginPath(); ctx.moveTo(CX, CY); ctx.lineTo(po.x, po.y); ctx.stroke(); ctx.setLineDash([]);
  dot3(other, 3.5, COL.bone, 0.45);
  ctx.strokeStyle = COL.bone; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(CX, CY); ctx.lineTo(pn.x, pn.y); ctx.stroke();
  ctx.fillStyle = COL.bone; ctx.beginPath(); ctx.arc(pn.x, pn.y, 5.5, 0, 2 * PI); ctx.fill(); ctx.strokeStyle = COL.ground; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(pn.x, pn.y, 2.5, 0, 2 * PI); ctx.stroke();
  // tip
  const tt = Math.max(0, Math.min(S.bt, nh)); let tip;
  if (tt >= nh) tip = hs[nh - 1].read; else { const q = Math.min(Math.floor(tt), nh - 1), hp = hs[q]; tip = hp.arc[Math.round((tt - q) * (hp.arc.length - 1))]; }
  const pt = dot3(tip, 4.5, COL.amber, 1);
  // sentences beside what they name
  say('The read looks here. It keeps what points this way.', pn.x, pn.y, COL.bone);
  const first = hs.find((hp) => Math.abs(hp.phi) > 1e-9);
  if (first) { const m = P(first.arc[12]); say(`Each arc turns about one axis of the octahedron.`, m.x, m.y, AXC[first.axis]); }
  if (S.run === 'on' && S.mode === 'alone') {
    const cen = L.CENSUS.find((c) => Math.abs(c.k[0] - M.k[0]) + Math.abs(c.k[1] - M.k[1]) + Math.abs(c.k[2] - M.k[2]) < 1e-12);
    say(M.closed ? `Back after ${M.ret.arrow} frame${M.ret.arrow === 1 ? '' : 's'}. With its sign, after ${M.ret.wave}.` : `Not back within ${M.nFrames} frames.`, pt.x, pt.y, COL.amber);
    if (cen && !M.closed) say(`The census counts ${cen.P}, one frame again and again.`, pt.x, pt.y + 30, COL.dim);
  } else if (S.mode === 'read') say('After each step the read pulls the arrow back.', pt.x, pt.y, COL.amber);
  else say('Fifteen steps make a beat.', pt.x, pt.y, COL.amber);
  if (S.mirror) { const g = M.mpath.hops.find((hp) => Math.abs(hp.phi) > 1e-9); if (g) { const m = P(g.arc[20]); say('Dashed: the mirror, its y wave flipped.', m.x, m.y, COL.dim); } }
  if (S.patch && S.mode === 'alone') say('Shaded patch: drawn from the path; no theorem on the record names it.', CX - R * 0.7, CY + R * 0.85, COL.amber);
  const hot = M.heat.reduce((a, b) => (b.val > a.val && P(b.c).d > 0.3 ? b : a), M.heat[0]);
  if (M.hmax - M.hmin > 1e-6) { const q = P(hot.c); say('Bright: where a read takes most from this pattern.', q.x, q.y, COL.dim); }
}
function drawBars() {
  const d = MODEL.line, w = bars.width / DPR, h = 150;
  bctx.setTransform(DPR, 0, 0, DPR, 0, 0); bctx.fillStyle = COL.ground; bctx.fillRect(0, 0, w, h);
  bctx.font = '12px system-ui, sans-serif'; bctx.fillStyle = COL.bone; bctx.textBaseline = 'top';
  bctx.fillText('One line of a loop, read once a beat: c(t) comes back.', 6, 2);
  bctx.fillStyle = COL.dim; bctx.fillText('Not light\'s price or the electron\'s: those are device reads.', 6, 18);
  const top = 40, bot = h - 18, mid = (top + bot) / 2, half = (bot - top) / 2;
  bctx.strokeStyle = 'rgba(143,195,171,.35)'; bctx.beginPath(); bctx.moveTo(30, mid); bctx.lineTo(w - 4, mid); bctx.stroke();
  bctx.font = '11px system-ui, sans-serif'; bctx.fillStyle = COL.dim; bctx.textBaseline = 'middle'; bctx.fillText('+1', 4, top); bctx.fillText('0', 12, mid); bctx.fillText('−1', 6, bot);
  const bw = (w - 36) / 40;
  for (let t = 1; t <= 40; t++) { const v = d.ws[t], x = 32 + (t - 1) * bw; bctx.fillStyle = v >= 0 ? COL.sage2 : COL.amber; const y1 = mid - v * half; bctx.fillRect(x, Math.min(mid, y1), Math.max(1, bw - 2), Math.abs(y1 - mid)); }
  bctx.textBaseline = 'bottom'; bctx.fillStyle = COL.dim; bctx.fillText(`t = 1 to 40 beats. Sum ${f(d.sum40, 3)}. All beats: ${isFinite(d.all) ? f(d.all, 2) : 'never fades'}.`, 32, h - 1);
}

// ---------------- render and controls ----------------
function render() {
  placed = [];
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0); ctx.fillStyle = COL.ground; ctx.fillRect(0, 0, W, H);
  if (S.scene === 'cell') drawCell(); else if (S.scene === 'oct') drawOct(); else if (S.scene === 'nodes') drawNodes(); else { drawBall(); drawBars(); }
}
function updatePanel() {
  for (const el of document.querySelectorAll('[data-for]')) el.style.display = el.dataset.for.split(' ').includes(S.scene) ? '' : 'none';
  const on = (sel, test) => document.querySelectorAll(sel).forEach((b) => b.classList.toggle('on', test(b)));
  on('#tabs button', (b) => b.dataset.scene === S.scene);
  on('#wayChips button', (b) => b.dataset.way === S.wayName);
  on('#readChips button', (b) => b.dataset.read === S.readAxis);
  on('#nodeChips button', (b) => b.dataset.cls === S.nodeCls);
  $('every').classList.toggle('on', S.every); $('solids').classList.toggle('on', S.solids); $('down').classList.toggle('on', S.down);
  const ball = S.scene === 'ball';
  $('stepnum').textContent = ball ? `step ${Math.min(Math.ceil(S.bt), MODEL.list.length)} of ${MODEL.list.length}` : `step ${tInt()} of 15`;
  $('play').textContent = S.playing ? 'pause' : 'play';
  // ball panel
  ['kx', 'ky', 'kz'].forEach((id, a) => { $(id).value = S.k[a]; $('o' + id).textContent = fmtK(S.k[a]); });
  $('lam').value = Math.round(S.lam * 1000); $('olam').textContent = 'λ = ' + f(S.lam, 3);
  $('h').value = Math.round(S.h * 1000); $('oh').textContent = f(S.h, 3);
  on('#pats button', (b) => b.dataset.id === S.pat); on('#axisChips button', (b) => b.dataset.ax === S.axis); on('#modeChips button', (b) => b.dataset.mode === S.mode);
  on('#runChips button', (b) => b.dataset.run === S.run); on('#frameChips button', (b) => b.dataset.fm === S.fm);
  for (const key of ['mirror', 'patch', 'hull']) $(key).classList.toggle('on', S[key]);
  if (ball) ballTable(); else wayTable();
}
function wayTable() {
  const rows = ['<tr><th>step</th><th>frame</th><th>axis</th><th>size</th><th>way</th><th>place (half-cells)</th><th>kind</th></tr>'];
  for (let i = 1; i <= 15; i++) { const [a, n, sg] = L.wayList(WAY.list, WAY.mask)[i - 1]; const q = WAY.places[i]; rows.push(`<tr><td>${i}</td><td>${Math.floor((i - 1) / 5) + 1}</td><td style="color:${AXC[a]}">${AXN[a]}</td><td>${n}</td><td>${sg > 0 ? '+' : '−'}${AXN[a]}</td><td>(${q.join(', ')})</td><td style="text-align:left">${L.placeKind(q)}</td></tr>`); }
  $('tbl').innerHTML = rows.join('');
}
function ballTable() {
  const M = MODEL, hs = M.path.hops, rows = ['<tr><th>#</th><th>frame</th><th>axis</th><th>size</th><th>turn</th><th>chord</th><th>chord²/4</th><th>leak</th><th>keep</th></tr>'];
  hs.slice(0, 60).forEach((h, i) => rows.push(`<tr><td>${i + 1}</td><td>${Math.floor(i / 5) + 1}</td><td style="color:${AXC[h.axis]}">${AXN[h.axis]}</td><td>${h.size}</td><td>${f(h.phi, 4)}</td><td>${f(h.chord, 4)}</td><td>${f(h.chord * h.chord / 4, 4)}</td><td>${f(h.leakRead, 4)}</td><td>${f(h.keep, 4)}</td></tr>`));
  $('tbl').innerHTML = rows.join('');
}
function refresh() { buildWay(); buildBall(); updatePanel(); render(); }

document.querySelectorAll('#tabs button').forEach((b) => b.onclick = () => { S.scene = b.dataset.scene; S.playing = false; updatePanel(); render(); });
document.querySelectorAll('#wayChips button').forEach((b) => b.onclick = () => {
  S.wayName = b.dataset.way;
  if (S.wayName === 'forward' || S.wayName === 'reverse') S.mask = L.FWD; else S.mask = Math.floor(Math.random() * (1 << 15));
  refresh();
});
document.querySelectorAll('#readChips button').forEach((b) => b.onclick = () => { S.readAxis = b.dataset.read; updatePanel(); render(); });
document.querySelectorAll('#nodeChips button').forEach((b) => b.onclick = () => { S.nodeCls = b.dataset.cls; updatePanel(); render(); });
$('every').onclick = () => { S.every = !S.every; if (S.every) S.down = false; updatePanel(); render(); };
$('solids').onclick = () => { S.solids = !S.solids; updatePanel(); render(); };
let tween = null;
$('down').onclick = () => {
  S.down = !S.down; if (S.down) { S.every = false; S.wayName = 'forward'; S.mask = L.FWD; buildWay(); }
  const v = S.views.cell, from = { yaw: v.yaw, pitch: v.pitch }, to = S.down ? DOWN : { yaw: -0.62, pitch: 0.32 };
  tween = { from, to, t0: performance.now() }; requestAnimationFrame(stepTween); updatePanel();
};
function stepTween(ts) {
  if (!tween) return; const a = Math.min(1, (ts - tween.t0) / 800), e = a * a * (3 - 2 * a);
  let dy = tween.to.yaw - tween.from.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy));
  S.views.cell.yaw = tween.from.yaw + dy * e; S.views.cell.pitch = tween.from.pitch + (tween.to.pitch - tween.from.pitch) * e;
  render(); if (a < 1) requestAnimationFrame(stepTween); else tween = null;
}
const nSteps = () => (S.scene === 'ball' ? MODEL.list.length : 15);
const getT = () => (S.scene === 'ball' ? S.bt : S.t), setT = (v) => { if (S.scene === 'ball') S.bt = v; else S.t = v; };
$('back').onclick = () => { S.playing = false; setT(Math.max(0, Math.ceil(getT() - 1e-9) - 1)); updatePanel(); render(); };
$('fwd').onclick = () => { S.playing = false; const n = nSteps(); setT(getT() >= n ? 0 : Math.floor(getT() + 1e-9) + 1); updatePanel(); render(); };
let lastTs = null;
$('play').onclick = () => { if (S.playing) S.playing = false; else { if (getT() >= nSteps()) setT(0); S.playing = true; lastTs = null; requestAnimationFrame(tick); } updatePanel(); };
function tick(ts) {
  if (!S.playing) return;
  if (lastTs !== null) setT(getT() + (ts - lastTs) / 1000 * (S.scene === 'ball' ? (nSteps() > 30 ? 5 : 1.8) : 1.4));
  lastTs = ts;
  if (getT() >= nSteps()) { setT(nSteps()); S.playing = false; }
  updatePanel(); render(); if (S.playing) requestAnimationFrame(tick);
}
// the ball's controls
const pats = $('pats');
PATTERNS().forEach((p) => { const b = document.createElement('button'); b.textContent = p.name; b.dataset.id = p.id; b.onclick = () => { S.k = p.k.slice(); S.pat = p.id; if (p.P) { S.run = 'on'; S.fm = 'repeat'; S.mode = 'alone'; } S.bt = Infinity; refresh(); }; pats.appendChild(b); });
['kx', 'ky', 'kz'].forEach((id, a) => $(id).oninput = () => { S.k[a] = parseInt($(id).value, 10); S.pat = null; S.bt = Infinity; refresh(); });
$('lam').oninput = () => { S.lam = parseInt($('lam').value, 10) / 1000; refresh(); };
$('h').oninput = () => { S.h = parseInt($('h').value, 10) / 1000; refresh(); };
const chips = (id, key, attr) => document.querySelectorAll(`#${id} button`).forEach((b) => b.onclick = () => { S[key] = b.dataset[attr]; S.bt = Infinity; refresh(); });
chips('axisChips', 'axis', 'ax'); chips('modeChips', 'mode', 'mode'); chips('runChips', 'run', 'run'); chips('frameChips', 'fm', 'fm');
for (const key of ['mirror', 'patch', 'hull']) $(key).onclick = () => { S[key] = !S[key]; refresh(); };
// drag to turn
let drag = null;
cv.addEventListener('pointerdown', (e) => { const v = S.views[S.scene]; drag = { x: e.clientX, y: e.clientY, yaw: v.yaw, pitch: v.pitch }; cv.setPointerCapture(e.pointerId); });
cv.addEventListener('pointermove', (e) => { if (!drag) return; const v = S.views[S.scene]; v.yaw = drag.yaw + (e.clientX - drag.x) * 0.01; v.pitch = Math.max(-1.5, Math.min(1.5, drag.pitch + (e.clientY - drag.y) * 0.01)); render(); });
const end = () => { drag = null; }; cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end);
window.addEventListener('resize', () => { layout(); render(); });
layout(); refresh();
})();
