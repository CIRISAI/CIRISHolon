//! THE FOURTH DRIVER'S TWIN (`engine/kernel/SPEC_HAND1_DRIVE_AMEND6.md`): the third driver's twin with the read inside the loop (`--read`).
//! HAND-1 (stage B) Rust twin of `engine/kernel/hand1_drive3.mjs`: the difference from `q = 0`, added up as an
//! exterior, one small cube for each singular centre and, when the run is nested, one shell of octaves for each
//! node (`SPEC_HAND1_DRIVE_AMEND4.md`, on `SPEC_HAND1_DRIVE_AMEND3.md`).
//!
//! The integrand is `holon_kernel_ref::hand1::Hand1` (the bit referee). Every constant, order and sum follows the
//! amendments, so every bit pattern and count of the line equals the driver's on any thread count.
//!
//! Usage:
//!   hand1_drive4_ref <list_id> <field> <axis_q> <q> <tol> <plants> <threads> [max_evals]
//!       [--i0 | --i0 <re_bits> <im_bits>] [--cost-only] [--amax <f64>] [--abig <f64>]
//!       [--drop-cube <p>] [--drop-shell <m>] [--centres]

use holon_kernel_ref::hand1::Hand1;
use std::sync::atomic::{AtomicBool, AtomicU64, AtomicUsize, Ordering};
use std::time::Instant;

const PI: f64 = std::f64::consts::PI; // 0x400921fb54442d18
const TWO_PI: f64 = 2.0 * PI; // 0x401921fb54442d18
const TWO_PI_3: f64 = (TWO_PI * TWO_PI) * TWO_PI; // 0x406f019b59389d7b
const STEP: f64 = PI / 4.0; // 0x3fe921fb54442d18
const GX: [f64; 4] = [-0.8611363115940526, -0.3399810435848563, 0.3399810435848563, 0.8611363115940526];
const GW: [f64; 4] = [0.3478548451374538, 0.6521451548625461, 0.6521451548625461, 0.3478548451374538];
const T3: f64 = PI / 3.0; // 0x3ff0c152382d7365
const HP: f64 = PI / 2.0; // 0x3ff921fb54442d18
const THETA: f64 = 0.6662394324925153; // 0x3fe551d55bbb8ced
const PMT: f64 = PI - THETA; // 0x4003cd85fd5549dd
const A_FRAC: f64 = 0.49;
const N_TOP: usize = 512;
const N_CTOP: usize = 24;
const EXT_MAX_DEPTH: u32 = 22;
const CUBE_MAX_DEPTH: u32 = 16;
const SHELL_MAX_DEPTH: u32 = 16;
const CULL_MARGIN: f64 = 1e-9;

fn hex(x: f64) -> String {
    format!("0x{:016x}", x.to_bits())
}

fn parse_f64(s: &str) -> f64 {
    if let Some(h) = s.strip_prefix("0x").or_else(|| s.strip_prefix("0X")) {
        if h.len() == 16 {
            let bits = u64::from_str_radix(h, 16).unwrap_or_else(|e| panic!("invalid hex f64 {s}: {e}"));
            return f64::from_bits(bits);
        }
    }
    let v: f64 = s.parse().unwrap_or_else(|e| panic!("invalid f64 {s}: {e}"));
    assert!(v.is_finite(), "non-finite f64 argument: {s}");
    v
}

fn parse_i32(s: &str, name: &str) -> i32 {
    if let Some(h) = s.strip_prefix("0x").or_else(|| s.strip_prefix("0X")) {
        i32::from_str_radix(h, 16).unwrap_or_else(|e| panic!("invalid hex {name} {s}: {e}"))
    } else {
        s.parse().unwrap_or_else(|e| panic!("invalid integer {name} {s}: {e}"))
    }
}

/// Amendment 3 section 2: the nodes of `list_id`, in the binding order.
fn nodes(list_id: i32) -> Vec<[f64; 3]> {
    let corner = |m: usize| -> [f64; 3] {
        [if m & 4 != 0 { PI } else { 0.0 }, if m & 2 != 0 { PI } else { 0.0 }, if m & 1 != 0 { PI } else { 0.0 }]
    };
    let mut v: Vec<[f64; 3]> = Vec::new();
    match list_id {
        0 | 1 => {
            v.push([0.0, 0.0, 0.0]);
            for a in 0..3 {
                for n in [1.0f64, -1.0, 2.0, -2.0] {
                    let mut k = [0.0f64; 3];
                    k[a] = n * T3;
                    v.push(k);
                }
            }
            for m in 1..8 {
                v.push(corner(m));
            }
            for m in 0..8usize {
                v.push([
                    if m & 4 != 0 { HP } else { -HP },
                    if m & 2 != 0 { HP } else { -HP },
                    if m & 1 != 0 { HP } else { -HP },
                ]);
            }
            for m in [0usize, 3, 5, 6] {
                let e = [
                    if m & 4 != 0 { 1.0f64 } else { -1.0 },
                    if m & 2 != 0 { 1.0f64 } else { -1.0 },
                    if m & 1 != 0 { 1.0f64 } else { -1.0 },
                ];
                v.push([e[0] * THETA, e[1] * THETA, e[2] * THETA]);
                v.push([e[0] * PMT, e[1] * PMT, e[2] * PMT]);
            }
            if list_id == 1 {
                for k in v.iter_mut() {
                    *k = [0.0 - k[0], 0.0 - k[1], 0.0 - k[2]];
                }
            }
        }
        4 => {
            for m in 0..8 {
                v.push(corner(m));
            }
        }
        _ => panic!("list_id {list_id} has no discrete node set (SPEC_HAND1_DRIVE_AMEND3.md section 2)"),
    }
    v
}

