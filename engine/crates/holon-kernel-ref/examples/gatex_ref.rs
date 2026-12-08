//! SPEC_S1X XG2(a) (and the digest half of FG1 / XP16): the frozen crate is DRIFT-1's instrument byte for byte, and the referee in
//! platform mode returns its bits on section 6's records. (XG3(0), the banked record reproduced, is `gate_s1x/xg3_0.sh`, which runs the
//! frozen crate's `drift1` and the moved host `drift1x --backend platform`.)
//!
//! usage: gatex_ref [--frozen-dir <path>]   prints one line per check and `XG2(a) GREEN|RED`; exit 1 on red.
use drift1_frozen::drift as fz;
use drift1_frozen::held_reads as fh;
use holon_kernel_ref::walkx::record::{self, decode, outputs, Funcs, Jets, Walkx, NO};
use holon_kernel_ref::walkx::scripts::{edge_script, mode_script, schedule_script, Script};
use holon_kernel_ref::walkx::trig::{self, Mode};
use std::process::Command;

type Q = [f64; 4];
type V2 = [(f64, f64); 2];

/// The frozen instrument, `Fault::NONE`, as the record layout reads it.
struct Frozen;
impl Funcs for Frozen {
    fn beat(&self, p: bool, k: [f64; 3]) -> Q {
        fh::beat(p, k)
    }
    fn omega_of(&self, q: Q) -> f64 {
        fh::omega_of(q)
    }
    fn beat_driven(&self, k: [f64; 3], a: usize, lam: f64) -> Q {
        fz::beat_driven(k, a, lam, fz::Fault::NONE)
    }
    fn beat_grad(&self, k: [f64; 3]) -> (Q, [Q; 3]) {
        fz::beat_grad(k)
    }
    fn omega_jets(&self, k: [f64; 3]) -> Jets {
        let j = fz::omega_jets(k);
        Jets { omega: j.omega, u0: j.u0, d1: j.d1, d2: j.d2, d3: j.d3, u1: j.u1, u2: j.u2 }
    }
    fn v_of(&self, k: [f64; 3]) -> [f64; 3] {
        fz::v_of(k, fz::Fault::NONE)
    }
    fn v_driven(&self, k: [f64; 3], a: usize, lam: f64) -> [f64; 3] {
        fz::v_driven(k, a, lam, fz::Fault::NONE)
    }
    fn c1c2(&self, k: [f64; 3], a: usize) -> ([f64; 3], [f64; 3]) {
        fz::c1c2(k, a, fz::Fault::NONE)
    }
    fn adiabatic_disp(&self, k: [f64; 3], a: usize, lam: &[f64]) -> [f64; 3] {
        fz::adiabatic_disp(k, a, lam)
    }
    fn eig(&self, k: [f64; 3], a: usize, lam: f64) -> (V2, V2) {
        let up = fz::eig_plus(fz::beat_driven(k, a, lam, fz::Fault::NONE));
        (up, fz::perp(up))
    }
    fn exact_run(&self, k: [f64; 3], a: usize, lam: &[f64], ls: f64, le: f64) -> ([f64; 3], f64) {
        let e = fz::exact_run(k, a, lam, ls, le, fz::Fault::NONE);
        (e.d_tot, e.p_minus)
    }
    fn r_k(&self, k: [f64; 3], a: usize, eps: f64, tau: usize) -> f64 {
        fz::r_k(k, a, eps, tau, fz::Fault::NONE)
    }
    fn r_k_lowest(&self, k: [f64; 3], a: usize, eps: f64) -> f64 {
        fz::r_k_lowest(k, a, eps)
    }
    fn band_velocity(&self, k: [f64; 3], a: usize, lam: f64, plus: bool) -> [f64; 3] {
        fz::band_velocity(k, a, lam, plus)
    }
}

/// SPEC_S1X section 1's table: path under the frozen crate, repository path at 10559da8, sha256.
const BOUND: [(&str, &str, &str); 9] = [
    ("src/drift.rs", "engine/crates/holon-closure/src/drift.rs", "038015329521f45a44cedbdb05948cce2d1d5bc6cd7a800609b8d926a3863e4f"),
    ("src/held_reads.rs", "engine/crates/holon-closure/src/held_reads.rs", "b985a89538f751f0144aeccf1b40aa0370aaffa6ecdf99a67c8654aa2a55a4cb"),
    ("src/held_charge.rs", "engine/crates/holon-closure/src/held_charge.rs", "974ba874c5e95bf46db2d84ed9d8c946bb0edb04081b0860cd8d4ad83fb2e649"),
    ("src/walk3.rs", "engine/crates/holon-closure/src/walk3.rs", ""),
    ("bound/engine/crates/holon-closure/src/lib.rs", "engine/crates/holon-closure/src/lib.rs", "3b929e87"),
    ("examples/drift1.rs", "engine/crates/holon-closure/examples/drift1.rs", "0ca553780701ebc2c5c3213b52459523bd90b6b7e9f371fbd9552ccc4572f58f"),
    ("bound/engine/crates/holon-closure/Cargo.toml", "engine/crates/holon-closure/Cargo.toml", "de84b107"),
    ("bound/engine/Cargo.lock", "engine/Cargo.lock", ""),
    ("bound/engine/rust-toolchain.toml", "engine/rust-toolchain.toml", ""),
];

