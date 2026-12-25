//! K0 of S5k (`engine/kernel/briefs/BENCH.md`, brief 8): the referee's own checks of the bench, read before any
//! other S5k test.
//!
//! (a) `pins5k.json` and `src_s5k/9j_table5k.wat` are what this referee computes (the pin files from
//! `pins5.json` to `pins5f.json`, written again by the referee that holds the bench, are `kernel5w_ref`'s W0 (a)
//! and W0, `kernel5t_ref`'s C0 (a) and `kernel5f_ref`'s F0 (a)); (b) the ice table: every bond has squared length
//! 36, every one of the 2,400 bonds carries one hydrogen, every molecule gives two and takes two, and the lean is
//! 0; (c) the column: every constraint holds to SHAKE's bar, every hydrogen's nearest oxygen but its own is its
//! bond's, and no two hydrogens lie on one bond; (d) the hold and the zones: the momentum after a held step, a
//! reset zone's kinetic energy, the heat it counts and the thermometer, each within its rounding; (e) the bins:
//! their counts and their kinetic energy are the molecules'; (f) `refuse` is the brief's list and no refused
//! call moves a digest. Beside them the referee's three planted faults are caught.
//!
//! ```text
//! cargo test --release -p holon-kernel-ref --test kernel5k_ref -- --nocapture --test-threads=1
//! ```

use holon_kernel_ref::nucleus3::fnv_bytes;
use holon_kernel_ref::water5::bench::*;
use holon_kernel_ref::water5::{parse_table_wat, Mirror, Table5, DT5};
use holon_kernel_ref::water5k::*;
use holon_render::tip3p::{ACCEL, K_B};
use std::sync::OnceLock;

const U: f64 = 1.0 / 9_007_199_254_740_992.0; // 2^-53

fn release() -> bool {
    !cfg!(debug_assertions)
}

fn kernel_file(name: &str) -> String {
    format!("{}/../../kernel/{name}", env!("CARGO_MANIFEST_DIR"))
}

fn table() -> &'static Table5 {
    static T: OnceLock<Table5> = OnceLock::new();
    T.get_or_init(|| {
        let text = std::fs::read_to_string(kernel_file("src_s5/9a_table5.wat")).expect("src_s5/9a_table5.wat");
        parse_table_wat(&text).expect("9a_table5.wat parses")
    })
}

// ---------------------------------------------------------------------------------------------- (a)

#[test]
fn k0a_the_pins_are_what_this_referee_computes() {
    if !release() {
        println!("the pins are the release build's: not written under debug");
        return;
    }
    let names = ["pins5k.json", "src_s5k/9j_table5k.wat"];
    let read = || names.iter().map(|n| std::fs::read(kernel_file(n)).unwrap_or_else(|e| panic!("{n}: {e}"))).collect::<Vec<_>>();
    let before = read();
    let cargo = std::env::var("CARGO").unwrap_or_else(|_| "cargo".to_string());
    let engine = format!("{}/../..", env!("CARGO_MANIFEST_DIR"));
    let out = std::process::Command::new(&cargo)
        .current_dir(&engine)
        .args(["run", "-q", "--release", "-p", "holon-kernel-ref", "--example", "pin5k"])
        .output()
        .expect("cargo runs");
    assert!(out.status.success(), "pin5k fails: {}", String::from_utf8_lossy(&out.stderr));
    let after = read();
    for k in 0..names.len() {
        assert!(before[k] == after[k], "{} moved when this referee wrote it again", names[k]);
    }
    println!(
        "K0 (a): pins5k.json and src_s5k/9j_table5k.wat, written again, are byte-unchanged ({} bytes)",
        after.iter().map(|b| b.len()).sum::<usize>()
    );
}

// ---------------------------------------------------------------------------------------------- (b)

