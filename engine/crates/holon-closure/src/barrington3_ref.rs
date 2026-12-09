//! BARRINGTON-3 bit-for-bit referee (`holon_closure::barrington3_ref`).
//! Stake: `conformance/omega/BARRINGTON3_STAKE.md` (FROZEN `b890ec69`).
//!
//! Zero runtime dependencies (std only). Exact cyclotomic arithmetic over `Cyc<8> = Z[omega][1/2]`
//! (`omega = exp(i pi / 8)`, `omega^8 = -1`, `omega^16 = 1`) and deterministic IEEE-754 `f64` trig
//! (`b2_cos`, `b2_sin`), matching Tier B3 WebAssembly (`engine/kernel/b3/86_barrington3.wat`) bit for bit.

use crate::barrington2_ref::{
    b2_cos, b2_sin, cmul, cyc_neg, fnv1a_update, mx4f_makhlin_cmax, mx4f_max_err_unitary,
    sc_add, sc_div_pow2, sc_int, sc_mul, sc_one, sc_zero, Cx, Mx4, Mx4F, FNV_OFFSET,
};
use crate::frames_exact::{frame, turn, Cyc, Mx, Sc};
use std::collections::HashMap;

// ============================================================================
// Exact Cyc<8> state vector (`Sv8`) with reduction after every step (`G3`)
// ============================================================================

#[derive(Clone, Debug, PartialEq, Eq)]
pub struct Sv8 {
    pub e: u32,
    pub amps: Vec<Cyc<8>>,
}

impl Sv8 {
    pub fn zero(dim: usize) -> Self {
        Sv8 { e: 0, amps: vec![Cyc::<8>::ZERO; dim] }
    }

    pub fn basis(dim: usize, idx: usize) -> Self {
        let mut amps = vec![Cyc::<8>::ZERO; dim];
        amps[idx] = Cyc::<8>::one();
        Sv8 { e: 0, amps }
    }

    pub fn reduce(&mut self) {
        while self.e > 0 && self.amps.iter().all(|a| a.c.iter().all(|v| v & 1 == 0)) {
            for a in self.amps.iter_mut() {
                for v in a.c.iter_mut() {
                    *v /= 2;
                }
            }
            self.e -= 1;
        }
    }

    /// Exact squared norm `||psi||^2` in `Sc<8>`.
    pub fn norm2(&self) -> Sc<8> {
        let mut acc = Cyc::<8>::ZERO;
        for a in &self.amps {
            if *a != Cyc::<8>::ZERO {
                acc = acc.add(&a.mul(&a.conj()));
            }
        }
        Sc::new(2 * self.e, acc)
    }

    /// Exact inner product `<self | other>` in `Sc<8>`.
    pub fn inner(&self, other: &Sv8) -> Sc<8> {
        assert_eq!(self.amps.len(), other.amps.len());
        let mut acc = Cyc::<8>::ZERO;
        for (a, b) in self.amps.iter().zip(other.amps.iter()) {
            if *a != Cyc::<8>::ZERO && *b != Cyc::<8>::ZERO {
                acc = acc.add(&a.conj().mul(b));
            }
        }
        Sc::new(self.e + other.e, acc)
    }

    /// FNV-1a 64 digest matching Tier B3 WASM (`e: i32 LE`, `pad: 0i32 LE`, `dim * 8` `i64 LE`).
    pub fn digest_fnv1a64(&self) -> u64 {
        let mut h = FNV_OFFSET;
        h = fnv1a_update(h, &(self.e as i32).to_le_bytes());
        h = fnv1a_update(h, &0i32.to_le_bytes());
        for a in &self.amps {
            for j in 0..8 {
                h = fnv1a_update(h, &a.c[j].to_le_bytes());
            }
        }
        h
    }
}

pub fn sc8_digest_fnv1a64(s: &Sc<8>) -> u64 {
    let mut h = FNV_OFFSET;
    h = fnv1a_update(h, &(s.e as i32).to_le_bytes());
    h = fnv1a_update(h, &0i32.to_le_bytes());
    for j in 0..8 {
        h = fnv1a_update(h, &s.v.c[j].to_le_bytes());
    }
    h
}

pub fn mx4f_raw_fnv1a64(h_init: u64, m: &Mx4F) -> u64 {
    let mut h = h_init;
    for r in 0..4 {
        for c in 0..4 {
            h = fnv1a_update(h, &m[r][c].0.to_bits().to_le_bytes());
            h = fnv1a_update(h, &m[r][c].1.to_bits().to_le_bytes());
        }
    }
    h
}

// ============================================================================
// Carrier §1: exact 32-grid frames in Cyc<8> (`omega = exp(i pi / 8)`)
// ============================================================================

pub struct B3Frames {
    pub id: Mx<8>,
    pub a: Mx<8>,
    pub x: Mx<8>,
    pub xi: Mx<8>,
    pub u4: Mx<8>,
    pub y: Mx<8>,
    pub h_w: Mx<8>,
    pub c: Mx<8>,
    pub ci: Mx<8>,
    pub a_pi2: Mx<8>,
    pub yx: Mx<8>,
    pub h_std: Mx<8>, // standard H = i * h_w (for G5 post-H^(x 2) and S2 targets)
}

impl B3Frames {
    pub fn build() -> Self {
        let f8 = |m: [usize; 3]| frame::<32>(32, m).narrow::<8>().expect("Carrier §1 frame narrows to Cyc<8>");
        let id = f8([0, 0, 0]);
        let a = f8([8, 0, 0]);
        let x = f8([0, 0, 2]);
        let xi = f8([0, 0, 30]);
        let u4 = f8([0, 0, 4]);
        let y = f8([0, 4, 0]);
        let h_w = f8([8, 0, 4]);
        let c = f8([0, 0, 24]);
        let ci = f8([0, 0, 8]);
        let a_pi2 = turn::<8>(0, 2); // exp(-i (pi/4) s_1) = (I - i s_1)/sqrt 2
        let yx = y.mul(&x);
        // H = (1/sqrt 2) [[1, 1], [1, -1]], 1/sqrt 2 = (omega^2 - omega^6) / 2
        let s = Cyc::<8>::pow(2).sub(&Cyc::<8>::pow(6));
        let h_std = Mx::new(1, [s, s, s, cyc_neg(&s)]);
        B3Frames { id, a, x, xi, u4, y, h_w, c, ci, a_pi2, yx, h_std }
    }
}

/// Apply 1-qubit `Mx<8>` to bit `bit` (`1 << q`) of an `n`-qubit `Sv8` (bit 0 = LSB).
pub fn sv8_apply_1q(sv: &mut Sv8, bit: usize, u: &Mx<8>) {
    let dim = sv.amps.len();
    let mut out = vec![Cyc::<8>::ZERO; dim];
    for idx in 0..dim {
        if idx & bit == 0 {
            let a0 = sv.amps[idx];
            let a1 = sv.amps[idx | bit];
            if a0 != Cyc::<8>::ZERO || a1 != Cyc::<8>::ZERO {
                out[idx] = u.m[0].mul(&a0).add(&u.m[1].mul(&a1));
                out[idx | bit] = u.m[2].mul(&a0).add(&u.m[3].mul(&a1));
            }
        }
    }
    sv.amps = out;
    sv.e += u.e;
    sv.reduce();
}

// ============================================================================
// Line S1: 2-walker autonomous 1D Walk3 scattering (L = 16) + flat-band cage
// ============================================================================

pub const S1_L: usize = 16;
pub const S1_DIM: usize = (S1_L * 2) * (S1_L * 2); // 1024

