//! B2-BRIDGE bit-for-bit correspondence referee (`holon_closure::b2_bridge_ref`).
//! Stake: `conformance/omega/B2_BRIDGE_STAKE.md` (FROZEN `33794853`).
//! Correspondence doc: `conformance/omega/B2_BRIDGE_CORRESPONDENCE.md`.
//!
//! Zero runtime dependencies (std only). Maps BARRINGTON-2 generators to the certified S0–S4
//! kernel transitions (S1 `60_walk3.wat` / `80_exact3.wat`, S1R `a0_read1r.wat`), derives the
//! read coupling `g_S1R(T, t) = arctan(sqrt(h / 2))` directly from S1R without assuming `pi/4`
//! or `0.0205`, and provides exact observables for the three-way differential read against
//! isolated Tier B2 (`b2.wasm`) and the QVM (`holon-qasm`, `holon::stabrank`).

use crate::barrington2_ref::{
    cadd, cconj, cmul, cnorm2, fnv1a_update, k_f64, m_of_g, mx2f_from_exact, mx4f_makhlin_cmax,
    mx4f_op_norm_diff, read_bloch, trace_out_b_bloch, u_read_f64, Cx, ExactSchedules,
    FloatSchedules, Mx2F, Mx4, Mx4F, FNV_OFFSET,
};
use crate::frames_exact::{frame, Cyc, Mx, Sc};
use crate::walk3::Walk3;

/// Staked 7-generator set `G_1` on the 32-grid: `(name, [m1, m2, m3])`.
pub const G1_MODES: [(&str, [usize; 3]); 7] = [
    ("a", [8, 0, 0]),
    ("x", [0, 0, 2]),
    ("xi", [0, 0, 30]),
    ("y", [0, 4, 0]),
    ("c", [0, 0, 24]),
    ("h_w", [8, 0, 4]),
    ("u4", [0, 0, 4]),
];

/// S1R `N0 = f64::from_bits(0x3FEBB67AE8584CAA)` (`SPEC_S1R.md` §1, nearest `sqrt(3)/2`).
pub const S1R_N0_BITS: u64 = 0x3FEB_B67A_E858_4CAA;

pub fn s1r_n0() -> f64 {
    f64::from_bits(S1R_N0_BITS)
}

pub fn s1r_axis() -> [f64; 3] {
    [s1r_n0(), 0.0, 0.5]
}

/// Staked S1R horizons `T` for Line L2.
pub const S1R_HORIZONS: [u32; 4] = [16, 128, 512, 4096];

/// Exact 1-frame S1 impulse response for `|0>` (`u=(1,0), d=(0,0)`) in `i32` scaled by `16`
/// (matching `80_exact3.wat` `x3_init(); x3_step()` on the `5^3 = 125` box `dx,dy,dz in -2..=2`).
/// Returned indexed by `((dz + 2) * 5 + (dy + 2)) * 5 + (dx + 2)` with `[u_re, u_im, d_re, d_im]`.
pub fn s1_impulse_exact_col0() -> [[i32; 4]; 125] {
    // Run exact integer sub-steps on a 32^3 lattice centered at (16, 16, 16), identical to 80_exact3.wat.
    const XL: usize = 32;
    const XN: usize = XL * XL * XL;
    let idx3 = |x: usize, y: usize, z: usize| -> usize { (x & 31) + 32 * ((y & 31) + 32 * (z & 31)) };
    let mut cells = vec![[0i32; 4]; XN];
    let mut scratch = vec![[0i32; 4]; XN];
    cells[idx3(16, 16, 16)] = [1, 0, 0, 0];

    let sub = |axis: usize, n: usize, src: &[[i32; 4]], dst: &mut [[i32; 4]]| {
        let (dx, dy, dz) = match axis {
            1 => (n, 0, 0),
            2 => (0, n, 0),
            _ => (0, 0, n),
        };
        for z in 0..XL {
            for y in 0..XL {
                for x in 0..XL {
                    let i = idx3(x, y, z);
                    let m = src[idx3(x.wrapping_sub(dx), y.wrapping_sub(dy), z.wrapping_sub(dz))];
                    let p = src[idx3(x + dx, y + dy, z + dz)];
                    dst[i] = match axis {
                        1 => {
                            let t1r = m[0] + m[2];
                            let t2r = p[0] - p[2];
                            let t1i = m[1] + m[3];
                            let t2i = p[1] - p[3];
                            [t1r + t2r, t1i + t2i, t1r - t2r, t1i - t2i]
                        }
                        2 => {
                            let pre = m[0] + m[3];
                            let pim = m[1] - m[2];
                            let qre = p[0] - p[3];
                            let qim = p[1] + p[2];
                            [pre + qre, pim + qim, qim - pim, pre - qre]
                        }
                        _ => [m[0], m[1], p[2], p[3]],
                    };
                }
            }
        }
    };

    for &(axis, n) in &[(1, 1), (2, 1), (3, 2), (2, 1), (1, 1)] {
        sub(axis, n, &cells, &mut scratch);
        std::mem::swap(&mut cells, &mut scratch);
    }

    let mut out = [[0i32; 4]; 125];
    for dz in -2i32..=2 {
        for dy in -2i32..=2 {
            for dx in -2i32..=2 {
                let k = (((dz + 2) * 5 + (dy + 2)) * 5 + (dx + 2)) as usize;
                out[k] = cells[idx3((16 + dx) as usize, (16 + dy) as usize, (16 + dz) as usize)];
            }
        }
    }
    out
}

