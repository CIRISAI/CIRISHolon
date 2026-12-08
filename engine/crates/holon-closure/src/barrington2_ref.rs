//! BARRINGTON-2 bit-for-bit referee (`holon_closure::barrington2_ref`).
//! Stake: `conformance/omega/BARRINGTON2_STAKE.md` (FROZEN `ac950742`).
//!
//! Implements:
//! - Exact cyclotomic ring arithmetic over `Z[zeta][1/2]` (`Mx4<N>`, `Sc<N>`, `SO(15)` adjoint,
//!   exact Bell-basis Makhlin invariants `(G_1, G_2)`, exact `Cyc<8>` static-tape state vector).
//! - Deterministic IEEE-754 `f64` trig (`b2_cos`, `b2_sin`, Horner degree 16/17 on `[0, pi/4]`)
//!   and `Mx4F` / `StateVecF` bit-identical to Tier B2 WebAssembly (`engine/kernel/b2/85_barrington2.wat`).

use crate::frames_exact::{commutator, frame, Cyc, Instr, Mx, Parts, Sc};
use std::collections::{HashMap, HashSet, VecDeque};

pub const FNV_OFFSET: u64 = 0xcbf2_9ce4_8422_2325;
pub const FNV_PRIME: u64 = 0x0000_0100_0000_01b3;

pub fn fnv1a_update(mut h: u64, bytes: &[u8]) -> u64 {
    for &b in bytes {
        h ^= b as u64;
        h = h.wrapping_mul(FNV_PRIME);
    }
    h
}

pub fn fnv1a_bytes(bytes: &[u8]) -> u64 {
    fnv1a_update(FNV_OFFSET, bytes)
}

/// Checked i64 ops matching `frames_exact` and Tier B2 WASM (`G3`).
pub fn checked_add(a: i64, b: i64) -> i64 {
    a.checked_add(b).expect("G3: checked add overflowed")
}
pub fn checked_sub(a: i64, b: i64) -> i64 {
    a.checked_sub(b).expect("G3: checked sub overflowed")
}
pub fn checked_mul(a: i64, b: i64) -> i64 {
    a.checked_mul(b).expect("G3: checked mul overflowed")
}

/// Deterministic `cos(x)` on `[0, pi/4]`, Horner degree 16 (bit-identical to `b2_cos` in WAT).
pub fn b2_cos(x: f64) -> f64 {
    let x2 = x * x;
    let mut r = 1.0 / 20_922_789_888_000.0; // 1/16!
    r = -1.0 / 87_178_291_200.0 + x2 * r; // -1/14!
    r = 1.0 / 479_001_600.0 + x2 * r; // 1/12!
    r = -1.0 / 3_628_800.0 + x2 * r; // -1/10!
    r = 1.0 / 40_320.0 + x2 * r; // 1/8!
    r = -1.0 / 720.0 + x2 * r; // -1/6!
    r = 1.0 / 24.0 + x2 * r; // 1/4!
    r = -0.5 + x2 * r; // -1/2!
    1.0 + x2 * r
}

/// Deterministic `sin(x)` on `[0, pi/4]`, Horner degree 17 (bit-identical to `b2_sin` in WAT).
pub fn b2_sin(x: f64) -> f64 {
    let x2 = x * x;
    let mut r = 1.0 / 355_687_428_096_000.0; // 1/17!
    r = -1.0 / 1_307_674_368_000.0 + x2 * r; // -1/15!
    r = 1.0 / 6_227_020_800.0 + x2 * r; // 1/13!
    r = -1.0 / 39_916_800.0 + x2 * r; // -1/11!
    r = 1.0 / 362_880.0 + x2 * r; // 1/9!
    r = -1.0 / 5_040.0 + x2 * r; // -1/7!
    r = 1.0 / 120.0 + x2 * r; // 1/5!
    r = -1.0 / 6.0 + x2 * r; // -1/3!
    x * (1.0 + x2 * r)
}

// ============================================================================
// Exact scalar and 4x4 cyclotomic arithmetic over Z[zeta][1/2]
// ============================================================================

pub fn cyc_scale<const N: usize>(a: &Cyc<N>, k: i64) -> Cyc<N> {
    let mut c = [0i64; N];
    for j in 0..N {
        c[j] = checked_mul(a.c[j], k);
    }
    Cyc { c }
}

pub fn cyc_neg<const N: usize>(a: &Cyc<N>) -> Cyc<N> {
    Cyc::<N>::ZERO.sub(a)
}

pub fn cyc_shl<const N: usize>(a: &Cyc<N>, shift: u32) -> Cyc<N> {
    let f = 1i64.checked_shl(shift).expect("G3: shift overflowed");
    cyc_scale(a, f)
}

pub fn sc_zero<const N: usize>() -> Sc<N> {
    Sc { e: 0, v: Cyc::ZERO }
}

pub fn sc_one<const N: usize>() -> Sc<N> {
    Sc { e: 0, v: Cyc::one() }
}

pub fn sc_int<const N: usize>(k: i64) -> Sc<N> {
    let mut c = [0i64; N];
    c[0] = k;
    Sc { e: 0, v: Cyc { c } }
}

pub fn sc_add<const N: usize>(a: &Sc<N>, b: &Sc<N>) -> Sc<N> {
    if a.e >= b.e {
        let bv = cyc_shl(&b.v, a.e - b.e);
        Sc::new(a.e, a.v.add(&bv))
    } else {
        let av = cyc_shl(&a.v, b.e - a.e);
        Sc::new(b.e, av.add(&b.v))
    }
}

pub fn sc_sub<const N: usize>(a: &Sc<N>, b: &Sc<N>) -> Sc<N> {
    if a.e >= b.e {
        let bv = cyc_shl(&b.v, a.e - b.e);
        Sc::new(a.e, a.v.sub(&bv))
    } else {
        let av = cyc_shl(&a.v, b.e - a.e);
        Sc::new(b.e, av.sub(&b.v))
    }
}

pub fn sc_mul<const N: usize>(a: &Sc<N>, b: &Sc<N>) -> Sc<N> {
    Sc::new(a.e + b.e, a.v.mul(&b.v))
}

pub fn sc_neg<const N: usize>(a: &Sc<N>) -> Sc<N> {
    Sc::new(a.e, cyc_neg(&a.v))
}

pub fn sc_div_pow2<const N: usize>(a: &Sc<N>, k: u32) -> Sc<N> {
    Sc::new(a.e + k, a.v)
}

pub fn mx2_det<const N: usize>(m: &Mx<N>) -> Sc<N> {
    let ad = m.m[0].mul(&m.m[3]);
    let bc = m.m[1].mul(&m.m[2]);
    Sc::new(2 * m.e, ad.sub(&bc))
}

pub fn mx2_trace<const N: usize>(m: &Mx<N>) -> Sc<N> {
    Sc::new(m.e, m.m[0].add(&m.m[3]))
}

/// Exact 4x4 matrix over `Z[zeta][1/2]`, row-major, canonicalized to lowest power-of-two `2^e`.
#[derive(Clone, Copy, PartialEq, Eq, Hash, Debug)]
pub struct Mx4<const N: usize> {
    pub e: u32,
    pub m: [Cyc<N>; 16],
}

impl<const N: usize> Mx4<N> {
    pub fn new(e: u32, m: [Cyc<N>; 16]) -> Self {
        let mut r = Mx4 { e, m };
        r.reduce();
        r
    }

    pub fn reduce(&mut self) {
        while self.e > 0 && self.m.iter().all(|x| x.c.iter().all(|v| v & 1 == 0)) {
            for x in self.m.iter_mut() {
                for v in x.c.iter_mut() {
                    *v /= 2;
                }
            }
            self.e -= 1;
        }
    }

    pub fn id() -> Self {
        let mut m = [Cyc::ZERO; 16];
        for i in 0..4 {
            m[5 * i] = Cyc::one();
        }
        Mx4 { e: 0, m }
    }

    pub fn swap_gate() -> Self {
        let mut m = [Cyc::ZERO; 16];
        m[0] = Cyc::one();
        m[6] = Cyc::one();
        m[9] = Cyc::one();
        m[15] = Cyc::one();
        Mx4 { e: 0, m }
    }

