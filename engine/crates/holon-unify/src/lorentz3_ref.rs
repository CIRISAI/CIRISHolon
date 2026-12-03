//! Time-domain reference for the one-loop electron self-energy on a beat of N frames (campaign LORENTZ3).
//!
//! Written from the definition, with no contour algebra and without reading the closed form in `lorentz3.rs`. It uses only
//! the low-level pieces `Sub`, `frame_blocks`, `band_l`, `walk_matrix` and `lorentz::{photon_omega, C, M2}`; the sub-step matrix
//! and the vertices are rebuilt here.
//!
//! # The statement
//!
//! Time is counted in frames. A list is a MATRIX product, entry 0 leftmost; its blocks (maximal runs of one label, taken by
//! POSITION, never by label) are `B_0 B_1 ... B_{N-1}`; block `b` acts at frame time `t(b) = N-1-b` inside the beat, so
//! the leftmost block is the latest. `U = U_list(k)` is the beat matrix; band projectors `Pu`, `Pl` and eigenvalues
//! `lu = e^{-i Om}`, `ll = e^{+i Om}` are those of `U(k)` (LORENTZ1: `Pu` the particle, `Pl` the filled lower band).
//!
//! 1. Resolvent. External fugacity `z` per frame, `Z = z^N` per beat. `G0(Z) = (Z - U)^{-1} = sum_{t>=0} Z^{-t-1} U^t`.
//!    The beat-sampled propagator is `G = G0 + G1 + ...`, `G1 = G0 Sigma G0` (Sigma amputated, as `Z - U - Sigma` in LORENTZ1).
//! 2. One photon line joins an out-vertex (block `bo`, transfer `+l` from `k`) to an in-vertex (block `bi`, transfer `-l` from
//!    `p`), `k = p - l`. Frame separation of the vertices, out minus in: `tau = J N + delta`, `delta = t(bo) - t(bi) = bi - bo`
//!    in `[-(N-1), N-1]`, `J` the difference of the beats that contain them. The photon is `D(tau) = e^{-i w |tau|}/(4 sin(w/2))`.
//!    A vertex acts on the sub-steps of its own block: the link `A_a` on the sub-steps of axis `a` (prefix, the entries to
//!    its left, carries `k + q`; the inserted entry its derivative at the midpoint `k_a + q_a/2`; suffix carries `k`; overall
//!    `-1`), the scalar potential as `-i` inserted after the block's last step in time, i.e. left of the block's first list entry.
//! 3. The electron line between the vertices is the free walk in the band the Feynman assignment prescribes, and the vertices
//!    carry the partial products of the beat (the entries left of an insertion belong to the later part of the vertex's beat),
//!    so the line is a power of the whole beat matrix between them:
//!      tau >= 1 (out later):   particle, forward:   `Pu lu^{J-1}`, with `J >= 1`, or `J = 0` and `delta >= 1` (`lu^{-1}`:
//!                              the frames strictly between are `C_out U^{-1} A_in`, checked on paper);
//!      tau <= 0 (out not later): the filled band backward: `-Pl ll^{J-1}`, `J <= 0` (and `J = 0` with `delta <= 0`).
//!    Each term is weighted `Z^{-J} D(tau)`: the transform in beats of a sequence in beats. There is NO factor `z^{-delta}`:
//!    `Z^{-J}` alone counts the beats, because the sampled propagator is a sequence in beats and the vertex block positions
//!    are inside the vertex matrices.
//! 4. Signs: `eps_0 = -1` (scalar potential), `eps_a = +1`. Per ordered block pair
//!      `S(P) = - Vphi_out(bo) P Vphi_in(bi) + sum_a Vs_out(bo,a) P Vs_in(bi,a)`,
//!    `Sigma_loop = sum_{bo,bi} [ S(Pu) cu(delta) + S(Pl) cl(delta) ]` with
//!      `cu(delta) = (1/4sh) [ (delta>=1) lu^{-1} e^{-i w delta}  +  sum_{J>=1} Z^{-J} lu^{J-1} e^{-i w (J N + delta)} ]`
//!      `cl(delta) = -(1/4sh) sum_{n>=n0} Z^n ll^{-n-1} e^{-i w |delta - n N|}`, `n = -J`, `n0 = 1` if `delta >= 1` else `0`.
//!    The hole sum is explicit and decays as `|z|^{N n}`; it is carried to `|tau| <= t_max + N`.
//!    The particle sum is a geometric series in the beat of ratio `R = lu e^{-i w N}/Z`; it converges for `|Z| > 1`, and
//!    for `|Z| < 1` it is the Feynman continuation from `|Z| > 1` (the particle pole inside the contour), i.e. the series
//!    is summed term by term for a window of beats and its geometric remainder `t_{J+1}/(1-R)` is added (exact for any window; the
//!    window is short when `|R| > 1` so that nothing is lost to cancellation).
//! 5. Single frame check (N = 1, delta = 0, J = Z-exponent): `cu = 1/(4sh (Z e^{iw} - lu))`, `cl = 1/(4sh (Z e^{-iw} - ll))`, which are
//!    LORENTZ1's `c_u`, `c_l` of `sigma_loop` (Inside): `sum_{J>=1} (e^{-iw}/Z)^J lu^{J-1} = 1/(Z e^{iw} - lu)` and
//!    `-ll^{-1} sum_{n>=0} (Z e^{-iw}/ll)^n = 1/(Z e^{-iw} - ll)`.
//! 6. Contact: equal photon time inside one block, `D(0) = 1/(4sh)`. For every block: scalar `+1/2 U(p)`, same-slot link terms
//!    `-(1/2) alpha_s^2 U(p)` per sub-step of the block, and for each pair `s < s'` of same-axis entries of the block the product with
//!    first derivatives at `p_a + l_a/2` on both, the entries from `s` to `s'` carrying `p + l`, all others `p`. Vertices on different blocks are the loop.
//! 7. Aliasing, for a list that is the single frame taken `N` times (`U_list = U_f^N`), valid where the beat's bands are the frame's
//!    (`Om_f(k) < pi/N`; elsewhere the beat's lower band is the frame's upper band and the Feynman assignments differ): the beat is
//!    the frame sampled every `N`th time, so with `G_f(w) = sum_T w^{-T-1} g(T)`,
//!    `G_beat(Z = z^N) = (1/N) z^{1-N} sum_{r^N = 1} r G_f(z r)`, for the unamputated `G1 = G0 Sigma G0` too.

