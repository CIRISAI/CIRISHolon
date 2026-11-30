//! STABFID-6B's driver and verifier of record (`conformance/rank/STABFID6B_PREREG.md`).
//!
//! ```text
//! stabfid6b_verify gates                         G1, G2, G3 cross-check, G4, G8, PB1 (certification), PB2, PB3
//! stabfid6b_verify g5-n1                         G5 (n1): the full pipeline at n = 1
//! stabfid6b_verify g5 --g6-closed [--c-search N] G5 (a), (b), (c) on the planted centres
//! stabfid6b_verify pb1-power --g6-closed         a start AT each planted centre stays a hit
//! stabfid6b_verify ladder --g6-closed --rung R --centre C [--from J --to J] [--budget-s S] [--out FILE]
//!                                                G7: the polished Haar starts of one (rung, centre); resumable
//! stabfid6b_verify ladder-summary [--out FILE]   the ladder's table, pass rule and covered fraction
//! stabfid6b_verify staked --lead-authorized-run [--from I --to I] [--budget-s S]
//!                                                THE STAKED SEARCH. Refuses without the flag: it is the lead's to give.
//! stabfid6b_verify verify FILE                   G10: certify the vectors of FILE ({"name":..,"v":[[re,im],..]} per line)
//! ```
//! Exit status is nonzero when any verdict fails. Every verdict is an exact integer comparison.
use holon::stabalign::{check_complex, Opts};
use holon::stabfid::*;
use holon::stabfid_min::*;
use std::io::Write;
use std::process::exit;
use std::time::Instant;

const FLOOR_NUM: u128 = 23_636;
const FLOOR_DEN: u128 = 100_000;
/// rung thresholds `t = num/den`
const RUNGS: [(&str, u128, u128); 5] = [("0.20", 1, 5), ("0.23", 23, 100), ("0.24", 6, 25), ("0.245", 49, 200), ("0.2475", 99, 400)];
const LADDER_OUT: &str = "../conformance/rank/stabfid6b_ladder_raw.jsonl";
const STAKED_OUT: &str = "../conformance/rank/stabfid6b_raw.jsonl";

fn frac(f: (u128, u128)) -> String {
    format!("{}/{}", f.0, f.1)
}
fn dec(f: (u128, u128)) -> f64 {
    f.0 as f64 / f.1 as f64
}
fn arg(a: &[String], key: &str) -> Option<String> {
    a.iter().position(|s| s == key).and_then(|i| a.get(i + 1)).cloned()
}
fn flag(a: &[String], key: &str) -> bool {
    a.iter().any(|s| s == key)
}
fn centre_seed(r: usize, c: usize) -> u64 {
    100_001 + 8 * r as u64 + c as u64
}
fn centre_vec(r: usize, c: usize) -> Vec<Zi> {
    round_zi(&haar_state(centre_seed(r, c), 16), 20)
}
fn start_seed(r: usize, c: usize, j: usize) -> u64 {
    200_001 + 1024 * (8 * r as u64 + c as u64) + j as u64
}

struct Verdicts {
    ok: bool,
}
impl Verdicts {
    fn line(&mut self, id: &str, pass: bool, text: String) {
        self.ok &= pass;
        println!("{id} {} {text}", if pass { "PASS" } else { "FAIL" });
    }
}

fn face_power4(bits: u32) -> Vec<Zi> {
    let c = ((1.0 + 1.0 / 3f64.sqrt()) / 2.0).sqrt();
    let s = ((1.0 - 1.0 / 3f64.sqrt()) / 2.0).sqrt();
    let w = std::f64::consts::FRAC_PI_4;
    let amp = [(c, 0.0), (s * w.cos(), s * w.sin())];
    let mut v = vec![0.0; 32];
    for x in 0..16usize {
        let (mut re, mut im) = (1.0f64, 0.0f64);
        for q in 0..4 {
            let (a, b) = amp[(x >> q) & 1];
            let (r2, i2) = (re * a - im * b, re * b + im * a);
            re = r2;
            im = i2;
        }
        v[x] = re;
        v[16 + x] = im;
    }
    round_zi(&v, bits)
}

