//! SPLIT1: the scan of `conformance/unify/SPLIT1_STAKE.md` and the printed readings H1 to H5.
//! `cargo run --release -p holon-unify --example split1`

use holon_unify::spectrum::{Opts, UnifTable};
use holon_unify::split::*;

fn header() -> String {
    format!(
        "{:>9} {:>9} {:>6} {:>3} {:>3} {:>9} {:>10} {:>9} {:>8} {:>8} {:>8} {:>6} {:>8} {:>7} {:>10}",
        "M1/2", "m0", "mu", "a", "D", "rho2", "m0^2/mu^2", "scale", "gluino", "lightest", "tree m_h", "Delta_b", "T_SUSY", "", "tau/yr"
    )
}
fn row(s: &Solved) -> String {
    let p = &s.point;
    format!(
        "{:9.0} {:9.0} {:6.0} {:3} {:3} {:9.4} {:10.3e} {:9.0} {:8.0} {:8.0} {:8.1} {:6.4} {:8.0} {:7} {:10.3e}",
        p.m_half, p.m0, p.mu, p.a, p.delta, s.rho2, s.tuning(), s.scalar_scale, s.spectrum.gluino, s.spectrum.lsp_mass, s.spectrum.m_h,
        s.delta_b, s.t_susy, format!("{:?}", s.spectrum.lsp).chars().take(7).collect::<String>(), s.tau_years
    )
}
fn range(v: &[f64]) -> String {
    if v.is_empty() { return "(none)".into(); }
    let (lo, hi) = v.iter().fold((f64::INFINITY, f64::NEG_INFINITY), |a, &x| (a.0.min(x), a.1.max(x)));
    format!("{lo:.1} .. {hi:.1}")
}

fn main() {
    let o = Opts::standard();
    let tab = UnifTable::build(TAN_BETA).expect("unification table");
    let bases = bases();
    let mut all: Vec<Solved> = vec![];
    let (mut points, mut broke) = (0usize, 0usize);
    for (i, b) in bases.iter().enumerate() {
        let curve = Curve::new(&tab, b[0], b[1], b[2], b[3], &o);
        for &mu in &MU_AXIS {
            points += 1;
            if curve.any_defined() { broke += 1; }
            let p = Point { m_half: b[0], m0: b[1], mu, a: b[2], delta: b[3] };
            if let Some(s) = curve.solve(&tab, &p, &o, Method::Bisect) { all.push(s); }
        }
        if ((i + 1) * 6) / 200 != (i * 6) / 200 { eprintln!("{} / {} points", (i + 1) * 6, bases.len() * 6); }
    }
    let a1: Vec<&Solved> = all.iter().filter(|s| survives_arm1(s)).collect();
    let a2: Vec<&Solved> = all.iter().filter(|s| survives_arm2(s)).collect();
    let c1 = a1.iter().filter(|s| s.tau_years >= LIMIT_YEARS).count();
    let c2: Vec<&Solved> = a2.iter().copied().filter(|s| s.tau_years >= LIMIT_YEARS).collect();
    println!("SPLIT1 run: tan beta {TAN_BETA}; grid {} points", grid().len());
    println!("points {points}; some rho^2 breaks symmetry {broke}; with a root {} ({:.4}); with more than one root {}",
        all.len(), all.len() as f64 / points as f64, all.iter().filter(|s| s.roots > 1).count());
    println!("roots from the edge of electroweak symmetry breaking (amendment 2'): {}", all.iter().filter(|s| s.edge).count());
    println!("arm 1 survivors {}; arm 2 survivors {}; clearing 5.9e33 yr: arm 1 {}, arm 2 {}", a1.len(), a2.len(), c1, c2.len());

    for (name, arm) in [("arm 1", &a1), ("arm 2", &a2)] {
        let mut v = arm.clone();
        v.sort_by(|x, y| y.tau_years.partial_cmp(&x.tau_years).unwrap_or(std::cmp::Ordering::Equal));
        println!("\n{name}: the ten longest-lived survivors");
        println!("{}", header());
        for s in v.iter().take(10) { println!("{}", row(s)); }
    }

    let mut c = c2.clone();
    c.sort_by(|x, y| x.scalar_scale.partial_cmp(&y.scalar_scale).unwrap());
    println!("\narm 2 clearing points, by scalar scale (first ten of {})", c.len());
    println!("{}", header());
    for s in c.iter().take(10) { println!("{}", row(s)); }

    println!("\nnot staked, at the {} arm-2 clearing points", c.len());
    println!("  tree-level m_h (GeV): {}", range(&c.iter().map(|s| s.spectrum.m_h).collect::<Vec<_>>()));
    println!("  gluino (GeV): {}", range(&c.iter().map(|s| s.spectrum.gluino).collect::<Vec<_>>()));
    println!("  lightest partner (GeV): {}", range(&c.iter().map(|s| s.spectrum.lsp_mass).collect::<Vec<_>>()));
    println!("  fraction of grid points with a root: {:.4}; points with more than one root: {}",
        all.len() as f64 / points as f64, all.iter().filter(|s| s.roots > 1).count());

    println!();
    for (n, v) in [("H1", h1(&all)), ("H2", h2(&all)), ("H3", h3(&all)), ("H4", h4(&all)), ("H5", h5(&all))] {
        println!("{}", v.line(n));
    }
}