/// What is wrong with a table's bytes, read with the bonds of this file's own making: the bonds that carry no
/// hydrogen or two, the molecules that do not give two, and the lean.
fn table_faults(bytes: &[u8]) -> (usize, usize, [i64; 3]) {
    let bonds = ice_bonds();
    let mut gives = vec![[false; 4]; ICE_MOLS];
    let mut bad_mols = 0;
    for m in 0..ICE_MOLS {
        let code = bytes[128 + m] as usize;
        let (k1, k2) = (code & 3, (code >> 2) & 3);
        if k1 >= k2 || code > 15 {
            bad_mols += 1;
            continue;
        }
        gives[m][k1] = true;
        gives[m][k2] = true;
    }
    let (mut bad_bonds, mut lean) = (0, [0i64; 3]);
    for m in 0..ICE_MOLS {
        let (i, j, l, t) = ice_place(m);
        for k in 0..4 {
            let b = bonds[t][k];
            let n = ice_index(
                (i as i32 + b.di).rem_euclid(ICE_A as i32) as usize,
                (j as i32 + b.dj).rem_euclid(ICE_B as i32) as usize,
                (l as i32 + b.dl).rem_euclid(ICE_C as i32) as usize,
                b.t,
            );
            let back = (0..4).find(|&q| {
                let r = bonds[b.t][q];
                r.di == -b.di && r.dj == -b.dj && r.dl == -b.dl && r.t == t
            });
            let back = back.expect("a bond has its way back");
            if gives[m][k] == gives[n][back] {
                bad_bonds += 1;
            }
            if gives[m][k] {
                let v = b.vector(t);
                for c in 0..3 {
                    lean[c] += v[c] as i64;
                }
            }
        }
    }
    // each bond was read from both its ends
    (bad_bonds / 2, bad_mols, lean)
}

#[test]
fn k0b_the_ice_table() {
    let bonds = ice_bonds();
    for t in 0..8 {
        for k in 0..4 {
            assert_eq!(len96(bonds[t][k].vector(t)), 36, "type {t} bond {k}");
            // the table's bytes are the bonds
            let o = 16 * t + 4 * k;
            let b = &ice_table()[o..o + 4];
            assert_eq!((b[0] as i8 as i32, b[1] as i8 as i32, b[2] as i8 as i32, b[3] as usize), (bonds[t][k].di, bonds[t][k].dj, bonds[t][k].dl, bonds[t][k].t));
        }
        // ordered by (dj, dl, di, t')
        for k in 1..4 {
            let key = |b: &Bond| (b.dj, b.dl, b.di, b.t);
            assert!(key(&bonds[t][k - 1]) < key(&bonds[t][k]), "type {t}'s bonds are in order");
        }
    }
    let bytes = ice_table();
    assert_eq!(bytes.len(), KICE_BYTES);
    assert!(bytes[128 + ICE_MOLS..].iter().all(|&b| b == 0), "the table's tail is zero");
    let (bad_bonds, bad_mols, lean) = table_faults(bytes);
    assert_eq!((bad_bonds, bad_mols), (0, 0), "bonds without one hydrogen, molecules that do not give two");
    assert_eq!(lean, [0, 0, 0], "the lean");
    assert_eq!(lean, ice().lean);
    // a planted table: one molecule's code changed to give along a bond its neighbour gives along
    let mut planted = bytes.clone();
    let m = 600;
    let code = planted[128 + m] as usize;
    let (k1, k2) = (code & 3, (code >> 2) & 3);
    let other = (0..4).find(|&k| k != k1 && k != k2).expect("a bond it does not give along");
    let (a, b) = (k1.min(other), k1.max(other));
    planted[128 + m] = (a + 4 * b) as u8;
    let (pb, pm, _) = table_faults(&planted);
    assert!(pb == 2 && pm == 0, "the planted code leaves {pb} bonds wrong: two are expected");
    println!(
        "K0 (b): 32 bonds of squared length 36; 2,400 bonds with one hydrogen each, 1,200 molecules that give two; lean (0, 0, 0) after {} turns kept; hash 0x{:016x}; a planted code leaves two bonds wrong",
        ice().lean_kept,
        fnv_bytes(bytes)
    );
}

