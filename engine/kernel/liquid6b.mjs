// The rows of the pressed liquid (briefs/PRESSED.md, P2): the density of every liquid walk, with its error, by the
// height of its slab. readings6b.mjs hands over the means of the walks. The least squares by which both files fit
// stand here as well, `least` and `inverseOf`. It walks nothing.
//
// The waters of a slab fill a height, which their number, their area and their density give. The gap between the two
// walls is less than that by a thickness that the walls hide. It is one smooth function of pressure and temperature,
// the same for thin slabs and thick ones. No walk reads it alone, so it is fitted together with the liquid's volume
// over the join, by all walks at once. Beside the gap stands the density in the middle half of a slab, with an error
// of its own for the layers that a wall sets up.
//
// The volume over the join is v = v5 − vj (C2 y^2 + C3 y^3), y = ln(1 + (p − pj)/1 GPa). v5 is the volume by the
// present water's function, which is carried on over the join pj, and vj is v5 there. C2 and C3 are polynomials in
// T0/T, or none. `formsOf` says which form is taken.
import { readFileSync } from 'node:fs';

export const sum = (v) => v.reduce((s, x) => s + x, 0), mean = (v) => sum(v) / v.length;
export const dot = (a, b) => a.reduce((s, x, i) => s + (x * b[i]), 0);

// ---- least squares ------------------------------------------------------------------------------------------------
// A X = B by elimination, the largest pivot of a column first
function solved(A, B) {
  const M = A.map((row, i) => [...row, ...B[i]]), n = A.length;
  for (let k = 0; k < n; k++) {
    const p = M.reduce((best, row, i) => (i > k && Math.abs(row[k]) > Math.abs(M[best][k]) ? i : best), k);
    [M[k], M[p]] = [M[p], M[k]];
    M[k] = M[k].map((x) => x / M[k][k]);
    M.forEach((row, i) => { if (i !== k) M[i] = row.map((x, j) => x - (row[k] * M[k][j])); });
  }
  return M.map((row) => row.slice(n));
}
// The numbers that make the squares of `miss` least, from `start` on: steps of Gauss and Newton, damped where a step
// makes them grow. `size` is each number's own measure. J holds how the misses go with each number, in its measure
export function least(miss, start, size) {
  const moved = (x, k, by) => miss(x.map((v, i) => (i === k ? v + (by * size[k]) : v)));
  const slopes = (x) => x.map((_, k) => {
    const [up, down] = [moved(x, k, 1e-5), moved(x, k, -1e-5)];
    return up.map((v, i) => (v - down[i]) / 2e-5);
  });
  let [x, r, damp] = [start, miss(start), 1e-3];
  for (let turn = 0; turn < 60; turn++) {
    const J = slopes(x), A = J.map((a, i) => J.map((b, k) => dot(a, b) + (i === k ? damp : 0)));
    const by = solved(A, J.map((a) => [-dot(a, r)])), next = x.map((v, i) => v + (size[i] * by[i][0]));
    const s = miss(next);
    if (dot(s, s) < dot(r, r)) { [x, r] = [next, s]; damp /= 10; } else damp *= 10;
  }
  return { x, r, J: slopes(x) };
}
// The inverse of J's products: the squares of the errors of a fit's numbers, each in its own measure, and beside them
// how two of the numbers move together
export const inverseOf = (J) => solved(J.map((a) => J.map((b) => dot(a, b))),
  J.map((_, i) => J.map((__, j) => (i === j ? 1 : 0))));

// ---- the present water's function ---------------------------------------------------------------------------------
const { fluid: F, readings } = JSON.parse(readFileSync(new URL('live5h/own/sheet5v.json', import.meta.url), 'utf8'));
// the join, Pa: the highest pressure that the present water's walks read
export const JOIN = Number((1e6 * Math.max(...readings.filter(({ what }) => what === 'W1 p, MPa')
  .map((x) => x.read))).toFixed(2));
