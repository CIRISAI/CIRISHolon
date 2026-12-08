//! FIRST-HEAT-2 (campaign 117), candidate A, item 2: the walk from the walk's own first frame. Stake
//! `conformance/omega/FIRST_HEAT2_STAKE.md` (frozen), D0 ruled D-TAU (`FIRST_HEAT2_D0_RULING.md`), amendment 1; the points the stake
//! leaves open for this arm are in `conformance/omega/FIRST_HEAT2_RULINGS2_DRAFT.md` (each marked `RULING2-n` below, and every result
//! that depends on one says so when printed).
//!
//! The quantity (stake, "A: the walk's own first frame", item 2): the record's walk with `z_s = 0.0109` (`a = 1`) and `0.0070`
//! (`a = 3.53`) and `N_i = N_eq(z_s)`, against the record's `Z0 = 0.01`. Bar: `|A(z_s)/A(Z0) - 1| <= e(A(z_s)) + e(A(Z0))`, the measured
//! Richardson errors. Branches per width (first that applies): A-DIFFERS if item 2 fails; A-BLOCKED if it holds and B is B-BLOCKED or
//! B-BOUND; A-HOT-OWED if B-HOT; A-STANDS if B-ESCAPE. B is B-BLOCKED, recorded at freeze, at both widths.
//!
//! Gates: G-A2 (the stake's: the walk at `z_s = Z0` reproduces the record's thermal `A_th` bit for bit; plant `N_i = 0`), and G-A2x
//! (added, RULING2-1: the grid extended below `Z0` keeps every record point bit for bit and the record's step; plant: the extension at
//! twice the step).
//!
//! A sibling of `examples/first_heat2.rs` on the same public functions (RULING2-6), so the first arms' binary and record stay as run.
//! `walk.rs` and `two_sector.rs` are called, never edited. Copied from `first_heat2.rs` (examples cannot import each other): `hh`,
//! `ticks_abs`, `net_at`, `nets_at`, `Rich`, `rich_on`, `g6_ok`, `g6_str`, `matches_printed`, `fmt_sig`, `fingerprint`, `check_marker`,
//! the argument loop; `late_source` generalised to a given grid (`late_on`).
//!
//! Subcommands: `gates` (every gate clean, then every plant; writes `gates_green_a2.txt` with this binary's fingerprint only when all
//! clean gates are green and every plant convicts), `gates --plant NAME`, `read` (refuses, exit 3, without the marker). `--out DIR`,
//! default `../conformance/omega/first_heat2/`. Single-threaded, std only, deterministic.
use std::fs;
use std::path::{Path, PathBuf};
use std::process::exit;

use holon_baryo::n_eq;
use holon_baryo::two_sector::{edges_tau, two_sector_ticks, Ticks, SOURCE_SHARE};
use holon_baryo::walk::{geomspace, source, tick_data, Order, Source, NZ, Z0, Z1};
use holon_baryo::bessel_k_scaled;
use holon_closure::frame::frames_per_hubble_time_at;

const P: f64 = 0.5;
const G_STAR: f64 = 228.75;
const K_REC: f64 = 2.864;
/// The record's rungs (FIRST-HEAT-1; G-D2, G-E1).
const LADDER: [f64; 3] = [32.0, 64.0, 128.0];
const G6_ORDER: (f64, f64) = (0.98, 1.05);
const G6_RICH: f64 = 0.01;

/// The record's heavy state at each width (CELL_WIDTH1_RESULTS.md, tan beta 50): `(a, M in GeV, kappa, A_th printed (4 figures),
/// z_s as the stake prints it)`. RULING2-3: A2's cell is the record's (K = 2.864, the width's kappa), at the record's rungs.
const A2_CELLS: [(f64, f64, f64, f64, f64); 2] = [(1.0, 1.8767e16, 0.03582, 1.153e-3, 0.0109), (3.53, 6.4268e15, 0.10460, 2.784e-3, 0.0070)];