// ---------------------------------------------------------------------------------------------- (c)

/// The column's faults after `k_column`: constraints past SHAKE's bar, hydrogens that do not have their bond's
/// oxygen as the nearest oxygen but their own, bonds with two hydrogens, and beside them the hydrogens whose
/// bond leaves the column at one of its two ends (those have no oxygen to be near). The column is read closed
/// along x and y and open along z, as the kernel holds it.
fn column_faults(m: &Mirror, nz: usize, side: f64) -> (usize, usize, usize, usize) {
    let n = m.m_n() as usize;
    let r = m.r5();
    let image = |d: f64| d - side * (d / side).round();
    let dist2 = |a: [f64; 3], b: [f64; 3]| {
        let (x, y, z) = (image(a[0] - b[0]), image(a[1] - b[1]), a[2] - b[2]);
        x * x + y * y + z * z
    };
    let mut bad_cons = 0;
    for q in 0..n {
        for c in 0..m.ncons_of(q) {
            let (a, b, d) = m.con_of(q, c);
            let s = dist2(r[3 * q + a], r[3 * q + b]);
            if !(((d * d) - s).abs() / (d * d) < 1e-12) {
                bad_cons += 1;
            }
        }
    }
    let bonds = ice_bonds();
    let table = ice_table();
    let mut seen = std::collections::BTreeSet::new();
    let (mut bad_h, mut doubled, mut loose) = (0, 0, 0);
    for q in 0..n {
        let t = q % 8;
        let cell = (q / 8) % 15;
        let (i, l, j) = (cell % 5, cell / 5, q / 120);
        let code = table[128 + q] as usize;
        // hydrogen 1 leans to the code's first bond and hydrogen 2 to its second
        for (hk, k) in [(1usize, code & 3), (2usize, (code >> 2) & 3)] {
            let b = bonds[t][k];
            let j2 = j as i32 + b.dj;
            if j2 < 0 || j2 >= nz as i32 {
                loose += 1;
                continue;
            }
            let want = ice_index(
                (i as i32 + b.di).rem_euclid(5) as usize,
                j2 as usize,
                (l as i32 + b.dl).rem_euclid(3) as usize,
                b.t,
            );
            let hpos = r[3 * q + hk];
            let mut best = (f64::INFINITY, usize::MAX);
            for o in 0..n {
                if o != q {
                    let d = dist2(hpos, r[3 * o]);
                    if d < best.0 {
                        best = (d, o);
                    }
                }
            }
            if best.1 != want {
                bad_h += 1;
            }
            if !seen.insert((q.min(want), q.max(want))) {
                doubled += 1;
            }
        }
    }
    (bad_cons, bad_h, doubled, loose)
}

fn column_of(nz: i32, plant: u32) -> Mirror {
    let mut m = Mirror::new_walk(table());
    m.bench.plant = plant;
    m.m_boot();
    m.k_reset();
    let ret = m.k_column(nz, SIDE, RISE, HEAD, fnv_bytes(ice_table()));
    assert_eq!(ret, 1, "k_column({nz})");
    m
}