    pub fn kron(a: &Mx<N>, b: &Mx<N>) -> Self {
        let mut m = [Cyc::ZERO; 16];
        for r1 in 0..2 {
            for c1 in 0..2 {
                for r2 in 0..2 {
                    for c2 in 0..2 {
                        let r = 2 * r1 + r2;
                        let c = 2 * c1 + c2;
                        m[4 * r + c] = a.m[2 * r1 + c1].mul(&b.m[2 * r2 + c2]);
                    }
                }
            }
        }
        Mx4::new(a.e + b.e, m)
    }

    pub fn mul(&self, o: &Self) -> Self {
        let mut m = [Cyc::ZERO; 16];
        for r in 0..4 {
            for c in 0..4 {
                let mut acc = Cyc::ZERO;
                for k in 0..4 {
                    acc = acc.add(&self.m[4 * r + k].mul(&o.m[4 * k + c]));
                }
                m[4 * r + c] = acc;
            }
        }
        Mx4::new(self.e + o.e, m)
    }

    pub fn dagger(&self) -> Self {
        let mut m = [Cyc::ZERO; 16];
        for r in 0..4 {
            for c in 0..4 {
                m[4 * r + c] = self.m[4 * c + r].conj();
            }
        }
        Mx4 { e: self.e, m }
    }

    pub fn transpose(&self) -> Self {
        let mut m = [Cyc::ZERO; 16];
        for r in 0..4 {
            for c in 0..4 {
                m[4 * r + c] = self.m[4 * c + r];
            }
        }
        Mx4 { e: self.e, m }
    }

    pub fn is_unitary(&self) -> bool {
        self.mul(&self.dagger()) == Self::id()
    }

    /// Exact 4x4 determinant via Laplace expansion on rows (0,1) x (2,3).
    pub fn det(&self) -> Sc<N> {
        let m = &self.m;
        let d2 = |r0: usize, r1: usize, c0: usize, c1: usize| -> Cyc<N> {
            m[4 * r0 + c0].mul(&m[4 * r1 + c1]).sub(&m[4 * r0 + c1].mul(&m[4 * r1 + c0]))
        };
        let t0 = d2(0, 1, 0, 1).mul(&d2(2, 3, 2, 3));
        let t1 = d2(0, 1, 0, 2).mul(&d2(2, 3, 1, 3));
        let t2 = d2(0, 1, 0, 3).mul(&d2(2, 3, 1, 2));
        let t3 = d2(0, 1, 1, 2).mul(&d2(2, 3, 0, 3));
        let t4 = d2(0, 1, 1, 3).mul(&d2(2, 3, 0, 2));
        let t5 = d2(0, 1, 2, 3).mul(&d2(2, 3, 0, 1));
        let s = t0.sub(&t1).add(&t2).add(&t3).sub(&t4).add(&t5);
        Sc::new(4 * self.e, s)
    }

    pub fn trace(&self) -> Sc<N> {
        let s = self.m[0].add(&self.m[5]).add(&self.m[10]).add(&self.m[15]);
        Sc::new(self.e, s)
    }

    /// Bell basis `Q = (1/sqrt 2) [[1,0,0,i],[0,i,1,0],[0,i,-1,0],[1,0,0,-i]]`.
    pub fn bell_q() -> Self {
        assert!(N % 4 == 0);
        let s = (N / 4) as i64;
        let one_s = Cyc::<N>::pow(s).sub(&Cyc::pow(3 * s)); // sqrt 2 = 2 / sqrt 2
        let i_s = Cyc::<N>::pow(s).add(&Cyc::pow(3 * s)); // i sqrt 2 = 2 i / sqrt 2
        let neg_one_s = cyc_neg(&one_s);
        let neg_i_s = cyc_neg(&i_s);
        let mut m = [Cyc::ZERO; 16];
        m[0] = one_s;
        m[3] = i_s;
        m[5] = i_s;
        m[6] = one_s;
        m[9] = i_s;
        m[10] = neg_one_s;
        m[12] = one_s;
        m[15] = neg_i_s;
        Mx4::new(1, m)
    }

    /// Exact Makhlin invariants `(G_1, G_2, det)` in `Z[zeta][1/2]`.
    /// Assumes `det(W) in {+1, -1}` (checked; panics otherwise).
    /// When `drop_det` is true (Plant P-G6), omits dividing by `det(W)`.
    pub fn makhlin(&self, drop_det: bool) -> (Sc<N>, Sc<N>, Sc<N>) {
        let det = self.det();
        let q = Self::bell_q();
        let ub = q.dagger().mul(self).mul(&q);
        let mm = ub.transpose().mul(&ub);
        let tr = mm.trace();
        let tr2 = sc_mul(&tr, &tr);
        let tr_m2 = mm.mul(&mm).trace();
        let g1_raw = sc_div_pow2(&tr2, 4);
        let g2_raw = sc_div_pow2(&sc_sub(&tr2, &tr_m2), 2);
        if drop_det {
            return (g1_raw, g2_raw, det);
        }
        if det == sc_one::<N>() {
            (g1_raw, g2_raw, det)
        } else if det == sc_int::<N>(-1) {
            (sc_neg(&g1_raw), sc_neg(&g2_raw), det)
        } else {
            panic!("exact makhlin requires det(W) = +-1, got {:?}", det);
        }
    }

    /// `K(pi/4) = diag(e^{-i pi/4}, e^{+i pi/4}, e^{+i pi/4}, e^{-i pi/4})`.
    pub fn k_pi4() -> Self {
        assert!(N % 4 == 0);
        let s = (N / 4) as i64;
        let ep = Cyc::<N>::pow(s);
        let em = Cyc::<N>::pow(-s);
        let mut m = [Cyc::ZERO; 16];
        m[0] = em;
        m[5] = ep;
        m[10] = ep;
        m[15] = em;
        Mx4 { e: 0, m }
    }

    /// Controlled-`f` target `C(f) = |0><0| x I + |1><1| x f`.
    pub fn controlled_target(f: &Mx<N>) -> Self {
        let mut m = [Cyc::ZERO; 16];
        let one = cyc_shl(&Cyc::<N>::one(), f.e);
        m[0] = one;
        m[5] = one;
        m[10] = f.m[0];
        m[11] = f.m[1];
        m[14] = f.m[2];
        m[15] = f.m[3];
        Mx4::new(f.e, m)
    }

    pub fn narrow<const M: usize>(&self) -> Option<Mx4<M>> {
        let s = N / M;
        let mut m = [Cyc::<M>::ZERO; 16];
        for i in 0..16 {
            for j in 0..N {
                if j % s == 0 {
                    m[i].c[j / s] = self.m[i].c[j];
                } else if self.m[i].c[j] != 0 {
                    return None;
                }
            }
        }
        Some(Mx4 { e: self.e, m })
    }

    pub fn to_f64(&self) -> Mx4F {
        let s = 0.5f64.powi(self.e as i32);
        let mut o = [[(0.0, 0.0); 4]; 4];
        for r in 0..4 {
            for c in 0..4 {
                let (re, im) = self.m[4 * r + c].to_f64();
                o[r][c] = (re * s, im * s);
            }
        }
        o
    }

    /// Raw bytes for FNV-1a digest matching Tier B2 WASM (`e: i32`, `pad: 0i32`, then 16 * N i64 LE).
    pub fn digest_fnv1a64(&self) -> u64 {
        let mut h = FNV_OFFSET;
        h = fnv1a_update(h, &(self.e as i32).to_le_bytes());
        h = fnv1a_update(h, &0i32.to_le_bytes());
        for idx in 0..16 {
            for j in 0..N {
                h = fnv1a_update(h, &self.m[idx].c[j].to_le_bytes());
            }
        }
        h
    }
}

pub fn sc_digest_fnv1a64<const N: usize>(s: &Sc<N>) -> u64 {
    let mut h = FNV_OFFSET;
    h = fnv1a_update(h, &(s.e as i32).to_le_bytes());
    h = fnv1a_update(h, &0i32.to_le_bytes());
    for j in 0..N {
        h = fnv1a_update(h, &s.v.c[j].to_le_bytes());
    }
    h
}

