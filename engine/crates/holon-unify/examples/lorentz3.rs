//! LORENTZ3 integral pieces, one piece per run (LORENTZ3_STAKE.md sections 2, 3, 5, 9; LORENTZ3_AMEND1.md). Std only, deterministic.
//!
//! Usage: `lorentz3 <piece> <list> <mu> <tol_exp> [j] [plant]` and `lorentz3 FIT [mu:value | mu:a:b ...]` (or stdin, one `mu value` or
//! `mu a b` per line; `a b` gives `a - b`, e.g. `A B_j`).
//!   piece: A | B (needs j) | D (node shift) | SIG (the four components of Sigma(Z,0)) | BALLS (G6, each of the 36 nodes) | ALIAS | FIT
//!   list:  frame | beat | rev | control | broken
//!   tol_exp: `5` is 1e-5 (file tag `t5`); a value below 1, `3e-6`, is taken as the tolerance itself (file tag `t3e-6`)
//!   plant: none (default) | nocontact (P1) | swapclosing (P4 pointwise) | dropdn (P5) | mirror | outside (G3 closing)
//!   fast: a trailing `fast` argument or env LORENTZ3_FAST=1 selects the fast pointwise path and the threaded cubature (A, B, D, SIG; env LORENTZ3_THREADS, default 16); the line then ends `path=fast threads=<n>`.
//!   rho = 1 (the split walk's photon, as `lorentz1_runs/*_rho1_*`, the pieces behind kappa = -3.063); override with env LORENTZ3_RHO.
//! Output: line 1 in the `lorentz1_runs` format (`A j=0 mu=0.05 rho=1 tol=1e-5 value=.. imag=..`) with `list= plant= boxes= capped=`
//! appended, then `seconds <s>`. Store by redirection; names `<piece>[j]_<list>_mu<mu>_t<tol>[_<plant>].txt`.
//!
//! Commands, in the order the stake needs them (R is the one runner; mkdir the output directory first):
//!
//!   cd /home/emoore/CIRISHolon
//!   mkdir -p conformance/unify/lorentz3_runs
//!   R() { CARGO_BUILD_JOBS=4 CARGO_INCREMENTAL=0 nice -n 10 cargo run --release -q -p holon-unify --example lorentz3 -- "$@"; }
//!   O=conformance/unify/lorentz3_runs
//!   piece() { f=$1; shift; [ -s $f ] || R "$@" > $f; }      # skips a piece whose file exists; one job at a time
//!
//!   # G1: the single frame through the new path, arm F. 32 pieces: A and B_0..2 at four mu and two tolerances.
//!   #     Compare A, B_j at tol 5 with conformance/unify/lorentz1_runs/{A,B0,B1,B2}_mu<mu>_rho1_t5.txt to 1e-7.
//!   for t in 5 3e-6; do for m in 0.025 0.05 0.1 0.2; do
//!     piece $O/A_frame_mu${m}_t$t.txt A frame $m $t
//!     for j in 0 1 2; do piece $O/B${j}_frame_mu${m}_t$t.txt B frame $m $t $j; done
//!   done; done
//!   #     then the FIT on the delta_f,j = A - B_j series (four mu, tol 5), intercepts 0.0708 0.0896 0.0723, mean 0.0775832:
//!   R FIT 0.025:A:B 0.05:A:B 0.1:A:B 0.2:A:B      # with the A and B_j values read from the files, one run per j
//!
//!   # the beat, forward (arm F): 32 pieces, then the node shift D at the four mu, both tolerances (8)
//!   for t in 5 3e-6; do for m in 0.025 0.05 0.1 0.2; do
//!     piece $O/A_beat_mu${m}_t$t.txt A beat $m $t
//!     for j in 0 1 2; do piece $O/B${j}_beat_mu${m}_t$t.txt B beat $m $t $j; done
//!     piece $O/D_beat_mu${m}_t$t.txt D beat $m $t
//!   done; done
//!
//!   # the reversed beat: the same 40 pieces with `rev`
//!   for t in 5 3e-6; do for m in 0.025 0.05 0.1 0.2; do
//!     piece $O/A_rev_mu${m}_t$t.txt A rev $m $t
//!     for j in 0 1 2; do piece $O/B${j}_rev_mu${m}_t$t.txt B rev $m $t $j; done
//!     piece $O/D_rev_mu${m}_t$t.txt D rev $m $t
//!   done; done
//!
//!   # G3 integrated closing (mu 0.2, tol 5): outside against the inside pieces above, frame, beat, rev
//!   for L in frame beat rev; do piece $O/A_${L}_mu0.2_t5_outside.txt A $L 0.2 5 outside; done
//!
//!   # G6: the 36 nodes' balls (A- and B_0-type) and the aliased surface, beat and rev, at mu 0.05 and 0.2
//!   for L in beat rev; do for m in 0.05 0.2; do
//!     piece $O/BALLS_${L}_mu${m}.txt BALLS $L $m 5 0
//!     piece $O/ALIAS_${L}_mu${m}.txt ALIAS $L $m 5
//!   done; done
//!
//!   # plants
//!   #   P1 (contact dropped): the trace of Sigma(Z,0) with and without it, mu 0.2, frame and beat
//!   for L in frame beat; do piece $O/SIG_${L}_mu0.2_t5.txt SIG $L 0.2 5
//!     piece $O/SIG_${L}_mu0.2_t5_nocontact.txt SIG $L 0.2 5 nocontact; done
//!   #   P2 (control list through the same code): A, B_0..2 at the four mu, tol 5 (16); G5 spread and the screw residual
//!   for m in 0.025 0.05 0.1 0.2; do piece $O/A_control_mu${m}_t5.txt A control $m 5
//!     for j in 0 1 2; do piece $O/B${j}_control_mu${m}_t5.txt B control $m 5 $j; done; done
//!   #   P3 is pointwise (ward_residual_axis_l), no piece
//!   #   P4 (closing swapped): A on the beat and the frame, mu 0.2; against the inside piece it must differ
//!   for L in frame beat; do piece $O/A_${L}_mu0.2_t5_swapclosing.txt A $L 0.2 5 swapclosing; done
//!   #   P5 (Dn >= 1 terms dropped): A on the frame and on the beat, mu 0.2; the frame value must leave LORENTZ1's
//!   for L in frame beat; do piece $O/A_${L}_mu0.2_t5_dropdn.txt A $L 0.2 5 dropdn; done
//!   #   P6 (reversal broken, broken_reversal_list): A and B_0..2 at mu 0.2, tol 5 (4); against the rev pieces
//!   piece $O/A_broken_mu0.2_t5.txt A broken 0.2 5
//!   for j in 0 1 2; do piece $O/B${j}_broken_mu0.2_t5.txt B broken 0.2 5 $j; done
//!
//! Piece count: G1 32, beat 40, rev 40, G3 3, G6 8, plants 4 + 16 + 2 + 2 + 4 = 28; total 151 jobs. The branch pieces n = 1, 2 (complex
//! frame fugacity) are not in this driver: the pointwise layer takes the real principal branch only.

