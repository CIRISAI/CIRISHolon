// The ice page's own arithmetic, with no page in it (engine/kernel/briefs/PAGE.md). index.html draws what this
// file returns; smoke.mjs runs this file on the same module with no browser. The module is the coarse clock,
// kernel_s5t.wasm (engine/kernel/briefs/CLOCK.md): this file makes its calls and reads its memory, and computes
// no heat of its own.

// The scene. WATER is the clock's declared row (CLOCK.md section 2): real water's values near melting, in round
// numbers. The wall is held 20 K under melting and the water starts 4 K over it.
export const WATER = [115.0, 14.0, 6.0, 0.0375, 0.075, 273.0];
export const T_WALL = 253.0, T_WATER = 277.0;
export const FO = 1 / 12, KZ = 0.5625;
export const P = 3, N = 27;                      // the view: 27 composites a side
export const ROWS = 9;                           // the rows the page draws unless asked for all 27
export const F_MIN = 11, F_MAX = 24;             // at level 24 the view is the whole cube
export const WIDEN_AT = 12;                      // the view widens when the bottom row holds this much ice
// The cube (SPEC_S5.md Amendment 26 item 9): 3^26 stacks a side, a stack 6.210328 angstrom.
export const STACK_M = 6.210328e-10;
export const CUBE_M = 3 ** 26 * STACK_M;
export const ALPHA_S = WATER[0] * 1e-8;          // 115 angstrom^2/ps in m^2/s
// The clock's memory (CLOCK.md B1): the finest block's cells, 16 bytes each, h an i64 at 0.
export const CFIN5 = 0x22E1000;
export const TWO40 = 1099511627776;

// The view's address: a stack at the cube's corner, so that at every level the view's x- side is the cold face
// and its y- and z- sides are the cube's own faces, which pass no heat. The scene is the same along y and z, so
// those two sides are exact; the view's y+ and z+ sides face composites 27 times larger. The page draws the
// layer at the z- face, from the y- face up: the rows farthest from the larger composites.
export const ADDRESS = [4n, 4n, 0n];

export const edge = (f) => 3 ** (f - 1) * STACK_M;                       // a composite of level f, in metres
export const tickSeconds = (f) => FO * edge(f) * edge(f) / ALPHA_S;      // one tick of level f, in seconds
export const leavesAt = (f) => N ** 3 + 26 * (27 - f - P);               // composites computed (CLOCK.md B8)

// erf by its series, good to the last bit shown here for the arguments this page meets (under 2.5).
export function erf(x) {
  let t = x, s = x;
  for (let n = 1; n < 120; n++) { t *= (-x * x) / n; s += t / (2 * n + 1); }
  return 2 / Math.sqrt(Math.PI) * s;
}

// Neumann's solution for a half space of liquid freezing from a held wall: the ice edge stands at
// 2 lambda sqrt(alpha_s t), lambda the root of
//   lambda sqrt(pi) = St_s e^(-lambda^2) / erf(lambda) - (St_l / nu) e^(-(lambda nu)^2) / erfc(lambda nu),
// St_s = c_s (T_m - T_wall) / ell, St_l = c_l (T_water - T_m) / ell, nu = sqrt(alpha_s / alpha_l).
export function neumannLambda(row = WATER, tWall = T_WALL, tWater = T_WATER) {
  const [als, all, ell, cs, cl, tm] = row;
  const stS = cs * (tm - tWall) / ell, stL = cl * (tWater - tm) / ell, nu = Math.sqrt(als / all);
  const g = (l) => stS * Math.exp(-l * l) / erf(l) - stL / nu * Math.exp(-((l * nu) ** 2)) / (1 - erf(l * nu)) - l * Math.sqrt(Math.PI);
  let lo = 1e-6, hi = 1;
  for (let i = 0; i < 200; i++) { const m = (lo + hi) / 2; if (g(m) > 0) lo = m; else hi = m; }
  return (lo + hi) / 2;
}

// The ice of a composite from its energy, as the kernel's c_ice reads it (CLOCK.md B10).
export const iceOf = (u, ell = WATER[2]) => (u <= 0 ? 1 : u >= ell ? 0 : 1 - u / ell);