pub fn s1_idx(xa: usize, sa: usize, xb: usize, sb: usize) -> usize {
    ((xa * 2 + sa) * S1_L + xb) * 2 + sb
}

/// One uniform autonomous step `U_S1(pi/4) = K_occ(pi/2) (S_3(2) (x) S_3(2))` in exact `Cyc<8>`.
/// Takes NO step index `t` and NO input bit `w` (Gate G4(b)).
pub fn s1_step_exact(sv: &mut Sv8) {
    let neg_i = Cyc::<8>::pow(12); // -omega^4 = -i
    let mut out = vec![Cyc::<8>::ZERO; S1_DIM];
    for xa in 0..S1_L {
        for sa in 0..2 {
            let nxa = if sa == 0 { (xa + 1) & 15 } else { (xa + 15) & 15 };
            for xb in 0..S1_L {
                for sb in 0..2 {
                    let v = sv.amps[s1_idx(xa, sa, xb, sb)];
                    if v == Cyc::<8>::ZERO {
                        continue;
                    }
                    let nxb = if sb == 0 { (xb + 1) & 15 } else { (xb + 15) & 15 };
                    let dst = s1_idx(nxa, sa, nxb, sb);
                    out[dst] = if nxa == nxb { v.mul(&neg_i) } else { v };
                }
            }
        }
    }
    sv.amps = out;
    sv.reduce();
}

/// Plant P-G1: non-unitary absorption (`0` on co-location `nxa == nxb`).
pub fn s1_step_absorb(sv: &mut Sv8) {
    let mut out = vec![Cyc::<8>::ZERO; S1_DIM];
    for xa in 0..S1_L {
        for sa in 0..2 {
            let nxa = if sa == 0 { (xa + 1) & 15 } else { (xa + 15) & 15 };
            for xb in 0..S1_L {
                for sb in 0..2 {
                    let v = sv.amps[s1_idx(xa, sa, xb, sb)];
                    if v == Cyc::<8>::ZERO {
                        continue;
                    }
                    let nxb = if sb == 0 { (xb + 1) & 15 } else { (xb + 15) & 15 };
                    if nxa != nxb {
                        out[s1_idx(nxa, sa, nxb, sb)] = v;
                    }
                }
            }
        }
    }
    sv.amps = out;
    sv.reduce();
}

/// Plant P-G4(a): site-dependent defect disabling `K_occ(pi/2)` at site `x = 5` only.
pub fn s1_step_defect_x5(sv: &mut Sv8) {
    let neg_i = Cyc::<8>::pow(12);
    let mut out = vec![Cyc::<8>::ZERO; S1_DIM];
    for xa in 0..S1_L {
        for sa in 0..2 {
            let nxa = if sa == 0 { (xa + 1) & 15 } else { (xa + 15) & 15 };
            for xb in 0..S1_L {
                for sb in 0..2 {
                    let v = sv.amps[s1_idx(xa, sa, xb, sb)];
                    if v == Cyc::<8>::ZERO {
                        continue;
                    }
                    let nxb = if sb == 0 { (xb + 1) & 15 } else { (xb + 15) & 15 };
                    let dst = s1_idx(nxa, sa, nxb, sb);
                    out[dst] = if nxa == nxb && nxa != 5 { v.mul(&neg_i) } else { v };
                }
            }
        }
    }
    sv.amps = out;
    sv.reduce();
}

/// Simultaneous 1-site shift `T_shift |xa, sa; xb, sb> = |(xa+1) mod 16, sa; (xb+1) mod 16, sb>`.
pub fn s1_tshift(sv: &Sv8) -> Sv8 {
    let mut out = vec![Cyc::<8>::ZERO; S1_DIM];
    for xa in 0..S1_L {
        for sa in 0..2 {
            for xb in 0..S1_L {
                for sb in 0..2 {
                    let v = sv.amps[s1_idx(xa, sa, xb, sb)];
                    if v != Cyc::<8>::ZERO {
                        out[s1_idx((xa + 1) & 15, sa, (xb + 1) & 15, sb)] = v;
                    }
                }
            }
        }
    }
    Sv8 { e: sv.e, amps: out }
}

/// Deterministic `cos(x)` and `sin(x)` for `x in [0, pi/2]` via `b2_cos`/`b2_sin` (matching Tier B3 WASM).
pub fn b3_cos(x: f64) -> f64 {
    if x <= std::f64::consts::FRAC_PI_4 {
        b2_cos(x)
    } else {
        b2_sin(std::f64::consts::FRAC_PI_2 - x)
    }
}

pub fn b3_sin(x: f64) -> f64 {
    if x <= std::f64::consts::FRAC_PI_4 {
        b2_sin(x)
    } else {
        b2_cos(std::f64::consts::FRAC_PI_2 - x)
    }
}

/// S1 Arm S step in `f64` (`K_occ(2 g)` uses `b3_cos(2g) - i b3_sin(2g)`).
pub fn s1_step_f64(sv: &mut [Cx; S1_DIM], g: f64) {
    let ph = (b3_cos(2.0 * g), -b3_sin(2.0 * g));
    let mut out = [(0.0, 0.0); S1_DIM];
    for xa in 0..S1_L {
        for sa in 0..2 {
            let nxa = if sa == 0 { (xa + 1) & 15 } else { (xa + 15) & 15 };
            for xb in 0..S1_L {
                for sb in 0..2 {
                    let v = sv[s1_idx(xa, sa, xb, sb)];
                    if v == (0.0, 0.0) {
                        continue;
                    }
                    let nxb = if sb == 0 { (xb + 1) & 15 } else { (xb + 15) & 15 };
                    let dst = s1_idx(nxa, sa, nxb, sb);
                    out[dst] = if nxa == nxb { cmul(v, ph) } else { v };
                }
            }
        }
    }
    *sv = out;
}

/// Runs S1 ballistic scattering (`T = 4` steps) on input rails `xa_in = [x0, x1]`, `xb_in = [y0, y1]`.
/// Returns `(U_rail exact Mx4<8>, max_leak_outside_ports, final_4_states)`.
pub fn run_s1_exact(xa_in: [usize; 2], xb_in: [usize; 2]) -> (Mx4<8>, bool, [Sv8; 4]) {
    let mut m = [Cyc::<8>::ZERO; 16];
    let mut leak = false;
    let mut finals = [
        Sv8::zero(S1_DIM),
        Sv8::zero(S1_DIM),
        Sv8::zero(S1_DIM),
        Sv8::zero(S1_DIM),
    ];
    let mut max_e = 0u32;
    for wa in 0..2 {
        for wb in 0..2 {
            let col = 2 * wa + wb;
            let mut sv = Sv8::basis(S1_DIM, s1_idx(xa_in[wa], 0, xb_in[wb], 1));
            for _ in 0..4 {
                s1_step_exact(&mut sv);
            }
            max_e = max_e.max(sv.e);
            finals[col] = sv;
        }
    }
    let out_a = [(xa_in[0] + 4) & 15, (xa_in[1] + 4) & 15];
    let out_b = [(xb_in[0] + 12) & 15, (xb_in[1] + 12) & 15];
    for col in 0..4 {
        let sv = &finals[col];
        let mut allowed = [usize::MAX; 4];
        for ra in 0..2 {
            for rb in 0..2 {
                let row = 2 * ra + rb;
                let idx = s1_idx(out_a[ra], 0, out_b[rb], 1);
                allowed[row] = idx;
                let sh = max_e - sv.e;
                let mut val = sv.amps[idx];
                if sh > 0 {
                    let f = 1i64 << sh;
                    for j in 0..8 {
                        val.c[j] *= f;
                    }
                }
                m[4 * row + col] = val;
            }
        }
        for (idx, a) in sv.amps.iter().enumerate() {
            if *a != Cyc::<8>::ZERO && !allowed.contains(&idx) {
                leak = true;
            }
        }
    }
    (Mx4::new(max_e, m), leak, finals)
}

