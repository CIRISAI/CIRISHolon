//! HALF-1 (`conformance/unify/HALF1_STAKE.md`, frozen at 8ef7044b): a force's coupling as the half,
//! `1/alpha_U = 8 pi` at the horizon's meeting scale `M_h = 1.353e16` GeV, read at the partner scale `m_E` that
//! `alpha_em(M_Z)` fixes (line M) and at the two couplings there (lines W and S). tan beta 50.
//!
//! Modes: `gates` (the gates and the check, numbers and verdicts only), `raw` (m_E's bisection points and the two
//! couplings at m_E, 17 figures), `read` (each line's branch and every item printed beside).
//! Plants: `--plant P-PIN | P-BITS | P-TAU | P-ERR | P-MONO`, each in `gates` mode.
use holon_unify::masses::*;
use holon_unify::units::{PDG24_ALPHA_EM_INV_MZ, PDG24_ALPHA_S_MZ, PDG24_SIN2_THETA_W_MZ};
use std::f64::consts::{PI, SQRT_2};

const M_Z_GEV: f64 = 91.1876;
const M_H: f64 = 1.353e16;
const TAN_BETA: f64 = 50.0;
const H2_BITS: u64 = 0x403921FB54442D18;
const WIN_L: f64 = 832.7867929490566;
const WIN_U: f64 = 2764.3937694694214;
const WIN_L_BITS: u64 = 0x408A064B5A1A075F;
const WIN_U_BITS: u64 = 0x40A598C99C26E2A8;
const E_SIG: f64 = 0.009;
const W_SIG: f64 = 0.00004;
const S_SIG: f64 = 0.0009;
const BAR: f64 = 0.01;

/// `table_rows2/one_coupling.txt` lines 3 to 6, as strings.
const PIN: [&str; 4] = [
    "M_U 1.4938e16: 1/alpha_U 25.1761 1/alpha_em 127.9510 sin2 theta_W 0.23123 (measured 0.23122) alpha_s 0.11963 (measured 0.1180) y_U 0.6007",
    "M_U 1.3530e16: 1/alpha_U 25.2511 1/alpha_em 127.9510 sin2 theta_W 0.23165 (measured 0.23122) alpha_s 0.11793 (measured 0.1180) y_U 0.5987",
    "M_U 1.0800e16: 1/alpha_U 25.4216 1/alpha_em 127.9510 sin2 theta_W 0.23261 (measured 0.23122) alpha_s 0.11423 (measured 0.1180) y_U 0.5944",
    "M_U 1.8600e16: 1/alpha_U 25.0099 1/alpha_em 127.9510 sin2 theta_W 0.23030 (measured 0.23122) alpha_s 0.12359 (measured 0.1180) y_U 0.6053",
];

#[derive(Clone, Copy, PartialEq)]
enum Plant { None, Pin, Bits, Tau, Err, Mono }

/// One call of the read: the engine at `(m_S, 1/alpha_U)` with its G-TAU numbers.
#[derive(Clone, Copy)]
struct Ev { m_s: f64, inv_em: f64, sin2: f64, a_s: f64, y: f64 }

struct Ctx { plant: Plant, errs: Vec<String>, tau_bad: Vec<String>, tau_n: usize, tau_worst: (f64, f64) }

impl Ctx {
    fn new(plant: Plant) -> Ctx { Ctx { plant, errs: vec![], tau_bad: vec![], tau_n: 0, tau_worst: (0.0, 0.0) } }

    /// `one_coupling.rs`'s `at`, unchanged (used for the pin only).
    fn at_pin(p: &Point, m_u: f64, inv_u: f64) -> Option<(f64, f64, f64, f64)> {
        let g = Gut { m_u, inv_u };
        let y = solve_yu(p, &g).ok()?;
        let s = flow(p, &g, [y; 3], M_Z_GEV).ok()?;
        let inv_em = 5.0 / 3.0 * s[0] + s[1];
        Some((inv_em, s[1] / inv_em, 1.0 / s[2], y))
    }

    /// The tau's residual `s[5] V_EW / sqrt 2 - lepton_mz(M_TAU_POLE)`, from an `Ok` of `flow` only.
    fn tau_f(p: &Point, g: &Gut, y: f64) -> Option<f64> {
        flow(p, g, [y; 3], M_Z_GEV).ok().map(|s| s[5] * V_EW / SQRT_2 - lepton_mz(M_TAU_POLE))
    }

