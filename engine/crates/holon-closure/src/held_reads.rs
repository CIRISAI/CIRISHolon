//! HELD-READS-1: the instrument. Stake `conformance/omega/HELD_READS1_STAKE.md` (frozen). Std only, no dependency.
//!
//! Three things live here, so that the example `held_reads1` is a thin caller:
//!
//! 1. the SPINOR side: the walk's quaternion on the lattice, the beat P (15 sub-steps) started at any place `p`, the free set (the
//!    modes whose beat axis is parallel to a read axis), persistence of a free mode under the read, the period classes and the group
//!    velocity. `mul`, `rot`, `frame`, `beat`, `period`, `phase` are MASS-PERIOD-1's and PERIOD-SPEEDS-1's, moved here UNCHANGED so that
//!    `examples/period_speeds1.rs` (P7's code path) and this file share one copy;
//! 2. the FLAVOUR side: RENT-CUT-1's carrier (a flavour vector per mode, the read, fifteen turns, the pump) at any place or comb of reads,
//!    its closed forms (D1, D2, D3), and DIAL-1/2's share `F(p)` at any place;
//! 3. small helpers (`par_map`, 3x3 linear algebra).
//!
//! Nothing here prints. Every bar is the stake's and is applied by the caller, with the stake's number written next to it.
use std::f64::consts::PI;
use std::sync::Arc;

pub type Q = [f64; 4];
pub type M3 = [[f64; 3]; 3];

// ------------------------------------------------------------------------------------------------------------------------------
// helpers
// ------------------------------------------------------------------------------------------------------------------------------

/// Map `f` over `items` on at most `threads` scoped threads (std only); the results come back in order.
pub fn par_map<T: Sync, R: Send, F: Fn(&T) -> R + Sync>(items: &[T], threads: usize, f: F) -> Vec<R> {
    let n = items.len();
    let next = std::sync::atomic::AtomicUsize::new(0);
    let out: std::sync::Mutex<Vec<Option<R>>> = std::sync::Mutex::new((0..n).map(|_| None).collect());
    let nt = threads.max(1).min(n.max(1));
    std::thread::scope(|s| {
        for _ in 0..nt {
            s.spawn(|| loop {
                let i = next.fetch_add(1, std::sync::atomic::Ordering::SeqCst);
                if i >= n {
                    break;
                }
                let r = f(&items[i]);
                out.lock().unwrap()[i] = Some(r);
            });
        }
    });
    out.into_inner().unwrap().into_iter().map(|x| x.unwrap()).collect()
}

/// `n` items cut into at most `parts` consecutive ranges.
pub fn chunks(n: usize, parts: usize) -> Vec<(usize, usize)> {
    let parts = parts.max(1).min(n.max(1));
    let step = (n + parts - 1) / parts;
    let mut v = Vec::new();
    let mut lo = 0;
    while lo < n {
        let hi = (lo + step).min(n);
        v.push((lo, hi));
        lo = hi;
    }
    v
}

pub fn dot3(a: [f64; 3], b: [f64; 3]) -> f64 {
    a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
}

pub fn unit3(v: [f64; 3]) -> [f64; 3] {
    let l = dot3(v, v).sqrt();
    [v[0] / l, v[1] / l, v[2] / l]
}

pub fn ident() -> M3 {
    [[1.0, 0.0, 0.0], [0.0, 1.0, 0.0], [0.0, 0.0, 1.0]]
}

pub fn mm(a: &M3, b: &M3) -> M3 {
    let mut c = [[0.0; 3]; 3];
    for i in 0..3 {
        for j in 0..3 {
            c[i][j] = a[i][0] * b[0][j] + a[i][1] * b[1][j] + a[i][2] * b[2][j];
        }
    }
    c
}

pub fn mv(a: &M3, v: [f64; 3]) -> [f64; 3] {
    [dot3(a[0], v), dot3(a[1], v), dot3(a[2], v)]
}

/// `a^n` by repeated squaring.
pub fn mpow(a: &M3, mut n: usize) -> M3 {
    let mut r = ident();
    let mut b = *a;
    while n > 0 {
        if n & 1 == 1 {
            r = mm(&r, &b);
        }
        b = mm(&b, &b);
        n >>= 1;
    }
    r
}

pub fn det3(a: &M3) -> f64 {
    a[0][0] * (a[1][1] * a[2][2] - a[1][2] * a[2][1]) - a[0][1] * (a[1][0] * a[2][2] - a[1][2] * a[2][0]) + a[0][2] * (a[1][0] * a[2][1] - a[1][1] * a[2][0])
}

pub fn inv3(a: &M3) -> M3 {
    let d = det3(a);
    let mut c = [[0.0; 3]; 3];
    for i in 0..3 {
        for j in 0..3 {
            let (r0, r1) = ((j + 1) % 3, (j + 2) % 3);
            let (c0, c1) = ((i + 1) % 3, (i + 2) % 3);
            c[i][j] = (a[r0][c0] * a[r1][c1] - a[r0][c1] * a[r1][c0]) / d;
        }
    }
    c
}

/// Double-double helpers for `eig_moduli`: a value is `(hi, lo)` with `hi + lo` exact to about 32 digits.
type Dd = (f64, f64);
fn dd_two_sum(a: f64, b: f64) -> Dd {
    let s = a + b;
    let bb = s - a;
    (s, (a - (s - bb)) + (b - bb))
}
fn dd_add(a: Dd, b: Dd) -> Dd {
    let (s, e) = dd_two_sum(a.0, b.0);
    let e = e + a.1 + b.1;
    let hi = s + e;
    (hi, e - (hi - s))
}
fn dd_neg(a: Dd) -> Dd {
    (-a.0, -a.1)
}
fn dd_mul(a: Dd, b: Dd) -> Dd {
    let p = a.0 * b.0;
    let e = a.0.mul_add(b.0, -p) + a.0 * b.1 + a.1 * b.0;
    let hi = p + e;
    (hi, e - (hi - p))
}
fn dd_sqrt(a: Dd) -> Dd {
    if a.0 <= 0.0 {
        return (0.0, 0.0);
    }
    let x = a.0.sqrt();
    // one Newton step in double-double: x + (a - x^2) / (2x)
    let r = dd_add(a, dd_neg(dd_mul((x, 0.0), (x, 0.0))));
    dd_add((x, 0.0), (r.0 / (2.0 * x), 0.0))
}

/// Eigenvalue moduli of a real 3x3 matrix, ascending. One real root by bisection (all roots of a read-and-turn map lie in the closed unit
/// disc, so `[-2, 2]` brackets it), the other two from the deflated quadratic. The characteristic polynomial, the bisection and the
/// quadratic are carried in double-double, so the solver adds nothing above the rounding of the matrix entries themselves (fix made
/// before the staked run: the f64 cubic lost four digits where two roots lie close, and D1's and D3's bars are `1e-12` and `1e-14`).
pub fn eig_moduli(m: &M3) -> [f64; 3] {
    let e = |i: usize, j: usize| -> Dd { (m[i][j], 0.0) };
    let minor = |a: Dd, d: Dd, b: Dd, c: Dd| dd_add(dd_mul(a, d), dd_neg(dd_mul(b, c)));
    let c2 = dd_add(dd_add(e(0, 0), e(1, 1)), e(2, 2));
    let c1 = dd_add(dd_add(minor(e(0, 0), e(1, 1), e(0, 1), e(1, 0)), minor(e(0, 0), e(2, 2), e(0, 2), e(2, 0))), minor(e(1, 1), e(2, 2), e(1, 2), e(2, 1)));
    let c0 = dd_add(
        dd_add(dd_mul(e(0, 0), minor(e(1, 1), e(2, 2), e(1, 2), e(2, 1))), dd_neg(dd_mul(e(0, 1), minor(e(1, 0), e(2, 2), e(1, 2), e(2, 0))))),
        dd_mul(e(0, 2), minor(e(1, 0), e(2, 1), e(1, 1), e(2, 0))),
    );
    let p = |x: Dd| dd_add(dd_mul(dd_add(dd_mul(dd_add(x, dd_neg(c2)), x), c1), x), dd_neg(c0));
    let (mut lo, mut hi): (Dd, Dd) = ((-2.0, 0.0), (2.0, 0.0));
    for _ in 0..120 {
        let s = dd_add(lo, hi);
        let mid = (0.5 * s.0, 0.5 * s.1);
        let v = p(mid);
        if v.0 > 0.0 || (v.0 == 0.0 && v.1 > 0.0) {
            hi = mid;
        } else {
            lo = mid;
        }
    }
    let s2 = dd_add(lo, hi);
    let r: Dd = (0.5 * s2.0, 0.5 * s2.1);
    let s = dd_add(c2, dd_neg(r));
    let pr = dd_add(c1, dd_neg(dd_mul(r, s)));
    let disc = dd_add(dd_mul(s, s), dd_neg(dd_mul((4.0, 0.0), pr)));
    let ra = (r.0 + r.1).abs();
    let mut v = if disc.0 < 0.0 {
        let md = dd_sqrt(pr);
        let md = md.0 + md.1;
        [ra, md, md]
    } else {
        let sq = dd_sqrt(disc);
        let (a, b) = (dd_add(s, sq), dd_add(s, dd_neg(sq)));
        [ra, (0.5 * (a.0 + a.1)).abs(), (0.5 * (b.0 + b.1)).abs()]
    };
    v.sort_by(|a, b| a.partial_cmp(b).unwrap());
    v
}

// ------------------------------------------------------------------------------------------------------------------------------
// spinor: MASS-PERIOD-1's walk (moved unchanged) and the beat started at a place
// ------------------------------------------------------------------------------------------------------------------------------

pub fn mul(a: Q, b: Q) -> Q {
    let (v1, v2) = ([a[1], a[2], a[3]], [b[1], b[2], b[3]]);
    let dot = v1[0] * v2[0] + v1[1] * v2[1] + v1[2] * v2[2];
    let cr = [v1[1] * v2[2] - v1[2] * v2[1], v1[2] * v2[0] - v1[0] * v2[2], v1[0] * v2[1] - v1[1] * v2[0]];
    [a[0] * b[0] - dot, a[0] * v2[0] + b[0] * v1[0] + cr[0], a[0] * v2[1] + b[0] * v1[1] + cr[1], a[0] * v2[2] + b[0] * v1[2] + cr[2]]
}

pub fn rot(a: usize, th: f64) -> Q {
    let mut q = [th.cos(), 0.0, 0.0, 0.0];
    q[a + 1] = th.sin();
    q
}

pub fn frame(o: [usize; 3], k: [f64; 3]) -> Q {
    let (a, b, c) = (rot(o[0], k[o[0]] / 2.0), rot(o[1], k[o[1]] / 2.0), rot(o[2], k[o[2]]));
    mul(a, mul(b, mul(c, mul(b, a))))
}

/// `p = false`: the frame (axis order 0,1,2). `p = true`: beat P, three frames in the cyclic axis orders.
pub fn beat(p: bool, k: [f64; 3]) -> Q {
    if !p {
        return frame([0, 1, 2], k);
    }
    mul(frame([2, 0, 1], k), mul(frame([1, 2, 0], k), frame([0, 1, 2], k)))
}

pub fn period(om: f64, tol: f64) -> usize {
    for n in 1..=128usize {
        let x = n as f64 * om;
        if ((x.cos() - 1.0).powi(2) + x.sin().powi(2)).sqrt() < tol {
            return n;
        }
    }
    0
}

/// `(|v|, omega)` of the walk's quaternion at `k`.
pub fn phase(p: bool, k: [f64; 3]) -> (f64, f64) {
    let u = beat(p, k);
    let vn = (u[1] * u[1] + u[2] * u[2] + u[3] * u[3]).sqrt();
    (vn, vn.atan2(u[0]))
}

/// PERIOD-SPEEDS-1's central difference of `omega` in `k`, `h` the step, `div` the number of frames in the unit (1 frame, 3 beat P).
pub fn group_velocity(p: bool, k: [f64; 3], h: f64, div: f64) -> [f64; 3] {
    let mut v = [0.0f64; 3];
    for a in 0..3 {
        let (mut kp, mut km) = (k, k);
        kp[a] += h;
        km[a] -= h;
        v[a] = (phase(p, kp).1 - phase(p, km).1) / (2.0 * h) / div;
    }
    v
}

/// P7's `group_velocity_beat`: beat P, step `1e-6`, divided by three.
pub fn group_velocity_beat(k: [f64; 3]) -> [f64; 3] {
    group_velocity(true, k, 1e-6, 3.0)
}

pub const PERIOD_TOL: f64 = 1e-10;
/// The eight frame periods, then `0` for "never".
pub const CLASSES: [usize; 9] = [1, 2, 3, 4, 6, 8, 16, 32, 0];

pub fn class_index(n: usize) -> usize {
    CLASSES.iter().position(|c| *c == n).unwrap_or(8)
}

/// Stake section 3: the frame period of the mode with 32-lattice indices `m32`.
pub fn frame_period(m32: [usize; 3]) -> usize {
    let k = m32.map(|x| 2.0 * PI * x as f64 / 32.0);
    period(phase(false, k).1, PERIOD_TOL)
}

pub fn beat_period(m32: [usize; 3]) -> usize {
    let k = m32.map(|x| 2.0 * PI * x as f64 / 32.0);
    period(phase(true, k).1, PERIOD_TOL)
}

pub fn mode_m(idx: usize, l: usize) -> [usize; 3] {
    [idx / (l * l), (idx / l) % l, idx % l]
}

pub fn mode_k(idx: usize, l: usize) -> [f64; 3] {
    mode_m(idx, l).map(|x| 2.0 * PI * x as f64 / l as f64)
}

/// The beat's 15 sub-steps in TIME order as `(axis, half-angle)`: frame `[0,1,2]`, then `[1,2,0]`, then `[2,0,1]`, each `a b c b a` with
/// `a, b` at half the momentum and `c` the middle sub-step at the full momentum. `beat(true, k)` is the product `T14 ... T1 T0` (the newest
/// on the left), which is why this order is the time order (and the order of the flavour carrier's `SUBS`).
pub fn substeps(k: [f64; 3]) -> [(usize, f64); 15] {
    let orders = [[0usize, 1, 2], [1, 2, 0], [2, 0, 1]];
    let mut out = [(0usize, 0.0f64); 15];
    for (f, o) in orders.iter().enumerate() {
        let (a, b, c) = (o[0], o[1], o[2]);
        let seq = [(a, k[a] / 2.0), (b, k[b] / 2.0), (c, k[c]), (b, k[b] / 2.0), (a, k[a] / 2.0)];
        for i in 0..5 {
            out[5 * f + i] = seq[i];
        }
    }
    out
}