/// Runs S1 Arm S (`T = 4` steps) at coupling `g`, returning `(U_rail Mx4F, max_leak, max_unitary_err)`.
pub fn run_s1_arm_s(g: f64, xa_in: [usize; 2], xb_in: [usize; 2]) -> (Mx4F, f64, f64) {
    let out_a = [(xa_in[0] + 4) & 15, (xa_in[1] + 4) & 15];
    let out_b = [(xb_in[0] + 12) & 15, (xb_in[1] + 12) & 15];
    let mut u = [[(0.0, 0.0); 4]; 4];
    let mut max_leak = 0.0f64;
    for wa in 0..2 {
        for wb in 0..2 {
            let col = 2 * wa + wb;
            let mut sv = [(0.0, 0.0); S1_DIM];
            sv[s1_idx(xa_in[wa], 0, xb_in[wb], 1)] = (1.0, 0.0);
            for _ in 0..4 {
                s1_step_f64(&mut sv, g);
            }
            let mut allowed = [usize::MAX; 4];
            for ra in 0..2 {
                for rb in 0..2 {
                    let row = 2 * ra + rb;
                    let idx = s1_idx(out_a[ra], 0, out_b[rb], 1);
                    allowed[row] = idx;
                    u[row][col] = sv[idx];
                }
            }
            let mut leak_w = 0.0f64;
            for (idx, &(re, im)) in sv.iter().enumerate() {
                if !allowed.contains(&idx) {
                    leak_w += re * re + im * im;
                }
            }
            max_leak = max_leak.max(leak_w);
        }
    }
    let u_err = mx4f_max_err_unitary(&u);
    (u, max_leak, u_err)
}

/// Flat-band cage step `F_cage = A(pi/2) S_3(2) A(pi/2)` on `C^{32}` (`L = 16`, `idx = 2*x + s`).
/// Takes NO step index `t` and NO input bit `w` (Gate G4(b)).
pub fn s1_cage_step(sv: &mut Sv8, a_pi2: &Mx<8>) {
    // 1. A(pi/2) on spin at every site
    let apply_a = |st: &mut Sv8| {
        let mut out = vec![Cyc::<8>::ZERO; 32];
        for x in 0..16 {
            let v0 = st.amps[2 * x];
            let v1 = st.amps[2 * x + 1];
            if v0 != Cyc::<8>::ZERO || v1 != Cyc::<8>::ZERO {
                out[2 * x] = a_pi2.m[0].mul(&v0).add(&a_pi2.m[1].mul(&v1));
                out[2 * x + 1] = a_pi2.m[2].mul(&v0).add(&a_pi2.m[3].mul(&v1));
            }
        }
        st.amps = out;
        st.e += a_pi2.e;
        st.reduce();
    };
    apply_a(sv);
    // 2. S_3(2): s=0 -> x+1 mod 16, s=1 -> x-1 mod 16
    let mut shifted = vec![Cyc::<8>::ZERO; 32];
    for x in 0..16 {
        shifted[2 * ((x + 1) & 15)] = sv.amps[2 * x];
        shifted[2 * ((x + 15) & 15) + 1] = sv.amps[2 * x + 1];
    }
    sv.amps = shifted;
    // 3. A(pi/2) on spin at every site
    apply_a(sv);
}

pub fn s1_cage_tshift(sv: &Sv8) -> Sv8 {
    let mut out = vec![Cyc::<8>::ZERO; 32];
    for x in 0..16 {
        out[2 * ((x + 1) & 15)] = sv.amps[2 * x];
        out[2 * ((x + 1) & 15) + 1] = sv.amps[2 * x + 1];
    }
    Sv8 { e: sv.e, amps: out }
}

// ============================================================================
// Line S2: Translation-invariant 1D Walk-QCA on periodic rings L = 4 and L = 6
// ============================================================================
// Qubit ordering: qubit j in {0..L-1} occupies bit `j` (LSB = site 0, MSB = site L-1).

/// Uniform 1D Walk-QCA step `T_walk = (bigotimes_j site_op) (prod_j K_{j,(j+1) mod L}(pi/4))`.
/// When `with_k == false`, implements Plant P2 (`K(0) = I`).
/// Takes NO step index `t` and NO input bit `w`.
pub fn s2_step(l: usize, sv: &mut Sv8, site_op: &Mx<8>, with_k: bool) {
    let dim = 1usize << l;
    if with_k {
        // K_{j,j+1}(pi/4) multiplies by e^{-i pi/4} = -omega^6 if b_j == b_{j+1}, else e^{+i pi/4} = omega^2.
        // Total phase exponent per basis state = sum_j (if b_j == b_{j+1} then -2 else +2) in omega = exp(i pi/8).
        for idx in 0..dim {
            if sv.amps[idx] == Cyc::<8>::ZERO {
                continue;
            }
            let mut exp: i64 = 0;
            for j in 0..l {
                let b0 = (idx >> j) & 1;
                let b1 = (idx >> ((j + 1) % l)) & 1;
                exp += if b0 == b1 { -2 } else { 2 };
            }
            let ph = Cyc::<8>::pow(exp);
            sv.amps[idx] = sv.amps[idx].mul(&ph);
        }
    }
    for j in 0..l {
        sv8_apply_1q(sv, 1usize << j, site_op);
    }
}

/// Plant P-G4(b): site-dependent defect on `T_walk` (`L = 4`) replacing `y_0` by `I_2` at site `0`.
pub fn s2_step_defect_site0(sv: &mut Sv8, y: &Mx<8>) {
    let l = 4usize;
    let dim = 1usize << l;
    for idx in 0..dim {
        if sv.amps[idx] == Cyc::<8>::ZERO {
            continue;
        }
        let mut exp: i64 = 0;
        for j in 0..l {
            let b0 = (idx >> j) & 1;
            let b1 = (idx >> ((j + 1) % l)) & 1;
            exp += if b0 == b1 { -2 } else { 2 };
        }
        sv.amps[idx] = sv.amps[idx].mul(&Cyc::<8>::pow(exp));
    }
    for j in 1..l {
        sv8_apply_1q(sv, 1usize << j, y);
    }
}

/// Reference 1D Clifford QCA `e^{-i L pi/4} T_CQCA = e^{-i L pi/4} (bigotimes_j H_j) (prod_j CZ_{j,j+1})`.
pub fn s2_step_cqca_phased(l: usize, sv: &mut Sv8, h_std: &Mx<8>) {
    let dim = 1usize << l;
    let gph = Cyc::<8>::pow(-2 * (l as i64)); // e^{-i L pi/4} = omega^{-2 L}
    for idx in 0..dim {
        if sv.amps[idx] == Cyc::<8>::ZERO {
            continue;
        }
        let mut cz_parity = 0usize;
        for j in 0..l {
            let b0 = (idx >> j) & 1;
            let b1 = (idx >> ((j + 1) % l)) & 1;
            cz_parity ^= b0 & b1;
        }
        let mut v = sv.amps[idx].mul(&gph);
        if cz_parity == 1 {
            v = cyc_neg(&v);
        }
        sv.amps[idx] = v;
    }
    for j in 0..l {
        sv8_apply_1q(sv, 1usize << j, h_std);
    }
}

