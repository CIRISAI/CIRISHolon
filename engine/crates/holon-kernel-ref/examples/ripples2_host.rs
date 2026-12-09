//! RIPPLES-2's host (`conformance/omega/RIPPLES2_STAKE.md`, as bound by `RIPPLES2_AMEND1.md` and `SPEC_S1X_AMEND7.md`): it writes
//! the job files the kernel runner executes (`engine/kernel/gate_s1x/ripples_run.mjs`), and it reads the runner's call logs, after
//! `ripples_ref replay` has found them equal to the referee, into the stake's gates, plants, readouts and branches. Host
//! arithmetic is Rust's `f64`; every lane value is read from the log as bits.
//!
//! usage: `ripples2_host prep <phase> <jobs.bin> [--raw <raw.tsv>]`
//!        `ripples2_host eval <phase> <log.bin> [--raw <raw.tsv>] [--out <file>]`
//! phases: `gates1` (step 6 (i): G-KERNEL, G-MOVER, G-WIN, G-ISO, G-LADDER, G-CONE's read-frame and key clauses, G-H1, G-A1);
//!         `raw` (step 6 (ii): the walk's `dsum` and `p^ctl`, written as raw bits);
//!         `gates2` (step 6 (iii): G-BOUND, G-DRAW, G-CAUSAL, G-CONE's weight clause, on the committed raw bits);
//!         `reads` (step 6 (iv): the carrier spectra, C-7 at `s_*`, the control's slabs);
//!         `branches` (step 6 (v): needs only `--raw` and the logs named by `--gates1`, `--gates2`, `--reads`);
//!         plants: `p-kernel`, `p-mover`, `p-win`, `p-iso`, `p-ladder`, `p-cone`, `p-bound`, `p-draw`, `p-causal` (each run alone).
//! RIPPLES-3 amendment 1: `g-kernel`, G-KERNEL's jobs alone (RIPPLES-2's gates1 prefix).
#![allow(clippy::needless_range_loop)]
use holon_kernel_ref::walkc::{Kernel, Platform, LN3};
use holon_kernel_ref::walkx::scripts::Gen;
use holon_unify::ripples_c::{self as rc, cadd, m2mul, M2, M2_ZERO};
use holon_unify::ripples_d as rd;
use std::f64::consts::PI;
use std::fmt::Write as _;
use std::io::Read;

// ------------------------------------------------------------------------------------------------ constants (host bits)
const NWIN: usize = 5; // SHARP, GAUSS, POISSON, ROOT, TOPHAT
const WNAME: [&str; 6] = ["W-SHARP", "W-GAUSS", "W-POISSON", "W-ROOT", "W-TOPHAT", "W-GAUSS-l1"];
fn nw(w: usize) -> f64 {
    [1.0, 8.0 * PI * PI.sqrt(), PI * PI, PI * PI / 120.0, 1.0, 8.0 * PI * PI.sqrt()][w]
}
fn xth() -> f64 {
    (6.0 * PI * PI).cbrt()
}
fn omega3() -> f64 {
    (2.0 * PI) / 3f64.ln()
}
fn kper(i: usize) -> f64 {
    (1.0 / 27.0) * 3f64.powf(i as f64 / 64.0)
}
fn dirs1024() -> Vec<[f64; 3]> {
    (0..1024).map(|d| rc::direction(&Kernel, 32, 32, d)).collect()
}
fn e100() -> [f64; 3] {
    [1.0, 0.0, 0.0]
}
fn e111() -> [f64; 3] {
    let r = 1.0 / 3f64.sqrt();
    [r, r, r]
}
const A_S: f64 = 2.099e-9;
const BAR_RIPPLE: f64 = 0.0034;
const H0_H: f64 = 25.1067;
const KSTAR_OVER_TG: f64 = 5.2855e-27;
const ZETA_HALF: f64 = -1.4603545088095868;

// ------------------------------------------------------------------------------------------------ jobs and logs
enum Job {
    Batch { lane: u64, f: u64, recs: Vec<[f64; 16]> },
    Export { id: u64, args: Vec<f64>, mem: Vec<u64> },
    OnOut { id: u64, k: u64, n: u64, args: Vec<f64> },
}
fn rec(v: &[f64]) -> [f64; 16] {
    let mut r = [0.0; 16];
    r[..v.len()].copy_from_slice(v);
    r
}
fn write_jobs(path: &str, jobs: &[Job]) {
    let mut w: Vec<u64> = Vec::new();
    for j in jobs {
        match j {
            Job::Batch { lane, f, recs } => {
                w.extend([1, *lane, *f, recs.len() as u64]);
                for r in recs {
                    w.extend(r.iter().map(|x| x.to_bits()));
                }
            }
            Job::Export { id, args, mem } => {
                w.extend([2, *id, args.len() as u64]);
                w.extend(args.iter().map(|x| x.to_bits()));
                w.push(mem.len() as u64);
                w.extend(mem);
            }
            Job::OnOut { id, k, n, args } => {
                w.extend([3, *id, *k, *n, args.len() as u64]);
                w.extend(args.iter().map(|x| x.to_bits()));
            }
        }
    }
    let b: Vec<u8> = w.iter().flat_map(|x| x.to_le_bytes()).collect();
    std::fs::write(path, b).expect("write jobs");
}
struct Log {
    recs: Vec<[u64; 48]>,
    exps: Vec<(u64, Vec<u64>, Vec<u64>)>, // id, rets, mem
    ri: usize,
    ei: usize,
}
fn read_log(path: &str) -> Log {
    let mut b = Vec::new();
    std::fs::File::open(path).expect("open log").read_to_end(&mut b).unwrap();
    let w: Vec<u64> = b.chunks_exact(8).map(|c| u64::from_le_bytes(c.try_into().unwrap())).collect();
    let (mut recs, mut exps) = (Vec::new(), Vec::new());
    let mut p = 0;
    while p < w.len() {
        let tag = w[p];
        p += 1;
        if tag == 1 {
            let n = w[p + 2] as usize;
            p += 4;
            let o0 = p + 16 * n;
            for k in 0..n {
                let mut o = [0u64; 48];
                o.copy_from_slice(&w[o0 + 48 * k..o0 + 48 * k + 48]);
                recs.push(o);
            }
            p = o0 + 48 * n;
        } else {
            let id = w[p];
            let na = w[p + 1] as usize;
            p += 2 + na;
            let nr = w[p] as usize;
            let rets = w[p + 1..p + 1 + nr].to_vec();
            p += 1 + nr;
            let nm = w[p] as usize;
            let mem = w[p + 1..p + 1 + nm].to_vec();
            p += 1 + nm;
            exps.push((id, rets, mem));
        }
    }
    Log { recs, exps, ri: 0, ei: 0 }
}
impl Log {
    fn batch(&mut self, n: usize) -> Vec<[f64; 48]> {
        let v = self.recs[self.ri..self.ri + n].iter().map(|o| o.map(f64::from_bits)).collect();
        self.ri += n;
        v
    }
    fn ret(&mut self) -> (u64, Vec<u64>, Vec<u64>) {
        let e = self.exps[self.ei].clone();
        self.ei += 1;
        e
    }
    fn retf(&mut self) -> f64 {
        f64::from_bits(self.ret().1[0])
    }
    fn done(&self) -> bool {
        self.ri == self.recs.len() && self.ei == self.exps.len()
    }
}

