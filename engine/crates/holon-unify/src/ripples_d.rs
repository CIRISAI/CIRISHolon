//! SPEC_S1X amendment 7, lane D (the digit lane) for RIPPLES-2: the bound referee.
//!
//! The frame's position-space kernel `A_r(d)` from `walk3.rs`'s five sub-steps (exact in f64: dyadic entries with
//! denominators at most 8), the digit sum over `18^j` strings, the control's coherent kernels, the carrier's spectrum
//! and the outcomes. Generic over [`crate::ripples_c::Tx`].
use crate::ripples_c::{cadd, cmul, cnorm2, m2mul, mat_of_q, planted, sc_int, sinc2, tree, w2_iso, Tx, C, M2, M2_ZERO, W_GAUSS_L1, W_SHARP};

/// The sub-step lists of `Walk3::step`, `(axis, hop in half-cells)`, frames `r = 0, 1, 2`.
pub const FRAMES: [[(usize, i64); 5]; 3] = [
    [(0, 1), (1, 1), (2, 2), (1, 1), (0, 1)],
    [(1, 1), (2, 1), (0, 2), (2, 1), (1, 1)],
    [(2, 1), (0, 1), (1, 2), (0, 1), (2, 1)],
];
/// The frame's axes `(a, b, c)`: the first, second and double-hop sub-steps' axes.
pub fn axes(r: usize) -> [usize; 3] {
    [FRAMES[r][0].0, FRAMES[r][1].0, FRAMES[r][2].0]
}
/// `P_a^s` (`s = +1` or `-1`) in Gaussian integers scaled by 2: `(re, im)`.
fn proj2(a: usize, s: i64, conj1: bool) -> [[(i64, i64); 2]; 2] {
    match a {
        0 => [[(1, 0), (s, 0)], [(s, 0), (1, 0)]],
        1 => {
            let t = if conj1 { -s } else { s };
            [[(1, 0), (0, -t)], [(0, t), (1, 0)]]
        }
        _ => {
            if s > 0 { [[(2, 0), (0, 0)], [(0, 0), (0, 0)]] } else { [[(0, 0), (0, 0)], [(0, 0), (2, 0)]] }
        }
    }
}
fn proj_f(a: usize, s: i64, conj1: bool) -> M2 {
    let p = proj2(a, s, conj1);
    let mut o = M2_ZERO;
    for i in 0..2 {
        for j in 0..2 {
            o[i][j] = (p[i][j].0 as f64 * 0.5, p[i][j].1 as f64 * 0.5);
        }
    }
    o
}
/// The table index of a frame-local displacement `(d_a, d_b, d_c)`, `d_c = +-1`.
pub fn index_of(dl: [i64; 3]) -> usize {
    let e = if dl[2] > 0 { 1 } else { 0 };
    (9 * e + 3 * (dl[0] + 1) + (dl[1] + 1)) as usize
}
pub fn local_of(idx: usize) -> [i64; 3] {
    let e = idx / 9;
    let rem = idx % 9;
    [(rem / 3) as i64 - 1, (rem % 3) as i64 - 1, if e == 1 { 1 } else { -1 }]
}
/// Frame-local to global displacement.
pub fn global_of(r: usize, dl: [i64; 3]) -> [i64; 3] {
    let ax = axes(r);
    let mut d = [0i64; 3];
    for i in 0..3 {
        d[ax[i]] = dl[i];
    }
    d
}

