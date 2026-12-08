//! SPEC_S1X section 6: the scripts (`pinx.rs` writes them, `gatex.mjs` feeds their bits), and the referee of the exports' bookkeeping
//! (`sx_init`, `sxm_lams`, `sxm_batch`, `sx_refusals`).
use super::record::{self, Out, NI, NO};
use super::trig::Mode;
use std::f64::consts::PI;

/// L1's generator, seed `0x5358_2026`, restarted for each script.
pub struct Gen(u64);
impl Gen {
    pub fn new() -> Gen {
        Gen(0x5358_2026)
    }
    pub fn g(&mut self) -> f64 {
        self.0 = self.0.wrapping_mul(6364136223846793005).wrapping_add(1442695040888963407);
        (self.0 >> 11) as f64 / 9007199254740992.0
    }
}
impl Default for Gen {
    fn default() -> Self {
        Gen::new()
    }
}

/// FNV-1a 64 (SPEC.md section 7) over the little-endian bytes of a sequence of f64.
pub fn fnv(vals: impl IntoIterator<Item = f64>) -> u64 {
    let mut h: u64 = 0xcbf29ce484222325;
    for v in vals {
        for b in v.to_bits().to_le_bytes() {
            h ^= b as u64;
            h = h.wrapping_mul(0x100000001b3);
        }
    }
    h
}

/// One batch call: `sxm_batch(f, recs.len())` on the LAMS in force.
#[derive(Clone, Debug)]
pub struct Batch {
    pub f: u32,
    pub recs: Vec<[f64; NI]>,
}

/// A script: the LAMS it declares (`sxm_lams(lams.len())`), its batches, and whether its outputs are pinned value by value or as
/// a digest with the first four records in full.
#[derive(Clone, Debug)]
pub struct Script {
    pub name: &'static str,
    pub lams: Vec<f64>,
    pub batches: Vec<Batch>,
    pub full: bool,
}

const R4: [f64; 4] = [1.0, 0.5, 1e-3, 1.0 + f64::EPSILON];

fn rec() -> [f64; NI] {
    [0.0; NI]
}

/// `mode`: for each function, 1024 records; `n` in `[-pi, pi]^3`, `r` from `R4`, `a = floor(3 g)`, `lambda = (g - 0.5) 0.7`, drawn in
/// that order for every record; then the function's own draws (fn 1 `p = floor(2 g)`; fn 10 `lam_start`, `lam_end` as `lambda`; fn
/// 11 `tau = floor(65 g)`; fn 13 `plus = floor(2 g)`). LAMS: 16 drawn strengths; fns 8 and 10 read all 16.
pub fn mode_script(fns: &[u32]) -> Script {
    let mut g = Gen::new();
    let lams: Vec<f64> = (0..16).map(|_| (g.g() - 0.5) * 0.7).collect();
    let mut batches = Vec::new();
    for &f in fns {
        let mut recs = Vec::new();
        for _ in 0..1024 {
            let mut r = rec();
            for i in 0..3 {
                r[i] = (2.0 * g.g() - 1.0) * PI;
            }
            r[3] = R4[(4.0 * g.g()).floor() as usize];
            let a = (3.0 * g.g()).floor();
            let lam = (g.g() - 0.5) * 0.7;
            if f != 1 && f != 3 && f != 4 && f != 5 {
                r[4] = a;
            }
            match f {
                1 => r[6] = (2.0 * g.g()).floor(),
                2 | 6 | 9 | 12 => r[5] = lam,
                8 => {
                    r[8] = 0.0;
                    r[9] = 16.0;
                }
                10 => {
                    r[6] = (g.g() - 0.5) * 0.7;
                    r[7] = (g.g() - 0.5) * 0.7;
                    r[8] = 0.0;
                    r[9] = 16.0;
                }
                11 => {
                    r[5] = lam;
                    r[6] = (65.0 * g.g()).floor();
                }
                13 => {
                    r[5] = lam;
                    r[6] = (2.0 * g.g()).floor();
                }
                _ => {}
            }
            recs.push(r);
        }
        batches.push(Batch { f, recs });
    }
    Script { name: "mode", lams, batches, full: false }
}

