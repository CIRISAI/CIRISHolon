//! C0 of S5t (`engine/kernel/briefs/CLOCK.md`, brief 2): the referee's own checks of the coarse clock, read
//! before any other S5t test.
//!
//! (a) `pins5t.json` is what this clock computes (the older pin files, written again by the referee that holds
//! the clock, are `kernel5w_ref`'s W0 (a) and W0); (b) replay: the steps a level takes inside one step of the
//! level above, run again with every leaf scrambled but the six the level faces, give the same `h` and the same
//! registers by bits, in `deep` for levels 2 to 6 and in `cool(1/12)` for levels 22 to 25; (c) errors add: two
//! runs of `cool(1/12)`, the second with one composite of each level painted 1 kJ/mol off, never move apart by
//! more than the roundings between two reads; (d) no `abs(h)` reaches `2^53` and no composite's own weight
//! falls below 0 in any script. Beside them: the ledger closes after every call of every script, `move`'s
//! hand-overs hold what they must, `still` is still, `refuse` is the brief's list, the referee's four planted
//! faults are caught, and the referee's own readings of C4 and C5 are printed.
//!
//! ```text
//! cargo test --release -p holon-kernel-ref --test kernel5t_ref -- --nocapture --test-threads=1
//! ```

use holon_kernel_ref::water5::clock::*;
use holon_kernel_ref::water5t::*;

fn release() -> bool {
    !cfg!(debug_assertions)
}

fn kernel_file(name: &str) -> String {
    format!("{}/../../kernel/{name}", env!("CARGO_MANIFEST_DIR"))
}

/// A script's calls made on a new clock, and the `h` every leaf began with.
fn played(name: &str, upto: usize) -> (Clock, i64) {
    let mut c = Clock::new();
    let mut h0 = 0;
    for op in script(name).iter().take(upto) {
        let r = op.run(&mut c);
        if matches!(op, Op::Begin(..)) && r > 0 {
            h0 = c.lev[0].h[0];
        }
    }
    (c, h0)
}

// ---------------------------------------------------------------------------------------------- (a)

#[test]
fn c0a_pins5t_is_what_this_clock_computes() {
    if !release() {
        println!("the pins are the release build's: not written under debug");
        return;
    }
    let path = kernel_file("pins5t.json");
    let before = std::fs::read(&path).unwrap_or_else(|e| panic!("pins5t.json: {e}"));
    let cargo = std::env::var("CARGO").unwrap_or_else(|_| "cargo".to_string());
    let engine = format!("{}/../..", env!("CARGO_MANIFEST_DIR"));
    let out = std::process::Command::new(&cargo)
        .current_dir(&engine)
        .args(["run", "-q", "--release", "-p", "holon-kernel-ref", "--example", "pin5t"])
        .output()
        .expect("cargo runs");
    assert!(out.status.success(), "pin5t fails: {}", String::from_utf8_lossy(&out.stderr));
    let after = std::fs::read(&path).expect("pins5t.json");
    assert!(before == after, "pins5t.json moved when this referee wrote it again");
    println!("C0 (a): pins5t.json, written again, is byte-unchanged ({} bytes)", after.len());
}

// ---------------------------------------------------------------------------------------------- (b)

/// The leaf that faces each side of level `l`'s block, by B3's rule and this file's own arithmetic: for `M`
/// from the level above, the first focus's composite that is not at that edge of its block has its sibling
/// across the side there.
fn facing_rule(focus: &[i64; 3], f: i32, p: i32, l: i32) -> [Option<Cid>; 6] {
    let mut out = [None; 6];
    for (s, o) in out.iter_mut().enumerate() {
        let mut m = if l == f { f + p } else { l + 1 };
        while m <= 26 {
            let pm = p_at(focus, m);
            let a = match s >> 1 {
                0 => pm.x,
                1 => pm.y,
                _ => pm.z,
            }
            .rem_euclid(3);
            if a != if s & 1 == 1 { 2 } else { 0 } {
                *o = Some(pm.across(s));
                break;
            }
            m += 1;
        }
    }
    out
}

