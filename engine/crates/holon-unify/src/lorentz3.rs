//! The one-loop walk machinery of `lorentz.rs` for an arbitrary list of sub-steps: the free walk and the vertices only
//! (no integrals). The single frame `S_1(1) S_2(1) S_3(2) S_2(1) S_1(1)` and beat P (three cycled frames, fifteen sub-steps;
//! `conformance/omega/BEAT_CYCLE1_STAKE.md`, `engine/crates/holon-closure/examples/beat_cycle1.rs`) share this one code path.
//!
//! Conventions (all copied from `lorentz.rs`, the `Walk::Split` walk): a sub-step on axis `a` with hop weight `alpha` is
//! `X(p) = exp(-i alpha p sigma_a) = cos(alpha p) - i sin(alpha p) sigma_a`, `p` the momentum component along `a`. A list is
//! read LEFT TO RIGHT as a MATRIX product (entry 0 is the leftmost factor, applied last), exactly as `lorentz::prod` multiplies
//! `xs(0) xs(1) ...`. A vertex with transfer `q` from `k`: factors LEFT of the insertion carry `k + q`, the inserted sub-step is
//! the derivative at `k_a + q_a/2`, factors RIGHT of it carry `k`; the first-order vertex carries the overall `-1`.
//!
//! Copied from `lorentz.rs` (private there, `lorentz.rs` untouched): the sub-step matrix `xs` (here [`step`]), the `k + q`
//! helper `add3`, and the contact term's logic (`contact_spatial_pair`). Public items (`C`, `M2`, `qhat`) are imported.
//!
//! Ward identity, sub-step by sub-step. `X(p+q) - X(p) = (2/alpha) sin(alpha q/2) X'(p + q/2)` (cos/sin sum-to-product), so with
//! `qhat_s = (2/alpha_s) sin(alpha_s q_a/2)` and `T_s = P_s(k+q) X'_s(k_a+q_a/2) S_s(k)` (prefix and suffix products) one has
//! `qhat_s T_s = P_s(k+q) [X_s(k+q) - X_s(k)] S_s(k)`. Summed over `s` this telescopes to `U(k+q) - U(k)`; since the vertex is
//! `V_a = -sum_{s on a} T_s`, `sum_s qhat_s (-V_s) = U(k+q) - U(k)` holds exactly when each sub-step carries its own `qhat_s`.

use crate::lorentz::{qhat, C, M2};

/// One sub-step: its axis (0, 1, 2), its hop weight `alpha` (0.5 half-cell, 1.0 double, as `lorentz::AL`) and the frame it belongs to.
#[derive(Clone, Copy, Debug, PartialEq)]
pub struct Sub {
    pub axis: usize,
    pub alpha: f64,
    pub frame: usize,
}

fn push_frame(o: [usize; 3], frame: usize, out: &mut Vec<Sub>) {
    for (axis, alpha) in [(o[0], 0.5), (o[1], 0.5), (o[2], 1.0), (o[1], 0.5), (o[0], 0.5)] {
        out.push(Sub { axis, alpha, frame });
    }
}

/// The single frame: axes `0 1 2 1 0`, weights `0.5 0.5 1 0.5 0.5` (`lorentz::AX`, `lorentz::AL`), frame 0.
pub fn frame_list() -> Vec<Sub> {
    let mut v = Vec::new();
    push_frame([0, 1, 2], 0, &mut v);
    v
}

/// Beat P in MATRIX order (entry 0 leftmost): `F(3,1,2) F(2,3,1) F(1,2,3)` (1-indexed axes), i.e. 0-indexed `F(2,0,1)`, `F(1,2,0)`, `F(0,1,2)`.
/// `beat_cycle1.rs` builds `u = mul(frame(o), u)` over `[[0,1,2],[1,2,0],[2,0,1]]`, so `F(0,1,2)` acts first (rightmost) and the
/// product is `F(2,0,1) F(1,2,0) F(0,1,2)`; its `mul(a,b)` is the matrix product `a b` and its frame `A B C B A` is the leftmost-first
/// product, the same as `lorentz.rs`. `frame` numbers the blocks in list order: 0 = `F(2,0,1)` (the last applied in time).
pub fn beat_list() -> Vec<Sub> {
    let mut v = Vec::new();
    for (m, o) in [[2, 0, 1], [1, 2, 0], [0, 1, 2]].into_iter().enumerate() {
        push_frame(o, m, &mut v);
    }
    v
}