#[inline]
fn pd(x: f64, y: f64) -> f64 {
    let d = x - y;
    if d > PI {
        d - TWO_PI
    } else if d < -PI {
        d + TWO_PI
    } else {
        d
    }
}

#[inline]
fn psi(u: f64) -> f64 {
    if u >= 1.0 {
        return 0.0;
    }
    let u2 = u * u;
    let u3 = u2 * u;
    let u4 = u2 * u2;
    let s = ((35.0 - (84.0 * u)) + (70.0 * u2)) - (20.0 * u3);
    1.0 - (u4 * s)
}

#[inline]
fn psi2(u: f64) -> f64 {
    if u <= 0.5 {
        1.0
    } else if u >= 1.0 {
        0.0
    } else {
        psi((2.0 * u) - 1.0)
    }
}

#[inline]
fn wrap_once(x: f64) -> f64 {
    if x >= PI {
        x - TWO_PI
    } else if x < -PI {
        x + TWO_PI
    } else {
        x
    }
}

fn dist(a: [f64; 3], b: [f64; 3]) -> f64 {
    let mut d = 0.0f64;
    for ax in 0..3 {
        let x = pd(a[ax], b[ax]).abs();
        if x > d {
            d = x;
        }
    }
    d
}

struct Geo {
    /// Small cubes: centres and half-widths (amendment 3 section 2; in mode `--i0` the nodes alone).
    c: Vec<[f64; 3]>,
    a: Vec<f64>,
    /// The nodes, wrapped as a centre is.
    node: Vec<[f64; 3]>,
    /// Big cubes' half-widths `A_m` (amendment 4 section 2); used only when `nested`.
    big: Vec<f64>,
    /// `N_m + 1`, the radial boxes of node `m`'s shell.
    noct: Vec<usize>,
    nested: bool,
}

/// Amendment 3 section 2 (centres, half-widths) and amendment 4 section 2 (big cubes, nested or plain, octaves).
fn geometry(node_list: &[[f64; 3]], q_vec: [f64; 3], amax: f64, abig: f64, i0_mode: bool) -> Geo {
    let node: Vec<[f64; 3]> = node_list.iter().map(|n| [wrap_once(n[0]), wrap_once(n[1]), wrap_once(n[2])]).collect();
    let mut c: Vec<[f64; 3]> = Vec::with_capacity(3 * node_list.len());
    if i0_mode {
        c.extend(node.iter().copied());
    } else {
        for nd in node_list {
            for s in [0.0f64, 1.0, -1.0] {
                let mut x = [0.0f64; 3];
                for ax in 0..3 {
                    x[ax] = wrap_once(nd[ax] + (s * q_vec[ax]));
                }
                c.push(x);
            }
        }
    }
    let n = c.len();
    let mut a = vec![0.0f64; n];
    for p in 0..n {
        let mut dmin = f64::INFINITY;
        for pp in 0..n {
            if pp != p {
                let d = dist(c[p], c[pp]);
                if d < dmin {
                    dmin = d;
                }
            }
        }
        assert!(dmin >= 1e-6, "centre {p} coincides with another (dmin = {dmin}): refused");
        let mut ap = A_FRAC * dmin;
        if ap > amax {
            ap = amax;
        }
        a[p] = ap;
    }
    let nn = node.len();
    let mut big = vec![0.0f64; nn];
    let mut noct = vec![0usize; nn];
    let mut nested = !i0_mode;
    if !i0_mode {
        for m in 0..nn {
            let mut dmin = f64::INFINITY;
            for mm in 0..nn {
                if mm != m {
                    let d = dist(node[m], node[mm]);
                    if d < dmin {
                        dmin = d;
                    }
                }
            }
            let mut am = abig;
            if A_FRAC * dmin < am {
                am = A_FRAC * dmin;
            }
            big[m] = am;
            for p in (3 * m)..(3 * m + 3) {
                if !(dist(c[p], node[m]) + a[p] <= am / 2.0) {
                    nested = false;
                }
            }
        }
        if nested {
            for m in 0..nn {
                for p in 0..n {
                    if p / 3 != m {
                        assert!(
                            dist(c[p], node[m]) >= big[m] + a[p],
                            "centre {p} reaches into the big cube of node {m}: refused"
                        );
                    }
                }
                let mut nn_oct = 1usize;
                let mut r = big[m] / 2.0;
                while r > a[3 * m] / 4.0 {
                    r = r / 2.0;
                    nn_oct += 1;
                }
                noct[m] = nn_oct + 1;
            }
        }
    }
    Geo { c, a, node, big, noct, nested }
}

#[derive(Clone, Copy)]
struct StackEntry {
    c: [f64; 3],
    h: [f64; 3],
    v: [f64; 2],
    d: u32,
}

#[derive(Clone, Copy, Default)]
struct TaskResult {
    task: usize,
    acc: [f64; 2],
    evals: u64,
    kcalls: u64,
    boxes: u64,
    capped: u64,
    hit_cap: bool,
}

struct Ctx<'a> {
    referee: Hand1,
    list_id: i32,
    field: i32,
    plants: i32,
    q_vec: [f64; 3],
    q_neg: [f64; 3],
    i0_mode: bool,
    /// The scalar field: `D(k) = f(k; q)`, one kernel call (amendment 5).
    single: bool,
    geo: &'a Geo,
    cand: Vec<usize>,
    cand_big: Vec<usize>,
    kcalls: u64,
    /// Amendment 6: the read inside the loop, `(delta, eps, weight, rplants)`.
    read: Option<(f64, f64, i32, i32)>,
}