#[derive(Clone, Copy, PartialEq, Debug)]
enum Plant {
    None,
    A2Empty,
    A2xStep,
}
const GATE_PLANTS: [Plant; 2] = [Plant::A2Empty, Plant::A2xStep];
impl Plant {
    fn parse(s: &str) -> Option<Plant> {
        Some(match s {
            "a2-empty" => Plant::A2Empty,
            "a2x-step2" => Plant::A2xStep,
            _ => return None,
        })
    }
    fn name(self) -> &'static str {
        match self {
            Plant::None => "none",
            Plant::A2Empty => "a2-empty",
            Plant::A2xStep => "a2x-step2",
        }
    }
    fn gate(self) -> &'static str {
        match self {
            Plant::None => "",
            Plant::A2Empty => "G-A2",
            Plant::A2xStep => "G-A2x",
        }
    }
    fn what(self) -> &'static str {
        match self {
            Plant::None => "",
            Plant::A2Empty => "N_i = 0 at z_s = Z0 in place of N_eq(Z0); must not reproduce A_th bit for bit",
            Plant::A2xStep => "the grid below Z0 extended at twice the record's step; must fail the step check",
        }
    }
}

fn hh() -> f64 {
    1.66 * G_STAR.sqrt()
}

/// The record's log step, `(ln Z1 - ln Z0)/(NZ - 1)`.
fn record_step() -> f64 {
    (Z1.ln() - Z0.ln()) / ((NZ - 1) as f64)
}

/// RULING2-1: the record's grid `geomspace(Z0, Z1, NZ)` unchanged, with points `Z0 exp(-j step)` prepended for `j = J..1`, `J` the
/// least integer with `Z0 exp(-J step) <= z_min` (none when `z_min >= Z0`). `step_mult` is 1 clean, 2 under G-A2x's plant.
/// Returns the grid and the number of prepended points.
fn ext_grid(z_min: f64, step_mult: f64) -> (Vec<f64>, usize) {
    let base = geomspace(Z0, Z1, NZ);
    if z_min >= Z0 {
        return (base, 0);
    }
    let st = record_step() * step_mult;
    let j = ((Z0 / z_min).ln() / st).ceil() as usize;
    let mut g: Vec<f64> = (1..=j).rev().map(|i| (Z0.ln() - (i as f64) * st).exp()).collect();
    g.extend_from_slice(&base);
    (g, j)
}

struct Late {
    s: Source,
    i_s: usize,
    z_s: f64,
}

fn start_index(z: &[f64], z0: f64) -> usize {
    z.partition_point(|&v| v < z0)
}

/// `first_heat2.rs`'s `late_source` on a given grid: below `i_s`, `g = w = wc = 0`; at `i_s`, `x = N_i - N_eq(z_s)`; from `i_s`, the
/// record's exponential integrator line for line (`walk::source`), `wc` the trapezoid from `wc[i_s] = 0`. `n_i = None` is the
/// injected-at-equilibrium start `N_i = N_eq(z_s)` (`x0 = 0` exactly).
fn late_on(z: Vec<f64>, k: f64, z0: f64, n_i: Option<f64>) -> Late {
    let n = z.len();
    let i_s = start_index(&z, z0);
    assert!(i_s < n - 1, "start z0 = {} lies beyond the grid", z0);
    let z_s = z[i_s];
    let k1: Vec<f64> = z.iter().map(|&v| bessel_k_scaled(1, v)).collect();
    let k2: Vec<f64> = z.iter().map(|&v| bessel_k_scaled(2, v)).collect();
    let mut w = vec![0.0; n];
    for i in i_s..n {
        w[i] = 0.25 * k * z[i].powi(3) * k1[i] * (-z[i]).exp();
    }
    let x0 = match n_i {
        None => 0.0,
        Some(v) => v - n_eq(z_s),
    };
    let mut x = vec![0.0; n];
    x[i_s] = x0;
    for i in i_s..n - 1 {
        let zm = (z[i + 1] * z[i]).sqrt();
        let h = z[i + 1] - z[i];
        let (k1m, k2m) = (bessel_k_scaled(1, zm), bessel_k_scaled(2, zm));
        let dm = k * zm * k1m / k2m;
        let fm = 0.5 * zm * zm * k1m * (-zm).exp();
        let e = (-dm * h).exp();
        x[i + 1] = x[i] * e + fm * (1.0 - e) / dm;
    }
    let mut g = vec![0.0; n];
    for i in i_s..n {
        g[i] = k * z[i] * k1[i] / k2[i] * x[i];
    }
    let mut wc = vec![0.0; n];
    for i in i_s + 1..n {
        wc[i] = wc[i - 1] + 0.5 * (w[i] + w[i - 1]) * (z[i] - z[i - 1]);
    }
    Late { s: Source { z, g, w, wc }, i_s, z_s }
}

