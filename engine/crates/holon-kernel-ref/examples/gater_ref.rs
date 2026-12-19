//! SPEC_S1X amendment 2 (lane R) XR2 (a) and the digests of section 1: the frozen crate is MOVING-READ-1's instrument byte for
//! byte, and the referee `walkr` in platform mode returns its bits on section 6's block and read scripts (every call the referee
//! accepts; the frozen instrument has no refusals). XR3(0) is `gate_s1x/xr3_0.sh`.
//! usage: gater_ref [--frozen-dir <path>]     exit 1 on red
use holon_kernel_ref::walkr::record::{block_script, read_script, run, Call, Res, ApiR};
use holon_kernel_ref::walkr::{Mode, C as RC};
use mr1_frozen::moving_read as fm;
use std::process::Command;

const BOUND: [(&str, &str, &str); 7] = [
    ("src/moving_read.rs", "engine/crates/holon-closure/src/moving_read.rs", "b09054d68778834cd27048c5aaabb6bcf168ab37bdeea7a4612da2abcf391753"),
    ("src/held_reads.rs", "engine/crates/holon-closure/src/held_reads.rs", "4e24b0164e63e95b86b0ac24d0f4d278faae3567610a13bddb929d9a057bfb2d"),
    ("examples/moving_read1.rs", "engine/crates/holon-closure/src/bin/moving_read1.rs", "4ebadd3469b4572111330aaa1f3cb62170ce1ade85a1ee0a6f3eb89dde3bd098"),
    ("bound/engine/crates/holon-closure/src/lib.rs", "engine/crates/holon-closure/src/lib.rs", "285f8a32"),
    ("bound/engine/crates/holon-closure/Cargo.toml", "engine/crates/holon-closure/Cargo.toml", "de84b107"),
    ("bound/engine/Cargo.lock", "engine/Cargo.lock", "23de8316"),
    ("bound/engine/rust-toolchain.toml", "engine/rust-toolchain.toml", "abaf1f54"),
];
fn sh(cmd: &str) -> String {
    let o = Command::new("sh").arg("-c").arg(cmd).output().expect("sh");
    String::from_utf8_lossy(&o.stdout).split_whitespace().next().unwrap_or("").to_string()
}
fn fc(c: RC) -> fm::C {
    fm::C::new(c.re, c.im)
}
fn ch(c: i32) -> fm::Channel {
    match c {
        0 => fm::Channel::A,
        1 => fm::Channel::Global,
        _ => fm::Channel::Diluted,
    }
}
fn fnv_c(v: &[fm::C]) -> u64 {
    holon_kernel_ref::walkx::scripts::fnv(v.iter().flat_map(|c| [holon_kernel_ref::walkr::record::canon(c.re), holon_kernel_ref::walkr::record::canon(c.im)]))
}

