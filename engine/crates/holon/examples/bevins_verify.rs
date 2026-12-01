//! Referee run for S. Bevins, arXiv:2610.17500: rebuild the witnesses from the paper's text and
//! check them in exact arithmetic (`holon::bevins`). Prints the results table, the plants, and
//! (given an output directory) writes the m = 12 and m = 20 witnesses in stabrank's schema and
//! re-verifies the files by reading them back.
//!
//! usage: bevins_verify [out_dir] [upstream_m10.json]

use holon::bevins::*;
use std::time::Instant;

fn vmhwm_kb() -> u64 {
    std::fs::read_to_string("/proc/self/status")
        .ok()
        .and_then(|s| s.lines().find(|l| l.starts_with("VmHWM")).and_then(|l| l.split_whitespace().nth(1).and_then(|x| x.parse().ok())))
        .unwrap_or(0)
}

struct Row {
    m: usize,
    route: String,
    terms: usize,
    distinct: usize,
    nonzero: usize,
    stab: usize,
    equal: String,
    constant: String,
    secs: f64,
    peak_mb: u64,
}

fn ok(b: bool) -> String {
    if b { "yes".into() } else { "NO".into() }
}

fn dense_row(m: usize, route: &str, terms: &[Term], constant: String, rows: &mut Vec<Row>) {
    let t0 = Instant::now();
    let r = run(terms, &target_t(m), Plant::None);
    rows.push(Row {
        m,
        route: route.into(),
        terms: r.terms,
        distinct: r.distinct,
        nonzero: r.nonzero,
        stab: r.stabilizer,
        equal: match (&r.first_bad, r.equal) {
            (None, true) => "yes".into(),
            (Some((x, g, w)), _) => format!("NO at x={x}: {g} vs {w}"),
            _ => "NO".into(),
        },
        constant,
        secs: t0.elapsed().as_secs_f64(),
        peak_mb: vmhwm_kb() / 1024,
    });
}

fn plants_row(label: &str, terms: &[Term], m: usize) {
    for p in [Plant::Coef, Plant::Phase, Plant::Word, Plant::TargetH] {
        let t0 = Instant::now();
        let r = run(terms, &target_t(m), p);
        let (x, got, want) = r.first_bad.clone().unwrap_or((usize::MAX, "-".into(), "-".into()));
        let cut = |s: String| if s.len() > 60 { format!("{}...", &s[..60]) } else { s };
        println!(
            "| {label} | m={m} | {:?} | {} | first bad x={} | {} vs {} | proportional={} | {:.2}s |",
            p,
            if r.equal { "NOT CONVICTED" } else { "convicted" },
            x,
            cut(got),
            cut(want),
            r.proportional.map_or("no".into(), |q| q.to_sympy()),
            t0.elapsed().as_secs_f64()
        );
        assert!(!r.equal, "plant not convicted");
    }
}

fn prov(what: &str) -> String {
    format!(
        "{{\"author\": \"Samuel Bevins\", \"reference\": \"arXiv:2610.17500 (Bevins, A three-eighths upper bound on the stabilizer-rank exponent of face-center magic states; CC BY 4.0), {what}\", \"method\": \"construction by Bevins; terms rebuilt from the paper's own text and verified exactly (no floating point) in Holon's holon::bevins by an independent referee, not by the author\", \"date\": \"2026-10-12\", \"github\": [\"sjbevins\"]}}"
    )
}