use holon_unify::lorentz::{Closing, Opts};
use holon_unify::lorentz3::*;
use std::time::Instant;

fn pick_list(name: &str) -> Vec<Sub> {
    match name {
        "frame" => frame_list(),
        "beat" => beat_list(),
        "rev" => beat_rev_list(),
        "control" => control_list(),
        "triple" => triple_list(),
        "broken" => broken_reversal_list(),
        _ => {
            eprintln!("list must be frame|beat|rev|control|broken");
            std::process::exit(2)
        }
    }
}

fn parse_tol(s: &str) -> (f64, String, String) {
    let x: f64 = s.parse().unwrap_or_else(|_| {
        eprintln!("bad tol_exp {s}");
        std::process::exit(2)
    });
    if x >= 1.0 {
        (10f64.powf(-x), format!("t{s}"), format!("1e-{s}"))
    } else {
        (x, format!("t{s}"), s.to_string())
    }
}

fn run_fit(args: &[String]) {
    let mut lines: Vec<String> = args.to_vec();
    if lines.is_empty() {
        let mut t = String::new();
        std::io::Read::read_to_string(&mut std::io::stdin(), &mut t).unwrap();
        lines = t.lines().map(|s| s.to_string()).collect();
    }
    let mut pts: Vec<(f64, f64)> = Vec::new();
    for l in lines {
        let v: Vec<f64> = l.split(|c: char| c == ':' || c == ',' || c.is_whitespace()).filter(|s| !s.is_empty()).filter_map(|s| s.parse().ok()).collect();
        match v.len() {
            2 => pts.push((v[0], v[1])),
            3 => pts.push((v[0], v[1] - v[2])),
            0 => {}
            _ => {
                eprintln!("line needs `mu value` or `mu a b`: {l}");
                std::process::exit(2)
            }
        }
    }
    pts.sort_by(|a, b| a.0.partial_cmp(&b.0).unwrap());
    let mus: Vec<f64> = pts.iter().map(|p| p.0).collect();
    let ys: Vec<f64> = pts.iter().map(|p| p.1).collect();
    let (c4, c3, lc, inv, icpt) = stake_fits(&mus, &ys);
    println!("FIT n={} mu={:?}", mus.len(), mus);
    println!("y = {:?}", ys);
    println!("four-term {{1, mu, mu ln mu, mu^2}} (all points): intercept {:.7}  coeffs {:?}", c4[0], c4);
    println!("three-term {{1, mu, mu ln mu}} (three smallest):  intercept {:.7}  coeffs {:?}", c3[0], c3);
    println!("intercept difference |4 - 3| = {:.3e}  (accepted when <= 1e-3: {})", (c4[0] - c3[0]).abs(), (c4[0] - c3[0]).abs() <= 1e-3);
    println!("ln(1/mu) coefficient, fit {{1, ln mu, mu, mu ln mu}}: {:.6}   (1/(8 pi^2) = {:.6})", lc, 1.0 / (8.0 * std::f64::consts::PI.powi(2)));
    println!(
        "1/mu diagnostic ({}): coefficient {:.6e}  intercept of that fit {:.7}",
        if mus.len() >= 5 { "five-term {1, mu, mu ln mu, mu^2, 1/mu}" } else { "four-term {1, mu, mu ln mu, 1/mu}, exact on four points" },
        inv,
        icpt
    );
    println!("4 pi^2 x four-term intercept = {:.4}", 4.0 * std::f64::consts::PI.powi(2) * c4[0]);
}

