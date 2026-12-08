//! Shared helpers of the WORLDS-CENSUS-1 driver: threads, the output directory, the line records, the random points, the carrier.

use holon_closure::held_reads as hr;
use holon_unify::lorentz3::*;
use std::collections::HashMap;
use std::path::PathBuf;

/// Thread count: `LORENTZ3C_THREADS`, default 4 (`main` also sets the variable to 4 when it is unset, so the evaluator's own `nthreads()` agrees).
pub fn nthreads() -> usize {
    std::env::var("LORENTZ3C_THREADS").ok().and_then(|v| v.parse().ok()).unwrap_or(4)
}

/// The directory of the records: `WORLDS_CENSUS1_DIR`, default `../conformance/unify/worlds_census1_runs` (the driver runs from `engine/`).
pub fn out_dir() -> PathBuf {
    let d = PathBuf::from(std::env::var("WORLDS_CENSUS1_DIR").unwrap_or_else(|_| "../conformance/unify/worlds_census1_runs".to_string()));
    std::fs::create_dir_all(&d).expect("output directory");
    d
}

pub fn append_line(path: &std::path::Path, line: &str) {
    use std::io::Write;
    let mut f = std::fs::OpenOptions::new().create(true).append(true).open(path).expect("open for append");
    writeln!(f, "{line}").expect("append");
}

// ---- records: one line `TAG key=value key=value ...`; arrays are comma-joined; floats at `{:.17e}`

pub fn fl(x: f64) -> String {
    format!("{x:.17e}")
}
pub fn fv(v: &[f64]) -> String {
    if v.is_empty() { "-".to_string() } else { v.iter().map(|x| fl(*x)).collect::<Vec<_>>().join(",") }
}
pub fn uv(v: &[usize]) -> String {
    if v.is_empty() { "-".to_string() } else { v.iter().map(|x| x.to_string()).collect::<Vec<_>>().join(",") }
}

pub struct Rec {
    pub tag: String,
    pub m: HashMap<String, String>,
}
impl Rec {
    pub fn parse(line: &str) -> Option<Rec> {
        let mut it = line.split_whitespace();
        let tag = it.next()?.to_string();
        let mut m = HashMap::new();
        for t in it {
            if let Some((k, v)) = t.split_once('=') {
                m.insert(k.to_string(), v.to_string());
            }
        }
        Some(Rec { tag, m })
    }
    pub fn s(&self, k: &str) -> &str {
        self.m.get(k).map(|s| s.as_str()).unwrap_or("")
    }
    pub fn f(&self, k: &str) -> f64 {
        self.m.get(k).and_then(|s| s.parse().ok()).unwrap_or(f64::NAN)
    }
    pub fn u(&self, k: &str) -> usize {
        self.m.get(k).and_then(|s| s.parse().ok()).unwrap_or(0)
    }
    pub fn b(&self, k: &str) -> bool {
        self.u(k) == 1
    }
    pub fn vf(&self, k: &str) -> Vec<f64> {
        match self.m.get(k) {
            Some(s) if s != "-" => s.split(',').filter_map(|x| x.parse().ok()).collect(),
            _ => Vec::new(),
        }
    }
    pub fn vu(&self, k: &str) -> Vec<usize> {
        match self.m.get(k) {
            Some(s) if s != "-" => s.split(',').filter_map(|x| x.parse().ok()).collect(),
            _ => Vec::new(),
        }
    }
}

pub fn read_recs(path: &std::path::Path) -> Vec<Rec> {
    match std::fs::read_to_string(path) {
        Ok(t) => t.lines().filter_map(Rec::parse).collect(),
        Err(_) => Vec::new(),
    }
}

// ---- deterministic points (the stake's fixed seeds)

pub struct Lcg(pub u64);
impl Lcg {
    pub fn u(&mut self) -> f64 {
        self.0 = self.0.wrapping_mul(6364136223846793005).wrapping_add(1442695040888963407);
        ((self.0 >> 11) as f64) / (1u64 << 53) as f64
    }
    pub fn s(&mut self, h: f64) -> f64 {
        (2.0 * self.u() - 1.0) * h
    }
    pub fn k3(&mut self, h: f64) -> [f64; 3] {
        [self.s(h), self.s(h), self.s(h)]
    }
}

