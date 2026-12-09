//! RIPPLES-3 amendment 1 item 6: the referee's replay of lane D-W's call log (`engine/kernel/gate_s1x/ripples3_run.mjs`). Every
//! call is recomputed by `holon_unify::ripples_dw` in kernel mode and compared in bits; one difference voids the run.
//! usage: ripples3_ref <log>      prints `RIPPLES3 REPLAY: EQUAL (<calls> calls)` or `RIPPLES3 REPLAY: VOID ...`
use holon_unify::ripples_dw::{self as dw, Amp};
use std::process::exit;

fn f_of(s: &str) -> f64 {
    f64::from_bits(u64::from_str_radix(s, 16).expect("hex"))
}
fn hx(x: f64) -> String {
    format!("{:016x}", x.to_bits())
}

fn main() {
    let path = std::env::args().nth(1).expect("usage: ripples3_ref <log>");
    let text = std::fs::read_to_string(&path).expect("log");
    let (mut t, mut r0, mut pad, mut mults, mut big_f) = (0u32, 0usize, 0i64, vec![1i64; 8], 0usize);
    let mut built: Vec<Amp> = Vec::new();
    let (mut calls, mut diffs) = (0u64, 0u64);
    let mut first_diff = String::new();
    for line in text.lines() {
        if line.starts_with('#') || line.trim().is_empty() {
            continue;
        }
        let (job, res) = line.split_once(" = ").expect("a log line is the job, ' = ', the outputs");
        let w: Vec<&str> = job.split_whitespace().collect();
        let r: Vec<&str> = res.split_whitespace().collect();
        let want: Vec<String> = match w[0] {
            "run" => {
                let v: Vec<i64> = w[2..].iter().map(|x| x.parse().unwrap()).collect();
                t = v[0] as u32;
                r0 = v[1] as usize;
                pad = v[2];
                big_f = v[3] as usize;
                mults = v[4..12].to_vec();
                built = dw::build(&dw::table_of(t), &mults, r0, pad, big_f);
                vec!["1".into(), "0".into()]
            }
            "mom" | "next" => {
                let o = if w[0] == "mom" { 1 } else { 0 };
                let (lo, n) = (w[1 + o].parse::<usize>().unwrap(), w[2 + o].parse::<usize>().unwrap());
                let (ydiv, l, reach) = (f_of(w[3 + o]), f_of(w[4 + o]), w[5 + o].parse::<i64>().unwrap());
                let mask: u32 = w[6 + o].parse().unwrap();
                let m = if w[0] == "mom" {
                    let f: usize = w[1].parse().unwrap();
                    assert!(f + 1 >= big_f && f <= big_f, "mom outside F - 1, F");
                    dw::moments(&built[f - 1], lo, n, ydiv, l, reach)
                } else {
                    dw::moments_next(&dw::table_of(t), &built[big_f - 1], big_f + 1, mults[big_f], r0, pad, lo, n, ydiv, l, reach)
                };
                let mut v = vec!["1".to_string()];
                v.extend((0..6).map(|k| if (mask >> k) & 1 == 1 { hx(m[k]) } else { "-".into() }));
                v
            }
            "digest" => {
                let f: usize = w[1].parse().unwrap();
                vec![format!("{:016x}", dw::digest(&built[f - 1]))]
            }
            x => panic!("unknown job {x}"),
        };
        calls += 1;
        let got: Vec<String> = r.iter().map(|s| s.to_string()).collect();
        if got != want {
            diffs += 1;
            if first_diff.is_empty() {
                first_diff = format!("{job}: kernel {} referee {}", got.join(" "), want.join(" "));
            }
        }
    }
    if diffs == 0 {
        println!("RIPPLES3 REPLAY: EQUAL ({calls} calls)");
    } else {
        println!("RIPPLES3 REPLAY: VOID, {diffs} of {calls} calls differ; first: {first_diff}");
        exit(1);
    }
}