/// The 15 non-identity two-qubit Pauli matrices `P_1..P_15` in `Mx4<N>` (`P_idx = s_a (x) s_b`,
/// `idx = 4*a + b`, `idx in 1..=15`, `s_0 = I, s_1 = X, s_2 = Y, s_3 = Z`).
pub fn pauli1<const N: usize>(p: usize) -> Mx<N> {
    assert!(N % 2 == 0);
    let q = (N / 2) as i64; // zeta^q = i
    let one = Cyc::<N>::one();
    let neg = cyc_neg(&one);
    let im = Cyc::<N>::pow(q);
    let nim = cyc_neg(&im);
    match p {
        0 => Mx { e: 0, m: [one, Cyc::ZERO, Cyc::ZERO, one] },
        1 => Mx { e: 0, m: [Cyc::ZERO, one, one, Cyc::ZERO] },
        2 => Mx { e: 0, m: [Cyc::ZERO, nim, im, Cyc::ZERO] },
        3 => Mx { e: 0, m: [one, Cyc::ZERO, Cyc::ZERO, neg] },
        _ => panic!("bad pauli index"),
    }
}

pub fn paulis15<const N: usize>() -> [Mx4<N>; 15] {
    let mut out = [Mx4::<N>::id(); 15];
    for idx in 1..=15 {
        let a = idx / 4;
        let b = idx % 4;
        out[idx - 1] = Mx4::kron(&pauli1::<N>(a), &pauli1::<N>(b));
    }
    out
}

/// Exact `SO(15)` adjoint representation `R_{jk}(U) = (1/4) tr(P_j U P_k U^dagger)` in `Z[zeta][1/2]`.
/// Returned as a 15x15 array of canonical `Sc<N>`.
pub fn so15_adjoint<const N: usize>(u: &Mx4<N>) -> [[Sc<N>; 15]; 15] {
    let ps = paulis15::<N>();
    let ud = u.dagger();
    let mut out = [[sc_zero::<N>(); 15]; 15];
    for k in 0..15 {
        let upud = u.mul(&ps[k]).mul(&ud);
        for j in 0..15 {
            let tr = ps[j].mul(&upud).trace();
            out[j][k] = sc_div_pow2(&tr, 2);
        }
    }
    out
}

/// Checks whether `U` normalizes the 15-element two-qubit Pauli group (i.e. `R(U)` is a signed
/// permutation matrix with entries in `{-1, 0, +1}`).
pub fn is_clifford_so15<const N: usize>(r: &[[Sc<N>; 15]; 15]) -> bool {
    let z = sc_zero::<N>();
    let p1 = sc_one::<N>();
    let m1 = sc_int::<N>(-1);
    for j in 0..15 {
        let mut nz = 0;
        for k in 0..15 {
            let v = r[j][k];
            if v == z {
                continue;
            } else if v == p1 || v == m1 {
                nz += 1;
            } else {
                return false;
            }
        }
        if nz != 1 {
            return false;
        }
    }
    true
}

/// Compact signed-permutation representation of a Clifford element in `SO(15)` (for exact `PSU(4)` BFS).
#[derive(Clone, Copy, PartialEq, Eq, Hash, Debug)]
pub struct SignedPerm15 {
    pub col: [u8; 15],
    pub sign: [i8; 15],
}

impl SignedPerm15 {
    pub fn id() -> Self {
        let mut col = [0u8; 15];
        for i in 0..15 {
            col[i] = i as u8;
        }
        SignedPerm15 { col, sign: [1i8; 15] }
    }

    pub fn from_so15<const N: usize>(r: &[[Sc<N>; 15]; 15]) -> Option<Self> {
        let z = sc_zero::<N>();
        let p1 = sc_one::<N>();
        let m1 = sc_int::<N>(-1);
        let mut col = [0u8; 15];
        let mut sign = [0i8; 15];
        for j in 0..15 {
            let mut found = false;
            for k in 0..15 {
                let v = r[j][k];
                if v == z {
                    continue;
                } else if v == p1 {
                    if found { return None; }
                    col[j] = k as u8;
                    sign[j] = 1;
                    found = true;
                } else if v == m1 {
                    if found { return None; }
                    col[j] = k as u8;
                    sign[j] = -1;
                    found = true;
                } else {
                    return None;
                }
            }
            if !found { return None; }
        }
        Some(SignedPerm15 { col, sign })
    }

    pub fn mul(&self, o: &Self) -> Self {
        let mut col = [0u8; 15];
        let mut sign = [0i8; 15];
        for j in 0..15 {
            let k = self.col[j] as usize;
            col[j] = o.col[k];
            sign[j] = self.sign[j] * o.sign[k];
        }
        SignedPerm15 { col, sign }
    }
}

/// Exact BFS closure of signed-permutation Clifford generators in `PSU(4)` via `SO(15)`.
pub fn bfs_clifford_psu4(gens: &[SignedPerm15], cap: usize) -> Option<usize> {
    let mut seen: HashSet<SignedPerm15> = HashSet::new();
    let mut q: VecDeque<SignedPerm15> = VecDeque::new();
    let id = SignedPerm15::id();
    seen.insert(id);
    q.push_back(id);
    while let Some(cur) = q.pop_front() {
        for g in gens {
            let nxt = cur.mul(g);
            if seen.insert(nxt) {
                if seen.len() > cap {
                    return None;
                }
                q.push_back(nxt);
            }
        }
    }
    Some(seen.len())
}

/// Exact `SU(2)` finite-closure BFS (auxiliary diagnostic).
pub fn bfs_su2<const N: usize>(gens: &[Mx<N>], cap: usize) -> Option<usize> {
    let mut seen: HashSet<Mx<N>> = HashSet::new();
    let mut q: VecDeque<Mx<N>> = VecDeque::new();
    let id = Mx::<N>::id();
    seen.insert(id);
    q.push_back(id);
    while let Some(cur) = q.pop_front() {
        for g in gens {
            let nxt = cur.mul(g);
            if seen.insert(nxt) {
                if seen.len() > cap {
                    return None;
                }
                q.push_back(nxt);
            }
        }
    }
    Some(seen.len())
}

// ============================================================================
// BARRINGTON-2 exact schedules in Arm E (g = pi/4)
// ============================================================================

pub struct ExactSchedules {
    pub id: Mx<32>,
    pub a: Mx<32>,
    pub ai: Mx<32>,
    pub x: Mx<32>,
    pub xi: Mx<32>,
    pub y: Mx<32>,
    pub yi: Mx<32>,
    pub c: Mx<32>,
    pub ci: Mx<32>,
    pub vy: Mx<32>,
    pub vyi: Mx<32>,
    pub vx: Mx<32>,
    pub vxi: Mx<32>,
    pub u28: Mx<32>,
    pub u4: Mx<32>,
    pub k_pi4: Mx4<32>,
    pub wc: Mx4<32>,
    pub wci: Mx4<32>,
    pub wa: Mx4<32>,
    pub wai: Mx4<32>,
    pub wy: Mx4<32>,
    pub wx: Mx4<32>,
}

impl ExactSchedules {
    pub fn build() -> Self {
        let f = |m: [usize; 3]| frame::<32>(32, m);
        let id = f([0, 0, 0]);
        let a = f([8, 0, 0]);
        let ai = f([24, 0, 0]);
        let x = f([0, 0, 2]);
        let xi = f([0, 0, 30]);
        let y = f([0, 4, 0]);
        let yi = f([0, 28, 0]);
        let c = f([0, 0, 24]);
        let ci = f([0, 0, 8]);
        let vy = f([0, 2, 0]);
        let vyi = f([0, 30, 0]);
        let vx = f([0, 0, 1]);
        let vxi = f([0, 0, 31]);
        let u28 = f([0, 0, 28]);
        let u4 = f([0, 0, 4]);

        let k_pi4 = Mx4::<32>::k_pi4();
        let wc = Mx4::kron(&id, &u28).mul(&k_pi4);
        let wci = Mx4::kron(&a, &u4).mul(&k_pi4).mul(&Mx4::kron(&ai, &id));
        let iy = Mx4::kron(&id, &y);
        let iyi = Mx4::kron(&id, &yi);
        let wa = iyi.mul(&wc).mul(&iy);
        let wai = iyi.mul(&wci).mul(&iy);
        let wy = Mx4::kron(&id, &vy).mul(&wa).mul(&Mx4::kron(&id, &vyi)).mul(&wai);
        let wx = Mx4::kron(&id, &vx).mul(&wa).mul(&Mx4::kron(&id, &vxi)).mul(&wai);

        ExactSchedules {
            id, a, ai, x, xi, y, yi, c, ci, vy, vyi, vx, vxi, u28, u4,
            k_pi4, wc, wci, wa, wai, wy, wx,
        }
    }

