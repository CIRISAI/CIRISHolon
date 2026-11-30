//! Driver of `holon::stabalign` for the STAB-ALIGN campaign (`conformance/rank/STAB_ALIGN_AMENDMENT_2.md`).
//! Run through `cargo run --release -p holon --bin holon-stabalign -- <command> ...` under the scheduler.
//!
//! Commands (all output is plain lines; ledger lines are JSON objects):
//!   orbits N MAXDEG AFFINE        orbits of AGL(N,2) (or GL) on RM(MAXDEG,N)/RM(2,N), canonical reps
//!   burnside N                    Burnside orbit count of GL(N,2) on trivectors
//!   check N M1,M2,...             alignment check of the phase state with the given ANF monomials (bitmasks)
//!   checkpacked N PACKED [i k]    the same for the trivector with the packed word PACKED (n = 7 cubic order)
//!   n7reps K SAMPLES SEED         search n = 7 trivector orbit representatives
//!   plantsearch N COUNT SEED AMP  random real states with integer amplitudes in [-AMP, AMP], report the violators

use holon::stabalign::*;
use std::time::Instant;

fn fr(x: (u128, u128)) -> String {
    format!("{}/{}", x.0, x.1)
}

fn json_line(label: &str, n: usize, a: &Alignment, secs: f64, shard: Option<(usize, usize)>) -> String {
    let mut s = String::new();
    s.push_str(&format!("{{\"label\":\"{}\",\"n\":{},\"norm\":{},\"F\":\"{}/{}\",\"verdict\":\"{}\",", label, n, a.norm, a.p, a.q, if a.aligned { "ALIGNED" } else { "VIOLATED" }));
    if let Some((i, k)) = shard {
        s.push_str(&format!("\"shard\":\"{}/{}\",", i, k));
    }
    s.push_str("\"ranks\":[");
    for (i, rm) in a.ranks.iter().enumerate() {
        if i > 0 {
            s.push(',');
        }
        s.push_str(&format!(
            "{{\"r\":{},\"A\":{},\"overlap\":\"{}\",\"margin2\":\"{}\",\"gens\":{:?},\"s\":{}}}",
            rm.r,
            rm.a,
            format!("{}/{}", rm.a, (1u128 << rm.r) * a.norm as u128),
            fr(a.margin2[i]),
            rm.gens,
            rm.s
        ));
    }
    s.push_str(&format!("],\"nodes\":{:?},\"violated\":{:?},\"secs\":{:.2}}}", a.nodes, a.violated, secs));
    s
}

struct LedgerLine {
    i: usize,
    k: usize,
    secs: f64,
    a: Vec<i64>,
    w: Vec<(Vec<u32>, u32)>,
}

fn read_ledger(path: &str, packed: u64) -> Vec<LedgerLine> {
    let Ok(txt) = std::fs::read_to_string(path) else { return vec![] };
    let mut out = vec![];
    for line in txt.lines() {
        let f: Vec<&str> = line.split('\t').collect();
        if f.len() != 6 || f[0].parse::<u64>().ok() != Some(packed) {
            continue;
        }
        let w = f[5]
            .split(';')
            .map(|s| {
                if s == "-" {
                    (vec![], 0)
                } else {
                    let (g, sg) = s.rsplit_once(':').unwrap();
                    let g = g.trim_matches(|c| c == '[' || c == ']');
                    (g.split(',').filter(|x| !x.is_empty()).map(|x| x.parse().unwrap()).collect(), sg.parse().unwrap())
                }
            })
            .collect();
        out.push(LedgerLine { i: f[1].parse().unwrap(), k: f[2].parse().unwrap(), secs: f[3].parse().unwrap(), a: f[4].split(',').map(|x| x.parse().unwrap()).collect(), w });
    }
    out
}