#[test]
fn k0c_the_column() {
    let mut loose = Vec::new();
    for nz in [2usize, 3, 10] {
        let m = column_of(nz as i32, 0);
        assert_eq!(m.m_n() as usize, 120 * nz);
        assert_eq!(m.scene5(), SCENE_COLUMN);
        assert_eq!(m.m_side().to_bits(), SIDE.to_bits());
        assert_eq!(m.floor5().to_bits(), (0.0 - HEAD).to_bits());
        assert_eq!(m.ceil5().to_bits(), (((nz as f64) * RISE) + HEAD).to_bits());
        assert!(m.v5()[..3 * 120 * nz].iter().all(|v| v.iter().all(|x| x.to_bits() == 0)), "the column is laid at rest");
        let f = column_faults(&m, nz, SIDE);
        assert_eq!((f.0, f.1, f.2), (0, 0, 0), "{nz} cells: constraints past the bar, hydrogens off their bonds, bonds with two");
        // 30 bonds leave the column at each end, and every hydrogen is on a bond or loose
        assert!(f.3 <= 60, "{nz} cells: {} loose hydrogens at two ends of 30 bonds each", f.3);
        loose.push(f.3);
    }
    // the planted faults: a molecule's code read from the next molecule; the hydrogens laid long and unshaken
    let m = column_of(2, 1);
    let f = column_faults(&m, 2, SIDE);
    assert!(f.1 > 0 || f.2 > 0, "the planted code is not caught: {f:?}");
    let m7 = column_of(2, 7);
    let f7 = column_faults(&m7, 2, SIDE);
    assert!(f7.0 > 0, "the planted reach is not caught: {f7:?}");
    println!(
        "K0 (c): columns of 2, 3 and 10 cells: every constraint within 1e-12, every hydrogen whose bond is in the column nearest its bond's oxygen, no bond with two; {}, {} and {} hydrogens on the bonds that leave at the two ends; the planted code is caught ({} hydrogens off their bonds, {} bonds with two) and the planted reach ({} constraints)",
        loose[0], loose[1], loose[2], f.1, f.2, f7.0
    );
}

// ---------------------------------------------------------------------------------------------- (d), (e)

/// A molecule's kinetic energy by this file's own sum.
fn ke_of(v: &[[f64; 3]], m: &Mirror, q: usize) -> f64 {
    let mut e = 0.0f64;
    for k in 0..m.nsites_of(q) {
        let w = v[3 * q + k];
        e += 0.5 * m.mass_of(q, k) * (w[0] * w[0] + w[1] * w[1] + w[2] * w[2]) / ACCEL;
    }
    e
}

/// What the single steps of a script showed, each worst reading as a share of its bar.
struct Seen {
    steps: usize,
    /// Sites whose place after `k_steps(1)` is not the plain step's by bits.
    moved: usize,
    hold_checks: usize,
    worst_hold: f64,
    mom_checks: usize,
    worst_mom: f64,
    zone_checks: usize,
    worst_ke: f64,
    worst_heat: f64,
    thermo_checks: usize,
    worst_thermo: f64,
    thermo_heat_zero: bool,
    count_wrong: usize,
    bin_steps: usize,
    bin_n_wrong: usize,
    bin_dof_wrong: usize,
    worst_bin_ke: f64,
}