/// The same calls on the frozen instrument, where the referee accepted them; one `Res` per call (None where refused).
fn run_frozen(calls: &[Call], accepted: &[bool]) -> Vec<Option<Res>> {
    let mut subs: Vec<(usize, f64)> = vec![];
    let mut blk: Option<fm::Block> = None;
    let (mut rho, mut vecv, mut out): (Vec<fm::C>, Vec<fm::C>, Vec<fm::C>) = (vec![], vec![], vec![]);
    let mut phi: Vec<fm::C> = vec![];
    let mut res = Vec::new();
    for (c, &ok) in calls.iter().zip(accepted) {
        if !ok {
            res.push(None);
            continue;
        }
        let r = match c {
            Call::Subs(list, n) => {
                subs = list[..*n as usize].iter().map(|(a, s)| (*a as usize, *s)).collect();
                Res::I(1)
            }
            Call::Block(l, k, p, ax) => {
                let b = fm::Block::new(*l as usize, *k, subs.clone(), *p as usize, *ax);
                let n = b.dim();
                rho = vec![fm::C::ZERO; n * n];
                vecv = vec![fm::C::ZERO; n];
                out = vec![fm::C::ZERO; n * n];
                blk = Some(b);
                Res::I(1)
            }
            Call::Vec(v) => {
                if v.len() == vecv.len() {
                    vecv = v.iter().map(|c| fc(*c)).collect();
                }
                Res::I(1)
            }
            Call::Pure => {
                rho = blk.as_ref().unwrap().pure_vec(&vecv);
                Res::I(1)
            }
            Call::RhoSet(r) => {
                rho = r.iter().map(|c| fc(*c)).collect();
                Res::I(1)
            }
            Call::Walk => {
                blk.as_ref().unwrap().walk(&mut rho);
                Res::I(1)
            }
            Call::Read(c2, s, h) => {
                let b = blk.as_ref().unwrap();
                if *c2 == 0 {
                    phi = b.phi(*s as f64 / 2.0);
                }
                b.read(&mut rho, ch(*c2), *s as f64 / 2.0, *h);
                Res::I(1)
            }
            Call::Fid => Res::F(blk.as_ref().unwrap().fidelity_vec(&rho, &vecv).to_bits()),
            Call::Deriv(c2, s) => {
                let b = blk.as_ref().unwrap();
                out = b.read_deriv(&rho, ch(*c2), *s as f64 / 2.0);
                Res::I(1)
            }
            Call::FidOut => Res::F(blk.as_ref().unwrap().fidelity_vec(&out, &vecv).to_bits()),
            Call::Branch(i, s, h) => {
                let b = blk.as_ref().unwrap();
                phi = b.phi(*s as f64 / 2.0);
                vecv = b.kraus_period_vec(&vecv, *i as usize, *s as f64 / 2.0, *h);
                Res::I(1)
            }
            Call::PinRho => Res::D(fnv_c(&rho)),
            Call::PinOut => Res::D(fnv_c(&out)),
            Call::PinBq => Res::D(holon_kernel_ref::walkx::scripts::fnv(blk.as_ref().map(|b| b.bq.iter().flat_map(|m| [m[0][0], m[0][1], m[1][0], m[1][1]].into_iter().flat_map(|c| [c.re, c.im])).collect::<Vec<_>>()).unwrap_or_default())),
            Call::PinPhi => Res::Bits(phi.iter().flat_map(|c| [c.re.to_bits(), c.im.to_bits()]).collect()),
            Call::PinVec => Res::Bits(vecv.iter().flat_map(|c| [holon_kernel_ref::walkr::record::canon(c.re).to_bits(), holon_kernel_ref::walkr::record::canon(c.im).to_bits()]).collect()),
            Call::Exp(x) => Res::F(x.exp().to_bits()),
            Call::Sin(x) => Res::F(x.sin().to_bits()),
            Call::Cos(x) => Res::F(x.cos().to_bits()),
            Call::Kread(..) => unreachable!("gater_ref: Call::Kread is not a gater case"),
            Call::PinScr => unreachable!("gater_ref: Call::PinScr is not a gater case"),
            Call::PinRhoFull => unreachable!("gater_ref: Call::PinRhoFull is not a gater case"),
            Call::Axis(..) => unreachable!("gater_ref: Call::Axis is not a gater case"),
            Call::PinAx => unreachable!("gater_ref: Call::PinAx is not a gater case"),
        };
        res.push(Some(r));
    }
    res
}

fn main() {
    let args: Vec<String> = std::env::args().collect();
    let fdir = args.iter().position(|a| a == "--frozen-dir").map(|i| args[i + 1].clone()).unwrap_or_else(|| concat!(env!("CARGO_MANIFEST_DIR"), "/../../kernel/frozen/moving_read1").to_string());
    println!("XR2(a) referee plant: {}", holon_kernel_ref::walkx::trig::PLANT.unwrap_or("none"));
    let mut red = Vec::new();
    for (local, repo, want) in BOUND {
        let have = sh(&format!("sha256sum {}/{}", fdir, local));
        let git = sh(&format!("git show 0c74eddc:{} | sha256sum", repo));
        let ok = have == git && have.starts_with(want);
        println!("DIGEST {} {} {}", local, have, if ok { "equal to amendment 2 section 1 and to 0c74eddc" } else { "DIFFERS" });
        if !ok {
            red.push(format!("digest {}", local));
        }
    }
    let _ = ApiR::new(Mode::Platform);
    for (name, calls) in [("block", block_script()), ("read", read_script())] {
        let wr = run(Mode::Platform, &calls);
        // accepted: an i32 call returning 1, any pin, an f64 call not returning -1.0's bits
        let accepted: Vec<bool> = calls
            .iter()
            .zip(&wr)
            .map(|(c, (r, _))| match (c, r) {
                (_, Res::I(i)) => *i == 1,
                (Call::Fid | Call::FidOut, Res::F(b)) => *b != (-1.0f64).to_bits(),
                _ => true,
            })
            .collect();
        let fr = run_frozen(&calls, &accepted);
        let (mut n, mut bad, mut first) = (0usize, 0usize, None);
        for (i, ((r, _), f)) in wr.iter().zip(&fr).enumerate() {
            if let Some(f) = f {
                n += 1;
                if f != r {
                    bad += 1;
                    if first.is_none() {
                        first = Some(format!("call {} {:?}", i, &calls[i]).chars().take(120).collect::<String>());
                    }
                }
            }
        }
        println!("XR2(a) {}: {} calls compared, {} differ{}", name, n, bad, first.map(|x| format!(" (first: {})", x)).unwrap_or_default());
        if bad > 0 {
            red.push(name.to_string());
        }
    }
    println!("XR2(a) {}{}", if red.is_empty() { "GREEN" } else { "RED: " }, red.join("; "));
    std::process::exit(if red.is_empty() { 0 } else { 1 });
}