/// Cyclic site shift `T_shift |b_0 ... b_{L-1}> = |b_{L-1} b_0 ... b_{L-2}>` (site j -> (j+1) mod L).
pub fn s2_tshift(l: usize, sv: &Sv8) -> Sv8 {
    let dim = 1usize << l;
    let mut out = vec![Cyc::<8>::ZERO; dim];
    for idx in 0..dim {
        if sv.amps[idx] == Cyc::<8>::ZERO {
            continue;
        }
        let mut nidx = 0usize;
        for j in 0..l {
            if (idx >> j) & 1 == 1 {
                nidx |= 1usize << ((j + 1) % l);
            }
        }
        out[nidx] = sv.amps[idx];
    }
    Sv8 { e: sv.e, amps: out }
}

/// Apply Pauli string `p[0..l]` (`0=I, 1=X, 2=Y, 3=Z`) to `Sv8`.
pub fn s2_apply_pauli(l: usize, sv: &Sv8, p: &[u8]) -> Sv8 {
    let dim = 1usize << l;
    let mut out = vec![Cyc::<8>::ZERO; dim];
    let mut x_mask = 0usize;
    let mut z_mask = 0usize;
    let mut y_count = 0u32;
    for j in 0..l {
        match p[j] {
            1 => x_mask |= 1usize << j,
            2 => {
                x_mask |= 1usize << j;
                z_mask |= 1usize << j;
                y_count += 1;
            }
            3 => z_mask |= 1usize << j,
            _ => {}
        }
    }
    // Y |b> = i (-1)^b |1 - b>, so applying Y on bit j gives phase i * (-1)^{b_j}
    for idx in 0..dim {
        if sv.amps[idx] == Cyc::<8>::ZERO {
            continue;
        }
        let z_par = (idx & z_mask).count_ones() & 1;
        // Phase = i^{y_count} * (-1)^{z_par} = omega^{4 * y_count + 8 * z_par}
        let ph = Cyc::<8>::pow((4 * y_count + 8 * z_par) as i64);
        out[idx ^ x_mask] = sv.amps[idx].mul(&ph);
    }
    Sv8 { e: sv.e, amps: out }
}

/// Exact `S_4 = (1 / 16) sum_{P in P_4} <psi | P | psi>^4` in `Cyc<8>` (`L = 4`, `256` Paulis).
pub fn s2_exact_s4_l4(sv: &Sv8) -> Sc<8> {
    let mut acc = sc_zero::<8>();
    for code in 0..256usize {
        let p = [
            (code & 3) as u8,
            ((code >> 2) & 3) as u8,
            ((code >> 4) & 3) as u8,
            ((code >> 6) & 3) as u8,
        ];
        let ppsi = s2_apply_pauli(4, sv, &p);
        let exp = sv.inner(&ppsi); // reduced Sc<8>
        if exp.v == Cyc::<8>::ZERO {
            continue;
        }
        let e2 = sc_mul(&exp, &exp);
        let e4 = sc_mul(&e2, &e2);
        acc = sc_add(&acc, &e4);
    }
    sc_div_pow2(&acc, 4) // divide by 16 = 2^4
}

/// Builds the full `2^L x 2^L` operator columns for `s2_step`, checks exact `U U^dag = I` (G1).
pub fn s2_operator_cols(l: usize, site_op: &Mx<8>, with_k: bool) -> Vec<Sv8> {
    let dim = 1usize << l;
    (0..dim)
        .map(|col| {
            let mut sv = Sv8::basis(dim, col);
            s2_step(l, &mut sv, site_op, with_k);
            sv
        })
        .collect()
}

pub fn cols_are_unitary(cols: &[Sv8]) -> bool {
    let d = cols.len();
    for i in 0..d {
        for j in 0..d {
            let ip = cols[i].inner(&cols[j]);
            let want = if i == j { sc_one::<8>() } else { sc_zero::<8>() };
            if ip != want {
                return false;
            }
        }
    }
    true
}

/// Exact Clifford normalizer check on `L = 4` for all `8` single-qubit generators `{X_j, Z_j}`.
pub fn s2_is_clifford_l4(cols: &[Sv8]) -> bool {
    let dim = 16usize;
    let mut gens = Vec::new();
    for j in 0..4 {
        let mut px = [0u8; 4];
        px[j] = 1;
        gens.push(px);
        let mut pz = [0u8; 4];
        pz[j] = 3;
        gens.push(pz);
    }
    // Check if U P U^dag == +- Q for some Q in P_4: iff exists Q with (1/16) tr(Q U P U^dag) in {+1, -1}
    // (equivalently sum_c <U P |c> | Q | U |c>> / 16 == +-1 -> since ||U P U^dag||_F^2 = 16,
    // U P U^dag = +-Q iff |<U P |c>, Q U |c>>| = 16 for some Q).
    let p1 = sc_one::<8>();
    let m1 = sc_int::<8>(-1);
    for g in gens {
        let mut found = false;
        // Precompute v_c = U (g |c>)
        let mut u_g_c = Vec::with_capacity(dim);
        for c in 0..dim {
            let gc = s2_apply_pauli(4, &Sv8::basis(dim, c), &g);
            // gc has 1 nonzero entry at c' with phase ph
            let mut res = Sv8::zero(dim);
            for k in 0..dim {
                if gc.amps[k] != Cyc::<8>::ZERO {
                    let ph = gc.amps[k];
                    res.e = cols[k].e;
                    for r in 0..dim {
                        res.amps[r] = cols[k].amps[r].mul(&ph);
                    }
                    res.reduce();
                    break;
                }
            }
            u_g_c.push(res);
        }
        for code in 0..256usize {
            let q = [
                (code & 3) as u8,
                ((code >> 2) & 3) as u8,
                ((code >> 4) & 3) as u8,
                ((code >> 6) & 3) as u8,
            ];
            let mut tr = sc_zero::<8>();
            for c in 0..dim {
                let q_uc = s2_apply_pauli(4, &cols[c], &q);
                tr = sc_add(&tr, &u_g_c[c].inner(&q_uc));
            }
            let norm_tr = sc_div_pow2(&tr, 4);
            if norm_tr == p1 || norm_tr == m1 {
                found = true;
                break;
            }
        }
        if !found {
            return false;
        }
    }
    true
}