/// The 32 strings of frame `r`: `(displacement in cells, frame-local, global)`, the product as an f64 matrix.
fn strings(r: usize, flip: bool, conj1: bool) -> Vec<([i64; 3], M2)> {
    let st = FRAMES[r];
    let mut out = Vec::with_capacity(32);
    for sbits in 0..32u32 {
        let mut m: M2 = [[(1.0, 0.0), (0.0, 0.0)], [(0.0, 0.0), (1.0, 0.0)]];
        let mut disp = [0i64; 3];
        for (i, &(ax, n)) in st.iter().enumerate() {
            let s: i64 = if sbits >> i & 1 == 0 { 1 } else { -1 };
            m = m2mul(&proj_f(ax, s, conj1), &m);
            let hop = if flip && i == 0 { -s * n } else { s * n };
            disp[ax] += hop;
        }
        let ax = axes(r);
        let dl = [disp[ax[0]] / 2, disp[ax[1]] / 2, disp[ax[2]] / 2];
        out.push((dl, m));
    }
    out
}
pub type Table = [[M2; 18]; 3];
/// `KBLD` (and, unplanted, `KTAB` rule 0's values): the kernel built in f64. `flip` is G-KERNEL-P.
pub fn kernel_build(flip: bool) -> Table {
    build(flip, false)
}
fn build(flip: bool, conj1: bool) -> Table {
    let mut t = [[M2_ZERO; 18]; 3];
    for r in 0..3 {
        for (dl, m) in strings(r, flip, conj1) {
            if dl[2] == 0 || dl[0].abs() > 1 || dl[1].abs() > 1 {
                panic!("kernel_build: displacement {dl:?} outside the 18 slots");
            }
            let idx = index_of(dl);
            for i in 0..2 {
                for j in 0..2 {
                    t[r][idx][i][j] = cadd(t[r][idx][i][j], m[i][j]);
                }
            }
        }
    }
    t
}
/// The mover rule: `A(1, 1, 1) = I`, every other entry `0`, for every `r`.
pub fn mover_table() -> Table {
    let mut t = [[M2_ZERO; 18]; 3];
    for r in 0..3 {
        t[r][index_of([1, 1, 1])] = [[(1.0, 0.0), (0.0, 0.0)], [(0.0, 0.0), (1.0, 0.0)]];
    }
    t
}
/// `KTAB`'s rule (0 the walk, 1 the mover), as `pind.rs` writes it; XD-P2 conjugates `P_1`.
pub fn kernel_table(rule: u32) -> Table {
    if rule == 1 {
        return mover_table();
    }
    build(false, planted("XD-P2"))
}
/// The exact build: Gaussian integers scaled by 8.
pub fn kernel_exact() -> [[[[(i64, i64); 2]; 2]; 18]; 3] {
    let mut t = [[[[(0i64, 0i64); 2]; 2]; 18]; 3];
    for r in 0..3 {
        let st = FRAMES[r];
        for sbits in 0..32u32 {
            let mut m = [[(2i64, 0i64), (0, 0)], [(0, 0), (2, 0)]]; // I scaled by 2
            let mut disp = [0i64; 3];
            for (i, &(ax, n)) in st.iter().enumerate() {
                let s: i64 = if sbits >> i & 1 == 0 { 1 } else { -1 };
                let p = proj2(ax, s, false);
                let mut o = [[(0i64, 0i64); 2]; 2];
                for a in 0..2 {
                    for b in 0..2 {
                        let mut acc = (0i64, 0i64);
                        for k in 0..2 {
                            let (x, y) = (p[a][k], m[k][b]);
                            acc = (acc.0 + x.0 * y.0 - x.1 * y.1, acc.1 + x.0 * y.1 + x.1 * y.0);
                        }
                        o[a][b] = acc;
                    }
                }
                m = o;
                disp[ax] += s * n;
            }
            // m is A * 2^6; scale 8 is m / 8
            let ax = axes(r);
            let dl = [disp[ax[0]] / 2, disp[ax[1]] / 2, disp[ax[2]] / 2];
            let idx = index_of(dl);
            for a in 0..2 {
                for b in 0..2 {
                    assert!(m[a][b].0 % 8 == 0 && m[a][b].1 % 8 == 0, "kernel_exact: not dyadic over 8");
                    t[r][idx][a][b].0 += m[a][b].0 / 8;
                    t[r][idx][a][b].1 += m[a][b].1 / 8;
                }
            }
        }
    }
    t
}
/// `U_A(q)` of frame `r` from a table, and lane M's `mat_of_q(frame(o_r, q))` beside it.
pub fn ucheck<T: Tx>(tx: &T, t: &Table, r: usize, q: [f64; 3]) -> (M2, M2) {
    let sc: Vec<(f64, f64)> = (0..3).map(|a| tx.sincos(q[a])).collect();
    let mut parts: [[Vec<f64>; 4]; 2] = Default::default();
    for idx in 0..18 {
        let d = global_of(r, local_of(idx));
        let mut ph: Option<C> = None;
        for a in 0..3 {
            if d[a] == 0 {
                continue;
            }
            let f = (sc[a].1, if d[a] > 0 { -sc[a].0 } else { sc[a].0 });
            ph = Some(match ph {
                None => f,
                Some(p) => cmul(p, f),
            });
        }
        let ph = ph.expect("every slot has d_c != 0");
        for i in 0..2 {
            for j in 0..2 {
                let z = cmul(t[r][idx][i][j], ph);
                parts[0][2 * i + j].push(z.0);
                parts[1][2 * i + j].push(z.1);
            }
        }
    }
    let mut u = M2_ZERO;
    for i in 0..2 {
        for j in 0..2 {
            u[i][j] = (tree(&parts[0][2 * i + j]), tree(&parts[1][2 * i + j]));
        }
    }
    let o = axes(r);
    let f = crate::ripples_c::frame(tx, o, q);
    (u, mat_of_q(f))
}