/// `n` fixed random momenta in `(-h, h)^3`.
pub fn fixed_k(seed: u64, n: usize, h: f64) -> Vec<[f64; 3]> {
    let mut g = Lcg(seed);
    (0..n).map(|_| g.k3(h)).collect()
}

pub fn aq(list: &[Sub]) -> Vec<(usize, f64)> {
    list.iter().map(|s| (s.axis, s.alpha)).collect()
}

/// `(axis, alpha)` of the list of a world, with its constructor faults.
pub fn world_aq(w: World, pl: &CutPlants) -> Vec<(usize, f64)> {
    aq(&beat_cut_list_plant(w.cut, w.o, w.kind, pl).list)
}

pub fn p_list() -> Vec<Sub> {
    beat_list()
}

/// The three-point Richardson of the stake's carrier.
pub const TS: [usize; 3] = [256, 512, 1024];

/// `F(p)` of a time-order carrier list at the integer places `0 ..= n` (`F(0) = 0`, `F(n) = 1`), by the flavour carrier on the `16^3` half-offset
/// lattice at `T = 256, 512, 1024` with the three-point Richardson (`held_reads::dtable_n`).
pub fn carrier_f(subs: &[(usize, f64)], threads: usize) -> Vec<f64> {
    carrier_f_rem(subs, threads).0
}

/// RULING 2, R1: the thirds bar of a cut is `max(5e-6, 10 rem)`.
pub fn thirds_bar(rem: f64) -> f64 {
    (5e-6f64).max(10.0 * rem)
}

/// `F` as [`carrier_f`] and `rem`: the largest disagreement, over `p = 0 ..= 2m` (`m = n/3`), of `F(p+m) - F(p)` between the two two-point Richardson
/// values (T = 256, 512 and T = 512, 1024), each with its own `D(n)` normaliser.
pub fn carrier_f_rem(subs: &[(usize, f64)], threads: usize) -> (Vec<f64>, f64) {
    let n = subs.len();
    let places: Vec<f64> = (1..n).map(|p| p as f64).collect();
    let dt = hr::dtable_n(subs, &places, &TS, hr::NO_DRIVE, threads);
    let build = |idx: &[usize]| -> Vec<f64> {
        let mut f = vec![0.0; n + 1];
        for p in 1..n {
            f[p] = dt.f(p - 1, idx);
        }
        f[n] = dt.f(n - 1, idx);
        f
    };
    let f = build(&[0, 1, 2]);
    let (fa, fb) = (build(&[0, 1]), build(&[1, 2]));
    let m = n / 3;
    let rem = (0..=2 * m).map(|p| ((fa[p + m] - fa[p]) - (fb[p + m] - fb[p])).abs()).fold(0.0, f64::max);
    (f, rem)
}

pub fn mean3(v: [f64; 3]) -> f64 {
    (v[0] + v[1] + v[2]) / 3.0
}
pub fn spread3(v: [f64; 3]) -> f64 {
    v.iter().cloned().fold(f64::NEG_INFINITY, f64::max) - v.iter().cloned().fold(f64::INFINITY, f64::min)
}

/// `(2 pi)^3` and P's contact constant (`X = -[(2 pi)^-3 PV + c0]`).
pub fn c0() -> f64 {
    1.0 / (24.0 * std::f64::consts::PI * std::f64::consts::PI)
}
pub fn two_pi3() -> f64 {
    (2.0 * std::f64::consts::PI).powi(3)
}
pub fn x_of_pv(pv: f64) -> f64 {
    -(pv / two_pi3() + c0())
}

/// The fine window of the stake in `X` and in `PV`.
pub const WIN_X: f64 = 8.8e-5;
pub fn win_pv() -> f64 {
    WIN_X * 248.050
}

pub fn pos_eq(a: f64, b: f64) -> bool {
    (a - b).abs() < 1e-9
}