/// The control of G3 in MATRIX order: `F(2,3,1) F(1,2,3) F(1,2,3)` (`Beat::Control` of `beat_cycle1.rs`, `u = F(seq2)..F(seq0)`).
/// This is the time order `F(1,2,3), F(1,2,3), F(2,3,1)` reversed.
pub fn control_list() -> Vec<Sub> {
    let mut v = Vec::new();
    for (m, o) in [[1, 2, 0], [0, 1, 2], [0, 1, 2]].into_iter().enumerate() {
        push_frame(o, m, &mut v);
    }
    v
}

fn add3(a: [f64; 3], b: [f64; 3]) -> [f64; 3] {
    [a[0] + b[0], a[1] + b[1], a[2] + b[2]]
}

/// Sub-step matrix and its derivatives in the momentum (copy of `lorentz::xs`): order 0 `X`, 1 `X' = -i alpha sigma X`, 2 `X'' = -alpha^2 X`.
fn step(s: &Sub, c: f64, order: u8) -> M2 {
    let a = s.alpha;
    let (cs, sn) = ((a * c).cos(), (a * c).sin());
    let x = M2::id().sc(C::new(cs, 0.0)).add(M2::sigma(s.axis).sc(C::new(0.0, -sn)));
    match order {
        0 => x,
        1 => M2::sigma(s.axis).mul(x).sc(C::new(0.0, -a)),
        _ => x.sc(C::new(-a * a, 0.0)),
    }
}

fn prod_with(list: &[Sub], c: &[f64], ord: &[u8]) -> M2 {
    let mut r = M2::id();
    for (t, s) in list.iter().enumerate() {
        r = r.mul(step(s, c[t], ord[t]));
    }
    r
}

/// Ordered product of the sub-step matrices at momentum `k`.
pub fn walk_matrix(list: &[Sub], k: [f64; 3]) -> M2 {
    let mut r = M2::id();
    for s in list {
        r = r.mul(step(s, k[s.axis], 0));
    }
    r
}

/// `(v, s)` with `m = s - i v.sigma` (unitary, determinant one).
pub fn vs_of(m: M2) -> ([f64; 3], f64) {
    let s = 0.5 * (m.m[0][0] + m.m[1][1]).re;
    let v0 = -0.5 * (m.m[0][1] + m.m[1][0]).im;
    let v1 = 0.5 * (m.m[1][0] - m.m[0][1]).re;
    let v2 = 0.5 * (m.m[1][1].im - m.m[0][0].im);
    ([v0, v1, v2], s)
}

/// Quasi-energy per unit of the list: `atan2(|v|, s)` in `[0, pi]`.
pub fn omega_of(m: M2) -> f64 {
    let (v, s) = vs_of(m);
    (v[0] * v[0] + v[1] * v[1] + v[2] * v[2]).sqrt().atan2(s)
}

/// `T_s = P_s(k+q) X'_s(k_a + q_a/2) S_s(k)` for every sub-step (no minus sign), by prefix and suffix products (linear cost).
fn sub_terms(list: &[Sub], q: [f64; 3], k: [f64; 3]) -> Vec<M2> {
    let n = list.len();
    let kq = add3(k, q);
    let mut pre = Vec::with_capacity(n + 1);
    pre.push(M2::id());
    for t in 0..n {
        pre.push(pre[t].mul(step(&list[t], kq[list[t].axis], 0)));
    }
    let mut suf = vec![M2::id(); n + 1];
    for t in (0..n).rev() {
        suf[t] = step(&list[t], k[list[t].axis], 0).mul(suf[t + 1]);
    }
    (0..n)
        .map(|s| {
            let a = list[s].axis;
            pre[s].mul(step(&list[s], k[a] + 0.5 * q[a], 1)).mul(suf[s + 1])
        })
        .collect()
}