/// S2 `L = 4` 1-step teleported `T * H` / `T^dag * H` check (`BARRINGTON3_STAKE.md` line 123).
/// Returns `(all_ok, combined_digest_matching_wasm)`.
pub fn run_s2_th_l4(f: &B3Frames, with_k: bool) -> (bool, u64) {
    let mut all_ok = true;
    let mut dig = FNV_OFFSET;
    let z_m = Mx::new(0, [Cyc::<8>::one(), Cyc::<8>::ZERO, Cyc::<8>::ZERO, cyc_neg(&Cyc::<8>::one())]);
    let x_m = Mx::new(0, [Cyc::<8>::ZERO, Cyc::<8>::one(), Cyc::<8>::one(), Cyc::<8>::ZERO]);
    let s_std = Mx::new(0, [Cyc::<8>::one(), Cyc::<8>::ZERO, Cyc::<8>::ZERO, Cyc::<8>::pow(4)]);

    for inp in 0..4usize {
        // Prepare |psi>_0 (x) (x |+>)_1 (x) |+>_2 (x) |0>_3
        let mut sv = Sv8::basis(16, 0);
        match inp {
            0 => {} // |0>
            1 => sv8_apply_1q(&mut sv, 1, &x_m), // |1>
            2 => sv8_apply_1q(&mut sv, 1, &f.h_std), // |+>
            _ => {
                sv8_apply_1q(&mut sv, 1, &f.h_std);
                sv8_apply_1q(&mut sv, 1, &s_std);
            } // |+i>
        }
        sv8_apply_1q(&mut sv, 2, &f.h_std);
        sv8_apply_1q(&mut sv, 2, &f.x);
        sv8_apply_1q(&mut sv, 4, &f.h_std);

        s2_step(4, &mut sv, &f.y, with_k);
        dig = fnv1a_update(dig, &sv.digest_fnv1a64().to_le_bytes());

        // Check all 4 outcomes (m0, m1) in {0, 1}^2:
        // Target on (site 2, site 3): (1/2) * (- Z^{m1} x X^{m0} H |psi>)_2 (x) |+>_3
        let mut psi_ref = Sv8::basis(2, 0);
        match inp {
            0 => {}
            1 => sv8_apply_1q(&mut psi_ref, 1, &x_m),
            2 => sv8_apply_1q(&mut psi_ref, 1, &f.h_std),
            _ => {
                sv8_apply_1q(&mut psi_ref, 1, &f.h_std);
                sv8_apply_1q(&mut psi_ref, 1, &s_std);
            }
        }
        sv8_apply_1q(&mut psi_ref, 1, &f.h_std);

        for m0 in 0..2usize {
            for m1 in 0..2usize {
                // Extract 4-amplitude slice on (site 2, site 3) for fixed (m0, m1)
                let mut got_23 = Sv8::zero(4);
                got_23.e = sv.e;
                for b2 in 0..2 {
                    for b3 in 0..2 {
                        let idx = m0 | (m1 << 1) | (b2 << 2) | (b3 << 3);
                        got_23.amps[b2 | (b3 << 1)] = sv.amps[idx];
                    }
                }
                got_23.reduce();
                // Check probability P(m0, m1) == 1/4 EXACT
                if got_23.norm2() != sc_div_pow2(&sc_one::<8>(), 2) {
                    all_ok = false;
                }
                // Build exact expected state (1/2) * (- Z^{m1} x X^{m0} H |psi>) (x) |+>
                let mut tgt = psi_ref.clone();
                if m0 == 1 {
                    sv8_apply_1q(&mut tgt, 1, &x_m);
                }
                sv8_apply_1q(&mut tgt, 1, &f.x);
                if m1 == 1 {
                    sv8_apply_1q(&mut tgt, 1, &z_m);
                }
                // Negate and scale by 1/2 (e += 1) and tensor with |+> = (1/sqrt 2)(|0>+|1>) = (omega^2 - omega^6)/2 (|0>+|1>)
                let inv_sqrt2 = Cyc::<8>::pow(2).sub(&Cyc::<8>::pow(6)); // 2 / sqrt 2
                let mut exp_23 = Sv8::zero(4);
                exp_23.e = tgt.e + 2; // 1/2 * (1/2 * sqrt 2)
                for b2 in 0..2 {
                    let a = cyc_neg(&tgt.amps[b2]).mul(&inv_sqrt2);
                    exp_23.amps[b2] = a;
                    exp_23.amps[b2 | 2] = a;
                }
                exp_23.reduce();
                if got_23 != exp_23 {
                    all_ok = false;
                }
            }
        }
    }
    (all_ok, dig)
}

/// S2 `L = 6` 1-step `u4 |+>_1`-mediated `CZ` check (`BARRINGTON3_STAKE.md` lines 124–126).
/// Returns `(all_ok, U_CZ^(0), U_CZ^(1), makhlin_0, makhlin_1, combined_digest_matching_wasm)`.
pub fn run_s2_cz_l6(
    f: &B3Frames,
    with_k: bool,
) -> (bool, Mx4<8>, Mx4<8>, (Sc<8>, Sc<8>), (Sc<8>, Sc<8>), u64) {
    let mut all_ok = true;
    let mut cols0: [Sv8; 4] = [Sv8::zero(4), Sv8::zero(4), Sv8::zero(4), Sv8::zero(4)];
    let mut cols1: [Sv8; 4] = [Sv8::zero(4), Sv8::zero(4), Sv8::zero(4), Sv8::zero(4)];
    let sqrt2 = Cyc::<8>::pow(2).sub(&Cyc::<8>::pow(6)); // sqrt 2
    let x_m = Mx::new(0, [Cyc::<8>::ZERO, Cyc::<8>::one(), Cyc::<8>::one(), Cyc::<8>::ZERO]);

    for a in 0..2usize {
        for b in 0..2usize {
            let col = (a << 1) | b;
            // Prepare |a>_0 (x) (u4 |+>)_1 (x) |b>_2 (x) |000>_{345}
            let mut sv = Sv8::basis(64, 0);
            if a == 1 {
                sv8_apply_1q(&mut sv, 1, &x_m);
            }
            sv8_apply_1q(&mut sv, 2, &f.h_std);
            sv8_apply_1q(&mut sv, 2, &f.u4);
            if b == 1 {
                sv8_apply_1q(&mut sv, 4, &x_m);
            }
            s2_step(6, &mut sv, &f.y, with_k);

            // Project onto m1 in {0, 1}; verify sites (3, 4, 5) are in |+++>_{345} with 0 orthogonal weight
            for m1 in 0..2usize {
                let mut p_m1 = sc_zero::<8>();
                // Extract amplitude on |b0, m1, b2, 0, 0, 0> (since |+++>_{345} has uniform 1/(2 sqrt 2) on all 8 basis states)
                // Verify all 8 states (b3, b4, b5) have identical amplitude for every (b0, b2)!
                let mut vec02 = Sv8::zero(4);
                vec02.e = sv.e;
                for b0 in 0..2 {
                    for b2 in 0..2 {
                        let base_idx = b0 | (m1 << 1) | (b2 << 2);
                        let ref_amp = sv.amps[base_idx]; // (b3,b4,b5) = (0,0,0)
                        for b345 in 0..8usize {
                            let idx = base_idx | (b345 << 3);
                            let amp = sv.amps[idx];
                            if amp != ref_amp {
                                all_ok = false; // orthogonal component to |+++>_{345} nonzero!
                            }
                            if amp != Cyc::<8>::ZERO {
                                p_m1 = sc_add(&p_m1, &Sc::new(2 * sv.e, amp.mul(&amp.conj())));
                            }
                        }
                        // Rescale by (2 sqrt 2) to project onto |+++>_{345}, AND by sqrt 2 for P(m1)=1/2 -> total factor 4!
                        // Wait: 2 sqrt 2 * sqrt 2 = 4 = 2^2, so just multiply by 4 (reduce e by 2, or multiply coeff by 4)!
                        let mut c_scaled = ref_amp;
                        for j in 0..8 {
                            c_scaled.c[j] *= 4;
                        }
                        vec02.amps[(b0 << 1) | b2] = c_scaled;
                    }
                }
                vec02.reduce();
                if p_m1 != sc_div_pow2(&sc_one::<8>(), 1) {
                    all_ok = false;
                }
                if m1 == 0 {
                    cols0[col] = vec02;
                } else {
                    cols1[col] = vec02;
                }
            }
        }
    }

    let build_mx4 = |cols: &[Sv8; 4]| -> Mx4<8> {
        let max_e = cols.iter().map(|c| c.e).max().unwrap_or(0);
        let mut m = [Cyc::<8>::ZERO; 16];
        for col in 0..4 {
            let sh = max_e - cols[col].e;
            for row in 0..4 {
                let mut v = cols[col].amps[row];
                if sh > 0 {
                    let fac = 1i64 << sh;
                    for j in 0..8 {
                        v.c[j] *= fac;
                    }
                }
                m[4 * row + col] = v;
            }
        }
        Mx4::new(max_e, m)
    };
    let u0 = build_mx4(&cols0);
    let u1 = build_mx4(&cols1);
    let (g1_0, g2_0, _) = u0.makhlin(false);
    let (g1_1, g2_1, _) = u1.makhlin(false);

    // Check exact target U_CZ^(m1) = e^{+i pi/4} (H_0 (x) H_2) K((-1)^{m1+1} pi/4)
    let hh = Mx4::kron(&f.h_std, &f.h_std);
    let k_pos = Mx4::<8>::k_pi4();
    let k_neg = k_pos.dagger();
    let scale_ep = |mat: &Mx4<8>| -> Mx4<8> {
        let ep = Cyc::<8>::pow(2); // e^{+i pi/4} = omega^2
        let mut m = mat.m;
        for entry in m.iter_mut() {
            *entry = entry.mul(&ep);
        }
        Mx4::new(mat.e, m)
    };
    let pred0 = scale_ep(&hh.mul(&k_neg));
    let pred1 = scale_ep(&hh.mul(&k_pos));
    let _ = sqrt2;
    if u0 != pred0 || u1 != pred1 {
        all_ok = false;
    }
    if g1_0 != sc_zero::<8>() || g2_0 != sc_one::<8>() || g1_1 != sc_zero::<8>() || g2_1 != sc_one::<8>() {
        all_ok = false;
    }

    let mut dig = FNV_OFFSET;
    dig = fnv1a_update(dig, &u0.digest_fnv1a64().to_le_bytes());
    dig = fnv1a_update(dig, &u1.digest_fnv1a64().to_le_bytes());
    (all_ok, u0, u1, (g1_0, g2_0), (g1_1, g2_1), dig)
}

