//! STABFID-45's verifier-of-record driver (`conformance/rank/STABFID45_AMENDMENT_2.md`).
//!
//! ```text
//! stabfid45_verify verify  WITNESSES.jsonl     certify every witness, exact overlap vs the program's claim
//! stabfid45_verify plants  WITNESSES.jsonl     P2a (corrupted target) and P3 (non-stabilizer witnesses)
//! stabfid45_verify brute   NAME [real]         exhaustive stabilizer fidelity (small n), per-sector F
//! stabfid45_verify probe   PROBE.json          per-task half-split check against the full last-column search
//! stabfid45_verify orbits  RAW.log             the device's graph-orbit table against orbits recomputed here
//! stabfid45_verify identity                    |S_n| closed form = sector sum, n = 1..10
//! ```
//! Exit status is nonzero when any verdict fails.
use holon::stabfid::*;
use holon::stabrank::Gi;
use std::process::exit;

fn frac(f: (u128, u128)) -> String {
    format!("{}/{}", f.0, f.1)
}

fn witnesses(path: &str) -> Vec<Witness> {
    let txt = std::fs::read_to_string(path).expect("read witnesses");
    txt.lines()
        .filter(|l| l.trim_start().starts_with('{'))
        .map(|l| witness_from_json(&parse_json(l).expect("json")).expect("witness"))
        .collect()
}

fn main() {
    let a: Vec<String> = std::env::args().collect();
    let cmd = a.get(1).map(|s| s.as_str()).unwrap_or("");
    let mut ok = true;
    match cmd {
        "verify" => {
            for w in witnesses(&a[2]) {
                match verify_witness(&w) {
                    Ok(r) => {
                        let good = r.claim_matches == Some(true) && r.tot_matches != Some(false);
                        ok &= good;
                        println!("{} target {} k={} overlap {} claim_matches {:?} tot_matches {:?} -> {}", w.name, w.target, r.k, frac(r.overlap), r.claim_matches, r.tot_matches, if good { "CERTIFIED" } else { "FAIL" });
                    }
                    Err(e) => {
                        ok = false;
                        println!("{} REJECTED: {e}", w.name);
                    }
                }
            }
        }
        "plants" => {
            for w in witnesses(&a[2]) {
                if w.target != "ccz3" && w.target != "k5x2" {
                    continue;
                }
                let r = verify_witness(&w).expect("genuine witness must certify");
                assert_eq!(r.claim_matches, Some(true));
                let (n, signs) = target(&w.target).unwrap();
                let v = r.vector.clone();
                // the witness's own flat, recovered by the completed form
                let first = v.iter().position(|g| !g.is_zero()).unwrap();
                let pt = v.iter().enumerate().filter(|(_, g)| !g.is_zero()).map(|(x, _)| x).nth(1).unwrap();
                let _ = first;
                let mut s2 = signs.clone();
                s2[pt] = -s2[pt];
                let ov2 = overlap(&v, &s2, n);
                let p2a = Some(ov2) != w.claimed;
                let mut m1 = v.clone();
                m1[pt] = m1[pt].neg();
                let mut m2 = v.clone();
                m2[pt] = m2[pt].mul(Gi::new(0, 1));
                let mut m4 = v.clone();
                m4[pt] = m4[pt].scale(2);
                let rej = [m1, m2, m4].iter().map(|m| certify(m, n).is_err()).collect::<Vec<_>>();
                println!("{}: P2a corrupted overlap {} rejected {} | P3 sign-flip/times-i/doubled rejected {:?}", w.name, frac(ov2), p2a, rej);
                ok &= p2a && rej.iter().all(|&x| x);
            }
            let ccz = [0u8, 0, 0, 0, 0, 0, 0, 2].iter().map(|&e| Gi::unit(e)).collect::<Vec<_>>();
            let rej = certify(&ccz, 3).is_err();
            println!("P3iii |CCZ> itself rejected {rej}");
            ok &= rej;
        }
        "brute" => {
            let (n, s) = target(&a[2]).expect("target");
            let real = a.get(3).map(|x| x == "real").unwrap_or(false);
            let b = brute_fidelity(n, &s, !real, 0, n);
            println!("{} n={n} {} states {} F = {}", a[2], if real { "real(c=0)" } else { "all" }, b.count, frac(b.best));
            for (k, f) in &b.per_k {
                println!("  sector k={k}: F_k = {}", frac(*f));
            }
            if let Some(w) = b.witness {
                let v = stab_vector(&w);
                let c = certify(&v, n);
                println!("  argmax witness certified: {} overlap {}", c.is_ok(), frac(overlap(&v, &s, n)));
                ok &= c.is_ok() && overlap(&v, &s, n) == b.best;
            }
        }
        "probe" => {
            let j = parse_json(&std::fs::read_to_string(&a[2]).unwrap()).unwrap();
            let (_, signs) = target(j.get("target").unwrap().str().unwrap()).unwrap();
            let x0 = j.get("x0").unwrap().num().unwrap() as u32;
            let basis: Vec<u32> = j.get("basis").unwrap().arr().unwrap().iter().map(|x| x.num().unwrap() as u32).collect();
            let mut bad = 0;
            let tasks = j.get("tasks").unwrap().arr().unwrap();
            for t in tasks {
                let qlo: Vec<(u32, u32)> = t.get("qlo_pairs").unwrap().arr().unwrap().iter().map(|p| { let q = p.arr().unwrap(); (q[0].num().unwrap() as u32, q[1].num().unwrap() as u32) }).collect();
                let gpu = t.get("tot").unwrap().num().unwrap() as u64;
                let brute = brute_task_tot(&signs, x0, &basis, &qlo);
                if gpu != brute {
                    bad += 1;
                }
            }
            println!("probe: {} tasks, {} mismatches", tasks.len(), bad);
            ok &= bad == 0;
        }
        "orbits" => {
            let txt = std::fs::read_to_string(&a[2]).unwrap();
            let line = txt.lines().filter(|l| l.contains("k10_graph_orbits")).last().expect("orbit event");
            let j = parse_json(line).unwrap();
            for (key, nv) in [("reps5", 5usize), ("reps4", 4)] {
                let theirs: Vec<(u32, u32)> = j.get(key).unwrap().arr().unwrap().iter().map(|p| { let q = p.arr().unwrap(); (q[0].num().unwrap() as u32, q[1].num().unwrap() as u32) }).collect();
                let mine = graph_orbits(nv);
                let same = theirs == mine;
                println!("{key}: {} classes, labelled total {}, identical to recomputation: {same}", mine.len(), mine.iter().map(|x| x.1).sum::<u32>());
                ok &= same;
            }
        }
        "identity" => {
            for n in 1..=10 {
                let (s, s2, r) = count_identity(n);
                println!("n={n} |S_n|={s} sector sum {} R_n={r} {}", s2, if s == s2 { "EQUAL" } else { "DIFFER" });
                ok &= s == s2;
            }
        }
        _ => {
            eprintln!("usage: see the header of examples/stabfid45_verify.rs");
            exit(2);
        }
    }
    println!("{}", if ok { "VERDICT: PASS" } else { "VERDICT: FAIL" });
    exit(if ok { 0 } else { 1 });
}