fn main() {
    let args: Vec<String> = std::env::args().skip(1).collect();
    if args.is_empty() {
        eprintln!("usage: lorentz3 <A|B|D|SIG|BALLS|ALIAS> <frame|beat|rev|control|broken> <mu> <tol_exp> [j] [plant] | FIT [mu:value ...]");
        std::process::exit(2);
    }
    if args[0] == "FIT" {
        run_fit(&args[1..]);
        return;
    }
    if args.len() < 4 {
        eprintln!("need <piece> <list> <mu> <tol_exp>");
        std::process::exit(2);
    }
    let piece = args[0].as_str();
    let lname = args[1].as_str();
    let list = pick_list(lname);
    let mu: f64 = args[2].parse().expect("mu");
    let (tol, _tag, tolstr) = parse_tol(&args[3]);
    let mut j: Option<usize> = None;
    let mut plant = Plant::None;
    let mut fast = std::env::var("LORENTZ3_FAST").map(|v| v == "1").unwrap_or(false);
    for a in &args[4..] {
        if a == "fast" {
            fast = true;
        } else if let Ok(v) = a.parse::<usize>() {
            j = Some(v);
        } else if let Some(p) = Plant::parse(a) {
            plant = p;
        } else {
            eprintln!("unknown argument {a}");
            std::process::exit(2);
        }
    }
    let rho: f64 = std::env::var("LORENTZ3_RHO").ok().and_then(|v| v.parse().ok()).unwrap_or(1.0);
    let o = Opts::default();
    let nf = holon_unify::lorentz3::frame_blocks(&list).len() as f64;
    let t0 = Instant::now();
    let head = format!("mu={mu} rho={rho} tol={tolstr}");
    let path = if fast { format!(" path=fast threads={}", lorentz3_threads()) } else { String::new() };
    let tail = format!("list={lname} plant={}{path}", plant.name());
    match piece {
        "A" => {
            let r = if fast { big_a_piece_fast(&list, mu, rho, &o, tol, plant) } else { big_a_piece(&list, mu, rho, &o, tol, plant) };
            println!("A j=0 {head} value={:.12e} imag={:.3e} {tail} boxes={} capped={}", r.re, r.im, r.boxes, r.capped);
        }
        "B" => {
            let jj = j.expect("B needs j");
            let r = if fast { big_b_piece_fast(&list, jj, mu, rho, &o, tol, plant) } else { big_b_piece(&list, jj, mu, rho, &o, tol, plant) };
            println!("B j={jj} {head} value={:.12e} imag={:.3e} {tail} boxes={} capped={}", r.re, r.im, r.boxes, r.capped);
        }
        "D" => {
            let (c, b, cp) = if fast { node_shift_comps_l_fast(&list, mu, rho, &o, tol) } else { node_shift_comps_l(&list, mu, rho, &o, tol) };
            let pr = proj111(c);
            // zero of Z - U_P(p) - Sigma with 1 - U_P(p) = 3 i p.sigma: p*_j = -i (1/2) tr(s_j Sigma) / 3
            let ps = pr * holon_unify::lorentz::C::new(0.0, -1.0) * holon_unify::lorentz::C::new(1.0 / 3.0, 0.0);
            println!(
                "D {head} s0={:.12e},{:.6e} s1={:.12e},{:.6e} s2={:.12e},{:.6e} proj111={:.12e},{:.6e} pstar_n={:.12e},{:.6e} {tail} boxes={b} capped={cp}",
                c[0].re, c[0].im, c[1].re, c[1].im, c[2].re, c[2].im, pr.re, pr.im, ps.re, ps.im
            );
        }
        "SIG" => {
            let zs = (-nf * mu).exp();
            let s = if fast { sigma_l_fast(&list, zs, [0.0; 3], rho, Closing::Inside, &o, tol, plant) } else { sigma_l(&list, zs, [0.0; 3], rho, Closing::Inside, &o, tol, plant) };
            println!(
                "SIG {head} Z=exp(-{nf} mu) tr={:.12e},{:.6e} s0={:.12e},{:.6e} s1={:.12e},{:.6e} s2={:.12e},{:.6e} {tail} boxes={} capped={}",
                s.comps[0].re, s.comps[0].im, s.comps[1].re, s.comps[1].im, s.comps[2].re, s.comps[2].im, s.comps[3].re, s.comps[3].im, s.boxes, s.capped
            );
        }
        "BALLS" => {
            let jj = j.unwrap_or(0);
            let nodes = node_list(&list);
            println!("BALLS {head} {tail} nodes={} (36 expected on the beat) ball radius 0.45 mu, regular point {:?}", nodes.len(), REGULAR_POINT);
            let za = (-nf * mu).exp();
            let zb = (-nf * 0.6 * mu).exp();
            let mut pb = [0.0; 3];
            pb[jj] = 0.8 * mu;
            for (n, kn) in nodes.iter().enumerate() {
                let (v, s) = vs_of(walk_matrix(&list, *kn));
                let gap = if s > 0.0 { "0" } else { "pi" };
                // l = p - k_n; the A-type integrand at p = 0, the B-type (comp 1+j, p = 0.8 mu e_j, Z_B) at +p
                let la = [-kn[0], -kn[1], -kn[2]];
                let lb = [pb[0] - kn[0], pb[1] - kn[1], pb[2] - kn[2]];
                let a = ball_report_comp(&list, za, [0.0; 3], rho, la, 0.45 * mu, 0, true);
                let b = ball_report_comp(&list, zb, pb, rho, lb, 0.45 * mu, 1 + jj, false);
                println!(
                    "ball node={n} k=({:.6},{:.6},{:.6}) gap={gap} |v|={:.1e} A_ball={:.6e} A_ref={:.6e} A_ratio={:.4} B{jj}_ball={:.6e} B{jj}_ref={:.6e} B_ratio={:.4}",
                    kn[0], kn[1], kn[2], (v[0] * v[0] + v[1] * v[1] + v[2] * v[2]).sqrt(), a[0], a[1], a[0] / a[1], b[0], b[1], b[0] / b[1]
                );
            }
        }
        "ALIAS" => {
            let (s, g, n) = aliased_weight_parts(&list, (-nf * mu).exp(), [0.0; 3], rho);
            println!("ALIAS {head} {tail} surface_mean={s:.6e} grid_mean={g:.6e} ratio={:.4} surface_points={n}", if g > 0.0 { s / g } else { 0.0 });
        }
        _ => {
            eprintln!("piece must be A|B|D|SIG|BALLS|ALIAS|FIT");
            std::process::exit(2);
        }
    }
    println!("seconds {:.1}", t0.elapsed().as_secs_f64());
}