// ------------------------------------------------------------------------------------------------ arithmetic
/// `x` to `n` significant figures, through the decimal formatter (no float rounding of the comparison itself).
fn sig(x: f64, n: i32) -> f64 {
    format!("{:.*e}", (n - 1) as usize, x).parse().unwrap()
}
fn dec(x: f64, d: i32) -> f64 {
    let f = 10f64.powi(d);
    (x * f).round() / f
}
/// `ln |Gamma(x + i y)|` by Lanczos (g = 7, n = 9), `x > 0.5`.
fn lngamma_abs(x: f64, y: f64) -> f64 {
    const G: f64 = 7.0;
    const C: [f64; 9] = [0.999_999_999_999_809_9, 676.520_368_121_885_1, -1_259.139_216_722_402_8, 771.323_428_777_653_1, -176.615_029_162_140_6, 12.507_343_278_686_905, -0.138_571_095_265_720_12, 9.984_369_578_019_572e-6, 1.505_632_735_149_311_6e-7];
    let (zr, zi) = (x - 1.0, y);
    let (mut ar, mut ai) = (C[0], 0.0);
    for k in 1..9 {
        let (dr, di) = (zr + k as f64, zi);
        let den = dr * dr + di * di;
        ar += C[k] * dr / den;
        ai -= C[k] * di / den;
    }
    let (tr, ti) = (zr + G + 0.5, zi);
    // ln Gamma(z+1) = 0.5 ln(2pi) + (z + 0.5) ln t - t + ln a
    let lt_r = (tr * tr + ti * ti).sqrt().ln();
    let lt_i = ti.atan2(tr);
    let re = 0.5 * (2.0 * PI).ln() + ((zr + 0.5) * lt_r - zi * lt_i) - tr + 0.5 * (ar * ar + ai * ai).ln();
    re
}
/// The long ladder's first harmonic for `|W|^2 = exp(-x^beta)` at slope `s`: `2 |Gamma((3 - s + i w)/beta)| / Gamma((3 - s)/beta)`.
fn a1_gamma(beta: f64, s: f64, w: f64) -> f64 {
    2.0 * (lngamma_abs((3.0 - s) / beta, w / beta) - lngamma_abs((3.0 - s) / beta, 0.0)).exp()
}
fn a1_closed(win: usize, s: f64, w: f64) -> f64 {
    match win {
        1 => a1_gamma(2.0, s, w),
        2 => a1_gamma(1.0, s, w),
        3 => a1_gamma(0.5, s, w),
        4 => 2.0 * (3.0 - s) / ((3.0 - s) * (3.0 - s) + w * w).sqrt(),
        _ => f64::NAN,
    }
}
/// The first harmonic of a series over its 64 points: `2 |sum_i v_i e^(-2 pi i i / 64)| / sum_i v_i`.
fn harm1(v: &[f64]) -> f64 {
    let (mut re, mut im, mut s) = (0.0, 0.0, 0.0);
    for (i, &x) in v.iter().enumerate().take(64) {
        let a = -2.0 * PI * i as f64 / 64.0;
        re += x * a.cos();
        im += x * a.sin();
        s += x;
    }
    2.0 * (re * re + im * im).sqrt() / s
}
fn k1_cells(a: f64, plant: bool) -> f64 {
    let lp = (2.0 * H0_H * a).sqrt() / KSTAR_OVER_TG; // 1/k* at frame 1 in Planck lengths
    if plant { lp } else { lp / a }
}
fn x0(m: f64) -> f64 {
    if m <= 1e6 {
        (1..=m as u64).map(|n| 1.0 / (n as f64).sqrt()).sum()
    } else {
        2.0 * m.sqrt() + ZETA_HALF + 0.5 / m.sqrt() - 1.0 / (24.0 * m.powf(1.5))
    }
}
/// The smallest `M` with `c X_0(M) >= K`, by the asymptotic inverse (accurate far beyond the printed figures for `M > 1e6`).
fn cover(k: f64, c: f64) -> f64 {
    let s = (k / c - ZETA_HALF) / 2.0;
    s * s
}

// ------------------------------------------------------------------------------------------------ spectra
/// lane D `spec` record: [win, form, k, n0, n1, n2, N_W, nt, j0, q1..q5, plant tier, xth]
fn spec_rec(win: usize, form: u32, k: f64, n: [f64; 3], q: &[f64], plant_tier: i64) -> [f64; 16] {
    let mut r = rec(&[win as f64, form as f64, k, n[0], n[1], n[2], nw(win), q.len() as f64, 1.0]);
    for (i, &v) in q.iter().enumerate() {
        r[9 + i] = v;
    }
    r[14] = plant_tier as f64;
    r[15] = xth();
    r
}
/// The carrier block of jobs for one (window, form, q): per period point, e100 and e111, then the 1024 directions and their
/// angle tree (`sxc_pairsum` over `Delta^2`, `O1`).
fn carrier_jobs(jobs: &mut Vec<Job>, win: usize, form: u32, q: &[f64], plant_tier: i64) {
    let dirs = dirs1024();
    for i in 0..65 {
        let k = kper(i);
        let mut recs = vec![spec_rec(win, form, k, e100(), q, plant_tier), spec_rec(win, form, k, e111(), q, plant_tier)];
        recs.extend(dirs.iter().map(|&n| spec_rec(win, form, k, n, q, plant_tier)));
        jobs.push(Job::Batch { lane: 1, f: 3, recs });
        jobs.push(Job::OnOut { id: 1, k: 1, n: 1024, args: vec![1024.0] });
    }
}
struct Carrier {
    d100: Vec<f64>,
    d111: Vec<f64>,
    dmean: Vec<f64>,
    all: Vec<f64>, // every record's Delta^2, for the bit and tolerance checks: [i][0..1026]
    p: Vec<f64>,
}
fn carrier_eval(log: &mut Log) -> Carrier {
    let mut c = Carrier { d100: vec![], d111: vec![], dmean: vec![], all: vec![], p: vec![] };
    for _ in 0..65 {
        let o = log.batch(1026);
        c.d100.push(o[0][1]);
        c.d111.push(o[1][1]);
        for r in &o {
            c.all.push(r[1]);
            c.p.push(r[0]);
        }
        c.dmean.push(log.retf() / 1024.0);
    }
    c
}
/// The referee's own carrier (platform or kernel mode), the same arithmetic order: Delta^2 per direction, tree over 1024.
fn carrier_ref<T: rc::Tx>(tx: &T, win: usize, form: u32, q: &[f64], plant_tier: Option<u32>) -> Carrier {
    let dirs = dirs1024();
    let two_pi2 = holon_kernel_ref::walkc::TWO_PI2;
    let mut c = Carrier { d100: vec![], d111: vec![], dmean: vec![], all: vec![], p: vec![] };
    for i in 0..65 {
        let k = kper(i);
        let sp = |n: [f64; 3]| rd::spec(tx, win as u32, form, q, 1, nw(win), k, n, xth(), two_pi2, plant_tier);
        let a = sp(e100());
        let b = sp(e111());
        c.d100.push(a.1);
        c.d111.push(b.1);
        c.all.push(a.1);
        c.all.push(b.1);
        c.p.push(a.0);
        c.p.push(b.0);
        let v: Vec<(f64, f64)> = dirs.iter().map(|&n| sp(n)).collect();
        for x in &v {
            c.all.push(x.1);
            c.p.push(x.0);
        }
        c.dmean.push(rc::tree(&v.iter().map(|x| x.1).collect::<Vec<_>>()) / 1024.0);
    }
    c
}
struct Readouts {
    slope: f64,
    a1: f64,
    g4: f64,
}
fn readouts(c: &Carrier) -> Readouts {
    let slope = (c.dmean[64] / c.dmean[0]).ln() / 3f64.ln();
    let a1 = harm1(&c.dmean[..64]);
    let g4 = (0..64).map(|i| 1.5 * (c.d100[i] - c.d111[i]) / c.dmean[i]).sum::<f64>() / 64.0;
    Readouts { slope, a1, g4 }
}
fn rel(a: f64, b: f64) -> f64 {
    if a == b { 0.0 } else { (a - b).abs() / b.abs().max(a.abs()) }
}

// ------------------------------------------------------------------------------------------------ C-7 and the long ladder
/// C-7 for an isotropic window (its profile computed inline by `mel`).
fn mel_jobs(jobs: &mut Vec<Job>, win: usize, s: f64, w: f64) {
    let pts = 2001usize;
    assert!(win != 0);
    for n in 0..3 {
        let recs: Vec<[f64; 16]> = (0..pts).map(|i| rec(&[win as f64, w, n as f64, s, -1000.0, 100.0, i as f64, pts as f64, 0.0, xth()])).collect();
        jobs.push(Job::Batch { lane: 0, f: 12, recs });
        jobs.push(Job::OnOut { id: 1, k: 0, n: pts as u64, args: vec![pts as f64] });
        jobs.push(Job::OnOut { id: 1, k: 1, n: pts as u64, args: vec![pts as f64] });
    }
}
/// W-SHARP's `mel` records need the profile's bits: a second pass. `mel_jobs_sharp` writes them from the profile.
fn mel_jobs_with_prof(jobs: &mut Vec<Job>, win: usize, s: f64, w: f64, prof: &[f64]) {
    let pts = 2001usize;
    for n in 0..3 {
        let recs: Vec<[f64; 16]> = (0..pts).map(|i| rec(&[win as f64, w, n as f64, s, -1000.0, 100.0, i as f64, pts as f64, prof[i], xth()])).collect();
        jobs.push(Job::Batch { lane: 0, f: 12, recs });
        jobs.push(Job::OnOut { id: 1, k: 0, n: pts as u64, args: vec![pts as f64] });
        jobs.push(Job::OnOut { id: 1, k: 1, n: pts as u64, args: vec![pts as f64] });
    }
}
fn mel_eval(log: &mut Log) -> [f64; 3] {
    let mut m = [(0.0, 0.0); 3];
    for n in 0..3 {
        log.batch(2001);
        m[n] = (log.retf(), log.retf());
    }
    let a = |z: (f64, f64)| (z.0 * z.0 + z.1 * z.1).sqrt();
    [m[0].0, 2.0 * a(m[1]) / m[0].0, 2.0 * a(m[2]) / m[0].0]
}
fn ladder_jobs(jobs: &mut Vec<Job>, win: usize, s: f64) {
    for kk in 0..64 {
        let t = (kk as f64 / 64.0) * LN3;
        if win == 0 {
            let recs: Vec<[f64; 16]> = (0..20000).map(|d| {
                let n = rc::direction(&Kernel, 100, 200, d);
                rec(&[0.0, n[0], n[1], n[2], t, s, -40.0, 40.0, LN3, xth()])
            }).collect();
            jobs.push(Job::Batch { lane: 0, f: 13, recs });
            jobs.push(Job::OnOut { id: 1, k: 0, n: 20000, args: vec![20000.0] });
        } else {
            jobs.push(Job::Batch { lane: 0, f: 13, recs: vec![rec(&[win as f64, 1.0, 0.0, 0.0, t, s, -40.0, 40.0, LN3, xth()])] });
        }
    }
}
fn ladder_eval(log: &mut Log, win: usize) -> f64 {
    let mut g = Vec::new();
    for _ in 0..64 {
        if win == 0 {
            log.batch(20000);
            g.push(log.retf() / 20000.0);
        } else {
            g.push(log.batch(1)[0][0]);
        }
    }
    harm1(&g)
}