/// First-order vertex of the link `A_a` for the list: `-sum_{s on a} T_s` (the `-1` is the minimal substitution, as `lorentz::vertex_spatial`).
pub fn vertex_spatial_l(list: &[Sub], a: usize, q: [f64; 3], k: [f64; 3]) -> M2 {
    vertex_spatial_l_opt(list, a, q, k, None)
}

/// As `vertex_spatial_l` with one sub-step's insertion dropped (a plant: the broken gauge vertex; the index is into `list`).
pub fn vertex_spatial_l_opt(list: &[Sub], a: usize, q: [f64; 3], k: [f64; 3], drop: Option<usize>) -> M2 {
    let t = sub_terms(list, q, k);
    let mut tot = M2::ZERO;
    for (s, sub) in list.iter().enumerate() {
        if sub.axis == a && drop != Some(s) {
            tot = tot.add(t[s]);
        }
    }
    tot.sc(C::new(-1.0, 0.0))
}

/// Scalar-potential vertex `-i U(k)` of the list. On the beat a scalar potential constant over the whole beat gives exactly this
/// (one phase after the last sub-step, the incoming momentum `k` throughout). A potential that differs frame by frame is
/// [`vertex_phi_frame`].
pub fn vertex_phi_l(list: &[Sub], k: [f64; 3]) -> M2 {
    walk_matrix(list, k).sc(C::new(0.0, -1.0))
}

/// Scalar-potential vertex of frame `m` alone: the insertion of `-i` after the last sub-step IN TIME of frame `m`, which in the
/// matrix-ordered list is the LEFT boundary of the block of frame `m` (before its first entry). Entries left of it carry `k + q`, the
/// block and everything right of it carry `k` (the same side rule as the spatial vertex; for frame 0 of a single frame this is
/// `-i U(k)`, i.e. `vertex_phi`). Returns zero if no entry has frame `m`.
pub fn vertex_phi_frame(list: &[Sub], m: usize, q: [f64; 3], k: [f64; 3]) -> M2 {
    let Some(i) = list.iter().position(|s| s.frame == m) else { return M2::ZERO };
    let kq = add3(k, q);
    let mut r = M2::id();
    for (t, s) in list.iter().enumerate() {
        let c = if t < i { kq[s.axis] } else { k[s.axis] };
        r = r.mul(step(s, c, 0));
    }
    r.sc(C::new(0.0, -1.0))
}

/// Contact (seagull) term of the link `A_a`, photon momenta `+q` and `-q`, unit amplitude (mirror of `lorentz::contact_spatial_pair`):
/// the second derivative of each slot on `a` at momentum `k`, plus for every pair of slots `s < s'` on `a` and both signs `sg = +-1` the
/// product with first derivatives at both slots evaluated at `k_a + sg q_a/2`, the factors strictly between them (not the two slots)
/// carrying `k + sg q`, all others `k`.
pub fn contact_pair_l(list: &[Sub], a: usize, q: [f64; 3], k: [f64; 3]) -> M2 {
    let n = list.len();
    let slots: Vec<usize> = (0..n).filter(|&s| list[s].axis == a).collect();
    let kc: Vec<f64> = list.iter().map(|s| k[s.axis]).collect();
    let mut tot = M2::ZERO;
    for &s in &slots {
        let mut ord = vec![0u8; n];
        ord[s] = 2;
        tot = tot.add(prod_with(list, &kc, &ord));
    }
    for (i, &s) in slots.iter().enumerate() {
        for &sp in &slots[i + 1..] {
            for sg in [1.0, -1.0] {
                let kq = [k[0] + sg * q[0], k[1] + sg * q[1], k[2] + sg * q[2]];
                let mut c = vec![0.0; n];
                let mut ord = vec![0u8; n];
                for t in 0..n {
                    c[t] = if t < s || t > sp { k[list[t].axis] } else { kq[list[t].axis] };
                }
                c[s] = k[a] + 0.5 * sg * q[a];
                c[sp] = k[a] + 0.5 * sg * q[a];
                ord[s] = 1;
                ord[sp] = 1;
                tot = tot.add(prod_with(list, &c, &ord));
            }
        }
    }
    tot
}

fn maxnorm(r: M2) -> f64 {
    (0..2).flat_map(|i| (0..2).map(move |j| r.m[i][j].norm2().sqrt())).fold(0.0, f64::max)
}

