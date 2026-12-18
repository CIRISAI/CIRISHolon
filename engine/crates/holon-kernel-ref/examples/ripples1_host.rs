//! RIPPLES-1's host (`conformance/omega/RIPPLES1_STAKE.md` as amended by `RIPPLES1_AMEND1.md` to `RIPPLES1_AMEND3.md`, on lane C of
//! `SPEC_S1X_AMEND7.md`). Three jobs:
//!
//! - `specs <phase> <out.tsv>`: the two-point functions a phase needs, one spec per `P_O(k)`, for `engine/kernel/gate_s1x/ripples_po.mjs`;
//! - `replay <specs.tsv> <dir> [--threads N]`: every block of `<dir>/blocks.bin` re-executed on the referee in kernel mode
//!   (`walkc::eval_c`, fn 3), compared in bits (`O0`, `O1`), and every spec's `S` recomputed as the bound tree of its blocks and
//!   compared with the lane's (`results.tsv`); writes `<dir>/rows.tsv` (the lane's rows, each marked EQUAL) only when every block
//!   and every `S` is equal, exit 1 otherwise (amendment 3 item 9: one difference voids the run);
//! - `eval <phase> <rows.tsv ...>`: the stake's gates and branches on replayed rows.
#![allow(clippy::needless_range_loop)]
use holon_kernel_ref::walkc::{eval_c, Kernel, Platform};
use holon_unify::ripples_c as rc;
use std::f64::consts::PI;
use std::fmt::Write as _;
use std::io::Read;

pub const DIRS: [[i64; 3]; 3] = [[1, 0, 0], [1, 1, 0], [1, 1, 1]];
pub const LS: [i64; 3] = [512, 1024, 2048];
pub const T_A1: f64 = 0.14112;
pub const T_A353: f64 = 0.26514;

#[derive(Clone, Debug)]
pub struct Spec {
    pub tag: String,
    pub l: i64,
    pub d: [i64; 3],
    pub p: i64,
    pub state: i64,
    pub vertex: i64,
    pub rule: i64,
    pub par: [f64; 3],
    pub skip0: i64,
}
impl Spec {
    fn line(&self) -> String {
        format!("{}\t{}\t{}\t{}\t{}\t{}\t{}\t{}\t{}\t{:?}\t{:?}\t{:?}\t{}", self.tag, self.l, self.d[0], self.d[1], self.d[2], self.p, self.state, self.vertex, self.rule, self.par[0], self.par[1], self.par[2], self.skip0)
    }
    fn nblk(&self) -> usize {
        ((self.l * self.l * self.l) as usize).div_ceil(1024)
    }
    fn rec(&self, blk: usize) -> [f64; 16] {
        let mut r = [0.0; 16];
        r[0] = self.l as f64;
        for a in 0..3 {
            r[4 + a] = self.d[a] as f64;
        }
        r[7] = self.p as f64;
        r[8] = self.state as f64;
        r[9] = self.vertex as f64;
        r[10] = self.rule as f64;
        r[11..14].copy_from_slice(&self.par);
        r[15] = (10 + 32 * self.skip0) as f64 + 64.0 * blk as f64;
        r
    }
}
fn parse_specs(path: &str) -> Vec<Spec> {
    std::fs::read_to_string(path)
        .expect("specs")
        .lines()
        .filter(|l| !l.trim().is_empty() && !l.starts_with('#'))
        .map(|l| {
            let f: Vec<&str> = l.split('\t').collect();
            let n = |i: usize| f[i].parse::<f64>().unwrap();
            Spec { tag: f[0].into(), l: n(1) as i64, d: [n(2) as i64, n(3) as i64, n(4) as i64], p: n(5) as i64, state: n(6) as i64, vertex: n(7) as i64, rule: n(8) as i64, par: [n(9), n(10), n(11)], skip0: n(12) as i64 }
        })
        .collect()
}
fn sp(tag: &str, l: i64, d: [i64; 3], p: i64, state: i64, vertex: i64, par: [f64; 3], skip0: i64) -> Spec {
    Spec { tag: tag.into(), l, d, p, state, vertex, rule: 0, par, skip0 }
}
fn md(m: i64, d: [i64; 3]) -> [i64; 3] {
    [m * d[0], m * d[1], m * d[2]]
}
/// line P's read set momenta: `m` in `{L/256, L/128, L/64, L/32, L/16}` (the four windows and their doubles), three `d`
fn read_ms(l: i64) -> Vec<i64> {
    vec![l / 256, l / 128, l / 64, l / 32, l / 16]
}

pub fn specs(phase: &str) -> Vec<Spec> {
    let mut v = Vec::new();
    match phase {
        // G-C0: C0 at p = 0.3 on the frame, the count vertex, W_R and W_S (m = L/256, L/128 and their doubles), every L
        "g-c0" => {
            for l in LS {
                for m in [l / 256, l / 128, l / 64] {
                    for d in DIRS {
                        v.push(sp("g-c0", l, md(m, d), 0, 0, 0, [0.3, 0.0, 0.0], 0));
                    }
                }
            }
        }
        // G0-P1 at L = 512: occupation p0 + p1 cos(32 q_1)
        "p-g0p1" => {
            for m in [2, 4, 8] {
                for d in DIRS {
                    v.push(sp("p-g0p1", 512, md(m, d), 0, 1, 0, [0.5, 0.4, 32.0], 0));
                }
            }
        }
        // G-PAULI-P: state 6 (C = 1.5 I) at L = 512, m = L/256
        "p-pauli" => {
            for d in DIRS {
                v.push(sp("p-pauli", 512, md(2, d), 0, 6, 0, [0.0; 3], 0));
            }
        }
        // G-AN-SUM: state 5, r = 0.8, every read momentum, every L; its plant drops q = 0 at L = 512
        "g-an-sum" | "p-an-sum" => {
            let (ls, sk): (Vec<i64>, i64) = if phase == "g-an-sum" { (LS.to_vec(), 0) } else { (vec![512], 1) };
            for l in ls {
                for m in read_ms(l) {
                    for d in DIRS {
                        v.push(sp(phase, l, md(m, d), 0, 5, 0, [0.8, 0.0, 0.0], sk));
                    }
                }
            }
        }
        // G-SUM: the filled band at L = 64, every k, frame and beat; its plant drops q = 0 on the frame
        "g-sum" | "p-sum" => {
            let carriers: Vec<i64> = if phase == "g-sum" { vec![0, 1] } else { vec![0] };
            for p in carriers {
                for i in 0..64 * 64 * 64 {
                    let d = [i % 64, (i / 64) % 64, i / 4096];
                    v.push(sp(phase, 64, d, p, 2, 0, [0.0; 3], if phase == "p-sum" { 1 } else { 0 }));
                }
            }
        }
        // G-FS: the band filled to mu = pi/4 on the frame at L = 256, m in {1, 2, 4, 8, 16}; its plant moves mu one shell
        "g-fs" | "p-fs" => {
            let mu = if phase == "g-fs" { PI / 4.0 } else { PI / 4.0 + 2.0 * PI / 256.0 };
            for m in [1, 2, 4, 8, 16] {
                for d in DIRS {
                    v.push(sp(phase, 256, md(m, d), 0, 4, 0, [mu, 0.0, 0.0], 0));
                }
            }
        }
        // the slab spectra along e_z, every m in [0, L): C0 for G-SLAB; C1's count on the frame for G0-P3 (L = 512)
        "slab-c0" => {
            for l in [256, 512] {
                for m in 0..l {
                    v.push(sp("slab-c0", l, [0, 0, m], 0, 0, 0, [0.3, 0.0, 0.0], 0));
                }
            }
        }
        "slab-c1n-frame" => {
            for m in 0..512 {
                v.push(sp("slab-c1n-frame", 512, [0, 0, m], 0, 2, 0, [0.0; 3], 0));
            }
        }
        // line P's read set (amendment 7 section 10; amendment 3 item 1): C1 and C2 (both widths) on n and E, frame and beat, the
        // read momenta m in {L/256 .. L/16}, three d, one box per phase
        "r-p512" | "r-p1024" | "r-p2048" => {
            let l: i64 = phase[3..].parse().unwrap();
            for (state, temps) in [(2i64, vec![0.0]), (3, vec![T_A1, T_A353])] {
                for t in temps {
                    for vertex in [0, 1] {
                        for p in [0, 1] {
                            for m in read_ms(l) {
                                for d in DIRS {
                                    v.push(sp(phase, l, md(m, d), p, state, vertex, [temp(t, p), 0.0, 0.0], 0));
                                }
                            }
                        }
                    }
                }
            }
        }
        // C-3's slab spectra (amendment 2: P(k_m e_z), every m in [0, L)), C1 and C2, n and E, frame and beat, L = 256 and 512
        "r-slab256" | "r-slab512" => {
            let l: i64 = phase[6..].parse().unwrap();
            for (state, temps) in [(2i64, vec![0.0]), (3, vec![T_A1, T_A353])] {
                for t in temps {
                    for vertex in [0, 1] {
                        for p in [0, 1] {
                            for m in 0..l {
                                v.push(sp(phase, l, [0, 0, m], p, state, vertex, [temp(t, p), 0.0, 0.0], 0));
                            }
                        }
                    }
                }
            }
        }
        _ => panic!("unknown phase {phase}"),
    }
    v
}

/// C2's temperature in the carrier's own quasi-energy (amendment 7 section 2.2): `T` on the frame, `fl(3.0 * T)` on the beat.
pub fn temp(t: f64, p: i64) -> f64 {
    if p == 1 { 3.0 * t } else { t }
}
/// G-R6-FIX-P's mass `m^2 = 3^-8` as bits (amendment 7 section 2.5).
pub const M2_PLANT: f64 = 1.0 / 6561.0;
/// R6's direction `d / |d|` (the host's bits) and the flags of its zero components.
pub fn dhat(d: [i64; 3]) -> ([f64; 3], [f64; 3]) {
    let n = ((d[0] * d[0] + d[1] * d[1] + d[2] * d[2]) as f64).sqrt();
    ([d[0] as f64 / n, d[1] as f64 / n, d[2] as f64 / n], [(d[0] == 0) as i64 as f64, (d[1] == 0) as i64 as f64, (d[2] == 0) as i64 as f64])
}
fn words(path: &str) -> Vec<u64> {
    let mut b = Vec::new();
    std::fs::File::open(path).expect("open").read_to_end(&mut b).unwrap();
    b.chunks_exact(8).map(|c| u64::from_le_bytes(c.try_into().unwrap())).collect()
}

fn replay(specs_path: &str, dir: &str, threads: usize) -> bool {
    let specs = parse_specs(specs_path);
    let blocks = words(&format!("{dir}/blocks.bin"));
    let results = std::fs::read_to_string(format!("{dir}/results.tsv")).unwrap();
    let rows: Vec<&str> = results.lines().filter(|l| !l.starts_with('#')).collect();
    assert_eq!(rows.len(), specs.len(), "results and specs differ in length");
    let mut offs = Vec::with_capacity(specs.len());
    let mut o = 0usize;
    for s in &specs {
        offs.push(o);
        o += 2 * s.nblk();
    }
    assert_eq!(o, blocks.len(), "blocks.bin length");
    let pow3 = rc::pow3_table();
    // every block, in parallel: thread t takes the global block range [t chunk, (t + 1) chunk), mapped to (spec, block) through the
    // prefix sums of the specs' block counts
    let mut first = Vec::with_capacity(specs.len() + 1);
    let mut acc = 0usize;
    for s in &specs {
        first.push(acc);
        acc += s.nblk();
    }
    first.push(acc);
    let total = acc;
    let chunk = total.div_ceil(threads.max(1)).max(1);
    let differ: usize = std::thread::scope(|sc| {
        let hs: Vec<_> = (0..threads.max(1))
            .map(|t| {
                let (specs, blocks, offs, pow3, first) = (&specs, &blocks, &offs, &pow3, &first);
                sc.spawn(move || {
                    let (lo, hi) = (t * chunk, ((t + 1) * chunk).min(total));
                    let mut d = 0usize;
                    if lo >= hi {
                        return 0;
                    }
                    let mut i = first.partition_point(|&x| x <= lo) - 1;
                    for g in lo..hi {
                        while first[i + 1] <= g {
                            i += 1;
                        }
                        let b = g - first[i];
                        let out = eval_c(&Kernel, 3, &specs[i].rec(b), pow3).unwrap();
                        let at = offs[i] + 2 * b;
                        if out[0].to_bits() != blocks[at] || out[1].to_bits() != blocks[at + 1] || out[47] != 0.0 {
                            d += 1;
                        }
                    }
                    d
                })
            })
            .collect();
        hs.into_iter().map(|h| h.join().unwrap()).sum()
    });
    let work_len = total;
    let mut sdiff = 0usize;
    let mut out = String::from("#tag\tL\td\tp\tstate\tvertex\trule\tpar\tskip0\tS\tP\tnblk\tfnv_o0\taudited\taudit_differ\tdevice_nonzero_outputs\tguard_flags\treplay\n");
    for (i, s) in specs.iter().enumerate() {
        let o0: Vec<f64> = (0..s.nblk()).map(|b| f64::from_bits(blocks[offs[i] + 2 * b])).collect();
        let st = rc::tree(&o0);
        let f: Vec<&str> = rows[i].split('\t').collect();
        let lane_s = u64::from_str_radix(f[9].trim_start_matches("0x"), 16).unwrap();
        let audit_ok = f[14] == "0" && f[15] == "0" && f[16] == "0";
        if st.to_bits() != lane_s || !audit_ok || f[0] != s.tag {
            sdiff += 1;
        }
        let _ = writeln!(out, "{}\tEQUAL", rows[i]);
    }
    let ok = differ == 0 && sdiff == 0;
    println!("replay: {} specs, {} blocks ({} summands), {differ} blocks differ, {sdiff} sums, audits or tags differ: {}", specs.len(), work_len, work_len * 1024, if ok { "EQUAL" } else { "VOID" });
    if ok {
        std::fs::write(format!("{dir}/rows.tsv"), out).unwrap();
    }
    ok
}