/// `edge`: for each function and axis `a`: `k` on the axis (`0.7 e_a`), on a face (`k_a` the double nearest `pi`, then nearest
/// `pi/2`, the other two `0.4`, `-0.9`), `1e-6 e_a`, `(pi - 1e-7) e_a`, `k = 0`; each at `lambda = 0` exactly and at `0.35`
/// (fn 1: `p = 0, 1`; fn 13: `plus = 1, 0`; fn 11 at `tau = 4`; fns 8 and 10 over LAMS `[0, 0.35, -0.2, 0.1]`).
pub fn edge_script(fns: &[u32]) -> Script {
    let lams = vec![0.0, 0.35, -0.2, 0.1];
    let mut batches = Vec::new();
    for &f in fns {
        let mut recs = Vec::new();
        for a in 0..3usize {
            let mut pts: Vec<[f64; 3]> = Vec::new();
            let mut e = [0.0; 3];
            e[a] = 0.7;
            pts.push(e);
            for ka in [PI, PI / 2.0] {
                let mut k = [0.0; 3];
                let (b, c) = ((a + 1) % 3, (a + 2) % 3);
                k[a] = ka;
                k[b] = 0.4;
                k[c] = -0.9;
                pts.push(k);
            }
            for x in [1e-6, PI - 1e-7] {
                let mut k = [0.0; 3];
                k[a] = x;
                pts.push(k);
            }
            pts.push([0.0; 3]);
            for k in pts {
                for (vi, lam) in [0.0, 0.35].into_iter().enumerate() {
                    let mut r = rec();
                    r[0..3].copy_from_slice(&k);
                    r[3] = 1.0;
                    if f != 1 && f != 3 && f != 4 && f != 5 {
                        r[4] = a as f64;
                    }
                    match f {
                        1 => r[6] = vi as f64,
                        2 | 6 | 9 | 12 | 20 => r[5] = lam,
                        21 => {
                            r[5] = lam;
                            r[6] = 4.0;
                        }
                        22 => {
                            r[7] = lam;
                            r[9] = 4.0;
                        }
                        8 => {
                            r[9] = 4.0;
                        }
                        10 => {
                            r[6] = lam;
                            r[7] = lam;
                            r[9] = 4.0;
                        }
                        11 => {
                            r[5] = lam;
                            r[6] = 4.0;
                        }
                        13 => {
                            r[5] = lam;
                            r[6] = 1.0 - vi as f64;
                        }
                        _ => {}
                    }
                    recs.push(r);
                }
            }
        }
        batches.push(Batch { f, recs });
    }
    Script { name: "edge", lams, batches, full: true }
}

pub const SCHED_LENS: [usize; 6] = [0, 1, 2, 16, 64, 256];