use crate::lorentz::{photon_omega, C, M2};
use crate::lorentz3::{band_l, frame_blocks, BandL, Sub};

/// Sub-step matrix and its derivatives: `X = cos(a c) - i sin(a c) sigma`, `X' = -i a sigma X`, `X'' = -a^2 X`.
#[inline(never)]
fn rstep(s: &Sub, c: f64, order: u8) -> M2 {
    let a = s.alpha;
    let (cs, sn) = ((a * c).cos(), (a * c).sin());
    let x = M2::id().sc(C::new(cs, 0.0)).add(M2::sigma(s.axis).sc(C::new(0.0, -sn)));
    match order {
        0 => x,
        1 => M2::sigma(s.axis).mul(x).sc(C::new(0.0, -a)),
        _ => x.sc(C::new(-a * a, 0.0)),
    }
}

/// Ordered product (entry 0 leftmost); `c[t]` the momentum component on the axis of entry `t`, `ord[t]` its derivative order.
#[inline(never)]
fn prodv(list: &[Sub], c: &[f64], ord: &[u8]) -> M2 {
    let mut r = M2::id();
    for (t, s) in list.iter().enumerate() {
        r = r.mul(rstep(s, c[t], ord[t]));
    }
    r
}

#[inline(never)]
fn add3(a: [f64; 3], b: [f64; 3]) -> [f64; 3] {
    [a[0] + b[0], a[1] + b[1], a[2] + b[2]]
}

#[inline(never)]
fn neg3(a: [f64; 3]) -> [f64; 3] {
    [-a[0], -a[1], -a[2]]
}

