//! ONE-READ-1's TS host, the referee's side (`conformance/omega/one_read1/RUN_PLAN.md`, section 6; the host is
//! `engine/kernel/oneread_ts.mjs`). Three subcommands, none of which reads a stake row:
//!
//! - `table --k <K | washout> --edges geo|tau --n <n> [--variant plain|flat|reversed] --out <file> [--staked]`: one frame table
//!   with a `K` argument, through the frozen instrument (`Ticks::new(&source(K), &edges)`, then `frame_derive`'s flat or reversed
//!   form: `tsframes::build`) and `Table::to_bytes` (SPEC_TS section 6's file: `m` u64, `decays`, `OM`, `SV`, `H`). `washout` is
//!   FRAME-SIXTEEN-1's and FRAME-WORDS-1's `washout_k(2.24, 228.75, 0.9996, 2.0, 174.0)`, the frozen call. A staked `K` (10, 30,
//!   100, the washout) is refused without `--staked` (exit 3). Prints `{"m", "decays", "fnv"}`.
//! - `consts`: the frozen constants the host reads (`SOURCE_SHARE`, `N_EQ_PER_FLAVOUR`, `FRAME_LADDER`, the washout `K`), as bits.
//! - `run --log <file> [--platform]`: a call log on TS's referee (`two_sector.rs`, `Ts`, kernel mode unless `--platform`), in
//!   order; prints one line per call, `<call> = <return>`, f64 as `0x` bits. `table <file>` loads a table file into `OM`, `SV`,
//!   `H` (the host's write); `out0` and `out1` print the record's 16 slots. With `--check`, the log's own returns are compared bit
//!   for bit and the count of differences is printed (exit 1 if any). `bound` (no kernel return; the referee's alone) prints, for
//!   the last walk call if it ran kind 0, ONE-READ-1 amendment 2 section 2's bound `6 Y (E N_r + 12 u N_t)`, `E = 64 u`, per walk
//!   (two for `ts_net`), with `Y` the largest absolute component over the walk's kind-0 reads (`Ts::reads`, before and after each)
//!   and its final state, `N_r` the reads, `N_t` the frames `m` (ONE-READ-1 amendment 5, item 5): `b1 b2 Y N_r N_t`.
#![allow(dead_code)]
#[path = "tsframes.rs"]
mod tsframes;

use holon_kernel_ref::two_sector::{slot, Mode, ReadRecord, Ts};
use holon_kernel_ref::two_sector_scripts::{fnv, Edges, Table, TableSpec, Variant};
use ts_baryo::two_sector::{N_EQ_PER_FLAVOUR, SOURCE_SHARE};
use ts_baryo::walk::FRAME_LADDER;
use ts_closure::frame::washout_k;

fn arg(a: &[String], n: &str) -> Option<String> {
    a.iter().position(|x| x == n).map(|k| a[k + 1].clone())
}
fn hx(x: f64) -> String {
    format!("0x{:016x}", x.to_bits())
}
fn fx(s: &str) -> f64 {
    f64::from_bits(u64::from_str_radix(s.trim_start_matches("0x"), 16).expect("hex f64"))
}
fn washout() -> f64 {
    washout_k(2.24, 228.75, 0.9996, 2.0, 174.0).unwrap()
}

fn table(a: &[String]) {
    let ks = arg(a, "--k").expect("--k");
    let k = if ks == "washout" { washout() } else { ks.parse().expect("K") };
    let staked = [10.0, 30.0, 100.0, washout()].contains(&k);
    if staked && !a.iter().any(|x| x == "--staked") {
        eprintln!("oneread_ts_ref table: K = {} is a staked K (ONE-READ-1 section 7, or FRAME-SIXTEEN-1's washout); refused without --staked", k);
        std::process::exit(3);
    }
    let n: f64 = arg(a, "--n").expect("--n").parse().expect("n");
    let edges = match arg(a, "--edges").expect("--edges").as_str() {
        "geo" => Edges::Geo(n),
        "tau" => Edges::Tau(n),
        e => panic!("edges geo or tau, not {}", e),
    };
    let variant = match arg(a, "--variant").as_deref() {
        None | Some("plain") => Variant::Plain,
        Some("flat") => Variant::Flat,
        Some("reversed") => Variant::Reversed,
        Some(v) => panic!("variant {}", v),
    };
    let out = arg(a, "--out").expect("--out");
    let tb: Table = tsframes::build(&TableSpec { name: out.clone(), k, edges, variant });
    let bytes = tb.to_bytes();
    std::fs::write(&out, &bytes).expect("write the table");
    let d = fnv(bytes.chunks(8).map(|c| u64::from_le_bytes(c.try_into().unwrap())));
    println!("{{\"m\":{},\"k\":\"{}\",\"decays\":\"{}\",\"fnv\":\"{:016x}\"}}", tb.h.len(), hx(k), hx(tb.decays), d);
}

fn consts() {
    let fl: Vec<String> = FRAME_LADDER.iter().map(|x| format!("\"{}\"", hx(*x))).collect();
    println!(
        "{{\"source_share\":\"{}\",\"eq\":\"{}\",\"washout_k\":\"{}\",\"frame_ladder\":[{}]}}",
        hx(SOURCE_SHARE),
        hx(N_EQ_PER_FLAVOUR),
        hx(washout()),
        fl.join(",")
    );
}