/// `(i, f)` with `place = i + f`, `0 <= f < 1`, the place taken mod 15 (so place 15 is place 0 for the cyclic product).
pub fn split_place(place: f64) -> (usize, f64) {
    split_place_n(place, 15)
}

/// [`split_place`] for a list of `n` sub-steps: the place is taken mod `n`.
pub fn split_place_n(place: f64, n: usize) -> (usize, f64) {
    let x = place.rem_euclid(n as f64);
    let mut i = x.floor() as usize;
    let mut f = x - i as f64;
    if f < 1e-12 {
        f = 0.0;
    } else if f > 1.0 - 1e-12 {
        f = 0.0;
        i += 1;
    }
    (i % n, f)
}

/// Stake section 3: the product of the fifteen sub-step quaternions rotated to start at `place` (a real place splits one rotation exactly).
/// The state is read at `place`, then walks the rest of the beat and the beginning of the next up to `place` again.
pub fn beat_from(k: [f64; 3], place: f64) -> Q {
    beat_from_n(&SUBS, k, place)
}

/// [`beat_from`] for a sub-step list of any length (WORLDS-CENSUS-1): `subs` is the list in TIME order as `(axis, size)`, `size = 2 alpha`
/// (the carrier's own form, `SUBS` for beat P), the half-angle of a sub-step is `k_a size / 2` (for P's sizes 1 and 2 this is `k_a / 2` and `k_a`
/// exactly). The place is taken mod `subs.len()`.
pub fn beat_from_n(subs: &[(usize, f64)], k: [f64; 3], place: f64) -> Q {
    let n = subs.len();
    let h = |t: (usize, f64)| -> (usize, f64) { (t.0, k[t.0] * t.1 / 2.0) };
    let (i, f) = split_place_n(place, n);
    let mut acc: Q = [1.0, 0.0, 0.0, 0.0];
    if f > 0.0 {
        let si = h(subs[i]);
        acc = mul(rot(si.0, (1.0 - f) * si.1), acc);
        for j in 1..n {
            let t = h(subs[(i + j) % n]);
            acc = mul(rot(t.0, t.1), acc);
        }
        acc = mul(rot(si.0, f * si.1), acc);
    } else {
        for j in 0..n {
            let t = h(subs[(i + j) % n]);
            acc = mul(rot(t.0, t.1), acc);
        }
    }
    acc
}

/// Plant (vi): the product of the first `p` sub-steps only, not rotated to start at `p`.
pub fn beat_cut(k: [f64; 3], p: usize) -> Q {
    let s = substeps(k);
    let mut acc: Q = [1.0, 0.0, 0.0, 0.0];
    for j in 0..p.min(15) {
        acc = mul(rot(s[j].0, s[j].1), acc);
    }
    acc
}

pub fn omega_of(q: Q) -> f64 {
    let vn = (q[1] * q[1] + q[2] * q[2] + q[3] * q[3]).sqrt();
    vn.atan2(q[0])
}

pub const CONE_BAR: f64 = 1e-12;
pub const FREE_BAR: f64 = 1e-9;

/// `sin(theta)` of the angle between the beat's Bloch axis and the unit read axis `n`; `None` on the cone (`|v| < 1e-12`, any state is left alone).
pub fn sin_theta(q: Q, n: [f64; 3]) -> Option<f64> {
    let v = [q[1], q[2], q[3]];
    let vn = dot3(v, v).sqrt();
    if vn < CONE_BAR {
        return None;
    }
    let c = [v[1] * n[2] - v[2] * n[1], v[2] * n[0] - v[0] * n[2], v[0] * n[1] - v[1] * n[0]];
    Some(dot3(c, c).sqrt() / vn)
}

/// Stake section 3 `free_set`: the Bloch axis is parallel to the read axis `n` to `1e-9` at every listed place (and the mode is not on the cone).
pub fn free_along(k: [f64; 3], places: &[f64], n: [f64; 3]) -> bool {
    free_along_n(&SUBS, k, places, n)
}

/// [`free_along`] for a time-order sub-step list of any length.
pub fn free_along_n(subs: &[(usize, f64)], k: [f64; 3], places: &[f64], n: [f64; 3]) -> bool {
    places.iter().all(|p| match sin_theta(beat_from_n(subs, k, *p), n) {
        Some(s) => s < FREE_BAR,
        None => false,
    })
}

pub fn read_axes() -> Vec<(&'static str, [f64; 3])> {
    let s3 = 1.0 / 3.0f64.sqrt();
    vec![
        ("e_1", [1.0, 0.0, 0.0]),
        ("e_2", [0.0, 1.0, 0.0]),
        ("e_3", [0.0, 0.0, 1.0]),
        ("(1,1,1)/sqrt3", [s3, s3, s3]),
        ("(1,2,3)/sqrt14 [null]", unit3([1.0, 2.0, 3.0])),
        ("(1,2,2)/3 [null]", [1.0 / 3.0, 2.0 / 3.0, 2.0 / 3.0]),
    ]
}

/// Bloch rotation matrix of the unit quaternion, by the quaternion-matrix formula.
pub fn rot_matrix_quat(q: Q) -> M3 {
    let (w, x, y, z) = (q[0], q[1], q[2], q[3]);
    [
        [1.0 - 2.0 * (y * y + z * z), 2.0 * (x * y - w * z), 2.0 * (x * z + w * y)],
        [2.0 * (x * y + w * z), 1.0 - 2.0 * (x * x + z * z), 2.0 * (y * z - w * x)],
        [2.0 * (x * z - w * y), 2.0 * (y * z + w * x), 1.0 - 2.0 * (x * x + y * y)],
    ]
}

/// The same rotation, built independently: angle `2 omega` about `v/|v|` (Rodrigues).
pub fn rot_matrix_axis_angle(q: Q) -> M3 {
    let v = [q[1], q[2], q[3]];
    let vn = dot3(v, v).sqrt();
    if vn < 1e-15 {
        return ident();
    }
    let ang = 2.0 * vn.atan2(q[0]);
    let u = [v[0] / vn, v[1] / vn, v[2] / vn];
    let (c, s) = (ang.cos(), ang.sin());
    let cx = [[0.0, -u[2], u[1]], [u[2], 0.0, -u[0]], [-u[1], u[0], 0.0]];
    let mut r = [[0.0; 3]; 3];
    for i in 0..3 {
        for j in 0..3 {
            r[i][j] = (if i == j { c } else { 0.0 }) + s * cx[i][j] + (1.0 - c) * u[i] * u[j];
        }
    }
    r
}

/// Stake section 3 `persists`: the overlap `(1 + r . r_free)/2` of the Bloch vector after `beats` beats of (read of strength `exp(-h)`
/// along `n`, then the beat started at `place`) with the free evolution from the same start `n`. `1` for a mode the read leaves alone.
pub fn persists(k: [f64; 3], place: f64, n: [f64; 3], h: f64, beats: usize) -> f64 {
    let m = rot_matrix_quat(beat_from(k, place));
    let e = (-h).exp();
    let (mut r, mut rf) = (n, n);
    for _ in 0..beats {
        let d = dot3(r, n);
        let rd = [n[0] * d + e * (r[0] - n[0] * d), n[1] * d + e * (r[1] - n[1] * d), n[2] * d + e * (r[2] - n[2] * d)];
        r = mv(&m, rd);
        rf = mv(&m, rf);
    }
    0.5 * (1.0 + dot3(r, rf))
}

/// The 3x3 map's own prediction of the same overlap (G10 (ii)): the matrices built by Rodrigues, the power by repeated squaring.
pub fn predict_persists(k: [f64; 3], place: f64, n: [f64; 3], h: f64, beats: usize) -> f64 {
    let rotm = rot_matrix_axis_angle(beat_from(k, place));
    let e = (-h).exp();
    let mut rd = [[0.0; 3]; 3];
    for i in 0..3 {
        for j in 0..3 {
            rd[i][j] = (if i == j { e } else { 0.0 }) + (1.0 - e) * n[i] * n[j];
        }
    }
    let m = mm(&rotm, &rd);
    let r = mv(&mpow(&m, beats), n);
    let rf = mv(&mpow(&rotm, beats), n);
    0.5 * (1.0 + dot3(r, rf))
}

/// Plant (xi): a free set counted by geometry alone, `persists` skipped.
pub fn persists_skipped(_k: [f64; 3], _place: f64, _n: [f64; 3], _h: f64, _beats: usize) -> f64 {
    1.0
}

/// G10 (iii): `N = max(4000, ceil(2e-6 / (h sin^2 theta_min)))`.
pub fn g10_beats(h: f64, sin_min: f64) -> f64 {
    let x = (2e-6 / (h * sin_min * sin_min)).ceil();
    x.max(4000.0)
}

// ------------------------------------------------------------------------------------------------------------------------------
// the free table: for each read and place, the modes whose beat axis is parallel to the read
// ------------------------------------------------------------------------------------------------------------------------------

pub struct FreeTable {
    pub l: usize,
    pub places: Vec<f64>,
    pub reads: Vec<[f64; 3]>,
    /// `free[read][place]`: ascending mode indices.
    pub free: Vec<Vec<Vec<u32>>>,
    /// `miss[read][place]`: the smallest `sin theta` among the modes NOT counted free (the nearest miss).
    pub miss: Vec<Vec<f64>>,
    /// Modes on the cone (`|v| < 1e-12`), not counted free for any read.
    pub cone: usize,
}

struct Partial {
    free: Vec<Vec<Vec<u32>>>,
    miss: Vec<Vec<f64>>,
    cone: usize,
}

/// Geometry only (no persistence): every mode of the `l`-lattice, every listed place, every read.
pub fn survey_free(l: usize, reads: &[[f64; 3]], places: &[f64], threads: usize) -> FreeTable {
    survey_free_n(&SUBS, l, reads, places, threads)
}

/// [`survey_free`] for a time-order sub-step list of any length (places taken mod its length).
pub fn survey_free_n(subs: &[(usize, f64)], l: usize, reads: &[[f64; 3]], places: &[f64], threads: usize) -> FreeTable {
    let nm = l * l * l;
    let rs = reads.len();
    let ps = places.len();
    let parts = chunks(nm, threads * 4);
    let partials = par_map(&parts, threads, |&(lo, hi)| {
        let mut p = Partial { free: vec![vec![Vec::new(); ps]; rs], miss: vec![vec![f64::INFINITY; ps]; rs], cone: 0 };
        for idx in lo..hi {
            let k = mode_k(idx, l);
            for (pi, pl) in places.iter().enumerate() {
                let q = beat_from_n(subs, k, *pl);
                for (ri, n) in reads.iter().enumerate() {
                    match sin_theta(q, *n) {
                        None => {
                            if pi == 0 && ri == 0 {
                                p.cone += 1;
                            }
                        }
                        Some(s) => {
                            if s < FREE_BAR {
                                p.free[ri][pi].push(idx as u32);
                            } else if s < p.miss[ri][pi] {
                                p.miss[ri][pi] = s;
                            }
                        }
                    }
                }
            }
        }
        p
    });
    let mut t = FreeTable { l, places: places.to_vec(), reads: reads.to_vec(), free: vec![vec![Vec::new(); ps]; rs], miss: vec![vec![f64::INFINITY; ps]; rs], cone: 0 };
    for p in partials {
        t.cone += p.cone;
        for ri in 0..rs {
            for pi in 0..ps {
                t.free[ri][pi].extend_from_slice(&p.free[ri][pi]);
                if p.miss[ri][pi] < t.miss[ri][pi] {
                    t.miss[ri][pi] = p.miss[ri][pi];
                }
            }
        }
    }
    t
}

impl FreeTable {
    pub fn min_sin(&self) -> f64 {
        self.miss.iter().flat_map(|r| r.iter()).cloned().fold(f64::INFINITY, f64::min)
    }

    pub fn place_index(&self, place: f64) -> Option<usize> {
        self.places.iter().position(|p| (p - place).abs() < 1e-9)
    }
}

/// For the listed places (indices into `free`), the modes of each place's set that are in no other listed place's set.
pub fn exclusive_in(free: &[Vec<u32>], set: &[usize]) -> Vec<Vec<u32>> {
    let mut count: std::collections::HashMap<u32, u32> = std::collections::HashMap::new();
    for &u in set {
        for &m in &free[u] {
            *count.entry(m).or_insert(0) += 1;
        }
    }
    set.iter().map(|&u| free[u].iter().cloned().filter(|m| count[m] == 1).collect()).collect()
}

/// `T(U)` of the stake: over the three axis reads (`free_axes[a]` the places' sets of axis `a`) and the places of the triple.
pub fn triple_total(free_axes: &[&Vec<Vec<u32>>], triple: &[usize]) -> usize {
    let mut tot = 0;
    for fa in free_axes {
        for e in exclusive_in(fa, triple) {
            tot += e.len();
        }
    }
    tot
}

pub fn intersect_sorted(a: &[u32], b: &[u32]) -> Vec<u32> {
    let (mut i, mut j) = (0, 0);
    let mut out = Vec::new();
    while i < a.len() && j < b.len() {
        if a[i] == b[j] {
            out.push(a[i]);
            i += 1;
            j += 1;
        } else if a[i] < b[j] {
            i += 1;
        } else {
            j += 1;
        }
    }
    out
}

/// G10 (i) as a filter: keep the free modes whose overlap after `beats` beats stays above `1 - 1e-9`. Returns the filtered sets and the number dropped.
pub fn filter_persisting(t: &FreeTable, h: f64, beats: usize, threads: usize) -> (Vec<Vec<Vec<u32>>>, usize) {
    let mut jobs = Vec::new();
    for ri in 0..t.reads.len() {
        for pi in 0..t.places.len() {
            jobs.push((ri, pi));
        }
    }
    let res = par_map(&jobs, threads, |&(ri, pi)| {
        let mut keep = Vec::new();
        let mut dropped = 0usize;
        for &m in &t.free[ri][pi] {
            let k = mode_k(m as usize, t.l);
            if persists(k, t.places[pi], t.reads[ri], h, beats) > 1.0 - 1e-9 {
                keep.push(m);
            } else {
                dropped += 1;
            }
        }
        (keep, dropped)
    });
    let mut out = vec![vec![Vec::new(); t.places.len()]; t.reads.len()];
    let mut dropped = 0;
    for (i, (keep, d)) in res.into_iter().enumerate() {
        out[jobs[i].0][jobs[i].1] = keep;
        dropped += d;
    }
    (out, dropped)
}

/// Period of the frame / beat P quaternion of the mode (the class labels), over a whole `l`-lattice.
pub fn period_labels(p: bool, l: usize) -> Vec<usize> {
    (0..l * l * l).map(|i| period(phase(p, mode_k(i, l)).1, PERIOD_TOL)).collect()
}