    /// Plant P1: `W(a)` with `K(0) = I_4`.
    pub fn plant_p1_wa(&self) -> Mx4<32> {
        let wc0 = Mx4::kron(&self.id, &self.u28);
        Mx4::kron(&self.id, &self.yi).mul(&wc0).mul(&Mx4::kron(&self.id, &self.y))
    }

    /// Plant P3: `W(c)` with `U_B(0, 0, 28)` dropped (`I_2`).
    pub fn plant_p3_wc(&self) -> Mx4<32> {
        self.k_pi4
    }
}

/// Exact `w = y x y^-1 x` check for C3 (`e(tr(w)) >= 1` and `[w, c w c^-1] != I_2`).
pub fn check_su2_density_exact() -> (Sc<32>, Mx<32>, bool) {
    let f = |m: [usize; 3]| frame::<32>(32, m);
    let x = f([0, 0, 2]);
    let y = f([0, 4, 0]);
    let yi = f([0, 28, 0]);
    let c = f([0, 0, 24]);
    let ci = f([0, 0, 8]);
    let w = y.mul(&x).mul(&yi).mul(&x);
    let tr_w = mx2_trace(&w);
    let cwci = c.mul(&w).mul(&ci);
    let comm = commutator(&w, &cwci);
    let dense = tr_w.e >= 1 && comm != Mx::<32>::id();
    (tr_w, comm, dense)
}

// ============================================================================
// Static gate tape compiler (G5 structural input-independence)
// ============================================================================

/// Static gate tape instruction (bit-identical layout to Tier B2 WASM `TAPE`).
/// - `op == 0`: apply 1-qubit gate `param` to qubit `q0` (where qubit 0 = target B, qubit i+1 = control A_i).
/// - `op == 1`: apply 2-qubit gate `param` (`0` = `W(c)`, `1` = `W(c^-1)`) with control `q0` and target `q1`.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub struct TapeOp {
    pub op: i32,
    pub q0: i32,
    pub q1: i32,
    pub param: i32,
}

/// Compiles BARRINGTON-1's `nand_tree(d, 0)` into a static, input-independent gate tape:
/// `y` applied first on B, then `nand_tree(d, 0)` in **reverse list order** (`prog[L-1]` to `prog[0]`),
/// then `y^-1` applied last on B.
/// Table indices for 1-qubit frames match `Parts`:
/// `0: id, 1: a, 2: ai, 3: x, 4: xi, 5: y, 6: yi, 7: c, 8: ci`.
pub fn compile_nand_tape(d: u32) -> Vec<TapeOp> {
    let parts = Parts { id: 0, a: 1, ai: 2, x: 3, xi: 4, y: 5, yi: 6, c: 7, ci: 8 };
    let prog = parts.nand_tree(d, 0);
    let mut tape = Vec::with_capacity(prog.len() + 2);
    // Apply y first on target B (qubit 0)
    tape.push(TapeOp { op: 0, q0: 0, q1: 0, param: parts.y as i32 });
    // Apply prog in REVERSE list order so net matrix product is y^-1 (F_0 F_1 ... F_{L-1}) y
    for instr in prog.iter().rev() {
        match *instr {
            Instr::Fixed(f) => {
                tape.push(TapeOp { op: 0, q0: 0, q1: 0, param: f as i32 });
            }
            Instr::Pick(bit, f1, f0) => {
                assert_eq!(f0, parts.id, "expected identity on 0 branch");
                let which = if f1 == parts.c {
                    0
                } else if f1 == parts.ci {
                    1
                } else {
                    panic!("unexpected pick frame {f1}");
                };
                tape.push(TapeOp { op: 1, q0: (bit + 1) as i32, q1: 0, param: which });
            }
        }
    }
    // Apply y^-1 last on target B (qubit 0)
    tape.push(TapeOp { op: 0, q0: 0, q1: 0, param: parts.yi as i32 });
    tape
}

// ============================================================================
// Exact Cyc<8> state vector for Arm E (C4 and G5)
// ============================================================================

#[derive(Clone, Debug, PartialEq, Eq)]
pub struct StateVecE {
    pub n_qubits: usize,
    pub e: u32,
    pub amps: Vec<Cyc<8>>,
}

impl StateVecE {
    pub fn init_basis(n_qubits: usize, w_ctrl: usize) -> Self {
        let dim = 1usize << n_qubits;
        let mut amps = vec![Cyc::<8>::ZERO; dim];
        amps[w_ctrl << 1] = Cyc::<8>::one();
        StateVecE { n_qubits, e: 0, amps }
    }

    /// `|+>^(x (n_qubits - 1)) (x) |0>_B`.
    /// For `n_ctrl = 4` (`n_qubits = 5`), `2^(-4/2) = 2^-2`, so `e = 2`, amplitude `1` on every `|w, 0>`.
    pub fn init_plus_ctrl(n_qubits: usize) -> Self {
        let n_ctrl = n_qubits - 1;
        assert!(n_ctrl % 2 == 0, "even number of control qubits for exact 2^(-n_ctrl/2)");
        let dim = 1usize << n_qubits;
        let mut amps = vec![Cyc::<8>::ZERO; dim];
        for w in 0..(1usize << n_ctrl) {
            amps[w << 1] = Cyc::<8>::one();
        }
        StateVecE { n_qubits, e: (n_ctrl / 2) as u32, amps }
    }

    pub fn reduce(&mut self) {
        while self.e > 0 && self.amps.iter().all(|x| x.c.iter().all(|v| v & 1 == 0)) {
            for x in self.amps.iter_mut() {
                for v in x.c.iter_mut() {
                    *v /= 2;
                }
            }
            self.e -= 1;
        }
    }

    pub fn apply_1q(&mut self, q: usize, u: &Mx<8>) {
        let dim = self.amps.len();
        let bit = 1usize << q;
        let mut out = vec![Cyc::<8>::ZERO; dim];
        for idx in 0..dim {
            if idx & bit == 0 {
                let a0 = self.amps[idx];
                let a1 = self.amps[idx | bit];
                out[idx] = u.m[0].mul(&a0).add(&u.m[1].mul(&a1));
                out[idx | bit] = u.m[2].mul(&a0).add(&u.m[3].mul(&a1));
            }
        }
        self.amps = out;
        self.e += u.e;
        self.reduce();
    }

    pub fn apply_2q(&mut self, q_ctrl: usize, q_tgt: usize, u: &Mx4<8>) {
        let dim = self.amps.len();
        let bc = 1usize << q_ctrl;
        let bt = 1usize << q_tgt;
        let mut out = vec![Cyc::<8>::ZERO; dim];
        for idx in 0..dim {
            if (idx & bc == 0) && (idx & bt == 0) {
                let i00 = idx;
                let i01 = idx | bt;
                let i10 = idx | bc;
                let i11 = idx | bc | bt;
                let v = [self.amps[i00], self.amps[i01], self.amps[i10], self.amps[i11]];
                let idxs = [i00, i01, i10, i11];
                for r in 0..4 {
                    let mut acc = Cyc::<8>::ZERO;
                    for c in 0..4 {
                        acc = acc.add(&u.m[4 * r + c].mul(&v[c]));
                    }
                    out[idxs[r]] = acc;
                }
            }
        }
        self.amps = out;
        self.e += u.e;
        self.reduce();
    }

    pub fn run_tape(&mut self, tape: &[TapeOp], tbl1: &[Mx<8>], tbl2: &[Mx4<8>]) {
        for op in tape {
            if op.op == 0 {
                self.apply_1q(op.q0 as usize, &tbl1[op.param as usize]);
            } else {
                self.apply_2q(op.q0 as usize, op.q1 as usize, &tbl2[op.param as usize]);
            }
        }
    }

    pub fn apply_h_ctrl(&mut self) {
        let s2 = Cyc::<8>::pow(2).sub(&Cyc::pow(6)); // sqrt 2
        let h = Mx::<8>::new(1, [s2, s2, s2, cyc_neg(&s2)]);
        for q in 1..self.n_qubits {
            self.apply_1q(q, &h);
        }
    }

    pub fn digest_fnv1a64(&self) -> u64 {
        let mut h = FNV_OFFSET;
        h = fnv1a_update(h, &(self.e as i32).to_le_bytes());
        for a in &self.amps {
            for j in 0..8 {
                h = fnv1a_update(h, &a.c[j].to_le_bytes());
            }
        }
        h
    }
}