/// Spatial vertex of the link `a` restricted to the entries `blk.0 .. blk.1` (one block), transfer `q` from `k`.
#[inline(never)]
pub fn ref_vertex_spatial(list: &[Sub], blk: (usize, usize), a: usize, q: [f64; 3], k: [f64; 3]) -> M2 {
    let n = list.len();
    let kq = add3(k, q);
    let mut tot = M2::ZERO;
    for s in blk.0..blk.1 {
        if list[s].axis != a {
            continue;
        }
        let mut c = vec![0.0; n];
        let mut ord = vec![0u8; n];
        for t in 0..n {
            let ax = list[t].axis;
            c[t] = if t < s { kq[ax] } else if t > s { k[ax] } else { k[a] + 0.5 * q[a] };
        }
        ord[s] = 1;
        tot = tot.add(prodv(list, &c, &ord));
    }
    tot.sc(C::new(-1.0, 0.0))
}

/// Scalar vertex of the block: `-i` inserted left of the block's first entry (after its last step in time); entries left of it carry `k + q`.
#[inline(never)]
pub fn ref_vertex_phi(list: &[Sub], blk: (usize, usize), q: [f64; 3], k: [f64; 3]) -> M2 {
    let n = list.len();
    let kq = add3(k, q);
    let mut c = vec![0.0; n];
    for t in 0..n {
        let ax = list[t].axis;
        c[t] = if t < blk.0 { kq[ax] } else { k[ax] };
    }
    prodv(list, &c, &vec![0u8; n]).sc(C::new(0.0, -1.0))
}

/// Contact term of one block (equal photon time), without the factor `D(0)`.
#[inline(never)]
fn contact_block(list: &[Sub], blk: (usize, usize), p: [f64; 3], l: [f64; 3]) -> M2 {
    let n = list.len();
    let cp: Vec<f64> = list.iter().map(|s| p[s.axis]).collect();
    let up = prodv(list, &cp, &vec![0u8; n]);
    let a2: f64 = (blk.0..blk.1).map(|s| list[s].alpha * list[s].alpha).sum();
    let mut tot = up.sc(C::new(0.5 - 0.5 * a2, 0.0));
    let pl = add3(p, l);
    for s in blk.0..blk.1 {
        for sp in s + 1..blk.1 {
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
            tot = tot.add(prodv(list, &c, &ord));
        }
    }
    tot
}

#[inline(never)]
fn cpow(z: C, n: usize) -> C {
    let mut r = C::ONE;
    for _ in 0..n {
        r = r * z;
    }
    r
}

/// The two photon-time coefficients for block separation `delta` (see the header, point 4):
/// `(cu, cl, size of the last hole term kept, size of the particle remainder)`.
#[inline(never)]
fn lag_coeffs(delta: i64, n: usize, w: f64, zb: C, bl: &BandL, t_max: usize) -> (C, C, f64, f64) {
    let nn = n as i64;
    let pref = 0.25 / (w / 2.0).sin();
    let zinv = zb.inv();
    // particle: tau >= 1
    let mut cu = C::ZERO;
    if delta >= 1 {
        cu = cu + bl.lu.inv() * C::exp_i(-w * delta as f64);
    }
    let t1 = zinv * C::exp_i(-w * (nn + delta) as f64);
    let r = bl.lu * C::exp_i(-w * nn as f64) * zinv;
    let jwin = t_max / n + 1;
    let jexp = if r.norm2() <= 1.0 { jwin } else { jwin.min(3) };
    let mut term = t1;
    for _ in 1..=jexp {
        cu = cu + term;
        term = term * r;
    }
    let tail = term * (C::ONE - r).inv();
    cu = cu + tail;
    // hole: tau <= 0, n = -J beats back
    let n0 = if delta >= 1 { 1 } else { 0 };
    let nmax = t_max / n + 1;
    let linv = bl.ll.inv();
    let mut zn = C::ONE;
    let mut lp = linv;
    let mut sum = C::ZERO;
    let mut last = 0.0;
    for m in 0..=nmax {
        if m >= n0 {
            let tau = (delta - m as i64 * nn).abs() as f64;
            let t = zn * lp * C::exp_i(-w * tau);
            sum = sum + t;
            last = t.norm2().sqrt();
        }
        zn = zn * zb;
        lp = lp * linv;
    }
    let cl = -(sum.scale(pref));
    (cu.scale(pref), cl, last * pref, tail.norm2().sqrt() * pref)
}