fn main() {
    let args: Vec<String> = std::env::args().collect();
    let cmd = args.get(1).map(|s| s.as_str()).unwrap_or("");
    match cmd {
        "orbits" => {
            let n: usize = args[2].parse().unwrap();
            let md: u32 = args[3].parse().unwrap();
            let aff = args[4] == "1";
            let t0 = Instant::now();
            let o = cubic_orbits(n, md, aff);
            for (i, orb) in o.iter().enumerate() {
                println!("orbit {} rep_packed {} size {} monos {:?}", i, orb.rep, orb.size, orb.monos);
            }
            println!("orbits {} total {} secs {:.2}", o.len(), o.iter().map(|x| x.size).sum::<u64>(), t0.elapsed().as_secs_f64());
        }
        "burnside" => {
            let n: usize = args[2].parse().unwrap();
            let (c, o, ok) = burnside_wedge3(n);
            println!("n {} classes {} orbits {} class_equation {}", n, c, o, ok);
        }
        "check" | "checkpacked" => {
            let n: usize = args[2].parse().unwrap();
            let monos: Vec<u32> = if cmd == "check" {
                if args[3].is_empty() || args[3] == "-" {
                    vec![]
                } else {
                    args[3].split(',').map(|s| s.parse().unwrap()).collect()
                }
            } else {
                let packed: u64 = args[3].parse().unwrap();
                let tm = trivector_monos(n);
                (0..tm.len()).filter(|&i| (packed >> i) & 1 == 1).map(|i| tm[i]).collect()
            };
            let shard = if args.len() >= 6 { Some((args[4].parse().unwrap(), args[5].parse().unwrap())) } else { None };
            let seed: Option<Vec<i64>> = std::env::var("STABALIGN_SEED").ok().map(|s| s.split(',').map(|x| x.parse().unwrap()).collect());
            let t0 = Instant::now();
            let a = check_phase(n, &tt_from_monomials(n, &monos), &Opts { shard, seed, ..Opts::default() });
            let secs = t0.elapsed().as_secs_f64();
            println!("{}", json_line(&format!("{:?}", monos), n, &a, secs, shard));
        }
        "n7reps" => {
            let n = 7usize;
            let kmax: usize = args[2].parse().unwrap();
            let samples: u64 = args[3].parse().unwrap();
            let mut seed: u64 = args[4].parse().unwrap();
            let mut table: std::collections::BTreeMap<Vec<u32>, u64> = std::collections::BTreeMap::new();
            let mut consider = |t: u64, table: &mut std::collections::BTreeMap<Vec<u32>, u64>| {
                let inv = trivector_invariant(n, t);
                let e = table.entry(inv).or_insert(t);
                if t < *e {
                    *e = t;
                }
            };
            consider(0, &mut table);
            // every sum of at most kmax of the 35 monomials
            fn rec(start: usize, left: usize, cur: u64, f: &mut dyn FnMut(u64)) {
                if cur != 0 {
                    f(cur);
                }
                if left == 0 {
                    return;
                }
                for i in start..35 {
                    rec(i + 1, left - 1, cur | (1 << i), f);
                }
            }
            let t0 = Instant::now();
            rec(0, kmax, 0, &mut |t| consider(t, &mut table));
            println!("after sums of <= {} monomials: {} invariants ({:.1}s)", kmax, table.len(), t0.elapsed().as_secs_f64());
            for _ in 0..samples {
                seed = seed.wrapping_mul(6364136223846793005).wrapping_add(1442695040888963407);
                let t = (seed >> 20) & ((1u64 << 35) - 1);
                consider(t, &mut table);
            }
            println!("after {} random: {} invariants ({:.1}s)", samples, table.len(), t0.elapsed().as_secs_f64());
            for (inv, t) in &table {
                println!("inv {:?} least_packed {}", inv, t);
            }
        }
        "plants" => {
            // plants N SEED SECONDS AMP: hill-climb on max_r rho_r^2 over integer vectors until one is VIOLATED
            let n: usize = args[2].parse().unwrap();
            let mut seed: u64 = args[3].parse().unwrap();
            let secs: f64 = args[4].parse().unwrap();
            let amp: i64 = args[5].parse().unwrap();
            let mut rnd = move || {
                seed = seed.wrapping_mul(6364136223846793005).wrapping_add(1442695040888963407);
                seed >> 33
            };
            let dim = 1usize << n;
            let score = |a: &Alignment| -> f64 {
                (0..n).map(|r| a.margin2[r].0 as f64 / a.margin2[r].1 as f64).fold(0.0, f64::max)
            };
            let t0 = Instant::now();
            let mut evals = 0u64;
            let mut best_v: Vec<i64> = (0..dim).map(|_| (rnd() % (2 * amp as u64 + 1)) as i64 - amp).collect();
            let mut best_s = -1.0f64;
            let mut found = false;
            while t0.elapsed().as_secs_f64() < secs && !found {
                let mut v = best_v.clone();
                if best_s >= 0.0 {
                    for _ in 0..1 + rnd() % 2 {
                        let i = (rnd() as usize) % dim;
                        v[i] = (rnd() % (2 * amp as u64 + 1)) as i64 - amp;
                    }
                }
                if v.iter().all(|&x| x == 0) {
                    continue;
                }
                let a = check_vector(n, &v, &Opts::default());
                evals += 1;
                let s = score(&a);
                if !a.aligned {
                    println!("VIOLATED n={} v={:?} F={}/{} violated_ranks={:?} margin2={:?} evals={}", n, v, a.p, a.q, a.violated, a.violated.iter().map(|&r| fr(a.margin2[r])).collect::<Vec<_>>(), evals);
                    for &r in &a.violated {
                        println!("  r={} A={} gens={:?} s={}", r, a.ranks[r].a, a.ranks[r].gens, a.ranks[r].s);
                    }
                    found = true;
                    break;
                }
                if s > best_s {
                    best_s = s;
                    best_v = v;
                }
            }
            println!("plants n={} evals={} best_score={:.4} found={} secs={:.1}", n, evals, best_s, found, t0.elapsed().as_secs_f64());
        }
        "n7shard" => {
            // n7shard LEDGER PACKED K : run the lowest unfinished shard of orbit PACKED at K shards, seeded by the
            // maxima already in the ledger for that orbit, and append one tab-separated line to the ledger.
            let ledger = &args[2];
            let packed: u64 = args[3].parse().unwrap();
            let k: usize = args[4].parse().unwrap();
            let n = 7usize;
            let done = read_ledger(ledger, packed);
            let mut finished = vec![false; k];
            for l in &done {
                // a line of shard (i, kk) covers every (j, k) with j % kk == i when kk divides k
                if k % l.k == 0 {
                    for j in 0..k {
                        if j % l.k == l.i {
                            finished[j] = true;
                        }
                    }
                }
            }
            let Some(i) = (0..k).find(|&j| !finished[j]) else {
                println!("orbit {} k {}: all shards finished", packed, k);
                return;
            };
            let mut seed = vec![0i64; n + 1];
            for l in &done {
                for r in 0..=n {
                    seed[r] = seed[r].max(l.a[r]);
                }
            }
            let tm = trivector_monos(n);
            let monos: Vec<u32> = (0..tm.len()).filter(|&b| (packed >> b) & 1 == 1).map(|b| tm[b]).collect();
            let t0 = Instant::now();
            let raw = max_overlaps(n, &phase_vector(&tt_from_monomials(n, &monos)), &Opts { shard: Some((i, k)), seed: Some(seed.clone()), ..Opts::default() });
            let secs = t0.elapsed().as_secs_f64();
            let a: Vec<String> = raw.ranks.iter().map(|r| r.a.to_string()).collect();
            let w: Vec<String> = raw.ranks.iter().map(|r| if r.gens.is_empty() { "-".to_string() } else { format!("{:?}:{}", r.gens, r.s).replace(' ', "") }).collect();
            let line = format!("{}\t{}\t{}\t{:.2}\t{}\t{}\n", packed, i, k, secs, a.join(","), w.join(";"));
            use std::io::Write;
            std::fs::OpenOptions::new().create(true).append(true).open(ledger).unwrap().write_all(line.as_bytes()).unwrap();
            print!("{}", line);
        }
        "n7merge" => {
            // n7merge LEDGER PACKED K : coverage of the orbit's K shards and, when complete, the exact verdict
            let ledger = &args[2];
            let packed: u64 = args[3].parse().unwrap();
            let k: usize = args[4].parse().unwrap();
            let n = 7usize;
            let done = read_ledger(ledger, packed);
            let mut cov = vec![false; k];
            for l in &done {
                if k % l.k == 0 {
                    for j in 0..k {
                        if j % l.k == l.i {
                            cov[j] = true;
                        }
                    }
                }
            }
            let ndone = cov.iter().filter(|&&c| c).count();
            let mut best = vec![0i64; n + 1];
            let mut wit: Vec<(Vec<u32>, u32)> = vec![(vec![], 0); n + 1];
            for l in &done {
                for r in 0..=n {
                    if l.a[r] > best[r] {
                        best[r] = l.a[r];
                        wit[r] = l.w[r].clone();
                    }
                }
            }
            let secs: f64 = done.iter().map(|l| l.secs).sum();
            let raw = Raw {
                n,
                norm: 128,
                ranks: (0..=n).map(|r| RankMax { r, a: best[r], gens: wit[r].0.clone(), s: wit[r].1 }).collect(),
                nodes: vec![0; n + 1],
            };
            let a = verdict(&raw);
            let neg = verdict_with(&raw, Bound::NoRankFactor);
            println!("plant P-NEG at n = 7 on orbit {}: {} (flagged ranks {:?})", packed, if neg.aligned { "BLIND" } else { "fires" }, neg.violated);
            println!(
                "orbit {} shards {}/{} compute_secs {:.1} F {}/{} {} violated {:?} A {:?} margin2 {:?}",
                packed,
                ndone,
                k,
                secs,
                a.p,
                a.q,
                if ndone < k { "PARTIAL(no verdict)" } else if a.aligned { "ALIGNED" } else { "VIOLATED" },
                a.violated,
                best,
                a.margin2.iter().map(|&m| fr(m)).collect::<Vec<_>>()
            );
        }
        "plantsearch" => {
            let n: usize = args[2].parse().unwrap();
            let count: u64 = args[3].parse().unwrap();
            let mut seed: u64 = args[4].parse().unwrap();
            let amp: i64 = args[5].parse().unwrap();
            let mut found = 0;
            for it in 0..count {
                let v: Vec<i64> = (0..1usize << n)
                    .map(|_| {
                        seed = seed.wrapping_mul(6364136223846793005).wrapping_add(1442695040888963407);
                        ((seed >> 33) % (2 * amp as u64 + 1)) as i64 - amp
                    })
                    .collect();
                if v.iter().all(|&x| x == 0) {
                    continue;
                }
                let a = check_vector(n, &v, &Opts::default());
                if !a.aligned {
                    found += 1;
                    let worst = a.violated.iter().map(|&r| (r, a.margin2[r])).collect::<Vec<_>>();
                    println!("VIOLATED it {} v {:?} F {}/{} violated {:?}", it, v, a.p, a.q, worst);
                }
            }
            println!("tried {} found {}", count, found);
        }
        _ => {
            eprintln!("unknown command");
            std::process::exit(2);
        }
    }
}