fn gates() -> bool {
    let mut vd = Verdicts { ok: true };
    let t0 = Instant::now();
    let a = enumerate_a(4);
    let b = enumerate_b(4);
    // ---- G2
    let eq = tables_equal_mod_phase(&a, &b);
    vd.line("G2", a.len() == 36_720 && b.len() == 36_720 && eq, format!("count A = {} count B = {} |S_4| = 36720; sets equal modulo global phase = {eq}", a.len(), b.len()));
    // ---- PB2: one state dropped from A
    {
        let mut keep = vec![true; a.len()];
        keep[18_000] = false;
        let ad = a.filter(&keep);
        let count_fires = ad.len() != b.len();
        let set_fires = !tables_equal_mod_phase(&ad, &b);
        vd.line("PB2", count_fires && set_fires, format!("one state dropped from A: count check fires = {count_fires}, set-equality check fires = {set_fires} (PB2 fails iff both fail to fire)"));
    }
    // ---- G1
    let exhaustive = Opts { prune: false, ..Default::default() };
    let counts: Vec<usize> = (1..=4).map(|r| isotropic_subspaces(4, r).len() << r).collect();
    let total: usize = counts.iter().sum();
    vd.line("G1.count", counts == vec![510, 21_420, 91_800, 36_720] && total == 150_450, format!("projectors by rank 2^3..2^0 = {:?} total {}", counts, total));
    let mut states: Vec<(String, Vec<Zi>)> = vec![];
    for k in 1..=64u64 {
        states.push((format!("haar{}", 900_000 + k), round_zi(&haar_state(900_000 + k, 16), 10)));
    }
    for (i, &(s, aa)) in rb1_params().iter().enumerate() {
        states.push((format!("rb1(s={s},a={aa})"), round_zi(&rb1_state(s, aa), 10)));
        let _ = i;
    }
    let (mut all11, mut allfloor, mut agree_ab, mut agree_proj, mut all_visited) = (true, true, true, true, true);
    let mut minf0 = (1u128, 0u128);
    let mut minname = String::new();
    for (name, v) in &states {
        let al = check_complex(4, v, &exhaustive);
        let visited: usize = (1..=4).map(|r| (al.nodes[r] as usize) << r).sum();
        all_visited &= visited == 150_450;
        let l11 = !al.violated.iter().any(|r| (1..=3).contains(r));
        let fl = al.p * FLOOR_DEN >= FLOOR_NUM * al.q;
        all11 &= l11;
        allfloor &= fl;
        if !l11 || !fl {
            println!("  G1 violation: {name}: violated ranks r = {:?} (m = 4 - r), F_0 = {}/{}", al.violated, al.p, al.q);
        }
        let (fa, _) = max_fidelity(v, &a);
        let (fb, _) = max_fidelity(v, &b);
        agree_ab &= fa == fb;
        agree_proj &= reduce(al.p, al.q) == fa;
        // min F_0 over the set (display)
        if minf0.1 == 0 || fa.0 * minf0.1 < minf0.0 * fa.1 {
            minf0 = fa;
            minname = name.clone();
        }
    }
    vd.line("G1", all11 && allfloor && all_visited, format!("{} states ({} Haar-complex + {} R-B1), all 150,450 projectors each (visited on every state: {all_visited}): F_m <= F_0 for m = 1,2,3 on every state = {all11}; F_0 >= 23636/100000 on every state = {allfloor}; lowest F_0 {:.6} ({})", states.len(), 64, states.len() - 64, dec(minf0), minname));
    vd.line("G3.cross", agree_ab && agree_proj, format!("F_0 by enumeration A = by enumeration B = by the projector route on all {} states: {}", states.len(), agree_ab && agree_proj));
    // ---- G4 / PB3
    for bits in [20u32, 16] {
        let v = face_power4(bits);
        let (fa, _) = max_fidelity(&v, &a);
        let (fb, _) = max_fidelity(&v, &b);
        let want = (7.0 + 4.0 * 3f64.sqrt()) / 36.0;
        let near = (dec(fa) - want).abs() < 1e-4;
        let cert = certified_below_quarter(&v, &a) || certified_below_quarter(&v, &b);
        vd.line(&format!("G4a.{bits}"), !cert && near && fa == fb, format!("|F>^4 rounded at 2^{bits}: F = {} = {:.8} vs ((3+sqrt3)/6)^4 = {:.8}; certified below 1/4 = {cert} (PB3 fails iff true)", frac(fa), dec(fa), want));
    }
    {
        let mut z = vec![(0i64, 0i64); 16];
        z[0] = (1 << 20, 0);
        let (fa, _) = max_fidelity(&z, &a);
        let cert = certified_below_quarter(&z, &a) || certified_below_quarter(&z, &b);
        vd.line("G4b", fa == (1, 1) && !cert, format!("stabilizer state |0000>: F = {}; certified below 1/4 = {cert}", frac(fa)));
    }
    // ---- G8, PB1 (certification half), PB1-verifier, and the planted counts
    let mut g8 = true;
    let mut pb1 = true;
    let mut pbv = true;
    let mut cnt_ok = true;
    for (r, &(name, tn, td)) in RUNGS.iter().enumerate() {
        let mut removed_list = vec![];
        for c in 0..8 {
            let v = centre_vec(r, c);
            let full_a = !certified_below_quarter(&v, &a);
            let full_b = !certified_below_quarter(&v, &b);
            g8 &= full_a && full_b;
            let (ka, rem_a) = planted_reduction(&a, &v, tn, td);
            let (kb, rem_b) = planted_reduction(&b, &v, tn, td);
            cnt_ok &= rem_a == rem_b;
            let ra = a.filter(&ka);
            let rb = b.filter(&kb);
            let red_a = certified_below_quarter(&v, &ra);
            let red_b = certified_below_quarter(&v, &rb);
            let below_t_a = certified_below(&v, &ra, tn, td);
            pb1 &= red_a && red_b && below_t_a;
            // the full-set verifier must REJECT the reduced-set certificate as an artefact
            pbv &= red_a && red_b && full_a && full_b;
            let (f_full, _) = max_fidelity(&v, &a);
            let (f_red, _) = max_fidelity(&v, &ra);
            removed_list.push(rem_a);
            println!("  centre rung {name} c{c} seed {}: removed {} (A) {} (B); F_full = {:.6}; F_red = {:.6}; reduced certifies below 1/4 (A,B) = ({red_a},{red_b}); full set certifies NOT below 1/4 (A,B) = ({full_a},{full_b})", centre_seed(r, c), rem_a, rem_b, dec(f_full), dec(f_red));
        }
        println!("  rung {name}: removed counts per centre {:?} (expected about {})", removed_list, (36_720.0 * (1.0 - tn as f64 / td as f64).powi(15)).round());
    }
    vd.line("G8", g8, format!("all 40 centres certified NOT below 1/4 against the full 36,720 set, both enumerations: {g8}"));
    vd.line("PB1", pb1 && cnt_ok, format!("every centre certified below 1/4 on its reduced set by both enumerations (and below its own rung t): {pb1}; removed counts agree across enumerations: {cnt_ok}"));
    vd.line("PB1-verifier", pbv, format!("the full-set verifier rejects every reduced-set certificate as an artefact: {pbv}"));
    println!("gates elapsed {:.1}s", t0.elapsed().as_secs_f64());
    vd.ok
}