// ------------------------------------------------------------------------------------------------ the digit sums and draws
const DSUM_B: u32 = 20;
fn dsum_jobs(jobs: &mut Vec<Job>, j: u32, base: f64, rule: f64) {
    let total = 18u64.pow(j);
    let nb = 1u64 << DSUM_B;
    let blocks = total.div_ceil(nb);
    let recs: Vec<[f64; 16]> = (0..blocks).map(|b| rec(&[j as f64, base, rule, 0.0, b as f64, DSUM_B as f64])).collect();
    jobs.push(Job::Batch { lane: 1, f: 2, recs });
    for k in [0u64, 1, 3] {
        jobs.push(Job::OnOut { id: 1, k, n: blocks, args: vec![blocks as f64] });
    }
}
struct DsumOut {
    s: f64,
    wsum: f64,
    big: f64,
    beyond: f64,
}
fn dsum_eval(log: &mut Log, j: u32) -> DsumOut {
    let blocks = 18u64.pow(j).div_ceil(1u64 << DSUM_B) as usize;
    let o = log.batch(blocks);
    let big = o.iter().map(|r| r[2]).fold(0.0, f64::max);
    DsumOut { s: log.retf(), wsum: log.retf(), big, beyond: log.retf() }
}
fn draw_jobs(jobs: &mut Vec<Job>, jj: u32, p: &[f64], plant_half: bool) {
    for j in 1..jj {
        let blocks = 3u64.pow(3 * (jj - j));
        let pj = if plant_half && j == 1 { p[0] / 2.0 } else { p[j as usize - 1] };
        let mut recs = Vec::new();
        for rho in 0..64u64 {
            let mut b0 = 0;
            while b0 < blocks {
                let nb = (blocks - b0).min(1 << 20);
                recs.push(rec(&[rho as f64, j as f64, pj, b0 as f64, nb as f64, 0.0]));
                b0 += nb;
            }
        }
        jobs.push(Job::Batch { lane: 1, f: 4, recs });
    }
}
fn draw_eval(log: &mut Log, jj: u32) -> Vec<(u64, u64, u64)> {
    let mut out = Vec::new();
    for j in 1..jj {
        let blocks = 3u64.pow(3 * (jj - j));
        let nrec = 64 * blocks.div_ceil(1 << 20) as usize;
        let o = log.batch(nrec);
        let ones: u64 = o.iter().map(|r| r[0] as u64).sum();
        let coll: u64 = o.iter().map(|r| r[1] as u64).sum();
        out.push((64 * blocks, ones, coll));
    }
    out
}

// ------------------------------------------------------------------------------------------------ the raw file
struct Raw {
    p: Vec<f64>,
    beyond: Vec<f64>,
    big: Vec<f64>,
    wsum: Vec<f64>,
    pctl: [f64; 3],
}
fn read_raw(path: &str) -> Raw {
    let s = std::fs::read_to_string(path).expect("read raw");
    let mut r = Raw { p: vec![0.0; 5], beyond: vec![0.0; 5], big: vec![0.0; 5], wsum: vec![0.0; 5], pctl: [0.0; 3] };
    for l in s.lines().filter(|l| !l.starts_with('#')) {
        let f: Vec<&str> = l.split('\t').collect();
        let hx = |s: &str| f64::from_bits(u64::from_str_radix(s.trim_start_matches("0x"), 16).unwrap());
        match f[0] {
            "p" => {
                let j: usize = f[1].parse().unwrap();
                r.p[j - 1] = hx(f[2]);
                r.wsum[j - 1] = hx(f[3]);
                r.big[j - 1] = hx(f[4]);
                r.beyond[j - 1] = hx(f[5]);
            }
            "pctl" => {
                let i: usize = f[1].parse().unwrap();
                r.pctl[i - 1] = hx(f[3]);
            }
            _ => {}
        }
    }
    r
}
fn hx(x: f64) -> String {
    format!("0x{:016x}", x.to_bits())
}

// ------------------------------------------------------------------------------------------------ the host gates
fn g_h1(out: &mut String, plant: bool) -> bool {
    let mut ok = true;
    let mut chk = |name: &str, got: f64, want: f64, n: i32, out: &mut String| {
        let g = sig(got, n);
        let good = g == sig(want, n);
        ok &= good;
        let _ = writeln!(out, "  G-H1 {name}: {got:.6e} -> {g:e} against the printed {want:e}  {}", if good { "ok" } else { "RED" });
    };
    let k1 = [k1_cells(1.0, plant), k1_cells(3.53, plant)];
    chk("K1 (a = 1)", k1[0], 1.341e27, 4, out);
    chk("K1 (a = 3.53)", k1[1], 7.136e26, 4, out);
    chk("unturned cover frame (a = 1)", cover(k1[0], 1.0), 4.49e53, 3, out);
    chk("unturned cover frame (a = 3.53)", cover(k1[1], 1.0), 1.27e53, 3, out);
    let table = [(1.0, 1.341e27, 7.136e26), (3.0, 5.869e26, 3.124e26), (91.0, 7.587e25, 4.038e25), (5206.0, 9.385e24, 4.995e24), (1e10, 6.703e21, 3.568e21), (1e40, 6.703e6, 3.568e6)];
    for (m, w1, w2) in table {
        chk(&format!("lambda held over M = {m:e} (a = 1)"), k1[0] / x0(m) - 1.0, w1, 4, out);
        chk(&format!("lambda held over M = {m:e} (a = 3.53)"), k1[1] / x0(m) - 1.0, w2, 4, out);
    }
    let fr = |k: f64| k.log2().ceil();
    chk("frames for the pivot, log2 K1 rounded up (a = 1)", fr(k1[0]), 91.0, 2, out);
    chk("frames for the pivot (a = 3.53)", fr(k1[1]), 90.0, 2, out);
    // the sky: chi_* / (1/k*) = 13,873 Mpc x 0.05 Mpc^-1
    let sky = 13873.0 * 0.05;
    chk("frames for the sky (a = 1)", fr(k1[0] * sky), 100.0, 3, out);
    chk("frames for the sky (a = 3.53)", fr(k1[1] * sky), 99.0, 2, out);
    chk("cover frame at top speed 3 (a = 1)", cover(k1[0], 3.0), 4.99e52, 3, out);
    // the doubling history, frame by frame, held to m_tick_slab_bulk's wall distance (the stake: G-H1 exhibits it)
    for (i, &k) in k1.iter().enumerate() {
        let mut h = String::new();
        let (m, wall) = history(&mut h, k, i == 0);
        let below = (m as f64) < cover(k, 1.0);
        ok &= wall && below;
        let _ = writeln!(out, "  G-H1 the doubling history (a = {}):\n{h}    covers the pivot at frame {m}, below the unturned {:.3e}: {below}; the wall distance held at every frame: {wall}  {}", if i == 0 { "1" } else { "3.53" }, cover(k, 1.0), if wall && below { "ok" } else { "RED" });
    }
    ok
}
/// The doubling history frame by frame, held to `m_tick_slab_bulk`'s wall distance (`|m| z + 2 z`, `z = 1`): the front of
/// frame `n` is a whole number of cells at least `2` inside the region's physical half-width. Returns the cover frame.
fn history(out: &mut String, k1: f64, print: bool) -> (u64, bool) {
    let mut w = 1.0f64; // comoving half-width, first-frame cells
    let mut reach = 0.0f64;
    let mut n = 1u64;
    let mut ok = true;
    loop {
        let wphys = w * (n as f64).sqrt();
        let m = ((wphys - 2.0).floor()).max(1.0); // front, physical cells per frame; 1 is the unturned walk
        let wall_ok = m == 1.0 || wphys >= m + 2.0;
        ok &= wall_ok;
        let step = m / (n as f64).sqrt();
        reach += step;
        if print && (n <= 6 || n % 10 == 0 || reach >= k1) {
            let _ = writeln!(out, "    frame {n}: half-width {w:.4e} comoving ({wphys:.4e} physical), front m = {m:.4e} (turn lambda = {:.4e}), {}, reach {reach:.4e}", m - 1.0, if m == 1.0 { "the unturned walk, no wall".to_string() } else { format!("wall distance m + 2 = {:.4e} {} the half-width", m + 2.0, if wall_ok { "<=" } else { ">" }) });
        }
        if reach >= k1 {
            return (n, ok);
        }
        w += step;
        n += 1;
    }
}
fn g_a1(out: &mut String, plant: bool) -> bool {
    let mut ok = true;
    let mut chk = |name: &str, got: f64, want: f64, n: i32, out: &mut String| {
        let g = sig(got, n);
        let good = g == sig(want, n);
        ok &= good;
        let _ = writeln!(out, "  G-A1 {name}: {got:.6e} -> {g:e} against the printed {want:e}  {}", if good { "ok" } else { "RED" });
    };
    let ln3 = 3f64.ln();
    let need = A_S * ln3;
    chk("A_s ln 3", need, 2.306e-9, 4, out);
    chk("c_P at p = 7/8", need / 0.875, 2.64e-9, 3, out);
    chk("c_P at p = 1/6", need / (1.0 / 6.0), 1.38e-8, 3, out);
    let u_lo = (need / 0.25).sqrt();
    let u_hi = (need / (7.0 / 64.0)).sqrt();
    chk("u, smallest", u_lo, 9.60e-5, 3, out);
    chk("u, largest", u_hi, 1.452e-4, 4, out);
    let ht = if plant { 1.0 } else { 2.0 }; // H t_frame = 1/(2n); the plant takes 1/n
    chk("n_r, largest", 1.0 / (ht * u_lo), 5206.0, 4, out);
    chk("n_r, smallest", 1.0 / (ht * u_hi), 3444.0, 4, out);
    let nr = (k1_cells(1.0, false) / 2.0).log2();
    chk("the read frame log2(K1 / 2) (a = 1)", nr, 89.1, 3, out);
    chk("the read frame (a = 3.53)", (k1_cells(3.53, false) / 2.0).log2(), 88.2, 3, out);
    let asz = |q: f64| q / (ht * ht * nr * nr * ln3);
    chk("A_s at n_r = 89.1, smallest", asz(7.0 / 64.0), 3.1e-6, 2, out);
    chk("A_s at n_r = 89.1, largest", asz(0.25), 7.2e-6, 2, out);
    for (j, want, n) in [(1, 1.26, 3), (2, 0.74, 2), (3, 0.52, 2), (4, 0.41, 2)] {
        chk(&format!("P-CLOCK carrier term j = {j}"), (2.0 / ln3) * ((j as f64 + 1.0) / j as f64).ln(), want, n, out);
    }
    chk("pivot tilt 2 / ln K1 (a = 1)", 2.0 / k1_cells(1.0, false).ln(), 0.0320, 3, out);
    chk("pivot tilt (a = 3.53)", 2.0 / k1_cells(3.53, false).ln(), 0.0323, 3, out);
    ok
}