fn ticks_abs(s: &Source, edges: &[f64]) -> Ticks {
    let (om, sv, h) = tick_data(s, edges);
    Ticks { om, sv, h, decays: 1.0 }
}

/// Lepton ER, antilepton RE, washout and read on: the absolute net.
fn net_at(t: &Ticks, kappa: f64) -> f64 {
    two_sector_ticks(t, P, kappa, Order::ER, Order::RE, true, true).net_per_decay
}

#[derive(Clone, Copy, Debug)]
struct Rich {
    a: f64,
    err: f64,
    order: f64,
    nets: [f64; 3],
}

/// As `first_heat2.rs`: `A = SOURCE_SHARE (2 f(n3) - f(n2))`, `f = n net`; `e = |R(n3) - R(n2)|/|R(n3)|`; order by least squares.
fn rich_on(labels: &[f64; 3], nets: [f64; 3]) -> Rich {
    let f = |i: usize| labels[i] * nets[i];
    let r_mid = 2.0 * f(1) - f(0);
    let r_top = 2.0 * f(2) - f(1);
    let x: Vec<f64> = labels.iter().map(|n| n.ln()).collect();
    let y: Vec<f64> = nets.iter().map(|v| v.abs().ln()).collect();
    let mx = x.iter().sum::<f64>() / 3.0;
    let my = y.iter().sum::<f64>() / 3.0;
    let sl = (0..3).map(|j| (x[j] - mx) * (y[j] - my)).sum::<f64>() / (0..3).map(|j| (x[j] - mx) * (x[j] - mx)).sum::<f64>();
    Rich { a: SOURCE_SHARE * r_top, err: (r_top - r_mid).abs() / r_top.abs(), order: -sl, nets }
}
fn g6_ok(r: &Rich) -> bool {
    r.order >= G6_ORDER.0 && r.order <= G6_ORDER.1 && r.err <= G6_RICH
}
fn g6_str(r: &Rich) -> String {
    format!("order {:.4}, e {:.3e} (G6 {})", r.order, r.err, if g6_ok(r) { "ok" } else { "fails" })
}

/// The Richardson value on `edges_tau(n, z_s, Z1)` at the record's rungs, from a source whose start is `z_s`.
fn a_on(s: &Source, z_s: f64, kappa: f64) -> Rich {
    let mut nets = [0.0f64; 3];
    for i in 0..3 {
        nets[i] = net_at(&ticks_abs(s, &edges_tau(LADDER[i], z_s, Z1)), kappa);
    }
    rich_on(&LADDER, nets)
}

fn matches_printed(x: f64, printed: f64, sig: i32) -> bool {
    let e = printed.abs().log10().floor() as i32;
    let half = 0.5 * 10f64.powi(e - sig + 1);
    x.is_finite() && (x - printed).abs() <= half * (1.0 + 1e-9)
}

/// A1's identity `z_first = sqrt(2a/n')`, `n'` at `T = M` (FRAME-JOIN-1's `frames_per_hubble_time_at`).
fn z_first(a: f64, m: f64) -> (f64, f64) {
    let np = frames_per_hubble_time_at(m, G_STAR).unwrap();
    ((2.0 * a / np).sqrt(), np)
}

fn print_header(fp: &str) {
    println!("FIRST-HEAT-2 A2 instrument (examples/first_heat2_a2.rs); stake conformance/omega/FIRST_HEAT2_STAKE.md; rulings draft FIRST_HEAT2_RULINGS2_DRAFT.md");
    println!("binary fingerprint (FNV-1a 64 of the executable): {}", fp);
    println!(
        "inputs: K = {}, p = {}, g* = {}, h = {:.4}, record ladder {:?} on edges_tau (D0: D-TAU), record grid geomspace({}, {}, {}), log step {:.6e}",
        K_REC,
        P,
        G_STAR,
        hh(),
        LADDER,
        Z0,
        Z1,
        NZ,
        record_step()
    );
}