fn g5_n1() -> bool {
    let mut vd = Verdicts { ok: true };
    let t = enumerate_a(1);
    let obj = Obj::new(&t);
    let cfg = Cfg::frozen();
    let want = (3.0 + 3f64.sqrt()) / 6.0;
    let mut worst = 0.0f64;
    let mut exits = vec![];
    for seed in 1..=64u64 {
        let r = minimise(&obj, &haar_state(seed, 2), &cfg);
        worst = worst.max((r.f - want).abs());
        exits.push(r.exit.name());
    }
    let conv = exits.iter().filter(|&&e| e == "converged").count();
    let stal = exits.iter().filter(|&&e| e == "stalled").count();
    vd.line("G5.n1", worst < 1e-9, format!("full pipeline at n = 1, 64 Haar starts: worst |F - (3+sqrt3)/6| = {worst:.3e} (bar 1e-9); exits converged {conv}, stalled {stal}, other {}", 64 - conv - stal));
    vd.ok
}

/// One planted objective: the reduced tables and the centre.
struct Planted {
    centre: Vec<Zi>,
    ra: StabTable,
    rb: StabTable,
    removed: usize,
}
fn planted_of(a: &StabTable, b: &StabTable, centre: Vec<Zi>, tn: u128, td: u128) -> Planted {
    let (ka, removed) = planted_reduction(a, &centre, tn, td);
    let (kb, _) = planted_reduction(b, &centre, tn, td);
    Planted { centre, ra: a.filter(&ka), rb: b.filter(&kb), removed }
}

