//! OVERSHOOT-1 in Rust: the predictor and scorer of record's command line (the Python forms stay committed as the earlier, cross-checked form).
//!   overshoot1_rust predict            > prediction table (JSON), every point, every walk
//!   overshoot1_rust bands              > the bands recomputed from T5's banked curves, beside the frozen tables.json
//!   overshoot1_rust score FILE         > gates, counts, verdicts, branch (the layout of score.py), FILE = the instrument's JSON lines
//! Paths are relative to the repository root (run from there) unless `OVERSHOOT1_DIR` names conformance/baryo/overshoot1.
use holon_baryo::json::{parse, Json};
use holon_baryo::walk::*;
use holon_baryo::walk_score::*;

fn dir() -> String {
    std::env::var("OVERSHOOT1_DIR").unwrap_or_else(|_| "conformance/baryo/overshoot1".to_string())
}
fn load(rel: &str) -> Json {
    let p = format!("{}/{}", dir(), rel);
    parse(&std::fs::read_to_string(&p).unwrap_or_else(|e| panic!("{}: {}", p, e))).unwrap()
}

fn all_predictions() -> Vec<(&'static str, Prediction)> {
    let mut v: Vec<(&'static str, Prediction)> = Vec::new();
    for &(k, p) in PRIMARY.iter() {
        v.push(("primary", predict_point(k, p)));
    }
    for &(k, p) in SPREAD.iter() {
        v.push(("spread", predict_point(k, p)));
    }
    for &(k, p) in CHECK.iter() {
        v.push(("check", predict_point(k, p)));
    }
    v
}

fn rd(r: &Reading) -> String {
    format!(
        "{{\"peak_over_Tr0\":{:e},\"kappa_peak\":{:e},\"interior\":{},\"overshoot\":{:e},\"monotone\":{},\"Tr0\":{:e},\"Tinf\":{:e},\"edge_over_Tr0\":{:e}}}",
        r.peak_over_tr0, r.kappa_peak, r.interior, r.overshoot, r.monotone, r.tr0, r.tinf, r.edge_over_tr0
    )
}

fn main() {
    let args: Vec<String> = std::env::args().collect();
    match args.get(1).map(|s| s.as_str()) {
        Some("predict") => {
            let rows: Vec<String> = all_predictions()
                .iter()
                .map(|(set, p)| {
                    format!(
                        "{{\"set\":\"{}\",\"K\":{:?},\"p\":{:?},\"Wtot\":{:e},\"ticks\":{},\"clock\":{},\"half_shift\":{:e},\"shift_effect\":{:e},\"hubble\":{},\"uniform\":{},\"wrong\":{},\"gclock\":{},\"read_off\":{:e},\"washout_off\":[{:e},{:e},{:e}]}}",
                        set, p.k, p.p, p.wtot, p.ticks, rd(&p.clock), p.half_shift, p.shift_effect, rd(&p.hubble), rd(&p.uniform), rd(&p.wrong), rd(&p.gclock), p.read_off, p.washout_off[0], p.washout_off[1], p.washout_off[2]
                    )
                })
                .collect();
            println!("{{\"fresh\":[\n{}\n]}}", rows.join(",\n"));
        }
        Some("bands") => {
            let b = bands_from_banked(&load("frames_washout.json"), &load("retrodiction.json"));
            let t = bands_from_tables(&load("tables.json"));
            println!("recomputed from the banked curves: ratio {:.12} kappa x{:.12} shift {:.12} spread {:.12} points", b.ratio, b.kappa_factor, b.shift, b.spread_pts);
            println!("frozen tables.json               : ratio {:.12} kappa x{:.12} shift {:.12} spread {:.12} points", t.ratio, t.kappa_factor, t.shift, t.spread_pts);
        }
        Some("score") => {
            let text = std::fs::read_to_string(&args[2]).unwrap();
            let file = load_instrument(&text);
            let bands = bands_from_tables(&load("tables.json"));
            let banked = banked_gate(&load("frames_washout.json"), &load("retrodiction.json"), &parse(&std::fs::read_to_string(format!("{}/../t5/arms.json", dir())).unwrap()).unwrap());
            let sc = score(&file, &all_predictions(), bands, &banked);
            for l in &sc.lines {
                println!("{}", l);
            }
        }
        _ => eprintln!("usage: overshoot1_rust predict | bands | score FILE"),
    }
}