/// The steps the level at `slot` takes inside one step of the level above, twice: once as the clock stands and
/// once with every leaf above it scrambled but the six it faces.
fn replay(c: &Clock, slot: usize) -> (bool, i64) {
    let l = c.lev[slot].l;
    let p2 = pow3(2 * c.p);
    let n: i64 = if slot == 0 { p2 } else { p2 * 9i64.pow(slot as u32) };
    let keep = facing_rule(&c.focus, c.f, c.p, l);
    let mut a = c.clone();
    let mut b = c.clone();
    let mut scrambled = 0;
    for k in (slot + 1)..b.lev.len() {
        for i in 0..b.lev[k].cells.len() {
            let id = b.lev[k].cells[i];
            if keep.iter().any(|f| *f == Some(id)) {
                continue;
            }
            b.lev[k].h[i] += 7_777_777_777 * (i as i64 + 3) * (k as i64 + 1);
            scrambled += 1;
        }
    }
    for _ in 0..n {
        a.tick_capped(l);
        b.tick_capped(l);
    }
    let mut same = true;
    for k in 0..=slot {
        same &= a.lev[k].h == b.lev[k].h;
        let lk = a.lev[k].l as usize;
        same &= a.reg[lk] == b.reg[lk];
    }
    assert!(scrambled > 0);
    (same, n)
}

#[test]
fn c0b_a_levels_steps_replay_from_the_block_and_the_six_it_faces() {
    // deep after its nine calls of 729 ticks; cool(1/12) after its first call
    for (name, upto, slots) in [("deep", 13, 0..=4usize), ("cool(1/12)", 4, 0..=3usize)] {
        let (c, _) = played(name, upto);
        for v in &c.lev {
            assert_eq!(c.facing(v.l), facing_rule(&c.focus, c.f, c.p, v.l), "{name}: level {}'s facing leaves", v.l);
        }
        for slot in slots {
            let (same, n) = replay(&c, slot);
            println!("C0 (b): {name}, level {}: {n} ticks replayed, equal by bits {same}", c.lev[slot].l);
            assert!(same, "{name}: level {} does not replay", c.lev[slot].l);
        }
    }
}

#[test]
fn the_facing_leaves_are_the_rules_in_every_mesh_a_script_stands_on() {
    let mut meshes = 0;
    for name in NAMES {
        let mut c = Clock::new();
        for op in script(name) {
            let r = op.run(&mut c);
            if matches!(op, Op::Begin(..) | Op::Place(..)) && r > 0 {
                for v in &c.lev {
                    assert_eq!(c.facing(v.l), facing_rule(&c.focus, c.f, c.p, v.l), "{name}: level {}", v.l);
                }
                meshes += 1;
            }
        }
    }
    println!("the facing leaves are B3's rule's in {meshes} meshes");
}

// ---------------------------------------------------------------------------------------------- (c)

/// `cool(1/12)`'s law, begin and face, with one composite of each level painted `bump` kJ/mol off.
fn cool_begin(bump: bool) -> Clock {
    let (mut c, _) = played("cool(1/12)", 3);
    if bump {
        let u0 = u_of(&EVEN, 303.0);
        for (l, j, d) in [(22, 13, 1.0), (23, 4, -1.0), (24, 22, 1.0), (25, 10, -1.0), (26, 14, 1.0)] {
            assert_eq!(c.c_paint(l, j, u0 + d), 0);
        }
    }
    c
}

/// Two runs of `cool(1/12)`, the second bumped: the distance between them at the end of each call against the
/// call before. Returns whether it never rose above the allowance, and the largest rise in allowances.
fn errors_add(plant: u32, print: bool) -> (bool, f64) {
    let mut a = cool_begin(false);
    let mut b = cool_begin(true);
    a.plant = plant;
    b.plant = plant;
    let d = |a: &Clock, b: &Clock| -> i128 {
        let mut s: i128 = 0;
        for (k, v) in a.lev.iter().enumerate() {
            let g = pow3(3 * (v.l - a.f)) as i128;
            s += g * v.h.iter().zip(&b.lev[k].h).map(|(x, y)| (x - y).abs() as i128).sum::<i128>();
            let l = v.l as usize;
            s += g * (0..6).map(|s| (a.reg[l][s] - b.reg[l][s]).abs() as i128).sum::<i128>();
        }
        s + pow3(3 * (27 - a.f)) as i128 * (0..6).map(|s| (a.wall[s] - b.wall[s]).abs() as i128).sum::<i128>()
    };
    let mut prev = d(&a, &b);
    let d0 = prev;
    let mut ok = true;
    let mut worst = 0.0f64;
    for call in 1..=8 {
        let f0 = a.stats.fluxes;
        let v0 = a.stats.deliveries;
        a.c_tick(6561);
        b.c_tick(6561);
        // three units a flux and 2 D units a delivery, in the finest level's units
        let mut allow: i128 = 0;
        for l in 22..=26usize {
            let g = pow3(3 * (l as i32 - 22)) as i128;
            allow += 3 * g * (a.stats.fluxes[l] - f0[l]) as i128;
            allow += 2 * 27 * g * (a.stats.deliveries[l] - v0[l]) as i128;
        }
        let now = d(&a, &b);
        if now > prev + allow {
            ok = false;
        }
        worst = worst.max((now - prev) as f64 / allow as f64);
        if print {
            println!(
                "C0 (c): call {call}: the distance is {:.9} of the start's; it rose by {} against an allowance of {} ({:.3e} of the start's)",
                now as f64 / d0 as f64,
                now - prev,
                allow,
                allow as f64 / d0 as f64
            );
        }
        prev = now;
    }
    (ok, worst)
}