fn sha_file(p: &str) -> String {
    let o = Command::new("sha256sum").arg(p).output().expect("sha256sum");
    String::from_utf8_lossy(&o.stdout).split_whitespace().next().unwrap_or("").to_string()
}
fn sha_git(path: &str) -> String {
    let o = Command::new("sh").arg("-c").arg(format!("git show 10559da8:{} | sha256sum", path)).output().expect("git");
    String::from_utf8_lossy(&o.stdout).split_whitespace().next().unwrap_or("").to_string()
}

fn main() {
    let args: Vec<String> = std::env::args().collect();
    let fdir = args.iter().position(|a| a == "--frozen-dir").map(|i| args[i + 1].clone()).unwrap_or_else(|| concat!(env!("CARGO_MANIFEST_DIR"), "/../../kernel/frozen/drift1").to_string());
    println!("XG2(a) referee plant: {}", trig::PLANT.unwrap_or("none"));
    let mut red = Vec::new();
    // ---- the digests (FG1 at build time; XP16)
    for (local, repo, want) in BOUND {
        let have = sha_file(&format!("{}/{}", fdir, local));
        let git = sha_git(repo);
        let ok = have == git && have.starts_with(want);
        println!("DIGEST {} {} (10559da8: {}, section 1: {}) {}", local, have, git, if want.is_empty() { "as at 10559da8" } else { want }, if ok { "equal" } else { "DIFFERS" });
        if !ok {
            red.push(format!("digest {}", local));
        }
    }
    // ---- the bits: every record of the mode, edge and schedule scripts that its inputs do not refuse
    let fns: Vec<u32> = record::FNS_M1.iter().chain(record::FNS_M2.iter()).cloned().collect();
    let scripts: Vec<Script> = vec![mode_script(&fns), edge_script(&fns), schedule_script(&fns)];
    let wx = Walkx(Mode::Platform);
    for s in &scripts {
        for b in &s.batches {
            let (mut n, mut bad, mut first, mut nans) = (0usize, 0usize, None, 0usize);
            for (ri, r) in b.recs.iter().enumerate() {
                let d = match decode(b.f, r, s.lams.len()) {
                    Ok(d) => d,
                    Err(()) => continue,
                };
                trig::clear_refused();
                let fo = outputs(&Frozen, b.f, &d, &s.lams).unwrap();
                let wo = outputs(&wx, b.f, &d, &s.lams).unwrap();
                trig::take_refused();
                n += 1;
                // a NaN result is outside every bit comparison (SPEC_S1X section 10): two NaNs are equal here, whatever their bits
                nans += (0..NO).filter(|&i| fo[i].is_nan() || wo[i].is_nan()).count();
                let diff = (0..NO).find(|&i| fo[i].to_bits() != wo[i].to_bits() && !(fo[i].is_nan() && wo[i].is_nan()));
                if let Some(i) = diff {
                    bad += 1;
                    if first.is_none() {
                        first = Some(format!("record {} O{} frozen {:016x} referee {:016x}", ri, i, fo[i].to_bits(), wo[i].to_bits()));
                    }
                }
            }
            println!("XG2(a) {} fn {}: {} records, {} differ, {} NaN outputs (class only){}", s.name, b.f, n, bad, nans, first.map(|x| format!(" (first: {})", x)).unwrap_or_default());
            if bad > 0 {
                red.push(format!("{} fn {}", s.name, b.f));
            }
        }
    }
    // ---- reported, nothing depends on it: beat with p = 1 against driven with lambda = 0
    let m = mode_script(&[2]);
    let (mut eq, mut tot) = (0usize, 0usize);
    for r in &m.batches[0].recs {
        let k = [r[3] * r[0], r[3] * r[1], r[3] * r[2]];
        let (q1, q2) = (fh::beat(true, k), fz::beat_driven(k, r[4] as usize, 0.0, fz::Fault::NONE));
        tot += 1;
        if q1.map(f64::to_bits) == q2.map(f64::to_bits) {
            eq += 1;
        }
    }
    println!("REPORT beat(P) against driven(lambda = 0), frozen: {} of {} equal in bits", eq, tot);
    let green = red.is_empty();
    println!("XG2(a) {}{}", if green { "GREEN" } else { "RED: " }, red.join("; "));
    std::process::exit(if green { 0 } else { 1 });
}