// ---- Gates ----
/// G-A2 (stake): the walk at `z_s = Z0` reproduces the record's thermal `A_th` bit for bit. The A2 builder on the grid A2 uses at
/// `a = 3.53` (extended below Z0), started at Z0 with `N_i = N_eq(Z0)`, against `walk::source(K)` on `edges_tau(n, Z0, Z1)`, at both
/// cells' kappa: the three nets and `A` equal in every bit. Plant: `N_i = 0`.
fn gate_a2(plant: Plant) -> bool {
    let (zf, _) = z_first(A2_CELLS[1].0, A2_CELLS[1].1);
    let (g, j) = ext_grid(zf, 1.0);
    let n_i = if plant == Plant::A2Empty { Some(0.0) } else { None };
    let late = late_on(g, K_REC, Z0, n_i);
    let rec = source(K_REC);
    let src_bits = (0..NZ).all(|i| {
        let k = i + j;
        late.s.z[k].to_bits() == rec.z[i].to_bits() && late.s.g[k].to_bits() == rec.g[i].to_bits() && late.s.w[k].to_bits() == rec.w[i].to_bits() && late.s.wc[k].to_bits() == rec.wc[i].to_bits()
    });
    println!(
        "G-A2 builder on the grid extended to {:.6} ({} points prepended), started at Z0 (i_s = {}, z_s = {}), N_i = {}: source arrays from Z0 equal walk::source bit for bit: {}",
        zf,
        j,
        late.i_s,
        late.z_s,
        if plant == Plant::A2Empty { "0 [plant]".to_string() } else { format!("N_eq(Z0) = {:.8}", n_eq(Z0)) },
        src_bits
    );
    let mut green = true;
    for &(a, _, kappa, p_th, _) in A2_CELLS.iter() {
        let ra = a_on(&late.s, late.z_s, kappa);
        let rr = a_on(&rec, Z0, kappa);
        let bit = ra.a.to_bits() == rr.a.to_bits() && (0..3).all(|i| ra.nets[i].to_bits() == rr.nets[i].to_bits());
        println!(
            "G-A2 a = {} cell, kappa = {}: A (builder) {:+.10e}, A_th (record) {:+.10e} (printed {:+.3e}: {}); bit for bit: {}",
            a,
            kappa,
            ra.a,
            rr.a,
            p_th,
            if matches_printed(rr.a, p_th, 4) { "ok" } else { "MISS" },
            bit
        );
        green &= bit && matches_printed(rr.a, p_th, 4);
    }
    green &= src_bits;
    println!("G-A2: {}", if green { "pass" } else { "FAIL" });
    green
}

/// G-A2x (added, RULING2-1): the extended grid for the `a = 3.53` first frame keeps every record point bit for bit and has the record's
/// log step everywhere below Z0 (each `ln(z[i+1]/z[i])` within `1e-8` relative of the record's step, across the joint at Z0 included),
/// and reaches below the first frame. Plant: the extension at twice the step.
fn gate_a2x(plant: Plant) -> bool {
    let (zf, _) = z_first(A2_CELLS[1].0, A2_CELLS[1].1);
    let mult = if plant == Plant::A2xStep { 2.0 } else { 1.0 };
    let (g, j) = ext_grid(zf, mult);
    let base = geomspace(Z0, Z1, NZ);
    let keep = (0..NZ).all(|i| g[i + j].to_bits() == base[i].to_bits());
    let st = record_step();
    let mut worst = 0.0f64;
    for i in 0..j + 1 {
        let d = (g[i + 1] / g[i]).ln();
        worst = worst.max((d / st - 1.0).abs());
    }
    let reach = g[0] <= zf;
    let green = keep && worst <= 1e-8 && reach;
    println!(
        "G-A2x extension{} to the a = 3.53 first frame z = {:.6}: {} points below Z0, lowest {:.8}; record points kept bit for bit: {}; worst |step/record step - 1| below and across Z0: {:.3e} (<= 1e-8: {}); reaches below the first frame: {}",
        if plant == Plant::A2xStep { " [plant: twice the step]" } else { "" },
        zf,
        j,
        g[0],
        keep,
        worst,
        worst <= 1e-8,
        reach
    );
    println!("G-A2x: {}", if green { "pass" } else { "FAIL" });
    green
}

fn run_gate(plant: Plant, which: Plant) -> bool {
    match which {
        Plant::A2Empty => gate_a2(plant),
        Plant::A2xStep => gate_a2x(plant),
        Plant::None => true,
    }
}