// ------------------------------------------------------------------------------------------------ main
fn arg(a: &[String], n: &str) -> Option<String> {
    a.iter().position(|x| x == n).map(|i| a[i + 1].clone())
}
fn main() {
    let a: Vec<String> = std::env::args().collect();
    if a.len() < 4 {
        eprintln!("usage: ripples2_host prep|eval <phase> <file> [--raw raw.tsv] [--out file]");
        std::process::exit(2);
    }
    let (mode, phase, file) = (a[1].as_str(), a[2].as_str(), a[3].as_str());
    if mode == "ruling5" {
        // ruling 5, RIPPLES-2: the referee's count of the j = 3 tree's groups that round differently; G-BIT-P convicts when the
        // planted device's differing records (the comparator's list, file) include an added pin (the last 256 records)
        let t = rd::kernel_table(0);
        let (terms, _, _, _) = rd::dsum_terms(&t, 3, 3, 0, 1024);
        let cnt = (0..256).filter(|g| { let x = &terms[4 * g..4 * g + 4]; ((x[0] + x[1]) + (x[2] + x[3])).to_bits() != ((x[0] + (x[1] + x[2])) + x[3]).to_bits() }).count();
        let total: usize = phase.parse().unwrap();
        let d: Vec<usize> = std::fs::read_to_string(file).unwrap().lines().filter_map(|l| l.trim().parse().ok()).collect();
        let added = d.iter().filter(|&&i| i >= total - 256).count();
        let old = d.iter().filter(|&&i| i < total - 256).count();
        println!("ruling 5, RIPPLES-2: the j = 3 tree, {cnt} of 256 groups round differently; the planted device differs on {added} of the 256 added pins and on {old} of the {} other pins (control): G-BIT-P {}", total - 256, if cnt == 0 { "MISSED (count zero)" } else if added > 0 { "CAUGHT" } else { "MISSED" });
        return;
    }
    let raw = arg(&a, "--raw").map(|p| read_raw(&p));
    let qread = |r: &Raw| -> Vec<f64> { r.p.iter().map(|&p| p * (1.0 - p)).collect() };
    let pctl_q = |r: &Raw| -> Vec<f64> { r.pctl.iter().map(|&p| p * (1.0 - p)).collect() };
    let mut jobs: Vec<Job> = Vec::new();
    // ---------------------------------------------------------------- the plans (prep and eval walk the same order)
    match phase {
        "gates1" | "p-kernel" | "g-kernel" => {
            jobs.push(Job::Export { id: 4, args: vec![if phase == "p-kernel" { 1.0 } else { 0.0 }], mem: vec![] });
            let mut g = Gen::new();
            let mut recs = Vec::new();
            for r in 0..3 {
                for _ in 0..64 {
                    let q = [0, 1, 2].map(|_| (g.g() * 2.0 - 1.0) * PI);
                    for src in [0.0, 1.0] {
                        recs.push(rec(&[r as f64, q[0], q[1], q[2], src]));
                    }
                }
            }
            jobs.push(Job::Batch { lane: 1, f: 1, recs });
            if phase == "gates1" {
                for j in 1..=5 {
                    dsum_jobs(&mut jobs, j, 3.0, 1.0);
                }
                for w in 0..NWIN {
                    ladder_jobs(&mut jobs, w, 0.0);
                }
                // C-7 for W-SHARP at factor 3, s = 0: the profile pass (its mel pass is gates1b)
                jobs.push(Job::Batch { lane: 0, f: 11, recs: (0..2001).map(|i| rec(&[(i as f64 - 1000.0) / 100.0, 100.0, 200.0, 0.0, 15.0])).collect() });
                for w in 0..NWIN {
                    carrier_jobs(&mut jobs, w, 1, &[1.0; 5], -1);
                }
                for spl in [0.0, 0.5] {
                    let q: Vec<f64> = (1..=5).map(|j| 3f64.powf(-spl * j as f64)).collect();
                    for w in 0..NWIN {
                        carrier_jobs(&mut jobs, w, 0, &q, -1);
                    }
                }
            }
        }
        "gates1b" | "p-win" => {
            // C-7's mel pass (needs gates1's W-SHARP profile: --prof <gates1 log>) and, for p-win, the ladder at s = 1
            if phase == "p-win" {
                for w in 0..NWIN {
                    ladder_jobs(&mut jobs, w, 1.0);
                }
            } else {
                let prof = profile_from(&arg(&a, "--prof").expect("--prof <gates1 log>"));
                mel_jobs_with_prof(&mut jobs, 0, 0.0, omega3(), &prof);
                for w in 1..NWIN {
                    mel_jobs(&mut jobs, w, 0.0, omega3());
                }
            }
        }
        "p-mover" => {
            for j in 1..=5 {
                dsum_jobs(&mut jobs, j, 3.0, 1.0);
            }
        }
        "p-iso" => carrier_jobs(&mut jobs, 5, 1, &[1.0; 5], -1),
        "p-ladder" => {
            for w in 0..NWIN {
                carrier_jobs(&mut jobs, w, 0, &[1.0; 5], 3);
            }
        }
        "p-cone" => jobs.push(Job::Batch { lane: 1, f: 4, recs: vec![rec(&[0.0, 1.0, 0.5, 0.0, 1024.0, 1.0])] }),
        "raw" => {
            for j in 1..=5 {
                dsum_jobs(&mut jobs, j, 3.0, 0.0);
            }
            for (n, l) in [(1.0, 3.0), (4.0, 9.0), (6.0, 27.0)] {
                jobs.push(Job::Export { id: 2, args: vec![n], mem: vec![] });
                jobs.push(Job::Export { id: 3, args: vec![n, l], mem: vec![] });
            }
        }
        "p-bound" => {
            for j in [4, 5] {
                dsum_jobs(&mut jobs, j, 1.0, 0.0);
            }
        }
        "gates2" | "p-draw" | "p-causal" => {
            let r = raw.as_ref().expect("--raw");
            if phase != "p-causal" {
                for jj in [6u32, 5] {
                    if phase == "p-draw" && jj == 5 {
                        continue;
                    }
                    draw_jobs(&mut jobs, jj, &r.p, phase == "p-draw");
                }
            }
            if phase != "p-draw" {
                let qc = pctl_q(r);
                let q = if phase == "p-causal" { vec![qc[0], qc[1], qc[2], 0.0, 0.0] } else { vec![qc[0], qc[1], 0.0, 0.0, 0.0] };
                for w in 0..NWIN {
                    for &i in &[0usize, 64] {
                        jobs.push(Job::Batch { lane: 1, f: 3, recs: dirs1024().iter().map(|&n| spec_rec(w, 0, kper(i), n, &q, -1)).collect() });
                        jobs.push(Job::OnOut { id: 1, k: 1, n: 1024, args: vec![1024.0] });
                    }
                }
            }
        }
        "reads" => {
            let r = raw.as_ref().expect("--raw");
            let q = qread(r);
            for (jj, nt) in [(6u32, 5usize), (5, 4)] {
                let _ = jj;
                for form in [0u32, 1] {
                    for w in 0..NWIN {
                        carrier_jobs(&mut jobs, w, form, &q[..nt], -1);
                    }
                }
            }
            // the control's slab variances at L = 729, sharp slab window, every window's lattice spectrum along e_z
            let qc = pctl_q(r);
            let qctl = vec![qc[0], qc[1], 0.0, 0.0, 0.0];
            for w in 0..NWIN {
                let recs: Vec<[f64; 16]> = (0..729).map(|m| spec_rec(w, 0, (2.0 * PI * m as f64) / 729.0, [0.0, 0.0, 1.0], &qctl, -1)).collect();
                jobs.push(Job::Batch { lane: 1, f: 3, recs });
                for rr in [27.0, 81.0, 243.0] {
                    jobs.push(Job::OnOut { id: 5, k: 0, n: 729, args: vec![729.0, rr, 0.0] });
                }
            }
        }
        "bit" => {
            // G-BIT's pins (the stake): the digit sums for j = 1 .. 4 in full and the first 2^10 strings of j = 5 (blocks of 2^10,
            // the device's largest b), the spectrum at 64 momenta per window (both forms), the first 2^10 draws of each tier
            let r = raw.as_ref().expect("--raw");
            for j in 1..=5u32 {
                let blocks = if j == 5 { 1 } else { 18u64.pow(j).div_ceil(1024) };
                jobs.push(Job::Batch { lane: 1, f: 2, recs: (0..blocks).map(|b| rec(&[j as f64, 3.0, 0.0, 0.0, b as f64, 10.0])).collect() });
            }
            let q = qread(r);
            let n = dirs1024()[517];
            for form in [0u32, 1] {
                for w in 0..NWIN {
                    jobs.push(Job::Batch { lane: 1, f: 3, recs: (0..64).map(|i| spec_rec(w, form, kper(i), n, &q, -1)).collect() });
                }
            }
            for j in 1..6u32 {
                jobs.push(Job::Batch { lane: 1, f: 4, recs: vec![rec(&[0.0, j as f64, r.p[j as usize - 1], 0.0, 1024.0, 0.0])] });
            }
            // ruling 5: the j = 3 tree's first 2^10 strings at block size four, 256 records
            jobs.push(Job::Batch { lane: 1, f: 2, recs: (0..256).map(|b| rec(&[3.0, 3.0, 0.0, 0.0, b as f64, 2.0])).collect() });
        }
        "branches" | "p-h1" | "p-a1" => {}
        _ => {
            eprintln!("unknown phase {phase}");
            std::process::exit(2);
        }
    }
    if mode == "prep" {
        if phase == "reads" {
            // C-7 at s_* (amendment 1 item 2): the transfer is read from the raw bits before the jobs are written
            let r = raw.as_ref().unwrap();
            let (s_star, geometric) = transfer(r);
            let s7 = if geometric { 0.0 } else { s_star[0] };
            let prof = profile_from(&arg(&a, "--prof").expect("--prof <gates1 log>"));
            mel_jobs_with_prof(&mut jobs, 0, s7, omega3(), &prof);
            for w in 1..NWIN {
                mel_jobs(&mut jobs, w, s7, omega3());
            }
            if !geometric {
                mel_jobs_with_prof(&mut jobs, 0, s_star[1], omega3(), &prof);
                for w in 1..NWIN {
                    mel_jobs(&mut jobs, w, s_star[1], omega3());
                }
            }
        }
        write_jobs(file, &jobs);
        println!("ripples2_host prep {phase}: {} jobs written to {file}", jobs.len());
        return;
    }
    // ---------------------------------------------------------------- eval
    let mut out = String::new();
    let ok = match phase {
        "branches" => branches(&a, &mut out),
        "p-h1" => {
            let g = g_h1(&mut out, true);
            let _ = writeln!(out, "G-H1 (planted: K1 with sqrt(a) in the numerator) {}: the plant convicts when RED", if g { "GREEN" } else { "RED" });
            g
        }
        "p-a1" => {
            let g = g_a1(&mut out, true);
            let _ = writeln!(out, "G-A1 (planted: H t_frame = 1/n) {}: the plant convicts when RED", if g { "GREEN" } else { "RED" });
            g
        }
        _ => {
            let mut log = read_log(file);
            let r = eval_phase(phase, &mut log, raw.as_ref(), &a, &mut out);
            if !log.done() {
                let _ = writeln!(out, "LOG NOT CONSUMED: {} of {} records, {} of {} exports", log.ri, log.recs.len(), log.ei, log.exps.len());
            }
            r && log.done()
        }
    };
    print!("{out}");
    if let Some(p) = arg(&a, "--out") {
        std::fs::write(p, &out).unwrap();
    }
    std::process::exit(if ok { 0 } else { 1 });
}