/// `schedule`: 8 drawn schedules (`lambda = (g - 0.5) 0.7`) of each length 0, 1, 2, 16, 64, 256, laid end to end in LAMS; per
/// schedule one record of each of fns 8, 10 (and 22 when held) at a drawn `k` (`[-pi, pi]^3`, `r = 1`) and `a = floor(3 g)`; fn 10
/// starts in the band of the schedule's first strength and reads against its last (`0` for the empty one); fn 11 with `tau` the
/// length and `eps` drawn (so `tau = 0` is the sudden step).
pub fn schedule_script(fns: &[u32]) -> Script {
    let mut g = Gen::new();
    let mut lams = Vec::new();
    let mut sch: Vec<(usize, usize, [f64; 3], f64, f64)> = Vec::new();
    for &len in SCHED_LENS.iter() {
        for _ in 0..8 {
            let off = lams.len();
            for _ in 0..len {
                lams.push((g.g() - 0.5) * 0.7);
            }
            let k = [(2.0 * g.g() - 1.0) * PI, (2.0 * g.g() - 1.0) * PI, (2.0 * g.g() - 1.0) * PI];
            let a = (3.0 * g.g()).floor();
            let eps = (g.g() - 0.5) * 0.7;
            sch.push((off, len, k, a, eps));
        }
    }
    let mut batches = Vec::new();
    for &f in fns {
        let mut recs = Vec::new();
        for &(off, len, k, a, eps) in &sch {
            let mut r = rec();
            r[0..3].copy_from_slice(&k);
            r[3] = 1.0;
            r[4] = a;
            match f {
                8 | 22 => {
                    r[8] = off as f64;
                    r[9] = len as f64;
                    if f == 22 {
                        r[6] = if len > 0 { lams[off] } else { 0.0 };
                        r[7] = if len > 0 { lams[off + len - 1] } else { eps };
                    }
                }
                10 => {
                    r[6] = if len > 0 { lams[off] } else { 0.0 };
                    r[7] = if len > 0 { lams[off + len - 1] } else { 0.0 };
                    r[8] = off as f64;
                    r[9] = len as f64;
                }
                11 => {
                    r[5] = eps;
                    r[6] = len as f64;
                }
                _ => continue,
            }
            recs.push(r);
        }
        if !recs.is_empty() {
            batches.push(Batch { f, recs });
        }
    }
    Script { name: "schedule", lams, batches, full: true }
}

/// The refuse script's record cases (section 6), for a function that reads `a`: a NaN momentum, `a = 3`, `a = 0.5`, `r = 1e3` (a
/// sine argument past 64), a LAMS range past `lams_n` (fns 8, 10, 22), `tau = 4097` (fn 11).
pub fn refuse_records(f: u32) -> Vec<[f64; NI]> {
    let base = || {
        let mut r = rec();
        r[0] = 0.5;
        r[1] = -0.25;
        r[2] = 0.125;
        r[3] = 1.0;
        r[4] = 1.0;
        r[5] = 0.1;
        if f == 11 {
            r[6] = 2.0;
        }
        if f == 21 {
            r[6] = 4.0;
        }
        if f == 8 || f == 10 || f == 22 {
            r[9] = 2.0;
        }
        r
    };
    let mut v = Vec::new();
    let mut r = base();
    r[1] = f64::NAN;
    v.push(r);
    let mut r = base();
    r[4] = 3.0;
    v.push(r);
    let mut r = base();
    r[4] = 0.5;
    v.push(r);
    let mut r = base();
    r[3] = 1e3;
    v.push(r);
    if f == 8 || f == 10 || f == 22 {
        let mut r = base();
        r[8] = 3.0;
        r[9] = 2.0;
        v.push(r);
    }
    if f == 11 {
        let mut r = base();
        r[6] = 4097.0;
        v.push(r);
    }
    v.push(base()); // one record that is not refused, so refused_records counts against a mix
    v
}

/// The exports' bookkeeping, as the kernel keeps it in its header (section 3).
#[derive(Clone, Debug, Default)]
pub struct Api {
    pub lams: Vec<f64>,
    pub staged: Vec<f64>,
    pub refusals: i32,
    pub refused_records: i32,
    pub last_fn: i32,
    pub last_count: i32,
}
impl Api {
    pub fn init() -> Api {
        Api { staged: vec![0.0; 4096], ..Default::default() }
    }
    /// `sxm_lams(n)`: the host has written `staged[0 .. n)`.
    pub fn sxm_lams(&mut self, n: i32) -> i32 {
        let ok = (0..=4096).contains(&n) && self.staged[..n as usize].iter().all(|x| x.is_finite() && x.abs() <= 1.0);
        if !ok {
            self.refusals += 1;
            return 0;
        }
        self.lams = self.staged[..n as usize].to_vec();
        1
    }
    pub fn sxm_batch(&mut self, mode: Mode, f: i32, recs: &[[f64; NI]]) -> (i32, Vec<Out>) {
        let count = recs.len() as i32;
        let known = f >= 0 && (record::FNS_M1.contains(&(f as u32)) || record::FNS_M2.contains(&(f as u32)) || record::FNS_A2.contains(&(f as u32)));
        if !known || !(1..=1024).contains(&count) {
            self.refusals += 1;
            return (-1, Vec::new());
        }
        let outs: Vec<Out> = recs.iter().map(|r| record::eval(mode, f as u32, r, &self.lams).unwrap()).collect();
        let nref = outs.iter().filter(|o| o[NO - 1] != 0.0).count() as i32;
        self.refused_records = nref;
        self.last_fn = f;
        self.last_count = count;
        (count - nref, outs)
    }
}

