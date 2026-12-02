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

// =====================================================================================================================
// Arm F, pointwise layer (LORENTZ3 stake sections 2, 3, 4, 9): the frame-resolved vertices, the frame-resolved Ward identity,
// the integrand at one loop momentum `l` with the photon on the frame clock, the plants, the reversal covariance and the
// aliased phase. No cubature here.
//
// Conventions fixed here (where the stake is open, chosen so that the single frame reproduces `lorentz::sigma_loop` + `sigma_contact`):
//  * A BLOCK is a maximal run of equal `frame` labels in the list; block 0 is the leftmost (latest in time). The time position of
//    block b is `n_blocks - 1 - b` (`time_positions`). Labels are never used for time (stake 3 (iii)).
//  * The scalar potential `phi_b` of block b sits on the matrix boundary LEFT of block b (the link after the frame in time);
//    `vertex_phi_frame` is the same object looked up by label.
//  * The frame-resolved gauge functions of `ward_residual_frames` are indexed by block position: `c[0] = c_{-1}` (left of nothing,
//    i.e. the value attached to the right end of the matrix product), `c[1 + b] = c_b`. Result `c[n_blocks] U(k+q) - c[0] U(k)`.
// =====================================================================================================================

use crate::lorentz::{photon_omega, Closing};
use std::f64::consts::PI;

fn neg3(a: [f64; 3]) -> [f64; 3] {
    [-a[0], -a[1], -a[2]]
}