impl<'a> Ctx<'a> {
    #[inline]
    fn f(&mut self, q: [f64; 3], k: [f64; 3]) -> [f64; 2] {
        let rc = match self.read {
            Some((delta, eps, weight, rplants)) => self.referee.eval_read(self.list_id, self.field, self.plants, q, k, delta, eps, weight, rplants),
            None => self.referee.eval(self.list_id, self.field, self.plants, q, k),
        };
        if rc != 1 {
            panic!("the referee's point returned {rc} at k=({},{},{})", k[0], k[1], k[2]);
        }
        let v = self.referee.out;
        if !v[0].is_finite() || !v[1].is_finite() {
            panic!("non-finite integrand output ({},{}) at k=({},{},{})", v[0], v[1], k[0], k[1], k[2]);
        }
        self.kcalls += 1;
        v
    }

    /// Amendment 4 section 1: `D(k) = (f(k; q) + f(k; -q)) / 2 - f(k; 0)`; in mode `--i0`, `f(k; 0)`; for the
    /// scalar field, `f(k; q)` (amendment 5).
    #[inline]
    fn d(&mut self, k: [f64; 3]) -> [f64; 2] {
        if self.i0_mode {
            return self.f([0.0, 0.0, 0.0], k);
        }
        if self.single {
            let qp = self.q_vec;
            return self.f(qp, k);
        }
        let (qp, qm) = (self.q_vec, self.q_neg);
        let fp = self.f(qp, k);
        let fm = self.f(qm, k);
        let f0 = self.f([0.0, 0.0, 0.0], k);
        [(0.5 * (fp[0] + fm[0])) - f0[0], (0.5 * (fp[1] + fm[1])) - f0[1]]
    }

    /// The plain 64-point rule of `SPEC_HAND1_DRIVE.md` section 4.1 at one `q`.
    fn rule_plain(&mut self, q: [f64; 3], c: [f64; 3], h: [f64; 3]) -> [f64; 2] {
        let mut r0 = 0.0f64;
        let mut r1 = 0.0f64;
        for i in 0..4 {
            let gwi = GW[i];
            let k0 = c[0] + h[0] * GX[i];
            for j in 0..4 {
                let gwij = gwi * GW[j];
                let k1 = c[1] + h[1] * GX[j];
                for k in 0..4 {
                    let w = (((gwij * GW[k]) * h[0]) * h[1]) * h[2];
                    let k2 = c[2] + h[2] * GX[k];
                    let v = self.f(q, [k0, k1, k2]);
                    r0 = r0 + w * v[0];
                    r1 = r1 + w * v[1];
                }
            }
        }
        [r0, r1]
    }

    /// `W(k)` of the first small cube among `list` that holds `k`, else `0.0`.
    #[inline]
    fn w_small(geo: &Geo, list: &[usize], k: [f64; 3]) -> f64 {
        for &p in list {
            let ap = geo.a[p];
            let d0 = pd(k[0], geo.c[p][0]).abs();
            if !(d0 < ap) {
                continue;
            }
            let d1 = pd(k[1], geo.c[p][1]).abs();
            if !(d1 < ap) {
                continue;
            }
            let d2 = pd(k[2], geo.c[p][2]).abs();
            if !(d2 < ap) {
                continue;
            }
            return (psi(d0 / ap) * psi(d1 / ap)) * psi(d2 / ap);
        }
        0.0
    }

    /// `B(k)` of the first big cube among `list` that holds `k`, else `0.0`.
    #[inline]
    fn b_big(geo: &Geo, list: &[usize], k: [f64; 3]) -> f64 {
        for &m in list {
            let am = geo.big[m];
            let d0 = pd(k[0], geo.node[m][0]).abs();
            if !(d0 < am) {
                continue;
            }
            let d1 = pd(k[1], geo.node[m][1]).abs();
            if !(d1 < am) {
                continue;
            }
            let d2 = pd(k[2], geo.node[m][2]).abs();
            if !(d2 < am) {
                continue;
            }
            return (psi2(d0 / am) * psi2(d1 / am)) * psi2(d2 / am);
        }
        0.0
    }

    /// The exterior's rule (amendment 4 section 3).
    fn rule_ext(&mut self, c: [f64; 3], h: [f64; 3]) -> [f64; 2] {
        let geo = self.geo;
        self.cand.clear();
        for p in 0..geo.c.len() {
            let ap = geo.a[p];
            if pd(c[0], geo.c[p][0]).abs() <= h[0] + ap + CULL_MARGIN
                && pd(c[1], geo.c[p][1]).abs() <= h[1] + ap + CULL_MARGIN
                && pd(c[2], geo.c[p][2]).abs() <= h[2] + ap + CULL_MARGIN
            {
                self.cand.push(p);
            }
        }
        self.cand_big.clear();
        if geo.nested {
            for m in 0..geo.node.len() {
                let am = geo.big[m];
                if pd(c[0], geo.node[m][0]).abs() <= h[0] + am + CULL_MARGIN
                    && pd(c[1], geo.node[m][1]).abs() <= h[1] + am + CULL_MARGIN
                    && pd(c[2], geo.node[m][2]).abs() <= h[2] + am + CULL_MARGIN
                {
                    self.cand_big.push(m);
                }
            }
        }
        if self.cand.is_empty() && self.cand_big.is_empty() {
            // The box touches no cube: R = (R(q) + R(-q)) / 2 - R(0); R(0) alone in mode --i0; R(q) alone for
            // the scalar field.
            if self.single && !self.i0_mode {
                let qp = self.q_vec;
                return self.rule_plain(qp, c, h);
            }
            let r0v = self.rule_plain([0.0, 0.0, 0.0], c, h);
            if self.i0_mode {
                return r0v;
            }
            let (qp, qm) = (self.q_vec, self.q_neg);
            let rp = self.rule_plain(qp, c, h);
            let rm = self.rule_plain(qm, c, h);
            return [(0.5 * (rp[0] + rm[0])) - r0v[0], (0.5 * (rp[1] + rm[1])) - r0v[1]];
        }
        let mut r0 = 0.0f64;
        let mut r1 = 0.0f64;
        for i in 0..4 {
            let gwi = GW[i];
            let k0 = c[0] + h[0] * GX[i];
            for j in 0..4 {
                let gwij = gwi * GW[j];
                let k1 = c[1] + h[1] * GX[j];
                for k in 0..4 {
                    let w = (((gwij * GW[k]) * h[0]) * h[1]) * h[2];
                    let k2 = c[2] + h[2] * GX[k];
                    let kk = [k0, k1, k2];
                    let gb = 1.0 - Self::b_big(geo, &self.cand_big, kk);
                    if gb == 0.0 {
                        continue;
                    }
                    let g = gb * (1.0 - Self::w_small(geo, &self.cand, kk));
                    let v = self.d(kk);
                    r0 = r0 + (w * (g * v[0]));
                    r1 = r1 + (w * (g * v[1]));
                }
            }
        }
        [r0, r1]
    }