fn fingerprint() -> String {
    let path = std::env::current_exe().expect("current_exe");
    let bytes = fs::read(&path).expect("read own binary");
    let mut h: u64 = 0xcbf2_9ce4_8422_2325;
    for &b in bytes.iter() {
        h ^= b as u64;
        h = h.wrapping_mul(0x0000_0100_0000_01b3);
    }
    format!("{:016x}", h)
}
fn marker_path(out: &Path) -> PathBuf {
    out.join("gates_green_a2.txt")
}
fn check_marker(out: &Path, fp: &str) -> Result<(), String> {
    let t = fs::read_to_string(marker_path(out)).map_err(|_| format!("no gates marker at {}", marker_path(out).display()))?;
    if t.lines().any(|l| l == format!("binary {}", fp)) {
        Ok(())
    } else {
        Err("the gates marker was written by a different binary".to_string())
    }
}

fn cmd_gates(out: &Path, plant: Plant, fp: &str) -> i32 {
    print_header(fp);
    if plant != Plant::None {
        println!("\n=== PLANT {} ON ({}): {}", plant.name(), plant.gate(), plant.what());
        let green = run_gate(plant, plant);
        println!("PLANT {}: {} is {}", plant.name(), plant.gate(), if green { "GREEN: THE PLANT FAILED TO CONVICT" } else { "RED (the plant convicts)" });
        return if green { 0 } else { 1 };
    }
    let _ = fs::remove_file(marker_path(out));
    let mut all = true;
    for &which in GATE_PLANTS.iter() {
        println!("\n=== {} (clean)", which.gate());
        let g = run_gate(Plant::None, which);
        println!("{} clean: {}", which.gate(), if g { "GREEN" } else { "RED" });
        all &= g;
    }
    let mut convicted = true;
    for &pl in GATE_PLANTS.iter() {
        println!("\n=== PLANT {} ON ({}): {}", pl.name(), pl.gate(), pl.what());
        let g = run_gate(pl, pl);
        println!("PLANT {}: {} is {}", pl.name(), pl.gate(), if g { "GREEN: THE PLANT FAILED TO CONVICT" } else { "RED (the plant convicts)" });
        convicted &= !g;
    }
    println!("\n=== GATES: clean gates {}; plants {}", if all { "all GREEN" } else { "RED" }, if convicted { "all convict" } else { "NOT ALL CONVICT" });
    if all && convicted {
        fs::write(marker_path(out), format!("FIRST-HEAT-2 A2 gates green (G-A2, G-A2x clean; every plant convicts)\nbinary {}\n", fp)).expect("write marker");
        println!("marker written: gates_green_a2.txt");
        0
    } else {
        println!("no marker written: nothing is read");
        1
    }
}

/// A2 per width: `(A(z_s), A(Z0), item-2 holds)`.
fn a2_at(a: f64, z_target: f64, kappa: f64) -> (Late, Rich) {
    let (g, _) = ext_grid(z_target, 1.0);
    let late = late_on(g, K_REC, z_target, None);
    let r = a_on(&late.s, late.z_s, kappa);
    (late, r)
}