fn sub3(a: [f64; 3], b: [f64; 3]) -> [f64; 3] {
    [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
}

/// Maximal runs of equal frame labels, as `(start, end)` index ranges in list order.
pub fn frame_blocks(list: &[Sub]) -> Vec<(usize, usize)> {
    let mut v = Vec::new();
    let mut s = 0;
    for t in 1..=list.len() {
        if t == list.len() || list[t].frame != list[s].frame {
            v.push((s, t));
            s = t;
        }
    }
    v
}

/// Time position (frame index in time, 0 = earliest = rightmost block) of every list entry.
pub fn time_positions(list: &[Sub]) -> Vec<usize> {
    let bl = frame_blocks(list);
    let n = bl.len();
    let mut out = vec![0; list.len()];
    for (b, &(s, e)) in bl.iter().enumerate() {
        for t in s..e {
            out[t] = n - 1 - b;
        }
    }
    out
}

/// The reversed beat `Rv = F(0,1,2) F(1,2,0) F(2,0,1)`: the blocks of `beat_list()` in reverse order, labels kept with their blocks.
pub fn beat_rev_list() -> Vec<Sub> {
    let f = beat_list();
    let mut v = Vec::new();
    for &(s, e) in frame_blocks(&f).iter().rev() {
        v.extend_from_slice(&f[s..e]);
    }
    v
}

/// Plant P6 (nearest non-trivial reading): frames are palindromes, so reversing the sub-steps inside one frame changes nothing. The
/// plant used is a PARTIAL block reversal: the first two blocks of the forward beat swapped, the third kept.
pub fn broken_reversal_list() -> Vec<Sub> {
    let f = beat_list();
    let bl = frame_blocks(&f);
    let mut v = Vec::new();
    for &(s, e) in [bl[1], bl[0], bl[2]].iter() {
        v.extend_from_slice(&f[s..e]);
    }
    v
}

/// `W_t = prod_{u<t} X_u(k+q) prod_{u>=t} X_u(k)`, `t = 0..=n`: `W_0 = U(k)`, `W_n = U(k+q)`. The scalar vertex at boundary t is `-i W_t`.
fn w_chain(list: &[Sub], q: [f64; 3], k: [f64; 3]) -> Vec<M2> {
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
    (0..=n).map(|t| pre[t].mul(suf[t])).collect()
}

/// Spatial vertex of component `a` restricted to the sub-steps whose label is `m`: `-sum_{s on a, frame m} T_s`.
pub fn vertex_spatial_frame(list: &[Sub], m: usize, a: usize, q: [f64; 3], k: [f64; 3]) -> M2 {
    let t = sub_terms(list, q, k);
    let mut tot = M2::ZERO;
    for (s, sub) in list.iter().enumerate() {
        if sub.axis == a && sub.frame == m {
            tot = tot.add(t[s]);
        }
    }
    tot.sc(C::new(-1.0, 0.0))
}

/// Scalar seagull of frame `m`: `+(1/2) U(p)` (LORENTZ1's value on `frame_list`; the potential on one time link twice, `eps_0 = -1`).
/// Zero if no entry carries the label.
pub fn contact_phi_frame(list: &[Sub], m: usize, p: [f64; 3]) -> M2 {
    if !list.iter().any(|s| s.frame == m) {
        return M2::ZERO;
    }
    walk_matrix(list, p).sc(C::new(0.5, 0.0))
}

/// `contact_pair_l` restricted to the slots of frame `m` (same-slot second derivatives and both-sign cross pairs inside the frame).
pub fn contact_pair_frame(list: &[Sub], m: usize, a: usize, q: [f64; 3], k: [f64; 3]) -> M2 {
    let n = list.len();
    let slots: Vec<usize> = (0..n).filter(|&s| list[s].axis == a && list[s].frame == m).collect();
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

/// Frame-resolved Ward identity (stake section 3). Gauge function constant per block, `c[0] = c_{-1}`, `c[1 + b] = c_b` (at most 3 blocks).
/// Spatial shift of sub-step s: `qhat_s c_{blk(s)}`; temporal shift on the link left of block b: `theta_b = c_b - c_{b-1}` (coefficient of
/// the vertex `-i W`, i.e. the term `theta_b W_{start(b)}`). Telescoped: `c_{nb-1} U(k+q) - c_{-1} U(k)`. With `flip` the temporal shift
/// takes the opposite sign (the wrong convention; the residual is then O(1)). Max-norm of lhs - rhs.
pub fn ward_residual_frames_opt(list: &[Sub], q: [f64; 3], k: [f64; 3], c: [f64; 4], flip: bool) -> f64 {
    let bl = frame_blocks(list);
    let nb = bl.len();
    let t = sub_terms(list, q, k);
    let w = w_chain(list, q, k);
    let mut lhs = M2::ZERO;
    for (b, &(s, e)) in bl.iter().enumerate() {
        for u in s..e {
            let f = c[1 + b] * qhat_sub(&list[u], q[list[u].axis]);
            lhs = lhs.add(t[u].sc(C::new(f, 0.0)));
        }
        let theta = (if flip { -1.0 } else { 1.0 }) * (c[1 + b] - c[b]);
        lhs = lhs.add(w[s].sc(C::new(theta, 0.0)));
    }
    let rhs = walk_matrix(list, add3(k, q)).sc(C::new(c[nb], 0.0)).sub(walk_matrix(list, k).sc(C::new(c[0], 0.0)));
    maxnorm(lhs.sub(rhs))
}

/// [`ward_residual_frames_opt`] with the stake's convention.
pub fn ward_residual_frames(list: &[Sub], q: [f64; 3], k: [f64; 3], c: [f64; 4]) -> f64 {
    ward_residual_frames_opt(list, q, k, c, false)
}

/// Band data of the list matrix at `k` (as `lorentz::band` for the frame): projectors on `n.sigma = +-1`, eigenvalues `e^{-+ i Omega}`.
#[derive(Clone, Copy, Debug)]
pub struct BandL {
    pub pu: M2,
    pub pl: M2,
    pub lu: C,
    pub ll: C,
    pub om: f64,
}

pub fn band_l(list: &[Sub], k: [f64; 3]) -> BandL {
    let (v, s) = vs_of(walk_matrix(list, k));
    let vn = (v[0] * v[0] + v[1] * v[1] + v[2] * v[2]).sqrt();
    let n = if vn > 1e-14 { [v[0] / vn, v[1] / vn, v[2] / vn] } else { [0.0, 0.0, 1.0] };
    let mut ns = M2::ZERO;
    for a in 0..3 {
        ns = ns.add(M2::sigma(a).sc(C::new(n[a], 0.0)));
    }
    let h = C::new(0.5, 0.0);
    let om = vn.atan2(s);
    BandL { pu: M2::id().add(ns).sc(h), pl: M2::id().sub(ns).sc(h), lu: C::exp_i(-om), ll: C::exp_i(om), om }
}

/// `(Z - U_list(k))^{-1}` by its bands.
pub fn beat_propagator(list: &[Sub], z: C, k: [f64; 3]) -> M2 {
    let b = band_l(list, k);
    b.pu.sc((z - b.lu).inv()).add(b.pl.sc((z - b.ll).inv()))
}

// ---------------------------------------------------------------------------------------------------------------------
// The Dn sum in closed form.
//
// Setting. N = n_blocks, Z the beat fugacity, z = Z^{1/N} (principal, real for real Z > 0), U = U_list(k), eigenvalues lu = e^{-i Om}
// (projector pu, the particle) and ll = e^{+i Om} (pl, the hole), k = p - l, w = photon_omega(rho, l), sh = sin(w/2), g = cos(w/2),
// D(tau) = e^{-i w |tau|} / (4 sh). Out-vertex (left, later in the matrix) in block bo, in-vertex (right) in block bi,
// delta = bi - bo = (time position of out) - (time position of in), in [-(N-1), N-1].
//
// The electron line between the vertices is the beat propagator G = (Z - U)^{-1}, expanded by bands (Feynman assignment of LORENTZ1:
// pole of the upper band the particle, of the lower band the hole):
//   particle  pu/(Z - lu) = sum_{n>=0} pu lu^n Z^{-n-1}      J = n + 1 >= 1 beats from in-vertex to out-vertex
//   hole      pl/(Z - ll) = - sum_{n>=0} pl ll^{-n-1} Z^n    J = -n <= 0
// (one beat = the full beat matrix carried by each vertex; V_out U^{n} V_in contains the partial products between the insertions).
// Signed time between the vertices, in frames:  tau = J N + delta; the electron line carries z^{-tau} = Z^{-J} z^{-delta}.
// The time-ordered sum is therefore (per ordered block pair, delta = bi - bo)
//   M_delta = sum_{J>=1} pu lu^{J-1} Z^{-J} z^{-delta} D(J N + delta)  -  sum_{n>=0} pl ll^{-n-1} Z^n z^{-delta} D(|delta - n N|).
// Dn = J: all J are included, and at J = 0 (n = 0 of the hole) both time orderings occur, delta of either sign, plus delta = 0.
// For delta in [-(N-1), N-1] the particle tau = J N + delta >= 1, the hole tau = delta - nN is < 0 for n >= 1 and equals delta for n = 0.
//
// Particle (geometric series, E = e^{-i w N}, continued analytically from |Z| > 1 as LORENTZ1 does):
//   (1/(4 sh)) z^{-delta} e^{-i w delta} pu E/(Z - lu E)  =  pu * (1/(4 sh)) a^{-delta} / (a^N - lu),   a = z e^{+i w}.
// Hole, n = 0 term plus the geometric series of n >= 1 (|Z| < 1 converges):
//   - pl (1/(4 sh)) (1/ll) [ z^{-delta} e^{-i w |delta|} + b^{-delta} b^N/(ll - b^N) ],   b = z e^{-i w}.     (CLOSING INSIDE)
// This is the residue at the photon pole zeta = e^{-iw} of  F(zeta) zeta^{-delta-1} (-1/(ll - Z zeta^N)) z^{-delta}  (F the Fourier
// series of D) plus, for delta > 0, the pole at zeta = 0.  For delta <= 0 it collapses to  -pl (1/(4 sh)) b^{-delta}/(ll - b^N).
// Closing OUTSIDE the unit circle instead (poles: photon zeta = e^{+iw}, and the N roots zeta_r^N = ll/Z, |zeta_r| = 1/z; no pole at
// infinity because delta >= -N):
//   pl * { (1/(4 sh)) a^{-delta}/(a^N - ll)  -  (1/(N ll)) sum_{r=0}^{N-1} e^{-i delta phi_r} F(zeta_r) },
//   zeta_r = e^{i phi_r}/z, phi_r = (Om + 2 pi r)/N,  F(zeta) = i g e^{-iw} / ((1 - e^{-iw} zeta)(1 - e^{-iw}/zeta)).
// The particle coefficient is the photon residue at e^{+iw} in both closings. For N = 1, delta = 0 both reduce to lorentz.rs:
//   c_u = 1/(4 sh (z e^{iw} - lu)),  c_l(inside) = 1/(4 sh (z e^{-iw} - ll)),  c_l(outside) = lorentz's `t g`.
// The loop is  Sigma^loop = sum_{bo, bi} [ - vphi_out(bo) M_{bi-bo} vphi_in(bi) + sum_a Vs_out(bo, a) M_{bi-bo} Vs_in(bi, a) ]
// with vout = V(+l; k), vin = V(-l; p) (`sub_terms`), as lorentz's sigma_loop.
// ---------------------------------------------------------------------------------------------------------------------

#[derive(Clone, Copy)]
struct Ph {
    z: f64,
    zn: f64,
    w: f64,
    sh: f64,
    g: f64,
    n: usize,
}

fn c_part(ph: &Ph, lam: C, d: i64) -> C {
    let df = d as f64;
    let amd = C::exp_i(-ph.w * df).scale(ph.z.powf(-df));
    let an = C::exp_i(ph.n as f64 * ph.w).scale(ph.zn);
    (amd * (an - lam).inv()).scale(0.25 / ph.sh)
}

fn c_hole(ph: &Ph, lam: C, d: i64, closing: Closing, drop_dn: bool) -> C {
    let df = d as f64;
    let zd = ph.z.powf(-df);
    if drop_dn {
        return -(C::exp_i(-ph.w * df.abs()).scale(zd * 0.25 / ph.sh) * lam.inv());
    }
    match closing {
        Closing::Inside => {
            let first = C::exp_i(-ph.w * df.abs()).scale(zd);
            let bmd = C::exp_i(ph.w * df).scale(zd);
            let bn = C::exp_i(-(ph.n as f64) * ph.w).scale(ph.zn);
            let second = bmd * bn * (lam - bn).inv();
            -((first + second) * lam.inv()).scale(0.25 / ph.sh)
        }
        Closing::Outside => {
            let nf = ph.n as f64;
            let an = C::exp_i(nf * ph.w).scale(ph.zn);
            let amd = C::exp_i(-ph.w * df).scale(zd);
            let photon = (amd * (an - lam).inv()).scale(0.25 / ph.sh);
            let ang = lam.im.atan2(lam.re);
            let emw = C::exp_i(-ph.w);
            let mut s = C::ZERO;
            for r in 0..ph.n {
                let phr = (ang + 2.0 * PI * (r as f64)) / nf;
                let zz = C::exp_i(phr);
                let zeta = zz.scale(1.0 / ph.z);
                let den = (C::ONE - emw * zeta) * (C::ONE - emw * zeta.inv());
                let f = (C::new(0.0, ph.g) * emw) * den.inv();
                s = s + C::exp_i(-df * phr) * f;
            }
            photon - (s * lam.inv()).scale(1.0 / nf)
        }
    }
}

/// Switches for the plants and the mirror diagnostic. All false is the arm-F integrand.
#[derive(Clone, Copy, Debug, Default)]
pub struct PlantOpts {
    /// P1: the contact term dropped (used by `sigma_total_l_opt`).
    pub no_contact: bool,
    /// P5: only the same-beat (J = 0) photon terms kept, all `|Dn| >= 1` terms dropped.
    pub drop_dn: bool,
    /// P4: the Feynman assignment inverted (particle band given the hole poles, hole band the particle poles).
    pub swap_closing: bool,
    /// diagnostic (G8): scalar vertices on the RIGHT edge of each block instead of the left.
    pub mirror_links: bool,
}

fn loop_impl(list: &[Sub], zb: f64, p: [f64; 3], rho: f64, closing: Closing, l: [f64; 3], o: &PlantOpts) -> M2 {
    let bl = frame_blocks(list);
    let nb = bl.len();
    let w = photon_omega(rho, l);
    let k = sub3(p, l);
    let bd = band_l(list, k);
    let ph = Ph { z: zb.powf(1.0 / nb as f64), zn: zb, w, sh: (w / 2.0).sin(), g: (w / 2.0).cos(), n: nb };
    let hole = |lam: C, d: i64| c_hole(&ph, lam, d, closing, o.drop_dn);
    let part = |lam: C, d: i64| if o.drop_dn { C::ZERO } else { c_part(&ph, lam, d) };
    let mut mdel = Vec::new();
    for d in -(nb as i64 - 1)..=(nb as i64 - 1) {
        let (cu, cl) = if !o.swap_closing { (part(bd.lu, d), hole(bd.ll, d)) } else { (hole(bd.lu, d), part(bd.ll, d)) };
        mdel.push(bd.pu.sc(cu).add(bd.pl.sc(cl)));
    }
    let tout = sub_terms(list, l, k);
    let tin = sub_terms(list, neg3(l), p);
    let wout = w_chain(list, l, k);
    let win = w_chain(list, neg3(l), p);
    let mi = C::new(0.0, -1.0);
    let mut phi_out = Vec::new();
    let mut phi_in = Vec::new();
    let mut sp_out = Vec::new();
    let mut sp_in = Vec::new();
    for &(s, e) in &bl {
        let idx = if o.mirror_links { e } else { s };
        phi_out.push(wout[idx].sc(mi));
        phi_in.push(win[idx].sc(mi));
        let mut so = [M2::ZERO; 3];
        let mut si = [M2::ZERO; 3];
        for u in s..e {
            let a = list[u].axis;
            so[a] = so[a].sub(tout[u]);
            si[a] = si[a].sub(tin[u]);
        }
        sp_out.push(so);
        sp_in.push(si);
    }
    let mut tot = M2::ZERO;
    for bo in 0..nb {
        for bi in 0..nb {
            let d = bi as i64 - bo as i64;
            let m = mdel[(d + nb as i64 - 1) as usize];
            tot = tot.sub(phi_out[bo].mul(m).mul(phi_in[bi]));
            for a in 0..3 {
                tot = tot.add(sp_out[bo][a].mul(m).mul(sp_in[bi][a]));
            }
        }
    }
    tot
}

/// Arm-F loop integrand at one photon momentum `l` (photon on the frame clock `photon_omega(rho, l)`), beat fugacity `z_beat`,
/// closing `closing`. See the derivation above. On `frame_list()` equals `lorentz::sigma_loop`.
pub fn sigma_loop_l(list: &[Sub], z_beat: f64, p: [f64; 3], rho: f64, closing: Closing, l: [f64; 3]) -> M2 {
    loop_impl(list, z_beat, p, rho, closing, l, &PlantOpts::default())
}

/// As [`sigma_loop_l`] with the plant switches of [`PlantOpts`] (`no_contact` is ignored here: it acts in `sigma_total_l_opt`).
pub fn sigma_loop_l_opt(list: &[Sub], z_beat: f64, p: [f64; 3], rho: f64, closing: Closing, l: [f64; 3], o: &PlantOpts) -> M2 {
    loop_impl(list, z_beat, p, rho, closing, l, o)
}

/// Contact part at `l` (equal-time photon `D(0) = 1/(4 sin(w/2))`): scalar seagulls `+(1/2) U(p)` per block, same-slot link terms
/// `-(1/2) alpha_s^2 U(p)` per sub-step, and for every pair of same-axis slots inside one block the one-sign (`p + l`) cross term, exactly
/// as `lorentz::sigma_contact`. On `frame_list()` equals it.
pub fn sigma_contact_l(list: &[Sub], p: [f64; 3], rho: f64, l: [f64; 3]) -> M2 {
    let w = photon_omega(rho, l);
    let d0 = 0.25 / (w / 2.0).sin();
    let bl = frame_blocks(list);
    let a2: f64 = list.iter().map(|s| s.alpha * s.alpha).sum();
    let mut tot = walk_matrix(list, p).sc(C::new(0.5 * bl.len() as f64 - 0.5 * a2, 0.0));
    let n = list.len();
    let pl = add3(p, l);
    for &(b0, b1) in &bl {
        for s in b0..b1 {
            for sp in s + 1..b1 {
                if list[s].axis != list[sp].axis {
                    continue;
                }
                let a = list[s].axis;
                let mut c = vec![0.0; n];
                let mut ord = vec![0u8; n];
                for t in 0..n {
                    c[t] = if t < s || t > sp { p[list[t].axis] } else { pl[list[t].axis] };
                }
                c[s] = p[a] + 0.5 * l[a];
                c[sp] = p[a] + 0.5 * l[a];
                ord[s] = 1;
                ord[sp] = 1;
                tot = tot.add(prod_with(list, &c, &ord));
            }
        }
    }
    tot.sc(C::new(d0, 0.0))
}

/// Loop plus contact, with the plants (P1 drops the contact).
pub fn sigma_total_l_opt(list: &[Sub], z_beat: f64, p: [f64; 3], rho: f64, closing: Closing, l: [f64; 3], o: &PlantOpts) -> M2 {
    let lp = loop_impl(list, z_beat, p, rho, closing, l, o);
    if o.no_contact { lp } else { lp.add(sigma_contact_l(list, p, rho, l)) }
}

// ---------------------------------------------------------------------------------------------------------------------
// Reversal covariance (G8).
//
// Let T(M) = sigma_y M^T sigma_y (an anti-automorphism; for the sub-step X(p) = cos(alpha p) - i sin(alpha p) sigma_a one has
// T(X(p)) = X(-p), T(X'(p)) = -X'(-p), T(sigma_a) = -sigma_a, T(c M) = c T(M)). Then for any list T(U_list(k)) = U_{entry-reversed list}(-k);
// for a list of palindromic frames the entry-reversed list is the block-reversed one, so T(P(k)) = Rv(-k) (= P(k)^{-1}, G7).
// Vertices: T(T_s(q; k)) = -T_{s'}^{Rv}(q; -(k+q)) (prefix and suffix swap, momenta change sign), hence for the spatial vertices
//   T(V_a^{P}(q; k)) = -V_a^{Rv}(q; -(k+q)),  block b -> block nb-1-b.
// With p_R = -p, l_R = -l (so k_R = -k) the OUT vertex of P is carried by T into the IN vertex of Rv and vice versa; the two minus signs
// cancel. The projectors map pu_P(k) -> pu_R(-k), pl_P -> pl_R, the eigenvalues lu(k) = lu_R(-k), and a pair (bo, bi) -> (nb-1-bi, nb-1-bo)
// keeps delta = bi - bo, so M_delta is invariant. The contact term maps to itself (U(p) -> U_R(-p); the cross pair term to the same
// term at -p, -l). So candidate A (the stake's image):
//     I_Rv(Z; -p, -l)  =?  T[ I_P(Z; p, l) ].
// The scalar vertex is not covariant in this form: T(-i W_b) with the link LEFT of block b is the link RIGHT of the mirrored block (boundary
// nb-b, not nb-1-b): time reversal turns "the link after the frame" into "the link before the frame". So A is exact for the spatial and
// contact parts and fails for the scalar loop by the boundary shift. `PlantOpts::mirror_links` places the scalar link on the right edge
// of each block of Rv; with it A holds to rounding (diagnostic `mirror`, returned third).
// Candidate B (adjoint): for these matrices X^+ = T(X), X'^+ = T(X'), so M^+ replaces T on the vertices and projectors; the photon
// coefficients are complex-conjugated (c_u* = c_l for delta <= 0, i.e. the adjoint swaps the Feynman assignment, which combined with
// pu_P = pl_R(-k) is again the same assignment) but the scalar vertex picks up i -> -i, so B is T-image with the sign of the scalar loop
// flipped: I_Rv(Z; -p, -l) =?  [ I_P(Z; p, l) ]^+.
// `reversal_covariance_residual` returns the smaller of A and B; `reversal_covariance_candidates` returns (A, B, mirror).
// ---------------------------------------------------------------------------------------------------------------------

fn tmap(m: M2) -> M2 {
    let mt = M2 { m: [[m.m[0][0], m.m[1][0]], [m.m[0][1], m.m[1][1]]] };
    M2::sigma(1).mul(mt).mul(M2::sigma(1))
}

fn integrand_in(list: &[Sub], z: f64, p: [f64; 3], rho: f64, l: [f64; 3], o: &PlantOpts) -> M2 {
    sigma_total_l_opt(list, z, p, rho, Closing::Inside, l, o)
}

/// `(A, B, mirror)` residuals of the reversal covariance of the forward beat against `rev_list`, at `(z, p, l)`.
pub fn reversal_covariance_candidates_for(rev_list: &[Sub], z: f64, p: [f64; 3], rho: f64, l: [f64; 3]) -> (f64, f64, f64) {
    let fw = integrand_in(&beat_list(), z, p, rho, l, &PlantOpts::default());
    let (pr, lr) = (neg3(p), neg3(l));
    let rv = integrand_in(rev_list, z, pr, rho, lr, &PlantOpts::default());
    let rvm = integrand_in(rev_list, z, pr, rho, lr, &PlantOpts { mirror_links: true, ..PlantOpts::default() });
    (maxnorm(rv.sub(tmap(fw))), maxnorm(rv.sub(fw.adj())), maxnorm(rvm.sub(tmap(fw))))
}

pub fn reversal_covariance_candidates(z: f64, p: [f64; 3], rho: f64, l: [f64; 3]) -> (f64, f64, f64) {
    reversal_covariance_candidates_for(&beat_rev_list(), z, p, rho, l)
}

/// G8: the smaller of candidates A and B (see above) for the true reversed beat.
pub fn reversal_covariance_residual(z: f64, p: [f64; 3], rho: f64, l: [f64; 3]) -> f64 {
    let (a, b, _) = reversal_covariance_candidates(z, p, rho, l);
    a.min(b)
}

/// The same residual with `rev_list` in place of `beat_rev_list()` (plant P6).
pub fn reversal_covariance_residual_for(rev_list: &[Sub], z: f64, p: [f64; 3], rho: f64, l: [f64; 3]) -> f64 {
    let (a, b, _) = reversal_covariance_candidates_for(rev_list, z, p, rho, l);
    a.min(b)
}

/// `omega_list(-l) + n_frames w(l)` reduced mod `2 pi` to `(-pi, pi]` (`w` the frame-clock photon, `rho = 1`): zero on the aliased surface.
pub fn aliased_phase(list: &[Sub], l: [f64; 3]) -> f64 {
    let nb = frame_blocks(list).len() as f64;
    let x = omega_of(walk_matrix(list, neg3(l))) + nb * photon_omega(1.0, l);
    let mut r = x.rem_euclid(2.0 * PI);
    if r > PI {
        r -= 2.0 * PI;
    }
    r
}