// ============================================================================
// Line S3: Unrestricted 3-particle spatial NAND walk (L = 18, 36^3 = 46,656)
// ============================================================================

pub const S3_L: usize = 18;
pub const S3_STRIDE: usize = 36; // 2 * 18
pub const S3_DIM: usize = S3_STRIDE * S3_STRIDE * S3_STRIDE; // 46,656

pub fn s3_idx(x0: usize, r0: usize, x1: usize, r1: usize, x2: usize, r2: usize) -> usize {
    ((2 * x0 + r0) * S3_STRIDE + (2 * x1 + r1)) * S3_STRIDE + (2 * x2 + r2)
}

/// Static 16-layer rail coupler table (`0=I, 1=h_w, 2=x, 3=xi, 4=a`), `x = 0..17` (`I` at 16, 17).
/// Exact match to `BARRINGTON3_STAKE.md` lines 93–110 (Nielsen & Chuang 2000 Fig. 4.9 + `a_B` at x=13).
pub const S3_RAIL_TABLE: [[u8; 18]; 3] = [
    // A_0 (p = 0)
    [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 2, 0, 0, 0, 0, 0],
    // A_1 (p = 1)
    [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 2, 1, 1, 3, 1, 1, 0, 0],
    // B   (p = 2)
    [0, 1, 3, 1, 1, 2, 1, 1, 3, 1, 1, 2, 1, 4, 0, 0, 0, 0],
];

/// Static crossing-bridge contact pair at site `x_c` (`0=none, 1=(A1,B), 2=(A0,B), 3=(A0,A1)`).
pub const S3_BRIDGE_TABLE: [u8; 18] = [
    1, 0, 0, 2, 0, 0, 1, 0, 0, 2, 0, 3, 0, 0, 3, 0, 0, 0,
];