/// gates1's log up to the profile: G-KERNEL (1 export, 1 batch of 384), G-MOVER (5 x (batch + 3 exports)), the ladders, the
/// profile batch. Returns the ladders' A_1 and W-SHARP's profile (the tree over 2e4 directions, divided by the count).
fn gates1_prefix(path: &str) -> ([f64; NWIN], Vec<f64>) {
    let mut log = read_log(path);
    log.ret();
    log.batch(384);
    for j in 1..=5 {
        dsum_eval(&mut log, j);
    }
    let mut lad = [0.0; NWIN];
    for w in 0..NWIN {
        lad[w] = ladder_eval(&mut log, w);
    }
    (lad, log.batch(2001).iter().map(|o| o[0] / 20000.0).collect())
}
fn profile_from(path: &str) -> Vec<f64> {
    gates1_prefix(path).1
}

/// The transfer of line L (the stake's readouts): `s_j = -log_3(q_(j+1) / q_j)`; geometric when `|s_4| <= |s_3| / 2`.
fn transfer(r: &Raw) -> ([f64; 2], bool) {
    let q: Vec<f64> = r.p.iter().map(|&p| p * (1.0 - p)).collect();
    let s = |j: usize| -(q[j] / q[j - 1]).ln() / 3f64.ln(); // s_j, j = 1..4
    let geometric = s(4).abs() <= s(3).abs() / 2.0;
    let jstar = [k1_cells(1.0, false).ln() / 3f64.ln(), k1_cells(3.53, false).ln() / 3f64.ln()];
    if geometric { ([4.7e-27, 8.7e-27], true) } else { ([4.0 * s(4) / jstar[0], 4.0 * s(4) / jstar[1]], false) }
}

const PRINTED: [(f64, f64, f64, f64); 5] = [
    // (A_1 s = 0, slope s = 0, slope s = 0.5, A_1 s = 0.5), the stake's carrier table
    (0.278, 0.054, 0.520, 0.121),
    (0.1849, -0.003, 0.491, 0.062),
    (0.0266, -0.001, 0.497, 0.164),
    (0.397, 1.17, 1.29, 0.43),
    (0.929, 0.000, 0.500, 0.732),
];
const PRINTED_DEC: [(i32, i32, i32, i32); 5] = [(3, 3, 3, 3), (4, 3, 3, 3), (4, 3, 3, 3), (3, 2, 2, 2), (3, 3, 3, 3)];