pub fn exact_tape_tables(sched: &ExactSchedules) -> (Vec<Mx<8>>, Vec<Mx4<8>>) {
    let tbl1 = vec![
        sched.id.narrow::<8>().unwrap(),
        sched.a.narrow::<8>().unwrap(),
        sched.ai.narrow::<8>().unwrap(),
        sched.x.narrow::<8>().unwrap(),
        sched.xi.narrow::<8>().unwrap(),
        sched.y.narrow::<8>().unwrap(),
        sched.yi.narrow::<8>().unwrap(),
        sched.c.narrow::<8>().unwrap(),
        sched.ci.narrow::<8>().unwrap(),
    ];
    let tbl2 = vec![
        sched.wc.narrow::<8>().unwrap(),
        sched.wci.narrow::<8>().unwrap(),
    ];
    (tbl1, tbl2)
}

// ============================================================================
// IEEE-754 f64 arithmetic for Arm S (bit-identical to Tier B2 WASM)
// ============================================================================

pub type Cx = (f64, f64);
pub type Mx2F = [[Cx; 2]; 2];
pub type Mx4F = [[Cx; 4]; 4];

#[inline]
pub fn cadd(a: Cx, b: Cx) -> Cx {
    (a.0 + b.0, a.1 + b.1)
}
#[inline]
pub fn csub(a: Cx, b: Cx) -> Cx {
    (a.0 - b.0, a.1 - b.1)
}
#[inline]
pub fn cmul(a: Cx, b: Cx) -> Cx {
    (a.0 * b.0 - a.1 * b.1, a.0 * b.1 + a.1 * b.0)
}
#[inline]
pub fn cconj(a: Cx) -> Cx {
    (a.0, -a.1)
}
#[inline]
pub fn cnorm2(a: Cx) -> f64 {
    a.0 * a.0 + a.1 * a.1
}
#[inline]
pub fn cdiv(a: Cx, b: Cx) -> Cx {
    let d = cnorm2(b);
    ((a.0 * b.0 + a.1 * b.1) / d, (a.1 * b.0 - a.0 * b.1) / d)
}

pub fn mx2f_from_exact<const N: usize>(m: &Mx<N>) -> Mx2F {
    let e = m.to_f64();
    [[e[0], e[1]], [e[2], e[3]]]
}

pub fn mx4f_id() -> Mx4F {
    let mut o = [[(0.0, 0.0); 4]; 4];
    for i in 0..4 {
        o[i][i] = (1.0, 0.0);
    }
    o
}

pub fn mx4f_kron(a: &Mx2F, b: &Mx2F) -> Mx4F {
    let mut o = [[(0.0, 0.0); 4]; 4];
    for r1 in 0..2 {
        for c1 in 0..2 {
            for r2 in 0..2 {
                for c2 in 0..2 {
                    o[2 * r1 + r2][2 * c1 + c2] = cmul(a[r1][c1], b[r2][c2]);
                }
            }
        }
    }
    o
}

pub fn mx4f_mul(a: &Mx4F, b: &Mx4F) -> Mx4F {
    let mut o = [[(0.0, 0.0); 4]; 4];
    for r in 0..4 {
        for c in 0..4 {
            let mut re = 0.0;
            let mut im = 0.0;
            for k in 0..4 {
                let p = cmul(a[r][k], b[k][c]);
                re += p.0;
                im += p.1;
            }
            o[r][c] = (re, im);
        }
    }
    o
}

pub fn mx4f_dag(a: &Mx4F) -> Mx4F {
    let mut o = [[(0.0, 0.0); 4]; 4];
    for r in 0..4 {
        for c in 0..4 {
            o[r][c] = cconj(a[c][r]);
        }
    }
    o
}

pub fn mx4f_transpose(a: &Mx4F) -> Mx4F {
    let mut o = [[(0.0, 0.0); 4]; 4];
    for r in 0..4 {
        for c in 0..4 {
            o[r][c] = a[c][r];
        }
    }
    o
}

pub fn mx4f_det(m: &Mx4F) -> Cx {
    let d2 = |r0: usize, r1: usize, c0: usize, c1: usize| -> Cx {
        csub(cmul(m[r0][c0], m[r1][c1]), cmul(m[r0][c1], m[r1][c0]))
    };
    let t0 = cmul(d2(0, 1, 0, 1), d2(2, 3, 2, 3));
    let t1 = cmul(d2(0, 1, 0, 2), d2(2, 3, 1, 3));
    let t2 = cmul(d2(0, 1, 0, 3), d2(2, 3, 1, 2));
    let t3 = cmul(d2(0, 1, 1, 2), d2(2, 3, 0, 3));
    let t4 = cmul(d2(0, 1, 1, 3), d2(2, 3, 0, 2));
    let t5 = cmul(d2(0, 1, 2, 3), d2(2, 3, 0, 1));
    cadd(csub(cadd(cadd(csub(t0, t1), t2), t3), t4), t5)
}

pub fn mx4f_max_err_unitary(w: &Mx4F) -> f64 {
    let p = mx4f_mul(w, &mx4f_dag(w));
    let mut mx = 0.0f64;
    for r in 0..4 {
        for c in 0..4 {
            let t = if r == c { (1.0, 0.0) } else { (0.0, 0.0) };
            let d = csub(p[r][c], t);
            mx = mx.max(cnorm2(d).sqrt());
        }
    }
    mx
}

/// Deterministic `K(g) = diag(e^{-ig}, e^{+ig}, e^{+ig}, e^{-ig})` using `b2_cos`/`b2_sin`.
pub fn k_f64(g: f64) -> Mx4F {
    let cg = b2_cos(g);
    let sg = b2_sin(g);
    let mut o = [[(0.0, 0.0); 4]; 4];
    o[0][0] = (cg, -sg);
    o[1][1] = (cg, sg);
    o[2][2] = (cg, sg);
    o[3][3] = (cg, -sg);
    o
}

/// `K(g)^m` computed by `m` sequential multiplications (matching `m` contact steps).
pub fn k_pow_f64(g: f64, m: usize) -> Mx4F {
    let k = k_f64(g);
    let mut acc = mx4f_id();
    for _ in 0..m {
        acc = mx4f_mul(&acc, &k);
    }
    acc
}

pub fn m_of_g(g: f64) -> usize {
    (std::f64::consts::FRAC_PI_4 / g).round() as usize
}

/// Builds Arm S controlled schedules using `m` consecutive `K(g)` steps and exact 32-grid frames
/// converted to `f64` via the same exact constants as Tier B2 WASM.
pub struct FloatSchedules {
    pub k1: Mx4F,
    pub km: Mx4F,
    pub wc: Mx4F,
    pub wci: Mx4F,
    pub wa: Mx4F,
    pub wai: Mx4F,
    pub wy: Mx4F,
    pub wx: Mx4F,
}

/// Deterministic single-qubit rotation `exp(-i theta s_axis)` for `|theta| <= pi/2`,
/// using `b2_cos`/`b2_sin` on `[0, pi/4]` and exact identities at `0, pi/4, pi/2` (bit-identical to WAT).
pub fn rot_f64(axis: usize, theta: f64) -> Mx2F {
    let neg = theta < 0.0;
    let a = if neg { -theta } else { theta };
    let (c, mut s) = if a == 0.0 {
        (1.0, 0.0)
    } else if (a - std::f64::consts::FRAC_PI_2).abs() < 1e-15 {
        (0.0, 1.0)
    } else if (a - std::f64::consts::FRAC_PI_4).abs() < 1e-15 {
        (std::f64::consts::FRAC_1_SQRT_2, std::f64::consts::FRAC_1_SQRT_2)
    } else {
        (b2_cos(a), b2_sin(a))
    };
    if neg {
        s = -s;
    }
    match axis {
        0 => [[(c, 0.0), (0.0, -s)], [(0.0, -s), (c, 0.0)]],
        1 => [[(c, 0.0), (-s, 0.0)], [(s, 0.0), (c, 0.0)]],
        _ => [[(c, -s), (0.0, 0.0)], [(0.0, 0.0), (c, s)]],
    }
}

