//! `qvm_cli` — Unified QVM CLI entrypoint for OpenQASM 2.0 circuits (`QVM-BENCH-2` / external
//! suites such as ABSTRACTS, Clifft, Tsim, Stim).
//!
//! Usage:
//!   qvm_cli --qasm <file.qasm> --obs <amp:0101...|marg:0,1=00> \
//!           [--view auto|tableau|sum|mps|pauli|dense|xcheck] \
//!           [--eps 1e-2] [--chi 8] [--max-terms 256] [--trunc-tol 1e-4]

use holon::pauli_prop::pauli_prop_marginal;
use holon::qasm;
use holon::sector::{self, ObsValue, Observable};
use holon::views::{self, MpsStop, ProbeMode, Query, View};
use std::time::{Duration, Instant};

const TAU: f64 = 1e-12;

fn die(msg: &str) -> ! {
    eprintln!("qvm_cli: {msg}");
    std::process::exit(2);
}

fn parse_obs(spec: &str, n: usize) -> Observable {
    if let Some(bits_str) = spec.strip_prefix("amp:") {
        let bits: Vec<bool> = bits_str
            .chars()
            .map(|c| match c {
                '0' => false,
                '1' => true,
                _ => die("amp: expects 0/1 bitstring"),
            })
            .collect();
        if bits.len() != n {
            die(&format!("amp bitstring length {} != circuit n={n}", bits.len()));
        }
        Observable::Amplitude(bits)
    } else if let Some(rest) = spec.strip_prefix("marg:") {
        let (qs_str, bs_str) = rest
            .split_once('=')
            .unwrap_or_else(|| die("marg: expects q0,q1=01"));
        let qubits: Vec<usize> = qs_str
            .split(',')
            .map(|s| s.parse::<usize>().unwrap_or_else(|_| die("bad qubit index")))
            .collect();
        let bits: Vec<bool> = bs_str
            .chars()
            .map(|c| match c {
                '0' => false,
                '1' => true,
                _ => die("marg: expects 0/1 bitstring"),
            })
            .collect();
        if qubits.len() != bits.len() || qubits.is_empty() {
            die("marg: qubit list and bitstring must have equal nonzero length");
        }
        Observable::Marginal { qubits, bits }
    } else {
        die("unknown --obs format (use amp:000... or marg:0,1=00)");
    }
}

fn jval(v: Option<ObsValue>) -> String {
    v.map_or("null".into(), |x| x.as_json())
}