/// The parts of the reference self-energy at one photon momentum.
#[derive(Clone, Copy, Debug)]
pub struct RefParts {
    /// particle band, forward (`tau >= 1`)
    pub particle: M2,
    /// filled band, backward (`tau <= 0`)
    pub hole: M2,
    /// equal-time contact terms
    pub contact: M2,
    /// size (max over block separations) of the last hole term kept: the convergence report
    pub last_hole: f64,
    /// size of the geometric remainder added to the particle sum
    pub tail_particle: f64,
}

impl RefParts {
    pub fn total(&self) -> M2 {
        self.particle.add(self.hole).add(self.contact)
    }
}

/// The reference self-energy of the list at frame fugacity `z_frame` (beat fugacity `z^N`), external momentum `p`, photon `P(rho)`,
/// photon momentum `l`; `t_max` the frame cutoff of the hole sum.
#[inline(never)]
pub fn sigma_ref_parts(list: &[Sub], z_frame: C, p: [f64; 3], rho: f64, l: [f64; 3], t_max: usize) -> RefParts {
    let blocks = frame_blocks(list);
    let nb = blocks.len();
    let k = [p[0] - l[0], p[1] - l[1], p[2] - l[2]];
    let w = photon_omega(rho, l);
    let zb = cpow(z_frame, nb);
    let bl = band_l(list, k);
    let d0 = 0.25 / (w / 2.0).sin();
    // vertices of every block: out = V(+l; k), in = V(-l; p)
    let ln = neg3(l);
    let phi_out: Vec<M2> = blocks.iter().map(|&b| ref_vertex_phi(list, b, l, k)).collect();
    let phi_in: Vec<M2> = blocks.iter().map(|&b| ref_vertex_phi(list, b, ln, p)).collect();
    let sp_out: Vec<[M2; 3]> = blocks.iter().map(|&b| [0, 1, 2].map(|a| ref_vertex_spatial(list, b, a, l, k))).collect();
    let sp_in: Vec<[M2; 3]> = blocks.iter().map(|&b| [0, 1, 2].map(|a| ref_vertex_spatial(list, b, a, ln, p))).collect();
    let sand = |bo: usize, bi: usize, pm: M2| -> M2 {
        let mut t = M2::ZERO.sub(phi_out[bo].mul(pm).mul(phi_in[bi]));
        for a in 0..3 {
            t = t.add(sp_out[bo][a].mul(pm).mul(sp_in[bi][a]));
        }
        t
    };
    let mut particle = M2::ZERO;
    let mut hole = M2::ZERO;
    let mut last_hole: f64 = 0.0;
    let mut tail_particle: f64 = 0.0;
    for bo in 0..nb {
        for bi in 0..nb {
            let delta = bi as i64 - bo as i64;
            let (cu, cl, lh, tp) = lag_coeffs(delta, nb, w, zb, &bl, t_max);
            last_hole = last_hole.max(lh);
            tail_particle = tail_particle.max(tp);
            particle = particle.add(sand(bo, bi, bl.pu).sc(cu));
            hole = hole.add(sand(bo, bi, bl.pl).sc(cl));
        }
    }
    let mut contact = M2::ZERO;
    for &b in &blocks {
        contact = contact.add(contact_block(list, b, p, l));
    }
    contact = contact.sc(C::new(d0, 0.0));
    RefParts { particle, hole, contact, last_hole, tail_particle }
}

/// Loop plus contact of the reference.
#[inline(never)]
pub fn sigma_ref(list: &[Sub], z_frame: C, p: [f64; 3], rho: f64, l: [f64; 3], t_max: usize) -> M2 {
    sigma_ref_parts(list, z_frame, p, rho, l, t_max).total()
}