    /// The plant P-TAU: a copy of `solve_yu` with its bracket set to `(0.05, 0.1)`.
    fn solve_yu_planted(p: &Point, g: &Gut) -> Result<f64, String> {
        let target = lepton_mz(M_TAU_POLE);
        let f = |y: f64| -> f64 {
            match flow(p, g, [y; 3], M_Z_GEV) { Ok(s) => s[5] * V_EW / SQRT_2 - target, Err(_) => 1.0 }
        };
        let (mut lo, mut hi) = (0.05, 0.1);
        if f(lo) > 0.0 { return Err("m_tau too small at the lower bracket".into()); }
        for _ in 0..70 { let mid = 0.5 * (lo + hi); if f(mid) < 0.0 { lo = mid } else { hi = mid } }
        Ok(0.5 * (lo + hi))
    }

    /// The read's call: `solve_yu` then `flow`, with G-TAU and G-ERR recorded.
    fn eval(&mut self, m_s: f64, inv_u: f64) -> Option<Ev> {
        let p = Point::new(m_s, TAN_BETA);
        let g = Gut { m_u: M_H, inv_u };
        let y = if self.plant == Plant::Tau { Self::solve_yu_planted(&p, &g) } else { solve_yu(&p, &g).map_err(|e| format!("{:?}", e)) };
        let y = match y { Ok(y) => y, Err(e) => { self.errs.push(format!("solve_yu Err at m_S {:e} 1/alpha_U {}: {}", m_s, inv_u, e)); return None; } };
        // G-TAU
        self.tau_n += 1;
        let inside = y > 0.05 && y < 1.5;
        let (dn, up) = (f64::from_bits(y.to_bits() - 1), f64::from_bits(y.to_bits() + 1));
        let (f0, fd, fu) = (Self::tau_f(&p, &g, y), Self::tau_f(&p, &g, dn), Self::tau_f(&p, &g, up));
        let bracketed = match (f0, fd, fu) {
            (Some(f0), Some(fd), Some(fu)) => {
                if f0.abs() > self.tau_worst.1.abs() { self.tau_worst = (m_s, f0); }
                f0 == 0.0 || (fd <= 0.0 && f0 >= 0.0) || (f0 <= 0.0 && fu >= 0.0) || (fd >= 0.0 && f0 <= 0.0) || (f0 >= 0.0 && fu <= 0.0)
            }
            _ => false,
        };
        if !(inside && bracketed) {
            self.tau_bad.push(format!("m_S {:.6e} 1/alpha_U {:.6}: y {:.17e} inside {} f(y-) {:?} f(y) {:?} f(y+) {:?}", m_s, inv_u, y, inside, fd, f0, fu));
        }
        let s = match flow(&p, &g, [y; 3], M_Z_GEV) {
            Ok(s) => s,
            Err(e) => { self.errs.push(format!("flow Err at m_S {:e}: {:?}", m_s, e)); return None; }
        };
        let inv_em = 5.0 / 3.0 * s[0] + s[1];
        let ev = Ev { m_s, inv_em, sin2: s[1] / inv_em, a_s: 1.0 / s[2], y };
        for (name, v) in [("1/alpha_em", ev.inv_em), ("sin2", ev.sin2), ("alpha_s", ev.a_s), ("y", ev.y)] {
            if !v.is_finite() { self.errs.push(format!("{} not finite at m_S {:e}", name, m_s)); }
        }
        Some(ev)
    }
}

/// Line M's bisection for `m_E` on `[300, 5000]`: 45 halvings, or fewer when the midpoint equals an end.
struct Bis { points: Vec<Ev>, root: Option<f64>, at_root: Option<Ev>, sign_change: bool }

fn bisect(cx: &mut Ctx, inv_u: f64) -> Bis {
    let mut points = vec![];
    let (mut lo, mut hi) = (300.0f64, 5000.0f64);
    let (elo, ehi) = (cx.eval(lo, inv_u), cx.eval(hi, inv_u));
    let (elo, ehi) = match (elo, ehi) { (Some(a), Some(b)) => (a, b), _ => return Bis { points, root: None, at_root: None, sign_change: false } };
    points.push(elo); points.push(ehi);
    let (mut flo, fhi) = (elo.inv_em - PDG24_ALPHA_EM_INV_MZ, ehi.inv_em - PDG24_ALPHA_EM_INV_MZ);
    if (flo > 0.0) == (fhi > 0.0) && flo != 0.0 && fhi != 0.0 { return Bis { points, root: None, at_root: None, sign_change: false }; }
    for _ in 0..45 {
        let mid = 0.5 * (lo + hi);
        if mid == lo || mid == hi { break; }
        let e = match cx.eval(mid, inv_u) { Some(e) => e, None => return Bis { points, root: None, at_root: None, sign_change: true } };
        points.push(e);
        let fm = e.inv_em - PDG24_ALPHA_EM_INV_MZ;
        if (fm > 0.0) == (flo > 0.0) { lo = mid; flo = fm; } else { hi = mid; }
    }
    let root = 0.5 * (lo + hi);
    let at_root = cx.eval(root, inv_u);
    Bis { points, root: Some(root), at_root, sign_change: true }
}