fn main() {
    let argv: Vec<String> = std::env::args().skip(1).collect();
    let mut qasm_path: Option<String> = None;
    let mut obs_spec: Option<String> = None;
    let mut view_mode = "auto".to_string();
    let mut eps = 1e-2f64;
    let mut chi = 8usize;
    let mut max_terms = 256usize;
    let mut trunc_tol = 1e-4f64;

    let mut i = 0;
    while i < argv.len() {
        let val = || argv.get(i + 1).cloned().unwrap_or_else(|| die("missing flag value"));
        match argv[i].as_str() {
            "--qasm" => qasm_path = Some(val()),
            "--obs" => obs_spec = Some(val()),
            "--view" => view_mode = val(),
            "--eps" => eps = val().parse().unwrap_or_else(|_| die("bad --eps")),
            "--chi" => chi = val().parse().unwrap_or_else(|_| die("bad --chi")),
            "--max-terms" => max_terms = val().parse().unwrap_or_else(|_| die("bad --max-terms")),
            "--trunc-tol" => trunc_tol = val().parse().unwrap_or_else(|_| die("bad --trunc-tol")),
            f => die(&format!("unknown flag {f}")),
        }
        i += 2;
    }

    let path = qasm_path.unwrap_or_else(|| die("--qasm <file.qasm> is required"));
    let src = std::fs::read_to_string(&path).unwrap_or_else(|e| die(&format!("read {path}: {e}")));
    let t_parse = Instant::now();
    let prog = qasm::parse(&src).unwrap_or_else(|r| die(&format!("qasm refusal: {r:?}")));
    let wall_parse = t_parse.elapsed().as_secs_f64();

    let obs = match obs_spec {
        Some(s) => parse_obs(&s, prog.n_qubits),
        None => Observable::Amplitude(vec![false; prog.n_qubits]),
    };
    let sec = sector::locate(&prog.gates, &obs);
    let q = Query {
        n: prog.n_qubits,
        gates: prog.gates.clone(),
        obs: obs.clone(),
        eps,
        label: None,
    };
    let cap = Duration::from_secs(30);

    match view_mode.as_str() {
        "tableau" | "sum" | "mps" | "dense" => {
            let v = match view_mode.as_str() {
                "tableau" => View::Tableau,
                "sum" => View::Sum,
                "mps" => View::Mps,
                _ => View::Dense,
            };
            let run = views::run_view(
                &q,
                v,
                eps,
                if v == View::Mps { Some(chi) } else { None },
                MpsStop::Never,
            );
            println!(
                "{{\"view\": \"{}\", \"n\": {}, \"gates\": {}, \"t_eff\": {}, \"wall_parse\": {:.6e}, \
                 \"wall_run\": {:.6e}, \"value\": {}, \"certificate\": {:.12e}, \"reached\": {}}}",
                v.name(),
                q.n,
                q.gates.len(),
                sec.t_eff,
                wall_parse,
                run.wall,
                jval(run.value),
                run.certificate,
                run.reached
            );
        }
        "pauli" => {
            let pr = pauli_prop_marginal(q.n, &q.gates, &q.obs, trunc_tol, max_terms, cap);
            let val = pr.value.map(ObsValue::Prob);
            let reached = pr.value.is_some() && pr.certificate <= eps;
            println!(
                "{{\"view\": \"pauli\", \"n\": {}, \"gates\": {}, \"t_eff\": {}, \"wall_parse\": {:.6e}, \
                 \"wall_run\": {:.6e}, \"value\": {}, \"certificate\": {:.12e}, \"max_terms_seen\": {}, \"reached\": {}}}",
                q.n,
                q.gates.len(),
                sec.t_eff,
                wall_parse,
                pr.wall,
                jval(val),
                pr.certificate,
                pr.max_terms_seen,
                reached
            );
        }
        "auto" => {
            // Fast path: for n > 24 marginals with high t_eff, route directly to certified PauliProp.
            if q.n > 24 && matches!(q.obs, Observable::Marginal { .. }) && sec.t_eff > 16 {
                let pr = pauli_prop_marginal(q.n, &q.gates, &q.obs, trunc_tol, max_terms, cap);
                let val = pr.value.map(ObsValue::Prob);
                let reached = pr.value.is_some() && pr.certificate <= eps;
                println!(
                    "{{\"view\": \"auto\", \"selected\": \"pauli\", \"n\": {}, \"gates\": {}, \"t_eff\": {}, \
                     \"wall_parse\": {:.6e}, \"wall_search\": 0.0, \"wall_run\": {:.6e}, \
                     \"value\": {}, \"certificate\": {:.12e}, \"reached\": {}}}",
                    q.n,
                    q.gates.len(),
                    sec.t_eff,
                    wall_parse,
                    pr.wall,
                    jval(val),
                    pr.certificate,
                    reached
                );
                return;
            }
            let k = views::calibrate();
            let sel = views::select(&q, &k, ProbeMode::Cadence);
            let run = views::run_view(
                &q,
                sel.selected,
                eps,
                if sel.selected == View::Mps { sel.probe.chi } else { None },
                MpsStop::Never,
            );
            println!(
                "{{\"view\": \"auto\", \"selected\": \"{}\", \"n\": {}, \"gates\": {}, \"t_eff\": {}, \
                 \"wall_parse\": {:.6e}, \"wall_search\": {:.6e}, \"wall_run\": {:.6e}, \
                 \"value\": {}, \"certificate\": {:.12e}, \"reached\": {}}}",
                sel.selected.name(),
                q.n,
                q.gates.len(),
                sec.t_eff,
                wall_parse,
                sel.wall_search,
                run.wall,
                jval(run.value),
                run.certificate,
                run.reached
            );
        }
        "xcheck" => {
            let sr = views::sum_run(&q, &sec, eps, Some(Instant::now() + cap));
            let mr = views::mps_run(&q, chi, q.gates.len(), MpsStop::Never, Some(Instant::now() + cap));
            let pr = if matches!(q.obs, Observable::Marginal { .. }) && q.n <= 64 {
                Some(pauli_prop_marginal(q.n, &q.gates, &q.obs, trunc_tol, max_terms, cap))
            } else {
                None
            };
            let p_val = |v: Option<ObsValue>| match v {
                Some(ObsValue::Prob(p)) => Some(p),
                _ => None,
            };
            let a_s = sr.as_ref().and_then(|r| p_val(Some(r.value)));
            let eps_s = sr.as_ref().map(|r| r.certificate);
            let a_m = p_val(mr.value);
            let eps_m = if mr.value.is_some() { Some(mr.certificate) } else { None };
            let a_p = pr.as_ref().and_then(|r| r.value);
            let eps_p = pr.as_ref().map(|r| r.certificate);

            let mut ok = true;
            if let (Some(s), Some(es), Some(m), Some(em)) = (a_s, eps_s, a_m, eps_m) {
                if (s - m).abs() > es + em + TAU {
                    ok = false;
                }
            }
            if let (Some(p), Some(ep), Some(s), Some(es)) = (a_p, eps_p, a_s, eps_s) {
                if (p - s).abs() > ep + es + TAU {
                    ok = false;
                }
            }
            if let (Some(p), Some(ep), Some(m), Some(em)) = (a_p, eps_p, a_m, eps_m) {
                if (p - m).abs() > ep + em + TAU {
                    ok = false;
                }
            }
            println!(
                "{{\"view\": \"xcheck\", \"n\": {}, \"gates\": {}, \"t_eff\": {}, \"verdict\": \"{}\", \
                 \"a_s\": {}, \"eps_s\": {}, \"a_m\": {}, \"eps_m\": {}, \"a_p\": {}, \"eps_p\": {}}}",
                q.n,
                q.gates.len(),
                sec.t_eff,
                if ok { "PASS" } else { "VIOLATION" },
                a_s.map_or("null".into(), |x| format!("{x:.12e}")),
                eps_s.map_or("null".into(), |x| format!("{x:.12e}")),
                a_m.map_or("null".into(), |x| format!("{x:.12e}")),
                eps_m.map_or("null".into(), |x| format!("{x:.12e}")),
                a_p.map_or("null".into(), |x| format!("{x:.12e}")),
                eps_p.map_or("null".into(), |x| format!("{x:.12e}")),
            );
        }
        other => die(&format!("unknown --view {other}")),
    }
}