pub fn census_counts(labels: &[usize]) -> Vec<(usize, usize)> {
    CLASSES.iter().map(|c| (*c, labels.iter().filter(|x| **x == *c).count())).collect()
}

/// MASS-PERIOD-1's left-alone counts at place 0, by period of the same quaternion: modes (not on the cone) whose axis is parallel to `n`.
pub fn left_alone(p: bool, l: usize, n: [f64; 3]) -> std::collections::BTreeMap<usize, usize> {
    let mut c = std::collections::BTreeMap::new();
    for idx in 0..l * l * l {
        let k = mode_k(idx, l);
        let q = beat(p, k);
        if let Some(s) = sin_theta(q, n) {
            if s < FREE_BAR {
                *c.entry(period(omega_of(q), PERIOD_TOL)).or_insert(0) += 1;
            }
        }
    }
    c
}

/// PERIOD-SPEEDS-1's modes at rest: `(count with |v| >= 1e-12 and speed < 1e-9, of which not period 4)` for the frame.
pub fn at_rest(l: usize) -> (usize, usize) {
    let (mut n, mut bad) = (0, 0);
    for idx in 0..l * l * l {
        let k = mode_k(idx, l);
        let (vn, om) = phase(false, k);
        if vn < 1e-12 {
            continue;
        }
        let v = group_velocity(false, k, 1e-6, 1.0);
        if (v[0] * v[0] + v[1] * v[1] + v[2] * v[2]).sqrt() < 1e-9 {
            n += 1;
            bad += (period(om, PERIOD_TOL) != 4) as usize;
        }
    }
    (n, bad)
}

#[derive(Clone, Debug)]
pub struct SpeedRange {
    pub count: usize,
    pub lo: f64,
    pub hi: f64,
    pub axis_lo: f64,
    pub axis_hi: f64,
}

/// PERIOD-SPEEDS-1's speed ranges by period class, by the same code path (central difference, `h = 1e-6`; beat P divided by three).
pub fn speed_ranges(p: bool, l: usize) -> std::collections::BTreeMap<usize, SpeedRange> {
    let div = if p { 3.0 } else { 1.0 };
    let mut m: std::collections::BTreeMap<usize, SpeedRange> = std::collections::BTreeMap::new();
    for idx in 0..l * l * l {
        let k = mode_k(idx, l);
        let (vn, om) = phase(p, k);
        if vn < 1e-12 {
            continue;
        }
        let n = period(om, PERIOD_TOL);
        let v = group_velocity(p, k, 1e-6, div);
        let s = dot3(v, v).sqrt();
        let r = m.entry(n).or_insert(SpeedRange { count: 0, lo: f64::INFINITY, hi: 0.0, axis_lo: f64::INFINITY, axis_hi: 0.0 });
        r.count += 1;
        r.lo = r.lo.min(s);
        r.hi = r.hi.max(s);
        for a in 0..3 {
            r.axis_lo = r.axis_lo.min(v[a].abs());
            r.axis_hi = r.axis_hi.max(v[a].abs());
        }
    }
    m
}

/// The comb of `m` reads at `15 j/m + phase` (mod 15), in `j` order.
pub fn comb_places(m: usize, phase: f64) -> Vec<f64> {
    (0..m).map(|j| (15.0 * j as f64 / m as f64 + phase).rem_euclid(15.0)).collect()
}

pub fn place_key(x: f64) -> i64 {
    ((x.rem_euclid(15.0)) * 1e9).round() as i64 % 15_000_000_000
}

// ------------------------------------------------------------------------------------------------------------------------------
// flavour carrier: RENT-CUT-1's modes, read and turns, at any place
// ------------------------------------------------------------------------------------------------------------------------------

/// RENT-CUT-1's fifteen sub-steps in time order: `(axis, size)`.
pub const SUBS: [(usize, f64); 15] = [(0, 1.0), (1, 1.0), (2, 2.0), (1, 1.0), (0, 1.0), (1, 1.0), (2, 1.0), (0, 2.0), (2, 1.0), (1, 1.0), (2, 1.0), (0, 1.0), (1, 2.0), (0, 1.0), (2, 1.0)];
/// RENT-CUT-1's turn scale and read width.
pub const DELTA: f64 = 0.02;
pub const HREAD: f64 = 0.02;
/// The pump of plant (v) is this multiple of `a` at the marked places.
pub const MARK_FACTOR: f64 = 1.3;

#[derive(Clone, Copy, Debug, PartialEq)]
pub enum Lattice {
    /// `k = 2 pi (m + 1/2)/16`, 4,096 modes (RENT-CUT-1's).
    HalfOffset16,
    /// `k = 2 pi m/32`, 32,768 modes, corners included.
    Full32,
    /// Any other size (unit tests and the lattice argument): `l` per axis, half-offset or not.
    Small { l: usize, half: bool },
}

impl Lattice {
    pub fn l(self) -> usize {
        match self {
            Lattice::HalfOffset16 => 16,
            Lattice::Full32 => 32,
            Lattice::Small { l, .. } => l,
        }
    }
    pub fn half(self) -> bool {
        match self {
            Lattice::HalfOffset16 => true,
            Lattice::Full32 => false,
            Lattice::Small { half, .. } => half,
        }
    }
    pub fn n_modes(self) -> usize {
        self.l().pow(3)
    }
    pub fn k_of(self, m: [usize; 3]) -> [f64; 3] {
        let l = self.l() as f64;
        let h = if self.half() { 0.5 } else { 0.0 };
        m.map(|x| 2.0 * PI * (x as f64 + h) / l)
    }
    /// Signed momentum in `(-pi, pi)`; the Nyquist plane (`k = pi`, no partner) counts as `0`.
    pub fn k_signed(self, m: [usize; 3]) -> [f64; 3] {
        let k = self.k_of(m);
        let mut s = [0.0; 3];
        for a in 0..3 {
            s[a] = if (k[a] - PI).abs() < 1e-12 {
                0.0
            } else if k[a] > PI {
                k[a] - 2.0 * PI
            } else {
                k[a]
            };
        }
        s
    }
    pub fn is_origin(self, m: [usize; 3]) -> bool {
        !self.half() && m == [0, 0, 0]
    }
}

/// `g_s(k) = 1 - cos(c k_a)` of the fifteen sub-steps.
pub fn gvec(k: [f64; 3]) -> [f64; 15] {
    let v = gvec_n(&SUBS, k);
    let mut g = [0.0; 15];
    g.copy_from_slice(&v);
    g
}

/// [`gvec`] for a time-order sub-step list of any length.
pub fn gvec_n(subs: &[(usize, f64)], k: [f64; 3]) -> Vec<f64> {
    subs.iter().map(|(a, c)| 1.0 - (c * k[*a]).cos()).collect()
}

/// Sum of the first `place` sub-step weights; a real place takes the fraction of one sub-step; `place >= 15` is the whole beat.
pub fn cum(g: &[f64; 15], place: f64) -> f64 {
    cum_n(&g[..], place)
}

/// [`cum`] for any length: `place >= g.len()` is the whole beat.
pub fn cum_n(g: &[f64], place: f64) -> f64 {
    if place >= g.len() as f64 {
        return g.iter().sum();
    }
    let i = place.floor() as usize;
    let f = place - i as f64;
    g[..i].iter().sum::<f64>() + f * g[i]
}

#[derive(Clone, Copy, Debug)]
pub struct Place(pub f64);
#[derive(Clone, Copy, Debug)]
pub struct Comb {
    pub m: usize,
    pub phase: f64,
}
#[derive(Clone, Copy, Debug)]
pub enum Reads {
    One(Place),
    Many(Comb),
}

impl Reads {
    /// Read positions in sub-steps from the beat's start, ascending, in `[0, 15]`.
    pub fn positions(&self) -> Vec<f64> {
        match self {
            Reads::One(p) => vec![p.0],
            Reads::Many(c) => {
                let mut v = comb_places(c.m, c.phase);
                v.sort_by(|a, b| a.partial_cmp(b).unwrap());
                v
            }
        }
    }
}

#[derive(Clone, Copy, Debug)]
pub enum Pump {
    Off,
    Linear(f64),
    Curved(f64),
    /// Plant (iv): the pump acts on modes with `0 < k_1 < pi` only.
    Skew(f64),
    /// Plant (v): `MARK_FACTOR * a` when the held place is in the list, `a` elsewhere.
    Marked(f64, &'static [usize]),
}

impl Pump {
    pub fn strength(self) -> f64 {
        match self {
            Pump::Off => 0.0,
            Pump::Linear(a) | Pump::Curved(a) | Pump::Skew(a) | Pump::Marked(a, _) => a,
        }
    }
}

pub fn chi_axis() -> [f64; 3] {
    let chi = PI / 3.0;
    [chi.sin(), 0.0, chi.cos()]
}

/// Rotation by `angle` about the axis `(sin tilt, 0, cos tilt)` (`tilt = 0`: flavour z).
pub fn turn_matrix(angle: f64, tilt: f64) -> M3 {
    let u = [tilt.sin(), 0.0, tilt.cos()];
    let (c, s) = (angle.cos(), angle.sin());
    let cx = [[0.0, -u[2], u[1]], [u[2], 0.0, -u[0]], [-u[1], u[0], 0.0]];
    let mut r = [[0.0; 3]; 3];
    for i in 0..3 {
        for j in 0..3 {
            r[i][j] = (if i == j { c } else { 0.0 }) + s * cx[i][j] + (1.0 - c) * u[i] * u[j];
        }
    }
    r
}

pub fn read_matrix(n: [f64; 3], e: f64) -> M3 {
    let mut r = [[0.0; 3]; 3];
    for i in 0..3 {
        for j in 0..3 {
            r[i][j] = (if i == j { e } else { 0.0 }) + (1.0 - e) * n[i] * n[j];
        }
    }
    r
}

/// The beat's linear map `M` on a flavour vector: the turns and the reads at `positions`, composed sub-step by sub-step (a real place
/// splits one sub-step). `tilt = Some((s, t))`: sub-step `s` turns about an axis tilted by `t` rad from flavour z (plant (ii)).
pub fn beat_matrix(g: &[f64; 15], positions: &[f64], delta: f64, h: f64, tilt: Option<(usize, f64)>, n: [f64; 3]) -> M3 {
    let e = (-h).exp();
    let rd = read_matrix(n, e);
    let mut m = ident();
    let mut pos: Vec<f64> = positions.to_vec();
    pos.sort_by(|a, b| a.partial_cmp(b).unwrap());
    let mut next = 0usize;
    let tilt_of = |s: usize| match tilt {
        Some((ts, t)) if ts == s => t,
        _ => 0.0,
    };
    for s in 0..15 {
        let mut cursor = s as f64;
        while next < pos.len() && pos[next] < (s + 1) as f64 - 1e-12 {
            let x = pos[next].max(cursor);
            let th = delta * g[s] * (x - cursor);
            m = mm(&turn_matrix(th, tilt_of(s)), &m);
            m = mm(&rd, &m);
            cursor = x;
            next += 1;
        }
        let th = delta * g[s] * ((s + 1) as f64 - cursor);
        m = mm(&turn_matrix(th, tilt_of(s)), &m);
    }
    while next < pos.len() {
        m = mm(&rd, &m);
        next += 1;
    }
    m
}

#[derive(Clone, Debug)]
pub struct D1Report {
    /// Largest difference of sorted eigenvalue moduli between place `p` and place 0, over all modes and `p = 0..15`.
    pub max_diff: f64,
    /// Largest modulus over all modes and places; and over all but the origin.
    pub max_mod: f64,
    pub max_mod_nonorigin: f64,
    /// Smallest `|modulus - 1|` gap over non-origin modes and places, and the origin's largest modulus.
    pub origin_mod: f64,
    pub modes: usize,
}

/// D1 and D3: eigenvalue moduli of `M_p(k)` for every mode and `p = 0..=15`.
pub fn d1_scan(lat: Lattice, tilt: Option<(usize, f64)>, threads: usize) -> D1Report {
    let l = lat.l();
    let nm = lat.n_modes();
    let n = chi_axis();
    let parts = chunks(nm, threads * 4);
    let rs = par_map(&parts, threads, |&(lo, hi)| {
        let (mut md, mut mx, mut mxn, mut om) = (0.0f64, 0.0f64, 0.0f64, 0.0f64);
        for idx in lo..hi {
            let m = mode_m(idx, l);
            let g = gvec(lat.k_of(m));
            let e0 = eig_moduli(&beat_matrix(&g, &[0.0], DELTA, HREAD, tilt, n));
            let origin = lat.is_origin(m);
            for p in 0..=15usize {
                let e = if p == 0 { e0 } else { eig_moduli(&beat_matrix(&g, &[p as f64], DELTA, HREAD, tilt, n)) };
                for i in 0..3 {
                    md = md.max((e[i] - e0[i]).abs());
                }
                let top = e[2];
                mx = mx.max(top);
                if origin {
                    om = om.max(top);
                } else {
                    mxn = mxn.max(top);
                }
            }
        }
        (md, mx, mxn, om)
    });
    let mut r = D1Report { max_diff: 0.0, max_mod: 0.0, max_mod_nonorigin: 0.0, origin_mod: 0.0, modes: nm };
    for (md, mx, mxn, om) in rs {
        r.max_diff = r.max_diff.max(md);
        r.max_mod = r.max_mod.max(mx);
        r.max_mod_nonorigin = r.max_mod_nonorigin.max(mxn);
        r.origin_mod = r.origin_mod.max(om);
    }
    r
}

/// D2: `rho_ss(p) = a (A_p n)^T (I - (1-a) M_0)^-1 (A_p n)`, mean over the masked modes.
pub fn rho_ss_closed(lat: Lattice, place: Place, a: f64, mask: Option<&[bool]>) -> f64 {
    let l = lat.l();
    let n = chi_axis();
    let (mut acc, mut cnt) = (0.0, 0usize);
    for idx in 0..lat.n_modes() {
        if let Some(m) = mask {
            if !m[idx] {
                continue;
            }
        }
        let g = gvec(lat.k_of(mode_m(idx, l)));
        let m0 = beat_matrix(&g, &[0.0], DELTA, HREAD, None, n);
        let an = mv(&turn_matrix(DELTA * cum(&g, place.0), 0.0), n);
        let mut b = [[0.0; 3]; 3];
        for i in 0..3 {
            for j in 0..3 {
                b[i][j] = (if i == j { 1.0 } else { 0.0 }) - (1.0 - a) * m0[i][j];
            }
        }
        let x = mv(&inv3(&b), an);
        acc += a * dot3(an, x);
        cnt += 1;
    }
    acc / cnt as f64
}

/// D2: `rho_cut(t) = (A_p n)^T M_0^t g_ss`, `g_ss = a (I - (1-a) M_0)^-1 A_p n`, `t = 0..=tmax`, mean over the masked modes.
pub fn rho_cut_closed(lat: Lattice, place: Place, a: f64, mask: Option<&[bool]>, tmax: usize) -> Vec<f64> {
    let l = lat.l();
    let n = chi_axis();
    let mut out = vec![0.0; tmax + 1];
    let mut cnt = 0usize;
    for idx in 0..lat.n_modes() {
        if let Some(m) = mask {
            if !m[idx] {
                continue;
            }
        }
        let g = gvec(lat.k_of(mode_m(idx, l)));
        let m0 = beat_matrix(&g, &[0.0], DELTA, HREAD, None, n);
        let an = mv(&turn_matrix(DELTA * cum(&g, place.0), 0.0), n);
        let mut b = [[0.0; 3]; 3];
        for i in 0..3 {
            for j in 0..3 {
                b[i][j] = (if i == j { 1.0 } else { 0.0 }) - (1.0 - a) * m0[i][j];
            }
        }
        let mut u = mv(&inv3(&b), an);
        for x in u.iter_mut() {
            *x *= a;
        }
        for t in 0..=tmax {
            out[t] += dot3(an, u);
            u = mv(&m0, u);
        }
        cnt += 1;
    }
    for x in out.iter_mut() {
        *x /= cnt as f64;
    }
    out
}

/// The statics of a held world, shared between clones.
struct Statics {
    positions: Vec<f64>,
    nseg: usize,
    /// angle sums (in sub-step weights, before the `delta` factor) of the `nseg` segments of every mode.
    seg: Vec<f64>,
    trig: Vec<(f64, f64)>,
    bits: Vec<u32>,
    counts: Vec<usize>,
    skew: Vec<bool>,
    /// signed `k` per mode, for the pump's momentum.
    ksg: Vec<[f64; 3]>,
    /// Tilt path (plant (ii)): `A` then `B` as 3x3 row-major, single integer read only.
    mats: Option<Vec<[f64; 18]>>,
}

#[derive(Clone)]
pub struct Held {
    pub lat: Lattice,
    pub f: Vec<[f64; 3]>,
    pub n: [f64; 3],
    pub delta: f64,
    pub h: f64,
    /// Plant: the history moves by `1 + drift * t`.
    pub drift: f64,
    pub t: f64,
    /// Plant (iii): the pump is applied right after the first read.
    pub pump_early: bool,
    st: Arc<Statics>,
    place_hint: usize,
    sums: Vec<f64>,
    /// Per-mode `f . n` just before the pump of the last beat.
    pub before_dot: Vec<f64>,
    /// Per-group rent of the last beat: what the pump added to the group's `rho`.
    pub rent_g: Vec<f64>,
}

#[inline]
pub(crate) fn read_vec(f: &mut [f64; 3], n: &[f64; 3], e: f64) {
    let d = f[0] * n[0] + f[1] * n[1] + f[2] * n[2];
    for q in 0..3 {
        f[q] = n[q] * d + e * (f[q] - n[q] * d);
    }
}

#[inline]
pub(crate) fn rotate_z(f: &mut [f64; 3], c: f64, s: f64) {
    let (x, y) = (f[0], f[1]);
    f[0] = c * x - s * y;
    f[1] = s * x + c * y;
}

impl Held {
    /// Stake section 3: one group (the mask, or every mode).
    pub fn new(lat: Lattice, delta: f64, h: f64, reads: Reads, mask: Option<&[bool]>) -> Held {
        let bits: Vec<u32> = (0..lat.n_modes()).map(|i| match mask {
            Some(m) => m[i] as u32,
            None => 1,
        }).collect();
        Held::with_groups(lat, delta, h, reads, bits, 1, None)
    }

