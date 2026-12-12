//! The referee of the read-on fragment of tier CELL (`engine/kernel/SPEC_CELL_ON.md`): the kept length of a flavour
//! vector under the turn and the read, the table with the read on, and the share of a cut. The same bits as
//! `kernel_cell_on.wasm`, written the other way. Section numbers are the specification's.

use crate::cell::{self, Sub, PI, TWO_PI};

pub const T0: f64 = 0.8660254037844386;
pub const T2: f64 = 0.5;

/// Section 1: the parameters the host writes.
#[derive(Clone, Copy, Debug)]
pub struct Par {
    pub delta: f64,
    pub keep: f64,
    pub a: f64,
    pub wc: f64,
    pub pw: [f64; 3],
    pub beats: usize,
    /// 0 a history; 1 held by the pump; 2 the fixed length `wc`
    pub kind: u32,
    /// 0 the turn and then the read; 1 the read and then the turn
    pub order: u32,
    /// 0 the band's vector; 1 the fixed vector `(0, 0, 1)`
    pub band: u32,
}

impl Par {
    fn check(&self) {
        assert!(self.kind <= 2 && self.order <= 1 && self.band <= 1, "cell_on: a parameter out of range");
        assert!(self.kind != 0 || (1..=65536).contains(&self.beats), "cell_on: beats out of range");
    }
}

/// Section 2: the beat's whole turn at a momentum.
pub fn phi(par: &Par, q: [f64; 3]) -> f64 {
    let mut p = 0.0;
    for a in 0..3 {
        let (_, c1) = cell::sincos(q[a]);
        let (_, c2) = cell::sincos(2.0 * q[a]);
        p = p + par.pw[a] * ((4.0 * (1.0 - c1)) + (1.0 - c2));
    }
    p
}

/// Section 3: the turn.
fn turn(f: [f64; 3], s: f64, c: f64, omc: f64) -> [f64; 3] {
    let d = T0 * f[0] + T2 * f[2];
    let x = [-(T2 * f[1]), T2 * f[0] - T0 * f[2], T0 * f[1]];
    let u = omc * d;
    [(c * f[0] + s * x[0]) + u * T0, c * f[1] + s * x[1], (c * f[2] + s * x[2]) + u * T2]
}

/// Section 3: the read.
fn read(f: [f64; 3], keep: f64) -> [f64; 3] {
    [keep * f[0], keep * f[1], f[2]]
}

/// Section 3: one beat.
fn beat(par: &Par, f: [f64; 3], s: f64, c: f64, omc: f64) -> [f64; 3] {
    if par.order == 0 {
        read(turn(f, s, c, omc), par.keep)
    } else {
        turn(read(f, par.keep), s, c, omc)
    }
}

/// Section 4: the kept length and the vector left at `FV`.
pub fn w(par: &Par, q: [f64; 3]) -> (f64, [f64; 3]) {
    par.check();
    if par.kind == 2 {
        return (par.wc, [0.0, 0.0, par.wc]);
    }
    let theta = par.delta * phi(par, q);
    let (s, c) = cell::sincos(theta);
    let omc = 1.0 - c;
    let f = if par.kind == 0 {
        let mut f = [0.0, 0.0, 1.0];
        for _ in 0..par.beats {
            f = beat(par, f, s, c, omc);
        }
        f
    } else {
        // m[i][j]: column j is one beat of e_j
        let cols = [beat(par, [1.0, 0.0, 0.0], s, c, omc), beat(par, [0.0, 1.0, 0.0], s, c, omc), beat(par, [0.0, 0.0, 1.0], s, c, omc)];
        let oma = 1.0 - par.a;
        let mut a = [[0.0f64; 3]; 3];
        for i in 0..3 {
            for j in 0..3 {
                a[i][j] = if i == j { 1.0 - oma * cols[j][i] } else { -(oma * cols[j][i]) };
            }
        }
        let det = (a[0][0] * (a[1][1] * a[2][2] - a[1][2] * a[2][1]) - a[0][1] * (a[1][0] * a[2][2] - a[1][2] * a[2][0]))
            + a[0][2] * (a[1][0] * a[2][1] - a[1][1] * a[2][0]);
        [
            (par.a * (a[0][1] * a[1][2] - a[0][2] * a[1][1])) / det,
            (par.a * (a[0][2] * a[1][0] - a[0][0] * a[1][2])) / det,
            (par.a * (a[0][0] * a[1][1] - a[0][1] * a[1][0])) / det,
        ]
    };
    (((f[0] * f[0] + f[1] * f[1]) + f[2] * f[2]).sqrt(), f)
}