/// One `k_steps(1)` read against a twin that took the plain step.
fn check_step(before: &Mirror, after: &Mirror, seen: &mut Seen) {
    let n = after.m_n() as usize;
    let sites = 3 * n;
    let mut twin = before.clone();
    twin.m_advance(1);
    seen.steps += 1;
    for s in 0..sites {
        if (0..3).any(|c| after.r5()[s][c].to_bits() != twin.r5()[s][c].to_bits()) {
            seen.moved += 1;
        }
    }
    let zones = after.bench.zones;
    let none_on = zones.iter().all(|z| z.on == 0);
    // the hold
    if before.bench.khold != 0 {
        let v = twin.v5();
        let (mut p, mut mt, mut s1, mut ke) = ([0.0f64; 3], 0.0f64, 0.0f64, 0.0f64);
        for q in 0..n {
            ke += ke_of(v, &twin, q);
            for k in 0..3 {
                let mass = twin.mass_of(q, k);
                mt += mass;
                for c in 0..3 {
                    p[c] += mass * v[3 * q + k][c];
                    s1 += mass * v[3 * q + k][c].abs();
                }
            }
        }
        let pabs = p[0].abs() + p[1].abs() + p[2].abs();
        // the kinetic energy of the centre's motion is what the hold takes
        let fall = 0.5 * (p[0] * p[0] + p[1] * p[1] + p[2] * p[2]) / mt / ACCEL;
        let rise = after.k_held() - before.k_held();
        let e_p = ((2 * sites + 3) as f64) * U * s1;
        let bar = (((2 * (8 * sites + 16) + 4) as f64) * U * ke)
            + (((pabs * e_p) + (0.5 * e_p * e_p)) / (mt * ACCEL))
            + (2.0 * U * after.k_held().abs());
        seen.hold_checks += 1;
        seen.worst_hold = seen.worst_hold.max((rise + fall).abs() / bar);
        if none_on {
            let va = after.v5();
            let (mut pa, mut sa) = ([0.0f64; 3], 0.0f64);
            for q in 0..n {
                for k in 0..3 {
                    let mass = after.mass_of(q, k);
                    for c in 0..3 {
                        pa[c] += mass * va[3 * q + k][c];
                        sa += mass * va[3 * q + k][c].abs();
                    }
                }
            }
            let bar = ((4 * sites + n + 5) as f64) * U * (sa + pabs);
            seen.mom_checks += 1;
            for c in 0..3 {
                seen.worst_mom = seen.worst_mom.max(pa[c].abs() / bar);
            }
        }
    }
    // the zones
    let r = after.r5();
    let va = after.v5();
    for i in 0..4 {
        let z = zones[i];
        if z.on == 0 {
            continue;
        }
        let members: Vec<usize> = (0..n).filter(|&q| r[3 * q][2] >= z.lo && r[3 * q][2] < z.hi).collect();
        if members.len() as i32 != z.n || 6 * (members.len() as i32) != z.dof {
            seen.count_wrong += 1;
        }
        let later = (i + 1..4)
            .any(|j| zones[j].on != 0 && members.iter().any(|&q| r[3 * q][2] >= zones[j].lo && r[3 * q][2] < zones[j].hi));
        if later || members.is_empty() {
            continue;
        }
        let ke: f64 = members.iter().map(|&q| ke_of(va, after, q)).sum();
        let half = 0.5 * K_B * (z.dof as f64);
        let was = half * z.tz;
        let bar = ((2 * (8 * 3 * members.len() + 16)) as f64) * U * ke.max(was);
        if z.tau > 1.0e29 {
            // a thermometer: its `tz` is its members' own temperature and its heat is 0.0
            seen.thermo_checks += 1;
            seen.worst_thermo = seen.worst_thermo.max((was - ke).abs() / bar);
            seen.thermo_heat_zero &= z.heat.to_bits() == 0;
        } else if z.tz >= 1.0 {
            seen.zone_checks += 1;
            let want = half * (z.tz + ((DT5 / z.tau) * (z.t0 - z.tz)));
            seen.worst_ke = seen.worst_ke.max((ke - want).abs() / bar);
            let rise = z.heat - before.bench.zones[i].heat;
            let hbar = bar + (4.0 * U * z.heat.abs());
            seen.worst_heat = seen.worst_heat.max((rise - (ke - was)).abs() / hbar);
        }
    }
    // the bins
    let nb = after.bench.knb as usize;
    if nb > 0 {
        seen.bin_steps += 1;
        let (lo, bw) = (after.bench.kblo, after.bench.kbw);
        let mut own_n = vec![0i64; nb];
        let mut own_ke = vec![0.0f64; nb];
        for q in 0..n {
            let x = (r[3 * q][2] - lo) / bw;
            if x >= 0.0 && x < (nb as f64) {
                own_n[x as usize] += 1;
                own_ke[x as usize] += ke_of(va, after, q);
            }
        }
        for b in 0..nb {
            let (was, now) = (before.bench.bins[b], after.bench.bins[b]);
            if now.n - was.n != own_n[b] {
                seen.bin_n_wrong += 1;
            }
            if now.dof - was.dof != 6 * own_n[b] {
                seen.bin_dof_wrong += 1;
            }
            let bar = ((own_n[b] + 50) as f64) * U * now.ke;
            if now.ke > 0.0 {
                seen.worst_bin_ke = seen.worst_bin_ke.max(((now.ke - was.ke) - own_ke[b]).abs() / bar);
            } else if own_ke[b] != 0.0 {
                seen.worst_bin_ke = f64::INFINITY;
            }
        }
    }
}