    /// `bits[i]` is the set of groups mode `i` belongs to (bit `g` = group `g`, at most 32 groups).
    pub fn with_groups(lat: Lattice, delta: f64, h: f64, reads: Reads, bits: Vec<u32>, ngroups: usize, tilt: Option<(usize, f64)>) -> Held {
        let l = lat.l();
        let nm = lat.n_modes();
        let positions = reads.positions();
        let nseg = positions.len() + 1;
        let mut seg = vec![0.0; nm * nseg];
        let mut trig = vec![(1.0, 0.0); nm * nseg];
        let mut skew = vec![false; nm];
        let mut ksg = vec![[0.0; 3]; nm];
        let n = chi_axis();
        let mut mats: Option<Vec<[f64; 18]>> = if tilt.is_some() { Some(vec![[0.0; 18]; nm]) } else { None };
        for idx in 0..nm {
            let m = mode_m(idx, l);
            let g = gvec(lat.k_of(m));
            let mut prev = 0.0;
            for (si, x) in positions.iter().enumerate() {
                let c = cum(&g, *x);
                seg[idx * nseg + si] = c - prev;
                prev = c;
            }
            seg[idx * nseg + nseg - 1] = cum(&g, 15.0) - prev;
            for si in 0..nseg {
                let th = delta * seg[idx * nseg + si];
                trig[idx * nseg + si] = (th.cos(), th.sin());
            }
            ksg[idx] = lat.k_signed(m);
            skew[idx] = ksg[idx][0] > 0.0;
            if let (Some(ms), Some(_)) = (mats.as_mut(), tilt) {
                // single integer read: A = first p turns, B = the rest
                let p = positions[0];
                let a = beat_matrix_split(&g, delta, tilt, p, true);
                let b = beat_matrix_split(&g, delta, tilt, p, false);
                for i in 0..3 {
                    for j in 0..3 {
                        ms[idx][3 * i + j] = a[i][j];
                        ms[idx][9 + 3 * i + j] = b[i][j];
                    }
                }
            }
        }
        let mut counts = vec![0usize; ngroups];
        for b in &bits {
            for g in 0..ngroups {
                if b >> g & 1 == 1 {
                    counts[g] += 1;
                }
            }
        }
        let place_hint = match reads {
            Reads::One(p) if (p.0 - p.0.round()).abs() < 1e-9 => p.0.round() as usize,
            _ => usize::MAX,
        };
        let st = Statics { positions, nseg, seg, trig, bits, counts, skew, ksg, mats };
        let mut w = Held { lat, f: vec![n; nm], n, delta, h, drift: 0.0, t: 0.0, pump_early: false, st: Arc::new(st), place_hint, sums: vec![0.0; ngroups], before_dot: vec![1.0; nm], rent_g: vec![0.0; ngroups] };
        w.recompute();
        w
    }

    pub fn ngroups(&self) -> usize {
        self.sums.len()
    }
    pub fn count(&self, g: usize) -> usize {
        self.st.counts[g]
    }

    pub fn recompute(&mut self) {
        let n = self.n;
        for s in self.sums.iter_mut() {
            *s = 0.0;
        }
        for i in 0..self.f.len() {
            let d = self.f[i][0] * n[0] + self.f[i][1] * n[1] + self.f[i][2] * n[2];
            let mut b = self.st.bits[i];
            while b != 0 {
                let g = b.trailing_zeros() as usize;
                self.sums[g] += d;
                b &= b - 1;
            }
        }
    }

    pub fn rho_g(&self, g: usize) -> f64 {
        self.sums[g] / self.st.counts[g] as f64
    }
    pub fn rho(&self) -> f64 {
        self.rho_g(0)
    }

    /// Adds `eps * n` to every mode's `f` (RENT-CUT-1's push).
    pub fn push(&mut self, eps: f64) {
        let n = self.n;
        for f in self.f.iter_mut() {
            for q in 0..3 {
                f[q] += eps * n[q];
            }
        }
        self.recompute();
    }

    fn pump_amt(&self, pump: Pump, i: usize, dot: f64) -> f64 {
        match pump {
            Pump::Off => 0.0,
            Pump::Linear(a) => a,
            Pump::Curved(a) => a * (1.0 - dot),
            Pump::Skew(a) => {
                if self.st.skew[i] {
                    a
                } else {
                    0.0
                }
            }
            Pump::Marked(a, places) => {
                if places.contains(&self.place_hint) {
                    a * MARK_FACTOR
                } else {
                    a
                }
            }
        }
    }

    /// One beat: the turns and the read(s), then the pump toward `n` (plant (iii): right after the first read). Returns group 0's rent.
    pub fn beat(&mut self, pump: Pump) -> f64 {
        let st = Arc::clone(&self.st);
        let n = self.n;
        let scale = 1.0 + self.drift * self.t;
        let e = (-self.h * scale).exp();
        let dl = self.delta * scale;
        let cached = self.drift == 0.0;
        let ng = self.sums.len();
        let mut sums = vec![0.0; ng];
        let mut befs = vec![0.0; ng];
        let nseg = st.nseg;
        let npos = st.positions.len();
        let early = self.pump_early;
        for i in 0..self.f.len() {
            let mut f = self.f[i];
            let mut bef = 0.0;
            let mut pumped = false;
            if let Some(mats) = &st.mats {
                let a = &mats[i];
                let fa = [a[0] * f[0] + a[1] * f[1] + a[2] * f[2], a[3] * f[0] + a[4] * f[1] + a[5] * f[2], a[6] * f[0] + a[7] * f[1] + a[8] * f[2]];
                f = fa;
                read_vec(&mut f, &n, e);
                if early {
                    bef = f[0] * n[0] + f[1] * n[1] + f[2] * n[2];
                    let amt = self.pump_amt(pump, i, bef);
                    for q in 0..3 {
                        f[q] += amt * (n[q] - f[q]);
                    }
                    pumped = true;
                }
                let fb = [a[9] * f[0] + a[10] * f[1] + a[11] * f[2], a[12] * f[0] + a[13] * f[1] + a[14] * f[2], a[15] * f[0] + a[16] * f[1] + a[17] * f[2]];
                f = fb;
            } else {
                for si in 0..nseg {
                    let (c, s) = if cached {
                        st.trig[i * nseg + si]
                    } else {
                        let th = dl * st.seg[i * nseg + si];
                        (th.cos(), th.sin())
                    };
                    rotate_z(&mut f, c, s);
                    if si < npos {
                        read_vec(&mut f, &n, e);
                        if early && si == 0 {
                            bef = f[0] * n[0] + f[1] * n[1] + f[2] * n[2];
                            let amt = self.pump_amt(pump, i, bef);
                            for q in 0..3 {
                                f[q] += amt * (n[q] - f[q]);
                            }
                            pumped = true;
                        }
                    }
                }
            }
            if !pumped {
                bef = f[0] * n[0] + f[1] * n[1] + f[2] * n[2];
                let amt = self.pump_amt(pump, i, bef);
                for q in 0..3 {
                    f[q] += amt * (n[q] - f[q]);
                }
            }
            let aft = f[0] * n[0] + f[1] * n[1] + f[2] * n[2];
            self.f[i] = f;
            self.before_dot[i] = bef;
            let mut b = st.bits[i];
            while b != 0 {
                let g = b.trailing_zeros() as usize;
                sums[g] += aft;
                befs[g] += bef;
                b &= b - 1;
            }
        }
        for g in 0..ng {
            self.rent_g[g] = (sums[g] - befs[g]) / st.counts[g] as f64;
        }
        self.sums = sums;
        self.t += 1.0;
        self.rent_g[0]
    }