// ------------------------------------------------------------------------------------------------ rows and gates
#[derive(Clone, Debug)]
pub struct Row {
    pub tag: String,
    pub l: i64,
    pub d: [i64; 3],
    pub p: i64,
    pub state: i64,
    pub vertex: i64,
    pub par: [f64; 3],
    pub skip0: i64,
    pub s: f64,
    pub pv: f64,
}
pub fn read_rows(path: &str) -> Vec<Row> {
    std::fs::read_to_string(path)
        .expect("rows")
        .lines()
        .filter(|l| !l.starts_with('#') && l.ends_with("EQUAL"))
        .map(|l| {
            let f: Vec<&str> = l.split('\t').collect();
            let hx = |s: &str| f64::from_bits(u64::from_str_radix(s.trim_start_matches("0x"), 16).unwrap());
            let d: Vec<i64> = f[2].split(',').map(|x| x.parse::<f64>().unwrap() as i64).collect();
            let par: Vec<f64> = f[7].split(',').map(|x| x.parse().unwrap()).collect();
            Row { tag: f[0].into(), l: f[1].parse().unwrap(), d: [d[0], d[1], d[2]], p: f[3].parse::<f64>().unwrap() as i64, state: f[4].parse::<f64>().unwrap() as i64, vertex: f[5].parse::<f64>().unwrap() as i64, par: [par[0], par[1], par[2]], skip0: f[8].parse::<f64>().unwrap() as i64, s: hx(f[9]), pv: hx(f[10]) }
        })
        .collect()
}
/// `|k|` of the lattice momentum `(2 pi / L) delta` (amendment 3 item 1), the host's f64.
pub fn kmag(l: i64, d: [i64; 3]) -> f64 {
    let n2 = (d[0] * d[0] + d[1] * d[1] + d[2] * d[2]) as f64;
    (2.0 * PI / l as f64) * n2.sqrt()
}
pub fn delta2(l: i64, d: [i64; 3], p: f64) -> f64 {
    let k = kmag(l, d);
    (k * k * k) * p / (2.0 * PI * PI)
}
/// The row at `(L, m d)` among `rows` with the same family.
fn at<'a>(rows: &'a [Row], l: i64, d: [i64; 3]) -> Option<&'a Row> {
    rows.iter().find(|r| r.l == l && r.d == d)
}
/// `s_d = log2(Delta^2(2 m d) / Delta^2(m d))`
fn slope_d(rows: &[Row], l: i64, m: i64, d: [i64; 3]) -> Option<f64> {
    let a = at(rows, l, md(m, d))?;
    let b = at(rows, l, md(2 * m, d))?;
    Some((delta2(l, b.d, b.pv) / delta2(l, a.d, a.pv)).log2())
}
/// G-PAULI on rows (amendment 3 item 7): every `P` of a state 0 .. 5 in `[-1e-12 (2 ||V||^2), 2 ||V||^2 (1 + 1e-12)]`.
fn pauli(rows: &[Row], out: &mut String) -> bool {
    let mut bad = 0usize;
    let mut n = 0usize;
    for r in rows {
        let v2 = if r.vertex == 0 { 1.0 } else { PI * PI };
        let ok = r.pv >= -1e-12 * 2.0 * v2 && r.pv <= 2.0 * v2 * (1.0 + 1e-12);
        n += 1;
        if !ok {
            bad += 1;
            let _ = writeln!(out, "  G-PAULI red row: {} L {} d {:?} state {} vertex {} P {:e}", r.tag, r.l, r.d, r.state, r.vertex, r.pv);
        }
    }
    let _ = writeln!(out, "G-PAULI {}: {} of {n} P_O in [0, 2 ||V||^2] within 1e-12 relative", if bad == 0 { "GREEN" } else { "RED" }, n - bad);
    bad == 0
}
fn eval_rows(phase: &str, rows: &[Row], out: &mut String) -> bool {
    let mut ok = true;
    match phase {
        "g-c0" | "p-g0p1" => {
            let ls: Vec<i64> = if phase == "g-c0" { LS.to_vec() } else { vec![512] };
            let mut worst = 0.0f64;
            for &l in &ls {
                for (wn, m) in [("W_R", l / 256), ("W_S", l / 128)] {
                    for d in DIRS {
                        let s = slope_d(rows, l, m, d).unwrap();
                        worst = worst.max((s - 3.0).abs());
                        let good = (s - 3.0).abs() <= 1e-12;
                        if !good || phase == "p-g0p1" {
                            let _ = writeln!(out, "  {} L {l} {wn} d {:?}: s_d {s:.15} (|s - 3| = {:.3e})", if good { "row" } else { "red row" }, d, (s - 3.0).abs());
                        }
                    }
                }
            }
            let exact = if phase == "g-c0" { rows.iter().map(|r| ((r.pv - 0.42) / 0.42).abs()).fold(0.0, f64::max) } else { 0.0 };
            let g = worst <= 1e-12 && exact <= 1e-12;
            ok &= g;
            let name = if phase == "g-c0" { "G-C0" } else { "G-C0 on G0-P1's planted state (the plant convicts when RED)" };
            let _ = writeln!(out, "{name} {}: the largest |s_d - 3| over W_R and W_S, three d, every L: {worst:.3e} (bar 1e-12); the largest |P_n / 0.42 - 1|: {exact:.3e} (bar 1e-12)", if g { "GREEN" } else { "RED" });
            ok &= pauli(rows, out);
        }
        "p-pauli" => {
            let g = pauli(rows, out);
            let _ = writeln!(out, "(G-PAULI-P: state 6, C = 1.5 I; P = {:?}; the plant convicts when RED)", rows.iter().map(|r| r.pv).collect::<Vec<_>>());
            ok &= g;
        }
        "g-an-sum" | "p-an-sum" => {
            let mut worst = 0.0f64;
            for r in rows {
                let k1 = (2.0 * PI / r.l as f64) * r.d[0] as f64;
                let want = 0.5 - (0.8 * 0.8 / 4.0) * k1.cos();
                let rel = ((r.pv - want) / want).abs();
                worst = worst.max(rel);
                if rel > 1e-12 {
                    let _ = writeln!(out, "  red row L {} d {:?}: P {:.17e} against {:.17e} (relative {rel:.3e})", r.l, r.d, r.pv, want);
                }
            }
            let g = worst <= 1e-12;
            ok &= g;
            let _ = writeln!(out, "{} {}: {} rows, the largest relative difference from 1/2 - (r^2/4) cos k_1: {worst:.3e} (bar 1e-12)", if phase == "g-an-sum" { "G-AN-SUM" } else { "G-AN-SUM on its plant, q = 0 dropped (the plant convicts when RED)" }, if g { "GREEN" } else { "RED" }, rows.len());
            if phase == "g-an-sum" {
                ok &= pauli(rows, out);
            }
        }
        "g-fs" | "p-fs" => ok &= g_fs(rows, phase == "p-fs", out),
        _ => panic!("eval: unknown phase {phase}"),
    }
    ok
}