fn near_active_at(obj: &Obj, phi: &[f64], tol: f64) -> (f64, usize) {
    let mut p = vec![0.0; obj.m];
    obj.overlaps(phi, &mut p);
    let f = p.iter().cloned().fold(0.0, f64::max);
    (f, p.iter().filter(|&&x| x >= f - tol).count())
}

fn g5(a: &StabTable, b: &StabTable, args: &[String]) -> bool {
    let mut vd = Verdicts { ok: true };
    let cfg = Cfg::frozen();
    // (a) perturbed start on every one of the 40 centres, (b) idempotence
    let (mut ok_a, mut ok_b) = (true, true);
    let (mut worst_a, mut worst_b) = (f64::MIN, f64::MIN);
    for (r, &(_, tn, td)) in RUNGS.iter().enumerate() {
        for c in 0..8 {
            let pl = planted_of(a, b, centre_vec(r, c), tn, td);
            let obj = Obj::new(&pl.ra);
            let phi0 = zi_to_f64(&pl.centre);
            let f0 = obj.max_p(&phi0);
            let start = tangent_perturb(&phi0, 500_001 + (8 * r + c) as u64, 0.02);
            let res = polish(&obj, &start, cfg.mu0, &cfg);
            let slack = res.f - (f0 + 1e-4);
            worst_a = worst_a.max(slack);
            let pass_a = res.f <= f0 + 1e-4;
            ok_a &= pass_a;
            // (b) idempotence: re-run from the output with mu0 x 10 and x 0.1
            let mut pass_b = true;
            for mult in [10.0, 0.1] {
                let again = polish(&obj, &res.phi, cfg.mu0 * mult, &cfg);
                let drop = res.f - again.f;
                worst_b = worst_b.max(drop - 1e-4);
                pass_b &= drop <= 1e-4;
            }
            ok_b &= pass_b;
            println!("  G5 rung {} c{c}: F_red(phi0) = {:.9}; perturbed start polished to {:.9} ({}, accepted {}, steps {}, near-active {}, cap-bound {}); (a) {pass_a}; (b) {pass_b}", RUNGS[r].0, f0, res.f, res.exit.name(), res.accepted, res.steps, res.near_active, res.cap_bound);
        }
    }
    vd.line("G5a", ok_a, format!("perturbed start (norm 0.02, seeds 500001..500040) polishes to F_red <= F_red(phi0) + 1e-4 on all 40 centres: {ok_a} (worst slack {worst_a:.3e})"));
    vd.line("G5b", ok_b, format!("idempotence (mu0 x 10 and x 0.1) lowers the maximum by at most 1e-4 on all 40 centres: {ok_b} (worst excess {worst_b:.3e})"));
    // (c) many exactly-active states
    let search: usize = arg(args, "--c-search").and_then(|s| s.parse().ok()).unwrap_or(900);
    let (tn, td) = (49u128, 200u128);
    let mut shown = false;
    let params = rb1_params();
    for k in 0..search {
        let i = k % 9;
        let (s, aa) = params[i];
        let base = rb1_state(s, aa);
        let img = clifford_image(&base, 4, 300_001 + k as u64, 60);
        let centre = round_zi(&img, 20);
        if certified_below_quarter(&centre, a) {
            println!("  G5c candidate {k} certifies below 1/4 on the FULL set: passed to G10 as a candidate, skipped here");
            continue;
        }
        let pl = planted_of(a, b, centre, tn, td);
        let obj = Obj::new(&pl.ra);
        let phi0 = zi_to_f64(&pl.centre);
        let (f0, near) = near_active_at(&obj, &phi0, 1e-3);
        if near > 128 {
            let start = tangent_perturb(&phi0, 500_101 + k as u64, 0.02);
            let res = polish(&obj, &start, cfg.mu0, &cfg);
            let pass = res.f <= f0 + 1e-4;
            vd.line("G5c", pass, format!("valid plant: R-B1 state (s={s}, a={aa}), Clifford seed {}, rung 0.245: {} states removed; {near} states within 1e-3 of the reduced maximum {f0:.9} at the hole (> 128); perturbed start polished to {:.9} ({}, near-active {}, cap-bound {}); required <= F_red(phi0) + 1e-4: {pass}", 300_001 + k as u64, pl.removed, res.f, res.exit.name(), res.near_active, res.cap_bound));
            shown = true;
            break;
        }
    }
    if !shown {
        println!("G5c NOT SHOWN: no R-B1 Clifford image in the first {search} (seed order) has more than 128 states within 1e-3 of the reduced maximum at rung 0.245; B3's wording adds \"the polish is not shown on holes with many near-active states\"");
    }
    vd.ok
}