pub fn det_frame_table_f64() -> [Mx2F; 15] {
    let p2 = std::f64::consts::FRAC_PI_2;
    let p4 = std::f64::consts::FRAC_PI_4;
    let p8 = std::f64::consts::FRAC_PI_8;
    let p16 = std::f64::consts::FRAC_PI_8 * 0.5;
    [
        rot_f64(2, 0.0),   // 0: id
        rot_f64(0, p2),    // 1: a = -i s1
        rot_f64(0, -p2),   // 2: ai = +i s1
        rot_f64(2, p8),    // 3: x = exp(-i pi/8 s3)
        rot_f64(2, -p8),   // 4: xi
        rot_f64(1, p4),    // 5: y = exp(-i pi/4 s2)
        rot_f64(1, -p4),   // 6: yi
        rot_f64(2, -p2),   // 7: c = +i s3
        rot_f64(2, p2),    // 8: ci = -i s3
        rot_f64(1, p8),    // 9: vy
        rot_f64(1, -p8),   // 10: vyi
        rot_f64(2, p16),   // 11: vx
        rot_f64(2, -p16),  // 12: vxi
        rot_f64(2, -p4),   // 13: u28 = exp(+i pi/4 s3)
        rot_f64(2, p4),    // 14: u4 = exp(-i pi/4 s3)
    ]
}

impl FloatSchedules {
    pub fn build(g: f64, m: usize, _exact: &ExactSchedules) -> Self {
        let t = det_frame_table_f64();
        let (id, a, ai, y, yi, vy, vyi, vx, vxi, u28, u4) =
            (t[0], t[1], t[2], t[5], t[6], t[9], t[10], t[11], t[12], t[13], t[14]);

        let k1 = k_f64(g);
        let km = k_pow_f64(g, m);
        let wc = mx4f_mul(&mx4f_kron(&id, &u28), &km);
        let wci = mx4f_mul(&mx4f_mul(&mx4f_kron(&a, &u4), &km), &mx4f_kron(&ai, &id));
        let iy = mx4f_kron(&id, &y);
        let iyi = mx4f_kron(&id, &yi);
        let wa = mx4f_mul(&mx4f_mul(&iyi, &wc), &iy);
        let wai = mx4f_mul(&mx4f_mul(&iyi, &wci), &iy);
        let wy = mx4f_mul(
            &mx4f_mul(&mx4f_mul(&mx4f_kron(&id, &vy), &wa), &mx4f_kron(&id, &vyi)),
            &wai,
        );
        let wx = mx4f_mul(
            &mx4f_mul(&mx4f_mul(&mx4f_kron(&id, &vx), &wa), &mx4f_kron(&id, &vxi)),
            &wai,
        );
        FloatSchedules { k1, km, wc, wci, wa, wai, wy, wx }
    }
}

pub fn mx4f_bell_q() -> Mx4F {
    let h = std::f64::consts::FRAC_1_SQRT_2;
    [
        [(h, 0.0), (0.0, 0.0), (0.0, 0.0), (0.0, h)],
        [(0.0, 0.0), (0.0, h), (h, 0.0), (0.0, 0.0)],
        [(0.0, 0.0), (0.0, h), (-h, 0.0), (0.0, 0.0)],
        [(h, 0.0), (0.0, 0.0), (0.0, 0.0), (0.0, -h)],
    ]
}

/// Real symmetric 4x4 Jacobi diagonalization: returns `(eigenvalues, eigenvectors_columns)`.
fn jacobi_sym4(mut a: [[f64; 4]; 4]) -> ([f64; 4], [[f64; 4]; 4]) {
    let mut v = [[0.0f64; 4]; 4];
    for i in 0..4 {
        v[i][i] = 1.0;
    }
    for _ in 0..40 {
        let mut max_off = 0.0f64;
        for p in 0..4 {
            for q in (p + 1)..4 {
                let apq = a[p][q];
                max_off = max_off.max(apq.abs());
                if apq.abs() < 1e-17 {
                    continue;
                }
                let tau = (a[q][q] - a[p][p]) / (2.0 * apq);
                let t = if tau >= 0.0 {
                    1.0 / (tau + (1.0 + tau * tau).sqrt())
                } else {
                    -1.0 / (-tau + (1.0 + tau * tau).sqrt())
                };
                let c = 1.0 / (1.0 + t * t).sqrt();
                let s = t * c;
                let app = a[p][p];
                let aqq = a[q][q];
                a[p][p] = app - t * apq;
                a[q][q] = aqq + t * apq;
                a[p][q] = 0.0;
                a[q][p] = 0.0;
                for r in 0..4 {
                    if r != p && r != q {
                        let arp = a[r][p];
                        let arq = a[r][q];
                        a[r][p] = c * arp - s * arq;
                        a[p][r] = a[r][p];
                        a[r][q] = s * arp + c * arq;
                        a[q][r] = a[r][q];
                    }
                    let vrp = v[r][p];
                    let vrq = v[r][q];
                    v[r][p] = c * vrp - s * vrq;
                    v[r][q] = s * vrp + c * vrq;
                }
            }
        }
        if max_off < 1e-16 {
            break;
        }
    }
    ([a[0][0], a[1][1], a[2][2], a[3][3]], v)
}

/// Operator 2-norm `||A - B||_2` via largest eigenvalue of Hermitian 4x4 `H = D^dagger D`.
/// Uses 8x8 real symmetric representation `[[Re H, -Im H], [Im H, Re H]]` whose eigenvalues are
/// each eigenvalue of `H` doubled.
pub fn mx4f_op_norm_diff(a: &Mx4F, b: &Mx4F) -> f64 {
    let mut d = [[(0.0, 0.0); 4]; 4];
    for r in 0..4 {
        for c in 0..4 {
            d[r][c] = csub(a[r][c], b[r][c]);
        }
    }
    let h = mx4f_mul(&mx4f_dag(&d), &d);
    let mut m = [[0.0f64; 8]; 8];
    for r in 0..4 {
        for c in 0..4 {
            m[r][c] = h[r][c].0;
            m[r][c + 4] = -h[r][c].1;
            m[r + 4][c] = h[r][c].1;
            m[r + 4][c + 4] = h[r][c].0;
        }
    }
    for _ in 0..60 {
        let mut max_off = 0.0f64;
        for p in 0..8 {
            for q in (p + 1)..8 {
                let apq = m[p][q];
                max_off = max_off.max(apq.abs());
                if apq.abs() < 1e-17 {
                    continue;
                }
                let tau = (m[q][q] - m[p][p]) / (2.0 * apq);
                let t = if tau >= 0.0 {
                    1.0 / (tau + (1.0 + tau * tau).sqrt())
                } else {
                    -1.0 / (-tau + (1.0 + tau * tau).sqrt())
                };
                let c = 1.0 / (1.0 + t * t).sqrt();
                let s = t * c;
                m[p][p] -= t * apq;
                m[q][q] += t * apq;
                m[p][q] = 0.0;
                m[q][p] = 0.0;
                for r in 0..8 {
                    if r != p && r != q {
                        let arp = m[r][p];
                        let arq = m[r][q];
                        m[r][p] = c * arp - s * arq;
                        m[p][r] = m[r][p];
                        m[r][q] = s * arp + c * arq;
                        m[q][r] = m[r][q];
                    }
                }
            }
        }
        if max_off < 1e-16 {
            break;
        }
    }
    let mut mx = 0.0f64;
    for i in 0..8 {
        mx = mx.max(m[i][i]);
    }
    mx.max(0.0).sqrt()
}

/// Makhlin invariants `(G_1, G_2, det)` and Kraus–Cirac `C_max` for any unitary `W in U(4)`.
pub fn mx4f_makhlin_cmax(w: &Mx4F) -> (Cx, Cx, Cx, f64) {
    let q = mx4f_bell_q();
    let ub = mx4f_mul(&mx4f_mul(&mx4f_dag(&q), w), &q);
    let m = mx4f_mul(&mx4f_transpose(&ub), &ub);
    let det = mx4f_det(w);
    let tr = cadd(cadd(m[0][0], m[1][1]), cadd(m[2][2], m[3][3]));
    let tr2 = cmul(tr, tr);
    let m2 = mx4f_mul(&m, &m);
    let tr_m2 = cadd(cadd(m2[0][0], m2[1][1]), cadd(m2[2][2], m2[3][3]));
    let g1 = cdiv(tr2, (16.0 * det.0, 16.0 * det.1));
    let g2 = cdiv(csub(tr2, tr_m2), (4.0 * det.0, 4.0 * det.1));

    // m is complex symmetric unitary -> Re(m) and Im(m) commute and are real symmetric.
    // Diagonalize generic linear combination A + 0.3719 B to obtain common real eigenbasis V.
    let mut comb = [[0.0f64; 4]; 4];
    for r in 0..4 {
        for c in 0..4 {
            comb[r][c] = m[r][c].0 + 0.3719 * m[r][c].1;
        }
    }
    let (_, v) = jacobi_sym4(comb);
    let mut phis = [0.0f64; 4];
    for k in 0..4 {
        let mut re = 0.0;
        let mut im = 0.0;
        for r in 0..4 {
            for c in 0..4 {
                re += v[r][k] * m[r][c].0 * v[c][k];
                im += v[r][k] * m[r][c].1 * v[c][k];
            }
        }
        phis[k] = im.atan2(re);
    }
    phis.sort_by(|a, b| a.partial_cmp(b).unwrap());
    let mut max_gap = 0.0f64;
    for k in 0..3 {
        max_gap = max_gap.max(phis[k + 1] - phis[k]);
    }
    max_gap = max_gap.max(2.0 * std::f64::consts::PI - (phis[3] - phis[0]));
    let delta = 2.0 * std::f64::consts::PI - max_gap;
    let c_max = if delta >= std::f64::consts::PI - 1e-13 {
        1.0
    } else {
        (delta * 0.5).sin().max(0.0)
    };
    (g1, g2, det, c_max)
}