    /// D4: the signed `k` times the pump's change of `f . n`, mean over modes, per component. `before` is `self.before_dot` of the beat just run.
    pub fn pump_momentum(&self, before: &[f64]) -> [f64; 3] {
        let n = self.n;
        let mut p = [0.0; 3];
        for i in 0..self.f.len() {
            let d = self.f[i][0] * n[0] + self.f[i][1] * n[1] + self.f[i][2] * n[2] - before[i];
            for a in 0..3 {
                p[a] += self.st.ksg[i][a] * d;
            }
        }
        let nm = self.f.len() as f64;
        [p[0] / nm, p[1] / nm, p[2] / nm]
    }
}

/// The turns before (`first = true`) or after the integer read at place `p`, as one matrix (tilt path of `Held`).
fn beat_matrix_split(g: &[f64; 15], delta: f64, tilt: Option<(usize, f64)>, p: f64, first: bool) -> M3 {
    let mut m = ident();
    let pi = p.round() as usize;
    let range = if first { 0..pi.min(15) } else { pi.min(15)..15 };
    for s in range {
        let t = match tilt {
            Some((ts, t)) if ts == s => t,
            _ => 0.0,
        };
        m = mm(&turn_matrix(delta * g[s], t), &m);
    }
    m
}

pub struct RunSpec {
    pub lat: Lattice,
    pub reads: Reads,
    pub pump: Pump,
    /// The strength `a` used by the prediction of H3 (RENT-CUT-1's plant (ii) makes it differ from the pump's).
    pub a_pred: f64,
    pub drift: f64,
    pub tilt: Option<(usize, f64)>,
    pub pump_early: bool,
}

pub struct RentRun {
    pub count: usize,
    pub rho_ss: f64,
    pub rent: f64,
    pub h1: f64,
    pub h2: f64,
    pub h3: f64,
    pub h4: f64,
    pub cut: Vec<f64>,
}

impl RentRun {
    pub fn rent_frac(&self) -> f64 {
        self.rent / self.rho_ss
    }
    pub fn share(&self, t: usize) -> f64 {
        self.cut[t] / self.rho_ss
    }
    /// First beat at which the cut curve is at or below `frac` of the held value.
    pub fn fall_to(&self, frac: f64) -> Option<usize> {
        self.cut.iter().position(|x| *x <= frac * self.rho_ss)
    }
    pub fn rate(&self, t0: usize, t1: usize) -> f64 {
        -(self.cut[t1] / self.cut[t0]).ln() / (t1 - t0) as f64
    }
}

/// RENT-CUT-1's `run`, for every group at once (the modes do not couple, so each group's `rho` is its own mean): 4000 held beats, the push
/// response over 6000 beats, the prediction of the cut from it, the cut over 5000 beats, the restore over 4000.
pub fn rent_run_groups(spec: &RunSpec, bits: Vec<u32>, ngroups: usize) -> Vec<RentRun> {
    let eps = 1.0;
    let mut w = Held::with_groups(spec.lat, DELTA, HREAD, spec.reads, bits, ngroups, spec.tilt);
    w.pump_early = spec.pump_early;
    let pump = spec.pump;
    let a = pump.strength();
    let mut rent = vec![0.0; ngroups];
    let mut tails: Vec<Vec<f64>> = vec![Vec::new(); ngroups];
    for b in 0..4000 {
        w.beat(pump);
        if b >= 3900 {
            for g in 0..ngroups {
                tails[g].push(w.rho_g(g));
            }
        }
        if b == 3999 {
            rent = w.rent_g.clone();
        }
    }
    let rho_ss: Vec<f64> = (0..ngroups).map(|g| w.rho_g(g)).collect();
    w.drift = spec.drift;
    w.t = 0.0;
    let held = w.clone();
    let (mut u, mut p) = (held.clone(), held.clone());
    p.push(eps);
    let mut chi: Vec<Vec<f64>> = (0..ngroups).map(|g| vec![p.rho_g(g) - u.rho_g(g)]).collect();
    for _ in 0..6000 {
        u.beat(pump);
        p.beat(pump);
        for g in 0..ngroups {
            chi[g].push(p.rho_g(g) - u.rho_g(g));
        }
    }
    drop(u);
    drop(p);
    let mut c = held.clone();
    let mut cut: Vec<Vec<f64>> = (0..ngroups).map(|g| vec![c.rho_g(g)]).collect();
    for _ in 0..5000 {
        c.beat(Pump::Off);
        for g in 0..ngroups {
            cut[g].push(c.rho_g(g));
        }
    }
    c.drift = 0.0;
    // the restore: the cut world's own state is the held one's cut state; RENT-CUT-1 restores from the CUT world
    for _ in 0..4000 {
        c.beat(pump);
    }
    let mut out = Vec::new();
    for g in 0..ngroups {
        let cnt = held.count(g);
        if cnt == 0 {
            out.push(RentRun { count: 0, rho_ss: f64::NAN, rent: f64::NAN, h1: f64::NAN, h2: f64::NAN, h3: f64::NAN, h4: f64::NAN, cut: vec![f64::NAN; 5001] });
            continue;
        }
        let tail = &tails[g];
        let h1 = tail.iter().fold(0.0f64, |m, x| m.max((x - tail[0]).abs()));
        let pred: Vec<f64> = (0..=500usize).map(|t| spec.a_pred / eps * (1.0 - spec.a_pred).powi(-(t as i32)) * (0..=5500usize).map(|j| chi[g][j + t]).sum::<f64>()).collect();
        let h2 = ((rho_ss[g] - cut[g][1]) - a * (1.0 - cut[g][1])).abs();
        let h3 = (1..=500).fold(0.0f64, |m, t| m.max((cut[g][t] - pred[t]).abs()));
        let h4 = (c.rho_g(g) - rho_ss[g]).abs();
        out.push(RentRun { count: cnt, rho_ss: rho_ss[g], rent: rent[g], h1, h2, h3, h4, cut: cut[g].clone() });
    }
    out
}

/// Stake section 3: the single-group run (the mask, or every mode).
pub fn rent_run(lat: Lattice, reads: Reads, mask: Option<&[bool]>, a: f64, a_pred: f64, drift: f64) -> RentRun {
    let bits: Vec<u32> = (0..lat.n_modes()).map(|i| match mask {
        Some(m) => m[i] as u32,
        None => 1,
    }).collect();
    let spec = RunSpec { lat, reads, pump: Pump::Linear(a), a_pred, drift, tilt: None, pump_early: false };
    rent_run_groups(&spec, bits, 1).remove(0)
}

/// Group labels for the period classes: bits `0..8` the frame class (`CLASSES` order), bits `9..17` the beat P class, bit `18` every mode.
pub const NGROUPS_CLASS: usize = 19;

pub fn class_labels(lat: Lattice) -> (Vec<usize>, Vec<usize>) {
    let l = lat.l();
    let fr: Vec<usize> = (0..lat.n_modes()).map(|i| period(phase(false, lat.k_of(mode_m(i, l))).1, PERIOD_TOL)).collect();
    let bt: Vec<usize> = (0..lat.n_modes()).map(|i| period(phase(true, lat.k_of(mode_m(i, l))).1, PERIOD_TOL)).collect();
    (fr, bt)
}

pub fn class_bits(lat: Lattice) -> Vec<u32> {
    let (fr, bt) = class_labels(lat);
    (0..lat.n_modes()).map(|i| (1u32 << class_index(fr[i])) | (1u32 << (9 + class_index(bt[i]))) | (1u32 << 18)).collect()
}

/// `delta rho` second difference of C4: `|r(p-1) - 2 r(p) + r(p+1)|` for `p = 1..=14` from `r[0..=15]`.
pub fn second_diff(r: &[f64]) -> Vec<f64> {
    (1..=14).map(|p| (r[p - 1] - 2.0 * r[p] + r[p + 1]).abs()).collect()
}

// ------------------------------------------------------------------------------------------------------------------------------
// DIAL-1 / DIAL-2: the share F(p) at any place
// ------------------------------------------------------------------------------------------------------------------------------

#[derive(Clone, Copy, Debug)]
pub struct Drive {
    pub eps: f64,
    pub axes: [bool; 3],
    /// `Some((m, phi))`: `c(t) = cos(2 pi m t/T + phi)`; `None`: `c = 1`.
    pub swing: Option<(f64, f64)>,
}
pub const NO_DRIVE: Drive = Drive { eps: 0.0, axes: [false; 3], swing: None };

const DL: usize = 16;

pub(crate) fn dial_sched(t_n: usize, d: Drive) -> Vec<(f64, f64, f64)> {
    let tf = t_n as f64;
    (0..t_n)
        .map(|t| {
            let x = t as f64 / tf;
            let c = match d.swing {
                Some((m, phi)) => (2.0 * PI * m * x + phi).cos(),
                None => 1.0,
            };
            (2.0 / tf * (1.0 + x), 2.0 / tf * (1.5 - x), 1.0 + d.eps * c)
        })
        .collect()
}

/// `P(p)`: the mean `f . n` after `T` frames, the read after `p` sub-steps of every frame; a real `p` splits one turn exactly. All turns commute
/// (one axis), so each frame is one rotation before the read and one after.
pub fn p_places(places: &[f64], t_n: usize, d: Drive, threads: usize) -> Vec<f64> {
    p_places_n(&SUBS, places, t_n, d, threads)
}

/// [`p_places`] for a time-order sub-step list of any length (`(axis, size)`; the flavour carrier turns by `(axis, 2 alpha)`). A place at or past
/// `subs.len()` is the whole beat.
pub fn p_places_n(subs: &[(usize, f64)], places: &[f64], t_n: usize, d: Drive, threads: usize) -> Vec<f64> {
    let n = chi_axis();
    let ns = subs.len();
    let nsf = ns as f64;
    let sched = dial_sched(t_n, d);
    let nm = DL * DL * DL;
    let parts = chunks(nm, threads * 4);
    let pr = par_map(&parts, threads, |&(lo, hi)| {
        let mut acc = vec![0.0f64; places.len()];
        let mut pre = vec![0.0f64; ns + 1];
        let mut th = vec![0.0f64; ns];
        for idx in lo..hi {
            let m = mode_m(idx, DL);
            let k = m.map(|x| 2.0 * PI * (x as f64 + 0.5) / DL as f64);
            let g = gvec_n(subs, k);
            let mut f = vec![n; places.len()];
            for &(delta, h, boost) in &sched {
                let e = (-h).exp();
                for s in 0..ns {
                    th[s] = delta * g[s] * if d.axes[subs[s].0] { boost } else { 1.0 };
                    pre[s + 1] = pre[s] + th[s];
                }
                for (pi, pl) in places.iter().enumerate() {
                    let before = if *pl >= nsf {
                        pre[ns]
                    } else {
                        let i = pl.floor() as usize;
                        pre[i] + (pl - i as f64) * th[i]
                    };
                    let after = pre[ns] - before;
                    let (s1, c1) = before.sin_cos();
                    rotate_z(&mut f[pi], c1, s1);
                    read_vec(&mut f[pi], &n, e);
                    let (s2, c2) = after.sin_cos();
                    rotate_z(&mut f[pi], c2, s2);
                }
            }
            for pi in 0..places.len() {
                acc[pi] += f[pi][0] * n[0] + f[pi][1] * n[1] + f[pi][2] * n[2];
            }
        }
        acc
    });
    let mut out = vec![0.0; places.len()];
    for a in pr {
        for i in 0..places.len() {
            out[i] += a[i];
        }
    }
    out.iter().map(|x| x / nm as f64).collect()
}

/// DIAL-1's own loop (the integer code): the read at `i == j` among `0..=15`, the fifteen turns applied one by one. G6 (a)'s reference.
pub fn p_sequential(j: usize, t_n: usize, d: Drive, threads: usize) -> f64 {
    let n = chi_axis();
    let sched = dial_sched(t_n, d);
    let nm = DL * DL * DL;
    let parts = chunks(nm, threads * 4);
    let pr = par_map(&parts, threads, |&(lo, hi)| {
        let mut acc = 0.0;
        for idx in lo..hi {
            let m = mode_m(idx, DL);
            let k = m.map(|x| 2.0 * PI * (x as f64 + 0.5) / DL as f64);
            let g = gvec(k);
            let mut f = n;
            for &(delta, h, boost) in &sched {
                for i in 0..=15 {
                    if i == j {
                        read_vec(&mut f, &n, (-h).exp());
                    }
                    if i < 15 {
                        let th = delta * g[i] * if d.axes[SUBS[i].0] { boost } else { 1.0 };
                        let (c, s) = (th.cos(), th.sin());
                        rotate_z(&mut f, c, s);
                    }
                }
            }
            acc += f[0] * n[0] + f[1] * n[1] + f[2] * n[2];
        }
        acc
    });
    pr.iter().sum::<f64>() / nm as f64
}

/// `T (P(p) - P(0))` at each place.
pub fn d_places(places: &[f64], t_n: usize, d: Drive, threads: usize) -> Vec<f64> {
    d_places_n(&SUBS, places, t_n, d, threads)
}

/// [`d_places`] for a time-order sub-step list of any length.
pub fn d_places_n(subs: &[(usize, f64)], places: &[f64], t_n: usize, d: Drive, threads: usize) -> Vec<f64> {
    let mut all = vec![0.0];
    all.extend_from_slice(places);
    let p = p_places_n(subs, &all, t_n, d, threads);
    (1..all.len()).map(|i| t_n as f64 * (p[i] - p[0])).collect()
}

/// `T (P(p) - P(0))` at the listed places and at place 15, for each `T` in `ts`; the Richardson combination is made by `share`.
pub struct DTable {
    pub places: Vec<f64>,
    pub ts: Vec<usize>,
    /// `d[ti][pi]`, the last place index is place 15.
    pub d: Vec<Vec<f64>>,
}

pub fn dtable(places: &[f64], ts: &[usize], d: Drive, threads: usize) -> DTable {
    dtable_n(&SUBS, places, ts, d, threads)
}

/// [`dtable`] for a time-order sub-step list of any length: the last place is the whole beat (`subs.len()`).
pub fn dtable_n(subs: &[(usize, f64)], places: &[f64], ts: &[usize], d: Drive, threads: usize) -> DTable {
    let mut pl = places.to_vec();
    pl.push(subs.len() as f64);
    let dd = ts.iter().map(|t| d_places_n(subs, &pl, *t, d, threads)).collect();
    DTable { places: places.to_vec(), ts: ts.to_vec(), d: dd }
}

/// The Richardson combination of two (doubling) or three (doubling) values: `2 b - a`, or `(a - 6 b + 8 c)/3`.
pub fn richardson(v: &[f64]) -> f64 {
    match v.len() {
        1 => v[0],
        2 => 2.0 * v[1] - v[0],
        _ => v[0] / 3.0 - 2.0 * v[1] + 8.0 / 3.0 * v[2],
    }
}

impl DTable {
    /// `(D(15), D(p))` by Richardson on the table's `T`s at index `pi`, or on the subset `use_ts` (indices into `ts`).
    pub fn dd(&self, pi: usize, use_ts: &[usize]) -> (f64, f64) {
        let last = self.places.len();
        let v15: Vec<f64> = use_ts.iter().map(|&t| self.d[t][last]).collect();
        let vp: Vec<f64> = use_ts.iter().map(|&t| self.d[t][pi]).collect();
        (richardson(&v15), richardson(&vp))
    }
    /// `F(place) = D(p)/D(15)`.
    pub fn f(&self, pi: usize, use_ts: &[usize]) -> f64 {
        let (d15, dp) = self.dd(pi, use_ts);
        dp / d15
    }
}

/// Stake section 3 `shares`: `(D(15), F(place))` by Richardson on `ts`.
pub fn shares(place: Place, drive: Drive, ts: &[usize], threads: usize) -> (f64, f64) {
    shares_n(&SUBS, place, drive, ts, threads)
}

/// [`shares`] for a time-order sub-step list of any length.
pub fn shares_n(subs: &[(usize, f64)], place: Place, drive: Drive, ts: &[usize], threads: usize) -> (f64, f64) {
    let t = dtable_n(subs, &[place.0], ts, drive, threads);
    let idx: Vec<usize> = (0..ts.len()).collect();
    let (d15, dp) = t.dd(0, &idx);
    (d15, dp / d15)
}

// ------------------------------------------------------------------------------------------------------------------------------
// G9: the place rotation
// ------------------------------------------------------------------------------------------------------------------------------

/// G9: over every mode of the `l`-lattice and places `1..=14` and a few real places, the largest `|omega_p - omega_0|`; and the largest
/// component difference between place 15 and place 0. `cut = true` is plant (vi): the product of the first `p` sub-steps, not rotated.
pub fn g9(l: usize, cut: bool, threads: usize) -> (f64, f64) {
    let nm = l * l * l;
    let parts = chunks(nm, threads * 4);
    let rs = par_map(&parts, threads, |&(lo, hi)| {
        let (mut w, mut e15) = (0.0f64, 0.0f64);
        for idx in lo..hi {
            let k = mode_k(idx, l);
            let q0 = beat_from(k, 0.0);
            let o0 = omega_of(q0);
            for p in 1..15usize {
                let q = if cut { beat_cut(k, p) } else { beat_from(k, p as f64) };
                w = w.max((omega_of(q) - o0).abs());
            }
            if !cut {
                for p in [0.5f64, 2.5, 7.25, 14.75] {
                    w = w.max((omega_of(beat_from(k, p)) - o0).abs());
                }
            }
            let q15 = beat_from(k, 15.0);
            for i in 0..4 {
                e15 = e15.max((q15[i] - q0[i]).abs());
            }
        }
        (w, e15)
    });
    rs.iter().fold((0.0, 0.0), |a, b| (a.0.max(b.0), a.1.max(b.1)))
}

// ------------------------------------------------------------------------------------------------------------------------------
// WORLDS-CENSUS-1: lists of any length, the rotations of a matrix-order list, the class Z, the overlap of two readings, the scans
// (stake `conformance/unify/WORLDS_CENSUS1_STAKE.md`, "Code owed" 3). Nothing here prints; the caller applies the stake's bars.
// ------------------------------------------------------------------------------------------------------------------------------

/// The list-to-carrier bridge (a pure function). A MATRIX-order list of `(axis, alpha)` (entry 0 leftmost = latest in time, the form of
/// `holon_unify::lorentz3::Sub`) becomes the carrier's TIME-order `(axis, 2 alpha)` list: reversed, sizes doubled. For beat P it is `SUBS`.
pub fn subs_from_matrix_list(list: &[(usize, f64)]) -> Vec<(usize, f64)> {
    list.iter().rev().map(|&(a, alpha)| (a, 2.0 * alpha)).collect()
}

/// The quaternion of a matrix-order list at `k`: the product `rot(a_0, alpha_0 k) rot(a_1, alpha_1 k) ...` (the matrix product, same order).
pub fn matrix_list_quat(list: &[(usize, f64)], k: [f64; 3]) -> Q {
    let mut acc: Q = [1.0, 0.0, 0.0, 0.0];
    for &(a, alpha) in list {
        acc = mul(acc, rot(a, alpha * k[a]));
    }
    acc
}

/// The quaternions of every rotation of a matrix-order list at `k`: entry `p` is the product `list[p..] list[..p]` (the survey's reading of a place
/// `p` of a list: the beat as the electron sees it when read there). Prefix and suffix products, linear cost.
pub fn rotation_quats(list: &[(usize, f64)], k: [f64; 3]) -> Vec<Q> {
    let n = list.len();
    let qs: Vec<Q> = list.iter().map(|&(a, alpha)| rot(a, alpha * k[a])).collect();
    let mut pre = vec![[1.0, 0.0, 0.0, 0.0]; n + 1];
    for i in 0..n {
        pre[i + 1] = mul(pre[i], qs[i]);
    }
    let mut suf = vec![[1.0, 0.0, 0.0, 0.0]; n + 1];
    for i in (0..n).rev() {
        suf[i] = mul(qs[i], suf[i + 1]);
    }
    (0..n).map(|p| mul(suf[p], pre[p])).collect()
}

/// The survey of HELD-READS-1 on every rotation of a matrix-order list (`places` are the integers `0 .. n-1`, a place `p` read as the start of the
/// product `list[p..] list[..p]`): per read and place the ascending free modes; `miss` the nearest miss; `cone` the modes with `|v| < CONE_BAR`.
pub fn survey_rotations(list: &[(usize, f64)], l: usize, reads: &[[f64; 3]], threads: usize) -> FreeTable {
    let nm = l * l * l;
    let n = list.len();
    let rs = reads.len();
    let parts = chunks(nm, threads * 4);
    let partials = par_map(&parts, threads, |&(lo, hi)| {
        let mut p = Partial { free: vec![vec![Vec::new(); n]; rs], miss: vec![vec![f64::INFINITY; n]; rs], cone: 0 };
        for idx in lo..hi {
            let k = mode_k(idx, l);
            let q = rotation_quats(list, k);
            for (pi, qp) in q.iter().enumerate() {
                for (ri, nd) in reads.iter().enumerate() {
                    match sin_theta(*qp, *nd) {
                        None => {
                            if pi == 0 && ri == 0 {
                                p.cone += 1;
                            }
                        }
                        Some(s) => {
                            if s < FREE_BAR {
                                p.free[ri][pi].push(idx as u32);
                            } else if s < p.miss[ri][pi] {
                                p.miss[ri][pi] = s;
                            }
                        }
                    }
                }
            }
        }
        p
    });
    let places: Vec<f64> = (0..n).map(|p| p as f64).collect();
    let mut t = FreeTable { l, places, reads: reads.to_vec(), free: vec![vec![Vec::new(); n]; rs], miss: vec![vec![f64::INFINITY; n]; rs], cone: 0 };
    for p in partials {
        t.cone += p.cone;
        for ri in 0..rs {
            for pi in 0..n {
                t.free[ri][pi].extend_from_slice(&p.free[ri][pi]);
                if p.miss[ri][pi] < t.miss[ri][pi] {
                    t.miss[ri][pi] = p.miss[ri][pi];
                }
            }
        }
    }
    t
}

/// The reads of the free-mode survey: `e_1, e_2, e_3`, `(1,1,1)/sqrt3`, and the two generic reads (HELD-READS-1's six).
pub fn census_reads() -> Vec<(&'static str, [f64; 3])> {
    let s3 = 1.0 / 3.0f64.sqrt();
    vec![
        ("e_1", [1.0, 0.0, 0.0]),
        ("e_2", [0.0, 1.0, 0.0]),
        ("e_3", [0.0, 0.0, 1.0]),
        ("diag", [s3, s3, s3]),
        ("g_1", unit3([1.0, 2.0, 3.0])),
        ("g_2", unit3([3.0, -1.0, 2.0])),
    ]
}

/// The class Z: the modes of `U` with `|v| < Z_BAR` (the identity and minus the identity: no Bloch axis).
pub const Z_BAR: f64 = 1e-6;

/// The Bloch axis (a unit vector, a LINE: the sign is arbitrary) of a quaternion, `None` in the class Z.
pub fn bloch_axis(q: Q) -> Option<[f64; 3]> {
    let v = [q[1], q[2], q[3]];
    let vn = dot3(v, v).sqrt();
    if vn < Z_BAR {
        None
    } else {
        Some([v[0] / vn, v[1] / vn, v[2] / vn])
    }
}

/// `sin theta = |n_a x n_b|`, the angle between two axis LINES.
pub fn sin_axes(a: [f64; 3], b: [f64; 3]) -> f64 {
    let c = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    dot3(c, c).sqrt()
}

/// How the overlap compares two axes (the plants of the stake act here).
#[derive(Clone, Copy, PartialEq, Debug)]
pub enum OverlapMode {
    /// the stake's measure: the angle between lines, shared when `sin theta <= FREE_BAR`
    Lines,
    /// plant 16 `overlap_signed`: `n . n'` not the line (an axis and its negative are different)
    Signed,
    /// plant 17 `overlap_all`: the shared tolerance is 1
    TolAll,
    /// plant 28 `z_as_axis`: the axis of a mode in Z is a fixed vector, so such modes are counted as shared
    ZAsAxis,
}

/// A transform applied to a world's axes before they are compared (the controls of G-OVERLAP).
#[derive(Clone, Copy, PartialEq, Debug)]
pub enum AxisXf {
    None,
    /// every `n` negated (the same lines)
    Negate,
    /// every `n` rotated by `angle` about the unit vector `axis`
    Rotate { axis: [f64; 3], angle: f64 },
}

fn rotate_axis(n: [f64; 3], ax: [f64; 3], th: f64) -> [f64; 3] {
    let (s, c) = th.sin_cos();
    let d = dot3(ax, n);
    let cr = [ax[1] * n[2] - ax[2] * n[1], ax[2] * n[0] - ax[0] * n[2], ax[0] * n[1] - ax[1] * n[0]];
    [n[0] * c + cr[0] * s + ax[0] * d * (1.0 - c), n[1] * c + cr[1] * s + ax[1] * d * (1.0 - c), n[2] * c + cr[2] * s + ax[2] * d * (1.0 - c)]
}

/// The result of the overlap survey over `nw` worlds on the `l`-lattice. Pair `(a, b)`, `a < b`, is at `pair_index(nw, a, b)`.
pub struct Overlap {
    pub nw: usize,
    pub l: usize,
    /// modes outside Z (the denominator of every fraction; Z is the same set for every world, `z_consistent` says so)
    pub outside_z: usize,
    pub z_modes: Vec<u32>,
    pub z_consistent: bool,
    /// per pair: modes shared (`sin theta <= bar`), the sum and the maximum of `sin theta` over the modes outside Z
    pub shared: Vec<u32>,
    pub sum: Vec<f64>,
    pub max: Vec<f64>,
    /// per group of worlds: the modes (indices) outside Z shared by ALL pairs of the group
    pub group_shared: Vec<Vec<u32>>,
}

pub fn pair_index(nw: usize, a: usize, b: usize) -> usize {
    a * (2 * nw - a - 1) / 2 + (b - a - 1)
}

impl Overlap {
    pub fn frac(&self, a: usize, b: usize) -> f64 {
        self.shared[pair_index(self.nw, a, b)] as f64 / self.outside_z.max(1) as f64
    }
    pub fn mean(&self, a: usize, b: usize) -> f64 {
        self.sum[pair_index(self.nw, a, b)] / self.outside_z.max(1) as f64
    }
    pub fn maxsin(&self, a: usize, b: usize) -> f64 {
        self.max[pair_index(self.nw, a, b)]
    }
}

/// Overlap of `lists` (matrix-order `(axis, alpha)`, each read as its own product at `k`) on the `l`-lattice: for every mode, the Bloch axis of each
/// world (with its `AxisXf`), then every pair. `groups` are index sets of worlds; the result carries, per group, the modes outside Z shared by all
/// pairs of the group. `bar` is `FREE_BAR` (`1e-9`) in the stake.
pub fn overlap_survey(lists: &[Vec<(usize, f64)>], xf: &[AxisXf], groups: &[Vec<usize>], l: usize, bar: f64, mode: OverlapMode, threads: usize) -> Overlap {
    let nw = lists.len();
    assert_eq!(xf.len(), nw);
    let npair = nw * nw.saturating_sub(1) / 2;
    let nm = l * l * l;
    let mut in_group = vec![vec![false; nw]; groups.len()];
    for (g, set) in groups.iter().enumerate() {
        for &w in set {
            in_group[g][w] = true;
        }
    }
    let parts = chunks(nm, threads * 4);
    struct Part {
        shared: Vec<u32>,
        sum: Vec<f64>,
        max: Vec<f64>,
        outside: usize,
        z: Vec<u32>,
        z_bad: bool,
        gs: Vec<Vec<u32>>,
    }
    let fixed = [0.0, 0.0, 1.0];
    let res = par_map(&parts, threads, |&(lo, hi)| {
        let mut p = Part { shared: vec![0; npair], sum: vec![0.0; npair], max: vec![0.0; npair], outside: 0, z: Vec::new(), z_bad: false, gs: vec![Vec::new(); groups.len()] };
        let mut axes: Vec<Option<[f64; 3]>> = vec![None; nw];
        for idx in lo..hi {
            let k = mode_k(idx, l);
            let mut nz = 0usize;
            for w in 0..nw {
                let q = matrix_list_quat(&lists[w], k);
                axes[w] = bloch_axis(q).map(|n| match xf[w] {
                    AxisXf::None => n,
                    AxisXf::Negate => [-n[0], -n[1], -n[2]],
                    AxisXf::Rotate { axis, angle } => rotate_axis(n, axis, angle),
                });
                if axes[w].is_none() {
                    nz += 1;
                }
            }
            if nz == nw && mode != OverlapMode::ZAsAxis {
                p.z.push(idx as u32);
                continue;
            }
            if nz != 0 && nz != nw {
                p.z_bad = true;
            }
            if mode == OverlapMode::ZAsAxis {
                if nz == nw {
                    p.z.push(idx as u32);
                }
                for w in 0..nw {
                    if axes[w].is_none() {
                        axes[w] = Some(fixed);
                    }
                }
            } else if nz != 0 {
                continue;
            }
            p.outside += 1;
            let mut ok = vec![true; groups.len()];
            for a in 0..nw {
                let na = axes[a].unwrap();
                for b in a + 1..nw {
                    let nb = axes[b].unwrap();
                    let s = match mode {
                        OverlapMode::Signed => {
                            if dot3(na, nb) > 0.0 { sin_axes(na, nb) } else { 1.0 }
                        }
                        _ => sin_axes(na, nb),
                    };
                    let tol = if mode == OverlapMode::TolAll { 1.0 } else { bar };
                    let pi = pair_index(nw, a, b);
                    if s <= tol {
                        p.shared[pi] += 1;
                    } else {
                        for g in 0..groups.len() {
                            if in_group[g][a] && in_group[g][b] {
                                ok[g] = false;
                            }
                        }
                    }
                    p.sum[pi] += s;
                    if s > p.max[pi] {
                        p.max[pi] = s;
                    }
                }
            }
            for g in 0..groups.len() {
                if ok[g] {
                    p.gs[g].push(idx as u32);
                }
            }
        }
        p
    });
    let mut out = Overlap { nw, l, outside_z: 0, z_modes: Vec::new(), z_consistent: true, shared: vec![0; npair], sum: vec![0.0; npair], max: vec![0.0; npair], group_shared: vec![Vec::new(); groups.len()] };
    for p in res {
        out.outside_z += p.outside;
        out.z_modes.extend_from_slice(&p.z);
        out.z_consistent &= !p.z_bad;
        for i in 0..npair {
            out.shared[i] += p.shared[i];
            out.sum[i] += p.sum[i];
            if p.max[i] > out.max[i] {
                out.max[i] = p.max[i];
            }
        }
        for g in 0..groups.len() {
            out.group_shared[g].extend_from_slice(&p.gs[g]);
        }
    }
    out
}

/// `S90`: the modes of the `l`-lattice with at most one nonzero momentum index (`3 (l-1) + 1` of them), minus those in `z`.
pub fn set_s90(l: usize, z: &[u32]) -> Vec<u32> {
    (0..l * l * l)
        .filter(|&i| mode_m(i, l).iter().filter(|&&x| x != 0).count() <= 1)
        .map(|i| i as u32)
        .filter(|i| !z.contains(i))
        .collect()
}

/// `S368`: the modes with at least two momentum components in `{0, pi}` (`3 * 4 l - 3 * 8 + 8` of them on an even `l`), minus those in `z`.
pub fn set_s368(l: usize, z: &[u32]) -> Vec<u32> {
    let half = l / 2;
    (0..l * l * l)
        .filter(|&i| mode_m(i, l).iter().filter(|&&x| x == 0 || x == half).count() >= 2)
        .map(|i| i as u32)
        .filter(|i| !z.contains(i))
        .collect()
}

// ---- the three scans of Family 9 (stake: "The scan for a structure not listed")

/// A flag raised by a scan: `(scan letter, column, detail)`.
#[derive(Clone, Debug, PartialEq)]
pub struct ScanFlag {
    pub scan: char,
    pub column: String,
    pub detail: String,
}

/// Scan A, constant column. `spread = max - min`; the column is "constant" (never divided) when `spread <= 1e-12`. Otherwise if `|mean| > 1e-9` the
/// relative spread is flagged when at most `1e-6`; if `|mean| <= 1e-9` the absolute spread is flagged when below `1e-9`. A constant column is flagged.
/// The caller leaves the excluded columns out of `cols`.
pub fn scan_a(cols: &[(String, Vec<f64>)]) -> Vec<ScanFlag> {
    let mut out = Vec::new();
    for (name, v) in cols {
        if v.is_empty() {
            continue;
        }
        let mx = v.iter().cloned().fold(f64::NEG_INFINITY, f64::max);
        let mn = v.iter().cloned().fold(f64::INFINITY, f64::min);
        let spread = mx - mn;
        let mean = v.iter().sum::<f64>() / v.len() as f64;
        if spread <= 1e-12 {
            out.push(ScanFlag { scan: 'A', column: name.clone(), detail: format!("constant {mean:.12e}") });
        } else if mean.abs() > 1e-9 {
            let rel = spread / mean.abs();
            if rel <= 1e-6 {
                out.push(ScanFlag { scan: 'A', column: name.clone(), detail: format!("relative spread {rel:.3e}") });
            }
        } else if spread < 1e-9 {
            out.push(ScanFlag { scan: 'A', column: name.clone(), detail: format!("absolute spread {spread:.3e} about zero") });
        }
    }
    out
}

fn median(v: &mut Vec<f64>) -> f64 {
    v.sort_by(|a, b| a.partial_cmp(b).unwrap());
    let n = v.len();
    if n % 2 == 1 { v[n / 2] } else { 0.5 * (v[n / 2 - 1] + v[n / 2]) }
}

/// Scan B, lone row. `s_rest` is the spread of the column over all rows but one; a row is lone when it differs from the median of the others by more
/// than `100 s_rest` if `s_rest > 1e-12`, and by more than `1e-6` if `s_rest <= 1e-12` (reported as "rest constant"). `skip` names the columns of the
/// other families, which are not scanned. `div0_plant` is plant 29 `scan_div0`: the rule divides by the rest's spread, so a constant rest divides by zero.
pub fn scan_b(cols: &[(String, Vec<f64>)], row_names: &[String], skip: &[&str], div0_plant: bool) -> Vec<ScanFlag> {
    let mut out = Vec::new();
    for (name, v) in cols {
        if skip.contains(&name.as_str()) || v.len() < 3 {
            continue;
        }
        for r in 0..v.len() {
            let mut rest: Vec<f64> = v.iter().enumerate().filter(|(i, _)| *i != r).map(|(_, x)| *x).collect();
            let mx = rest.iter().cloned().fold(f64::NEG_INFINITY, f64::max);
            let mn = rest.iter().cloned().fold(f64::INFINITY, f64::min);
            let s_rest = mx - mn;
            let med = median(&mut rest);
            let dev = (v[r] - med).abs();
            let label = row_names.get(r).cloned().unwrap_or_else(|| r.to_string());
            if div0_plant {
                // the fault: the ratio is formed whatever the rest's spread is
                let ratio = dev / s_rest;
                if !ratio.is_finite() || ratio > 100.0 {
                    out.push(ScanFlag { scan: 'B', column: name.clone(), detail: format!("row {label}: ratio {ratio}") });
                }
            } else if s_rest > 1e-12 {
                if dev > 100.0 * s_rest {
                    out.push(ScanFlag { scan: 'B', column: name.clone(), detail: format!("row {label}: |x - median| {dev:.3e} > 100 x rest spread {s_rest:.3e}") });
                }
            } else if dev > 1e-6 {
                out.push(ScanFlag { scan: 'B', column: name.clone(), detail: format!("row {label}: rest constant, |x - median| {dev:.3e}") });
            }
        }
    }
    out
}

/// Scan C, constant row-sum: each set of count columns (`sets[i] = (name, columns)`, every column one value per world) whose per-world sum is the
/// same for every world (spread `<= 1e-12`) is flagged.
pub fn scan_c(sets: &[(String, Vec<Vec<f64>>)]) -> Vec<ScanFlag> {
    let mut out = Vec::new();
    for (name, cols) in sets {
        if cols.is_empty() || cols[0].is_empty() {
            continue;
        }
        let nw = cols[0].len();
        let sums: Vec<f64> = (0..nw).map(|w| cols.iter().map(|c| c[w]).sum()).collect();
        let mx = sums.iter().cloned().fold(f64::NEG_INFINITY, f64::max);
        let mn = sums.iter().cloned().fold(f64::INFINITY, f64::min);
        if mx - mn <= 1e-12 {
            out.push(ScanFlag { scan: 'C', column: name.clone(), detail: format!("per-world sum constant {mx}") });
        }
    }
    out
}

// ------------------------------------------------------------------------------------------------------------------------------
// tests (small lattices only: 12, 16, and a 4-point flavour lattice; nothing here runs the staked 32-lattice)
// ------------------------------------------------------------------------------------------------------------------------------

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn beat_from_zero_is_the_walks_beat() {
        let l = 12;
        for idx in 0..l * l * l {
            let k = mode_k(idx, l);
            let (a, b) = (beat(true, k), beat_from(k, 0.0));
            for i in 0..4 {
                assert!((a[i] - b[i]).abs() < 1e-12);
            }
        }
    }

