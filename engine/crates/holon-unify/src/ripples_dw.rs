//! Lane D-W's referee (`engine/kernel/SPEC_S1X_AMEND9.md`, frozen `71f3c7ad`): the coherent recursion with multipliers (W-1) and the
//! walker's law and moments (W-2), in the contract's operation order, std only. The kernel fragment `src/d9_doublex.wat` and the
//! device unit `sxdw` are held to these bits.
use crate::ripples_c::{m2mul, tree, M2, M2_ZERO};
use crate::ripples_d::{global_of, kernel_table, local_of, weight, Table};

/// `TBLP` (section 2): `KTAB` rule 0 with every f64 of frame orientation 0 multiplied by `0.999`; orientations 1 and 2 unchanged.
pub fn planted_table() -> Table {
    let mut t = kernel_table(0);
    for s in 0..18 {
        for i in 0..2 {
            for j in 0..2 {
                t[0][s][i][j] = (t[0][s][i][j].0 * 0.999, t[0][s][i][j].1 * 0.999);
            }
        }
    }
    t
}
pub fn table_of(t: u32) -> Table {
    match t {
        0 => kernel_table(0),
        1 => kernel_table(1),
        _ => planted_table(),
    }
}

/// One built amplitude `A_f` on its cube `|D_a| <= big_h`, side `side`, index `(D0 + H) + side ((D1 + H) + side (D2 + H))`.
#[derive(Clone)]
pub struct Amp {
    pub big_h: i64,
    pub side: i64,
    pub a: Vec<M2>,
}
impl Amp {
    pub fn at(&self, d: [i64; 3]) -> Option<usize> {
        if d.iter().any(|v| v.abs() > self.big_h) {
            return None;
        }
        let (h, s) = (self.big_h, self.side);
        Some(((d[0] + h) + s * ((d[1] + h) + s * (d[2] + h))) as usize)
    }
    pub fn coords(&self, k: usize) -> [i64; 3] {
        let (s, h) = (self.side as usize, self.big_h);
        [(k % s) as i64 - h, ((k / s) % s) as i64 - h, (k / (s * s)) as i64 - h]
    }
}

/// The orientation of frame `f` (1-based): `(r0 + f - 1) mod 3`.
pub fn orient(r0: usize, f: usize) -> usize {
    (r0 + f - 1) % 3
}

/// `A_1`: zero, then the table's 18 slots of frame `r_1` at `D = m_1 d`.
pub fn first(t: &Table, m1: i64, r0: usize, pad: i64) -> Amp {
    let big_h = m1 + pad;
    let side = 2 * big_h + 1;
    let mut amp = Amp { big_h, side, a: vec![M2_ZERO; (side * side * side) as usize] };
    let r = orient(r0, 1);
    for idx in 0..18 {
        let d = global_of(r, local_of(idx));
        let k = amp.at([m1 * d[0], m1 * d[1], m1 * d[2]]).unwrap();
        amp.a[k] = t[r][idx];
    }
    amp
}

/// The site leaf (section 2): the 18 gathered sources (zero where outside), each multiplied on the left by its table entry, the 8
/// components each the bound tree over the slots.
pub fn site(t: &Table, prev: &Amp, f: usize, mf: i64, r0: usize, d: [i64; 3]) -> M2 {
    let r = orient(r0, f);
    let mut prods = [M2_ZERO; 18];
    for idx in 0..18 {
        let dd = global_of(r, local_of(idx));
        let src = [d[0] - mf * dd[0], d[1] - mf * dd[1], d[2] - mf * dd[2]];
        let g = match prev.at(src) {
            Some(k) => prev.a[k],
            None => M2_ZERO,
        };
        prods[idx] = m2mul(&t[r][idx], &g);
    }
    let mut out = M2_ZERO;
    for i in 0..2 {
        for j in 0..2 {
            let re: Vec<f64> = prods.iter().map(|p| p[i][j].0).collect();
            let im: Vec<f64> = prods.iter().map(|p| p[i][j].1).collect();
            out[i][j] = (tree(&re), tree(&im));
        }
    }
    out
}