pub fn mx4f_digest_fnv1a64(m: &Mx4F) -> u64 {
    let mut h = FNV_OFFSET;
    for r in 0..4 {
        for c in 0..4 {
            h = fnv1a_update(h, &m[r][c].0.to_le_bytes());
            h = fnv1a_update(h, &m[r][c].1.to_le_bytes());
        }
    }
    h
}

/// IEEE-754 `f64` state vector for Arm S (bit-identical to Tier B2 WASM).
#[derive(Clone, Debug)]
pub struct StateVecF {
    pub n_qubits: usize,
    pub amps: Vec<Cx>,
}

impl StateVecF {
    pub fn init_basis(n_qubits: usize, w_ctrl: usize) -> Self {
        let dim = 1usize << n_qubits;
        let mut amps = vec![(0.0, 0.0); dim];
        amps[w_ctrl << 1] = (1.0, 0.0);
        StateVecF { n_qubits, amps }
    }

    pub fn init_plus_ctrl(n_qubits: usize) -> Self {
        let n_ctrl = n_qubits - 1;
        let dim = 1usize << n_qubits;
        let base = 0.5f64.powi((n_ctrl / 2) as i32);
        let norm = if n_ctrl % 2 == 0 { base } else { base * std::f64::consts::FRAC_1_SQRT_2 };
        let mut amps = vec![(0.0, 0.0); dim];
        for w in 0..(1usize << n_ctrl) {
            amps[w << 1] = (norm, 0.0);
        }
        StateVecF { n_qubits, amps }
    }

    pub fn apply_1q(&mut self, q: usize, u: &Mx2F) {
        let dim = self.amps.len();
        let bit = 1usize << q;
        let mut out = vec![(0.0, 0.0); dim];
        for idx in 0..dim {
            if idx & bit == 0 {
                let a0 = self.amps[idx];
                let a1 = self.amps[idx | bit];
                out[idx] = cadd(cmul(u[0][0], a0), cmul(u[0][1], a1));
                out[idx | bit] = cadd(cmul(u[1][0], a0), cmul(u[1][1], a1));
            }
        }
        self.amps = out;
    }

    pub fn apply_2q(&mut self, q_ctrl: usize, q_tgt: usize, u: &Mx4F) {
        let dim = self.amps.len();
        let bc = 1usize << q_ctrl;
        let bt = 1usize << q_tgt;
        let mut out = vec![(0.0, 0.0); dim];
        for idx in 0..dim {
            if (idx & bc == 0) && (idx & bt == 0) {
                let i00 = idx;
                let i01 = idx | bt;
                let i10 = idx | bc;
                let i11 = idx | bc | bt;
                let v = [self.amps[i00], self.amps[i01], self.amps[i10], self.amps[i11]];
                let idxs = [i00, i01, i10, i11];
                for r in 0..4 {
                    let mut re = 0.0;
                    let mut im = 0.0;
                    for c in 0..4 {
                        let p = cmul(u[r][c], v[c]);
                        re += p.0;
                        im += p.1;
                    }
                    out[idxs[r]] = (re, im);
                }
            }
        }
        self.amps = out;
    }

    pub fn run_tape(&mut self, tape: &[TapeOp], tbl1: &[Mx2F], tbl2: &[Mx4F]) {
        for op in tape {
            if op.op == 0 {
                self.apply_1q(op.q0 as usize, &tbl1[op.param as usize]);
            } else {
                self.apply_2q(op.q0 as usize, op.q1 as usize, &tbl2[op.param as usize]);
            }
        }
    }

    pub fn apply_h_ctrl(&mut self) {
        let h = std::f64::consts::FRAC_1_SQRT_2;
        let hm: Mx2F = [[(h, 0.0), (h, 0.0)], [(h, 0.0), (-h, 0.0)]];
        for q in 1..self.n_qubits {
            self.apply_1q(q, &hm);
        }
    }

    pub fn prob_b1(&self) -> f64 {
        let mut p = 0.0;
        for idx in (1..self.amps.len()).step_by(2) {
            p += cnorm2(self.amps[idx]);
        }
        p
    }

    pub fn ctrl_diag_weight(&self, w_ctrl: usize) -> f64 {
        cnorm2(self.amps[w_ctrl << 1]) + cnorm2(self.amps[(w_ctrl << 1) | 1])
    }

    pub fn digest_fnv1a64(&self) -> u64 {
        let mut h = FNV_OFFSET;
        for a in &self.amps {
            h = fnv1a_update(h, &a.0.to_le_bytes());
            h = fnv1a_update(h, &a.1.to_le_bytes());
        }
        h
    }
}

pub fn float_tape_tables(sched_f: &FloatSchedules, _exact: &ExactSchedules) -> (Vec<Mx2F>, Vec<Mx4F>) {
    let t = det_frame_table_f64();
    let tbl1 = t[0..9].to_vec();
    let tbl2 = vec![sched_f.wc, sched_f.wci];
    (tbl1, tbl2)
}

// ============================================================================
// G2 read-dilation check and G4 spatial hop-contact check
// ============================================================================

/// Builds `U_read(n, g) = exp(-i g (n . s_A) (x) (m . s_B))` in `f64` for unit axes `n` and `m`.
pub fn u_read_f64(n: [f64; 3], m: [f64; 3], g: f64) -> Mx4F {
    let pauli_dot = |v: [f64; 3]| -> Mx2F {
        [[(v[2], 0.0), (v[0], -v[1])], [(v[0], v[1]), (-v[2], 0.0)]]
    };
    let gen = mx4f_kron(&pauli_dot(n), &pauli_dot(m));
    let cg = b2_cos(g);
    let sg = b2_sin(g);
    let mut u = [[(0.0, 0.0); 4]; 4];
    for r in 0..4 {
        for c in 0..4 {
            let id = if r == c { (cg, 0.0) } else { (0.0, 0.0) };
            let ig = cmul((0.0, -sg), gen[r][c]);
            u[r][c] = cadd(id, ig);
        }
    }
    u
}

/// Applies `U` to `rho_A(v) (x) |0><0|_B`, traces out `B`, and returns the resulting Bloch vector of `A`.
pub fn trace_out_b_bloch(u: &Mx4F, v: [f64; 3]) -> [f64; 3] {
    // rho_A = (I + v . sigma) / 2; rho_AB = rho_A (x) |0><0|
    let rho_a: Mx2F = [
        [(0.5 * (1.0 + v[2]), 0.0), (0.5 * v[0], -0.5 * v[1])],
        [(0.5 * v[0], 0.5 * v[1]), (0.5 * (1.0 - v[2]), 0.0)],
    ];
    let p0: Mx2F = [[(1.0, 0.0), (0.0, 0.0)], [(0.0, 0.0), (0.0, 0.0)]];
    let rho_in = mx4f_kron(&rho_a, &p0);
    let rho_out = mx4f_mul(&mx4f_mul(u, &rho_in), &mx4f_dag(u));
    // Partial trace over B: (rho_A')_{a,a'} = sum_b (rho_out)_{2a+b, 2a'+b}
    let mut ra = [[(0.0, 0.0); 2]; 2];
    for a in 0..2 {
        for ap in 0..2 {
            ra[a][ap] = cadd(rho_out[2 * a][2 * ap], rho_out[2 * a + 1][2 * ap + 1]);
        }
    }
    let vx = (cadd(ra[0][1], ra[1][0])).0;
    let vy = (cmul((0.0, 1.0), csub(ra[0][1], ra[1][0]))).0;
    let vz = (csub(ra[0][0], ra[1][1])).0;
    [vx, vy, vz]
}