// ------------------------------------------------------------------------------------------------ small jobs on the kernel
// (the job and log formats of ripples_run.mjs and ripples_ref.rs)
pub enum Job {
    Batch { f: u64, recs: Vec<[f64; 16]> },
    Export { id: u64, args: Vec<f64>, mem: Vec<u64> },
    OnOut { id: u64, k: u64, n: u64, args: Vec<f64> },
}
fn write_jobs(path: &str, jobs: &[Job]) {
    let mut w: Vec<u64> = Vec::new();
    for j in jobs {
        match j {
            Job::Batch { f, recs } => {
                w.extend([1, 0, *f, recs.len() as u64]);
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
pub struct Log {
    pub recs: Vec<[u64; 48]>,
    pub exps: Vec<(u64, Vec<u64>, Vec<u64>)>,
    pub ri: usize,
    pub ei: usize,
}
pub fn read_log(path: &str) -> Log {
    let w = words(path);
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
    pub fn batch(&mut self, n: usize) -> Vec<[f64; 48]> {
        let v = self.recs[self.ri..self.ri + n].iter().map(|o| o.map(f64::from_bits)).collect();
        self.ri += n;
        v
    }
    pub fn ret(&mut self) -> (u64, Vec<u64>, Vec<u64>) {
        let e = self.exps[self.ei].clone();
        self.ei += 1;
        e
    }
    pub fn retf(&mut self) -> f64 {
        f64::from_bits(self.ret().1[0])
    }
}
fn r16(v: &[f64]) -> [f64; 16] {
    let mut r = [0.0; 16];
    r[..v.len()].copy_from_slice(v);
    r
}
pub fn omega_f(f: f64) -> f64 {
    (2.0 * PI) / f.ln()
}
pub const KAPPAS: [f64; 2] = [PI / 9.0, PI / 3.0];
/// C-7 with W-SHARP's profile (a first pass `prof`, on the `100 x 200` and `200 x 400` rules) and every window's `mel` at factors
/// 3, 9 and 6 (the second pass needs the profiles' bits).
fn c7_prof_jobs(jobs: &mut Vec<Job>) {
    for (nmu, nphi, b) in [(100.0, 200.0, 15.0), (200.0, 400.0, 17.0)] {
        jobs.push(Job::Batch { f: 11, recs: (0..2001).map(|i| r16(&[(i as f64 - 1000.0) / 100.0, nmu, nphi, 0.0, b])).collect() });
    }
}
fn c7_mel_jobs(jobs: &mut Vec<Job>, profs: &[Vec<f64>; 2], s: f64, wins: &[usize]) {
    let xth = (6.0 * PI * PI).cbrt();
    for f in [3.0, 9.0, 6.0] {
        let w = omega_f(f);
        for &win in wins {
            let pr: Vec<&Vec<f64>> = if win == 0 { vec![&profs[0], &profs[1]] } else { vec![&profs[0]] };
            for prof in pr {
                for n in 0..3 {
                    let recs: Vec<[f64; 16]> = (0..2001).map(|i| r16(&[win as f64, w, n as f64, s, -1000.0, 100.0, i as f64, 2001.0, if win == 0 { prof[i] } else { 0.0 }, xth])).collect();
                    jobs.push(Job::Batch { f: 12, recs });
                    jobs.push(Job::OnOut { id: 1, k: 0, n: 2001, args: vec![2001.0] });
                    jobs.push(Job::OnOut { id: 1, k: 1, n: 2001, args: vec![2001.0] });
                }
            }
        }
    }
}
fn profiles_from(log: &mut Log) -> [Vec<f64>; 2] {
    let a: Vec<f64> = log.batch(2001).iter().map(|o| o[0] / 20000.0).collect();
    let b: Vec<f64> = log.batch(2001).iter().map(|o| o[0] / 80000.0).collect();
    [a, b]
}
/// R6 on a carrier: `absum` over every alias (one block, `b` large enough: the one-dimensional carriers have `3^j <= 729` terms; the
/// walk's are taken on the device), then the lane's `price` (fn 7) on the five trees.
fn r6_jobs_1d(jobs: &mut Vec<Job>, car: u64) {
    for win in 0..4 {
        for kappa in KAPPAS {
            for j in 1..=6u32 {
                jobs.push(Job::Batch { f: 6, recs: vec![r16(&[j as f64, kappa, 1.0, 0.0, 0.0, 0.0, 1.0, 1.0, win as f64, car as f64, 0.0, 10.0, 0.0, M2_PLANT])] });
            }
        }
    }
}
fn r6_price_jobs(jobs: &mut Vec<Job>, sums: &[[f64; 5]]) {
    jobs.push(Job::Batch { f: 7, recs: sums.iter().map(|x| r16(&[x[0], x[1], x[2], x[3], x[4]])).collect() });
}

pub fn small_jobs(phase: &str, prev: Option<&str>) -> Vec<Job> {
    let mut jobs = Vec::new();
    match phase {
        "j-an" | "j-an-p" => {
            let (ls, m2) = if phase == "j-an" { (LS.to_vec(), 0.0) } else { (vec![512], (PI / 64.0) * (PI / 64.0)) };
            let mut recs = Vec::new();
            for l in ls {
                for m in read_ms(l) {
                    for d in DIRS {
                        let dd = md(m, d);
                        recs.push(r16(&[l as f64, dd[0] as f64, dd[1] as f64, dd[2] as f64, m2]));
                    }
                }
            }
            jobs.push(Job::Batch { f: 4, recs });
        }
        "j-band" => {
            for p in [0.0, 1.0] {
                jobs.push(Job::Batch { f: 1, recs: (0..64 * 64 * 64).map(|i| r16(&[64.0, (i % 64) as f64, ((i / 64) % 64) as f64, (i / 4096) as f64, p, 0.0])).collect() });
            }
        }
        "j-c7a" => c7_prof_jobs(&mut jobs),
        "j-c7b" | "p-r" => {
            let mut log = read_log(prev.expect("--prev <j-c7a log>"));
            let pr = profiles_from(&mut log);
            if phase == "j-c7b" {
                c7_mel_jobs(&mut jobs, &pr, 0.0, &[0, 1, 2, 3]);
            } else {
                c7_mel_jobs(&mut jobs, &pr, 1.0, &[1, 2, 3]);
            }
        }
        "j-r6a" => {
            for car in [1u64, 2, 3] {
                r6_jobs_1d(&mut jobs, car);
            }
        }
        "j-r6b" => {
            let mut log = read_log(prev.expect("--prev <j-r6a log>"));
            let n = 3 * 4 * 2 * 6;
            let sums: Vec<[f64; 5]> = log.batch(n).iter().map(|o| [o[0], o[1], o[2], o[3], o[4]]).collect();
            r6_price_jobs(&mut jobs, &sums);
        }
        "j-nest" | "p-nest" => {
            // G-C6-NEST: fn 9 at every tier j = 1 .. 5 against j - 1, every axis; o = 0, o_3 = o (o + 1 under G-C6-P).
            // G-C6's increments (ruling 1, item 4): fn 10, c_(ij) for j = 0 .. 5, i = j .. 5, o = 0, the field's tier-i
            // intervals at oi = 0 (oi = 1 for i = 3 under G-C6-P)
            let o3 = if phase == "p-nest" { 1.0 } else { 0.0 };
            let mut recs = Vec::new();
            for j in 1..=5 {
                for axis in 0..3 {
                    recs.push(r16(&[729.0, j as f64, 0.0, o3, axis as f64]));
                }
            }
            jobs.push(Job::Batch { f: 9, recs });
            let mut recs = Vec::new();
            for j in 0..=5 {
                for i in j..=5 {
                    let oi = if i == 3 { o3 } else { 0.0 };
                    recs.push(r16(&[i as f64, j as f64, 0.0, oi, oi, oi]));
                }
            }
            jobs.push(Job::Batch { f: 10, recs });
        }
        "j-g4" => {
            // line R's anisotropy (amendment 7 section 2.6): the long ladder with top tier i_hi = J - j* = 1 .. 5, i_lo = -40, over one
            // period, t_k = (k / 64) ln 3, k = 0 .. 63, along (100) and (111); for W-SHARP also the 2e4-direction rule (100 x 200),
            // its tree per point (sxc_pairsum) for the mean
            let xth = (6.0 * PI * PI).cbrt();
            let ln3 = holon_kernel_ref::walkc::LN3;
            let r3 = 1.0 / 3f64.sqrt();
            for win in 0..4 {
                for ihi in 1..=5 {
                    for k in 0..64 {
                        let t = (k as f64 / 64.0) * ln3;
                        let mut recs = vec![r16(&[win as f64, 1.0, 0.0, 0.0, t, 0.0, -40.0, ihi as f64, ln3, xth]), r16(&[win as f64, r3, r3, r3, t, 0.0, -40.0, ihi as f64, ln3, xth])];
                        if win == 0 {
                            recs.extend((0..20000).map(|d| {
                                let n = rc::direction(&Kernel, 100, 200, d);
                                r16(&[0.0, n[0], n[1], n[2], t, 0.0, -40.0, ihi as f64, ln3, xth])
                            }));
                        }
                        jobs.push(Job::Batch { f: 13, recs });
                        if win == 0 {
                            jobs.push(Job::OnOut { id: 1, k: 0, n: 20000, args: vec![20000.0] });
                        }
                    }
                }
            }
        }
        _ => panic!("unknown small phase {phase}"),
    }
    jobs
}

// ------------------------------------------------------------------------------------------------ evaluations of small jobs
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
    0.5 * (2.0 * PI).ln() + ((zr + 0.5) * (tr * tr + ti * ti).sqrt().ln() - zi * ti.atan2(tr)) - tr + 0.5 * (ar * ar + ai * ai).ln()
}
/// `2 |Gamma((3 - s + i w)/beta)| / Gamma((3 - s)/beta)` (the long ladder's harmonic for `|W|^2 = exp(-x^beta)`)
pub fn a1_gamma(beta: f64, s: f64, w: f64) -> f64 {
    2.0 * (lngamma_abs((3.0 - s) / beta, w / beta) - lngamma_abs((3.0 - s) / beta, 0.0)).exp()
}
pub const WN: [&str; 4] = ["W-SHARP", "W-GAUSS", "W-POISSON", "W-ROOT"];
pub fn beta_of(win: usize) -> f64 {
    [f64::NAN, 2.0, 1.0, 0.5][win]
}
/// C-7's outputs from a j-c7b or p-r log: per (factor, window, rule) `(M(0), A_1, A_2)` and the raw bits of `M(n omega)`.
pub fn c7_eval(log: &mut Log, wins: &[usize]) -> Vec<(f64, usize, usize, [f64; 3], Vec<(u64, u64)>)> {
    let mut v = Vec::new();
    for f in [3.0, 9.0, 6.0] {
        for &win in wins {
            let nr = if win == 0 { 2 } else { 1 };
            for rule in 0..nr {
                let mut m = [(0.0, 0.0); 3];
                let mut bits = Vec::new();
                for n in 0..3 {
                    log.batch(2001);
                    let (re, im) = (log.retf(), log.retf());
                    m[n] = (re, im);
                    bits.push((re.to_bits(), im.to_bits()));
                }
                let a = |z: (f64, f64)| (z.0 * z.0 + z.1 * z.1).sqrt();
                v.push((f, win, rule, [m[0].0, 2.0 * a(m[1]) / m[0].0, 2.0 * a(m[2]) / m[0].0], bits));
            }
        }
    }
    v
}
fn eval_log(phase: &str, log: &mut Log, out: &mut String) -> bool {
    let mut ok = true;
    match phase {
        "j-an" | "j-an-p" => {
            let ls: Vec<i64> = if phase == "j-an" { LS.to_vec() } else { vec![512] };
            let mut worst = 0.0f64;
            for l in ls {
                let o = log.batch(15);
                let ms = read_ms(l);
                for (mi, _) in ms.iter().enumerate().take(4) {
                    for (di, d) in DIRS.iter().enumerate() {
                        let (p1, p2) = (o[3 * mi + di][0], o[3 * (mi + 1) + di][0]);
                        let (a, b) = (md(ms[mi], *d), md(ms[mi + 1], *d));
                        let s = (delta2(l, b, p2) / delta2(l, a, p1)).log2();
                        let w = |dd: [i64; 3]| -> f64 { (0..3).map(|x| { let k = 2.0 * PI * dd[x] as f64 / l as f64; 4.0 * (k / 2.0).sin().powi(2) }).sum::<f64>().sqrt() };
                        let want = 3.0 + (w(a) / w(b)).log2();
                        worst = worst.max((s - want).abs());
                        if (s - want).abs() > 1e-12 {
                            let _ = writeln!(out, "  red row L {l} m {} d {:?}: s_d {s:.12} against {want:.12}", ms[mi], d);
                        }
                    }
                }
            }
            let g = worst <= 1e-12;
            ok &= g;
            let _ = writeln!(out, "{} {}: the largest |s_d - (3 + log2(omega(m d) / omega(2 m d)))| over the read momenta {worst:.3e} (bar 1e-12)", if phase == "j-an" { "G-AN" } else { "G-AN on its plant, m = pi/64 (the plant convicts when RED)" }, if g { "GREEN" } else { "RED" });
        }
        "j-c7b" | "p-r" => {
            let wins: Vec<usize> = if phase == "j-c7b" { vec![0, 1, 2, 3] } else { vec![1, 2, 3] };
            let s = if phase == "j-c7b" { 0.0 } else { 1.0 };
            let v = c7_eval(log, &wins);
            let mut worst = 0.0f64;
            for (f, win, rule, a, bits) in &v {
                if *win == 0 {
                    let _ = writeln!(out, "  C-7 {} factor {f} rule {}: M(0) {:.10e}, A_1 {:.6e}, A_2 {:.6e}; raw M(n omega) {:?}", WN[*win], if *rule == 0 { "2e4" } else { "8e4" }, a[0], a[1], a[2], bits.iter().map(|(x, y)| format!("{x:016x},{y:016x}")).collect::<Vec<_>>());
                } else {
                    let c = a1_gamma(beta_of(*win), 0.0, omega_f(*f));
                    let rel = ((a[1] - c) / c).abs();
                    if *f != 6.0 {
                        worst = worst.max(rel);
                    }
                    let _ = writeln!(out, "  C-7 {} factor {f}: M(0) {:.10e}, A_1 {:.10e} against the closed form at s = 0 {c:.10e} (relative {rel:.3e}), A_2 {:.6e}; raw M(n omega) {:?}", WN[*win], a[0], a[1], a[2], bits.iter().map(|(x, y)| format!("{x:016x},{y:016x}")).collect::<Vec<_>>());
                }
            }
            if phase == "j-c7b" {
                let sh: Vec<f64> = v.iter().filter(|x| x.1 == 0 && x.0 == 3.0).map(|x| x.3[1]).collect();
                let sh9: Vec<f64> = v.iter().filter(|x| x.1 == 0 && x.0 == 9.0).map(|x| x.3[1]).collect();
                let _ = writeln!(out, "  G-R W-SHARP (printed, not gated): A_1 at factor 3: {:.6e} (2e4), {:.6e} (8e4), difference {:.3e}; at factor 9: {:.6e}, {:.6e}, difference {:.3e}", sh[0], sh[1], (sh[0] - sh[1]).abs(), sh9[0], sh9[1], (sh9[0] - sh9[1]).abs());
            }
            let g = worst <= 1e-10;
            ok &= g;
            let _ = writeln!(out, "{} {}: W-GAUSS, W-POISSON, W-ROOT at factors 3 and 9, s = {s}: the largest relative difference from the Gamma closed forms at s = 0 {worst:.3e} (bar 1e-10)", if phase == "j-c7b" { "G-R" } else { "G-R on its plant, the cube of k dropped (s = 1; the plant convicts when RED)" }, if g { "GREEN" } else { "RED" });
        }
        "j-r6b" => {
            let o = log.batch(144);
            let mut i = 0;
            let mut g1 = 0.0f64;
            let mut g2max = 0.0f64;
            let mut fixp_red = false;
            for car in [1, 2, 3] {
                for win in 0..4 {
                    for kappa in KAPPAS {
                        let eps: Vec<f64> = (0..6).map(|j| o[i + j][0]).collect();
                        i += 6;
                        if car == 1 {
                            g1 = g1.max(eps.iter().fold(0.0f64, |a, &x| a.max(x.abs())));
                        }
                        if car == 2 {
                            g2max = g2max.max(eps.iter().fold(0.0f64, |a, &x| a.max(x.abs())));
                        }
                        let c1 = (eps[4] - eps[3]).abs() < (eps[3] - eps[2]).abs();
                        let c2 = (eps[5] - eps[4]).abs() < (eps[4] - eps[3]).abs();
                        if car == 3 && !(c1 && c2) {
                            fixp_red = true;
                        }
                        let _ = writeln!(out, "  carrier {car} {} kappa {:.6}: eps_1 .. eps_6 = {:?}", WN[win], kappa, eps.iter().map(|x| format!("{x:.4e}")).collect::<Vec<_>>());
                    }
                }
            }
            let ga = g1 <= 1e-12;
            ok &= ga;
            let _ = writeln!(out, "G-R6 {}: the axis cone (carrier 1), every window, both kappa, j = 1 .. 6: the largest |eps_j| {g1:.3e} (bar 1e-12)", if ga { "GREEN" } else { "RED" });
            let _ = writeln!(out, "G-R6 on its plant, the diagonal's dispersion on the axis (carrier 2) {}: the largest |eps_j| {g2max:.3e} against the bar 1e-12 (the plant convicts when RED)", if g2max <= 1e-12 { "GREEN" } else { "RED" });
            let _ = writeln!(out, "G-R6-FIX on its plant, a mass m = 3^-4 (carrier 3) {}: the contraction clauses on every window and kappa (the plant convicts when RED)", if fixp_red { "RED" } else { "GREEN" });
        }
        "j-nest" | "p-nest" => {
            let o = log.batch(15);
            let w: Vec<f64> = o.iter().map(|r| r[0]).collect();
            let g1 = w.iter().all(|&x| x == 0.0);
            ok &= g1;
            let _ = writeln!(out, "G-C6-NEST{} {}: witness pairs per (tier 1 .. 5, axis 0 .. 2): {:?} (EXACT 0)", if phase == "p-nest" { " on G-C6-P" } else { "" }, if g1 { "GREEN" } else { "RED" }, w);
            let c = log.batch(21);
            let mut cij = [[0.0f64; 6]; 6];
            let mut q = 0;
            for j in 0..=5 {
                for i in j..=5 {
                    cij[i][j] = c[q][0];
                    q += 1;
                }
            }
            for spl in [0.0, 0.5] {
                let s2 = sig2_of(spl);
                let v: Vec<f64> = (0..6).map(|j| (j..6).map(|i| s2[i] * cij[i][j]).sum::<f64>()).collect();
                let mut worst = 0.0f64;
                let mut msg = String::new();
                for j in 0..5 {
                    let inc = v[j] - v[j + 1];
                    let rel = ((inc - s2[j]) / s2[j]).abs();
                    worst = worst.max(rel);
                    let _ = write!(msg, "j = {j}: {inc:.15} against sigma^2 {:.15} ({rel:.2e}); ", s2[j]);
                }
                let g = worst <= 1e-12;
                ok &= g;
                let _ = writeln!(out, "G-C6 increments, W-SHARP, s_pl = {spl}{} {}: {msg}the largest relative {worst:.3e} (bar 1e-12)", if phase == "p-nest" { " on G-C6-P" } else { "" }, if g { "GREEN" } else { "RED" });
            }
        }
        "j-g4" => {
            for win in 0..4 {
                for ihi in 1..=5 {
                    let (mut a100, mut a111, mut amean) = (Vec::new(), Vec::new(), Vec::new());
                    for _ in 0..64 {
                        let o = log.batch(if win == 0 { 20002 } else { 2 });
                        a100.push(o[0][0]);
                        a111.push(o[1][0]);
                        amean.push(if win == 0 { log.retf() / 20000.0 } else { o[0][0] });
                    }
                    let (t100, t111, tm) = (rc::tree(&a100), rc::tree(&a111), rc::tree(&amean));
                    let g4 = 1.5 * (t100 - t111) / tm;
                    let _ = writeln!(out, "g_4 {} J - j* = {ihi}: A_100 {t100:.10e}, A_111 {t111:.10e}, A_mean {tm:.10e}: g_4 = {g4:.6e}", WN[win]);
                }
            }
        }
        _ => panic!("unknown log phase {phase}"),
    }
    ok
}

// ------------------------------------------------------------------------------------------------ G-I and line I (host arithmetic on the record)
/// `x` to `n` significant figures through the decimal formatter.
pub fn sig(x: f64, n: usize) -> f64 {
    format!("{:.*e}", n - 1, x).parse().unwrap()
}
/// The record's numbers (RIPPLES-1, line I): FIRST_HEAT1_RESULTS.md (the late start's excess `-2.36` times the thermal one at
/// `K = 2.864`, at `z0 = 0.01`); FIRST_HEAT2_RESULTS_PART2.md A2 (`z_s = 0.010893` at `a = 1`, `0.007008` at `a = 3.53`, against
/// `Z0 = 0.01`, inside the walk's convergence bar `1e-3`); Planck 2018 X (`(Omega_c / Omega_b)^2 = 28.4`, `beta_iso < 0.038`
/// uncorrelated, `< 0.00095` correlated, `< 0.00107` anticorrelated); `A_s = 2.099e-9`.
pub struct LineI {
    pub f_i: f64,
    pub cz: [f64; 2],
    pub unc: f64,
    pub unc_power: f64,
    pub corr: f64,
    pub anti: f64,
}
pub fn line_i(plant: bool) -> LineI {
    let a0_over_ath = if plant { 0.0 } else { -2.36 }; // G-I-P: D1's FLAT value, A_0 = 0
    let f_i = 1.0 - a0_over_ath;
    let cz = [1e-3 / (0.010893f64 / 0.01).ln().abs(), 1e-3 / (0.007008f64 / 0.01).ln().abs()];
    let r = 28.4;
    let unc = r * 0.038 / (1.0 - 0.038);
    LineI { f_i, cz, unc, unc_power: unc * 2.099e-9, corr: (r * 0.00095 / (1.0 - 0.00095)).sqrt(), anti: (r * 0.00107 / (1.0 - 0.00107)).sqrt() }
}
pub fn g_i(plant: bool, out: &mut String) -> bool {
    let li = line_i(plant);
    let rows = [("f_i at K = 2.864", li.f_i, 3.36, 3), ("|c_z| bound, a = 1", li.cz[0], 1.17e-2, 3), ("|c_z| bound, a = 3.53", li.cz[1], 2.81e-3, 3), ("uncorrelated BDI over P_RR", li.unc, 1.12, 3), ("uncorrelated BDI power at k_mid", li.unc_power, 2.35e-9, 3), ("|S_B / zeta|, correlated", li.corr, 0.164, 3), ("|S_B / zeta|, anticorrelated", li.anti, 0.174, 3)];
    let mut ok = true;
    for (name, got, want, n) in rows {
        let g = sig(got, n) == sig(want, n);
        ok &= g;
        let _ = writeln!(out, "  G-I {name}: {got:.6e} -> {:e} against the printed {want:e}  {}", sig(got, n), if g { "ok" } else { "RED" });
    }
    let _ = writeln!(out, "G-I{} {}: line I's arithmetic to the printed figures", if plant { " on its plant, A_0 = 0 (the plant convicts when RED)" } else { "" }, if ok { "GREEN" } else { "RED" });
    ok
}

// ------------------------------------------------------------------------------------------------ G-C6 (W-SHARP sweep, NEST, increments)
pub fn sig2_of(spl: f64) -> [f64; 6] {
    [0, 1, 2, 3, 4, 5].map(|j| 3f64.powf(-spl * j as f64))
}
/// The closed form at a lattice `k` of `L = 729` (amendment 7 section 2.5), platform arithmetic:
/// `sum_j sigma_j^2 prod_a sin^2(pi n_a / L) / (b sin^2(pi m_a / L))`, `n_a = (m_a b) mod 2L`, the factor `b` where `m_a = 0`.
fn ladsharp_closed(m: [i64; 3], sig2: &[f64; 6]) -> f64 {
    let l = 729i64;
    let mut t = 0.0;
    for j in 0..6 {
        let b = 3i64.pow(j as u32);
        let mut f = sig2[j];
        for a in 0..3 {
            f *= if m[a] == 0 {
                b as f64
            } else {
                let n = (m[a] * b).rem_euclid(2 * l);
                let s1 = (PI * n as f64 / l as f64).sin();
                let s2 = (PI * m[a] as f64 / l as f64).sin();
                (s1 * s1) / (b as f64 * s2 * s2)
            };
        }
        t += f;
    }
    t
}
fn sweep_ladsharp(spl: f64, lane_tsv: &str, threads: usize, out: &mut String) -> bool {
    const P64: u64 = 0x100000001b3;
    let sig2 = sig2_of(spl);
    let pow3 = rc::pow3_table();
    let rows: Vec<(usize, usize, usize, u64)> = std::fs::read_to_string(lane_tsv)
        .unwrap()
        .lines()
        .filter(|l| !l.starts_with('#'))
        .map(|l| {
            let f: Vec<&str> = l.split('\t').collect();
            (f[0].parse().unwrap(), f[1].parse().unwrap(), f[2].parse().unwrap(), u64::from_str_radix(f[5].trim_start_matches("0x"), 16).unwrap())
        })
        .collect();
    let next = std::sync::atomic::AtomicUsize::new(0);
    let res: Vec<(usize, u64, f64, u64)> = std::thread::scope(|sc| {
        let hs: Vec<_> = (0..threads)
            .map(|_| {
                let (rows, next, sig2, pow3) = (&rows, &next, &sig2, &pow3);
                sc.spawn(move || {
                    let mut v = Vec::new();
                    loop {
                        let i = next.fetch_add(1, std::sync::atomic::Ordering::Relaxed);
                        if i >= rows.len() {
                            break;
                        }
                        let (r, lo, hi, _) = rows[i];
                        let mut h: u64 = 0xcbf29ce484222325;
                        let mut worst = 0.0f64;
                        let mut refused = 0u64;
                        for k in lo..hi {
                            let m = [(k % 729) as i64, ((k / 729) % 729) as i64, (k / (729 * 729)) as i64];
                            let mut vals = [0.0; 6];
                            for j in 0..6 {
                                let mut rec = [0.0; 16];
                                rec[0] = 729.0;
                                rec[1] = m[0] as f64;
                                rec[2] = m[1] as f64;
                                rec[3] = m[2] as f64;
                                rec[4] = j as f64;
                                rec[5] = sig2[j];
                                let o = eval_c(&Kernel, 8, &rec, pow3).unwrap();
                                if o[47] != 0.0 {
                                    refused += 1;
                                }
                                vals[j] = o[0];
                                h ^= o[0].to_bits();
                                h = h.wrapping_mul(P64);
                            }
                            let p = rc::tree(&vals);
                            let c = ladsharp_closed(m, sig2);
                            worst = worst.max(((p - c) / c).abs());
                        }
                        v.push((r, h, worst, refused));
                    }
                    v
                })
            })
            .collect();
        hs.into_iter().flat_map(|h| h.join().unwrap()).collect()
    });
    let mut differ = 0;
    let mut worst = 0.0f64;
    let mut refused = 0;
    for (r, h, w, rf) in &res {
        if *h != rows.iter().find(|x| x.0 == *r).unwrap().3 {
            differ += 1;
        }
        worst = worst.max(*w);
        refused += rf;
    }
    let eq = differ == 0 && refused == 0;
    let _ = writeln!(out, "  sweep replay (W-SHARP, s_pl = {spl}): {} ranges, {} of them differ from the lane's digests, {refused} refused: {}", rows.len(), differ, if eq { "EQUAL" } else { "VOID" });
    let g = eq && worst <= 1e-12;
    let _ = writeln!(out, "G-C6 W-SHARP two-point function, s_pl = {spl} {}: the lane's P(k) (the tree over tiers 0 .. 5 of ladsharp) against the closed form at every lattice k of 729^3: the largest relative difference {worst:.3e} (bar 1e-12)", if g { "GREEN" } else { "RED" });
    g
}

// ------------------------------------------------------------------------------------------------ G-C6's smooth windows (the cube route)
const XTH_C: f64 = 0.0; // the isotropic windows read no X_TH
/// The input `A_j(k) = b^3 W(b |q~(k)|)` (amendment 3 item 7), the referee in kernel mode: `sin(pi m_a / L)` reduced in integers,
/// `|q~|^2 = ((4 s0^2) + 4 s1^2) + 4 s2^2`, `x = b sqrt(|q~|^2)`, `W = sqrt(|W(x)|^2)` from `w2_iso`.
pub fn cube_in(win: u32, j: u32, m: [i64; 3]) -> f64 {
    let b = rc::pow3i(j);
    let s: Vec<f64> = (0..3).map(|a| rc::sc_int(&Kernel, m[a], 2 * 729).0).collect();
    let q2 = ((4.0 * (s[0] * s[0])) + 4.0 * (s[1] * s[1])) + 4.0 * (s[2] * s[2]);
    let x = b * q2.sqrt();
    ((b * b) * b) * rc::w2_iso(&Kernel, win, x, XTH_C).sqrt()
}
fn cube_pass(a: &mut [rc::C], axis: usize, inv: bool, threads: usize) {
    let side = 729usize;
    let ptr = a.as_mut_ptr() as usize;
    std::thread::scope(|sc| {
        for t in 0..threads {
            sc.spawn(move || {
                let a = unsafe { std::slice::from_raw_parts_mut(ptr as *mut rc::C, side * side * side) };
                let mut line = vec![(0.0, 0.0); side];
                let (lo, hi) = (side * side * t / threads, side * side * (t + 1) / threads);
                for o in lo..hi {
                    let (base, stride) = match axis {
                        0 => (o * side, 1),
                        1 => ((o % side) + (o / side) * side * side, side),
                        _ => (o, side * side),
                    };
                    for i in 0..side {
                        line[i] = a[base + i * stride];
                    }
                    rc::fft3_line(&Kernel, &mut line, inv);
                    for i in 0..side {
                        a[base + i * stride] = line[i];
                    }
                }
            });
        }
    });
}
fn plane_digests(a: &[rc::C]) -> Vec<u64> {
    const P64: u64 = 0x100000001b3;
    let n2 = 729 * 729;
    (0..729)
        .map(|p| {
            let mut h: u64 = 0xcbf29ce484222325;
            for z in &a[p * n2..(p + 1) * n2] {
                h ^= z.0.to_bits();
                h = h.wrapping_mul(P64);
                h ^= z.1.to_bits();
                h = h.wrapping_mul(P64);
            }
            h
        })
        .collect()
}
fn cube_closed_w2(win: u32, x: f64) -> f64 {
    match win {
        1 => (-(x * x)).exp(),
        2 => (-x).exp(),
        _ => (-x.sqrt()).exp(),
    }
}
/// The gate on one window and one planted ladder: for j = 0 .. 5 the referee's own transforms (inverse, scale, forward), their plane
/// digests against the lane's (`<dir>/cube_<win>_<j>.tsv`), and `P(k) = sum_j sigma_j^2 |T_j(k)|^2 / b^3` against the closed form
/// `sum_j sigma_j^2 b^3 |W(b |q~|)|^2` (platform arithmetic) at every lattice k.
fn cube_gate(win: u32, spl: f64, dir: &str, threads: usize, out: &mut String) -> bool {
    let n3 = 729usize * 729 * 729;
    let s2 = sig2_of(spl);
    let mut p = vec![0.0f64; n3];
    let mut differ = 0usize;
    let mut cube = vec![(0.0, 0.0); n3];
    for j in 0..6u32 {
        let ptr = cube.as_mut_ptr() as usize;
        std::thread::scope(|sc| {
            for t in 0..threads {
                sc.spawn(move || {
                    let a = unsafe { std::slice::from_raw_parts_mut(ptr as *mut rc::C, n3) };
                    for k in (n3 * t / threads)..(n3 * (t + 1) / threads) {
                        a[k] = (cube_in(win, j, [(k % 729) as i64, ((k / 729) % 729) as i64, (k / (729 * 729)) as i64]), 0.0);
                    }
                });
            }
        });
        for axis in 0..3 {
            cube_pass(&mut cube, axis, true, threads);
        }
        let inv = 1.0 / (n3 as f64);
        for z in cube.iter_mut() {
            *z = (z.0 * inv, z.1 * inv);
        }
        for axis in 0..3 {
            cube_pass(&mut cube, axis, false, threads);
        }
        let mine = plane_digests(&cube);
        let lane: Vec<u64> = std::fs::read_to_string(format!("{dir}/cube_{win}_{j}.tsv"))
            .unwrap()
            .lines()
            .filter(|l| !l.starts_with('#'))
            .map(|l| u64::from_str_radix(l.split('\t').nth(1).unwrap().trim_start_matches("0x"), 16).unwrap())
            .collect();
        let d = mine.iter().zip(&lane).filter(|(a, b)| a != b).count() + if lane.len() == 729 { 0 } else { 729 };
        differ += d;
        let b3 = { let b = rc::pow3i(j); (b * b) * b };
        for k in 0..n3 {
            let t = cube[k];
            p[k] += s2[j as usize] * ((t.0 * t.0) + (t.1 * t.1)) / b3;
        }
        let _ = writeln!(out, "  {} tier {j}: the referee's transforms against the lane's, {d} of 729 planes differ", WN[win as usize]);
    }
    let mut worst = 0.0f64;
    let mut at = 0usize;
    for k in 0..n3 {
        let m = [(k % 729) as f64, ((k / 729) % 729) as f64, (k / (729 * 729)) as f64];
        let q2: f64 = m.iter().map(|&x| 4.0 * (PI * x / 729.0).sin().powi(2)).sum();
        let mut c = 0.0;
        for j in 0..6 {
            let b = 3f64.powi(j);
            c += s2[j as usize] * b * b * b * cube_closed_w2(win, b * q2.sqrt());
        }
        let r = ((p[k] - c) / c).abs();
        if r > worst {
            worst = r;
            at = k;
        }
    }
    let g = differ == 0 && worst <= 1e-12;
    let _ = writeln!(out, "G-C6 {} two-point function, s_pl = {spl} {}: the lane's transforms equal the referee's on every plane ({differ} differ); P(k) against the closed form at every lattice k of 729^3: the largest relative difference {worst:.3e} at k index {at} (bar 1e-12)", WN[win as usize], if g { "GREEN" } else { "RED" });
    g
}

// ------------------------------------------------------------------------------------------------ G-SUM and G-FS
fn g_sum(rows: &[Row], band_log: &str, plant: bool, out: &mut String) -> bool {
    let mut log = read_log(band_log);
    let l3 = 64.0f64 * 64.0 * 64.0;
    let mut ok = true;
    let carriers: Vec<i64> = if plant { vec![0] } else { vec![0, 1] };
    for p in [0i64, 1] {
        let o = log.batch(262144);
        if !carriers.contains(&p) {
            continue;
        }
        let a = rc::tree(&o.iter().map(|r| 1.0 - r[6]).collect::<Vec<_>>()) / l3;
        let d = rc::tree(&o.iter().map(|r| 1.0 - r[9]).collect::<Vec<_>>()) / l3;
        let br = rc::tree(&o.iter().map(|r| -r[7]).collect::<Vec<_>>()) / l3;
        let bi = rc::tree(&o.iter().map(|r| -r[8]).collect::<Vec<_>>()) / l3;
        let rhs = (a + d) - ((a * a + d * d) + 2.0 * (br * br + bi * bi));
        let pv: Vec<f64> = rows.iter().filter(|r| r.p == p).map(|r| r.pv).collect();
        assert_eq!(pv.len(), 262144);
        let lhs = rc::tree(&pv) / l3;
        let g = (lhs - rhs).abs() <= 1e-12;
        ok &= g;
        let _ = writeln!(out, "G-SUM{} {}: {}: (1/L^3) sum_k P_n(k) = {lhs:.17e}, Tr C_00 - Tr C_00^2 = {rhs:.17e}, difference {:.3e} (bar 1e-12)", if plant { " on G-SUM-P (q = 0 dropped on the P_n side; the plant convicts when RED)" } else { "" }, if g { "GREEN" } else { "RED" }, if p == 0 { "the frame" } else { "the beat" }, (lhs - rhs).abs());
    }
    ok
}
/// radix-2 in-place transform of one line, fixed order (bit reversal, then stages), sign `sgn`, platform twiddles
fn fft2_line(a: &mut [(f64, f64)], sgn: f64) {
    let n = a.len();
    let mut j = 0usize;
    for i in 1..n {
        let mut bit = n >> 1;
        while j & bit != 0 {
            j ^= bit;
            bit >>= 1;
        }
        j |= bit;
        if i < j {
            a.swap(i, j);
        }
    }
    let mut len = 2;
    while len <= n {
        for st in (0..n).step_by(len) {
            for k in 0..len / 2 {
                let ang = sgn * 2.0 * PI * k as f64 / len as f64;
                let w = (ang.cos(), ang.sin());
                let u = a[st + k];
                let x = a[st + k + len / 2];
                let v = (x.0 * w.0 - x.1 * w.1, x.0 * w.1 + x.1 * w.0);
                a[st + k] = (u.0 + v.0, u.1 + v.1);
                a[st + k + len / 2] = (u.0 - v.0, u.1 - v.1);
            }
        }
        len <<= 1;
    }
}
fn fft2_cube(a: &mut [(f64, f64)], n: usize, sgn: f64) {
    let mut line = vec![(0.0, 0.0); n];
    for axis in 0..3 {
        let stride = n.pow(axis as u32);
        for o in 0..n * n {
            let base = match axis {
                0 => o * n,
                1 => (o % n) + (o / n) * n * n,
                _ => o,
            };
            for t in 0..n {
                line[t] = a[base + t * stride];
            }
            fft2_line(&mut line, sgn);
            for t in 0..n {
                a[base + t * stride] = line[t];
            }
        }
    }
}
/// G-FS's referee route (amendment 7 section 7): `G(r) = (1/L^3) sum_q C(q) e^(i q . r)` by a fixed-order radix-2 transform, then
/// `P_n(k)` as the transform of `delta_(r,0) Tr G(0) - Tr[G(r) G(-r)]`, at L = 256, the band filled to mu = pi/4 on the frame, the
/// referee in platform mode (an independent route).
fn g_fs(rows: &[Row], plant: bool, out: &mut String) -> bool {
    let l = 256usize;
    let n3 = l * l * l;
    let par = rc::Par { mu: PI / 4.0, ..Default::default() };
    let mut g: Vec<Vec<(f64, f64)>> = vec![vec![(0.0, 0.0); n3]; 4];
    for i in 0..n3 {
        let m = [(i % l) as i64, ((i / l) % l) as i64, (i / (l * l)) as i64];
        let b = rc::band(&Platform, l as i64, m, false, 0);
        let c = rc::corr(&Platform, l as i64, m, &b, 4, 0, &par);
        for e in 0..4 {
            g[e][i] = c[e / 2][e % 2];
        }
    }
    for e in 0..4 {
        fft2_cube(&mut g[e], l, 1.0);
        let s = 1.0 / n3 as f64;
        for z in g[e].iter_mut() {
            *z = (z.0 * s, z.1 * s);
        }
    }
    let neg = |i: usize| -> usize {
        let m = [i % l, (i / l) % l, i / (l * l)];
        let r = m.map(|x| (l - x) % l);
        r[0] + l * (r[1] + l * r[2])
    };
    let cm = |x: (f64, f64), y: (f64, f64)| (x.0 * y.0 - x.1 * y.1, x.0 * y.1 + x.1 * y.0);
    let tr0 = (g[0][0].0 + g[3][0].0, g[0][0].1 + g[3][0].1);
    let mut f = vec![(0.0, 0.0); n3];
    for i in 0..n3 {
        let j = neg(i);
        // Tr[G(r) G(-r)] = sum_ab G_ab(r) G_ba(-r)
        let mut t = (0.0, 0.0);
        for a2 in 0..2 {
            for b2 in 0..2 {
                let x = cm(g[2 * a2 + b2][i], g[2 * b2 + a2][j]);
                t = (t.0 + x.0, t.1 + x.1);
            }
        }
        f[i] = (if i == 0 { tr0.0 } else { 0.0 } - t.0, if i == 0 { tr0.1 } else { 0.0 } - t.1);
    }
    fft2_cube(&mut f, l, -1.0);
    let mut worst = 0.0f64;
    for r in rows {
        let d = r.d.map(|x| x.rem_euclid(l as i64) as usize);
        let k = d[0] + l * (d[1] + l * d[2]);
        let rel = ((r.pv - f[k].0) / f[k].0).abs();
        worst = worst.max(rel);
        let _ = writeln!(out, "  L 256 d {:?}: the lane's P_n {:.15e}, the referee's route {:.15e} (imaginary {:.1e}), relative {rel:.3e}", r.d, r.pv, f[k].0, f[k].1);
    }
    let gate = worst <= 1e-10;
    let _ = writeln!(out, "G-FS{} {}: the lane against the referee's FFT route at every read momentum, the largest relative difference {worst:.3e} (bar 1e-10)", if plant { " on G-FS-P (mu one shell more on the lane; the plant convicts when RED)" } else { "" }, if gate { "GREEN" } else { "RED" });
    gate
}

// ------------------------------------------------------------------------------------------------ C-4: chain groups, replay, G-CAP
#[derive(Clone, Debug)]
pub struct Group {
    pub tag: String,
    pub l: i64,
    pub r: i64,
    pub axis: i64,
    pub p: i64,
    pub state: i64,
    pub cone: i64,
    pub drop: i64,
    pub par0: f64,
}
pub fn chain_groups(phase: &str) -> Vec<Group> {
    let g = |tag: &str, l, r, axis, p, state, cone, drop, par0| Group { tag: tag.into(), l, r, axis, p, state, cone, drop, par0 };
    let mut v = Vec::new();
    match phase {
        "g-cap" => {
            for l in [256, 512] {
                for r in [4, 8, 16, 32, 64] {
                    for axis in 0..3 {
                        v.push(g("g-cap-c0", l, r, axis, 0, 0, 0, -1, 0.3));
                    }
                }
            }
            for axis in 0..3 {
                v.push(g("g-cap-c1", 512, 64, axis, 0, 2, 1, -1, 0.0));
            }
        }
        "p-cap" => v.push(g("p-cap", 256, 64, 0, 0, 0, 0, 2, 0.3)),
        // C-4's reads: C1 and C2 (both widths), frame and beat, three axes, L 256 and 512, R 4 .. 64, the stakes' cone rule 0
        "r-cap256" | "r-cap512" => {
            let l: i64 = phase[5..].parse().unwrap();
            for (state, temps) in [(2i64, vec![0.0]), (3, vec![T_A1, T_A353])] {
                for t in temps {
                    for p in [0, 1] {
                        for axis in 0..3 {
                            for r in [4, 8, 16, 32, 64] {
                                v.push(g(phase, l, r, axis, p, state, 0, -1, temp(t, p)));
                            }
                        }
                    }
                }
            }
        }
        _ => panic!("unknown chain phase {phase}"),
    }
    v
}
fn read_groups(path: &str) -> Vec<Group> {
    std::fs::read_to_string(path)
        .unwrap()
        .lines()
        .filter(|l| !l.trim().is_empty() && !l.starts_with('#'))
        .map(|l| {
            let f: Vec<&str> = l.split('\t').collect();
            let n = |i: usize| f[i].parse::<f64>().unwrap();
            Group { tag: f[0].into(), l: n(1) as i64, r: n(2) as i64, axis: n(3) as i64, p: n(4) as i64, state: n(5) as i64, cone: n(6) as i64, drop: n(7) as i64, par0: n(8) }
        })
        .collect()
}
fn group_par(g: &Group) -> rc::Par {
    let mut par = rc::Par::default();
    match g.state {
        0 => par.p = g.par0,
        3 => par.t = g.par0,
        4 => par.mu = g.par0,
        5 => par.r = g.par0,
        _ => {}
    }
    par
}
/// every chain of every group re-executed on the referee (kernel mode), compared (return, entropy, capacity, sweeps, rotations),
/// the transverse totals recomputed as the bound tree; writes rows.tsv only when everything is equal
fn chain_replay(gpath: &str, dir: &str, threads: usize) -> bool {
    let groups = read_groups(gpath);
    let w = words(&format!("{dir}/chains.bin"));
    let res = std::fs::read_to_string(format!("{dir}/results.tsv")).unwrap();
    let rows: Vec<&str> = res.lines().filter(|l| !l.starts_with('#')).collect();
    let mut off = 0usize;
    let mut differ = 0usize;
    let mut out = String::from("#tag\tL\tR\taxis\tp\tstate\tcone\tdrop\tpar0\tentropy_total\tcapacity_total\tchains\tbad_returns\tguard_flags\taudited\taudit_differ\tmax_sweeps\treplay\n");
    for (gi, g) in groups.iter().enumerate() {
        let n = (g.l * g.l) as usize;
        let par = group_par(g);
        let next = std::sync::atomic::AtomicUsize::new(0);
        let wv = &w[off..off + 5 * n];
        let d: usize = std::thread::scope(|sc| {
            let hs: Vec<_> = (0..threads)
                .map(|_| {
                    let (next, par) = (&next, &par);
                    sc.spawn(move || {
                        let mut d = 0usize;
                        loop {
                            let i0 = next.fetch_add(256, std::sync::atomic::Ordering::Relaxed);
                            if i0 >= n {
                                break;
                            }
                            for i in i0..(i0 + 256).min(n) {
                                let (mb, mc) = (i as i64 % g.l, i as i64 / g.l);
                                let drop = if i == 0 { g.drop } else { -1 };
                                let (e, c, sw, rot) = rc::chain(&Kernel, g.l, g.r, g.axis as usize, g.p == 1, g.state as u32, g.cone as i32, par, mb, mc, drop);
                                if wv[5 * i] != 1 || wv[5 * i + 1] != e.to_bits() || wv[5 * i + 2] != c.to_bits() || wv[5 * i + 3] != (sw as f64).to_bits() || wv[5 * i + 4] != (rot as f64).to_bits() {
                                    d += 1;
                                }
                            }
                        }
                        d
                    })
                })
                .collect();
            hs.into_iter().map(|h| h.join().unwrap()).sum()
        });
        let e: Vec<f64> = (0..n).map(|i| f64::from_bits(wv[5 * i + 1])).collect();
        let c: Vec<f64> = (0..n).map(|i| f64::from_bits(wv[5 * i + 2])).collect();
        let f: Vec<&str> = rows[gi].split('\t').collect();
        let hx = |s: &str| u64::from_str_radix(s.trim_start_matches("0x"), 16).unwrap();
        let sums_ok = rc::tree(&e).to_bits() == hx(f[9]) && rc::tree(&c).to_bits() == hx(f[10]) && f[12] == "0" && f[13] == "0" && f[15] == "0";
        differ += d + if sums_ok { 0 } else { 1 };
        let _ = writeln!(out, "{}\tEQUAL", rows[gi]);
        off += 5 * n;
    }
    let ok = differ == 0 && off == w.len();
    println!("chain replay: {} groups, {} chains, {differ} differ: {}", groups.len(), off / 5, if ok { "EQUAL" } else { "VOID" });
    if ok {
        std::fs::write(format!("{dir}/rows.tsv"), out).unwrap();
    }
    ok
}
fn g_cap(rows_path: &str, out: &mut String) -> bool {
    let txt = std::fs::read_to_string(rows_path).unwrap();
    let hx = |s: &str| f64::from_bits(u64::from_str_radix(s.trim_start_matches("0x"), 16).unwrap());
    let mut ok = true;
    let mut ent = Vec::new();
    let mut worst = 0.0f64;
    let mut plant = None;
    for l in txt.lines().filter(|l| !l.starts_with('#') && l.ends_with("EQUAL")) {
        let f: Vec<&str> = l.split('\t').collect();
        let (lv, r): (f64, f64) = (f[1].parse().unwrap(), f[2].parse().unwrap());
        let p = 0.3f64;
        let cf = 2.0 * r * lv * lv * p * (1.0 - p) * ((1.0 - p) / p).ln().powi(2);
        match f[0] {
            "g-cap-c0" => {
                let rel = ((hx(f[10]) - cf) / cf).abs();
                worst = worst.max(rel);
            }
            "p-cap" => plant = Some(((hx(f[10]) - cf) / cf).abs()),
            "g-cap-c1" => ent.push(hx(f[9]) / (2.0 * lv * lv)),
            _ => {}
        }
    }
    if let Some(pr) = plant {
        let g = pr <= 1e-12;
        let _ = writeln!(out, "G-CAP on G-CAP-P (one site dropped; the plant convicts when RED) {}: C_E against 2 R L^2 p (1 - p) ln^2((1 - p)/p), relative {pr:.3e} (bar 1e-12)", if g { "GREEN" } else { "RED" });
        return g;
    }
    let g1 = worst <= 1e-12;
    ok &= g1;
    let _ = writeln!(out, "G-CAP C0 {}: C_E on C0 at p = 0.3, L 256 and 512, R 4 .. 64, three axes, against 2 R L^2 p (1 - p) ln^2((1 - p)/p): the largest relative difference {worst:.3e} (bar 1e-12)", if g1 { "GREEN" } else { "RED" });
    let mean = ent.iter().sum::<f64>() / ent.len() as f64;
    let rel = ((mean - 0.4343) / 0.4343).abs();
    let g2 = ent.len() == 3 && rel <= 4e-5;
    ok &= g2;
    let _ = writeln!(out, "G-CAP C1 {}: the filled band on the frame with cell.rs's band at the cones, L = 512, R = 64: S / (2 L^2) per axis {:?}, mean {mean:.6} against CELL1's 0.4343: relative {rel:.3e} (bar 4e-5)", if g2 { "GREEN" } else { "RED" }, ent.iter().map(|x| format!("{x:.6}")).collect::<Vec<_>>());
    ok
}

// ------------------------------------------------------------------------------------------------ step 5: the walk's eps_j, G-R6-FIX, line T on C6
pub struct Series {
    pub tag: String,
    pub base: [f64; 16],
}
pub fn eps_series() -> Vec<Series> {
    let mut v = Vec::new();
    for (ki, kappa) in KAPPAS.iter().enumerate() {
        for d in DIRS {
            for win in 0..4 {
                for j in 1..=6u32 {
                    let (dh, dz) = dhat(d);
                    v.push(Series { tag: format!("k{ki}_d{}{}{}_{}", d[0], d[1], d[2], WN[win]), base: [j as f64, *kappa, dh[0], dh[1], dh[2], dz[0], dz[1], dz[2], win as f64, 0.0, 0.0, 10.0, 0.0, 0.0, 0.0, 0.0] });
                }
            }
        }
    }
    v
}
fn series_nblk(s: &Series) -> usize {
    let bi = 3usize.pow(s.base[0] as u32);
    (bi * bi * bi).div_ceil(1024)
}
fn eps_replay(dir: &str, threads: usize) -> bool {
    let series = eps_series();
    let w = words(&format!("{dir}/blocks.bin"));
    let res = std::fs::read_to_string(format!("{dir}/results.tsv")).unwrap();
    let rows: Vec<&str> = res.lines().filter(|l| !l.starts_with('#')).collect();
    let pow3 = rc::pow3_table();
    let mut first = vec![0usize];
    for s in &series {
        first.push(first.last().unwrap() + series_nblk(s));
    }
    let total = *first.last().unwrap();
    assert_eq!(5 * total, w.len());
    let next = std::sync::atomic::AtomicUsize::new(0);
    let differ: usize = std::thread::scope(|sc| {
        let hs: Vec<_> = (0..threads)
            .map(|_| {
                let (series, w, first, pow3, next) = (&series, &w, &first, &pow3, &next);
                sc.spawn(move || {
                    let mut d = 0usize;
                    loop {
                        let g0 = next.fetch_add(4096, std::sync::atomic::Ordering::Relaxed);
                        if g0 >= total {
                            break;
                        }
                        let mut i = first.partition_point(|&x| x <= g0) - 1;
                        for g in g0..(g0 + 4096).min(total) {
                            while first[i + 1] <= g {
                                i += 1;
                            }
                            let mut r = series[i].base;
                            r[10] = (g - first[i]) as f64;
                            let o = eval_c(&Kernel, 6, &r, pow3).unwrap();
                            if (0..5).any(|j| o[j].to_bits() != w[5 * g + j]) || o[47] != 0.0 {
                                d += 1;
                            }
                        }
                    }
                    d
                })
            })
            .collect();
        hs.into_iter().map(|h| h.join().unwrap()).sum()
    });
    let mut pdiff = 0usize;
    let mut out = String::from("#tag\tj\tkappa\td\twin\tW\tS0\tS1\tS2\tS3\teps\tnblk\tfnv_W\taudited\taudit_differ\treplay\n");
    for (i, s) in series.iter().enumerate() {
        let t: Vec<f64> = (0..5).map(|j| rc::tree(&(first[i]..first[i + 1]).map(|g| f64::from_bits(w[5 * g + j])).collect::<Vec<_>>())).collect();
        let mut pr = [0.0; 16];
        pr[..5].copy_from_slice(&t);
        let eps = eval_c(&Kernel, 7, &pr, &pow3).unwrap()[0];
        let f: Vec<&str> = rows[i].split('\t').collect();
        let hxu = |x: &str| u64::from_str_radix(x.trim_start_matches("0x"), 16).unwrap();
        if f[0] != s.tag || (0..5).any(|j| t[j].to_bits() != hxu(f[5 + j])) || eps.to_bits() != hxu(f[10]) || f[14] != "0" {
            pdiff += 1;
        }
        let _ = writeln!(out, "{}\tEQUAL", rows[i]);
    }
    let ok = differ == 0 && pdiff == 0;
    println!("eps replay: {} (series, tier) rows, {total} blocks, {differ} blocks differ, {pdiff} trees, prices or audits differ: {}", series.len(), if ok { "EQUAL" } else { "VOID" });
    if ok {
        std::fs::write(format!("{dir}/rows.tsv"), out).unwrap();
    }
    ok
}
pub fn read_eps(path: &str) -> Vec<(String, f64)> {
    std::fs::read_to_string(path)
        .unwrap()
        .lines()
        .filter(|l| !l.starts_with('#') && l.ends_with("EQUAL"))
        .map(|l| {
            let f: Vec<&str> = l.split('\t').collect();
            (f[0].to_string(), f64::from_bits(u64::from_str_radix(f[10].trim_start_matches("0x"), 16).unwrap()))
        })
        .collect()
}
/// G-R6-FIX on the committed eps bits (amendment 3 item 4: every one of the 24 series, both contraction clauses), then line T on C6:
/// `s_j = -log_3(g(eps_(j+1)) / g(eps_j))`, j = 1 .. 5, for g LIN and KRAUS (48 series); T-GEOMETRIC when |s_5| <= |s_4| / 2 on
/// every series.
pub struct C6Read {
    pub fix_green: bool,
    pub geometric: bool,
    pub s5_max: f64,
    pub series: Vec<(String, String, [f64; 5], bool)>, // tag, form, s_1..s_5, NOT READ
}
pub fn c6_read(eps_rows: &[(String, f64)], out: &mut String) -> C6Read {
    let mut fix = true;
    let mut geo = true;
    let mut s5_max = 0.0f64;
    let mut ser = Vec::new();
    for c in eps_rows.chunks(6) {
        let tag = c[0].0.clone();
        let e: Vec<f64> = c.iter().map(|x| x.1).collect();
        let c1 = (e[4] - e[3]).abs() < (e[3] - e[2]).abs();
        let c2 = (e[5] - e[4]).abs() < (e[4] - e[3]).abs();
        fix &= c1 && c2;
        let _ = writeln!(out, "  eps {tag}: {:?}; |eps_5 - eps_4| < |eps_4 - eps_3|: {c1}; |eps_6 - eps_5| < |eps_5 - eps_4|: {c2}", e.iter().map(|x| format!("{x:.10e}")).collect::<Vec<_>>());
        for (fname, g) in [("LIN", (|x: f64| x) as fn(f64) -> f64), ("KRAUS", |x: f64| x * (2.0 - x))] {
            let gs: Vec<f64> = e.iter().map(|&x| g(x)).collect();
            let mut sj = [0.0; 5];
            for j in 0..5 {
                sj[j] = -(gs[j + 1] / gs[j]).ln() / 3f64.ln();
            }
            let not_read = e.iter().any(|&x| x <= 0.0) || sj.iter().any(|x| !x.is_finite());
            if !not_read {
                geo &= sj[4].abs() <= sj[3].abs() / 2.0;
                s5_max = s5_max.max(sj[4].abs());
            }
            let _ = writeln!(out, "    {fname}: s_1 .. s_5 = {:?}; |s_5| / |s_4| = {:.4}{}", sj.iter().map(|x| format!("{x:.4e}")).collect::<Vec<_>>(), sj[4].abs() / sj[3].abs(), if not_read { "; NOT READ" } else { "" });
            ser.push((tag.clone(), fname.to_string(), sj, not_read));
        }
    }
    let _ = writeln!(out, "G-R6-FIX {}: the walk's closure price contracts from tier to tier on every one of {} series", if fix { "GREEN" } else { "RED" }, eps_rows.len() / 6);
    C6Read { fix_green: fix, geometric: geo, s5_max, series: ser }
}

// ------------------------------------------------------------------------------------------------ RIPPLES-1's branches (amendment 3)
pub const KSTAR: [f64; 2] = [7.459e-28, 1.401e-27];
pub const JSTAR: [f64; 2] = [56.86, 56.28];
/// least squares of four equations in three unknowns by Householder QR (f64), returns (coefficients, residuals)
fn lsq3(a: [[f64; 3]; 4], b: [f64; 4]) -> ([f64; 3], [f64; 4]) {
    let (mut r, mut y) = (a, b);
    for c in 0..3 {
        let norm = (c..4).map(|i| r[i][c] * r[i][c]).sum::<f64>().sqrt();
        let alpha = if r[c][c] > 0.0 { -norm } else { norm };
        let mut v = [0.0; 4];
        for i in c..4 {
            v[i] = r[i][c];
        }
        v[c] -= alpha;
        let vn = (c..4).map(|i| v[i] * v[i]).sum::<f64>();
        if vn == 0.0 {
            continue;
        }
        for k in c..3 {
            let d = (c..4).map(|i| v[i] * r[i][k]).sum::<f64>() * 2.0 / vn;
            for i in c..4 {
                r[i][k] -= d * v[i];
            }
        }
        let d = (c..4).map(|i| v[i] * y[i]).sum::<f64>() * 2.0 / vn;
        for i in c..4 {
            y[i] -= d * v[i];
        }
    }
    let mut x = [0.0; 3];
    for c in (0..3).rev() {
        x[c] = (y[c] - (c + 1..3).map(|k| r[c][k] * x[k]).sum::<f64>()) / r[c][c];
    }
    let res = [0, 1, 2, 3].map(|i| b[i] - (a[i][0] * x[0] + a[i][1] * x[1] + a[i][2] * x[2]));
    (x, res)
}
/// the mean over d of s_d in window (m, 2m) at box L for one family of rows
fn window_slope(rows: &[&Row], l: i64, m: i64) -> f64 {
    DIRS.iter().map(|&d| {
        let a = rows.iter().find(|r| r.l == l && r.d == md(m, d)).expect("row");
        let b = rows.iter().find(|r| r.l == l && r.d == md(2 * m, d)).expect("row");
        (delta2(l, b.d, b.pv) / delta2(l, a.d, a.pv)).log2()
    }).sum::<f64>() / 3.0
}
#[derive(Clone, Copy, PartialEq, PartialOrd, Debug)]
pub enum Row5 { Hit, HitExcluded, Zero, None }
fn row_of(s: f64, e: f64, adiabatic: bool, allowed: bool) -> (Option<Row5>, bool) {
    // returns (the sub-read's row, NOT READ)
    let w = 0.0084 + e;
    let edges = [0.5, -0.5, -0.0351 + w, -0.0351 - w];
    let dist = edges.iter().map(|x| (s - x).abs()).fold(f64::INFINITY, f64::min);
    if e >= dist {
        return (None, true);
    }
    if (s + 0.0351).abs() <= w && e <= 0.0084 {
        return (Some(if adiabatic && allowed { Row5::Hit } else { Row5::HitExcluded }), false);
    }
    if s.abs() <= 0.5 {
        return (Some(Row5::Zero), false);
    }
    (Some(Row5::None), false)
}
fn branches(a: &[String], out: &mut String) -> bool {
    let arg = |n: &str| a.iter().position(|x| x == n).map(|i| a[i + 1].clone());
    let gates_green = arg("--gates-green").as_deref() == Some("yes");
    let mut rows: Vec<Row> = Vec::new();
    for p in ["--p512", "--p1024", "--p2048"] {
        if let Some(f) = arg(p) {
            rows.extend(read_rows(&f));
        }
    }
    // line I (host arithmetic; C1 exempt; C2 and C7 thermal, correlated; C6 zero)
    let li = line_i(false);
    let i_adiabatic = li.cz[0] <= li.corr && li.cz[1] <= li.corr;
    let _ = writeln!(out, "BRANCH line I: {} (thermal |S_B / zeta| <= {:.3e} and {:.3e} against {:.3}: {:.0} and {:.0} times under; C6 S_B = 0 exactly; C1 exempt; C0 the control)", if !gates_green { "I-RED" } else if i_adiabatic { "I-ADIABATIC" } else { "I-EXCLUDED" }, li.cz[0], li.cz[1], li.corr, li.corr / li.cz[0], li.corr / li.cz[1]);
    // line R from C-7 (raw committed) and g_4
    let mut allowed3 = [false; 4];
    if let Some(c7) = arg("--c7") {
        let mut log = read_log(&c7);
        let v = c7_eval(&mut log, &[0, 1, 2, 3]);
        for (f, win, rule, aa, _) in &v {
            if *win == 0 && *rule == 1 {
                let _ = writeln!(out, "  line R W-SHARP factor {f}, the 8e4 rule (printed): A_1 {:.6e}", aa[1]);
                continue;
            }
            let bar = if *f == 3.0 { 0.0034 } else if *f == 9.0 { 0.0037 } else { 0.0029 };
            let al = aa[1] <= bar;
            if *f == 3.0 {
                allowed3[*win] = al;
            }
            let br = if *f == 6.0 { format!("printed against {bar}") } else if al { format!("R-ALLOWED({}, {f})", WN[*win]) } else { format!("R-EXCLUDED({}, {f})", WN[*win]) };
            let _ = writeln!(out, "BRANCH line R {} factor {f}: {} (A_1 {:.6e} against {bar}, {:.1} times; A_2 {:.6e} printed)", WN[*win], if gates_green { br } else { "R-RED".into() }, aa[1], if al { bar / aa[1] } else { aa[1] / bar }, aa[2]);
        }
    }
    if let Some(g4) = arg("--g4") {
        let t = std::fs::read_to_string(g4).unwrap();
        for w in WN {
            let gs: Vec<f64> = t.lines().filter(|l| l.starts_with(&format!("g_4 {w} "))).map(|l| l.rsplit("g_4 = ").next().unwrap().parse().unwrap()).collect();
            let cubic = gs.iter().any(|x| x.abs() > 1e-12);
            let _ = writeln!(out, "BRANCH line R anisotropy {w}: {} (g_4 at J - j* = 1 .. 5: {:?}){}", if !gates_green { "R-RED".to_string() } else if cubic { format!("A-CUBIC({w})") } else { format!("A-ISOTROPIC({w})") }, gs.iter().map(|x| format!("{x:.4e}")).collect::<Vec<_>>(), if cubic { "; its L = 4 bound is owed" } else { "" });
        }
    }
    // line F: C6 (48 series) and C7
    let mut f_rows: Vec<(String, Option<Row5>)> = Vec::new();
    if let Some(e) = arg("--eps") {
        let mut tmp = String::new();
        let c6 = c6_read(&read_eps(&e), &mut tmp);
        let _ = writeln!(out, "BRANCH line T (C6): {} (|s_5| <= |s_4| / 2 on every read series; the largest |s_5| {:.4e})", if !gates_green || !c6.fix_green { "T-RED".to_string() } else if c6.geometric { "T-GEOMETRIC".into() } else { "T-HARMONIC".into() }, c6.s5_max);
        let mut worst: Option<Row5> = None;
        let mut all_nr = true;
        for (tag, form, sj, nr) in &c6.series {
            if *nr {
                continue;
            }
            let win = WN.iter().position(|w| tag.ends_with(w)).unwrap();
            for wi in 0..2 {
                let st = if c6.geometric { 1.9e-27 } else { 5.0 * sj[4] / JSTAR[wi] };
                let (r, nrd) = row_of(st, sj[4].abs(), i_adiabatic, allowed3[win]);
                let _ = writeln!(out, "  line F C6 {tag} {form} width {}: transferred {st:.4e}, e = |s_5| {:.4e}: {}", wi, sj[4].abs(), if nrd { "NOT READ".to_string() } else { format!("{:?}", r.unwrap()) });
                if let Some(r) = r {
                    all_nr = false;
                    worst = Some(match worst { Some(w) if w > r => w, _ => r });
                }
            }
        }
        f_rows.push(("C6".into(), if all_nr { None } else { worst }));
    }
    f_rows.push(("C7".into(), Some(Row5::None)));
    let _ = writeln!(out, "  line F C7: s_zeta = +1 (a closed form): None");
    let lf = line_branch(gates_green, &f_rows);
    let _ = writeln!(out, "BRANCH line F: {lf} (reads: {})", f_rows.iter().map(|(n, r)| format!("{n} {}", r.map(|x| format!("{x:?}")).unwrap_or("UNREAD".into()))).collect::<Vec<_>>().join(", "));
    // line P: C1 and C2 on n and E
    let mut p_rows: Vec<(String, Option<Row5>)> = Vec::new();
    for (name, state, vertex) in [("C1 n", 2, 0), ("C1 E", 2, 1), ("C2 n", 3, 0), ("C2 E", 3, 1)] {
        let mut worst: Option<Row5> = None;
        let mut any = false;
        for p in [0i64, 1] {
            for wi in 0..2 {
                let fam: Vec<&Row> = rows.iter().filter(|r| r.state == state && r.vertex == vertex && r.p == p && (state == 2 || r.par[0] == temp([T_A1, T_A353][wi], p))).collect();
                if fam.is_empty() {
                    continue;
                }
                let sw = |l: i64, m: i64| window_slope(&fam, l, m);
                let s_wr = sw(2048, 8);
                let e_l = (s_wr - sw(1024, 4)).abs();
                let e_w = (sw(2048, 16) - s_wr).abs();
                let e = e_l + e_w;
                let ms = [8i64, 16, 32, 64];
                let sv: Vec<f64> = ms.iter().map(|&m| sw(2048, m)).collect();
                let mut am = [[0.0; 3]; 4];
                for (i, &m) in ms.iter().enumerate() {
                    let ks: Vec<f64> = DIRS.iter().map(|&d| kmag(2048, md(m, d))).collect();
                    let x = ks.iter().map(|&k| { let u = (1.0 / k).ln(); (u / (u - 2f64.ln())).ln() / 2f64.ln() }).sum::<f64>() / 3.0;
                    let y = ks.iter().map(|&k| 3.0 * k * k / (2.0 * 2f64.ln())).sum::<f64>() / 3.0;
                    am[i] = [1.0, x, y];
                }
                let (c, res) = lsq3(am, [sv[0], sv[1], sv[2], sv[3]]);
                let resid = res.iter().fold(0.0f64, |m, x| m.max(x.abs()));
                let t_read = resid <= e;
                let pivots: Vec<usize> = if state == 2 { vec![0, 1] } else { vec![wi] };
                for pv in pivots {
                    let ks = KSTAR[pv];
                    let st = c[0] + c[1] / (1.0 / ks).ln() + c[2] * ks * ks;
                    let sz = st - 4.0;
                    let (r, nrd) = if t_read { row_of(sz, e, true, true) } else { (None, true) };
                    let _ = writeln!(out, "  line P {name} {} {}{}: windows {:?}; e_L {e_l:.3e}, e_W {e_w:.3e}; line T {} (s_0 {:.5}, p {:+.5}, r {:.4}, residual {resid:.3e} against {e:.3e}, the horizon term's sign {}); s_* {st:.5} at k* {ks:e}, s_zeta = s_* - 4 = {sz:.5} (untransferred W_R: {:.5}): {}", if p == 0 { "frame" } else { "beat" }, if state == 3 { format!("a = {} ", ["1", "3.53"][wi]) } else { String::new() }, format!("pivot {}", ["a = 1", "a = 3.53"][pv]), sv.iter().map(|x| format!("{x:.5}")).collect::<Vec<_>>(), if t_read { "T-READ" } else { "T-UNREAD" }, c[0], c[1], c[2], if c[1] >= 0.0 { "+" } else { "-" }, s_wr - 4.0, if nrd { "NOT READ".to_string() } else { format!("{:?}", r.unwrap()) });
                    if let Some(r) = r {
                        worst = Some(match worst { Some(w) if w > r => w, _ => r });
                    }
                    any = true;
                }
            }
        }
        if any {
            p_rows.push((name.into(), worst));
        }
    }
    if !p_rows.is_empty() {
        let lp = line_branch(gates_green, &p_rows);
        let _ = writeln!(out, "BRANCH line P: {lp} (reads: {})", p_rows.iter().map(|(n, r)| format!("{n} {}", r.map(|x| format!("{x:?}")).unwrap_or("UNREAD".into()))).collect::<Vec<_>>().join(", "));
    }
    let c4 = arg("--c4").unwrap_or("C4-OWED".into());
    let _ = writeln!(out, "BRANCH C4: {c4}");
    true
}
fn line_branch(green: bool, reads: &[(String, Option<Row5>)]) -> String {
    if !green {
        return "RED".into();
    }
    for (row, name) in [(Row5::Hit, "HIT"), (Row5::HitExcluded, "HIT-EXCLUDED"), (Row5::Zero, "ZERO")] {
        if let Some((n, _)) = reads.iter().find(|(_, r)| *r == Some(row)) {
            return format!("{name}({n}), with {} reads on this line", reads.len());
        }
    }
    if reads.iter().all(|(_, r)| r.is_none()) {
        return "UNREAD".into();
    }
    "NONE".into()
}

fn main() {
    let a: Vec<String> = std::env::args().collect();
    let threads = a.iter().position(|x| x == "--threads").map(|i| a[i + 1].parse().unwrap()).unwrap_or(12);
    match a.get(1).map(|s| s.as_str()) {
        Some("specs") => {
            let v = specs(&a[2]);
            let mut s = String::from("#tag\tL\td0\td1\td2\tp\tstate\tvertex\trule\tpar0\tpar1\tpar2\tskip0\n");
            for x in &v {
                s.push_str(&x.line());
                s.push('\n');
            }
            std::fs::write(&a[3], s).unwrap();
            let n: usize = v.iter().map(|x| x.nblk()).sum();
            println!("ripples1_host specs {}: {} specs, {} blocks, {:.3e} summands", a[2], v.len(), n, n as f64 * 1024.0);
        }
        Some("bitjobs") => {
            // G-BIT's pins (the stake, amendment 7 section 7): the first 2^10 summands of each family (every state, both vertices,
            // both carriers, at each read L and Delta) as bsum block 0 (b = 10), and the first 2^10 alias terms of C-6 (absum block 0)
            let mut w: Vec<u64> = Vec::new();
            let mut recs: Vec<[f64; 16]> = Vec::new();
            for l in LS {
                for m in read_ms(l) {
                    for d in DIRS {
                        for p in [0i64, 1] {
                            let fams: Vec<(i64, [f64; 3])> = vec![(0, [0.3, 0.0, 0.0]), (1, [0.5, 0.4, 32.0]), (2, [0.0; 3]), (3, [temp(T_A1, p), 0.0, 0.0]), (3, [temp(T_A353, p), 0.0, 0.0]), (4, [PI / 4.0, 0.0, 0.0]), (5, [0.8, 0.0, 0.0]), (6, [0.0; 3])];
                            for (state, par) in fams {
                                for vertex in [0, 1] {
                                    recs.push(sp("bit", l, md(m, d), p, state, vertex, par, 0).rec(0));
                                }
                            }
                        }
                    }
                }
            }
            w.extend([1u64, 0, 3, recs.len() as u64]);
            for r in &recs {
                w.extend(r.iter().map(|x| x.to_bits()));
            }
            let mut ar: Vec<[f64; 16]> = Vec::new();
            for car in 0..4 {
                for win in 0..4 {
                    for kappa in [PI / 9.0, PI / 3.0] {
                        for d in DIRS {
                            for j in 1..=6 {
                                if car != 0 && d != [1, 0, 0] {
                                    continue; // the one-dimensional carriers take one direction
                                }
                                let (dh, dz) = dhat(d);
                                ar.push([j as f64, kappa, dh[0], dh[1], dh[2], dz[0], dz[1], dz[2], win as f64, car as f64, 0.0, 10.0, 0.0, M2_PLANT, 0.0, 0.0]);
                            }
                        }
                    }
                }
            }
            w.extend([1u64, 0, 6, ar.len() as u64]);
            for r in &ar {
                w.extend(r.iter().map(|x| x.to_bits()));
            }
            // ruling 5: the same first 2^10 summands of every pinned bsum family at block size four, 256 records each
            let mut r5: Vec<[f64; 16]> = Vec::new();
            for r in &recs {
                for blk in 0..256 {
                    let mut x = *r;
                    x[15] = 2.0 + 64.0 * blk as f64;
                    r5.push(x);
                }
            }
            w.extend([1u64, 0, 3, r5.len() as u64]);
            for r in &r5 {
                w.extend(r.iter().map(|x| x.to_bits()));
            }
            let b: Vec<u8> = w.iter().flat_map(|x| x.to_le_bytes()).collect();
            std::fs::write(&a[2], b).unwrap();
            println!("ripples1_host bitjobs: {} bsum pins, {} absum pins", recs.len(), ar.len());
        }
        Some("eval") => {
            let mut rows = Vec::new();
            for p in &a[3..] {
                if !p.starts_with("--") {
                    rows.extend(read_rows(p));
                }
            }
            let mut out = String::new();
            let ok = eval_rows(&a[2], &rows, &mut out);
            print!("{out}");
            std::process::exit(if ok { 0 } else { 1 });
        }
        Some("jobs") => {
            let prev = a.iter().position(|x| x == "--prev").map(|i| a[i + 1].clone());
            let j = small_jobs(&a[2], prev.as_deref());
            write_jobs(&a[3], &j);
            println!("ripples1_host jobs {}: {} jobs", a[2], j.len());
        }
        Some("c7raw") => {
            // C-7's raw outputs, bits only (amendment 3 item 9: committed alone before the host reads them)
            let mut log = read_log(&a[2]);
            let v = c7_eval(&mut log, &[0, 1, 2, 3]);
            let mut t = String::from("# RIPPLES-1 C-7 raw outputs on lane C (amendment 2's grid, s = 0): factor, window, direction rule, then M(n omega) for n = 0, 1, 2 as (re, im) bits\n");
            for (f, win, rule, _, bits) in &v {
                let _ = writeln!(t, "{f}\t{}\t{}\t{}", WN[*win], if *win == 0 { if *rule == 0 { "100x200" } else { "200x400" } } else { "-" }, bits.iter().map(|(x, y)| format!("{x:016x},{y:016x}")).collect::<Vec<_>>().join("\t"));
            }
            std::fs::write(&a[3], t).unwrap();
            println!("c7raw: {} rows written", v.len());
        }
        Some("gi") => {
            let mut out = String::new();
            let ok = g_i(a.iter().any(|x| x == "--plant"), &mut out);
            print!("{out}");
            std::process::exit(if ok { 0 } else { 1 });
        }
        Some("sig2") => {
            let v = sig2_of(a[2].parse().unwrap());
            println!("{}", v.iter().map(|x| format!("0x{:016x}", x.to_bits())).collect::<Vec<_>>().join(","));
        }
        Some("sweep-ladsharp") => {
            let mut out = String::new();
            let ok = sweep_ladsharp(a[2].parse().unwrap(), &a[3], threads, &mut out);
            print!("{out}");
            std::process::exit(if ok { 0 } else { 1 });
        }
        Some("gsum") => {
            // gsum <rows.tsv> <j-band log> [--plant]
            let rows = read_rows(&a[2]);
            let mut out = String::new();
            let ok = g_sum(&rows, &a[3], a.iter().any(|x| x == "--plant"), &mut out);
            print!("{out}");
            std::process::exit(if ok { 0 } else { 1 });
        }
        Some("chain-groups") => {
            let v = chain_groups(&a[2]);
            let mut t = String::from("#tag\tL\tR\taxis\tp\tstate\tcone\tdrop\tpar0\n");
            for g in &v {
                let _ = writeln!(t, "{}\t{}\t{}\t{}\t{}\t{}\t{}\t{}\t{:?}", g.tag, g.l, g.r, g.axis, g.p, g.state, g.cone, g.drop, g.par0);
            }
            std::fs::write(&a[3], t).unwrap();
            println!("ripples1_host chain-groups {}: {} groups, {} chains", a[2], v.len(), v.iter().map(|g| g.l * g.l).sum::<i64>());
        }
        Some("chain-replay") => std::process::exit(if chain_replay(&a[2], &a[3], threads) { 0 } else { 1 }),
        Some("gcap") => {
            let mut out = String::new();
            let ok = g_cap(&a[2], &mut out);
            print!("{out}");
            std::process::exit(if ok { 0 } else { 1 });
        }
        Some("eps-series") => {
            let mut t = String::from("#tag\tj\tkappa\tdh0\tdh1\tdh2\tdz0\tdz1\tdz2\twin\tcar\tm2\n");
            for s in eps_series() {
                let b = s.base;
                let _ = writeln!(t, "{}\t{}\t{:?}\t{:?}\t{:?}\t{:?}\t{}\t{}\t{}\t{}\t{}\t{:?}", s.tag, b[0], b[1], b[2], b[3], b[4], b[5], b[6], b[7], b[8], b[9], b[13]);
            }
            std::fs::write(&a[2], t).unwrap();
        }
        Some("eps-replay") => std::process::exit(if eps_replay(&a[2], threads) { 0 } else { 1 }),
        Some("c6") => {
            let mut out = String::new();
            let r = c6_read(&read_eps(&a[2]), &mut out);
            let _ = writeln!(out, "line T on C6: {} (|s_5| at most {:.4e} over the read series)", if r.geometric { "T-GEOMETRIC" } else { "T-HARMONIC" }, r.s5_max);
            print!("{out}");
            std::process::exit(if r.fix_green { 0 } else { 1 });
        }
        Some("lsqtest") => {
            // a check of the solver: an exact linear system, and noisy data against the normal equations' solution
            let am = [[1.0, 0.30, 0.0012], [1.0, 0.38, 0.0049], [1.0, 0.51, 0.0195], [1.0, 0.78, 0.0781]];
            let b: [f64; 4] = [0, 1, 2, 3].map(|i| 0.7 - 1.3 * am[i][1] + 4.0 * am[i][2]);
            let (x, r) = lsq3(am, b);
            println!("exact: {x:?}, residuals {r:?}");
            let bn = [b[0] + 1e-3, b[1] - 2e-3, b[2] + 1e-3, b[3] + 0.5e-3];
            let (x2, r2) = lsq3(am, bn);
            println!("noisy: {x2:?}, residuals {r2:?}");
        }
        Some("branches") => {
            let mut out = String::new();
            let ok = branches(&a, &mut out);
            print!("{out}");
            std::process::exit(if ok { 0 } else { 1 });
        }
        Some("cube-input") => {
            use std::io::Write;
            let (win, j): (u32, u32) = (a[2].parse().unwrap(), a[3].parse().unwrap());
            let mut o = std::io::BufWriter::with_capacity(1 << 22, std::io::stdout().lock());
            let n3 = 729usize * 729 * 729;
            let mut buf = Vec::with_capacity(8 * 729 * 729);
            for p in 0..729 {
                buf.clear();
                for k in p * 729 * 729..(p + 1) * 729 * 729 {
                    let v = cube_in(win, j, [(k % 729) as i64, ((k / 729) % 729) as i64, (k / (729 * 729)) as i64]);
                    buf.extend_from_slice(&v.to_le_bytes());
                }
                o.write_all(&buf).unwrap();
            }
            let _ = n3;
            o.flush().unwrap();
        }
        Some("cube-gate") => {
            let mut out = String::new();
            let ok = cube_gate(a[2].parse().unwrap(), a[3].parse().unwrap(), &a[4], threads, &mut out);
            print!("{out}");
            std::process::exit(if ok { 0 } else { 1 });
        }
        Some("evallog") => {
            let mut log = read_log(&a[3]);
            let mut out = String::new();
            let ok = eval_log(&a[2], &mut log, &mut out);
            print!("{out}");
            std::process::exit(if ok { 0 } else { 1 });
        }
        Some("ruling5") => {
            // ruling 5, RIPPLES-1: per pinned family, the referee's count of the 256 aligned groups of its first 2^10 summands that
            // round differently under (s0 + (s1 + s2)) + s3; and, given the comparator's differing records of the planted device,
            // whether G-BIT turns red on an added pin of every family whose count is not zero
            let pow3 = rc::pow3_table();
            let jobs = words(&a[2]);
            let n0 = jobs[3] as usize;
            let fam: Vec<[f64; 16]> = (0..n0).map(|i| { let mut r = [0.0; 16]; for j in 0..16 { r[j] = f64::from_bits(jobs[4 + 16 * i + j]); } r }).collect();
            let differ: std::collections::HashSet<usize> = a.get(3).map(|f| std::fs::read_to_string(f).unwrap().lines().filter_map(|l| l.trim().parse().ok()).collect()).unwrap_or_default();
            let n_alias = jobs[4 + 16 * n0 + 3] as usize;
            let base5 = n0 + n_alias; // the added records' first index in the comparator's order
            let (mut nonzero, mut convicted, mut differ_b10) = (0usize, 0usize, 0usize);
            for (fi, r) in fam.iter().enumerate() {
                let t: Vec<f64> = (0..1024).map(|i| { let mut x = *r; x[15] = 0.0 + 64.0 * i as f64; eval_c(&Kernel, 3, &x, &pow3).unwrap()[0] }).collect();
                let cnt = (0..256).filter(|g| { let (a0, a1, a2, a3) = (t[4 * g], t[4 * g + 1], t[4 * g + 2], t[4 * g + 3]); ((a0 + a1) + (a2 + a3)).to_bits() != ((a0 + (a1 + a2)) + a3).to_bits() }).count();
                let red = (0..256).any(|b| differ.contains(&(base5 + 256 * fi + b)));
                if differ.contains(&fi) { differ_b10 += 1; }
                if cnt > 0 { nonzero += 1; if red { convicted += 1; } }
                println!("family {fi} (L {} d {},{},{} p {} state {} vertex {}): {cnt} of 256 groups round differently; added pins red: {red}", r[0], r[4], r[5], r[6], r[7], r[8], r[9]);
            }
            println!("ruling 5, RIPPLES-1: {} families, {nonzero} with a nonzero count, {convicted} of them red on an added pin; the 2^10 pins red on {differ_b10} families (control): G-BIT-P {}", fam.len(), if nonzero == 0 { "MISSED (every count zero)" } else if convicted == nonzero { "CAUGHT" } else { "MISSED" });
        }
        Some("replay") => std::process::exit(if replay(&a[2], &a[3], threads) { 0 } else { 1 }),
        _ => {
            eprintln!("usage: ripples1_host specs <phase> <out.tsv> | replay <specs.tsv> <dir> [--threads N] | eval <phase> <rows.tsv ...>");
            std::process::exit(2);
        }
    }
}