fn pb1_power(a: &StabTable, b: &StabTable) -> bool {
    let mut vd = Verdicts { ok: true };
    let cfg = Cfg::frozen();
    let mut hits = 0;
    for (r, &(_, tn, td)) in RUNGS.iter().enumerate() {
        for c in 0..8 {
            let pl = planted_of(a, b, centre_vec(r, c), tn, td);
            let obj = Obj::new(&pl.ra);
            let res = polish(&obj, &zi_to_f64(&pl.centre), cfg.mu0, &cfg);
            let v = round_zi(&res.phi, 20);
            let hit = certified_below_quarter(&v, &pl.ra) && certified_below_quarter(&v, &pl.rb);
            hits += hit as usize;
            println!("  PB1-power rung {} c{c}: start at phi0 -> {:.9} ({}) hit = {hit}", RUNGS[r].0, res.f, res.exit.name());
        }
    }
    vd.line("PB1-power", hits == 40, format!("a start AT phi0 hits on {hits} of 40 centres (fails iff any does not)"));
    vd.ok
}

/// A float as a quoted string with 17 significant digits (the in-tree JSON reader holds integers only).
fn json_f(x: f64) -> String {
    format!("\"{:.16e}\"", x)
}

fn done_set(path: &str) -> std::collections::HashSet<(usize, usize, usize)> {
    let mut s = std::collections::HashSet::new();
    if let Ok(t) = std::fs::read_to_string(path) {
        for l in t.lines() {
            if let Ok(j) = parse_json(l) {
                if let (Some(r), Some(c), Some(jj)) = (j.get("rung_index").and_then(|x| x.num()), j.get("centre").and_then(|x| x.num()), j.get("j").and_then(|x| x.num())) {
                    s.insert((r as usize, c as usize, jj as usize));
                }
            }
        }
    }
    s
}