fn main() {
    let args: Vec<String> = std::env::args().collect();
    let out_dir = args.get(1).cloned();
    let up_path = args.get(2).cloned().unwrap_or_else(|| {
        format!("{}/../../../conformance/rank/bevins/upstream_qubit_T-m10-upper-15.json", env!("CARGO_MANIFEST_DIR"))
    });

    check_dictionary().expect("Eq. (5)/(6)");
    println!("dictionary: f(x)f = kappa L(v) exactly, u2 = u0 + u1, u0 and u1 independent (L injective): yes");
    println!("kappa = {}", kappa().to_sympy());
    println!("N = ||f||^2 = {}", norm_n().to_sympy());

    let mut rows: Vec<Row> = Vec::new();
    let konst = |k: u32| format!("kappa^{k} = {}", kappa().pow(k).to_sympy());

    // m = 4
    let e7 = paper_eq7();
    assert_eq!(reduced_check(&e7), Ok(()));
    let t4 = terms_from_words(&e7);
    dense_row(4, "Eq. 7 words", &t4, konst(2), &mut rows);

    // m = 10
    let text = std::fs::read_to_string(&up_path).expect("upstream json");
    let (m_up, up) = terms_from_witness_json(&text).expect("upstream parse");
    assert_eq!(m_up, 10);
    dense_row(10, "upstream JSON (stabrank qubit_T-m10-upper-15)", &up, "1 (normalised states, normalised target)".into(), &mut rows);
    let e8 = paper_eq8();
    assert_eq!(reduced_check(&e8), Ok(()));
    let t10 = terms_from_words(&e8);
    dense_row(10, "Eq. 8 words", &t10, konst(5), &mut rows);

    // m = 12: the recipe of Appendix B, and Table 1 as printed
    let g = glue(&e8);
    println!(
        "gluing: shared words = {}, alpha_w = z beta_w on shared: {}, Eq.(11) as printed: {}, unmatched alpha/beta = {}/{}",
        g.shared.len(),
        ok(g.alpha_eq_z_beta_on_shared),
        ok(g.table11_ok),
        g.unmatched_alpha,
        g.unmatched_beta
    );
    let t1 = paper_table1();
    let mut differ = 0;
    for (w, c) in &g.sum.terms {
        if t1.get(w) != Some(*c) {
            differ += 1;
            println!("  Table 1 differs from the recipe at {}: recipe {} printed {:?}", word_str(w), c.to_sympy(), t1.get(w).map(|q| q.to_sympy()));
        }
    }
    println!("Table 1 as printed vs the Appendix-B recipe: {} of 24 coefficients differ; same word set: {}", differ, ok(g.sum.terms.iter().all(|(w, _)| t1.get(w).is_some())));
    assert_eq!(reduced_check(&g.sum), Ok(()));
    let t12 = terms_from_words(&g.sum);
    dense_row(12, "recipe (S-glue of Eq. 8)", &t12, konst(6), &mut rows);
    let t12p = terms_from_words(&t1);
    dense_row(12, "Table 1 as printed", &t12p, konst(6), &mut rows);

    // m = 20: E applied to the m = 12 witness
    let e = subst_from(&g.sum);
    let (v6b, c6, z6) = apply_e(&e, &paper_eq7());
    println!("E(eq7) -> v^6: {} words, collisions {}, zero coefficients {}, reduced check {}", v6b.terms.len(), c6, z6, ok(reduced_check(&v6b).is_ok()));
    let (v10, c10, z10) = apply_e(&e, &g.sum);
    println!("E(m=12 witness) -> v^10: {} words, collisions {}, zero coefficients {}", v10.terms.len(), c10, z10);
    assert_eq!(reduced_check(&v10), Ok(()));
    let t20 = terms_from_words(&v10);
    let bytes20: usize = (1usize << 20) * 128;
    println!("m=20 dense accumulator: {} bytes (2^20 x 8 limbs x i128)", bytes20);
    dense_row(20, "E applied to the m=12 witness", &t20, konst(10), &mut rows);

    // m = 28
    let (v14, c14, z14) = apply_e(&e, &v10);
    println!("E(m=20 witness) -> v^14: {} words, collisions {}, zero coefficients {}", v14.terms.len(), c14, z14);
    let dense28: u128 = (1u128 << 28) * 128;
    println!("m=28 dense accumulator would be {} bytes ({:.1} GB) as i128 limbs; even i64 limbs {:.1} GB; the 2 GB bar excludes a dense run", dense28, dense28 as f64 / 1e9, dense28 as f64 / 2e9);
    let t0 = Instant::now();
    let red = reduced_check(&v14);
    let t28 = terms_from_words(&v14);
    let samp = sampled_check(&t28, &target_t(28), 600, 0xB3F1_2610_1750_u64);
    rows.push(Row {
        m: 28,
        route: "REDUCED (V^(x)14, 2^14 coords) + 600 sampled dense amplitudes; not a dense run".into(),
        terms: v14.terms.len(),
        distinct: {
            let s: std::collections::HashSet<_> = v14.terms.iter().map(|(w, _)| w.clone()).collect();
            s.len()
        },
        nonzero: v14.terms.iter().filter(|(_, c)| !c.is_zero()).count(),
        stab: 0,
        equal: format!("reduced {}; sampled {}", if red.is_ok() { "yes" } else { "NO" }, if samp.is_ok() { "yes" } else { "NO" }),
        constant: konst(14),
        secs: t0.elapsed().as_secs_f64(),
        peak_mb: vmhwm_kb() / 1024,
    });

    println!("\n| m | route | terms | distinct rays | nonzero | recognised stabilizer | exact-equal | constant | time s | peak RSS MB (process high-water) |");
    println!("|---|---|---|---|---|---|---|---|---|---|");
    for r in &rows {
        let cst = if r.constant.len() > 70 { format!("{}...", &r.constant[..70]) } else { r.constant.clone() };
        println!(
            "| {} | {} | {} | {} | {} | {} | {} | {} | {:.2} | {} |",
            r.m,
            r.route,
            r.terms,
            r.distinct,
            r.nonzero,
            if r.stab == 0 { "n/a".to_string() } else { r.stab.to_string() },
            r.equal,
            cst,
            r.secs,
            r.peak_mb
        );
    }

    println!("\nPlants (every one must be convicted):");
    println!("| route | m | plant | verdict | where | got vs want | proportional? | time |");
    println!("|---|---|---|---|---|---|---|---|");
    plants_row("Eq. 7 words", &t4, 4);
    plants_row("upstream JSON", &up, 10);
    plants_row("Eq. 8 words", &t10, 10);
    plants_row("recipe", &t12, 12);
    plants_row("E(m=12)", &t20, 20);
    // m = 28 plants: word-level, sampled
    {
        let mut conv = Vec::new();
        let mut a = t28.clone();
        a[0].coef = a[0].coef.add(&Q24::one());
        conv.push(("Coef", sampled_check(&a, &target_t(28), 40, 7).is_err()));
        let mut b = t28.clone();
        let s1 = b[1].state.clone();
        b[0].state = s1;
        conv.push(("Word", sampled_check(&b, &target_t(28), 40, 7).is_err()));
        conv.push(("TargetH", sampled_check(&t28, &target_h(28), 40, 7).is_err()));
        let mut rw = v14.clone();
        rw.terms[0].1 = rw.terms[0].1.add(&Q24::one());
        conv.push(("Coef (reduced)", reduced_check(&rw).is_err()));
        println!("| E(m=20) | m=28 | sampled/reduced plants (Phase needs a dense state: not run at 28) | {:?} |", conv);
        assert!(conv.iter().all(|(_, c)| *c));
    }

    if let Some(dir) = out_dir {
        std::fs::create_dir_all(&dir).unwrap();
        for (m, terms, rank) in [(12usize, &t12, 24usize), (20, &t20, 192)] {
            let notes = format!(
                "Rank-{rank} witness for |T>^(x{m}) (qubit T-type, Bevins F-state), terms rebuilt from the paper (Eq. 5 dictionary, Eq. 8, S-glue of Appendix B{}) and verified exactly by Holon holon::bevins. Coefficients multiply NORMALISED stabilizer states and equal |T>^(x{m}) with |T> = (1+sqrt3, 1+i)/sqrt(6+2 sqrt3). m exceeds the board's cap of 10, so this file is outside the board schema's m maximum; it is otherwise in the schema.",
                if m == 20 { ", substitution E of Eq. 16 applied to the m=12 witness" } else { "" }
            );
            let text = witness_json(terms, m, &prov(&format!("m={m}")), &notes);
            let path = format!("{dir}/qubit_T-m{m}-upper-{rank}.json");
            std::fs::write(&path, &text).unwrap();
            // read the file back through the SAME route as upstream's JSON and verify
            let back = std::fs::read_to_string(&path).unwrap();
            let (mm, bt) = terms_from_witness_json(&back).unwrap();
            let r = run(&bt, &target_t(mm), Plant::None);
            println!("wrote {path} ({} bytes); read back: m={mm} terms={} distinct={} exact-equal={}", back.len(), r.terms, r.distinct, ok(r.equal));
            assert!(r.equal && r.distinct == rank);
        }
    }
    println!("peak RSS high-water at end: {} MB", vmhwm_kb() / 1024);
}