/// One fixed time-independent 3-particle spatial step `U_stat = S_shift * V_contact * V_rail`
/// on the full `46,656`-state Hilbert space (`Cyc<8>`). Takes NO step index `t` and NO input bit `w`.
/// `with_contact = true` for S3 staked run; `with_contact = false` for Plant P3.
pub fn s3_step(sv: &mut Sv8, f: &B3Frames, with_contact: bool) {
    let gates = [&f.id, &f.h_w, &f.x, &f.xi, &f.a];

    // 1. V_rail: apply static 2x2 coupler C_{p, x} on track p = 0, 1, 2
    // Track 0 (A_0): stride 36*36 = 1296
    {
        let mut out = sv.amps.clone();
        let mut max_e_add = 0u32;
        for x0 in 0..S3_L {
            let g_id = S3_RAIL_TABLE[0][x0] as usize;
            if g_id != 0 {
                max_e_add = max_e_add.max(gates[g_id].e);
            }
        }
        // Only x0 = 12 has x (e = 0), so max_e_add == 0! Handle general e cleanly anyway.
        if max_e_add > 0 {
            let fac = 1i64 << max_e_add;
            for a in out.iter_mut() {
                for j in 0..8 {
                    a.c[j] *= fac;
                }
            }
        }
        for x0 in 0..S3_L {
            let g_id = S3_RAIL_TABLE[0][x0] as usize;
            if g_id == 0 {
                continue;
            }
            let u = gates[g_id];
            let sh = max_e_add - u.e;
            for k1 in 0..S3_STRIDE {
                for k2 in 0..S3_STRIDE {
                    let i0 = ((2 * x0) * S3_STRIDE + k1) * S3_STRIDE + k2;
                    let i1 = ((2 * x0 + 1) * S3_STRIDE + k1) * S3_STRIDE + k2;
                    let a0 = sv.amps[i0];
                    let a1 = sv.amps[i1];
                    if a0 != Cyc::<8>::ZERO || a1 != Cyc::<8>::ZERO {
                        let mut o0 = u.m[0].mul(&a0).add(&u.m[1].mul(&a1));
                        let mut o1 = u.m[2].mul(&a0).add(&u.m[3].mul(&a1));
                        if sh > 0 {
                            let fac = 1i64 << sh;
                            for j in 0..8 {
                                o0.c[j] *= fac;
                                o1.c[j] *= fac;
                            }
                        }
                        out[i0] = o0;
                        out[i1] = o1;
                    }
                }
            }
        }
        sv.amps = out;
        sv.e += max_e_add;
        sv.reduce();
    }

    // Track 1 (A_1): stride 36
    {
        let mut max_e_add = 0u32;
        for x1 in 0..S3_L {
            let g_id = S3_RAIL_TABLE[1][x1] as usize;
            if g_id != 0 {
                max_e_add = max_e_add.max(gates[g_id].e);
            }
        }
        let mut out = vec![Cyc::<8>::ZERO; S3_DIM];
        for k0 in 0..S3_STRIDE {
            for x1 in 0..S3_L {
                let g_id = S3_RAIL_TABLE[1][x1] as usize;
                let u = gates[g_id];
                let sh = max_e_add - u.e;
                for k2 in 0..S3_STRIDE {
                    let i0 = (k0 * S3_STRIDE + (2 * x1)) * S3_STRIDE + k2;
                    let i1 = (k0 * S3_STRIDE + (2 * x1 + 1)) * S3_STRIDE + k2;
                    let a0 = sv.amps[i0];
                    let a1 = sv.amps[i1];
                    if a0 == Cyc::<8>::ZERO && a1 == Cyc::<8>::ZERO {
                        continue;
                    }
                    if g_id == 0 {
                        let mut o0 = a0;
                        let mut o1 = a1;
                        if max_e_add > 0 {
                            let fac = 1i64 << max_e_add;
                            for j in 0..8 {
                                o0.c[j] *= fac;
                                o1.c[j] *= fac;
                            }
                        }
                        out[i0] = o0;
                        out[i1] = o1;
                    } else {
                        let mut o0 = u.m[0].mul(&a0).add(&u.m[1].mul(&a1));
                        let mut o1 = u.m[2].mul(&a0).add(&u.m[3].mul(&a1));
                        if sh > 0 {
                            let fac = 1i64 << sh;
                            for j in 0..8 {
                                o0.c[j] *= fac;
                                o1.c[j] *= fac;
                            }
                        }
                        out[i0] = o0;
                        out[i1] = o1;
                    }
                }
            }
        }
        sv.amps = out;
        sv.e += max_e_add;
        sv.reduce();
    }

    // Track 2 (B): stride 1
    {
        let mut max_e_add = 0u32;
        for x2 in 0..S3_L {
            let g_id = S3_RAIL_TABLE[2][x2] as usize;
            if g_id != 0 {
                max_e_add = max_e_add.max(gates[g_id].e);
            }
        }
        let mut out = vec![Cyc::<8>::ZERO; S3_DIM];
        for k0 in 0..S3_STRIDE {
            for k1 in 0..S3_STRIDE {
                let base = (k0 * S3_STRIDE + k1) * S3_STRIDE;
                for x2 in 0..S3_L {
                    let g_id = S3_RAIL_TABLE[2][x2] as usize;
                    let i0 = base + 2 * x2;
                    let i1 = base + 2 * x2 + 1;
                    let a0 = sv.amps[i0];
                    let a1 = sv.amps[i1];
                    if a0 == Cyc::<8>::ZERO && a1 == Cyc::<8>::ZERO {
                        continue;
                    }
                    if g_id == 0 {
                        let mut o0 = a0;
                        let mut o1 = a1;
                        if max_e_add > 0 {
                            let fac = 1i64 << max_e_add;
                            for j in 0..8 {
                                o0.c[j] *= fac;
                                o1.c[j] *= fac;
                            }
                        }
                        out[i0] = o0;
                        out[i1] = o1;
                    } else {
                        let u = gates[g_id];
                        let sh = max_e_add - u.e;
                        let mut o0 = u.m[0].mul(&a0).add(&u.m[1].mul(&a1));
                        let mut o1 = u.m[2].mul(&a0).add(&u.m[3].mul(&a1));
                        if sh > 0 {
                            let fac = 1i64 << sh;
                            for j in 0..8 {
                                o0.c[j] *= fac;
                                o1.c[j] *= fac;
                            }
                        }
                        out[i0] = o0;
                        out[i1] = o1;
                    }
                }
            }
        }
        sv.amps = out;
        sv.e += max_e_add;
        sv.reduce();
    }

    // 2. V_contact: static crossing-bridge contact K_occ(pi) (-1 on designated pair r=1 at x_c)
    if with_contact {
        for x0 in 0..S3_L {
            for r0 in 0..2 {
                for x1 in 0..S3_L {
                    for r1 in 0..2 {
                        for x2 in 0..S3_L {
                            for r2 in 0..2 {
                                let idx = s3_idx(x0, r0, x1, r1, x2, r2);
                                if sv.amps[idx] == Cyc::<8>::ZERO {
                                    continue;
                                }
                                let mut flip = false;
                                if x1 == x2 && r1 == 1 && r2 == 1 && S3_BRIDGE_TABLE[x1] == 1 {
                                    flip = !flip;
                                }
                                if x0 == x2 && r0 == 1 && r2 == 1 && S3_BRIDGE_TABLE[x0] == 2 {
                                    flip = !flip;
                                }
                                if x0 == x1 && r0 == 1 && r1 == 1 && S3_BRIDGE_TABLE[x0] == 3 {
                                    flip = !flip;
                                }
                                if flip {
                                    sv.amps[idx] = cyc_neg(&sv.amps[idx]);
                                }
                            }
                        }
                    }
                }
            }
        }
    }

    // 3. S_shift: uniform forward shift x_p -> (x_p + 1) mod 18 on all 3 tracks
    let mut shifted = vec![Cyc::<8>::ZERO; S3_DIM];
    for x0 in 0..S3_L {
        let nx0 = if x0 + 1 == S3_L { 0 } else { x0 + 1 };
        for r0 in 0..2 {
            for x1 in 0..S3_L {
                let nx1 = if x1 + 1 == S3_L { 0 } else { x1 + 1 };
                for r1 in 0..2 {
                    for x2 in 0..S3_L {
                        let nx2 = if x2 + 1 == S3_L { 0 } else { x2 + 1 };
                        for r2 in 0..2 {
                            let v = sv.amps[s3_idx(x0, r0, x1, r1, x2, r2)];
                            if v != Cyc::<8>::ZERO {
                                shifted[s3_idx(nx0, r0, nx1, r1, nx2, r2)] = v;
                            }
                        }
                    }
                }
            }
        }
    }
    sv.amps = shifted;
    sv.reduce();
}

/// Apply `H^(x 2)` to `(A_0, A_1)` rails at site `x = 16` (`BARRINGTON3_STAKE.md` G5).
pub fn s3_apply_h_at_x16(sv: &mut Sv8, h_std: &Mx<8>) {
    // Apply H on A_0 at x0 = 16 (and scale other entries by 2^{h_std.e} = 2 if nonzero)
    for track in 0..2usize {
        let mut out = vec![Cyc::<8>::ZERO; S3_DIM];
        for x0 in 0..S3_L {
            for r0 in 0..2 {
                for x1 in 0..S3_L {
                    for r1 in 0..2 {
                        for x2 in 0..S3_L {
                            for r2 in 0..2 {
                                let idx = s3_idx(x0, r0, x1, r1, x2, r2);
                                let v = sv.amps[idx];
                                if v == Cyc::<8>::ZERO {
                                    continue;
                                }
                                let active = if track == 0 { x0 == 16 } else { x1 == 16 };
                                if !active {
                                    let mut scaled = v;
                                    for j in 0..8 {
                                        scaled.c[j] *= 2;
                                    }
                                    out[idx] = out[idx].add(&scaled);
                                }
                            }
                        }
                    }
                }
            }
        }
        if track == 0 {
            for k1 in 0..S3_STRIDE {
                for k2 in 0..S3_STRIDE {
                    let i0 = ((2 * 16) * S3_STRIDE + k1) * S3_STRIDE + k2;
                    let i1 = ((2 * 16 + 1) * S3_STRIDE + k1) * S3_STRIDE + k2;
                    let a0 = sv.amps[i0];
                    let a1 = sv.amps[i1];
                    if a0 != Cyc::<8>::ZERO || a1 != Cyc::<8>::ZERO {
                        out[i0] = h_std.m[0].mul(&a0).add(&h_std.m[1].mul(&a1));
                        out[i1] = h_std.m[2].mul(&a0).add(&h_std.m[3].mul(&a1));
                    }
                }
            }
        } else {
            for k0 in 0..S3_STRIDE {
                for k2 in 0..S3_STRIDE {
                    let i0 = (k0 * S3_STRIDE + (2 * 16)) * S3_STRIDE + k2;
                    let i1 = (k0 * S3_STRIDE + (2 * 16 + 1)) * S3_STRIDE + k2;
                    let a0 = sv.amps[i0];
                    let a1 = sv.amps[i1];
                    if a0 != Cyc::<8>::ZERO || a1 != Cyc::<8>::ZERO {
                        out[i0] = h_std.m[0].mul(&a0).add(&h_std.m[1].mul(&a1));
                        out[i1] = h_std.m[2].mul(&a0).add(&h_std.m[3].mul(&a1));
                    }
                }
            }
        }
        sv.amps = out;
        sv.e += h_std.e;
        sv.reduce();
    }
}