    /// One small cube's rule in the pyramid coordinates `(t, al, be)` (amendment 3 section 5, with `D`).
    fn rule_cube(&mut self, p: usize, m: usize, sg: f64, c: [f64; 3], h: [f64; 3]) -> [f64; 2] {
        let ap = self.geo.a[p];
        let cp = self.geo.c[p];
        let m1 = (m + 1) % 3;
        let m2 = (m + 2) % 3;
        let a3 = (ap * ap) * ap;
        let mut r0 = 0.0f64;
        let mut r1 = 0.0f64;
        for i in 0..4 {
            let gwi = GW[i];
            let t = c[0] + h[0] * GX[i];
            let at = ap * t;
            let pt = psi(t);
            let jac = a3 * (t * t);
            for j in 0..4 {
                let gwij = gwi * GW[j];
                let al = c[1] + h[1] * GX[j];
                let pa = psi(t * al.abs());
                for k in 0..4 {
                    let w = (((gwij * GW[k]) * h[0]) * h[1]) * h[2];
                    let be = c[2] + h[2] * GX[k];
                    let mut kk = [0.0f64; 3];
                    kk[m] = cp[m] + (at * sg);
                    kk[m1] = cp[m1] + (at * al);
                    kk[m2] = cp[m2] + (at * be);
                    let ww = (pt * pa) * psi(t * be.abs());
                    let jw = jac * ww;
                    let v = self.d(kk);
                    r0 = r0 + (w * (jw * v[0]));
                    r1 = r1 + (w * (jw * v[1]));
                }
            }
        }
        [r0, r1]
    }

    /// One shell's rule in the pyramid coordinates about node `nd` (amendment 4 section 3).
    fn rule_shell(&mut self, nd: usize, m: usize, sg: f64, c: [f64; 3], h: [f64; 3]) -> [f64; 2] {
        let geo = self.geo;
        let am = geo.big[nd];
        let cn = geo.node[nd];
        let own = [3 * nd, 3 * nd + 1, 3 * nd + 2];
        let m1 = (m + 1) % 3;
        let m2 = (m + 2) % 3;
        let a3 = (am * am) * am;
        let mut r0 = 0.0f64;
        let mut r1 = 0.0f64;
        for i in 0..4 {
            let gwi = GW[i];
            let t = c[0] + h[0] * GX[i];
            let at = am * t;
            let pt = psi2(t);
            let jac = a3 * (t * t);
            for j in 0..4 {
                let gwij = gwi * GW[j];
                let al = c[1] + h[1] * GX[j];
                let pa = psi2(t * al.abs());
                for k in 0..4 {
                    let w = (((gwij * GW[k]) * h[0]) * h[1]) * h[2];
                    let be = c[2] + h[2] * GX[k];
                    let mut kk = [0.0f64; 3];
                    kk[m] = cn[m] + (at * sg);
                    kk[m1] = cn[m1] + (at * al);
                    kk[m2] = cn[m2] + (at * be);
                    let b = (pt * pa) * psi2(t * be.abs());
                    let ww = (jac * b) * (1.0 - Self::w_small(geo, &own, kk));
                    if ww == 0.0 {
                        continue;
                    }
                    let v = self.d(kk);
                    r0 = r0 + (w * (ww * v[0]));
                    r1 = r1 + (w * (ww * v[1]));
                }
            }
        }
        [r0, r1]
    }
}

fn claim_evals(max_evals: u64, eval_counter: &AtomicU64, cap_flag: &AtomicBool, delta: u64) -> bool {
    if max_evals == 0 {
        return true;
    }
    if cap_flag.load(Ordering::Relaxed) {
        return false;
    }
    let prev = eval_counter.fetch_add(delta, Ordering::Relaxed);
    if prev.saturating_add(delta) > max_evals {
        cap_flag.store(true, Ordering::Relaxed);
        return false;
    }
    true
}