#[test]
fn c0c_errors_add() {
    let (ok, worst) = errors_add(0, true);
    println!("C0 (c): the largest rise is {worst:.3e} allowances");
    assert!(ok, "two runs of cool(1/12) moved apart by more than the roundings between two reads");
}

// ---------------------------------------------------------------------------------------------- (d), the ledger

#[test]
fn c0d_the_ledger_closes_and_no_h_or_weight_leaves_its_range() {
    let mut reads = 0;
    for name in NAMES {
        let mut c = Clock::new();
        let mut h0 = None;
        for (k, op) in script(name).iter().enumerate() {
            let r = op.run(&mut c);
            if matches!(op, Op::Begin(..)) && r > 0 {
                h0 = Some(c.lev[0].h[0]);
            }
            if let Some(h0) = h0 {
                assert!(ledger_closes(&c, h0), "{name}: the ledger after call {}", k + 1);
                reads += 1;
            }
        }
        if h0.is_some() {
            assert!(c.stats.max_abs_h < 1i64 << 53, "{name}: an h of size {}", c.stats.max_abs_h);
            assert!(c.stats.min_weight >= 0.0, "{name}: a composite's own weight is {}", c.stats.min_weight);
            println!(
                "C0 (d): {name}: the largest |h| is 2^{:.2}, the smallest own weight {:.6}",
                (c.stats.max_abs_h.max(1) as f64).log2(),
                c.stats.min_weight
            );
        }
    }
    println!("the ledger closes to the unit after {reads} calls of {} scripts", NAMES.len());
}

// ---------------------------------------------------------------------------------------------- move, still

/// Every leaf two meshes share holds its `h`.
fn shared_hold(before: &Clock, after: &Clock, what: &str) -> usize {
    let mut shared = 0;
    for v in &after.lev {
        for (i, id) in v.cells.iter().enumerate() {
            if let Some(&(k, ix)) = before.index.get(id) {
                assert_eq!(before.lev[k as usize].h[ix as usize], v.h[i], "{what}: a shared leaf moved");
                shared += 1;
            }
        }
    }
    shared
}

#[test]
fn moves_hand_overs_hold_what_two_meshes_share() {
    let ops = script("move");
    // the calls up to the settle that returns 0; then the two placements with no tick between
    let at = ops.iter().position(|o| *o == Op::Settle).expect("move settles") + 1;
    let (mut c, h0) = played("move", at);
    assert_eq!(c.c_settle(), 0, "every level stands at one time before the hand-over");
    let before = c.clone();
    ops[at].run(&mut c);
    let s1 = shared_hold(&before, &c, "move, handed down");
    let mid = c.clone();
    ops[at + 1].run(&mut c);
    let s2 = shared_hold(&mid, &c, "move, handed up");
    // a composite handed down at the first and handed up at the second holds its h
    let mut round = 0;
    for v in &c.lev {
        for (i, id) in v.cells.iter().enumerate() {
            if mid.index.contains_key(id) {
                continue;
            }
            if let Some(&(k, ix)) = before.index.get(id) {
                let refined = mid.index.keys().any(|m| {
                    let mut a = *m;
                    while a.l < id.l {
                        a = a.parent();
                    }
                    m.l < id.l && a == *id
                });
                if refined {
                    assert_eq!(before.lev[k as usize].h[ix as usize], v.h[i], "move: a composite handed down and up moved");
                    round += 1;
                }
            }
        }
    }
    assert!(s1 > 0 && s2 > 0 && round > 0);
    assert!(ledger_closes(&c, h0));
    println!("move: the two placements with no tick between share {s1} and {s2} leaves, each held by bits; {round} composites handed down and up hold their h");
}