    #[test]
    fn place_fifteen_is_place_zero_and_omega_is_place_independent() {
        // D7 and G9 on a small lattice
        let (w, e15) = g9(12, false, 2);
        assert!(w < 1e-12, "omega differs between places: {}", w);
        assert!(e15 == 0.0, "place 15 differs from place 0: {}", e15);
        // plant (vi) is caught: the cut product has another omega
        let (wc, _) = g9(12, true, 2);
        assert!(wc > 1e-3, "plant (vi) not caught: {}", wc);
    }

    #[test]
    fn split_place_cases() {
        assert_eq!(split_place(15.0), (0, 0.0));
        assert_eq!(split_place(7.0), (7, 0.0));
        let (i, f) = split_place(7.5);
        assert_eq!(i, 7);
        assert!((f - 0.5).abs() < 1e-12);
    }

    #[test]
    fn d8_axis_waves_are_free_at_every_place() {
        let l = 16;
        let places: Vec<f64> = (0..15).map(|p| p as f64).collect();
        let mut checked = 0;
        for a in 0..3 {
            let mut n = [0.0; 3];
            n[a] = 1.0;
            for ma in 0..l {
                for mb in [0usize, l / 2] {
                    for mc in [0usize, l / 2] {
                        let mut m = [0usize; 3];
                        m[a] = ma;
                        m[(a + 1) % 3] = mb;
                        m[(a + 2) % 3] = mc;
                        let k = m.map(|x| 2.0 * PI * x as f64 / l as f64);
                        if phase(true, k).0 < CONE_BAR {
                            continue;
                        }
                        // v != 0 at every place (omega is place independent)
                        assert!(free_along(k, &places, n), "axis wave {:?} not free along e_{}", m, a + 1);
                        checked += 1;
                    }
                }
            }
        }
        assert!(checked > 20);
    }