/// `Tr[M (I/2) M^dagger] = 0.5 * ((|M00|^2 + |M01|^2) + (|M10|^2 + |M11|^2))`.
pub fn weight(m: &M2) -> f64 {
    0.5 * ((cnorm2(m[0][0]) + cnorm2(m[0][1])) + (cnorm2(m[1][0]) + cnorm2(m[1][1])))
}
/// The digit sum over strings `[s0, s0 + n)` of tier `j`: `(terms, w, largest |D_a|, weight beyond the block)` as
/// vectors of terms for the trees (the largest as an integer).
pub fn dsum_terms(t: &Table, j: u32, base: i64, s0: u64, n: u64) -> (Vec<f64>, Vec<f64>, i64, Vec<f64>) {
    let l = 3i64.pow(j);
    let lf = l as f64;
    let half = (l - 1) / 2;
    let (mut terms, mut ws, mut big, mut beyond) = (Vec::new(), Vec::new(), 0i64, Vec::new());
    for s in s0..s0 + n {
        let mut x = s;
        let mut m = M2_ZERO;
        let mut dd = [0i64; 3];
        let mut mult = 1i64;
        for fr in 0..j as usize {
            let c = (x % 18) as usize;
            x /= 18;
            let r = fr % 3;
            let a = t[r][c];
            m = if fr == 0 { a } else if planted("XD-P1") { m2mul(&m, &a) } else { m2mul(&a, &m) };
            let d = global_of(r, local_of(c));
            for k in 0..3 {
                dd[k] += mult * d[k];
            }
            mult *= base;
        }
        let w = weight(&m);
        let f: Vec<f64> = (0..3)
            .map(|k| {
                if planted("G-MOVER-P") {
                    (lf - dd[k].abs() as f64 + 1.0) / lf
                } else {
                    1.0 - dd[k].abs() as f64 / lf
                }
            })
            .collect();
        terms.push(w * ((f[0] * f[1]) * f[2]));
        ws.push(w);
        for k in 0..3 {
            big = big.max(dd[k].abs());
        }
        beyond.push(if dd.iter().any(|v| v.abs() > half) { w } else { 0.0 });
    }
    (terms, ws, big, beyond)
}
/// `p_j = 1 - S`.
pub fn leak(t: &Table, j: u32, base: i64) -> f64 {
    let n = 18u64.pow(j);
    let (terms, _, _, _) = dsum_terms(t, j, base, 0, n);
    1.0 - tree(&terms)
}

/// The control's coherent kernel `A^(n)` on the cube `|D_a| <= n`, index `(D0 + n) + (2n + 1)((D1 + n) + (2n + 1)(D2 + n))`.
pub fn coherent(t: &Table, n: usize) -> Vec<M2> {
    let side = |k: usize| 2 * k + 1;
    let at = |k: usize, d: [i64; 3]| -> Option<usize> {
        let kk = k as i64;
        if d.iter().any(|v| v.abs() > kk) {
            return None;
        }
        let s = side(k) as i64;
        Some(((d[0] + kk) + s * ((d[1] + kk) + s * (d[2] + kk))) as usize)
    };
    let mut cur = vec![M2_ZERO; side(1).pow(3)];
    for idx in 0..18 {
        let d = global_of(0, local_of(idx));
        cur[at(1, d).unwrap()] = t[0][idx];
    }
    for step in 2..=n {
        let r = (step - 1) % 3;
        let s = side(step);
        let mut nxt = vec![M2_ZERO; s * s * s];
        for z in 0..s {
            for y in 0..s {
                for x in 0..s {
                    let dd = [x as i64 - step as i64, y as i64 - step as i64, z as i64 - step as i64];
                    let mut parts: [[Vec<f64>; 4]; 2] = Default::default();
                    for idx in 0..18 {
                        let d = global_of(r, local_of(idx));
                        let src = [dd[0] - d[0], dd[1] - d[1], dd[2] - d[2]];
                        let prod = match at(step - 1, src) {
                            Some(k) => m2mul(&t[r][idx], &cur[k]),
                            None => M2_ZERO,
                        };
                        for i in 0..2 {
                            for j in 0..2 {
                                parts[0][2 * i + j].push(prod[i][j].0);
                                parts[1][2 * i + j].push(prod[i][j].1);
                            }
                        }
                    }
                    let k = at(step, dd).unwrap();
                    for i in 0..2 {
                        for j in 0..2 {
                            nxt[k][i][j] = (tree(&parts[0][2 * i + j]), tree(&parts[1][2 * i + j]));
                        }
                    }
                }
            }
        }
        cur = nxt;
    }
    cur
}
/// `p^ctl = 1 - S`, `S` the tree over `D` of `w(D) prod_a (1 - |D_a| / l)`.
pub fn p_ctl(coh: &[M2], n: usize, l: i64) -> f64 {
    let s = 2 * n + 1;
    let lf = l as f64;
    let terms: Vec<f64> = (0..coh.len())
        .map(|k| {
            let d = [(k % s) as i64 - n as i64, ((k / s) % s) as i64 - n as i64, (k / (s * s)) as i64 - n as i64];
            let f: Vec<f64> = (0..3).map(|a| 1.0 - d[a].abs() as f64 / lf).collect();
            weight(&coh[k]) * ((f[0] * f[1]) * f[2])
        })
        .collect();
    1.0 - tree(&terms)
}