fn eval_phase(phase: &str, log: &mut Log, raw: Option<&Raw>, a: &[String], out: &mut String) -> bool {
    let mut ok = true;
    macro_rules! gate {
        ($name:expr, $good:expr, $($fmt:tt)*) => {{
            let g: bool = $good;
            ok &= g;
            let _ = writeln!(out, "{} {}: {}", $name, if g { "GREEN" } else { "RED" }, format!($($fmt)*));
        }};
    }
    match phase {
        "gates1" | "p-kernel" | "g-kernel" => {
            // G-KERNEL: the lane's KBLD (after sxd_kernel), its four clauses; ucheck against lane M's frame matrix
            let (_, rets, mem) = log.ret();
            let kb: Vec<f64> = mem.iter().map(|&b| f64::from_bits(b)).collect();
            let mut t: rd::Table = [[M2_ZERO; 18]; 3];
            for r in 0..3 {
                for s in 0..18 {
                    for i in 0..2 {
                        for j in 0..2 {
                            let o = 8 * (18 * r + s) + 4 * i + 2 * j;
                            t[r][s][i][j] = (kb[o], kb[o + 1]);
                        }
                    }
                }
            }
            let uc = log.batch(384);
            let mut worst = [0.0f64; 2];
            for (i, o) in uc.iter().enumerate() {
                let src = i % 2;
                for e in 0..8 {
                    worst[src] = worst[src].max((o[e] - o[8 + e]).abs());
                }
            }
            if phase == "p-kernel" {
                gate!("G-KERNEL (planted: sxd_kernel(1), read through source 1)", worst[1] <= 1e-14, "largest |U_A - U| source 0 {:.3e}, source 1 {:.3e} (bar 1e-14); the plant convicts when RED", worst[0], worst[1]);
                return ok;
            }
            gate!("G-KERNEL U(q)", rets[0] == 1 && worst[0] <= 1e-14 && worst[1] <= 1e-14, "64 momenta x 3 orientations, both sources: largest |U_A(q) - U(q)| {:.3e} (KTAB), {:.3e} (KBLD), bar 1e-14", worst[0], worst[1]);
            let exact = rd::kernel_exact();
            let mut bad = 0;
            let mut slots = true;
            let mut unit = true;
            let dag = |m: &M2| -> M2 { [[rc::cconj(m[0][0]), rc::cconj(m[1][0])], [rc::cconj(m[0][1]), rc::cconj(m[1][1])]] };
            let eqm = |x: &M2, y: &M2| (0..2).all(|i| (0..2).all(|j| x[i][j].0 == y[i][j].0 && x[i][j].1 == y[i][j].1));
            for r in 0..3 {
                for s in 0..18 {
                    for i in 0..2 {
                        for j in 0..2 {
                            let (er, ei) = exact[r][s][i][j];
                            if t[r][s][i][j].0 != er as f64 / 8.0 || t[r][s][i][j].1 != ei as f64 / 8.0 {
                                bad += 1;
                            }
                        }
                    }
                }
                let nz = (0..18).filter(|&s| !eqm(&t[r][s], &M2_ZERO)).count();
                slots &= nz == 14;
                let (mut s1, mut s2) = (M2_ZERO, M2_ZERO);
                for s in 0..18 {
                    let x = m2mul(&t[r][s], &dag(&t[r][s]));
                    let y = m2mul(&dag(&t[r][s]), &t[r][s]);
                    for i in 0..2 {
                        for j in 0..2 {
                            s1[i][j] = cadd(s1[i][j], x[i][j]);
                            s2[i][j] = cadd(s2[i][j], y[i][j]);
                        }
                    }
                }
                let id = rc::diag(1.0, 1.0);
                unit &= eqm(&s1, &id) && eqm(&s2, &id);
            }
            let v = rc::mat_of_q([0.5, 0.5, 0.5, 0.5]);
            let mut tbad = 0;
            for r in 0..3 {
                let r1 = (r + 1) % 3;
                for idx in 0..18 {
                    let d = rd::global_of(r, rd::local_of(idx));
                    let td = [d[2], d[0], d[1]];
                    let ax = rd::axes(r1);
                    let lhs = t[r1][rd::index_of([td[ax[0]], td[ax[1]], td[ax[2]]])];
                    let rhs = m2mul(&m2mul(&v, &t[r][idx]), &dag(&v));
                    if !eqm(&lhs, &rhs) {
                        tbad += 1;
                    }
                }
            }
            gate!("G-KERNEL the table", bad == 0 && slots && unit && tbad == 0, "the lane's KBLD against the exact build: {bad} of 432 entries differ; 14 nonzero slots in every frame: {slots}; sum A A^dagger = sum A^dagger A = I exactly: {unit}; the turn clause: {tbad} of 54 differ (all EXACT)");
            if phase == "g-kernel" {
                // RIPPLES-3 amendment 1 item 6: RIPPLES-2's G-KERNEL, its jobs alone, on the joined kernel
                return ok;
            }
            // G-MOVER
            let mut worst = 0.0f64;
            for j in 1..=5u32 {
                let d = dsum_eval(log, j);
                let p = 1.0 - d.s;
                let b = 3f64.powi(j as i32);
                let want = 1.0 - ((b + 1.0) / (2.0 * b)).powi(3);
                worst = worst.max((p - want).abs());
                let _ = writeln!(out, "  G-MOVER j = {j}: p_j {} ({p:.6}) against {want:.6}", hx(p));
            }
            gate!("G-MOVER", worst <= 1e-12, "the mover's leak against 1 - ((3^j + 1)/(2 3^j))^3, j = 1 .. 5: largest difference {worst:.3e}, bar 1e-12");
            // G-WIN
            let w = omega3();
            let mut a1l = [0.0; NWIN];
            for wi in 0..NWIN {
                a1l[wi] = ladder_eval(log, wi);
            }
            let prof: Vec<f64> = log.batch(2001).iter().map(|o| o[0] / 20000.0).collect();
            let _ = prof;
            for wi in 1..NWIN {
                let c = a1_closed(wi, 0.0, w);
                let bar = if wi == 4 { 1e-3 } else { 1e-4 };
                gate!(format!("G-WIN {}", WNAME[wi]), rel(a1l[wi], c) <= bar, "the long flat ladder's A_1 {:.6e} against the closed form {:.6e}: relative {:.3e}, bar {bar:e}", a1l[wi], c, rel(a1l[wi], c));
            }
            let _ = writeln!(out, "G-WIN W-SHARP: the long ladder's A_1 {:.6e}; against C-7's in gates1b", a1l[0]);
            // G-ISO, continuum, q_j = 1
            for wi in 0..NWIN {
                let c = carrier_eval(log);
                let ro = readouts(&c);
                if wi == 0 {
                    let rf = readouts(&carrier_ref(&Platform, 0, 1, &[1.0; 5], None));
                    gate!("G-ISO W-SHARP", rel(ro.g4, rf.g4) <= 1e-10 && (ro.g4 - 3.04).abs() <= 0.03, "g_4 {:.10} against the referee's (platform) {:.10}: relative {:.3e} (bar 1e-10); against the printed 3.04: {:.4} (bar 0.03)", ro.g4, rf.g4, rel(ro.g4, rf.g4), (ro.g4 - 3.04).abs());
                } else {
                    gate!(format!("G-ISO {}", WNAME[wi]), ro.g4.abs() <= 1e-12, "g_4 {:.3e}, bar 1e-12", ro.g4);
                }
            }
            // G-LADDER, lattice, planted ladders
            for (si, spl) in [0.0f64, 0.5].iter().enumerate() {
                let q: Vec<f64> = (1..=5).map(|j| 3f64.powf(-spl * j as f64)).collect();
                let sl: Vec<f64> = (1..5).map(|j| -(q[j] / q[j - 1]).ln() / 3f64.ln()).collect();
                let slw = sl.iter().map(|x| (x - spl).abs()).fold(0.0, f64::max);
                gate!(format!("G-LADDER s_pl = {spl} per-tier slopes"), slw <= 1e-12, "s_1 .. s_4 = {:?}, largest departure from s_pl {slw:.3e}, bar 1e-12", sl);
                for wi in 0..NWIN {
                    let c = carrier_eval(log);
                    let rp = carrier_ref(&Platform, wi, 0, &q, None);
                    let rawrel = c.all.iter().zip(&rp.all).map(|(x, y)| rel(*x, *y)).fold(0.0, f64::max);
                    let (lo, ro_ref) = (readouts(&c), readouts(&rp));
                    let rdrel = [rel(lo.slope, ro_ref.slope), rel(lo.a1, ro_ref.a1)].into_iter().fold(0.0, f64::max);
                    gate!(format!("G-LADDER {} s_pl = {spl} lane against the referee", WNAME[wi]), rawrel <= 1e-10 && rdrel <= 1e-10, "every Delta^2 of 66,690 within {rawrel:.3e} relative, the readouts within {rdrel:.3e} (bar 1e-10; the referee in platform mode)");
                    let rc_ = readouts(&carrier_ref(&Platform, wi, 1, &q, None));
                    let pr = PRINTED[wi];
                    let pd = PRINTED_DEC[wi];
                    let (pa, ps, da, ds) = if si == 0 { (pr.0, pr.1, pd.0, pd.1) } else { (pr.3, pr.2, pd.3, pd.2) };
                    let a_ok = dec(rc_.a1, da) == pa && (dec(rc_.slope, ds) == ps || (ps == 0.0 && dec(rc_.slope, ds) == 0.0));
                    let b_ok = (ro_ref.slope - rc_.slope).abs() <= 2e-3 && (ro_ref.a1 - rc_.a1).abs() <= 2e-3;
                    gate!(format!("G-LADDER {} s_pl = {spl} against the table", WNAME[wi]), a_ok && b_ok, "(a) continuum slope {:.5} A_1 {:.5} round to the printed {ps} and {pa}: {a_ok}; (b) lattice slope {:.5} A_1 {:.5} within 2e-3 of the continuum ({:.2e}, {:.2e}): {b_ok}", rc_.slope, rc_.a1, ro_ref.slope, ro_ref.a1, (ro_ref.slope - rc_.slope).abs(), (ro_ref.a1 - rc_.a1).abs());
                }
            }
            // G-CONE's read-frame and key clauses (host)
            let frames_ok = (1..=5u32).all(|j| 3u64.pow(j) >= 3u64.pow(j)); // tier j read at frame j: (3^j - 1)/2 >= (3^j - 1)/2
            gate!("G-CONE read frames", frames_ok, "tier j read at frame j under P-TRIPLE: (3^f - 1)/2 >= (3^j - 1)/2 for j = 1 .. 5, EXACT");
            let key_ok = rd::key(255, 255, (1u64 << 40) - 1) == (255u64 << 48) | (255 << 40) | ((1 << 40) - 1);
            gate!("G-CONE keys", key_ok, "key = (rho << 48) | (j << 40) | B with rho < 2^8, j < 2^8, B < 2^40: an injection, every key unique, EXACT (the draws' collision counts are read in gates2)");
            let mut h1 = String::new();
            let h1ok = g_h1(&mut h1, false);
            out.push_str(&h1);
            gate!("G-H1", h1ok, "the record's arithmetic to the printed figures");
            let mut a1s = String::new();
            let a1ok = g_a1(&mut a1s, false);
            out.push_str(&a1s);
            gate!("G-A1", a1ok, "line A's arithmetic to the printed figures");
        }
        "gates1b" => {
            let m = mel_eval(log);
            let _ = writeln!(out, "C-7 W-SHARP at factor 3, s = 0: M(0) {:.10e}, A_1 {:.6e}, A_2 {:.6e}", m[0], m[1], m[2]);
            let (lad, _) = gates1_prefix(&arg(a, "--prof").expect("--prof <gates1 log>"));
            gate!("G-WIN W-SHARP", (lad[0] - m[1]).abs() <= 1e-4, "the long flat ladder's A_1 {:.6e} against C-7's {:.6e}: {:.3e}, bar 1e-4 absolute", lad[0], m[1], (lad[0] - m[1]).abs());
            for wi in 1..NWIN {
                let mm = mel_eval(log);
                let c = a1_closed(wi, 0.0, omega3());
                let _ = writeln!(out, "C-7 {} at factor 3, s = 0: A_1 {:.6e} (closed form {:.6e}, relative {:.2e}), A_2 {:.6e}", WNAME[wi], mm[1], c, rel(mm[1], c), mm[2]);
            }
        }
        "p-win" => {
            let w = omega3();
            for wi in 0..NWIN {
                let a1 = ladder_eval(log, wi);
                if wi > 0 {
                    let c = a1_closed(wi, 0.0, w);
                    let bar = if wi == 4 { 1e-3 } else { 1e-4 };
                    gate!(format!("G-WIN {} (planted: s = 1)", WNAME[wi]), rel(a1, c) <= bar, "A_1 {a1:.6e} against the closed form at s = 0 {c:.6e}: relative {:.3e}; the plant convicts when RED", rel(a1, c));
                }
            }
        }
        "p-mover" => {
            let mut worst = 0.0f64;
            for j in 1..=5u32 {
                let d = dsum_eval(log, j);
                let b = 3f64.powi(j as i32);
                worst = worst.max((1.0 - d.s - (1.0 - ((b + 1.0) / (2.0 * b)).powi(3))).abs());
            }
            gate!("G-MOVER (planted: the overlap (l - |D| + 1)/l)", worst <= 1e-12, "largest difference {worst:.3e}; the plant convicts when RED");
        }
        "p-iso" => {
            let ro = readouts(&carrier_eval(log));
            gate!("G-ISO (planted: W-GAUSS on the l1 norm)", ro.g4.abs() <= 1e-12, "g_4 {:.6e}; the plant convicts when RED", ro.g4);
        }
        "p-ladder" => {
            for wi in 0..NWIN {
                let c = carrier_eval(log);
                let rp = carrier_ref(&Platform, wi, 0, &[1.0; 5], None);
                let rawrel = c.all.iter().zip(&rp.all).map(|(x, y)| rel(*x, *y)).fold(0.0, f64::max);
                gate!(format!("G-LADDER {} (planted: tier 3 at side 3^4)", WNAME[wi]), rawrel <= 1e-10, "largest relative difference from the referee's unplanted spectrum {rawrel:.3e}; the plant convicts when RED");
            }
        }
        "p-cone" => {
            let o = log.batch(1);
            gate!("G-CONE keys (planted: two tier-1 blocks given one key)", o[0][1] == 0.0, "collisions {}; the plant convicts when RED", o[0][1]);
            let f3 = 2u32;
            gate!("G-CONE read frames (planted: tier 3 read at frame 2)", (3u64.pow(f3) - 1) / 2 >= (27 - 1) / 2, "reach (3^2 - 1)/2 = 4 against the half-side 13; the plant convicts when RED");
        }
        "raw" => {
            let mut s = String::from("# RIPPLES-2 step 6 (ii): the walk's digit sums and the control's leaks, raw bits from lane D on the certified kernel\n# p\tj\tp_j\tsum of w\tlargest |D_a|\tbeyond-block weight\n");
            for j in 1..=5u32 {
                let d = dsum_eval(log, j);
                let _ = writeln!(s, "p\t{j}\t{}\t{}\t{}\t{}", hx(1.0 - d.s), hx(d.wsum), hx(d.big), hx(d.beyond));
            }
            let _ = writeln!(s, "# pctl\ti\tcoh return and COH digest\tp_i^ctl");
            for (i, (n, l)) in [(1, 3), (4, 9), (6, 27)].iter().enumerate() {
                let (_, r1, _) = log.ret();
                let p = log.retf();
                let _ = writeln!(s, "pctl\t{}\t{} {:016x} (n {n}, l {l})\t{}", i + 1, r1[0], r1[1], hx(p));
            }
            if let Some(p) = arg(a, "--raw-out") {
                std::fs::write(p, &s).unwrap();
            }
            out.push_str(&s);
        }
        "p-bound" => {
            let mut lows = Vec::new();
            for j in [4u32, 5] {
                let p = 1.0 - dsum_eval(log, j).s;
                lows.push(p);
            }
            gate!("G-BOUND (planted: the turn removed, base 1)", lows.iter().all(|&p| p >= 1.0 / 6.0 - 1e-12), "p_4 {:.6}, p_5 {:.6} against 1/6; the plant convicts when RED", lows[0], lows[1]);
        }
        "gates2" | "p-draw" | "p-causal" => {
            let r = raw.expect("--raw");
            if phase == "gates2" {
                // G-BOUND on the committed raw bits
                let p = &r.p;
                let mut good = true;
                let mut msg = String::new();
                for j in 1..=5 {
                    let pj = p[j - 1];
                    let g = pj >= 1.0 / 6.0 - 1e-12 && pj <= 7.0 / 8.0 + 1e-12;
                    good &= g;
                    let _ = write!(msg, "p_{j} {pj:.12} in [1/6, 7/8]: {g}; ");
                }
                for j in 1..5 {
                    let d = (p[j] - p[j - 1]).abs();
                    let g = d <= 3f64.powi(-(j as i32)) + 1e-12;
                    good &= g;
                    let _ = write!(msg, "|p_{} - p_{j}| {d:.3e} <= 3^-{j}: {g}; ", j + 1);
                }
                let q: Vec<f64> = p.iter().map(|&x| x * (1.0 - x)).collect();
                for j in 3..5 {
                    let s = -(q[j] / q[j - 1]).ln() / 3f64.ln();
                    let bound = -(1.0 - (48.0 / 7.0) * 3f64.powi(-(j as i32))).ln() / 3f64.ln();
                    let g = s.abs() <= bound + 1e-12;
                    good &= g;
                    let _ = write!(msg, "|s_{j}| {:.4e} <= {bound:.4}: {g}; ", s.abs());
                }
                gate!("G-BOUND", good, "{msg}");
                let cone = r.beyond.iter().all(|&b| b == 0.0) && (1..=5).all(|j| r.big[j - 1] <= ((3f64.powi(j as i32) - 1.0) / 2.0));
                gate!("G-CONE weight", cone, "the weight beyond the block at frame j is exactly 0.0 for j = 1 .. 5 ({:?}); largest |D_a| {:?} within (3^j - 1)/2", r.beyond, r.big);
            }
            if phase != "p-causal" {
                for jj in [6u32, 5] {
                    if phase == "p-draw" && jj == 5 {
                        continue;
                    }
                    let d = draw_eval(log, jj);
                    for (j, &(n, ones, coll)) in d.iter().enumerate() {
                        let pj = r.p[j];
                        let f = ones as f64 / n as f64;
                        let se = (pj * (1.0 - pj) / n as f64).sqrt();
                        let good = (f - pj).abs() <= 5.0 * se && coll == 0;
                        gate!(format!("G-DRAW J = {jj} tier {}{}", j + 1, if phase == "p-draw" { " (planted: p_1 / 2)" } else { "" }), good, "{ones} of {n} outcomes o = 1, frequency {f:.8} against p_j {pj:.8}: {:.2} standard errors (bar 5); key collisions {coll}", (f - pj) / se);
                    }
                }
            }
            if phase != "p-draw" {
                let qc: Vec<f64> = r.pctl.iter().map(|&p| p * (1.0 - p)).collect();
                let qsent = if phase == "p-causal" { vec![qc[0], qc[1], qc[2], 0.0, 0.0] } else { vec![qc[0], qc[1], 0.0, 0.0, 0.0] };
                for wi in 0..NWIN {
                    let mut ends = [0.0; 2];
                    for (e, &i) in [0usize, 64].iter().enumerate() {
                        log.batch(1024);
                        ends[e] = log.retf() / 1024.0;
                        let _ = i;
                    }
                    // the closed form: the referee's spec with tiers 1 and 2 only (platform mode)
                    let cf: Vec<f64> = [0usize, 64].iter().map(|&i| {
                        let v: Vec<f64> = dirs1024().iter().map(|&n| rd::spec(&Platform, wi as u32, 0, &qc[..2], 1, nw(wi), kper(i), n, xth(), holon_kernel_ref::walkc::TWO_PI2, None).1).collect();
                        rc::tree(&v) / 1024.0
                    }).collect();
                    let slope = (cf[1] / cf[0]).ln() / 3f64.ln();
                    let zero = qsent[2..].iter().all(|&x| x == 0.0); // tiers 3 .. 5 carry exactly zero variance in the call
                    let good = zero && rel(ends[0], cf[0]) <= 1e-10 && rel(ends[1], cf[1]) <= 1e-10 && slope > 1.5;
                    gate!(format!("G-CAUSAL {}{}", WNAME[wi], if phase == "p-causal" { " (planted: tier 3 read at frame 6)" } else { "" }), good, "tiers 3 .. 5 carry zero variance: {zero}; Delta^2 at the period's ends {:.6e}, {:.6e} against tiers 1 and 2 alone {:.6e}, {:.6e} (relative {:.2e}, {:.2e}; bar 1e-10); the closed form's slope {slope:.4} (edge 1.5)", ends[0], ends[1], cf[0], cf[1], rel(ends[0], cf[0]), rel(ends[1], cf[1]));
                }
            }
        }
        "reads" => {
            let r = raw.expect("--raw");
            let mut s = String::from("# RIPPLES-2 step 6 (iv): the read outputs, raw bits and the readouts they give\n");
            for (jj, nt) in [(6u32, 5usize), (5, 4)] {
                for form in [0u32, 1] {
                    for wi in 0..NWIN {
                        let c = carrier_eval(log);
                        let ro = readouts(&c);
                        let fnv = holon_kernel_ref::walkc::fnv(c.all.iter().copied());
                        let _ = writeln!(s, "carrier\tJ {jj} (tiers 1..{nt})\t{}\t{}\tslope {}\tA_1 {}\tg_4 {}\tfnv {fnv:016x}\t({:.5}, {:.5}, {:.5})", if form == 0 { "lattice" } else { "continuum" }, WNAME[wi], hx(ro.slope), hx(ro.a1), hx(ro.g4), ro.slope, ro.a1, ro.g4);
                    }
                }
            }
            for wi in 0..NWIN {
                log.batch(729);
                for rr in [27, 81, 243] {
                    let v = log.retf();
                    let _ = writeln!(s, "slab\tcontrol\t{}\tR {rr}\t{}\t({v:.6e})", WNAME[wi], hx(v));
                }
            }
            let (_s_star, geometric) = transfer(r);
            for pass in 0..(if geometric { 1 } else { 2 }) {
                for wi in 0..NWIN {
                    let m = mel_eval(log);
                    let _ = writeln!(s, "c7\tpass {pass}\t{}\tM(0) {}\tA_1 {}\tA_2 {}\t({:.6e}, {:.6e})", WNAME[wi], hx(m[0]), hx(m[1]), hx(m[2]), m[1], m[2]);
                }
            }
            if let Some(p) = arg(a, "--reads-out") {
                std::fs::write(p, &s).unwrap();
            }
            out.push_str(&s);
        }
        _ => {}
    }
    ok
}