/// The adaptive stack of `SPEC_HAND1_DRIVE.md` section 4.2 over one top box, with a caller's rule.
#[allow(clippy::too_many_arguments)]
fn adapt(
    task: usize,
    rule: &mut dyn FnMut([f64; 3], [f64; 3]) -> [f64; 2],
    c0: [f64; 3],
    h0: [f64; 3],
    start_depth: u32,
    min_depth: u32,
    max_depth: u32,
    box_tol: f64,
    max_evals: u64,
    eval_counter: &AtomicU64,
    cap_flag: &AtomicBool,
    stack: &mut Vec<StackEntry>,
) -> TaskResult {
    let vol0 = (h0[0] * h0[1]) * h0[2];
    let mut acc0 = 0.0f64;
    let mut acc1 = 0.0f64;
    let mut boxes = 0u64;
    let mut evals = 0u64;
    let mut capped = 0u64;
    let mut hit_cap = false;

    if !claim_evals(max_evals, eval_counter, cap_flag, 64) {
        return TaskResult { task, acc: [acc0, acc1], evals, kcalls: 0, boxes, capped, hit_cap: true };
    }
    let root_v = rule(c0, h0);
    boxes += 1;
    evals += 64;

    let mut kids: [StackEntry; 8] = [StackEntry { c: [0.0; 3], h: [0.0; 3], v: [0.0; 2], d: 0 }; 8];
    stack.clear();
    stack.push(StackEntry { c: c0, h: h0, v: root_v, d: start_depth });

    while let Some(cur) = stack.pop() {
        if !claim_evals(max_evals, eval_counter, cap_flag, 512) {
            hit_cap = true;
            break;
        }
        let hc = [cur.h[0] / 2.0, cur.h[1] / 2.0, cur.h[2] / 2.0];
        let mut sum0 = 0.0f64;
        let mut sum1 = 0.0f64;
        let mut kid = 0usize;
        for sx in [-1.0f64, 1.0] {
            let cc0 = cur.c[0] + sx * hc[0];
            for sy in [-1.0f64, 1.0] {
                let cc1 = cur.c[1] + sy * hc[1];
                for sz in [-1.0f64, 1.0] {
                    let cc2 = cur.c[2] + sz * hc[2];
                    let cc = [cc0, cc1, cc2];
                    let v = rule(cc, hc);
                    sum0 = sum0 + v[0];
                    sum1 = sum1 + v[1];
                    kids[kid] = StackEntry { c: cc, h: hc, v, d: cur.d + 1 };
                    kid += 1;
                }
            }
        }
        boxes += 8;
        evals += 512;

        let e0 = (sum0 - cur.v[0]).abs();
        let e1 = (sum1 - cur.v[1]).abs();
        let err = if e0 >= e1 { e0 } else { e1 };
        let share = ((cur.h[0] * cur.h[1]) * cur.h[2]) / vol0;
        let limit = box_tol * share;

        if (err <= limit && cur.d + 1 >= min_depth) || cur.d + 1 >= max_depth {
            if err > limit {
                capped += 1;
            }
            acc0 = acc0 + sum0;
            acc1 = acc1 + sum1;
        } else {
            for k in kids {
                stack.push(k);
            }
        }
    }
    TaskResult { task, acc: [acc0, acc1], evals, kcalls: 0, boxes, capped, hit_cap }
}

fn is_bits(s: &str) -> bool {
    s.len() == 18 && (s.starts_with("0x") || s.starts_with("0X")) && s[2..].chars().all(|c| c.is_ascii_hexdigit())
}