/// The window at `b k n`: `form` 0 lattice, 1 continuum.
pub fn w2_at<T: Tx>(tx: &T, win: u32, form: u32, b: f64, k: f64, nv: [f64; 3], xth: f64) -> f64 {
    let ka = [k * nv[0], k * nv[1], k * nv[2]];
    if win == W_SHARP {
        let f: Vec<f64> = (0..3)
            .map(|a| {
                if form == 1 {
                    sinc2(tx, (b * ka[a]) / 2.0)
                } else if ka[a] == 0.0 {
                    1.0
                } else {
                    let s1 = tx.sincos((b * ka[a]) / 2.0).0;
                    let s2 = tx.sincos(ka[a] / 2.0).0;
                    (s1 * s1) / ((b * b) * (s2 * s2))
                }
            })
            .collect();
        return (f[0] * f[1]) * f[2];
    }
    if win == W_GAUSS_L1 {
        let y = b * ((ka[0].abs() + ka[1].abs()) + ka[2].abs());
        return tx.exp(-(y * y));
    }
    let x = if form == 1 {
        b * k
    } else {
        let s: Vec<f64> = (0..3).map(|a| tx.sincos(ka[a] / 2.0).0).collect();
        b * ((4.0 * (s[0] * s[0]) + 4.0 * (s[1] * s[1])) + 4.0 * (s[2] * s[2])).sqrt()
    };
    w2_iso(tx, win, x, xth)
}
/// `(P(k n), Delta^2(k n))`: tiers `j0 .. j0 + q.len()`, `b_j = 3^j`; `plant_tier` (G-LADDER-P) gives that tier `3^(j+1)`.
pub fn spec<T: Tx>(tx: &T, win: u32, form: u32, q: &[f64], j0: u32, nw: f64, k: f64, nv: [f64; 3], xth: f64, two_pi2: f64, plant_tier: Option<u32>) -> (f64, f64) {
    let terms: Vec<f64> = q
        .iter()
        .enumerate()
        .map(|(i, &qj)| {
            let j = j0 + i as u32;
            let jb = if plant_tier == Some(j) { j + 1 } else { j };
            let b = crate::ripples_c::pow3i(jb);
            let b3 = (b * b) * b;
            qj * (b3 * w2_at(tx, win, form, b, k, nv, xth))
        })
        .collect();
    let p = nw * tree(&terms);
    (p, (((k * k) * k) * p) / two_pi2)
}

/// The draws (RIPPLES lanes ruling 2): `u = f64(splitmix::at(SEED, key) >> 11) * 2^-53`, the one SplitMix64.
pub const SEED: u64 = 0x5249_5050_4C45_5332;
pub use crate::splitmix::GAMMA;
pub fn key(rho: u64, j: u64, b: u64) -> u64 {
    (rho << 48) | (j << 40) | b
}
pub fn uniform(key: u64) -> f64 {
    ((crate::splitmix::at(SEED, key) >> 11) as i64 as f64) * f64::from_bits(((1023 - 53) as u64) << 52)
}
pub fn draw(key: u64, p: f64) -> bool {
    uniform(key) < p
}
/// `sc_int` re-exported for lane D's callers.
pub fn sc<T: Tx>(tx: &T, n: i64, nn: i64) -> (f64, f64) {
    sc_int(tx, n, nn)
}