fn grid() -> Vec<f64> { (0..25).map(|i| WIN_L * (WIN_U / WIN_L).powf(i as f64 / 24.0)).collect() }

fn monotone(v: &[(f64, f64)]) -> bool {
    let mut v = v.to_vec();
    v.sort_by(|a, b| a.0.partial_cmp(&b.0).unwrap());
    let inc = v.windows(2).all(|w| w[1].1 > w[0].1);
    let dec = v.windows(2).all(|w| w[1].1 < w[0].1);
    inc || dec
}

fn m_branch(gate_red: bool, b: &Bis) -> &'static str {
    if gate_red || !b.sign_change { return "ME-NOT-READ"; }
    match b.root { None => "ME-NOT-READ", Some(r) if r < WIN_L => "ME-BELOW", Some(r) if r > WIN_U => "ME-ABOVE", Some(_) => "ME-IN" }
}

fn x_branch(x: &str, not_read: bool, v: f64, c: f64, s: f64) -> String {
    if not_read { return format!("{}-NOT-READ", x); }
    let (lo, hi) = ((1.0 - BAR) * v, (1.0 + BAR) * v);
    if hi >= c - s && lo <= c + s { format!("{}-MET", x) } else if lo > c + s { format!("{}-HIGH", x) } else { format!("{}-LOW", x) }
}

fn in_bar(v: f64, c: f64, s: f64) -> bool { (1.0 + BAR) * v >= c - s && (1.0 - BAR) * v <= c + s }

