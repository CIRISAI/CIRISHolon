//! RCHARGES1 run: `cargo run --release -p holon-unify --example rcharges1`.

use holon_unify::rcharges::*;

fn main() {
    let nmax = 48;
    let sols = arm_a(nmax, Switches::FULL);
    println!("arm A, N = 3..={nmax}: {} solution(s)", sols.len());
    let terms: [(&str, Vec<&str>); 5] = [
        ("16 16 16 16", vec!["16", "16", "16", "16"]),
        ("10 10", vec!["10", "10"]),
        ("16 10", vec!["16", "10"]),
        ("16 16 16", vec!["16", "16", "16"]),
        ("16 10 10", vec!["16", "10", "10"]),
    ];
    let mut r2_ok = true;
    for s in &sols {
        println!("  (N, q, h) = ({}, {}, {})", s.n, s.q, s.h);
        for (name, t) in &terms {
            let c = term_charge(t, s.q, s.h).rem_euclid(s.n as i64);
            let allowed = c == 2 % s.n as i64;
            if allowed {
                r2_ok = false;
            }
            println!(
                "    {name:<12} charge {c} mod {}  {}",
                s.n,
                if allowed { "ALLOWED" } else { "forbidden" }
            );
        }
    }

    let ts = textures(nmax);
    println!("textures: {} in all; by N:", ts.len());
    for n in 3..=nmax {
        let c = ts.iter().filter(|t| t.n == n).count();
        println!("  N = {n:>2}: {c}");
    }
    let r3 = ts.iter().filter(|t| residual_forbids_proton(t)).count();
    let r4 = ts.iter().filter(|t| residual_forbids_mu(t)).count();
    let wrong = ts.iter().filter(|t| full_group_forbids_proton(t)).count();
    println!("R3 count (surviving symmetry forbids 16 16 16 16): {r3} of {}", ts.len());
    println!("R4 count (surviving symmetry forbids 10 10):       {r4} of {}", ts.len());
    println!("(full-group test, the wrong one: {wrong})");

    let mut got = sols.clone();
    got.sort();
    let want = [ArmA { n: 4, q: 1, h: 0 }, ArmA { n: 4, q: 3, h: 0 }];
    if got == want {
        println!("R1: HIT");
    } else {
        println!("R1: MISS (solution set {got:?})");
    }
    if sols.is_empty() {
        println!("R2: no verdict (arm A has no solution)");
    } else if r2_ok {
        println!("R2: HIT");
    } else {
        println!("R2: MISS (an operator is allowed at some solution; see above)");
    }
    if ts.is_empty() {
        println!("R3: no verdict (no texture exists)");
        println!("R4: no verdict (no texture exists)");
    } else {
        for (tag, n, pred) in [
            ("R3", r3, residual_forbids_proton as fn(&Texture) -> bool),
            ("R4", r4, residual_forbids_mu as fn(&Texture) -> bool),
        ] {
            if n == 0 {
                println!("{tag}: HIT");
            } else {
                let ex: Vec<&Texture> = ts.iter().filter(|t| pred(t)).take(5).collect();
                println!("{tag}: MISS ({n} texture(s) forbid it, e.g. {ex:?})");
            }
        }
    }
}