fn ladder(a: &StabTable, b: &StabTable, args: &[String]) -> bool {
    let r: usize = arg(args, "--rung").and_then(|s| s.parse().ok()).expect("--rung 0..4");
    let c: usize = arg(args, "--centre").and_then(|s| s.parse().ok()).expect("--centre 0..7");
    let from: usize = arg(args, "--from").and_then(|s| s.parse().ok()).unwrap_or(0);
    let to: usize = arg(args, "--to").and_then(|s| s.parse().ok()).unwrap_or(1024);
    let budget: f64 = arg(args, "--budget-s").and_then(|s| s.parse().ok()).unwrap_or(1e18);
    let out = arg(args, "--out").unwrap_or_else(|| LADDER_OUT.to_string());
    let (name, tn, td) = RUNGS[r];
    let t0 = Instant::now();
    let pl = planted_of(a, b, centre_vec(r, c), tn, td);
    let obj = Obj::new(&pl.ra);
    let cfg = Cfg::frozen();
    let done = done_set(&out);
    let mut f = std::fs::OpenOptions::new().create(true).append(true).open(&out).expect("open out");
    let (mut ran, mut hits) = (0, 0);
    for j in from..to {
        if done.contains(&(r, c, j)) {
            continue;
        }
        if t0.elapsed().as_secs_f64() > budget {
            println!("ladder rung {name} c{c}: budget reached at j = {j}; {ran} starts run, {hits} hits; resume with the same command");
            return true;
        }
        let seed = start_seed(r, c, j);
        let res = minimise(&obj, &haar_state(seed, 16), &cfg);
        let v1 = round_zi(&res.phi, 20);
        let v2 = round_zi(&res.phi, 16);
        let (fe, _) = max_fidelity(&v1, &pl.ra);
        let hit = fe.0 * 4 < fe.1 && certified_below_quarter(&v1, &pl.ra) && certified_below_quarter(&v1, &pl.rb);
        let hit2 = if hit { certified_below_quarter(&v2, &pl.ra) && certified_below_quarter(&v2, &pl.rb) } else { false };
        hits += hit as usize;
        ran += 1;
        writeln!(
            f,
            "{{\"rung\":\"{name}\",\"rung_index\":{r},\"centre\":{c},\"j\":{j},\"seed\":{seed},\"family\":\"haar\",\"exit\":\"{}\",\"f\":{},\"near_active\":{},\"cap_bound\":{},\"accepted\":{},\"steps\":{},\"smooth_iters\":{},\"exact_f\":\"{}\",\"hit\":{},\"hit_second_rounding\":{},\"removed\":{}}}",
            res.exit.name(),
            json_f(res.f),
            res.near_active,
            res.cap_bound,
            res.accepted,
            res.steps,
            res.smooth_iters,
            frac(fe),
            hit,
            hit2,
            pl.removed
        )
        .unwrap();
    }
    println!("ladder rung {name} c{c} j in {from}..{to}: {ran} starts run, {hits} hits, {:.1}s", t0.elapsed().as_secs_f64());
    true
}

fn ladder_summary(args: &[String]) -> bool {
    let out = arg(args, "--out").unwrap_or_else(|| LADDER_OUT.to_string());
    let txt = std::fs::read_to_string(&out).unwrap_or_default();
    let mut cell = vec![vec![(0usize, 0usize); 8]; 5]; // (starts, hits)
    let mut exits: std::collections::BTreeMap<String, usize> = Default::default();
    let mut seen = std::collections::HashSet::new();
    let (mut capb, mut step_limit, mut near_max) = (0usize, 0usize, 0usize);
    for l in txt.lines() {
        let j = match parse_json(l) {
            Ok(j) => j,
            Err(_) => continue,
        };
        let r = j.get("rung_index").and_then(|x| x.num()).unwrap() as usize;
        let c = j.get("centre").and_then(|x| x.num()).unwrap() as usize;
        let jj = j.get("j").and_then(|x| x.num()).unwrap() as usize;
        if !seen.insert((r, c, jj)) {
            continue;
        }
        cell[r][c].0 += 1;
        let hit = matches!(j.get("hit"), Some(J::Bool(true)));
        if hit {
            cell[r][c].1 += 1;
        }
        let e = j.get("exit").and_then(|x| x.str()).unwrap_or("?").to_string();
        if e == "step-limit" {
            step_limit += 1;
        }
        *exits.entry(e).or_default() += 1;
        if matches!(j.get("cap_bound"), Some(J::Bool(true))) {
            capb += 1;
        }
        near_max = near_max.max(j.get("near_active").and_then(|x| x.num()).unwrap_or(0) as usize);
    }
    println!("ladder table (starts / hits per centre):");
    let mut pw: Option<&str> = None;
    for (r, &(name, _, _)) in RUNGS.iter().enumerate() {
        let starts: usize = cell[r].iter().map(|x| x.0).sum();
        let hits: usize = cell[r].iter().map(|x| x.1).sum();
        let centres = cell[r].iter().filter(|x| x.1 > 0).count();
        let complete = starts == 8192;
        let pass = hits >= 11 && centres >= 3 && complete;
        let diag = r < 2;
        println!("  rung {name}: starts {starts}/8192, hits {hits}, centres with a hit {centres}, per centre {:?}, {}{}", cell[r].iter().map(|x| x.1).collect::<Vec<_>>(), if pass { "PASS" } else { "FAIL" }, if diag { " (diagnostic: below the proved floor)" } else if !complete { " (INCOMPLETE)" } else { "" });
    }
    // Pw = the SHALLOWEST rung of {0.2475, 0.245, 0.24} that passes: the largest t (the narrowest funnel)
    for r in (2..5).rev() {
        let hits: usize = cell[r].iter().map(|x| x.1).sum();
        let centres = cell[r].iter().filter(|x| x.1 > 0).count();
        let starts: usize = cell[r].iter().map(|x| x.0).sum();
        if hits >= 11 && centres >= 3 && starts == 8192 {
            pw = Some(RUNGS[r].0);
            break;
        }
    }
    println!("Pw = {}", pw.unwrap_or("none"));
    if let Some(p) = pw {
        let t: f64 = p.parse().unwrap();
        println!("covered fraction of the window (Pw - 0.23636)/0.01364 = {:.3}", (t - 0.23636) / 0.01364);
    }
    println!("exits {:?}; cap-bound {capb}; step-limit {step_limit}; max near-active {near_max}", exits);
    true
}