const PJ = JOIN / 1e9;
// The pressure, Pa, its slope with the density, and the entropy, J/kg/K, at rho kg/m3 and T. The function is a sum of
// terms n d^i t^j e^(−d^c), d = rho/rho1 and t = T0/T, beside the ideal gas's part
function state(rho, T) {
  const d = rho / F.rho1, t = F.T0 / T, RT = F.Rg * T;
  let [a, p, q, u] = [0, 1, 0, 3];
  F.terms.forEach(([i, j, c], k) => {
    const dc = c > 0 ? d ** c : 0, b = F.n[k] * (d ** i) * (t ** j) * Math.exp(-dc), y = i - (c * dc);
    a += b; p += b * y; q += b * ((y * y) - (c * c * dc)); u += b * j;
  });
  return { p: rho * RT * p, slope: RT * (p + q), s: F.Rg * (u - a - Math.log(rho) + (3 * Math.log(T))) };
}
// the density, kg/m3, at p GPa and T, by Newton's steps
function densityOf(p, T) {
  let rho = 1100;
  for (let turn = 0; turn < 60; turn++) {
    const at = state(rho, T), by = (at.p - (1e9 * p)) / at.slope;
    rho -= by;
    if (Math.abs(by) < 1e-11 * rho) return rho;
  }
  throw new Error(`the present function has no density at ${p} GPa and ${T} K`);
}
// the volume by it, cm3/g. A place is solved once
const known = new Map();
function v5(p, T) {
  const at = `${p} ${T}`;
  if (!known.has(at)) known.set(at, 1000 / densityOf(p, T));
  return known.get(at);
}

// ---- the liquid over the join -------------------------------------------------------------------------------------
// the forms that are asked: the degrees of C2 and of C3 in T0/T − MIDDLE, and −1 where there is none
const FORMS = [[-1, -1], [0, -1], [1, -1], [2, -1], [0, 0], [1, 0], [1, 1], [2, 0]], MIDDLE = 1.2;
// the volume of a form, cm3/g, by its numbers x: C2's first, then C3's
function volume([d2, d3], x, p, T) {
  const y = Math.log(1 + Math.max(0, p - PJ)), t = (F.T0 / T) - MIDDLE;
  const C = (from, d) => { let s = 0; for (let i = d; i >= 0; i--) s = (s * t) + x[from + i]; return s; };
  return v5(p, T) - (v5(PJ, T) * ((y * y * C(0, d2)) + (y * y * y * C(d2 + 1, d3))));
}
// the thickness that the walls hide, angstrom, is a sum of five terms, each a number times one of these
const hidden = (p, T) => { const l = Math.log(p), t = (T - 450) / 150; return [1, l, l * l, t, t * l]; };
// the errors that no walk is without: of a gap, angstrom, and of the density in a middle half, a share of it
const GAP = 0.05, LAYERS = 0.012;