/// A script played with a twin at every single step.
fn play(name: &str, plant: u32) -> Seen {
    let t = table();
    let mut seen = Seen {
        steps: 0,
        moved: 0,
        hold_checks: 0,
        worst_hold: 0.0,
        mom_checks: 0,
        worst_mom: 0.0,
        zone_checks: 0,
        worst_ke: 0.0,
        worst_heat: 0.0,
        thermo_checks: 0,
        worst_thermo: 0.0,
        thermo_heat_zero: true,
        count_wrong: 0,
        bin_steps: 0,
        bin_n_wrong: 0,
        bin_dof_wrong: 0,
        worst_bin_ke: 0.0,
    };
    let mut m = Mirror::new_walk(t);
    m.bench.plant = plant;
    for op in script(name) {
        let before = m.clone();
        let ret = op.run(&mut m, t);
        if op == Op::Steps(1) && ret == 0 && m.m_n() > 0 {
            check_step(&before, &m, &mut seen);
        }
    }
    seen
}

#[test]
fn k0d_the_hold_and_the_zones() {
    let z3 = play("zone3", 0);
    let t3 = play("two3", 0);
    for (name, s) in [("zone3", &z3), ("two3", &t3)] {
        assert_eq!(s.moved, 0, "{name}: a site's place is not the plain step's");
        assert!(s.zone_checks > 0, "{name}: no zone was read");
        assert_eq!(s.count_wrong, 0, "{name}: a zone's count or freedoms");
        assert!(s.worst_ke <= 1.0, "{name}: a reset zone's kinetic energy is {:.3} of its bar off", s.worst_ke);
        assert!(s.worst_heat <= 1.0, "{name}: a zone's heat is {:.3} of its bar off", s.worst_heat);
        assert!(s.hold_checks > 0 && s.worst_hold <= 1.0, "{name}: the hold's energy is {:.3} of its bar off", s.worst_hold);
    }
    assert!(z3.thermo_checks >= 8, "zone3's thermometer was read {} times", z3.thermo_checks);
    assert!(z3.worst_thermo <= 1.0, "the thermometer is {:.3} of its bar off", z3.worst_thermo);
    assert!(z3.thermo_heat_zero, "the thermometer's heat is not 0.0");
    assert!(z3.mom_checks >= 2, "zone3's held steps with no zone on: {}", z3.mom_checks);
    assert!(z3.worst_mom <= 1.0, "the held momentum is {:.3} of its bar", z3.worst_mom);
    // the planted faults: the heat counted with lambda - 1.0; the hold's mean over the oxygens' mass; a zone's
    // temperature over six freedoms too many; a zone's count one too many
    let p = play("zone3", 2);
    assert!(p.worst_heat > 1.0, "the planted heat is not caught: {:.3} of the bar", p.worst_heat);
    let p4 = play("zone3", 4);
    assert!(p4.worst_mom > 1.0 && p4.worst_hold > 1.0, "the planted hold is not caught: {:.3}, {:.3}", p4.worst_mom, p4.worst_hold);
    let p5 = play("zone3", 5);
    assert!(p5.worst_thermo > 1.0 && p5.worst_ke > 1.0, "the planted temperature is not caught: {:.3}, {:.3}", p5.worst_thermo, p5.worst_ke);
    let p6 = play("zone3", 6);
    assert!(p6.count_wrong > 0, "the planted count is not caught");
    println!(
        "K0 (d): zone3 and two3, {} and {} single steps against a twin: places the plain step's by bits; {} and {} zone readings, kinetic energy within {:.3} and {:.3} of the bar, heat within {:.3} and {:.3}; the thermometer within {:.3} at {} readings, its heat 0.0; the hold's energy within {:.3} and {:.3} at {} and {} steps; the held momentum within {:.3} of its bar at {} steps; planted: the heat reads {:.2e} of its bar, the hold's momentum {:.2e} and its energy {:.2e}, the temperature {:.2e} at the thermometer and {:.2e} at a reset zone, the count wrong at {} readings",
        z3.steps, t3.steps, z3.zone_checks, t3.zone_checks, z3.worst_ke, t3.worst_ke, z3.worst_heat, t3.worst_heat, z3.worst_thermo, z3.thermo_checks, z3.worst_hold, t3.worst_hold, z3.hold_checks, t3.hold_checks, z3.worst_mom, z3.mom_checks, p.worst_heat, p4.worst_mom, p4.worst_hold, p5.worst_thermo, p5.worst_ke, p6.count_wrong
    );
}

