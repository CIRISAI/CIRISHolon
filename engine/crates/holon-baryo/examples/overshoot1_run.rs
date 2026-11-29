//! OVERSHOOT-1 reference run (conformance/baryo/OVERSHOOT1_PREREG_DRAFT.md): the frozen BARYO-REPRO-0 instrument,
//! its staked Gauss grids (base 1,000; 2,000; 4,000), at the fresh points of the draft. One JSON line per point:
//! Tr N(z = 60) at kappa = 0 and on the 121-point grid 10^(-2 + 6 i/120), each as [value, own estimate].
//! The no-washout plant at two points, and two of T5's banked curves (set "gate"). Written BEFORE any run; changes no tolerance or stake.
//! Usage: cargo run --release -p holon-baryo --example overshoot1_run > conformance/baryo/overshoot1/run/instrument_fresh.jsonl
use holon_baryo::*;

const PRIMARY: [(f64, f64); 9] = [(3.3, 0.19), (4.6, 0.08), (6.4, 0.34), (8.2, 0.27), (11.5, 0.44), (14.0, 0.36), (17.0, 0.11), (24.0, 0.34), (38.0, 0.19)];
const SPREAD: [(f64, f64); 4] = [(22.0, 0.08), (22.0, 0.19), (22.0, 0.34), (22.0, 0.47)];
const CHECK: [(f64, f64); 2] = [(190.0, 0.26), (2300.0, 0.18)];
/// Gate (d): two of T5's banked curves, run by the same code path and scored against the banked peaks.
const GATE: [(f64, f64); 2] = [(10.0, 0.5), (30.0, 0.3)];
const NOWASHOUT: [(f64, f64); 2] = [(6.4, 0.34), (38.0, 0.19)];

fn line(kind: &str, set: &str, k: f64, p: f64, plant: Plant, grids: &Grids) -> String {
    let mut m: Model = density(k, p, 0.0);
    m.plant = plant;
    let t0: Converged = trace_final(&m, grids);
    let mut ks: Vec<String> = Vec::new();
    let mut trs: Vec<String> = Vec::new();
    for i in 0..121 {
        let kappa: f64 = 10f64.powf(-2.0 + 6.0 * (i as f64) / 120.0);
        let mut mk: Model = m;
        mk.kappa = kappa;
        let t: Converged = trace_final(&mk, grids);
        ks.push(format!("{:e}", kappa));
        trs.push(format!("[{:e},{:e}]", t.value, t.estimate));
    }
    format!(
        "{{\"type\":\"{}\",\"set\":\"{}\",\"K\":{:?},\"p\":{:?},\"tr0\":[{:e},{:e}],\"kappa\":[{}],\"tr\":[{}]}}",
        kind, set, k, p, t0.value, t0.estimate, ks.join(","), trs.join(",")
    )
}

fn main() {
    let grids: Grids = make_grids_gauss(1000);
    for (set, pts) in [("gate", &GATE[..]), ("primary", &PRIMARY[..]), ("spread", &SPREAD[..]), ("check", &CHECK[..])].iter() {
        for &(k, p) in pts.iter() {
            println!("{}", line("curve", set, k, p, Plant::None, &grids));
        }
    }
    for &(k, p) in NOWASHOUT.iter() {
        println!("{}", line("nowashout", "plant", k, p, Plant::NoWashout, &grids));
    }
}