/// Link momentum of one sub-step: `(2/alpha) sin(alpha q_a / 2)`.
fn qhat_sub(s: &Sub, q: f64) -> f64 {
    2.0 / s.alpha * (s.alpha * q / 2.0).sin()
}

/// `sum_s qhat_s(q_a(s)) (-V_s) - (U(k+q) - U(k))` in the max-norm, each sub-step weighted by its own `qhat_s`: zero to machine precision
/// for any list (derivation in the module comment).
pub fn ward_residual_l(list: &[Sub], q: [f64; 3], k: [f64; 3]) -> f64 {
    ward_residual_l_opt(list, q, k, None)
}

/// As `ward_residual_l`, with sub-step `drop` (index into `list`) left out of the vertex sum (the plant).
pub fn ward_residual_l_opt(list: &[Sub], q: [f64; 3], k: [f64; 3], drop: Option<usize>) -> f64 {
    let t = sub_terms(list, q, k);
    let mut lhs = M2::ZERO;
    for (s, sub) in list.iter().enumerate() {
        if drop != Some(s) {
            lhs = lhs.add(t[s].sc(C::new(qhat_sub(sub, q[sub.axis]), 0.0)));
        }
    }
    maxnorm(lhs.sub(walk_matrix(list, add3(k, q)).sub(walk_matrix(list, k))))
}

/// The residual with one `qhat` per AXIS (`lorentz::qhat(a, q_a)`: hop length 1/2 on axes 0, 1 and 1 on axis 2), which is what one link
/// field per axis implies. On the single frame it equals `ward_residual_l`; on the beat each axis has sub-steps of both weights, so it does not vanish.
pub fn ward_residual_axis_l(list: &[Sub], q: [f64; 3], k: [f64; 3]) -> f64 {
    let t = sub_terms(list, q, k);
    let mut lhs = M2::ZERO;
    for (s, sub) in list.iter().enumerate() {
        lhs = lhs.add(t[s].sc(C::new(qhat(sub.axis, q[sub.axis]), 0.0)));
    }
    maxnorm(lhs.sub(walk_matrix(list, add3(k, q)).sub(walk_matrix(list, k))))
}

/// The rotation `R = exp(-i (pi/3) n.sigma)`, `n = (1,1,1)/sqrt 3`: `R = 1/2 - (i/2)(sigma_0 + sigma_1 + sigma_2)`, `R sigma_b R^+ = sigma_{b+1}`.
fn cyc_rot() -> M2 {
    let mut r = M2::id().sc(C::new(0.5, 0.0));
    for a in 0..3 {
        r = r.add(M2::sigma(a).sc(C::new(0.0, -0.5)));
    }
    r
}

/// The screw symmetry of a list whose first five entries are a frame: with `kc = (k_2, k_0, k_1)`, relabelling the axes by `b -> b+1`
/// gives `F(o)(kc) = R F(o-1)(k) R^+`, so for beat P (matrix order `F_a F_b F_c`, `F_a = F(2,0,1)`) `U(kc) = R F_b F_c F_a R^+
/// = W U(k) W^+` with `W = R F_a(k)^+`. Returns `|| U(kc) - W U(k) W^+ ||` (max-norm). If the sign of `R` is the other way round the
/// roles of `R` and `R^+` swap, so the smaller of the two is returned (a failing control fails both).
pub fn screw_residual_list(list: &[Sub], k: [f64; 3]) -> f64 {
    let kc = [k[2], k[0], k[1]];
    let u = walk_matrix(list, k);
    let uc = walk_matrix(list, kc);
    let fa = walk_matrix(&list[..5], k);
    let mut best = f64::INFINITY;
    for r in [cyc_rot(), cyc_rot().adj()] {
        let w = r.mul(fa.adj());
        best = best.min(maxnorm(uc.sub(w.mul(u).mul(w.adj()))));
    }
    best
}

/// Gate G3 on beat P: [`screw_residual_list`] of [`beat_list`]. (`beat_cycle1.rs` tests only `s_P(cycled k) = s_P(k)`; this is the full
/// matrix statement, of which that is the trace.)
pub fn screw_residual(k: [f64; 3]) -> f64 {
    screw_residual_list(&beat_list(), k)
}