/// The staked search. Refuses without the lead's flag.
fn staked(a: &StabTable, b: &StabTable, args: &[String]) -> bool {
    let from: usize = arg(args, "--from").and_then(|s| s.parse().ok()).unwrap_or(0);
    let to: usize = arg(args, "--to").and_then(|s| s.parse().ok()).unwrap_or(10_825);
    let budget: f64 = arg(args, "--budget-s").and_then(|s| s.parse().ok()).unwrap_or(1e18);
    let out = arg(args, "--out").unwrap_or_else(|| STAKED_OUT.to_string());
    let t0 = Instant::now();
    let obj = Obj::new(a);
    let cfg = Cfg::frozen();
    let mut done = std::collections::HashSet::new();
    if let Ok(t) = std::fs::read_to_string(&out) {
        for l in t.lines() {
            if let Ok(j) = parse_json(l) {
                if let Some(i) = j.get("index").and_then(|x| x.num()) {
                    done.insert(i as usize);
                }
            }
        }
    }
    let mut f = std::fs::OpenOptions::new().create(true).append(true).open(&out).expect("open out");
    for i in from..to.min(10_825) {
        if done.contains(&i) {
            continue;
        }
        if t0.elapsed().as_secs_f64() > budget {
            println!("staked: budget reached at index {i}; resume with the same command");
            return true;
        }
        // global start order: Haar 0..4096, Flat 4096..8192, R-B2 8192..10240, R-B1 10240..10825
        let (family, seed, start, extra): (&str, u64, Vec<f64>, String) = if i < 4096 {
            ("haar", 1 + i as u64, haar_state(1 + i as u64, 16), String::new())
        } else if i < 8192 {
            let s = 8192 + (i - 4096) as u64;
            let (phi, it, fv, gn) = flat_start(s, 4);
            let fp = pauli_fingerprint(&phi, 4);
            let h = fp.iter().fold(1469598103934665603u64, |h, &x| (h ^ x as u64).wrapping_mul(1099511628211));
            ("flat", s, phi, format!(",\"flat_iters\":{it},\"flat_f\":{},\"flat_grad\":{},\"flat_cap\":{},\"fingerprint\":\"{h:016x}\"", json_f(fv), json_f(gn), it >= 2000))
        } else if i < 10_240 {
            let s = 16_384 + (i - 8192) as u64;
            ("rb2", s, rb2_state(s), String::new())
        } else {
            let j = i - 10_240;
            ("rb1", 20_000 + j as u64, rb1_start(j), String::new())
        };
        let res = minimise(&obj, &start, &cfg);
        let v1 = round_zi(&res.phi, 20);
        let v2 = round_zi(&res.phi, 16);
        let (fe, _) = max_fidelity(&v1, a);
        let pre = max_pauli(&res.phi, 4);
        let cand = fe.0 * 4 < fe.1;
        // G10: both roundings certify, on both enumerations
        let cert = cand && certified_below_quarter(&v1, a) && certified_below_quarter(&v1, b) && certified_below_quarter(&v2, a) && certified_below_quarter(&v2, b);
        writeln!(
            f,
            "{{\"index\":{i},\"family\":\"{family}\",\"seed\":{seed},\"exit\":\"{}\",\"f\":{},\"near_active\":{},\"cap_bound\":{},\"accepted\":{},\"steps\":{},\"smooth_iters\":{},\"exact_f\":\"{}\",\"max_pauli\":\"{:.6}\",\"candidate\":{cand},\"certified\":{cert}{extra}}}",
            res.exit.name(),
            json_f(res.f),
            res.near_active,
            res.cap_bound,
            res.accepted,
            res.steps,
            res.smooth_iters,
            frac(fe),
            pre
        )
        .unwrap();
        if cand {
            println!("CANDIDATE at index {i}: exact F = {} certified (two roundings, two enumerations) = {cert}", frac(fe));
        }
    }
    println!("staked: indices {from}..{to} complete, {:.1}s", t0.elapsed().as_secs_f64());
    true
}