/// `amend2` (section 6): fns 20 and 21 at 256 drawn `(k, a, eps)` (`k` in `[-pi, pi]^3`, `r = 1`, `a = floor(3 g)`,
/// `eps = (g - 0.5) 1.5`), fn 21 over 64 beats; fn 22 on four alternating schedules of drawn spacing (`Delta = 1 + floor(32 g)`
/// beats, strength `eps` drawn, `N = 8, 7, 8, 7` boundaries: the `N - 1` intervals alternate `eps, 0, eps, ..`, the train starts in the
/// undriven band and is read against the band in force after boundary `N`), 16 drawn `(k, a)` each; fn 22 with an empty range
/// (`lam_start = 0`, `lam_end = eps`) at 64 drawn points, and fn 11 at `tau = 0` at the same points (G-TRAIN (a)).
pub fn amend2_script(fns: &[u32]) -> Script {
    let mut g = Gen::new();
    let draw_k = |g: &mut Gen| [(2.0 * g.g() - 1.0) * PI, (2.0 * g.g() - 1.0) * PI, (2.0 * g.g() - 1.0) * PI];
    let mut batches = Vec::new();
    let mut lams = Vec::new();
    for f in [20u32, 21] {
        let mut recs = Vec::new();
        for _ in 0..256 {
            let k = draw_k(&mut g);
            let mut r = rec();
            r[0..3].copy_from_slice(&k);
            r[3] = 1.0;
            r[4] = (3.0 * g.g()).floor();
            r[5] = (g.g() - 0.5) * 1.5;
            if f == 21 {
                r[6] = 64.0;
            }
            recs.push(r);
        }
        if fns.contains(&f) {
            batches.push(Batch { f, recs });
        }
    }
    let mut recs22 = Vec::new();
    for (si, nb) in [8usize, 7, 8, 7].into_iter().enumerate() {
        let delta = 1 + (32.0 * g.g()).floor() as usize;
        let eps = (g.g() - 0.5) * 1.5;
        let off = lams.len();
        for j in 1..nb {
            let s = if j % 2 == 1 { eps } else { 0.0 };
            for _ in 0..delta {
                lams.push(s);
            }
        }
        let cnt = lams.len() - off;
        let _ = si;
        for _ in 0..16 {
            let k = draw_k(&mut g);
            let mut r = rec();
            r[0..3].copy_from_slice(&k);
            r[3] = 1.0;
            r[4] = (3.0 * g.g()).floor();
            r[6] = 0.0;
            r[7] = if nb % 2 == 1 { eps } else { 0.0 };
            r[8] = off as f64;
            r[9] = cnt as f64;
            recs22.push(r);
        }
    }
    let mut e22 = Vec::new();
    let mut e11 = Vec::new();
    for _ in 0..64 {
        let k = draw_k(&mut g);
        let a = (3.0 * g.g()).floor();
        let eps = (g.g() - 0.5) * 1.5;
        let mut r = rec();
        r[0..3].copy_from_slice(&k);
        r[3] = 1.0;
        r[4] = a;
        r[6] = 0.0;
        r[7] = eps;
        e22.push(r);
        let mut r = rec();
        r[0..3].copy_from_slice(&k);
        r[3] = 1.0;
        r[4] = a;
        r[5] = eps;
        r[6] = 0.0;
        e11.push(r);
    }
    if fns.contains(&22) {
        batches.push(Batch { f: 22, recs: recs22 });
        batches.push(Batch { f: 22, recs: e22 });
        batches.push(Batch { f: 11, recs: e11 });
    }
    Script { name: "amend2", lams, batches, full: true }
}