fn load(ts: &mut Ts, path: &str) -> (usize, f64) {
    let b = std::fs::read(path).expect("read a table file");
    let w = |i: usize| f64::from_le_bytes(b[8 * i..8 * i + 8].try_into().unwrap());
    let m = u64::from_le_bytes(b[0..8].try_into().unwrap()) as usize;
    let om: Vec<f64> = (0..m).map(|k| w(2 + k)).collect();
    let sv: Vec<f64> = (0..m).map(|k| w(2 + m + k)).collect();
    let h: Vec<f64> = (0..m).map(|k| w(2 + 2 * m + k)).collect();
    ts.write_tables(&om, &sv, &h);
    (m, w(1))
}

fn run(a: &[String]) -> bool {
    let mode = if a.iter().any(|x| x == "--platform") { Mode::Platform } else { Mode::Kernel };
    let check = a.iter().any(|x| x == "--check");
    let text = std::fs::read_to_string(arg(a, "--log").expect("--log")).expect("read the log");
    let mut ts = Ts::new(mode);
    let (mut n, mut bad) = (0usize, 0usize);
    let mut first = Vec::new();
    // the last walk call's kind-0 bound inputs, per walk: (Y, N_r)
    let mut last: Vec<(f64, usize)> = Vec::new();
    let summarise = |recs: &[ReadRecord], fin: &[f64; 16]| -> (f64, usize) {
        let mut y = N_EQ_PER_FLAVOUR;
        for (b, _, a) in recs {
            for v in b.iter().chain(a.iter()) {
                y = y.max(v.abs());
            }
        }
        for k in [slot::N00RE, slot::N01RE, slot::N11RE] {
            y = y.max(fin[k].abs());
        }
        (y, recs.len())
    };
    for line in text.lines() {
        if line.is_empty() || line.starts_with('#') {
            continue;
        }
        let (lhs, want) = match line.split_once(" = ") {
            Some((l, w)) => (l, Some(w)),
            None => (line, None),
        };
        let v: Vec<&str> = lhs.split(' ').collect();
        let i = |k: usize| -> i32 { v[k].parse().expect("i32") };
        let f = |k: usize| -> f64 { fx(v[k]) };
        let walk = matches!(v[0], "ts_sector" | "ts_net" | "ts_sixteen" | "ts_word");
        if walk {
            ts.reads = Some(Vec::new());
        }
        let got: String = match v[0] {
            "table" => {
                let (m, d) = load(&mut ts, v[1]);
                format!("{} {}", m, hx(d))
            }
            "ts_init" => {
                ts.ts_init();
                "-".into()
            }
            "ts_frames" => ts.ts_frames(i(1), f(2)).to_string(),
            "ts_params" => ts.ts_params(f(1), f(2), f(3), i(4), i(5), i(6)).to_string(),
            "ts_sector" => hx(ts.ts_sector(i(1))),
            "ts_net" => hx(ts.ts_net(i(1), i(2))),
            "ts_sixteen" => hx(ts.ts_sixteen(i(1), i(2))),
            "ts_word" => hx(ts.ts_word(i(1))),
            "ts_refusals" => ts.ts_refusals().to_string(),
            "bound" => {
                if last.is_empty() {
                    "none".into()
                } else {
                    let u = f64::EPSILON / 2.0;
                    let nt = ts.m as f64;
                    let b: Vec<f64> = last.iter().map(|(y, nr)| 6.0 * y * (64.0 * u * *nr as f64 + 12.0 * u * nt)).collect();
                    let ymax = last.iter().fold(0.0f64, |a, x| a.max(x.0));
                    let nr = last.iter().map(|x| x.1).max().unwrap();
                    format!("{} {} {} {} {}", hx(b[0]), hx(*b.get(1).unwrap_or(&0.0)), hx(ymax), nr, ts.m)
                }
            }
            "out0" => ts.out0.iter().map(|x| hx(*x)).collect::<Vec<_>>().join(" "),
            "out1" => ts.out1.iter().map(|x| hx(*x)).collect::<Vec<_>>().join(" "),
            c => panic!("unknown call {}", c),
        };
        if walk {
            let recs = ts.reads.take().unwrap_or_default();
            last.clear();
            if ts.kind == 0 && !recs.is_empty() {
                if v[0] == "ts_net" {
                    let h = recs.len() / 2;
                    last.push(summarise(&recs[..h], &ts.out0));
                    last.push(summarise(&recs[h..], &ts.out1));
                } else {
                    last.push(summarise(&recs, &ts.out0));
                }
            }
        }
        n += 1;
        if check {
            if let Some(w) = want {
                if w != got {
                    bad += 1;
                    if first.len() < 5 {
                        first.push(format!("call {}: {} -> kernel {}, referee {}", n, lhs, w, got));
                    }
                }
            }
        }
        println!("{} = {}", &lhs[..lhs.find(' ').unwrap_or(lhs.len())], got);
    }
    if check {
        println!("replay: {} calls on Ts ({:?} mode); {} returns differ in any bit", n, mode, bad);
        for l in &first {
            println!("  {}", l);
        }
    }
    bad == 0
}

fn main() {
    let a: Vec<String> = std::env::args().collect();
    match a.get(1).map(|s| s.as_str()) {
        Some("table") => table(&a),
        Some("consts") => consts(),
        Some("run") => {
            if !run(&a) {
                std::process::exit(1);
            }
        }
        _ => {
            eprintln!("usage: oneread_ts_ref table ... | consts | run --log <file> [--platform] [--check]");
            std::process::exit(2);
        }
    }
}