#[test]
fn still_is_still() {
    let mut c = Clock::new();
    let mut h0 = None;
    let mut reads = 0;
    for op in script("still") {
        let r = op.run(&mut c);
        if matches!(op, Op::Begin(..)) && r > 0 {
            h0 = Some(c.lev[0].h[0]);
        }
        if let Some(h0) = h0 {
            assert!(c.lev.iter().all(|v| v.h.iter().all(|&h| h == h0)), "still: a leaf moved");
            assert!((2..=26).all(|l| c.rem[l] == 0 && c.reg[l] == [0; 6]), "still: a register or a remainder is not 0");
            reads += 1;
        }
    }
    println!("still: every h is its start's by bits at {reads} reads, and every register and remainder is 0");
}

// ---------------------------------------------------------------------------------------------- refuse

#[test]
fn the_refusals_are_the_briefs_by_hand() {
    // B11's list: each call's return and c_why after it
    let want: [(i64, i32); 27] = [
        (-1, 1),
        (-1, 1),
        (-1, 1),
        (-1, 1),
        (-1, 8),
        (-1, 8),
        (1, 8),
        (-1, 2),
        (-1, 2),
        (-1, 3),
        (-1, 3),
        (-1, 3),
        (-1, 4),
        (-1, 4),
        (-1, 5),
        (-1, 6),
        (-1, 6),
        (469, 6),
        (-1, 7),
        (-1, 7),
        (-1, 6),
        (-1, 7),
        (-1, 7),
        (-1, 7),
        (-1, 2),
        (-1, 3),
        (-1, 7),
    ];
    let ops = script("refuse");
    assert_eq!(ops.len(), want.len());
    let mut c = Clock::new();
    for (k, op) in ops.iter().enumerate() {
        let d0 = c.c_digest();
        let r = op.run(&mut c);
        assert_eq!((r, c.c_why()), want[k], "refuse: call {}", k + 1);
        if r == -1 {
            assert_eq!(c.c_digest(), d0, "refuse: refused call {} changed the digest", k + 1);
        }
    }
    assert_eq!(c.c_refusals(), 25);
    // the three readings of a cell that is no leaf are refused with 0
    let n = c.c_refusals();
    assert_eq!((c.c_h(12, 9), c.c_temp(9, 27), c.c_ice(27, 0)), (0, 0.0, 0.0));
    assert_eq!(c.c_refusals(), n + 3);
    println!("refuse: 27 calls, 25 refused with B11's codes, no refused call changes the digest; 469 leaves");
}

// ---------------------------------------------------------------------------------------------- the referee's planted faults

#[test]
fn the_referees_planted_faults_are_caught() {
    // 1: a side's flux is not put in its register: the ledger does not close
    let (mut c, h0) = played("deep", 4);
    c.plant = 1;
    c.c_tick(729);
    assert!(!ledger_closes(&c, h0), "plant 1 is not caught");
    // 2: a step's K taken 13 times: errors do not add
    let (ok, worst) = errors_add(2, false);
    assert!(!ok, "plant 2 is not caught");
    // 3: a side of the finest level reads the leaf after its facing leaf: the replay is red
    let mut c = Clock::new();
    c.plant = 3;
    for op in script("deep").iter().take(13) {
        op.run(&mut c);
    }
    let (same, _) = replay(&c, 0);
    assert!(!same, "plant 3 is not caught");
    // 4: fo above 1/12 not refused: a composite's own weight falls below 0
    let mut c = Clock::new();
    c.plant = 4;
    c.c_law(EVEN[0], EVEN[1], EVEN[2], EVEN[3], EVEN[4], EVEN[5]);
    assert_eq!(c.c_begin(C1[0], C1[1], C1[2], 22, 1, 0.2, 0.5625, u_of(&EVEN, 303.0)), 131);
    c.c_face(0, 1, u_of(&EVEN, 283.0));
    c.c_tick(81);
    assert!(c.stats.min_weight < 0.0, "plant 4 is not caught");
    println!(
        "the referee's four planted faults are caught: a register not fed (the ledger), K taken 13 times (errors add: a rise of {worst:.3e} allowances), a side reading another leaf (the replay), fo 0.2 not refused (an own weight of {:.4})",
        c.stats.min_weight
    );
}