    #[test]
    fn d6_odd_m_has_no_period_1_2_or_4() {
        let l = 16;
        for m0 in (1..l).step_by(2) {
            for m1 in (1..l).step_by(2) {
                for m2 in (1..l).step_by(2) {
                    let k = [m0, m1, m2].map(|x| 2.0 * PI * x as f64 / l as f64);
                    let n = period(phase(false, k).1, PERIOD_TOL);
                    assert!(n != 1 && n != 2 && n != 4, "odd mode {:?} has frame period {}", [m0, m1, m2], n);
                }
            }
        }
    }

    #[test]
    fn persistence_matches_the_three_by_three_map() {
        let l = 12;
        let n3 = [0.0, 0.0, 1.0];
        // a free mode persists
        let free = [0.0, 0.0, 2.0 * PI / l as f64];
        assert!(persists(free, 3.0, n3, HREAD, 500) > 1.0 - 1e-12);
        // a non-free mode agrees with the prediction
        for idx in [5usize, 100, 777, 1500] {
            let k = mode_k(idx, l);
            for p in [0.0, 4.0, 9.5] {
                let a = persists(k, p, unit3([1.0, 1.0, 1.0]), HREAD, 300);
                let b = predict_persists(k, p, unit3([1.0, 1.0, 1.0]), HREAD, 300);
                assert!((a - b).abs() < 1e-10, "{} vs {}", a, b);
            }
        }
        // the skipped instrument disagrees on a mode that does not persist
        let k = mode_k(777, l);
        let bad = persists_skipped(k, 4.0, unit3([1.0, 1.0, 1.0]), HREAD, 300);
        let b = predict_persists(k, 4.0, unit3([1.0, 1.0, 1.0]), HREAD, 300);
        assert!((bad - b).abs() > 1e-6);
    }

    #[test]
    fn exclusive_counts_and_triples() {
        let free = vec![vec![1u32, 2], vec![2, 3], vec![4]];
        let e = exclusive_in(&free, &[0, 1, 2]);
        assert_eq!(e, vec![vec![1], vec![3], vec![4]]);
        let e2 = exclusive_in(&free, &[0, 1]);
        assert_eq!(e2, vec![vec![1], vec![3]]);
        assert_eq!(triple_total(&[&free], &[0, 1, 2]), 3);
        assert_eq!(intersect_sorted(&[1, 3, 5], &[3, 4, 5]), vec![3, 5]);
    }

    #[test]
    fn free_table_small_lattice_axis_reads_have_no_exclusive_mode() {
        // the reviewer's structural fact, checked on a lattice that is not the staked one: every place has a twin, so E = 0 for the axis reads
        let reads: Vec<[f64; 3]> = read_axes().iter().take(3).map(|r| r.1).collect();
        let places: Vec<f64> = (0..15).map(|p| p as f64).collect();
        let t = survey_free(16, &reads, &places, 2);
        let all: Vec<usize> = (0..15).collect();
        for r in 0..3 {
            for e in exclusive_in(&t.free[r], &all) {
                assert!(e.is_empty());
            }
        }
        assert!(t.free[0][0].len() > 0);
    }

    #[test]
    fn eig_moduli_known() {
        let d = [[0.5, 0.0, 0.0], [0.0, -0.7, 0.0], [0.0, 0.0, 0.9]];
        let e = eig_moduli(&d);
        assert!((e[0] - 0.5).abs() < 1e-12 && (e[1] - 0.7).abs() < 1e-12 && (e[2] - 0.9).abs() < 1e-12);
        let r = [[0.0, -0.8, 0.0], [0.8, 0.0, 0.0], [0.0, 0.0, 0.3]];
        let e = eig_moduli(&r);
        assert!((e[0] - 0.3).abs() < 1e-12 && (e[1] - 0.8).abs() < 1e-12 && (e[2] - 0.8).abs() < 1e-12);
    }

    #[test]
    fn comb_positions() {
        assert_eq!(comb_places(3, 0.0), vec![0.0, 5.0, 10.0]);
        assert_eq!(comb_places(15, 0.0), (0..15).map(|x| x as f64).collect::<Vec<_>>());
        let r = Reads::Many(Comb { m: 2, phase: 3.0 });
        assert_eq!(r.positions(), vec![3.0, 10.5]);
    }

    const SMALL: Lattice = Lattice::Small { l: 4, half: true };

    #[test]
    fn d1_one_spectrum_for_every_place_and_the_tilt_plant_breaks_it() {
        let r = d1_scan(SMALL, None, 2);
        assert!(r.max_diff < 1e-12, "D1: {}", r.max_diff);
        assert!(r.max_mod < 1.0, "D3 on the half-offset lattice");
        let t = d1_scan(SMALL, Some((2, 0.3)), 2);
        assert!(t.max_diff > 1e-7, "plant (ii) not caught by D1: {}", t.max_diff);
    }

    #[test]
    fn d2_closed_form_matches_the_run_and_h2_holds() {
        let a = 0.05;
        for place in [0.0, 3.0, 7.5, 15.0] {
            let mut w = Held::new(SMALL, DELTA, HREAD, Reads::One(Place(place)), None);
            for _ in 0..3000 {
                w.beat(Pump::Linear(a));
            }
            let closed = rho_ss_closed(SMALL, Place(place), a, None);
            assert!((w.rho() - closed).abs() < 1e-10, "place {}: {} vs {}", place, w.rho(), closed);
            let rho_ss = w.rho();
            w.beat(Pump::Off);
            let h2 = ((rho_ss - w.rho()) - a * (1.0 - w.rho())).abs();
            assert!(h2 < 1e-12, "H2 {}", h2);
            // the cut curve: first beat equals the closed form
            let cut = rho_cut_closed(SMALL, Place(place), a, None, 5);
            assert!((cut[0] - closed).abs() < 1e-10);
            assert!((cut[1] - w.rho()).abs() < 1e-10, "cut(1): {} vs {}", cut[1], w.rho());
        }
    }

    #[test]
    fn plant_iii_early_pump_and_plant_ii_tilt_leave_the_closed_form() {
        let a = 0.05;
        let place = 7.0;
        let mut w = Held::new(SMALL, DELTA, HREAD, Reads::One(Place(place)), None);
        w.pump_early = true;
        for _ in 0..3000 {
            w.beat(Pump::Linear(a));
        }
        let closed = rho_ss_closed(SMALL, Place(place), a, None);
        assert!((w.rho() - closed).abs() > 1e-9, "plant (iii) not caught");
        let bits = vec![1u32; SMALL.n_modes()];
        let mut t = Held::with_groups(SMALL, DELTA, HREAD, Reads::One(Place(place)), bits, 1, Some((2, 0.3)));
        for _ in 0..3000 {
            t.beat(Pump::Linear(a));
        }
        assert!((t.rho() - closed).abs() > 1e-9, "plant (ii) not caught by D2");
    }

    #[test]
    fn d4_symmetric_pump_has_no_momentum_and_the_skew_pump_has() {
        let a = 0.05;
        let mut w = Held::new(SMALL, DELTA, HREAD, Reads::One(Place(0.0)), None);
        for _ in 0..200 {
            w.beat(Pump::Linear(a));
        }
        let p = w.pump_momentum(&w.before_dot.clone());
        assert!(p.iter().all(|x| x.abs() < 1e-13), "{:?}", p);
        let mut s = Held::new(SMALL, DELTA, HREAD, Reads::One(Place(0.0)), None);
        for _ in 0..200 {
            s.beat(Pump::Skew(a));
        }
        let ps = s.pump_momentum(&s.before_dot.clone());
        assert!(ps.iter().any(|x| x.abs() > 1e-5), "{:?}", ps);
    }

    #[test]
    fn comb_of_one_read_is_the_single_read() {
        let a = 0.05;
        let mut w1 = Held::new(SMALL, DELTA, HREAD, Reads::One(Place(0.0)), None);
        let mut w2 = Held::new(SMALL, DELTA, HREAD, Reads::Many(Comb { m: 1, phase: 0.0 }), None);
        for _ in 0..50 {
            w1.beat(Pump::Linear(a));
            w2.beat(Pump::Linear(a));
        }
        assert!((w1.rho() - w2.rho()).abs() < 1e-15);
    }

    #[test]
    fn real_place_code_equals_integer_code_in_the_dial() {
        // G6 (a) in miniature: T = 16
        let d = NO_DRIVE;
        let pl = [3.0, 7.0, 15.0];
        let a = p_places(&pl, 16, d, 2);
        for (i, p) in pl.iter().enumerate() {
            let b = p_sequential(*p as usize, 16, d, 2);
            assert!((a[i] - b).abs() < 1e-12, "place {}: {} vs {}", p, a[i], b);
        }
    }