// One scene on one instance of the module.
export class Scene {
  constructor(exports) {
    this.X = exports;
    this.f = F_MIN;
    this.units = 0n;        // the water's time in ticks of level F_MIN: a tick of level f is 9^(f - F_MIN) of them
    this.lambda = neumannLambda();
    this.u = new Float64Array(N * N);
  }
  begin(f = F_MIN) {
    const X = this.X, a = ADDRESS;
    if (X.c_law(...WATER) !== 1) throw new Error('the clock refused the row');
    const leaves = X.c_begin(a[0], a[1], a[2], f, P, FO, KZ, X.c_u(T_WATER));
    if (leaves !== leavesAt(f)) throw new Error('the clock refused the scene');
    if (X.c_face(0, 1, X.c_u(T_WALL)) !== 0) throw new Error('the clock refused the cold face');
    this.f = f;
    this.units = 0n;
    return leaves;
  }
  tick(n) {
    if (n <= 0) return;
    this.X.c_tick(BigInt(n));
    this.units += BigInt(n) * 9n ** BigInt(this.f - F_MIN);
  }
  // The view at another level, around the same address. The kernel settles every level, hands the ice up or down
  // and keeps the ledger (CLOCK.md B9). Returns whether it moved.
  place(f) {
    if (f < F_MIN || f > F_MAX || f === this.f) return false;
    const a = ADDRESS;
    if (this.X.c_place(a[0], a[1], a[2], f, P) !== leavesAt(f)) return false;
    this.f = f;
    return true;
  }
  get seconds() { return Number(this.units) * tickSeconds(F_MIN); }
  get neumannComposites() { return 2 * this.lambda * Math.sqrt(ALPHA_S * this.seconds) / edge(this.f); }
  // The layer of the view at the cube's z- face, read from the module's memory: u in kJ/mol a molecule for each
  // of its 27 x 27 composites (row 0 at the y- face), the ice of row 0 in composites, and the part of the layer
  // that is ice.
  slice() {
    const d = new DataView(this.X.memory.buffer), jz = 0, mid = 0;
    let rowIce = 0, sliceIce = 0;
    for (let jy = 0; jy < N; jy++) {
      for (let jx = 0; jx < N; jx++) {
        const u = Number(d.getBigInt64(CFIN5 + 16 * ((jz * N + jy) * N + jx), true)) / TWO40;
        this.u[jy * N + jx] = u;
        const ice = iceOf(u);
        sliceIce += ice;
        if (jy === mid) rowIce += ice;
      }
    }
    return { u: this.u, rowIce, sliceIce: sliceIce / (N * N) };
  }
  // Whether the view widens now, given what slice() returned, and the widening: one level up.
  widens(s) {
    return this.f < F_MAX && s.rowIce > WIDEN_AT;
  }
  widen() { return this.place(this.f + 1); }
  get done() { return this.f === F_MAX; }
}

// How many ticks a frame takes. speed is the water's seconds a wall second, or Infinity for all the machine
// gives; dtWall the wall seconds since the last frame; usTick the measured microseconds a tick; carry the part
// of a tick left over from the frame before. A frame spends at most budgetMs computing.
export function ticksFor(speed, dtWall, f, usTick, carry, budgetMs = 12) {
  const most = Math.max(1, Math.floor(budgetMs * 1000 / Math.max(usTick, 1)));
  if (!Number.isFinite(speed)) return { n: most, carry: 0, capped: false };
  const want = speed * dtWall / tickSeconds(f) + carry;
  const n = Math.min(Math.floor(want), most);
  return { n, carry: n < Math.floor(want) ? 0 : want - n, capped: n < Math.floor(want) };
}

// One frame of the page: the ticks it takes, the widening, and whether the run has ended. meter holds the
// measured microseconds a tick (usTick), the water's seconds a wall second (speed) and the part of a tick carried
// over (carry). o.speed is the speed asked for, o.auto whether the view widens by itself, o.dtWall the wall
// seconds since the last frame, o.now the wall clock in milliseconds.
export function frame(scene, meter, o) {
  const k = ticksFor(o.speed, o.dtWall, scene.f, meter.usTick || 300, meter.carry || 0);
  meter.carry = k.carry;
  if (k.n > 0) {
    const t0 = o.now();
    scene.tick(k.n);
    const us = (o.now() - t0) * 1000 / k.n;
    meter.usTick = meter.usTick ? meter.usTick * 0.9 + us * 0.1 : us;
  }
  const rate = k.n * tickSeconds(scene.f) / o.dtWall;
  meter.speed = meter.speed ? meter.speed * 0.9 + rate * 0.1 : rate;
  let s = scene.slice(), widened = false;
  if (o.auto && scene.widens(s)) {
    widened = scene.widen();
    meter.speed = 0; meter.carry = 0;
    s = scene.slice();
  }
  return { s, ticks: k.n, widened, ended: scene.done && s.sliceIce > 0.999 };
}

// A composite's colour from its energy: ice from pale blue to white as it cools, the freezing band between,
// liquid from mid blue to deep blue as it warms.
const WARM = [13, 44, 104], MELT = [28, 78, 150], ICE0 = [150, 205, 236], ICE1 = [246, 251, 255];
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
export function colour(u) {
  const [, , ell, cs, cl, tm] = WATER;
  if (u >= ell) return mix(MELT, WARM, Math.min(1, (u - ell) / (cl * (T_WATER - tm))));
  if (u > 0) return mix(ICE0, MELT, u / ell);
  return mix(ICE0, ICE1, Math.min(1, -u / (cs * (tm - T_WALL))));
}

const u8 = (v) => Math.max(0, Math.min(255, Math.round(v)));
export const css = (c) => 'rgb(' + u8(c[0]) + ',' + u8(c[1]) + ',' + u8(c[2]) + ')';