/// Exact `|psi_target>` at `x = 16` (`BARRINGTON3_STAKE.md` line 131):
/// `(-omega^3 / 4) [ (3|00> + |01> + |10> - |11>)|1>_B + (|00> - |01> - |10> + |11>)|0>_B ]`.
pub fn s3_target_post_h() -> Sv8 {
    let mut sv = Sv8::zero(S3_DIM);
    sv.e = 2; // 1/4
    let neg_w3 = cyc_neg(&Cyc::<8>::pow(3));
    let scale = |k: i64| -> Cyc<8> {
        let mut c = neg_w3;
        for j in 0..8 {
            c.c[j] *= k;
        }
        c
    };
    // |1>_B terms
    sv.amps[s3_idx(16, 0, 16, 0, 16, 1)] = scale(3);
    sv.amps[s3_idx(16, 0, 16, 1, 16, 1)] = scale(1);
    sv.amps[s3_idx(16, 1, 16, 0, 16, 1)] = scale(1);
    sv.amps[s3_idx(16, 1, 16, 1, 16, 1)] = scale(-1);
    // |0>_B terms
    sv.amps[s3_idx(16, 0, 16, 0, 16, 0)] = scale(1);
    sv.amps[s3_idx(16, 0, 16, 1, 16, 0)] = scale(-1);
    sv.amps[s3_idx(16, 1, 16, 0, 16, 0)] = scale(-1);
    sv.amps[s3_idx(16, 1, 16, 1, 16, 0)] = scale(1);
    sv.reduce();
    sv
}

/// Computes all `21` Tier B3 G0 FNV-1a 64 digest pins (exact match to `engine/kernel/b3/86_barrington3.wat`).
pub fn compute_b3_g0_pins(f: &B3Frames) -> HashMap<String, String> {
    let mut pins = HashMap::new();
    let hex = |v: u64| format!("{v:016x}");

    // 1. S1 Arm E (4 inputs)
    let (_, _, s1_finals) = run_s1_exact([2, 3], [8, 9]);
    for (idx, tag) in ["s1_e_00", "s1_e_01", "s1_e_10", "s1_e_11"].iter().enumerate() {
        pins.insert((*tag).to_string(), hex(s1_finals[idx].digest_fnv1a64()));
    }

    // 2. S1 Arm S (combined U_rail bit patterns over G_S1 = {0.05, 0.2, 0.5})
    let mut h_s1s = FNV_OFFSET;
    for &g in &[0.05f64, 0.2, 0.5] {
        let (u, _, _) = run_s1_arm_s(g, [2, 3], [8, 9]);
        h_s1s = mx4f_raw_fnv1a64(h_s1s, &u);
    }
    pins.insert("s1_arm_s".to_string(), hex(h_s1s));

    // 3. S1 flat-band cage (t = 1, 2, 4)
    let mut cage = Sv8::basis(32, 2 * 8);
    s1_cage_step(&mut cage, &f.a_pi2);
    pins.insert("s1_cage_t1".to_string(), hex(cage.digest_fnv1a64()));
    s1_cage_step(&mut cage, &f.a_pi2);
    pins.insert("s1_cage_t2".to_string(), hex(cage.digest_fnv1a64()));
    s1_cage_step(&mut cage, &f.a_pi2);
    s1_cage_step(&mut cage, &f.a_pi2);
    pins.insert("s1_cage_t4".to_string(), hex(cage.digest_fnv1a64()));

    // 4. S2 T_walk L = 4, 6 (combined column digests)
    let cols_l4 = s2_operator_cols(4, &f.y, true);
    let mut h_l4 = FNV_OFFSET;
    for c in &cols_l4 {
        h_l4 = fnv1a_update(h_l4, &c.digest_fnv1a64().to_le_bytes());
    }
    pins.insert("s2_twalk_l4".to_string(), hex(h_l4));

    let cols_l6 = s2_operator_cols(6, &f.y, true);
    let mut h_l6 = FNV_OFFSET;
    for c in &cols_l6 {
        h_l6 = fnv1a_update(h_l6, &c.digest_fnv1a64().to_le_bytes());
    }
    pins.insert("s2_twalk_l6".to_string(), hex(h_l6));

    // 5. S2 cluster state T_walk^2 |0>^(x 6)
    let mut cl6 = Sv8::basis(64, 0);
    s2_step(6, &mut cl6, &f.y, true);
    s2_step(6, &mut cl6, &f.y, true);
    pins.insert("s2_cluster_l6".to_string(), hex(cl6.digest_fnv1a64()));

    // 6. S2 T * H (L = 4) and CZ (L = 6)
    let (_, dig_th) = run_s2_th_l4(f, true);
    pins.insert("s2_th_l4".to_string(), hex(dig_th));
    let (_, _, _, _, _, dig_cz) = run_s2_cz_l6(f, true);
    pins.insert("s2_cz_l6".to_string(), hex(dig_cz));

    // 7. S2 T_walk_nc^2 |0000> and exact S_4
    let mut nc = Sv8::basis(16, 0);
    s2_step(4, &mut nc, &f.yx, true);
    s2_step(4, &mut nc, &f.yx, true);
    let s4_nc = s2_exact_s4_l4(&nc);
    pins.insert("s2_twalk_nc_st".to_string(), hex(nc.digest_fnv1a64()));
    pins.insert("s2_twalk_nc_s4".to_string(), hex(sc8_digest_fnv1a64(&s4_nc)));

    // 8. S3 full 46,656-state U_stat^16 (4 basis inputs + superposition + post-H^(x 2))
    for (w, tag) in ["s3_00", "s3_01", "s3_10", "s3_11"].iter().enumerate() {
        let w0 = (w >> 1) & 1;
        let w1 = w & 1;
        let mut sv = Sv8::basis(S3_DIM, s3_idx(0, w0, 0, w1, 0, 0));
        for _ in 0..16 {
            s3_step(&mut sv, f, true);
        }
        pins.insert((*tag).to_string(), hex(sv.digest_fnv1a64()));
    }
    let mut sv_plus = Sv8::zero(S3_DIM);
    sv_plus.e = 1; // 1/2
    for w0 in 0..2 {
        for w1 in 0..2 {
            sv_plus.amps[s3_idx(0, w0, 0, w1, 0, 0)] = Cyc::<8>::one();
        }
    }
    for _ in 0..16 {
        s3_step(&mut sv_plus, f, true);
    }
    pins.insert("s3_plus".to_string(), hex(sv_plus.digest_fnv1a64()));
    s3_apply_h_at_x16(&mut sv_plus, &f.h_std);
    pins.insert("s3_post_h".to_string(), hex(sv_plus.digest_fnv1a64()));

    pins
}

/// Helper: computes Arm S `(G_1, G_2, C_max)` for `U_rail` (`mx4f_makhlin_cmax` uses eigenvalue-arc `C_max`).
pub fn s1_arm_s_invariants(u: &Mx4F) -> (f64, f64, f64) {
    let (g1, g2, _, cmax) = mx4f_makhlin_cmax(u);
    (g1.0, g2.0, cmax)
}
