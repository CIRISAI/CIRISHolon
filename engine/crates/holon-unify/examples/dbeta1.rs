//! DBETA-1: the effective Majorana mass band of the frame's lightest neutrino.
//! Stake `conformance/omega/DBETA1_STAKE.md`. Std only, deterministic, f64.
//! `cargo run --release -p holon-unify --example dbeta1`.
//! Units: meV and meV^2 (1e-5 eV^2 = 10 meV^2). Normal ordering, both Majorana phases free.

const M1_JOIN: f64 = 2.2404;
const M1_LO: f64 = 1.63;
const M1_HI: f64 = 2.81;
const GRID: usize = 720;

#[derive(Clone, Copy)]
struct Inp {
    dm21: f64,
    dm31: f64,
    s12: f64,
    s13: f64,
}

/// NuFIT 6.1 (November 2025) central values: SOURCES1.md.
const C61: Inp = Inp { dm21: 75.37, dm31: 2511.0, s12: 0.3088, s13: 0.02248 };
/// NuFIT 6.0 (arXiv:2410.05380 v2, Table 1) central values.
const C60: Inp = Inp { dm21: 74.9, dm31: 2513.0, s12: 0.308, s13: 0.02215 };

// 1 sigma ends of NuFIT 6.1: (down, up) offsets in meV^2 and in sin^2.
const E_DM21: (f64, f64) = (1.0, 0.94);
const E_DM31: (f64, f64) = (20.0, 21.0);
const E_S12: (f64, f64) = (0.0067, 0.0067);
const E_S13: (f64, f64) = (0.00059, 0.00055);

fn masses(m1: f64, p: Inp) -> [f64; 3] {
    [m1, (m1 * m1 + p.dm21).sqrt(), (m1 * m1 + p.dm31).sqrt()]
}

/// Plant P1: inverted ordering, m3 lightest, the same splitting magnitudes.
fn masses_inverted(ml: f64, p: Inp) -> [f64; 3] {
    let m1 = (ml * ml + p.dm31).sqrt();
    let m2 = (m1 * m1 + p.dm21).sqrt();
    [m1, m2, ml]
}

fn terms(m: [f64; 3], p: Inp) -> [f64; 3] {
    let c13 = 1.0 - p.s13;
    [(1.0 - p.s12) * c13 * m[0], p.s12 * c13 * m[1], p.s13 * m[2]]
}

/// Closed form: (min, max) of |t0 + t1 e^{ia} + t2 e^{ib}| over both phases.
fn closed(t: [f64; 3]) -> (f64, f64) {
    let sum = t[0] + t[1] + t[2];
    let largest = t[0].max(t[1]).max(t[2]);
    let mn = (2.0 * largest - sum).max(0.0);
    (mn, sum)
}

/// Scan over a g x g phase grid, step 2 pi / g (g = 1 is both phases zero).
fn scan(t: [f64; 3], g: usize) -> (f64, f64) {
    let step = 2.0 * std::f64::consts::PI / g as f64;
    let cs: Vec<(f64, f64)> = (0..g).map(|i| ((step * i as f64).cos(), (step * i as f64).sin())).collect();
    let mut mn = f64::INFINITY;
    let mut mx = 0.0f64;
    for &(ca, sa) in &cs {
        for &(cb, sb) in &cs {
            let re = t[0] + t[1] * ca + t[2] * cb;
            let im = t[1] * sa + t[2] * sb;
            let v = (re * re + im * im).sqrt();
            mn = mn.min(v);
            mx = mx.max(v);
        }
    }
    (mn, mx)
}

fn band(m1: f64, p: Inp) -> (f64, f64) {
    closed(terms(masses(m1, p), p))
}

fn msum(m1: f64, p: Inp) -> f64 {
    let m = masses(m1, p);
    m[0] + m[1] + m[2]
}

fn corner(mask: usize) -> Inp {
    let pick = |bit: usize, c: f64, e: (f64, f64)| if mask >> bit & 1 == 1 { c + e.1 } else { c - e.0 };
    Inp {
        dm21: pick(0, C61.dm21, E_DM21),
        dm31: pick(1, C61.dm31, E_DM31),
        s12: pick(2, C61.s12, E_S12),
        s13: pick(3, C61.s13, E_S13),
    }
}

fn verdict(ok: bool) -> &'static str {
    if ok {
        "holds"
    } else {
        "FAILS"
    }
}

fn stat(name: &str, value: String, bar: &str, ok: bool) {
    println!("{:<5} {:<34} bar: {:<38} {}", name, value, bar, verdict(ok));
}