// ---------------------------------------------------------------------------------------------- C4 and C5 on the referee

/// The mesh's equations in the time `alpha t / a_f^2`, on the clock's own faces.
fn rhs(c: &Clock, u: &[Vec<f64>], du: &mut [Vec<f64>]) {
    for v in du.iter_mut() {
        v.iter_mut().for_each(|x| *x = 0.0);
    }
    for (k, v) in c.lev.iter().enumerate() {
        let r = 1.0 / pow3(2 * (v.l - c.f)) as f64;
        let w: Vec<f64> = u[k].iter().map(|&x| c.w_u(x)).collect();
        for &(i, j, z) in &v.inner {
            let fl = r * (if z { c.kz } else { 1.0 }) * (w[i as usize] - w[j as usize]);
            du[k][i as usize] -= fl;
            du[k][j as usize] += fl;
        }
        for sd in &v.sides {
            let s = sd.s as usize;
            let zf = if s >= 4 { c.kz } else { 1.0 };
            match sd.of {
                Some((sl, ix)) => {
                    let wo = c.w_u(u[sl as usize][ix as usize]);
                    let fl = r * zf * sd.q * (w[sd.i as usize] - wo);
                    du[k][sd.i as usize] -= fl;
                    let m = c.lev[sl as usize].l;
                    du[sl as usize][ix as usize] += fl / pow3(3 * (m - v.l)) as f64;
                }
                None => {
                    if c.face_kind[s] == 1 {
                        du[k][sd.i as usize] -= r * zf * 2.0 * (w[sd.i as usize] - c.w_u(c.face_u[s]));
                    }
                }
            }
        }
    }
}

fn rk4(c: &Clock, u: &mut [Vec<f64>], tau: f64, steps: u64) {
    let dt = tau / steps as f64;
    let zero = || u.iter().map(|v| vec![0.0f64; v.len()]).collect::<Vec<_>>();
    let (mut k1, mut k2, mut k3, mut k4, mut t) = (zero(), zero(), zero(), zero(), zero());
    for _ in 0..steps {
        rhs(c, u, &mut k1);
        for a in 0..u.len() {
            for b in 0..u[a].len() {
                t[a][b] = u[a][b] + 0.5 * dt * k1[a][b];
            }
        }
        rhs(c, &t, &mut k2);
        for a in 0..u.len() {
            for b in 0..u[a].len() {
                t[a][b] = u[a][b] + 0.5 * dt * k2[a][b];
            }
        }
        rhs(c, &t, &mut k3);
        for a in 0..u.len() {
            for b in 0..u[a].len() {
                t[a][b] = u[a][b] + dt * k3[a][b];
            }
        }
        rhs(c, &t, &mut k4);
        for a in 0..u.len() {
            for b in 0..u[a].len() {
                u[a][b] += dt / 6.0 * (k1[a][b] + 2.0 * k2[a][b] + 2.0 * k3[a][b] + k4[a][b]);
            }
        }
    }
}

fn dist(c: &Clock, a: &[Vec<f64>], b: &[Vec<f64>]) -> f64 {
    let mut s = 0.0;
    for (k, v) in c.lev.iter().enumerate() {
        let g = pow3(3 * (v.l - c.f)) as f64;
        s += g * a[k].iter().zip(&b[k]).map(|(x, y)| (x - y).abs()).sum::<f64>();
    }
    s
}

fn state(c: &Clock) -> Vec<Vec<f64>> {
    c.lev.iter().map(|v| v.h.iter().map(|&h| Clock::u_of(h)).collect()).collect()
}