// A form fitted to the walks. x holds its k numbers and then the walls' five. `left` is what it misses the readings
// by where each is left out of the fit, in their errors. `law` gives the density at a walk's place, and its slope
// with the pressure, and `open` the error of the hidden thickness
function fitted(form, walks) {
  const k = form[0] + form[1] + 2, density = (x, p, T) => 1 / volume(form, x, p, T);
  const law = (x, { T, push: [p] }) => {
    const rho = density(x, p, T);
    return [rho, (density(x, 1.01 * p, T) - rho) / (0.01 * p)];
  };
  const miss = (x) => walks.flatMap((w) => {
    const { T, room, push: [p, dp], middle: [m, dm], gap: [h, dh] } = w, [rho, by] = law(x, w);
    const gap = (room / rho) - dot(x.slice(k), hidden(p, T));
    return [(h - gap) / Math.hypot(dh, GAP, (room / (rho * rho)) * by * dp),
      (m - rho) / Math.hypot(dm, LAYERS * rho, by * dp)];
  });
  const none = Array(k).fill(0), start = [...none, 2, 0, 0, 0, 0], size = start.map((_, i) => (i < k ? 0.05 : 0.5));
  const { x, r, J } = least(miss, start, size), inverse = inverseOf(J);
  const wide = (b) => dot(b, inverse.map((row) => dot(row, b))), share = r.map((_, i) => wide(J.map((a) => a[i])));
  return { form, k, x, chi2: dot(r, r), free: r.length - x.length, law: (w) => law(x, w),
    left: Math.sqrt(mean(r.map((y, i) => (y / (1 - share[i])) ** 2))),
    open: (p, T) => Math.sqrt(wide([...none, ...hidden(p, T)].map((y, i) => y * size[i]))) };
}
// The least heat capacities of a form over these places, K and GPa, J/kg/K: cp at one pressure, and cv at one volume.
// cp comes by the present function's entropy at the join, and from there by the second slope of the volume with T
const KELVINS = Array.from({ length: 19 }, (_, i) => 300 + (25 * i)), GPAS = [0.5, 1, 2, 3.5, 5.07, 6.2, 7.5];
function heatsOf({ form, x }) {
  const h = 5, v = (p, T) => volume(form, x, p, T) / 1000, low = { cp: Infinity, cv: Infinity };
  for (const T of KELVINS) {
    const s = (K) => state(1000 / v5(PJ, K), K).s;
    let cp = (T * (s(T + h) - s(T - h))) / (2 * h), last = PJ;
    for (const p of GPAS) {
      const by = (p - last) / 20, bends = Array.from({ length: 21 }, (_, i) => last + (i * by))
        .map((q) => (v(q, T + h) - (2 * v(q, T)) + v(q, T - h)) / (h * h));
      cp -= T * 1e9 * (by / 3) * sum(bends.map((y, i) => y * (i % 20 === 0 ? 1 : i % 2 ? 4 : 2)));
      last = p;
      const grows = (v(p, T + h) - v(p, T - h)) / (2 * h), gives = (v(p + 0.01, T) - v(p - 0.01, T)) / 0.02e9;
      low.cp = Math.min(low.cp, cp); low.cv = Math.min(low.cv, cp + ((T * grows * grows) / gives));
    }
  }
  return low;
}
// Every form, and the one that is taken. A form is sound where both of its heat capacities stay over 0. Of the sound
// ones whose `left` is at most NEAR times the least, the one of the fewest numbers is taken
const NEAR = 1.05;
// fewer walks than these are no liquid's reading, for the longest form has nine numbers
export const FEWEST = 10;
export function formsOf(walks) {
  const all = FORMS.map((form) => fitted(form, walks)).map((f) => ({ ...f, ...heatsOf(f) }));
  const sound = all.filter((f) => f.cp > 0 && f.cv > 0), low = Math.min(...sound.map((f) => f.left));
  const [taken] = sound.filter((f) => f.left <= NEAR * low).sort((a, b) => a.k - b.k || a.left - b.left);
  if (!taken) throw new Error('no form of the liquid is sound');
  return { all, taken };
}
// The rows of the liquid, the coldest first. A walk is handed over as its unit, its T, `room`, the height that its
// waters fill at 1 g/cm3, angstrom, and three means with their errors: the push on its walls, GPa, the density in
// its middle half and its gap. Its density is the gap's and the middle half's, set together by their errors. Every
// error is widened by what the fit misses the readings by
export function liquidOf(walks) {
  const { all, taken } = formsOf(walks), { x, k, chi2, free } = taken, wide = Math.max(1, Math.sqrt(chi2 / free));
  const rows = walks.map((w) => {
    const { unit, T, room, push: [p, dp], middle: [m, dm], gap: [h, dh] } = w, [law, by] = taken.law(w);
    const high = h + dot(x.slice(k), hidden(p, T)), height = room / high;
    const a = 1 / (Math.hypot((height * Math.hypot(dh, GAP, taken.open(p, T))) / high, by * dp) ** 2);
    const b = 1 / (Math.hypot(dm, LAYERS * m) ** 2);
    return { unit, T, p, rho: [((a * height) + (b * m)) / (a + b), wide / Math.sqrt(a + b)], height, middle: m, law };
  });
  return { all, taken, rows: rows.sort((a, b) => a.T - b.T || a.p - b.p) };
}