#[test]
fn k0e_the_bins() {
    let z3 = play("zone3", 0);
    let f6 = play("film6", 0);
    for (name, s) in [("zone3", &z3), ("film6", &f6)] {
        assert!(s.bin_steps > 0, "{name}: no bin was read");
        assert_eq!(s.bin_n_wrong, 0, "{name}: the bins' counts");
        assert_eq!(s.bin_dof_wrong, 0, "{name}: the bins' freedoms");
        assert!(s.worst_bin_ke <= 1.0, "{name}: the bins' kinetic energy is {:.3} of its bar off", s.worst_bin_ke);
    }
    assert!(f6.zone_checks > 0 && f6.worst_ke <= 1.0 && f6.worst_heat <= 1.0, "film6: the zones on the film: {:.3}, {:.3}", f6.worst_ke, f6.worst_heat);
    assert_eq!((f6.moved, f6.count_wrong), (0, 0), "film6");
    let p = play("zone3", 3);
    assert!(p.bin_dof_wrong > 0, "the planted freedoms are not caught");
    println!(
        "K0 (e): zone3 and film6: {} and {} steps read; every bin's count and freedoms the molecules'; kinetic energy within {:.3} and {:.3} of the bar; film6's zones within {:.3} and {:.3}; the planted freedoms are caught at {} bins",
        z3.bin_steps, f6.bin_steps, z3.worst_bin_ke, f6.worst_bin_ke, f6.worst_ke, f6.worst_heat, p.bin_dof_wrong
    );
}

// ---------------------------------------------------------------------------------------------- (f)

/// `refuse` read against the brief's list: the calls whose return, code or counts are not the list's, and the
/// refused calls that moved a digest.
fn refuse_faults(plant: u32) -> (usize, usize, usize, i32) {
    let run = run_planted("refuse", table(), plant);
    let want = refused_calls();
    let (mut refusals, mut init_refusals) = (0, 0);
    let (mut wrong, mut moved) = (0, 0);
    for (k, c) in run.calls.iter().enumerate() {
        let call = k + 1;
        if let Some(&(_, ret, code)) = want.iter().find(|w| w.0 == call) {
            refusals += 1;
            if ret == 0 {
                init_refusals += 1;
            }
            if (c.ret, c.why, c.refusals, c.init_refusals) != (ret, code, refusals, init_refusals) {
                wrong += 1;
            }
            let before = run.calls[k - 1];
            if (c.state, c.kdig) != (before.state, before.kdig) {
                moved += 1;
            }
        } else if (c.refusals, c.init_refusals) != (refusals, init_refusals) {
            wrong += 1;
        }
    }
    (wrong, moved, run.calls.len(), refusals)
}

#[test]
fn k0f_refuse() {
    let want = refused_calls();
    // every code of B9 is in the list
    for code in 1..=13 {
        assert!(want.iter().any(|w| w.2 == code), "code {code} is not in refuse");
    }
    let (wrong, moved, calls, refusals) = refuse_faults(0);
    assert_eq!((wrong, moved, refusals), (0, 0, 26), "calls off the brief's list, refused calls that moved a digest, refusals");
    // the planted fault: a zone's `tau` refused only at or under 0.0
    let (pw, pm, _, _) = refuse_faults(8);
    assert!(pw > 0, "the planted comparison is not caught");
    println!(
        "K0 (f): refuse: {calls} calls, 26 refused with the brief's returns and codes 1 to 13, none moving a digest; the planted comparison leaves {pw} calls off the list and {pm} refused calls that moved a digest"
    );
}