/// G10 verifier of record: every line `{"name": .., "v": [[re, im], ...]}`.
fn verify(a: &StabTable, b: &StabTable, path: &str) -> bool {
    let txt = std::fs::read_to_string(path).expect("read file");
    let mut ok = true;
    let mut by_name: std::collections::BTreeMap<String, Vec<bool>> = Default::default();
    for l in txt.lines().filter(|l| l.trim_start().starts_with('{')) {
        let j = parse_json(l).expect("json");
        let name = j.get("name").and_then(|x| x.str()).unwrap_or("?").to_string();
        let v: Vec<Zi> = j
            .get("v")
            .and_then(|x| x.arr())
            .expect("v")
            .iter()
            .map(|e| {
                let p = e.arr().expect("pair");
                (p[0].num().unwrap() as i64, p[1].num().unwrap() as i64)
            })
            .collect();
        assert_eq!(v.len(), 16, "n = 4 vector");
        let (fa, _) = max_fidelity(&v, a);
        let (fb, _) = max_fidelity(&v, b);
        let ca = certified_below_quarter(&v, a);
        let cb = certified_below_quarter(&v, b);
        let agree = fa == fb && ca == cb;
        ok &= agree;
        println!("{name}: F = {} ({:.9}) by A, {} by B; below 1/4: A {ca} B {cb}; enumerations agree = {agree}", frac(fa), dec(fa), frac(fb));
        by_name.entry(name).or_default().push(ca && cb);
    }
    for (name, v) in by_name {
        println!("{name}: VIOLATION (G10) iff every rounding certifies on both enumerations: {}", v.iter().all(|&x| x) && v.len() >= 2);
    }
    ok
}

fn main() {
    let a: Vec<String> = std::env::args().collect();
    let cmd = a.get(1).map(|s| s.as_str()).unwrap_or("");
    let needs_g6 = matches!(cmd, "g5" | "pb1-power" | "ladder");
    if needs_g6 && !flag(&a, "--g6-closed") {
        eprintln!("refused: `{cmd}` is a minimiser run; G6 requires the candidate slot closed and the reader recorded first. Pass --g6-closed only once the lead has said so.");
        exit(2);
    }
    if cmd == "staked" && !flag(&a, "--lead-authorized-run") {
        eprintln!("refused: the staked search is the lead's to start. It has NOT been run.");
        exit(2);
    }
    let ok = match cmd {
        "gates" => gates(),
        "g5-n1" => g5_n1(),
        "g5" => g5(&enumerate_a(4), &enumerate_b(4), &a),
        "pb1-power" => pb1_power(&enumerate_a(4), &enumerate_b(4)),
        "ladder" => ladder(&enumerate_a(4), &enumerate_b(4), &a),
        "ladder-summary" => ladder_summary(&a),
        "staked" => staked(&enumerate_a(4), &enumerate_b(4), &a),
        "verify" => verify(&enumerate_a(4), &enumerate_b(4), &a[2]),
        _ => {
            eprintln!("usage: see the header of examples/stabfid6b_verify.rs");
            exit(64);
        }
    };
    if !ok {
        exit(1);
    }
}