/// Everything the read calls, with the gates over it.
struct Run {
    pin_lines: Vec<String>, pin_ok: bool, read_inv_u: f64, bits_ok: bool,
    main: Bis, grid: Vec<Option<Ev>>, side: Vec<(&'static str, f64, Bis)>, cx: Ctx,
}

fn run(plant: Plant) -> Run {
    let mut cx = Ctx::new(plant);
    // G-PIN: one_coupling.rs's lines 3 to 6, by its own `at` and bisection, with gut(&p) for line 3's scale.
    let p = Point::new(1000.0, TAN_BETA);
    let g0 = gut(&p).unwrap();
    let fourth = if plant == Plant::Pin { 1.08e16 } else { 1.353e16 };
    let mut pin_lines = vec![];
    for &mu in &[g0.m_u, fourth, 1.08e16, 1.86e16] {
        let (mut lo, mut hi) = (20.0f64, 30.0f64);
        let f = |iu: f64| Ctx::at_pin(&p, mu, iu).map(|r| r.0 - 127.951);
        let (flo, fhi) = (f(lo), f(hi));
        if flo.is_none() || fhi.is_none() { pin_lines.push(format!("M_U {:.4e}: no bracket", mu)); continue; }
        let (mut a_lo, _) = (flo.unwrap(), fhi.unwrap());
        for _ in 0..60 { let mid = 0.5 * (lo + hi); let fm = f(mid).unwrap(); if (fm > 0.0) == (a_lo > 0.0) { lo = mid; a_lo = fm; } else { hi = mid; } }
        let iu = 0.5 * (lo + hi);
        let (e, s2, a, y) = Ctx::at_pin(&p, mu, iu).unwrap();
        pin_lines.push(format!("M_U {:.4e}: 1/alpha_U {:.4} 1/alpha_em {:.4} sin2 theta_W {:.5} (measured 0.23122) alpha_s {:.5} (measured 0.1180) y_U {:.4}", mu, iu, e, s2, a, y));
    }
    let pin_ok = pin_lines.iter().zip(PIN.iter()).all(|(a, b)| a == b) && pin_lines.len() == 4;
    // G-BITS
    let read_inv_u = if plant == Plant::Bits { 25.13 } else { 8.0 * PI };
    let bits_ok = read_inv_u.to_bits() == H2_BITS;
    // The read and every printed line.
    let main = bisect(&mut cx, read_inv_u);
    let mut gpts = grid();
    if plant == Plant::Err { gpts[24] = -1.0; }
    let mut grid_ev = vec![];
    for &m in &gpts { grid_ev.push(cx.eval(m, read_inv_u)); }
    let mut side = vec![];
    for (name, iu) in [("25", 25.0f64), ("101/4", 101.0 / 4.0), ("76/3", 76.0 / 3.0)] {
        let b = bisect(&mut cx, iu);
        side.push((name, iu, b));
    }
    Run { pin_lines, pin_ok, read_inv_u, bits_ok, main, grid: grid_ev, side, cx }
}

fn cmono(r: &Run, plant: Plant) -> [(&'static str, bool); 4] {
    let g: Vec<Ev> = r.grid.iter().flatten().copied().collect();
    let mut a: Vec<(f64, f64)> = g.iter().map(|e| (e.m_s, e.a_s)).collect();
    if plant == Plant::Mono { if let Some(l) = a.last_mut() { l.1 = -l.1; } }
    [
        ("1/alpha_em on the grid", monotone(&g.iter().map(|e| (e.m_s, e.inv_em)).collect::<Vec<_>>())),
        ("sin2 theta_W on the grid", monotone(&g.iter().map(|e| (e.m_s, e.sin2)).collect::<Vec<_>>())),
        ("alpha_s on the grid", monotone(&a)),
        ("1/alpha_em on the bisection's points", monotone(&r.main.points.iter().map(|e| (e.m_s, e.inv_em)).collect::<Vec<_>>())),
    ]
}

fn gates_red(r: &Run) -> bool { !(r.pin_ok && r.bits_ok && r.cx.tau_bad.is_empty() && r.cx.errs.is_empty()) }

fn print_gates(r: &Run, plant: Plant) {
    println!("HALF-1 gates (stake 8ef7044b), plant {}", match plant { Plant::None => "none", Plant::Pin => "P-PIN", Plant::Bits => "P-BITS", Plant::Tau => "P-TAU", Plant::Err => "P-ERR", Plant::Mono => "P-MONO" });
    println!("G-PIN  {}", if r.pin_ok { "GREEN" } else { "RED" });
    for (i, (a, b)) in r.pin_lines.iter().zip(PIN.iter()).enumerate() {
        println!("  line {} {}: {}", i + 3, if a == b { "equal" } else { "DIFFERS" }, a);
        if a != b { println!("         file: {}", b); }
    }
    println!("G-BITS {}  coupling {:.17e} bits 0x{:016X} (staked 0x{:016X})", if r.bits_ok { "GREEN" } else { "RED" }, r.read_inv_u, r.read_inv_u.to_bits(), H2_BITS);
    println!("G-TAU  {}  {} calls of solve_yu, {} outside or unbracketed; largest |f(y)| {:.3e} GeV at m_S {:.6e}",
        if r.cx.tau_bad.is_empty() { "GREEN" } else { "RED" }, r.cx.tau_n, r.cx.tau_bad.len(), r.cx.tau_worst.1.abs(), r.cx.tau_worst.0);
    for s in r.cx.tau_bad.iter().take(5) { println!("  {}", s); }
    println!("G-ERR  {}  {} Err or non-finite", if r.cx.errs.is_empty() { "GREEN" } else { "RED" }, r.cx.errs.len());
    for s in r.cx.errs.iter().take(5) { println!("  {}", s); }
    println!("window edges bits 0x{:016X} 0x{:016X} (staked 0x{:016X} 0x{:016X})", WIN_L.to_bits(), WIN_U.to_bits(), WIN_L_BITS, WIN_U_BITS);
    for (name, ok) in cmono(r, plant) { println!("C-MONO {}: {}", name, if ok { "monotone" } else { "NOT MONOTONE" }); }
}

fn f17(x: f64) -> String { format!("{:.16e}", x) }

fn print_raw(r: &Run) {
    println!("HALF-1 raw read (stake 8ef7044b): 1/alpha_U = 8 pi at M_h = 1.353e16 GeV, tan beta 50");
    println!("gates red: {}", gates_red(r));
    println!("m_E bisection on [300, 5000] GeV, f = 1/alpha_em(M_Z) - 127.951, points in call order:");
    for (i, e) in r.main.points.iter().enumerate() {
        println!("  {:2} m_S {} 1/alpha_em {} f {}", i, f17(e.m_s), f17(e.inv_em), f17(e.inv_em - PDG24_ALPHA_EM_INV_MZ));
    }
    println!("sign change on the bracket: {}", r.main.sign_change);
    if let (Some(m), Some(e)) = (r.main.root, r.main.at_root) {
        println!("m_E {} GeV (bits 0x{:016X})", f17(m), m.to_bits());
        println!("at m_E: 1/alpha_em {} sin2 theta_W {} alpha_s {} y_U {}", f17(e.inv_em), f17(e.sin2), f17(e.a_s), f17(e.y));
    }
}

fn branches(gate_red: bool, b: &Bis) -> (String, String, String) {
    let mb = m_branch(gate_red, b).to_string();
    let nr = mb == "ME-NOT-READ" || b.at_root.is_none();
    let (w, s) = match b.at_root { Some(e) => (e.sin2, e.a_s), None => (f64::NAN, f64::NAN) };
    (mb, x_branch("W", nr, w, PDG24_SIN2_THETA_W_MZ, W_SIG), x_branch("S", nr, s, PDG24_ALPHA_S_MZ, S_SIG))
}

fn print_read(r: &Run) {
    let red = gates_red(r);
    println!("HALF-1 read (stake 8ef7044b): 1/alpha_U = 8 pi = {} at M_h = 1.353e16 GeV, tan beta 50", f17(r.read_inv_u));
    println!("gates: G-PIN {} G-BITS {} G-TAU {} G-ERR {}", r.pin_ok, r.bits_ok, r.cx.tau_bad.is_empty(), r.cx.errs.is_empty());
    let (mb, wb, sb) = branches(red, &r.main);
    println!();
    println!("== the staked lines ==");
    if let (Some(m), Some(e)) = (r.main.root, r.main.at_root) {
        println!("Line M: m_E {} GeV; window [{}, {}]; {}", f17(m), f17(WIN_L), f17(WIN_U), mb);
        println!("        m_E - L = {:.6} GeV ({:+.4} % of L); m_E - U = {:.6} GeV", m - WIN_L, 100.0 * (m - WIN_L) / WIN_L, m - WIN_U);
        let w = e.sin2; let s = e.a_s;
        println!("Line W: sin2 theta_W(M_Z) at m_E {}; band [{:.6}, {:.6}] against [{:.5}, {:.5}]; {}", f17(w), 0.99 * w, 1.01 * w, PDG24_SIN2_THETA_W_MZ - W_SIG, PDG24_SIN2_THETA_W_MZ + W_SIG, wb);
        println!("        difference {:+.6e} ({:+.4} %), {:+.2} sigma", w - PDG24_SIN2_THETA_W_MZ, 100.0 * (w - PDG24_SIN2_THETA_W_MZ) / PDG24_SIN2_THETA_W_MZ, (w - PDG24_SIN2_THETA_W_MZ) / W_SIG);
        println!("Line S: alpha_s(M_Z) at m_E {}; band [{:.6}, {:.6}] against [{:.4}, {:.4}]; {}", f17(s), 0.99 * s, 1.01 * s, PDG24_ALPHA_S_MZ - S_SIG, PDG24_ALPHA_S_MZ + S_SIG, sb);
        println!("        difference {:+.6e} ({:+.4} %), {:+.2} sigma", s - PDG24_ALPHA_S_MZ, 100.0 * (s - PDG24_ALPHA_S_MZ) / PDG24_ALPHA_S_MZ, (s - PDG24_ALPHA_S_MZ) / S_SIG);
        println!("        at m_E: 1/alpha_em {} (difference {:+.3e}, {:+.5} %), y_U {}", f17(e.inv_em), e.inv_em - PDG24_ALPHA_EM_INV_MZ, 100.0 * (e.inv_em - PDG24_ALPHA_EM_INV_MZ) / PDG24_ALPHA_EM_INV_MZ, f17(e.y));
    } else {
        println!("Line M: {}; Line W: {}; Line S: {}", mb, wb, sb);
    }
    println!();
    println!("== printed beside, deciding no branch ==");
    println!("instrument terms (from the record): closure residual 1/alpha_em 127.9583 against 127.951, gap 0.0073, sin2 0.23124 against 0.23122 (one_coupling.txt line 2); DR-bar step 0.069 in 1/alpha_U (RUNNING1_RESULTS.md line 46); the top's threshold, one-loop share of 1/alpha_em between m_t and M_Z 0.18 (review, B3)");
    println!("grid (25 points on the window), with the joint check under the 1 % rule for all three:");
    println!("  i  m_S                     1/alpha_em              sin2 theta_W            alpha_s                 y_U                     E W S all");
    let mut any_joint = vec![];
    for (i, e) in r.grid.iter().enumerate() {
        if let Some(e) = e {
            let (je, jw, js) = (in_bar(e.inv_em, PDG24_ALPHA_EM_INV_MZ, E_SIG), in_bar(e.sin2, PDG24_SIN2_THETA_W_MZ, W_SIG), in_bar(e.a_s, PDG24_ALPHA_S_MZ, S_SIG));
            if je && jw && js { any_joint.push(i); }
            let t = |b: bool| if b { "y" } else { "n" };
            println!("  {:2} {} {} {} {} {} {} {} {} {}", i, f17(e.m_s), f17(e.inv_em), f17(e.sin2), f17(e.a_s), f17(e.y), t(je), t(jw), t(js), t(je && jw && js));
        }
    }
    println!("joint check (option (a)): one grid point holds all three inside their bars: {} (points {:?})", !any_joint.is_empty(), any_joint);
    for (name, ok) in cmono(r, Plant::None) { println!("C-MONO {}: {}", name, if ok { "monotone" } else { "NOT MONOTONE" }); }
    println!("look-elsewhere lines (the same three lines at other simple values of 1/alpha_U):");
    for (name, iu, b) in &r.side {
        let (m, w, s) = branches(red, b);
        match (b.root, b.at_root) {
            (Some(r0), Some(e)) => println!("  1/alpha_U {} = {:.6}: m_E {} GeV, sin2 {} ({:+.4} %), alpha_s {} ({:+.4} %); {} {} {}", name, iu, f17(r0), f17(e.sin2), 100.0 * (e.sin2 - PDG24_SIN2_THETA_W_MZ) / PDG24_SIN2_THETA_W_MZ, f17(e.a_s), 100.0 * (e.a_s - PDG24_ALPHA_S_MZ) / PDG24_ALPHA_S_MZ, m, w, s),
            _ => println!("  1/alpha_U {} = {:.6}: no root on [300, 5000]; {} {} {}", name, iu, m, w, s),
        }
    }
    let (su5, so10) = (8.0 * PI + 5.0 / (12.0 * PI), 8.0 * PI + 8.0 / (12.0 * PI));
    println!("H2 read in MS-bar (arithmetic): SU(5) 8 pi + 5/(12 pi) = {:.6} (shift {:.4}); SO(10) 8 pi + 8/(12 pi) = {:.6} (shift {:.4})", su5, 5.0 / (12.0 * PI), so10, 8.0 / (12.0 * PI));
    let slope = (5.0 / 3.0 * 33.0 / 5.0 + 1.0) / (2.0 * PI);
    println!("M_h moved by its measured error (arithmetic, review F9): slope {:.4} per ln M, a 0.4 % move gives {:.4} in 1/alpha_em(M_Z), {:.2} sigma", slope, slope * 0.004, slope * 0.004 / E_SIG);
    println!("the unified Yukawa y_U: at m_E above; at each grid point in the grid table");
    println!("tan beta at THIRD-JOIN-1's line T: not printed here (conformance/unify/third_join1_runs/ is read separately if its line T is read)");
}

fn main() {
    let args: Vec<String> = std::env::args().collect();
    let mode = args.get(1).map(|s| s.as_str()).unwrap_or("gates");
    let plant = match args.iter().position(|a| a == "--plant").and_then(|i| args.get(i + 1)).map(|s| s.as_str()) {
        None => Plant::None, Some("P-PIN") => Plant::Pin, Some("P-BITS") => Plant::Bits, Some("P-TAU") => Plant::Tau,
        Some("P-ERR") => Plant::Err, Some("P-MONO") => Plant::Mono,
        Some(o) => { eprintln!("unknown plant {}", o); std::process::exit(2); }
    };
    let r = run(plant);
    match mode {
        "gates" => print_gates(&r, plant),
        "raw" if plant == Plant::None => { if gates_red(&r) { println!("a gate is red: no read taken"); print_gates(&r, plant); } else { print_raw(&r) } }
        "read" if plant == Plant::None => { if gates_red(&r) { println!("a gate is red: no read taken"); print_gates(&r, plant); } else { print_read(&r) } }
        _ => { eprintln!("usage: half1 gates|raw|read [--plant P-...] (plants in gates mode only)"); std::process::exit(2); }
    }
}