/// `A_1 .. A_F` for the multipliers `mults` (`mults[f - 1] = m_f`), start orientation `r0`, pad `pad`.
pub fn build(t: &Table, mults: &[i64], r0: usize, pad: i64, big_f: usize) -> Vec<Amp> {
    let mut v = vec![first(t, mults[0], r0, pad)];
    let mut h = mults[0];
    for f in 2..=big_f {
        h += mults[f - 1];
        let big_h = h + pad;
        let side = 2 * big_h + 1;
        let mut amp = Amp { big_h, side, a: vec![M2_ZERO; (side * side * side) as usize] };
        let prev = &v[f - 2];
        for k in 0..amp.a.len() {
            let d = amp.coords(k);
            amp.a[k] = site(t, prev, f, mults[f - 1], r0, d);
        }
        v.push(amp);
    }
    v
}

/// The terms leaf (section 3): `[U, T1, T2, T3, TL, TB]` of one site.
pub fn terms(m: &M2, d: [i64; 3], ydiv: f64, l: f64, reach: i64) -> [f64; 6] {
    let p = weight(m);
    let y: Vec<f64> = d.iter().map(|x| x.abs() as f64 / ydiv).collect();
    let g: Vec<f64> = d.iter().map(|x| 1.0 - x.abs() as f64 / l).collect();
    let beyond = d.iter().any(|x| x.abs() > reach);
    [
        p,
        p * ((y[0] + y[1]) + y[2]),
        p * (((y[0] * y[1]) + (y[0] * y[2])) + (y[1] * y[2])),
        p * ((y[0] * y[1]) * y[2]),
        p * ((g[0] * g[1]) * g[2]),
        if beyond { p } else { 0.0 },
    ]
}

/// The six trees over sites `[lo, lo + n)` of a built amplitude.
pub fn moments(amp: &Amp, lo: usize, n: usize, ydiv: f64, l: f64, reach: i64) -> [f64; 6] {
    let mut cols: [Vec<f64>; 6] = Default::default();
    for k in lo..lo + n {
        let tm = terms(&amp.a[k], amp.coords(k), ydiv, l, reach);
        for c in 0..6 {
            cols[c].push(tm[c]);
        }
    }
    [0, 1, 2, 3, 4, 5].map(|c| tree(&cols[c]))
}

/// The cube of `A_(F + 1)` from the built `A_F` (its sides), for `moments_next`.
pub fn next_cube(prev: &Amp, mf: i64, pad: i64) -> Amp {
    let big_h = prev.big_h - pad + mf + pad;
    let side = 2 * big_h + 1;
    Amp { big_h, side, a: Vec::new() }
}
/// The six trees over sites `[lo, lo + n)` of `A_(F + 1)`, each site formed from the built `A_F` and not stored.
pub fn moments_next(t: &Table, prev: &Amp, f_next: usize, mf: i64, r0: usize, pad: i64, lo: usize, n: usize, ydiv: f64, l: f64, reach: i64) -> [f64; 6] {
    let cube = next_cube(prev, mf, pad);
    let mut cols: [Vec<f64>; 6] = Default::default();
    for k in lo..lo + n {
        let d = cube.coords(k);
        let m = site(t, prev, f_next, mf, r0, d);
        let tm = terms(&m, d, ydiv, l, reach);
        for c in 0..6 {
            cols[c].push(tm[c]);
        }
    }
    [0, 1, 2, 3, 4, 5].map(|c| tree(&cols[c]))
}

/// FNV-1a 64 over each f64's little-endian bytes, in component then index order.
pub fn digest(amp: &Amp) -> u64 {
    let mut h: u64 = 0xcbf29ce484222325;
    for m in &amp.a {
        for i in 0..2 {
            for j in 0..2 {
                for v in [m[i][j].0, m[i][j].1] {
                    for b in v.to_bits().to_le_bytes() {
                        h ^= b as u64;
                        h = h.wrapping_mul(0x100000001b3);
                    }
                }
            }
        }
    }
    h
}