fn main() {
    let raw_args: Vec<String> = std::env::args().skip(1).collect();
    let mut cost_only = false;
    let mut read: Option<(f64, f64, i32, i32)> = None;
    let mut rplants = 0i32;
    let (mut rd_delta_str, mut rd_eps_str) = (String::new(), String::new());
    let mut centres_only = false;
    let mut i0_mode = false;
    let mut i0 = [0.0f64; 2];
    let mut amax = 0.25f64;
    let mut amax_str = String::from("0.25");
    let mut abig = 0.3f64;
    let mut abig_str = String::from("0.3");
    let mut drop_cube: Option<usize> = None;
    let mut drop_shell: Option<usize> = None;
    let mut part_code: u8 = 0; // SPEC_HAND1_DRIVE_AMEND7: 0 all, 1 ext (tasks 0 .. 511), 2 near (the cubes and the shells)
    let mut pos: Vec<String> = Vec::new();
    let mut i = 0usize;
    while i < raw_args.len() {
        let a = &raw_args[i];
        match a.as_str() {
            "--read" => {
                rd_delta_str = raw_args[i + 1].clone();
                rd_eps_str = raw_args[i + 2].clone();
                assert!(is_bits(&rd_eps_str), "--read: eps must be 16 hexadecimal digits");
                read = Some((parse_f64(&rd_delta_str), parse_f64(&rd_eps_str), raw_args[i + 3].parse().expect("invalid weight"), 0));
                i += 3;
            }
            "--rplants" => {
                i += 1;
                rplants = raw_args[i].parse().expect("invalid --rplants");
            }
            "--cost-only" => cost_only = true,
            "--centres" => centres_only = true,
            "--i0" => {
                if i + 2 < raw_args.len() && is_bits(&raw_args[i + 1]) && is_bits(&raw_args[i + 2]) {
                    i0 = [parse_f64(&raw_args[i + 1]), parse_f64(&raw_args[i + 2])];
                    i += 2;
                } else {
                    i0_mode = true;
                }
            }
            "--amax" => {
                i += 1;
                amax_str = raw_args[i].clone();
                amax = parse_f64(&amax_str);
            }
            "--abig" => {
                i += 1;
                abig_str = raw_args[i].clone();
                abig = parse_f64(&abig_str);
            }
            "--drop-cube" => {
                i += 1;
                drop_cube = Some(raw_args[i].parse().expect("invalid --drop-cube"));
            }
            "--drop-shell" => {
                i += 1;
                drop_shell = Some(raw_args[i].parse().expect("invalid --drop-shell"));
            }
            "--part" => {
                i += 1;
                part_code = match raw_args[i].as_str() {
                    "all" => 0,
                    "ext" => 1,
                    "near" => 2,
                    p => panic!("--part {p}: all, ext or near"),
                };
            }
            _ if a.starts_with("--") => {
                eprintln!("unknown option: {a}");
                std::process::exit(2);
            }
            _ => pos.push(a.clone()),
        }
        i += 1;
    }
    if pos.len() < 7 || pos.len() > 8 {
        eprintln!(
            "usage: hand1_drive4_ref <list_id> <field> <axis_q> <q> <tol> <plants> <threads> [max_evals] \
             [--i0 | --i0 <re_bits> <im_bits>] [--cost-only] [--amax <f64>] [--abig <f64>] [--drop-cube <p>] \
             [--drop-shell <m>] [--centres]"
        );
        std::process::exit(2);
    }

    let read = read.map(|(d, e, w, _)| (d, e, w, rplants));
    let list_id = parse_i32(&pos[0], "list_id");
    let field = parse_i32(&pos[1], "field");
    let axis_q = parse_i32(&pos[2], "axis_q");
    let q = parse_f64(&pos[3]);
    let tol = parse_f64(&pos[4]);
    let plants = parse_i32(&pos[5], "plants");
    let threads = parse_i32(&pos[6], "threads");
    let max_evals: u64 = if pos.len() == 8 { pos[7].replace('_', "").parse().expect("invalid max_evals") } else { 0 };

    assert!(list_id == 0 || list_id == 1 || list_id == 4, "list_id must be 0, 1 or 4: {list_id}");
    assert!((0..=3).contains(&field), "field out of range 0..3: {field}");
    assert!((0..=2).contains(&axis_q), "axis_q out of range 0..2: {axis_q}");
    assert!(tol > 0.0, "tol must be > 0: {tol}");
    assert!((plants & !0x0f) == 0, "invalid plant bits: {plants}");
    assert!(threads >= 1, "threads must be >= 1: {threads}");
    assert!(amax > 0.0 && abig > 0.0, "amax and abig must be > 0");

    let mut q_vec = [0.0f64; 3];
    q_vec[axis_q as usize] = q;
    let q_neg = [0.0 - q_vec[0], 0.0 - q_vec[1], 0.0 - q_vec[2]];
    let geo = geometry(&nodes(list_id), q_vec, amax, abig, i0_mode);
    let n_c = geo.c.len();
    let n_n = geo.node.len();
    let max_oct = geo.noct.iter().copied().max().unwrap_or(0);

    if centres_only {
        println!(
            "centres list={} axis={} q={} amax={} abig={} i0_mode={} n={} nodes={} nested={}",
            list_id, axis_q, hex(q), hex(amax), hex(abig), i0_mode as u8, n_c, n_n, geo.nested as u8
        );
        for p in 0..n_c {
            println!(
                "centre p={} c0={} c1={} c2={} a={}",
                p, hex(geo.c[p][0]), hex(geo.c[p][1]), hex(geo.c[p][2]), hex(geo.a[p])
            );
        }
        for m in 0..n_n {
            println!(
                "node m={} c0={} c1={} c2={} big={} boxes={}",
                m, hex(geo.node[m][0]), hex(geo.node[m][1]), hex(geo.node[m][2]), hex(geo.big[m]), geo.noct[m]
            );
        }
        return;
    }
    if let Some(d) = drop_cube {
        assert!(d < n_c, "--drop-cube {d} out of range 0..{n_c}");
    }
    if let Some(d) = drop_shell {
        assert!(geo.nested && d < n_n, "--drop-shell {d}: the run is plain or the node is out of range");
    }
    assert!(part_code == 0 || (geo.nested && !i0_mode), "--part: the run is plain or in --i0 mode: refused");

    let (share_ext, share_cube) = if geo.nested { (0.25f64, 0.25f64) } else { (0.5f64, 0.5f64) };
    let ext_box_tol = ((tol * share_ext) * TWO_PI_3) / 512.0;
    let cube_box_tol = ((tol * share_cube) * TWO_PI_3) / ((n_c as f64) * 24.0);
    let shell_box_tol: Vec<f64> =
        (0..n_n).map(|m| ((tol * 0.5) * TWO_PI_3) / ((n_n as f64) * ((24 * geo.noct[m]) as f64))).collect();
    let cube_base = N_TOP;
    let shell_base = N_TOP + N_CTOP * n_c;
    let mut shell_off = vec![0usize; n_n + 1];
    for m in 0..n_n {
        shell_off[m + 1] = shell_off[m] + if geo.nested { 24 * geo.noct[m] } else { 0 };
    }
    let n_tasks = shell_base + shell_off[n_n];

    let next_task = AtomicUsize::new(0);
    let eval_counter = AtomicU64::new(0);
    let cap_flag = AtomicBool::new(false);

    let t0 = Instant::now();
    let n_workers = (threads as usize).min(n_tasks);
    let geo_ref = &geo;
    let shell_off_ref = &shell_off;
    let shell_box_tol_ref = &shell_box_tol;
    let all_parts: Vec<TaskResult> = std::thread::scope(|s| {
        let mut handles = Vec::with_capacity(n_workers);
        for _ in 0..n_workers {
            handles.push(s.spawn(|| {
                let mut referee = Hand1::new();
                referee.init();
                let mut ctx = Ctx {
                    referee,
                    list_id,
                    field,
                    plants,
                    q_vec,
                    q_neg,
                    i0_mode,
                    single: field == 0,
                    geo: geo_ref,
                    cand: Vec::with_capacity(8),
                    cand_big: Vec::with_capacity(8),
                    kcalls: 0,
                    read,
                };
                let mut stack: Vec<StackEntry> = Vec::with_capacity(256);
                let mut results: Vec<TaskResult> = Vec::new();
                loop {
                    if max_evals > 0 && cap_flag.load(Ordering::Relaxed) {
                        break;
                    }
                    let task = next_task.fetch_add(1, Ordering::Relaxed);
                    if task >= n_tasks {
                        break;
                    }
                    if (part_code == 1 && task >= cube_base) || (part_code == 2 && task < cube_base) {
                        results.push(TaskResult { task, acc: [0.0, 0.0], evals: 0, kcalls: 0, boxes: 0, capped: 0, hit_cap: false });
                        continue;
                    }
                    let k_before = ctx.kcalls;
                    let mut r = if task < cube_base {
                        let ix = (task >> 6) as i32;
                        let iy = ((task >> 3) & 7) as i32;
                        let iz = (task & 7) as i32;
                        let lo0 = ((ix - 4) as f64) * STEP;
                        let hi0 = ((ix - 3) as f64) * STEP;
                        let lo1 = ((iy - 4) as f64) * STEP;
                        let hi1 = ((iy - 3) as f64) * STEP;
                        let lo2 = ((iz - 4) as f64) * STEP;
                        let hi2 = ((iz - 3) as f64) * STEP;
                        let c0 = [(lo0 + hi0) / 2.0, (lo1 + hi1) / 2.0, (lo2 + hi2) / 2.0];
                        let h0 = [(hi0 - lo0) / 2.0, (hi1 - lo1) / 2.0, (hi2 - lo2) / 2.0];
                        adapt(
                            task, &mut |c, h| ctx.rule_ext(c, h), c0, h0, 3, 3, EXT_MAX_DEPTH, ext_box_tol,
                            max_evals, &eval_counter, &cap_flag, &mut stack,
                        )
                    } else if task < shell_base {
                        let t = task - cube_base;
                        let p = t / N_CTOP;
                        let b = t % N_CTOP;
                        let y = b >> 2;
                        let ia = (b >> 1) & 1;
                        let ib = b & 1;
                        let m = y >> 1;
                        let sg = if y & 1 == 0 { 1.0f64 } else { -1.0 };
                        let c0 = [0.5, if ia != 0 { 0.5 } else { -0.5 }, if ib != 0 { 0.5 } else { -0.5 }];
                        let h0 = [0.5, 0.5, 0.5];
                        adapt(
                            task, &mut |c, h| ctx.rule_cube(p, m, sg, c, h), c0, h0, 0, 2, CUBE_MAX_DEPTH,
                            cube_box_tol, max_evals, &eval_counter, &cap_flag, &mut stack,
                        )
                    } else {
                        let t = task - shell_base;
                        // the node whose range of shell tasks holds t
                        let mut nd = 0usize;
                        while shell_off_ref[nd + 1] <= t {
                            nd += 1;
                        }
                        let s_idx = t - shell_off_ref[nd];
                        let nb = geo_ref.noct[nd];
                        let n_oct = s_idx % nb;
                        let b = s_idx / nb;
                        let y = b >> 2;
                        let ia = (b >> 1) & 1;
                        let ib = b & 1;
                        let m = y >> 1;
                        let sg = if y & 1 == 0 { 1.0f64 } else { -1.0 };
                        // radial box n: [2^-(n+1), 2^-n] for n < N, [0, 2^-N] for n = N (N = nb - 1)
                        let mut p2 = 1.0f64;
                        for _ in 0..n_oct.min(nb - 1) {
                            p2 = p2 / 2.0;
                        }
                        let (ct, ht) = if n_oct < nb - 1 { (0.75 * p2, 0.25 * p2) } else { (0.5 * p2, 0.5 * p2) };
                        let c0 = [ct, if ia != 0 { 0.5 } else { -0.5 }, if ib != 0 { 0.5 } else { -0.5 }];
                        let h0 = [ht, 0.5, 0.5];
                        adapt(
                            task, &mut |c, h| ctx.rule_shell(nd, m, sg, c, h), c0, h0, 0, 1, SHELL_MAX_DEPTH,
                            shell_box_tol_ref[nd], max_evals, &eval_counter, &cap_flag, &mut stack,
                        )
                    };
                    r.kcalls = ctx.kcalls - k_before;
                    let hit = r.hit_cap;
                    results.push(r);
                    if hit {
                        break;
                    }
                }
                results
            }));
        }
        let mut flat = Vec::with_capacity(n_tasks);
        for h in handles {
            flat.extend(h.join().expect("worker panicked"));
        }
        flat
    });

    let secs = t0.elapsed().as_secs_f64();
    let hit_cap = cap_flag.load(Ordering::Relaxed) || all_parts.iter().any(|r| r.hit_cap);
    let drop_str = match (drop_cube, drop_shell) {
        (Some(d), _) => format!("cube{d}"),
        (_, Some(d)) => format!("shell{d}"),
        _ => String::from("none"),
    };

    // [evals, boxes, capped] for the exterior, the small cubes and the shells; and the kernel calls
    let mut part = [[0u64; 3]; 3];
    let mut kcalls = 0u64;
    let mut tally = |r: &TaskResult| {
        let t = if r.task < cube_base { 0 } else if r.task < shell_base { 1 } else { 2 };
        part[t][0] += r.evals;
        part[t][1] += r.boxes;
        part[t][2] += r.capped;
        kcalls += r.kcalls;
    };

    let read_str = match read {
        Some((_, _, w, rp)) => format!(" read=1 delta={} eps_bits={} weight={} rplants={}", rd_delta_str, rd_eps_str.to_lowercase(), w, rp),
        None => String::new(),
    };
    let read_str = format!("{} part={}", read_str, ["all", "ext", "near"][part_code as usize]);
    let head = format!(
        "list={} field={} axis={} q={} tol={} plants={} threads={}",
        list_id, field, axis_q, pos[3], pos[4], plants, threads
    );
    let tail = |part: &[[u64; 3]; 3], kcalls: u64| {
        format!(
            "evals={} kcalls={} boxes={} capped={} ext_evals={} ext_boxes={} ext_capped={} cube_evals={} cube_boxes={} cube_capped={} shell_evals={} shell_boxes={} shell_capped={} centres={} nested={} i0_mode={} amax={} abig={} octaves={} drop={}{}",
            part[0][0] + part[1][0] + part[2][0],
            kcalls,
            part[0][1] + part[1][1] + part[2][1],
            part[0][2] + part[1][2] + part[2][2],
            part[0][0], part[0][1], part[0][2],
            part[1][0], part[1][1], part[1][2],
            part[2][0], part[2][1], part[2][2],
            n_c, geo.nested as u8, i0_mode as u8, amax_str, abig_str, max_oct, drop_str, read_str
        )
    };

    if hit_cap {
        for r in &all_parts {
            tally(r);
        }
        println!("CAPPED {} {} max_evals={} secs={:.3}", head, tail(&part, kcalls), max_evals, secs);
        return;
    }

    assert_eq!(all_parts.len(), n_tasks, "expected {n_tasks} tasks, got {}", all_parts.len());
    let mut by_task: Vec<Option<TaskResult>> = vec![None; n_tasks];
    for r in all_parts {
        by_task[r.task] = Some(r);
    }
    let get = |task: usize| by_task[task].unwrap_or_else(|| panic!("missing task {task}"));

    let mut tot0 = 0.0f64;
    let mut tot1 = 0.0f64;
    for idx in 0..N_TOP {
        let r = get(idx);
        tot0 = tot0 + r.acc[0];
        tot1 = tot1 + r.acc[1];
        tally(&r);
    }
    for p in 0..n_c {
        let mut c0 = 0.0f64;
        let mut c1 = 0.0f64;
        for b in 0..N_CTOP {
            let r = get(cube_base + N_CTOP * p + b);
            c0 = c0 + r.acc[0];
            c1 = c1 + r.acc[1];
            tally(&r);
        }
        if drop_cube != Some(p) {
            tot0 = tot0 + c0;
            tot1 = tot1 + c1;
        }
    }
    // Diagnostic (stderr only, never part of the line): rule points by octave and by node.
    if std::env::var("HAND1_SHELL_STATS").is_ok() {
        let mut by_oct = vec![0u64; max_oct];
        let mut by_pyr = [0u64; 6];
        for m in 0..n_n {
            let nb = geo.noct[m];
            let mut tot = 0u64;
            for s_idx in 0..(shell_off[m + 1] - shell_off[m]) {
                let e = get(shell_base + shell_off[m] + s_idx).evals;
                by_oct[s_idx % nb] += e;
                by_pyr[(s_idx / nb) >> 2] += e;
                tot += e;
            }
            let mut ext = 0u64;
            let _ = &mut ext;
            eprintln!("stats node {m} shell_evals {tot} cubes {}", (0..3).map(|j| (0..N_CTOP).map(|b| get(cube_base + N_CTOP * (3 * m + j) + b).evals).sum::<u64>().to_string()).collect::<Vec<_>>().join(" "));
        }
        eprintln!("stats by_octave {:?}", by_oct);
        eprintln!("stats by_pyramid {:?}", by_pyr);
        let mut ext_top: Vec<(u64, usize)> = (0..N_TOP).map(|i| (get(i).evals, i)).collect();
        ext_top.sort();
        ext_top.reverse();
        eprintln!("stats ext_top10 {:?}", &ext_top[..10]);
        let depth_hist = ext_top.iter().fold([0u64; 8], |mut h, &(e, _)| { let mut b = 0; let mut x = e / 576; while x > 1 && b < 7 { x /= 8; b += 1; } h[b] += 1; h });
        eprintln!("stats ext_top_hist(log8 of boxes) {:?}", depth_hist);
    }
    for m in 0..n_n {
        let mut c0 = 0.0f64;
        let mut c1 = 0.0f64;
        for s_idx in 0..(shell_off[m + 1] - shell_off[m]) {
            let r = get(shell_base + shell_off[m] + s_idx);
            c0 = c0 + r.acc[0];
            c1 = c1 + r.acc[1];
            tally(&r);
        }
        if drop_shell != Some(m) {
            tot0 = tot0 + c0;
            tot1 = tot1 + c1;
        }
    }

    let d_re = tot0 / TWO_PI_3;
    let d_im = tot1 / TWO_PI_3;
    let re = d_re + i0[0];
    let im = d_im + i0[1];
    let value = if cost_only {
        String::from("re_bits=HIDDEN im_bits=HIDDEN d_re_bits=HIDDEN d_im_bits=HIDDEN i0_re_bits=HIDDEN i0_im_bits=HIDDEN")
    } else {
        format!(
            "re_bits={} im_bits={} re={:.16e} im={:.16e} d_re_bits={} d_im_bits={} i0_re_bits={} i0_im_bits={}",
            hex(re), hex(im), re, im, hex(d_re), hex(d_im), hex(i0[0]), hex(i0[1])
        )
    };
    println!("OK {} {} {} secs={:.3}", head, value, tail(&part, kcalls), secs);
}