/// Section 5: the table with the read on.
pub fn fill(par: &Par, prog: &[Sub], axis: usize, qb: f64, qc: f64, m: usize) -> Vec<[f64; 3]> {
    (0..m)
        .map(|j| {
            let q = (TWO_PI * (j as f64)) / (m as f64) - PI;
            let qv = cell::qvec(axis, q, qb, qc);
            let n = if par.band == 0 { cell::nhat(prog, qv).0 } else { [0.0, 0.0, 1.0] };
            let (wl, _) = w(par, qv);
            [wl * n[0], wl * n[1], wl * n[2]]
        })
        .collect()
}

/// The bound on `on_share`'s chain: 96 on the frozen tier, 192 on the fork (`kernel/SPEC_CELL_ON_AMEND1.md`, section 2).
pub static SHARE_MAX: std::sync::atomic::AtomicUsize = std::sync::atomic::AtomicUsize::new(96);

/// The fork's bounds: segments to 384 sites, chains to 192.
pub fn fork192() {
    cell::SEG_MAX.store(384, std::sync::atomic::Ordering::Relaxed);
    SHARE_MAX.store(192, std::sync::atomic::Ordering::Relaxed);
}

/// Section 6: the share of a cut from a table.
pub fn share(nt: &[[f64; 3]], l: usize) -> f64 {
    assert!((1..=SHARE_MAX.load(std::sync::atomic::Ordering::Relaxed)).contains(&l), "on_share: L out of range (the kernel executes unreachable)");
    cell::seg(nt, l) - 0.5 * cell::seg(nt, 2 * l)
}

/// Section 6: the Fourier points for the two segments.
pub fn points2(l: usize) -> usize {
    let mut m = 128;
    while m < 32 * l {
        m *= 2;
    }
    m
}

/// Section 6: the share of one cut.
pub fn scut(par: &Par, prog: &[Sub], axis: usize, qb: f64, qc: f64, lfac: f64, lcap: usize) -> f64 {
    let g = cell::gap(prog, axis, qb, qc);
    let l = cell::len(g, lfac, lcap);
    let m = points2(l);
    let nt = fill(par, prog, axis, qb, qc, m);
    share(&nt, l)
}

/// Section 6: the sum over rows `i0 .. i1` and columns `j0 .. j1` of a `g x g` grid.
#[allow(clippy::too_many_arguments)]
pub fn rows(par: &Par, prog: &[Sub], axis: usize, g: usize, lfac: f64, lcap: usize, i0: usize, i1: usize, j0: usize, j1: usize) -> f64 {
    let mut s = 0.0;
    for i in i0..i1 {
        let qb = (TWO_PI * (i as f64 + 0.5)) / (g as f64);
        for j in j0..j1 {
            let qc = (TWO_PI * (j as f64 + 0.5)) / (g as f64);
            s += scut(par, prog, axis, qb, qc, lfac, lcap);
        }
    }
    s
}

/// Section 6: the sum of the kept length over rows `i0 .. i1` of a `g x g x g` grid.
pub fn wsum(par: &Par, g: usize, i0: usize, i1: usize) -> f64 {
    let mut s = 0.0;
    let fg = g as f64;
    for i in i0..i1 {
        for j in 0..g {
            for k in 0..g {
                let q = [(TWO_PI * (i as f64 + 0.5)) / fg, (TWO_PI * (j as f64 + 0.5)) / fg, (TWO_PI * (k as f64 + 0.5)) / fg];
                s += w(par, q).0;
            }
        }
    }
    s
}