/// 1-frame S1 `Walk3` `f64` impulse response on the `5^3 = 125` box around `(32, 32, 32)`.
/// `spin = 0` gives `|0>` (`u=(1,0), d=(0,0)`); `spin = 1` gives `|1>` (`u=(0,0), d=(1,0)`).
pub fn s1_impulse_f64(spin: usize) -> [[f64; 4]; 125] {
    if spin == 0 {
        let mut w = Walk3::new();
        w.step();
        let mut out = [[0.0f64; 4]; 125];
        for dz in -2i32..=2 {
            for dy in -2i32..=2 {
                for dx in -2i32..=2 {
                    let k = (((dz + 2) * 5 + (dy + 2)) * 5 + (dx + 2)) as usize;
                    let i = ((32 + dx) as usize) + 64 * (((32 + dy) as usize) + 64 * ((32 + dz) as usize));
                    out[k] = w.cell(i);
                }
            }
        }
        return out;
    }
    // spin == 1: run exact same S1 sub-steps from (u=(0,0), d=(1,0)) at (32, 32, 32) on [-2..=2]^3.
    const L: usize = 64;
    const N: usize = L * L * L;
    let idx3 = |x: usize, y: usize, z: usize| -> usize { (x & 63) + 64 * ((y & 63) + 64 * (z & 63)) };
    let mut cells = vec![[0.0f64; 4]; N];
    let mut scratch = vec![[0.0f64; 4]; N];
    cells[idx3(32, 32, 32)] = [0.0, 0.0, 1.0, 0.0];
    for &(axis, n) in &[(1usize, 1usize), (2, 1), (3, 2), (2, 1), (1, 1)] {
        let (dx, dy, dz) = match axis {
            1 => (n, 0, 0),
            2 => (0, n, 0),
            _ => (0, 0, n),
        };
        for z in 30..=34 {
            for y in 30..=34 {
                for x in 30..=34 {
                    let i = idx3(x, y, z);
                    let m = cells[idx3(x - dx, y - dy, z - dz)];
                    let p = cells[idx3(x + dx, y + dy, z + dz)];
                    scratch[i] = match axis {
                        1 => {
                            let t1r = m[0] + m[2];
                            let t2r = p[0] - p[2];
                            let t1i = m[1] + m[3];
                            let t2i = p[1] - p[3];
                            [0.5 * (t1r + t2r), 0.5 * (t1i + t2i), 0.5 * (t1r - t2r), 0.5 * (t1i - t2i)]
                        }
                        2 => {
                            let pre = m[0] + m[3];
                            let pim = m[1] - m[2];
                            let qre = p[0] - p[3];
                            let qim = p[1] + p[2];
                            [0.5 * (pre + qre), 0.5 * (pim + qim), 0.5 * (qim - pim), 0.5 * (pre - qre)]
                        }
                        _ => [m[0], m[1], p[2], p[3]],
                    };
                }
            }
        }
        for z in 30..=34 {
            for y in 30..=34 {
                for x in 30..=34 {
                    let i = idx3(x, y, z);
                    cells[i] = scratch[i];
                }
            }
        }
    }
    let mut out = [[0.0f64; 4]; 125];
    for dz in -2i32..=2 {
        for dy in -2i32..=2 {
            for dx in -2i32..=2 {
                let k = (((dz + 2) * 5 + (dy + 2)) * 5 + (dx + 2)) as usize;
                out[k] = cells[idx3((32 + dx) as usize, (32 + dy) as usize, (32 + dz) as usize)];
            }
        }
    }
    out
}