// The picture, drawn through g: a canvas's 2D context, or anything with its calls. width is the canvas's width
// in its own pixels and rows how many rows are drawn, from the cube's floor up. Column 0 is at the cold face on
// the left and row 0 at the floor, at the bottom. The dashed line is Neumann's edge.
const PAD = 44, TOP = 8;
const side = (width) => (width - PAD - 8) / N;
export const pictureHeight = (rows, width = 1080) => Math.round(TOP + rows * side(width) + 36);
export function paint(g, scene, s, rows, width = 1080) {
  const S = side(width), H = pictureHeight(rows, width);
  g.fillStyle = '#07101f'; g.fillRect(0, 0, width, H);
  for (let jy = 0; jy < rows; jy++) {
    for (let jx = 0; jx < N; jx++) {
      g.fillStyle = css(colour(s.u[jy * N + jx]));
      g.fillRect(PAD + jx * S, TOP + (rows - 1 - jy) * S, S - 1.5, S - 1.5);
    }
  }
  g.fillStyle = '#f6fbff'; g.fillRect(PAD - 14, TOP, 8, rows * S - 1.5);
  g.fillStyle = '#93a6c1'; g.font = '21px system-ui, sans-serif'; g.textAlign = 'center';
  g.save(); g.translate(18, TOP + rows * S / 2); g.rotate(-Math.PI / 2); g.fillText('the cold face', 0, 0); g.restore();
  g.fillStyle = '#3a4d6d'; g.fillRect(PAD, TOP + rows * S + 4, N * S - 1.5, 3);
  g.fillStyle = '#93a6c1'; g.fillText('the floor of the cube', PAD + N * S / 2, TOP + rows * S + 28);
  if (scene.units > 0n) {
    const px = PAD + Math.min(N, scene.neumannComposites) * S;
    g.strokeStyle = '#ffb454'; g.lineWidth = 3; g.setLineDash([14, 10]);
    g.beginPath(); g.moveTo(px, TOP); g.lineTo(px, TOP + rows * S); g.stroke(); g.setLineDash([]);
  }
}

// The page's words for a length, a time and a speed.
const group = (s) => s.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
export function fmtLength(m) {
  if (m < 1e-3) return (m * 1e6).toFixed(m < 1e-4 ? 1 : 0) + ' \u00b5m';
  if (m < 1) return (m * 1e3).toFixed(m < 0.01 ? 2 : 1) + ' mm';
  if (m < 1000) return m.toFixed(m < 10 ? 2 : 1) + ' m';
  return group(m.toFixed(1)) + ' m';
}
const YEAR = 365.25 * 86400;
export function fmtDuration(s) {
  if (s < 1e-3) return (s * 1e6).toFixed(1) + ' \u00b5s';
  if (s < 1) return (s * 1e3).toFixed(s < 0.01 ? 2 : 1) + ' ms';
  if (s < 120) return s.toFixed(s < 10 ? 2 : 1) + ' s';
  if (s < 7200) return (s / 60).toFixed(1) + ' min';
  if (s < 172800) return (s / 3600).toFixed(1) + ' h';
  if (s < 2 * YEAR) return (s / 86400).toFixed(1) + ' days';
  const y = s / YEAR;
  return group(y.toFixed(y < 100 ? 1 : 0)) + ' years';
}
export function fmtSpeed(r) {
  if (!(r > 0)) return '';
  if (r >= 1) return group(r >= 100 ? String(Math.round(r)) : r.toFixed(r >= 10 ? 0 : 1)) + ' \u00d7 real time';
  const inv = 1 / r;
  return '1/' + group(inv >= 100 ? String(Math.round(inv)) : inv.toFixed(inv >= 10 ? 0 : 1)) + ' of real time';
}

// Every line of text the page shows that changes, by the id of the element that holds it. ended is what frame()
// returned.
export function readout(scene, s, meter, ended = false) {
  const X = scene.X, f = scene.f, a = edge(f);
  const xn = scene.neumannComposites;
  return {
    phys: fmtDuration(scene.seconds),
    speed: fmtSpeed(meter.speed),
    tick: fmtDuration(tickSeconds(f)),
    cost: meter.usTick > 0 ? meter.usTick.toFixed(0) + ' \u00b5s a tick' : '',
    front: s.rowIce.toFixed(2) + ' blocks, ' + fmtLength(s.rowIce * a),
    neu: xn.toFixed(2) + ' blocks, ' + fmtLength(xn * a),
    apart: Math.abs(s.rowIce - xn).toFixed(2) + ' blocks',
    lev: f + ' of 27',
    edge: fmtLength(a),
    view: fmtLength(N * a) + ' across',
    leaves: group(String(X.c_leaves())) + ' blocks, ' + (27 - f - P) + ' sizes above the view',
    capl: 'The front layer of the view, ' + fmtLength(N * a) + ' across.',
    capr: group(String(X.c_ticks())) + ' ticks',
    lvlo: fmtLength(N * a),
    done: ended ? 'The whole cube is ice. It took ' + fmtDuration(scene.seconds) + ' of the water\u2019s time.' : '',
  };
}