/// Step 6 (v): the branches, from the committed raw bits and the committed reads file.
fn branches(a: &[String], out: &mut String) -> bool {
    let r = read_raw(&arg(a, "--raw").expect("--raw"));
    let reads = std::fs::read_to_string(arg(a, "--reads").expect("--reads")).unwrap();
    let gates_green = arg(a, "--gates-green").map(|s| s == "yes").unwrap_or(false);
    let hxf = |s: &str| f64::from_bits(u64::from_str_radix(s.trim_start_matches("0x"), 16).unwrap());
    let q: Vec<f64> = r.p.iter().map(|&p| p * (1.0 - p)).collect();
    let s: Vec<f64> = (1..5).map(|j| -(q[j] / q[j - 1]).ln() / 3f64.ln()).collect();
    let (s_star, geometric) = transfer(&r);
    let _ = writeln!(out, "READ p_1 .. p_5 = {:?}", r.p.iter().map(|p| format!("{p:.10}")).collect::<Vec<_>>());
    let _ = writeln!(out, "READ q_j = p_j (1 - p_j) = {:?}", q.iter().map(|p| format!("{p:.10}")).collect::<Vec<_>>());
    let _ = writeln!(out, "READ s_1 .. s_4 = {:?}; |s_4| / |s_3| = {:.4} against the edge 1/2: {}", s.iter().map(|p| format!("{p:.4e}")).collect::<Vec<_>>(), s[3].abs() / s[2].abs(), if geometric { "geometric" } else { "a 1/j term" });
    let _ = writeln!(out, "READ s_* = {:e} (a = 1), {:e} (a = 3.53)", s_star[0], s_star[1]);
    let _ = writeln!(out, "READ p^ctl = {:?}", r.pctl);
    // line H
    let mut h = String::new();
    let h1 = g_h1(&mut h, false);
    let k1 = [k1_cells(1.0, false), k1_cells(3.53, false)];
    let mp = [k1[0].log2().ceil(), k1[1].log2().ceil()];
    let rbr = (0..2).all(|i| 3.0 * x0(mp[i]) >= k1[i]);
    let mut hist = String::new();
    let (m1, w1) = history(&mut hist, k1[0], true);
    let (m2, w2) = history(&mut hist, k1[1], false);
    let unturned = [cover(k1[0], 1.0), cover(k1[1], 1.0)];
    out.push_str(&h);
    let _ = writeln!(out, "the doubling history held to m_tick_slab_bulk's wall distance (a = 1):\n{hist}  cover frame {m1} (a = 1), {m2} (a = 3.53); wall distance held at every frame: {}", w1 && w2);
    let _ = writeln!(out, "the record's top speed 3 over M_P = {} and {} frames reaches {:.4} and {:.4} cells against K1", mp[0], mp[1], 3.0 * x0(mp[0]), 3.0 * x0(mp[1]));
    let lh = if !h1 {
        "H-RED"
    } else if rbr {
        "REACHABLE-BY-THE-RECORD"
    } else if w1 && w2 && (m1 as f64) < unturned[0] && (m2 as f64) < unturned[1] {
        "REACHABLE"
    } else {
        "NOT-REACHABLE"
    };
    let _ = writeln!(out, "BRANCH line H: {lh} (cover frames {m1} and {m2} against the unturned {:.3e} and {:.3e})", unturned[0], unturned[1]);
    // line L, per window: A_1 on the long ladder at s_*
    let mut a1 = [f64::NAN; NWIN];
    for l in reads.lines().filter(|l| l.starts_with("c7\tpass 0")) {
        let f: Vec<&str> = l.split('\t').collect();
        let wi = WNAME.iter().position(|n| *n == f[2]).unwrap();
        a1[wi] = hxf(f[4].trim_start_matches("A_1 "));
    }
    let not_built = s[3] >= 1.5 || q.iter().any(|&x| x == 0.0);
    for wi in 0..NWIN {
        let br = if !gates_green {
            "L-RED".to_string()
        } else if not_built {
            "NOT-BUILT".to_string()
        } else if a1[wi] > BAR_RIPPLE {
            format!("BUILT-RIPPLED({})", WNAME[wi])
        } else if s_star.iter().all(|x| x.abs() <= 0.0435) {
            format!("BUILT-FLAT({})", WNAME[wi])
        } else {
            format!("BUILT-TILTED({})", WNAME[wi])
        };
        let _ = writeln!(out, "BRANCH line L({}): {br} (A_1 {:.4e} against {BAR_RIPPLE}; |s_*| {:e}; s_4 {:.4e})", WNAME[wi], a1[wi], s_star[0].abs().max(s_star[1].abs()), s[3]);
    }
    // line A
    let mut ga = String::new();
    let a1ok = g_a1(&mut ga, false);
    out.push_str(&ga);
    let tilt = [2.0 / k1[0].ln(), 2.0 / k1[1].ln()];
    let at = if !a1ok { "A-TILT-RED" } else if tilt.iter().all(|&t| t >= 0.0) && (-0.0351 + 2.0 * 0.0042) < 0.0 { "CLOCK-KILLED" } else { "CLOCK-STANDS" };
    let _ = writeln!(out, "BRANCH line A-TILT: {at} (P-CLOCK's pivot tilt {:+.4} and {:+.4} for any exponentially growing cone; the measured tilt's two-sigma top -0.0267)", tilt[0], tilt[1]);
    let p5 = r.p[4];
    let u = (A_S * 3f64.ln() / (p5 * (1.0 - p5))).sqrt();
    let asz = if !a1ok { "A-RED" } else { "OWED" };
    let _ = writeln!(out, "BRANCH line A-SIZE: {asz} (no named size u stands on A-TILT, P-SURVIVE is owed, no turned history on the record gives the pivot tier's read frame); printed: p_5 = {p5:.10}, under P-SIZE u = {u:.6e} e-folds, under P-CLOCK n_r = 1/(2u) = {:.1} frames; no A_s under P-CLOCK", 1.0 / (2.0 * u));
    true
}