/// FNV-1a 64 digest over a 125-site `f64` box (`125 * 4 * 8 = 4,000` bytes LE).
pub fn s1_box_f64_digest(b: &[[f64; 4]; 125]) -> u64 {
    let mut h = FNV_OFFSET;
    for site in b {
        for &v in site {
            h = fnv1a_update(h, &v.to_bits().to_le_bytes());
        }
    }
    h
}

/// FNV-1a 64 digest over a 125-site `i32` exact box (`125 * 4 * 4 = 2,000` bytes LE).
pub fn s1_box_i32_digest(b: &[[i32; 4]; 125]) -> u64 {
    let mut h = FNV_OFFSET;
    for site in b {
        for &v in site {
            h = fnv1a_update(h, &v.to_le_bytes());
        }
    }
    h
}

/// Exact `Cyc<32>` Fourier extraction of column `|0>` (`U(m)|0> = [u_00, u_10]`) from S1's
/// `80_exact3.wat` integer box (`XC3 / 16`): zero floating-point rounding!
pub fn s1_fourier_col0_cyc32(box_i32: &[[i32; 4]; 125], m: [usize; 3]) -> [Sc<32>; 2] {
    let i_cyc = Cyc::<32>::pow(16); // zeta_32^16 = i
    let mut u0 = Cyc::<32>::ZERO;
    let mut d0 = Cyc::<32>::ZERO;
    for dz in -2i32..=2 {
        for dy in -2i32..=2 {
            for dx in -2i32..=2 {
                let k = (((dz + 2) * 5 + (dy + 2)) * 5 + (dx + 2)) as usize;
                let s = box_i32[k];
                if s == [0, 0, 0, 0] {
                    continue;
                }
                let phase_exp = -((m[0] as i64) * (dx as i64)
                    + (m[1] as i64) * (dy as i64)
                    + (m[2] as i64) * (dz as i64));
                let ph = Cyc::<32>::pow(phase_exp);
                let mut ur = Cyc::<32>::ZERO;
                ur.c[0] = s[0] as i64;
                let mut ui = Cyc::<32>::ZERO;
                ui.c[0] = s[1] as i64;
                let u_val = ur.add(&ui.mul(&i_cyc));
                u0 = u0.add(&ph.mul(&u_val));

                let mut dr = Cyc::<32>::ZERO;
                dr.c[0] = s[2] as i64;
                let mut di = Cyc::<32>::ZERO;
                di.c[0] = s[3] as i64;
                let d_val = dr.add(&di.mul(&i_cyc));
                d0 = d0.add(&ph.mul(&d_val));
            }
        }
    }
    [Sc::new(4, u0), Sc::new(4, d0)]
}

/// Checks exact `Cyc<32>` equality of S1 `80_exact3.wat` Fourier column `|0>` against
/// `frame::<32>(32, m)|0>` across all `32^3 = 32,768` modes. Returns `(matched, total)`.
pub fn verify_all_32768_s1_exact(box_i32: &[[i32; 4]; 125]) -> (usize, usize) {
    let mut matched = 0usize;
    let mut total = 0usize;
    for m1 in 0..32 {
        for m2 in 0..32 {
            for m3 in 0..32 {
                total += 1;
                let col_s1 = s1_fourier_col0_cyc32(box_i32, [m1, m2, m3]);
                let f = frame::<32>(32, [m1, m2, m3]);
                let col_b2 = [Sc::new(f.e, f.m[0]), Sc::new(f.e, f.m[2])];
                if col_s1 == col_b2 {
                    matched += 1;
                }
            }
        }
    }
    (matched, total)
}