fn cmd_read(out: &Path, fp: &str) -> i32 {
    print_header(fp);
    if let Err(e) = check_marker(out, fp) {
        println!("REFUSED: {}; no staked read is printed", e);
        return 3;
    }
    println!("\n=== A2, the walk from the first frame (stake, candidate A, item 2); B is B-BLOCKED at both widths (recorded at freeze)");
    println!("depends on: RULING2-1 (grid below Z0, a = 3.53 only), RULING2-2 (z_s from A1's identity, snapped to the first grid point >= it), RULING2-3 (the cell), RULING2-4 (e as the instrument defines it)");
    let rec = source(K_REC);
    for &(a, m, kappa, p_th, z_printed) in A2_CELLS.iter() {
        let (zf, np) = z_first(a, m);
        println!("\n-- width a = {}: M = {:e} GeV, n' = {:.6e}, kappa = {}; first frame z_first = sqrt(2a/n') = {:.6} (stake prints {})", a, m, np, kappa, zf, z_printed);
        let r0 = a_on(&rec, Z0, kappa);
        println!("  A(Z0), the record's thermal start: {:+.7e} (printed {:+.3e}: {}); {}", r0.a, p_th, if matches_printed(r0.a, p_th, 4) { "ok" } else { "MISS" }, g6_str(&r0));
        let (late, r) = a2_at(a, zf, kappa);
        let below = zf < Z0;
        println!(
            "  A(z_s), N_i = N_eq(z_s) = {:.10}, z_s = {:.8} (grid index {}; {}): {:+.7e}; {}",
            n_eq(late.z_s),
            late.z_s,
            late.i_s,
            if below { "below Z0, on the extended grid [RULING2-1]" } else { "on the record's grid" },
            r.a,
            g6_str(&r)
        );
        let dev = (r.a / r0.a - 1.0).abs();
        let bar = r.err + r0.err;
        let holds = dev <= bar;
        println!("  item 2: |A(z_s)/A(Z0) - 1| = {:.4e}  vs  e(A(z_s)) + e(A(Z0)) = {:.4e} + {:.4e} = {:.4e}: {}", dev, r.err, r0.err, bar, if holds { "HOLDS" } else { "FAILS" });
        println!("  nets at n_M = 32, 64, 128: from z_s {:+.6e} {:+.6e} {:+.6e}; from Z0 {:+.6e} {:+.6e} {:+.6e}", r.nets[0], r.nets[1], r.nets[2], r0.nets[0], r0.nets[1], r0.nets[2]);
        if holds {
            println!("    BRANCH (a = {}): A-BLOCKED (item 2 holds; B is B-BLOCKED at this width){}", a, if below { " [depends on RULING2-1]" } else { "" });
        } else {
            println!("    BRANCH (a = {}): A-DIFFERS, |A(z_s)/A(Z0) - 1| = {:.4e} against {:.4e}{}", a, dev, bar, if below { " [depends on RULING2-1]" } else { "" });
        }
        // Reported beside, not staked: the stake's printed z_s (RULING2-2's alternative).
        let (late_p, rp) = a2_at(a, z_printed, kappa);
        let devp = (rp.a / r0.a - 1.0).abs();
        println!(
            "  reported beside (RULING2-2's alternative, the stake's printed z_s = {}): z_s = {:.8}, A = {:+.7e}, |A/A(Z0) - 1| = {:.4e} vs {:.4e}: {}",
            z_printed,
            late_p.z_s,
            rp.a,
            devp,
            rp.err + r0.err,
            if devp <= rp.err + r0.err { "holds" } else { "fails" }
        );
        let e0 = edges_tau(LADDER[0], late.z_s, Z1);
        let e1 = edges_tau(LADDER[0], Z0, Z1);
        println!("  the first frame at n_M = 32 spans z = {:.6} to {:.6} from z_s, {:.6} to {:.6} from Z0", e0[0], e0[1], e1[0], e1[1]);
    }
    0
}

fn main() {
    let args: Vec<String> = std::env::args().skip(1).collect();
    let mut out = PathBuf::from("../conformance/omega/first_heat2/");
    let mut plant = Plant::None;
    let mut pos: Vec<String> = Vec::new();
    let mut i = 0;
    while i < args.len() {
        match args[i].as_str() {
            "--out" => {
                i += 1;
                match args.get(i) {
                    Some(d) => out = PathBuf::from(d),
                    None => {
                        eprintln!("--out needs a directory");
                        exit(2);
                    }
                }
            }
            "--plant" => {
                i += 1;
                match args.get(i).and_then(|s| Plant::parse(s)) {
                    Some(p) => plant = p,
                    None => {
                        eprintln!("--plant needs one of: {}", GATE_PLANTS.iter().map(|p| p.name()).collect::<Vec<_>>().join(" "));
                        exit(2);
                    }
                }
            }
            s => pos.push(s.to_string()),
        }
        i += 1;
    }
    fs::create_dir_all(&out).expect("create the output directory");
    let fp = fingerprint();
    let code = match pos.first().map(|s| s.as_str()) {
        Some("gates") => cmd_gates(&out, plant, &fp),
        Some("read") if plant == Plant::None => cmd_read(&out, &fp),
        Some("read") => {
            eprintln!("read takes no plant; plants run under `gates --plant NAME`");
            2
        }
        _ => {
            eprintln!("usage: first_heat2_a2 (gates [--plant NAME] | read) [--out DIR]");
            2
        }
    };
    exit(code);
}