/// `Read.read n e v = e v + (1 - e) (n . v) n`.
pub fn read_bloch(n: [f64; 3], e: f64, v: [f64; 3]) -> [f64; 3] {
    let d = n[0] * v[0] + n[1] * v[1] + n[2] * v[2];
    [
        e * v[0] + (1.0 - e) * d * n[0],
        e * v[1] + (1.0 - e) * d * n[1],
        e * v[2] + (1.0 - e) * d * n[2],
    ]
}

/// G4 spatial hop-contact check on 1D periodic axis-3 slice of length `L = 6` (`x0 = 2`).
/// Returns `(max_entry_err_vs_exp_minus_ig_K, outside_weight)` when `recombine = true`,
/// or un-recombined outside weight when `recombine = false` (Plant P-G4).
pub fn g4_spatial_hop_check(g: f64, recombine: bool) -> (f64, f64) {
    const L: usize = 6;
    const X0: usize = 2;
    let c2g = (2.0 * g).cos();
    let s2g = (2.0 * g).sin();
    let phase_occ: Cx = (c2g, -s2g);
    let mut worst_err = 0.0f64;
    let mut worst_out = 0.0f64;
    let cg = b2_cos(g);
    let sg = b2_sin(g);
    let e_minus_ig: Cx = (cg, -sg);
    let k = k_f64(g);

    for s_in in 0..4 {
        let sa = (s_in >> 1) & 1;
        let sb = s_in & 1;
        // S_3(1): spin 0 hops +1, spin 1 hops -1
        let xa1 = if sa == 0 { (X0 + 1) % L } else { (X0 + L - 1) % L };
        let xb1 = if sb == 0 { (X0 + 1) % L } else { (X0 + L - 1) % L };
        // K_occ(2g): phase e^{-i 2 g} iff xa1 == xb1
        let amp = if xa1 == xb1 { phase_occ } else { (1.0, 0.0) };
        let (xa2, xb2) = if recombine {
            let xa = if sa == 0 { (xa1 + L - 1) % L } else { (xa1 + 1) % L };
            let xb = if sb == 0 { (xb1 + L - 1) % L } else { (xb1 + 1) % L };
            (xa, xb)
        } else {
            (xa1, xb1)
        };
        if xa2 != X0 || xb2 != X0 {
            worst_out = worst_out.max(cnorm2(amp));
        } else {
            let want = cmul(e_minus_ig, k[s_in][s_in]);
            let d = csub(amp, want);
            worst_err = worst_err.max(cnorm2(d).sqrt());
        }
    }
    (worst_err, worst_out)
}

/// Helper to build a JSON-like pin summary for G0 comparison with Tier B2 WASM.
pub fn compute_g0_pins() -> HashMap<String, String> {
    let mut map = HashMap::new();
    let sched = ExactSchedules::build();
    map.insert("wc_e".into(), format!("{:016x}", sched.wc.digest_fnv1a64()));
    map.insert("wci_e".into(), format!("{:016x}", sched.wci.digest_fnv1a64()));
    map.insert("wa_e".into(), format!("{:016x}", sched.wa.digest_fnv1a64()));
    map.insert("wy_e".into(), format!("{:016x}", sched.wy.digest_fnv1a64()));
    map.insert("wx_e".into(), format!("{:016x}", sched.wx.digest_fnv1a64()));
    map.insert("p1_wa_e".into(), format!("{:016x}", sched.plant_p1_wa().digest_fnv1a64()));
    map.insert("p3_wc_e".into(), format!("{:016x}", sched.plant_p3_wc().digest_fnv1a64()));

    let (g1_wa, g2_wa, _) = sched.wa.makhlin(false);
    map.insert("g1_wa_e".into(), format!("{:016x}", sc_digest_fnv1a64(&g1_wa)));
    map.insert("g2_wa_e".into(), format!("{:016x}", sc_digest_fnv1a64(&g2_wa)));
    let (g1_swap, g2_swap, _) = Mx4::<32>::swap_gate().makhlin(false);
    map.insert("g1_swap_e".into(), format!("{:016x}", sc_digest_fnv1a64(&g1_swap)));
    map.insert("g2_swap_e".into(), format!("{:016x}", sc_digest_fnv1a64(&g2_swap)));

    let (tr_w, comm, dense) = check_su2_density_exact();
    map.insert("tr_w_e".into(), format!("{:016x}", sc_digest_fnv1a64(&tr_w)));
    map.insert("su2_dense".into(), if dense { "1" } else { "0" }.into());
    let mut ch = FNV_OFFSET;
    ch = fnv1a_update(ch, &(comm.e as i32).to_le_bytes());
    ch = fnv1a_update(ch, &0i32.to_le_bytes());
    for i in 0..4 {
        for j in 0..32 {
            ch = fnv1a_update(ch, &comm.m[i].c[j].to_le_bytes());
        }
    }
    map.insert("comm_w_e".into(), format!("{:016x}", ch));

    // Exact C4 depth-2 (all 16) + depth-3 (all 256) combined FNV digest + G5 plus-state H-ctrl digest
    let (tbl1_e, tbl2_e) = exact_tape_tables(&sched);
    let tape2 = compile_nand_tape(2);
    let mut h_d2 = FNV_OFFSET;
    for w in 0..16 {
        let mut sv = StateVecE::init_basis(5, w);
        sv.run_tape(&tape2, &tbl1_e, &tbl2_e);
        h_d2 = fnv1a_update(h_d2, &sv.digest_fnv1a64().to_le_bytes());
    }
    map.insert("c4_d2_e".into(), format!("{:016x}", h_d2));

    let mut sv_g5 = StateVecE::init_plus_ctrl(5);
    sv_g5.run_tape(&tape2, &tbl1_e, &tbl2_e);
    sv_g5.apply_h_ctrl();
    map.insert("g5_hctrl_e".into(), format!("{:016x}", sv_g5.digest_fnv1a64()));

    let tape3 = compile_nand_tape(3);
    let mut h_d3 = FNV_OFFSET;
    for w in 0..256 {
        let mut sv = StateVecE::init_basis(9, w);
        sv.run_tape(&tape3, &tbl1_e, &tbl2_e);
        h_d3 = fnv1a_update(h_d3, &sv.digest_fnv1a64().to_le_bytes());
    }
    map.insert("c4_d3_e".into(), format!("{:016x}", h_d3));

    // Arm S pins across G_all = {0.01, 0.02, 0.05, 0.1, 0.2, 0.5}
    let gs = [0.01f64, 0.02, 0.05, 0.1, 0.2, 0.5];
    let mut h_ws = FNV_OFFSET;
    for &g in &gs {
        let m = m_of_g(g);
        let sf = FloatSchedules::build(g, m, &sched);
        for mat in [&sf.k1, &sf.wc, &sf.wci, &sf.wa, &sf.wy, &sf.wx] {
            h_ws = fnv1a_update(h_ws, &mx4f_digest_fnv1a64(mat).to_le_bytes());
        }
    }
    map.insert("arm_s_mats".into(), format!("{:016x}", h_ws));

    let gs_c4 = [0.01f64, 0.02, 0.05];
    let mut h_c4s = FNV_OFFSET;
    for &g in &gs_c4 {
        let m = m_of_g(g);
        let sf = FloatSchedules::build(g, m, &sched);
        let (t1f, t2f) = float_tape_tables(&sf, &sched);
        for w in 0..16 {
            let mut sv = StateVecF::init_basis(5, w);
            sv.run_tape(&tape2, &t1f, &t2f);
            h_c4s = fnv1a_update(h_c4s, &sv.digest_fnv1a64().to_le_bytes());
        }
        let mut sv_p = StateVecF::init_plus_ctrl(5);
        sv_p.run_tape(&tape2, &t1f, &t2f);
        sv_p.apply_h_ctrl();
        h_c4s = fnv1a_update(h_c4s, &sv_p.digest_fnv1a64().to_le_bytes());
    }
    map.insert("arm_s_c4".into(), format!("{:016x}", h_c4s));

    map
}