/// `f64` Fourier extraction of `U(m)` (`2x2` `Mx2F`) from S1's `|0>` and `|1>` 125-site boxes.
/// `sign = -1.0` is the staked convention `exp(-i (pi/32) m.dx)`; `sign = +1.0` is Plant P-B5.
pub fn s1_fourier_mx2f(
    box0: &[[f64; 4]; 125],
    box1: &[[f64; 4]; 125],
    m: [usize; 3],
    sign: f64,
) -> Mx2F {
    let eval_col = |b: &[[f64; 4]; 125]| -> [Cx; 2] {
        let mut u = (0.0, 0.0);
        let mut d = (0.0, 0.0);
        for dz in -2i32..=2 {
            for dy in -2i32..=2 {
                for dx in -2i32..=2 {
                    let k = (((dz + 2) * 5 + (dy + 2)) * 5 + (dx + 2)) as usize;
                    let s = b[k];
                    if s == [0.0, 0.0, 0.0, 0.0] {
                        continue;
                    }
                    let arg = sign
                        * (std::f64::consts::PI / 32.0)
                        * ((m[0] as f64) * (dx as f64)
                            + (m[1] as f64) * (dy as f64)
                            + (m[2] as f64) * (dz as f64));
                    let ph = (arg.cos(), arg.sin());
                    u = cadd(u, cmul(ph, (s[0], s[1])));
                    d = cadd(d, cmul(ph, (s[2], s[3])));
                }
            }
        }
        [u, d]
    };
    let c0 = eval_col(box0);
    let c1 = eval_col(box1);
    [[c0[0], c1[0]], [c0[1], c1[1]]]
}

/// Apply `2x2` `Mx2F` to a 1-qubit state `|psi>` and return `(bloch [<X>, <Y>, <Z>], [P(0), P(1)])`.
pub fn bloch_and_probs_1q(u: &Mx2F, psi: [Cx; 2]) -> ([f64; 3], [f64; 2]) {
    let a0 = cadd(cmul(u[0][0], psi[0]), cmul(u[0][1], psi[1]));
    let a1 = cadd(cmul(u[1][0], psi[0]), cmul(u[1][1], psi[1]));
    let p0 = cnorm2(a0);
    let p1 = cnorm2(a1);
    let cross = cmul(cconj(a0), a1);
    let bx = 2.0 * cross.0;
    let by = 2.0 * cross.1;
    let bz = p0 - p1;
    ([bx, by, bz], [p0, p1])
}