    #[test]
    fn richardson_weights() {
        assert!((richardson(&[1.0, 3.0]) - 5.0).abs() < 1e-15);
        // a sequence a + b/T exactly extrapolated
        let f = |t: f64| 2.0 + 3.0 / t;
        assert!((richardson(&[f(1.0), f(2.0)]) - 2.0).abs() < 1e-12);
        assert!((richardson(&[f(1.0), f(2.0), f(4.0)]) - 2.0).abs() < 1e-12);
    }
}

/// Sorted eigenvalue moduli of the flavour beat map of every mode, for reads at `positions` (H-same and the comb rows).
pub fn spectrum(lat: Lattice, positions: &[f64], threads: usize) -> Vec<[f64; 3]> {
    let l = lat.l();
    let n = chi_axis();
    let parts = chunks(lat.n_modes(), threads * 4);
    let rs = par_map(&parts, threads, |&(lo, hi)| {
        (lo..hi).map(|idx| eig_moduli(&beat_matrix(&gvec(lat.k_of(mode_m(idx, l))), positions, DELTA, HREAD, None, n))).collect::<Vec<[f64; 3]>>()
    });
    rs.into_iter().flatten().collect()
}

#[cfg(test)]
mod census_tests {
    //! WORLDS-CENSUS-1: the generalised code keeps beat P's numbers bit for bit (the old bodies are copied here from before the change and compared
    //! with `to_bits`), and the bridge, the rotations, the survey, the overlap and the scans behave as the stake says on small cases.
    use super::*;

    fn old_beat_from(k: [f64; 3], place: f64) -> Q {
        let s = substeps(k);
        let (i, f) = {
            let x = place.rem_euclid(15.0);
            let mut i = x.floor() as usize;
            let mut f = x - i as f64;
            if f < 1e-12 {
                f = 0.0;
            } else if f > 1.0 - 1e-12 {
                f = 0.0;
                i += 1;
            }
            (i % 15, f)
        };
        let mut acc: Q = [1.0, 0.0, 0.0, 0.0];
        if f > 0.0 {
            acc = mul(rot(s[i].0, (1.0 - f) * s[i].1), acc);
            for j in 1..15 {
                let t = s[(i + j) % 15];
                acc = mul(rot(t.0, t.1), acc);
            }
            acc = mul(rot(s[i].0, f * s[i].1), acc);
        } else {
            for j in 0..15 {
                let t = s[(i + j) % 15];
                acc = mul(rot(t.0, t.1), acc);
            }
        }
        acc
    }
    fn old_gvec(k: [f64; 3]) -> [f64; 15] {
        let mut g = [0.0; 15];
        for (s, (a, c)) in SUBS.iter().enumerate() {
            g[s] = 1.0 - (c * k[*a]).cos();
        }
        g
    }
    fn old_cum(g: &[f64; 15], place: f64) -> f64 {
        if place >= 15.0 {
            return g.iter().sum();
        }
        let i = place.floor() as usize;
        let f = place - i as f64;
        g[..i].iter().sum::<f64>() + f * g[i]
    }
    /// the body of `p_places` before the generalisation
    fn old_p_places(places: &[f64], t_n: usize, d: Drive, threads: usize) -> Vec<f64> {
        let n = chi_axis();
        let sched = dial_sched(t_n, d);
        let nm = DL * DL * DL;
        let parts = chunks(nm, threads * 4);
        let pr = par_map(&parts, threads, |&(lo, hi)| {
            let mut acc = vec![0.0f64; places.len()];
            for idx in lo..hi {
                let m = mode_m(idx, DL);
                let k = m.map(|x| 2.0 * PI * (x as f64 + 0.5) / DL as f64);
                let g = old_gvec(k);
                let mut f = vec![n; places.len()];
                for &(delta, h, boost) in &sched {
                    let e = (-h).exp();
                    let mut pre = [0.0f64; 16];
                    let mut th = [0.0f64; 15];
                    for s in 0..15 {
                        th[s] = delta * g[s] * if d.axes[SUBS[s].0] { boost } else { 1.0 };
                        pre[s + 1] = pre[s] + th[s];
                    }
                    for (pi, pl) in places.iter().enumerate() {
                        let before = if *pl >= 15.0 {
                            pre[15]
                        } else {
                            let i = pl.floor() as usize;
                            pre[i] + (pl - i as f64) * th[i]
                        };
                        let after = pre[15] - before;
                        let (s1, c1) = before.sin_cos();
                        rotate_z(&mut f[pi], c1, s1);
                        read_vec(&mut f[pi], &n, e);
                        let (s2, c2) = after.sin_cos();
                        rotate_z(&mut f[pi], c2, s2);
                    }
                }
                for pi in 0..places.len() {
                    acc[pi] += f[pi][0] * n[0] + f[pi][1] * n[1] + f[pi][2] * n[2];
                }
            }
            acc
        });
        let mut out = vec![0.0; places.len()];
        for a in pr {
            for i in 0..places.len() {
                out[i] += a[i];
            }
        }
        out.iter().map(|x| x / nm as f64).collect()
    }

    #[test]
    fn p_wrappers_are_bit_for_bit_the_old_code() {
        let l = 8;
        for idx in 0..l * l * l {
            let k = mode_k(idx, l);
            for place in [0.0, 1.0, 2.5, 7.25, 14.0, 14.75, 15.0, 16.0] {
                let (a, b) = (beat_from(k, place), old_beat_from(k, place));
                for i in 0..4 {
                    assert_eq!(a[i].to_bits(), b[i].to_bits(), "beat_from {idx} {place}");
                }
            }
            let (ga, gb) = (gvec(k), old_gvec(k));
            for i in 0..15 {
                assert_eq!(ga[i].to_bits(), gb[i].to_bits());
            }
            for place in [0.0, 3.0, 4.5, 15.0, 20.0] {
                assert_eq!(cum(&ga, place).to_bits(), old_cum(&gb, place).to_bits());
            }
        }
        for d in [NO_DRIVE, Drive { eps: 0.1, axes: [true, false, false], swing: Some((2.0, 0.3)) }] {
            let pl = [0.0, 2.0, 7.5, 15.0];
            let (a, b) = (p_places(&pl, 8, d, 2), old_p_places(&pl, 8, d, 2));
            for i in 0..pl.len() {
                assert_eq!(a[i].to_bits(), b[i].to_bits(), "p_places {i}");
            }
        }
    }

    fn p_matrix() -> Vec<(usize, f64)> {
        let mut v = Vec::new();
        for o in [[2usize, 0, 1], [1, 2, 0], [0, 1, 2]] {
            for (a, w) in [(o[0], 0.5), (o[1], 0.5), (o[2], 1.0), (o[1], 0.5), (o[0], 0.5)] {
                v.push((a, w));
            }
        }
        v
    }

    #[test]
    fn the_bridge_of_beat_p_is_subs() {
        assert_eq!(subs_from_matrix_list(&p_matrix()), SUBS.to_vec());
    }

    #[test]
    fn rotations_of_p_are_the_walks_quaternion_at_every_place() {
        let l = p_matrix();
        let k = [0.4, -1.1, 2.3];
        let q = rotation_quats(&l, k);
        assert_eq!(q.len(), 15);
        let full = beat(true, k);
        for i in 0..4 {
            assert!((q[0][i] - full[i]).abs() < 1e-13);
        }
        // a rotation has the same omega as the beat
        for p in 0..15 {
            assert!((omega_of(q[p]) - omega_of(full)).abs() < 1e-12);
        }
        // matrix place p is the time place (15 - p) mod 15 of the carrier list
        let subs = subs_from_matrix_list(&l);
        for p in 0..15 {
            let t = beat_from_n(&subs, k, ((15 - p) % 15) as f64);
            for i in 0..4 {
                assert!((q[p][i] - t[i]).abs() < 1e-12, "place {p}");
            }
        }
    }

    #[test]
    fn survey_on_p_has_the_banked_free_counts() {
        let l = p_matrix();
        let reads: Vec<[f64; 3]> = census_reads().into_iter().map(|(_, n)| n).collect();
        let t = survey_rotations(&l, 32, &reads, 4);
        let diag: Vec<usize> = (0..15).map(|p| t.free[3][p].len()).collect();
        assert_eq!(diag, vec![0, 12, 20, 20, 12, 0, 12, 20, 20, 12, 0, 12, 20, 20, 12]);
        let mut all: Vec<u32> = (0..15).flat_map(|p| t.free[3][p].iter().cloned()).collect();
        all.sort();
        all.dedup();
        // the survey in the carrier's own time order gives the same sets at the mirrored places
        let subs = subs_from_matrix_list(&l);
        let tt = survey_free_n(&subs, 32, &reads[3..4], &(0..15).map(|p| p as f64).collect::<Vec<_>>(), 4);
        for p in 0..15 {
            assert_eq!(t.free[3][p], tt.free[0][(15 - p) % 15], "place {p}");
        }
    }

    #[test]
    fn z_class_has_the_origin_and_the_three_pi_waves() {
        let l = p_matrix();
        let ov = overlap_survey(&[l.clone(), l.clone()], &[AxisXf::None, AxisXf::None], &[vec![0, 1]], 32, FREE_BAR, OverlapMode::Lines, 4);
        for m in [[0, 0, 0], [16, 0, 0], [0, 16, 0], [0, 0, 16]] {
            let idx = (m[0] * 32 + m[1]) * 32 + m[2];
            assert!(ov.z_modes.contains(&(idx as u32)), "{m:?}");
        }
        assert!(ov.z_consistent);
        assert_eq!(ov.outside_z + ov.z_modes.len(), 32768);
        assert_eq!(ov.shared[0] as usize, ov.outside_z);
        assert!(ov.maxsin(0, 1) < 1e-13);
        // S90 and S368 are shared by the pair, as sets (an axis wave has its axis on a line)
        let s90 = set_s90(32, &ov.z_modes);
        assert_eq!(s90.len() + ov.z_modes.iter().filter(|&&i| mode_m(i as usize, 32).iter().filter(|&&x| x != 0).count() <= 1).count(), 3 * 31 + 1);
        let s368 = set_s368(32, &[]);
        assert_eq!(s368.len(), 3 * 128 - 3 * 8 + 8);
    }

    #[test]
    fn overlap_controls() {
        let l = p_matrix();
        let two = [l.clone(), l.clone()];
        let run = |xf: [AxisXf; 2], mode: OverlapMode| overlap_survey(&two, &xf, &[], 16, FREE_BAR, mode, 2);
        // the pair (P, P with every axis negated): lines, not vectors, so sin theta = 0
        let neg = run([AxisXf::None, AxisXf::Negate], OverlapMode::Lines);
        assert_eq!(neg.shared[0] as usize, neg.outside_z);
        // plant 16: the signed comparison does not see them as one
        let sgn = run([AxisXf::None, AxisXf::Negate], OverlapMode::Signed);
        assert_eq!(sgn.shared[0], 0);
        // the control rotated by 0.3 rad about (1,2,3)/sqrt14 shares fewer than 1%
        let rotd = run([AxisXf::None, AxisXf::Rotate { axis: unit3([1.0, 2.0, 3.0]), angle: 0.3 }], OverlapMode::Lines);
        assert!((rotd.shared[0] as f64) < 0.01 * rotd.outside_z as f64);
        // plant 17: tolerance 1 shares everything
        let all = run([AxisXf::None, AxisXf::Rotate { axis: unit3([1.0, 2.0, 3.0]), angle: 0.3 }], OverlapMode::TolAll);
        assert_eq!(all.shared[0] as usize, all.outside_z);
        // plant 28: Z counted as shared (the denominator then holds the Z modes too)
        let zz = run([AxisXf::None, AxisXf::Rotate { axis: unit3([1.0, 2.0, 3.0]), angle: 0.3 }], OverlapMode::ZAsAxis);
        assert!(zz.shared[0] >= rotd.shared[0] + 4);
    }

    #[test]
    fn scans_on_a_synthetic_record() {
        let rows: Vec<String> = (0..6).map(|i| format!("w{i}")).collect();
        let cols = vec![
            ("const".to_string(), vec![0.3; 6]),
            ("moves".to_string(), vec![0.1, 0.2, 0.3, 0.4, 0.5, 0.6]),
            ("rest_const_lone".to_string(), vec![1.0, 1.0, 1.0, 1.0, 1.0, 1.5]),
            ("zero_mean".to_string(), vec![1e-11, -1e-11, 0.0, 1e-11, 0.0, -1e-11]),
        ];
        let a = scan_a(&cols);
        let names: Vec<&str> = a.iter().map(|f| f.column.as_str()).collect();
        assert!(names.contains(&"const"));
        assert!(!names.contains(&"moves"));
        assert!(names.contains(&"zero_mean"));
        let b = scan_b(&cols, &rows, &[], false);
        assert!(b.iter().any(|f| f.column == "rest_const_lone" && f.detail.contains("rest constant") && f.detail.starts_with("row w5")));
        assert!(!b.iter().any(|f| f.column == "moves"));
        // plant 29: dividing by the rest's spread flags the constant column's every row or gives NaN
        let b0 = scan_b(&cols, &rows, &[], true);
        assert!(b0.iter().any(|f| f.column == "const"));
        // scan C
        let sets = vec![("sum_const".to_string(), vec![vec![1.0, 2.0, 3.0], vec![2.0, 1.0, 0.0]]), ("sum_moves".to_string(), vec![vec![1.0, 2.0, 3.0], vec![2.0, 2.0, 0.0]])];
        let c = scan_c(&sets);
        assert_eq!(c.len(), 1);
        assert_eq!(c[0].column, "sum_const");
    }

    #[test]
    fn shares_n_on_p_equals_shares() {
        let ts = [16usize, 32];
        let (d1, f1) = shares(Place(2.0), NO_DRIVE, &ts, 2);
        let (d2, f2) = shares_n(&SUBS, Place(2.0), NO_DRIVE, &ts, 2);
        assert_eq!((d1.to_bits(), f1.to_bits()), (d2.to_bits(), f2.to_bits()));
        // a doubled list (P twice) has the whole turn twice as long, and F is symmetric about the middle
        let mut pp = SUBS.to_vec();
        pp.extend_from_slice(&SUBS);
        let t3 = [256usize, 512, 1024];
        let t = dtable_n(&pp, &[10.0, 15.0], &t3, NO_DRIVE, 2);
        let f10 = t.f(0, &[0, 1, 2]);
        let f15 = t.f(1, &[0, 1, 2]);
        assert!((f15 - 0.5).abs() < 1e-4, "{f15}");
        assert!(f10 > 0.2 && f10 < 0.4, "{f10}");
    }
}