#[test]
fn c4_on_the_referee_each_levels_clock_is_its_laws() {
    if !release() {
        println!("C4's reference takes 839,808 steps of the mesh's equations twice over: not run under debug");
        return;
    }
    let c0 = cool_begin(false);
    let u0 = state(&c0);
    let taus: [f64; 3] = [2.0 * 6561.0 / 12.0, 4.0 * 6561.0 / 12.0, 8.0 * 6561.0 / 12.0];
    // the reference at a quarter of the finest run's tick, and at an eighth
    let reference = |per: f64| -> Vec<Vec<Vec<f64>>> {
        let mut out = Vec::new();
        let mut u = u0.clone();
        let mut done = 0.0f64;
        for &tau in &taus {
            rk4(&c0, &mut u, tau - done, ((tau - done) * per).round() as u64);
            done = tau;
            out.push(u.clone());
        }
        out
    };
    let refs = reference(192.0);
    let refs2 = reference(384.0);
    let mut es = Vec::new();
    for name in ["cool(1/12)", "cool(1/24)", "cool(1/48)"] {
        let mut c = Clock::new();
        let mut e = Vec::new();
        for (k, op) in script(name).iter().enumerate() {
            op.run(&mut c);
            if let Some(r) = [5usize, 7, 11].iter().position(|&x| x == k + 1) {
                e.push(dist(&c, &state(&c), &refs[r]) / dist(&c, &u0, &refs[r]));
            }
        }
        println!("C4 on the referee: {name}: e at the three reads {:.6e} {:.6e} {:.6e}", e[0], e[1], e[2]);
        es.push(e);
    }
    for r in 0..3 {
        let (a, b) = (es[1][r] / es[0][r], es[2][r] / es[1][r]);
        let own = dist(&c0, &refs[r], &refs2[r]) / dist(&c0, &u0, &refs[r]) / es[2][r];
        println!("C4 on the referee: read {}: e(1/24)/e(1/12) {a:.4}, e(1/48)/e(1/24) {b:.4}; the reference against itself at half its step is {own:.3e} of e(1/48)", r + 1);
        assert!(a <= 2.0 / 3.0 && b <= 2.0 / 3.0, "read {}: the error does not fall with the tick", r + 1);
        assert!(own < 1e-3);
    }
}

fn erf(x: f64) -> f64 {
    // the series, for |x| under 3
    let mut term = x;
    let mut sum = x;
    for n in 1..80 {
        term *= -x * x / n as f64;
        sum += term / (2 * n + 1) as f64;
    }
    2.0 / std::f64::consts::PI.sqrt() * sum
}

/// Neumann's root for WATER between a face at 253 K and water at 277 K.
fn neumann() -> f64 {
    let [al_s, al_l, ell, c_s, c_l, _] = WATER;
    let st_s = c_s * 20.0 / ell;
    let st_l = c_l * 4.0 / ell;
    let nu = (al_s / al_l).sqrt();
    let g = |lam: f64| {
        st_s * (-lam * lam).exp() / erf(lam) - st_l / nu * (-(lam * nu) * (lam * nu)).exp() / (1.0 - erf(lam * nu))
            - lam * std::f64::consts::PI.sqrt()
    };
    let (mut lo, mut hi) = (1e-6, 1.0);
    for _ in 0..200 {
        let mid = 0.5 * (lo + hi);
        if g(mid) > 0.0 {
            lo = mid;
        } else {
            hi = mid;
        }
    }
    0.5 * (lo + hi)
}

#[test]
fn c5_on_the_referee_the_front_is_neumanns() {
    let lam = neumann();
    let mut c = Clock::new();
    let mut worst = 0.0f64;
    let mut at = 0;
    let mut reads = 0;
    for op in script("front") {
        let t = op.run(&mut c);
        if !matches!(op, Op::Tick(_)) || t < 512 {
            continue;
        }
        reads += 1;
        let v = &c.lev[0];
        for row in 1..729usize {
            assert!(v.h[row * 27..row * 27 + 27] == v.h[0..27], "front: row {row} differs at tick {t}");
        }
        let ice: f64 = (0..27).map(|jx| c.ice_of(v.h[(13 * 27 + 13) * 27 + jx])).sum();
        let x = 2.0 * lam * (t as f64 / 12.0).sqrt();
        if (ice - x).abs() > worst {
            worst = (ice - x).abs();
            at = t;
        }
    }
    println!("C5 on the referee: lambda {lam:.7}; at {reads} reads the 729 rows are one row; the ice of a row is within {worst:.4} composites of Neumann's (the most at tick {at})");
    assert_eq!(reads, 60);
    assert!(worst <= 0.5);
}