/// The 4 staked single-qubit probe states `{|0>, |1>, |+>, |+i>}`.
pub fn probe_states_1q() -> [(&'static str, [Cx; 2]); 4] {
    let h = std::f64::consts::FRAC_1_SQRT_2;
    [
        ("0", [(1.0, 0.0), (0.0, 0.0)]),
        ("1", [(0.0, 0.0), (1.0, 0.0)]),
        ("+", [(h, 0.0), (h, 0.0)]),
        ("+i", [(h, 0.0), (0.0, h)]),
    ]
}

/// The 6 staked two-qubit probe states `{|00>, |01>, |10>, |11>, |++>, |+0>}` in `|A, B>` order.
pub fn probe_states_2q() -> [(&'static str, [Cx; 4]); 6] {
    let h = std::f64::consts::FRAC_1_SQRT_2;
    [
        ("00", [(1.0, 0.0), (0.0, 0.0), (0.0, 0.0), (0.0, 0.0)]),
        ("01", [(0.0, 0.0), (1.0, 0.0), (0.0, 0.0), (0.0, 0.0)]),
        ("10", [(0.0, 0.0), (0.0, 0.0), (1.0, 0.0), (0.0, 0.0)]),
        ("11", [(0.0, 0.0), (0.0, 0.0), (0.0, 0.0), (1.0, 0.0)]),
        ("++", [(0.5, 0.0), (0.5, 0.0), (0.5, 0.0), (0.5, 0.0)]),
        ("+0", [(h, 0.0), (0.0, 0.0), (h, 0.0), (0.0, 0.0)]),
    ]
}

/// Apply `Mx4F` to a 2-qubit state `|psi>`, rotate into measurement basis `basis`
/// (`0 = Z`, `1 = X` via `H (x) H`, `2 = Y` via `(H S^dag) (x) (H S^dag)`), and return
/// `[P(00), P(01), P(10), P(11)]` in `|A, B>` order.
pub fn probs_2q_in_basis(u: &Mx4F, psi: [Cx; 4], basis: u8) -> [f64; 4] {
    let mut v = [(0.0, 0.0); 4];
    for r in 0..4 {
        let mut acc = (0.0, 0.0);
        for c in 0..4 {
            acc = cadd(acc, cmul(u[r][c], psi[c]));
        }
        v[r] = acc;
    }
    let h = std::f64::consts::FRAC_1_SQRT_2;
    let rot1: Mx2F = match basis {
        0 => [[(1.0, 0.0), (0.0, 0.0)], [(0.0, 0.0), (1.0, 0.0)]],
        1 => [[(h, 0.0), (h, 0.0)], [(h, 0.0), (-h, 0.0)]],
        _ => [[(h, 0.0), (0.0, -h)], [(h, 0.0), (0.0, h)]], // H * S^dag
    };
    let mut w = [(0.0, 0.0); 4];
    for r1 in 0..2 {
        for r2 in 0..2 {
            let r = 2 * r1 + r2;
            let mut acc = (0.0, 0.0);
            for c1 in 0..2 {
                for c2 in 0..2 {
                    let c = 2 * c1 + c2;
                    let m = cmul(rot1[r1][c1], rot1[r2][c2]);
                    acc = cadd(acc, cmul(m, v[c]));
                }
            }
            w[r] = acc;
        }
    }
    [cnorm2(w[0]), cnorm2(w[1]), cnorm2(w[2]), cnorm2(w[3])]
}

/// Exact `U_read(e_3, pi/4) = (I (x) y) K(pi/4) (I (x) y^dag)` in `Mx4<32>` (`B2_BRIDGE_STAKE.md`).
pub fn u_read_e3_pi4_exact(sched: &ExactSchedules) -> Mx4<32> {
    let iy = Mx4::kron(&sched.id, &sched.y);
    let iyi = Mx4::kron(&sched.id, &sched.yi);
    iy.mul(&sched.k_pi4).mul(&iyi)
}

// ============================================================================
// S1R bit-exact beat-0 mirror (`a0_read1r.wat`, `SPEC_S1R.md` §1-2)
// ============================================================================

/// Generates `TABLE1R` matching `SPEC_S1R.md` §2 (`G[c-1][m] = 1.0 - cos(c * k_m)`).
pub fn s1r_table() -> [[f64; 16]; 2] {
    let mut g = [[0.0f64; 16]; 2];
    for c in 1..=2 {
        for m in 0..16 {
            let k = (2.0 * std::f64::consts::PI * (m as f64 + 0.5)) / 16.0;
            g[c - 1][m] = 1.0 - (c as f64 * k).cos();
        }
    }
    g
}

/// Bit-exact mirror of `r1_init(t_horizon, place, flags); r1_frame(1)` (`a0_read1r.wat`).
/// Returns `(FLAV1R 4096 modes, FNV-1a 64 digest matching r1_digest())`.
pub fn s1r_beat0(t_horizon: u32, place: u32, flags: u32) -> (Vec<[f64; 3]>, u64) {
    let n0 = s1r_n0();
    let tbl = s1r_table();
    let tf = t_horizon as f64;
    let x = 0.0f64; // beat t = 0 => x = 0.0 (with or without flag bit 0)
    let skip = (flags >> 1) & 1;
    let delta = (2.0 / tf) * (1.0 + x);
    let h = (2.0 / tf) * (1.5 - x);
    let e = (1.0 - 0.5 * h) / (1.0 + 0.5 * h);

    // Axis schedule packed as in a0_read1r.wat: 0x21262464; size-2 mask: 0x1084.
    let sched_axes: u32 = 0x2126_2464;
    let size2_mask: u32 = 0x1084;

    let mut flav = vec![[n0, 0.0, 0.5]; 4096];
    for i in 0..4096usize {
        let mut f0 = flav[i][0];
        let mut f1 = flav[i][1];
        let mut f2 = flav[i][2];
        for s in 0..=15u32 {
            if s == place && skip == 0 {
                let d = f0 * n0 + f2 * 0.5;
                let p0 = n0 * d;
                let p2 = 0.5 * d;
                f0 = p0 + e * (f0 - p0);
                f1 = e * f1;
                f2 = p2 + e * (f2 - p2);
            }
            if s == 15 {
                break;
            }
            let axis = ((sched_axes >> (2 * s)) & 3) as usize;
            let c1 = ((size2_mask >> s) & 1) as usize;
            let m = (i >> (4 * axis)) & 15;
            let u = 0.5 * (delta * tbl[c1][m]);
            let q = u * u;
            let w = 1.0 + q;
            let cc = (1.0 - q) / w;
            let ss = (u + u) / w;
            let nf0 = cc * f0 - ss * f1;
            f1 = ss * f0 + cc * f1;
            f0 = nf0;
        }
        flav[i] = [f0, f1, f2];
    }

    let mut hash = FNV_OFFSET;
    for f in &flav {
        for &v in f {
            hash = fnv1a_update(hash, &v.to_bits().to_le_bytes());
        }
    }
    (flav, hash)
}

/// Empirical S1R keep & coupling estimator from `B2_BRIDGE_STAKE.md` §Encoding E.2:
/// `e_meas = (sum_i f_read_perp . f_unread_perp) / (sum_i ||f_unread_perp||^2)`,
/// `g_meas = 0.5 * arccos(e_meas)`.
pub fn s1r_measure_e_and_g(f_unread: &[[f64; 3]], f_read: &[[f64; 3]]) -> (f64, f64) {
    let n = s1r_axis();
    let dot = |a: [f64; 3], b: [f64; 3]| a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    let perp = |v: [f64; 3]| {
        let d = dot(n, v);
        [v[0] - d * n[0], v[1] - d * n[1], v[2] - d * n[2]]
    };
    let mut num = 0.0f64;
    let mut den = 0.0f64;
    for (fu, fr) in f_unread.iter().zip(f_read.iter()) {
        let pu = perp(*fu);
        let pr = perp(*fr);
        num += dot(pr, pu);
        den += dot(pu, pu);
    }
    let e_meas = num / den;
    let g_meas = 0.5 * e_meas.clamp(-1.0, 1.0).acos();
    (e_meas, g_meas)
}

/// Max Euclidean error across all `4,096` modes between S1R's post-read `f_read(i)` and the
/// reduced Kraus trace `Bloch(Tr_B[U_read(axis, g) (rho(f_unread(i)) (x) |0><0|_B) U_read^dag])`.
pub fn s1r_channel_max_err(f_unread: &[[f64; 3]], f_read: &[[f64; 3]], axis: [f64; 3], g: f64) -> f64 {
    let u = u_read_f64(axis, [1.0, 0.0, 0.0], g);
    let mut max_e = 0.0f64;
    for (fu, fr) in f_unread.iter().zip(f_read.iter()) {
        let fb = trace_out_b_bloch(&u, *fu);
        let d = ((fr[0] - fb[0]).powi(2) + (fr[1] - fb[1]).powi(2) + (fr[2] - fb[2]).powi(2)).sqrt();
        if d > max_e {
            max_e = d;
        }
    }
    max_e
}

/// Analytical S1R coupling at beat `t = 0`: `g_S1R(T, 0) = arctan(sqrt(3 / (2 T)))`.
pub fn g_s1r_analytic(t_horizon: u32) -> f64 {
    (3.0f64 / (2.0 * t_horizon as f64)).sqrt().atan()
}

/// Gate B6 check: axis norm, `R_y(pi/3) s_3 R_y(-pi/3) = n_S1R . s`, and Kraus trace vs `Read.read`
/// on `{|0>, |1>, |+>, |+i>}` at `g = g_S1R(16, 0)` with configurable `axis` (`s1r_axis()` for B6,
/// `[0.0, 0.0, 1.0]` for Plant P-B6).
pub fn gate_b6_check(axis: [f64; 3]) -> (f64, f64, f64) {
    let n = s1r_axis();
    let norm_err = (n[0] * n[0] + n[1] * n[1] + n[2] * n[2] - 1.0).abs();

    // R_y(pi/3) s_3 R_y(-pi/3) = sin(pi/3) s_1 + cos(pi/3) s_3
    let th = std::f64::consts::FRAC_PI_3;
    let c = (0.5 * th).cos();
    let s = (0.5 * th).sin();
    let ry: Mx2F = [[(c, 0.0), (-s, 0.0)], [(s, 0.0), (c, 0.0)]];
    let rym: Mx2F = [[(c, 0.0), (s, 0.0)], [(-s, 0.0), (c, 0.0)]];
    let s3: Mx2F = [[(1.0, 0.0), (0.0, 0.0)], [(0.0, 0.0), (-1.0, 0.0)]];
    let mul2 = |a: &Mx2F, b: &Mx2F| -> Mx2F {
        [
            [
                cadd(cmul(a[0][0], b[0][0]), cmul(a[0][1], b[1][0])),
                cadd(cmul(a[0][0], b[0][1]), cmul(a[0][1], b[1][1])),
            ],
            [
                cadd(cmul(a[1][0], b[0][0]), cmul(a[1][1], b[1][0])),
                cadd(cmul(a[1][0], b[0][1]), cmul(a[1][1], b[1][1])),
            ],
        ]
    };
    let conj = mul2(&mul2(&ry, &s3), &rym);
    let target: Mx2F = [[(n[2], 0.0), (n[0], -n[1])], [(n[0], n[1]), (-n[2], 0.0)]];
    let mut rot_err = 0.0f64;
    for r in 0..2 {
        for c_idx in 0..2 {
            let d = ((conj[r][c_idx].0 - target[r][c_idx].0).powi(2)
                + (conj[r][c_idx].1 - target[r][c_idx].1).powi(2))
            .sqrt();
            if d > rot_err {
                rot_err = d;
            }
        }
    }

    let g = g_s1r_analytic(16);
    let e = (2.0 * 16.0 - 3.0) / (2.0 * 16.0 + 3.0);
    let u = u_read_f64(axis, [1.0, 0.0, 0.0], g);
    let probes = [[0.0, 0.0, 1.0], [0.0, 0.0, -1.0], [1.0, 0.0, 0.0], [0.0, 1.0, 0.0]];
    let mut kraus_err = 0.0f64;
    for v in probes {
        let fk = trace_out_b_bloch(&u, v);
        let fr = read_bloch(n, e, v);
        let d = ((fk[0] - fr[0]).powi(2) + (fk[1] - fr[1]).powi(2) + (fk[2] - fr[2]).powi(2)).sqrt();
        if d > kraus_err {
            kraus_err = d;
        }
    }
    (norm_err, rot_err, kraus_err)
}

/// Evaluates B2 Arm S metrics `(m(g), C_max(K(g)), max_{f in {a,x,y,c}} ||W_S(f) - C(f)||_2)`
/// at a derived S1R coupling `g`.
pub fn eval_arm_s_at_derived_g(g: f64, sched: &ExactSchedules) -> (usize, f64, f64) {
    let m = m_of_g(g);
    let (_, _, _, cmax_k) = mx4f_makhlin_cmax(&k_f64(g));
    let sf = FloatSchedules::build(g, m, sched);
    let ca = Mx4::controlled_target(&sched.a).to_f64();
    let cx = Mx4::controlled_target(&sched.x).to_f64();
    let cy = Mx4::controlled_target(&sched.y).to_f64();
    let cc = Mx4::controlled_target(&sched.c).to_f64();
    let ea = mx4f_op_norm_diff(&sf.wa, &ca);
    let ex = mx4f_op_norm_diff(&sf.wx, &cx);
    let ey = mx4f_op_norm_diff(&sf.wy, &cy);
    let ec = mx4f_op_norm_diff(&sf.wc, &cc);
    let max_w_err = ea.max(ex).max(ey).max(ec);
    (m, cmax_k, max_w_err)
}

/// Exact `G_1` frames in `Mx<32>` and `Mx2F`.
pub fn g1_frames_exact() -> Vec<(&'static str, [usize; 3], Mx<32>, Mx2F)> {
    G1_MODES
        .iter()
        .map(|&(name, m)| {
            let u = frame::<32>(32, m);
            let uf = mx2f_from_exact(&u);
            (name, m, u, uf)
        })
        .collect()
}