fn main() {
    println!("DBETA-1: m_bb band, normal ordering, both Majorana phases free (meV)");

    // C1: the NuFIT 6.0 paper values of SOURCES2.
    let (b60_min, b60_max) = band(M1_JOIN, C60);
    let c1 = (b60_min - 0.065).abs() <= 1e-3 && (b60_max - 5.32).abs() <= 5e-3;
    stat("C1", format!("6.0: {:.4} to {:.4}", b60_min, b60_max), "0.065 +-1e-3 to 5.32 +-5e-3", c1);

    // D1: closed form against the phase scan.
    let mut d1 = true;
    let mut worst = 0.0f64;
    for &m1 in &[M1_LO, M1_JOIN, M1_HI] {
        let t = terms(masses(m1, C61), C61);
        let (cmn, cmx) = closed(t);
        let (smn, smx) = scan(t, GRID);
        let e_max = (cmx - smx).abs();
        // a closed triangle has a zero the grid misses by at most (t1 + t2) * half-step
        let e_min = if cmn > 0.0 { (cmn - smn).abs() } else { smn };
        let tol_min = if cmn > 0.0 { 1e-3 } else { 0.02 };
        worst = worst.max(e_max);
        println!(
            "      m1 {:.4}: closed {:.5} to {:.5}, scan {:.5} to {:.5}",
            m1, cmn, cmx, smn, smx
        );
        d1 = d1 && e_max <= 1e-3 && e_min <= tol_min;
    }
    stat("D1", format!("max err {:.2e}", worst), "<=1e-3 (min: 0.02 if closed)", d1);

    // D2: the sum.
    let s_lo = msum(M1_LO, C61);
    let s_jn = msum(M1_JOIN, C61);
    let s_hi = msum(M1_HI, C61);
    let s_jn60 = msum(M1_JOIN, C60);
    println!("      m2, m3 at the join (6.1): {:.4}, {:.4}", masses(M1_JOIN, C61)[1], masses(M1_JOIN, C61)[2]);
    println!("      sum at the join on 6.0: {:.4}; 6.1 moves it by {:+.4}", s_jn60, s_jn - s_jn60);
    let d2 = (s_jn - 61.36).abs() <= 0.05 && (s_lo - 60.6).abs() <= 0.05 && (s_hi - 62.1).abs() <= 0.05;
    stat(
        "D2",
        format!("{:.3} {:.3} {:.3}", s_lo, s_jn, s_hi),
        "60.6, 61.36, 62.1 each +-0.05",
        d2,
    );

    // The band at the central inputs and the scans.
    let (cmn, cmx) = band(M1_JOIN, C61);
    let n = ((M1_HI - M1_LO) / 0.01).round() as usize;
    let (mut top_max, mut top_min, mut floor_min) = (0.0f64, f64::INFINITY, f64::INFINITY);
    let mut zero_cases = 0usize;
    let mut zero_at_join_corners = 0usize;
    for mask in 0..16usize {
        let p = corner(mask);
        for k in 0..=n {
            let m1 = M1_LO + 0.01 * k as f64;
            let (mn, mx) = band(m1, p);
            top_max = top_max.max(mx);
            top_min = top_min.min(mx);
            floor_min = floor_min.min(mn);
            if mn < 1e-12 {
                zero_cases += 1;
            }
        }
        let (mn, mx) = band(M1_JOIN, p);
        top_max = top_max.max(mx);
        top_min = top_min.min(mx);
        if mn < 1e-12 {
            zero_at_join_corners += 1;
        }
    }
    let mut zero_m1: Option<f64> = None;
    for k in 0..=n {
        let m1 = M1_LO + 0.01 * k as f64;
        if band(m1, C61).0 < 1e-12 {
            zero_m1 = Some(m1);
            break;
        }
    }
    let width = cmx - cmn;

    // W1: instrument width test.
    stat("W1", format!("width {:.4}", width), "> 5.2 (paper 5.2827)", width > 5.2);

    stat(
        "D3",
        format!("top {:.3} to {:.3}", top_min, top_max),
        "4 < top < 6 at every input",
        top_max < 6.0 && top_min > 4.0,
    );
    stat(
        "D4",
        format!("floor at join {:.4}", cmn),
        "0.060 < floor < 0.070 (paper 0.0651)",
        cmn > 0.060 && cmn < 0.070,
    );
    println!(
        "      D4 report: global floor {:.4}; zero at {} of 16 corners at the join, {} of {} scan cases",
        floor_min,
        zero_at_join_corners,
        zero_cases,
        16 * (n + 1)
    );
    match zero_m1 {
        Some(m) => println!("      D4 report: at central inputs the floor reaches zero from m1 = {:.2}", m),
        None => println!("      D4 report: at central inputs the floor stays above zero on the m1 range"),
    }
    stat(
        "D5",
        format!("top {:.3} to {:.3}", top_min, top_max),
        "< 8.5 (implies < 9), > 4.7 (implies > 4.4)",
        top_max < 8.5 && top_min > 4.7,
    );
    println!(
        "      D5 report: top max {:.3} vs 9 and 8.5; top min {:.3} vs 4.7 and 4.4",
        top_max, top_min
    );

    // Plants.
    let pi = masses_inverted(M1_JOIN, C61);
    let (pmn, pmx) = closed(terms(pi, C61));
    let p1_caught = !(pmx < 6.0 && pmx > 4.0);
    stat("P1", format!("inverted {:.2} to {:.2}", pmn, pmx), "D3 must FAIL (18 to 50 meV)", p1_caught);
    let t = terms(masses(M1_JOIN, C61), C61);
    let (p2_min, p2_max) = scan(t, 1);
    let p2_width = p2_max - p2_min;
    let p2_caught = !(p2_width > 5.2);
    stat("P2", format!("phases zero: width {:.4}", p2_width), "W1 must FAIL", p2_caught);

    // Branches, first that applies.
    let b0 = !(d1 && d2 && c1 && width > 5.2) || !p1_caught || !p2_caught;
    let d3 = top_max < 6.0 && top_min > 4.0;
    let d4 = cmn > 0.060 && cmn < 0.070;
    let d5 = top_max < 8.5 && top_min > 4.7;
    let branch = if b0 {
        "B0 instrument fault: C1, D1, D2 or W1 fails, or a plant is not caught; not read"
    } else if !d3 {
        "B3 the top is outside 4 to 6 meV: the join's double-beta statement is not made"
    } else if !d4 || !d5 {
        "B4 D4 or D5 fails: the band is stated without the claim that fails"
    } else if floor_min >= 1e-12 {
        "B1 all hold, floor above zero over the m1 range and the corners"
    } else {
        "B2 all hold, floor reaches zero over the m1 range and the corners: m_bb <= top"
    };
    println!("branch: {}", branch);
}
