//! L0 of S5m (`engine/SCAFFOLD.md` section 15.7, `engine/kernel/SPEC_S5.md` Amendments 21, 22 and 23): the
//! referee's own checks, read before any other S5m gate.
//!
//! (a) `pins5.json`, `pins5b.json`, `pins5b_h.json` and `pins5r.json`, written again by this referee, are
//! byte-unchanged; (b) on scene 6, unframed, `Mirror` equals `WaterMd::from_sites` of the same 1,296 molecules,
//! handed the scene's bits (Amendment 23 item 1), by bits over 64 steps; (c) under rule 3 a frame that holds every site gives the unframed run's `R5` and `V5`
//! by bits over 64 steps, on scene 1 and on scene 6; (d) rule 2 with the cube's far mass gives rule 3's state
//! digest after every one of 512 frames, and with a far mass of 8 slabs it does not; (e) and (f) item 8's
//! assertions hold in every S5m script; (g) the refusals of `m_set_guard` and `m_init_m`. And `pins5m.json` is
//! what this `Mirror` computes, on S5's module and on the mesh module alike.
//!
//! ```text
//! cargo test --release -p holon-kernel-ref --test kernel5m_ref -- --nocapture --test-threads=1
//! ```
//!
//! (a) runs the four pin examples through cargo, as `ci-gates.sh` does. The scripts read the table
//! `examples/pin5.rs` forms, which is the release build's, so every test runs under `--release` only.

use holon_kernel_ref::water5::*;
use holon_kernel_ref::water5m::*;
use holon_kernel_ref::water5r::run_free5;
use holon_render::tip3p::{WaterMd, DT};

fn big<T: Send + 'static>(f: impl FnOnce() -> T + Send + 'static) -> T {
    std::thread::Builder::new().stack_size(256 << 20).spawn(f).expect("spawn").join().expect("the case")
}

fn table() -> Table5 {
    let path = concat!(env!("CARGO_MANIFEST_DIR"), "/../../kernel/src_s5/9a_table5.wat");
    let text = std::fs::read_to_string(path).expect("kernel/src_s5/9a_table5.wat (written by examples/pin5.rs)");
    parse_table_wat(&text).expect("9a_table5.wat parses")
}

fn release() -> bool {
    !cfg!(debug_assertions)
}

fn kernel_file(name: &str) -> String {
    format!("{}/../../kernel/{name}", env!("CARGO_MANIFEST_DIR"))
}

#[test]
fn l0a_the_earlier_pins_are_byte_unchanged_when_written_again() {
    if !release() {
        println!("the pins are the release build's: not written under debug");
        return;
    }
    let names = ["pins5.json", "pins5b.json", "pins5b_h.json", "pins5r.json", "src_s5/9a_table5.wat", "src_s5/9b_table5b.wat"];
    let read = || names.map(|n| std::fs::read(kernel_file(n)).unwrap_or_else(|e| panic!("{n}: {e}")));
    let before = read();
    let cargo = std::env::var("CARGO").unwrap_or_else(|_| "cargo".to_string());
    let engine = format!("{}/../..", env!("CARGO_MANIFEST_DIR"));
    for (example, args) in [("pin5", &[][..]), ("pin5b", &[][..]), ("pin5b", &["--", "--horizon"][..]), ("pin5r", &[][..])] {
        let out = std::process::Command::new(&cargo)
            .current_dir(&engine)
            .args(["run", "-q", "--release", "-p", "holon-kernel-ref", "--example", example])
            .args(args)
            .output()
            .expect("cargo runs");
        assert!(out.status.success(), "{example} {args:?} fails: {}", String::from_utf8_lossy(&out.stderr));
    }
    let after = read();
    for k in 0..names.len() {
        assert!(before[k] == after[k], "{} moved when this referee wrote it again", names[k]);
    }
    println!("L0 (a): pins5.json, pins5b.json, pins5b_h.json, pins5r.json and the two tables, written again, are byte-unchanged ({} bytes)", after.iter().map(|b| b.len()).sum::<usize>());
}

fn bits3(a: &[[f64; 3]]) -> Vec<u64> {
    a.iter().flat_map(|p| p.iter().map(|x| x.to_bits())).collect()
}

#[test]
fn l0b_scene_6_unframed_is_watermd_on_the_same_molecules() {
    if !release() {
        println!("the table is the release build's: not read under debug");
        return;
    }
    let (n, steps, moved) = big(|| {
        let t = table();
        let mut m = Mirror::new_mesh(&t);
        m.m_boot();
        assert_eq!(m.m_init_m(6, t.fnv1()), 1, "m_init_m(6, fnv1) on the mesh module");
        let n = m.m_n() as usize;
        assert_eq!(n, N_MESH);
        let mut w = WaterMd::from_sites(m.m_side(), m.r5().to_vec(), m.v5().to_vec(), m.floor5(), m.ceil5());
        // from_sites projects the sites it is handed a second time, which moves last bits of sites already on the
        // geometry: the record takes the scene's bits back and forms its forces on them (Amendment 23 item 1)
        let mut moved = 0.0f64;
        for (a, b) in w.r.iter().zip(m.r5().iter()) {
            let d = [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
            moved = moved.max((((d[0] * d[0]) + (d[1] * d[1])) + (d[2] * d[2])).sqrt());
        }
        w.r = m.r5().to_vec();
        w.forces();
        let same = |m: &Mirror, w: &WaterMd, at: &str| {
            assert!(bits3(m.r5()) == bits3(&w.r), "{at}: R5 is not WaterMd's r");
            assert!(bits3(m.v5()) == bits3(&w.v), "{at}: V5 is not WaterMd's v");
            assert!(bits3(m.f5()) == bits3(w.site_forces()), "{at}: F5 is not WaterMd's f");
            assert_eq!(m.m_e_pot().to_bits(), w.epot.to_bits(), "{at}: epot");
            assert_eq!(m.m_e_kin().to_bits(), w.ekin().to_bits(), "{at}: ekin");
        };
        same(&m, &w, "after the init");
        m.m_set_bath(0, 300.0, 0.5);
        w.bath = None;
        for step in 1..=64 {
            m.m_advance(1);
            w.step(DT);
            same(&m, &w, &format!("step {step}"));
        }
        (n, 64, moved)
    });
    println!("L0 (b): scene 6 unframed ({n} molecules) is WaterMd::from_sites handed the scene's bits, by bits after the init and over {steps} steps: r, v, f, epot, ekin; the second projection moved a site by at most {moved:.3e} A");
}

#[test]
fn l0c_under_rule_3_a_frame_that_holds_every_site_is_the_unframed_run() {
    if !release() {
        println!("the table is the release build's: not read under debug");
        return;
    }
    let cases = big(|| {
        let t = table();
        let mut cases = 0;
        for (scene, guard) in [(1, false), (6, false), (6, true)] {
            let start = |m: &mut Mirror| {
                m.m_boot();
                let r = if scene == 6 { m.m_init_m(6, t.fnv1()) } else { m.m_init(1, t.fnv1()) };
                assert_eq!(r, 1, "scene {scene}");
            };
            let mut u = Mirror::new_mesh(&t);
            start(&mut u);
            u.m_set_bath(0, 300.0, 0.5);
            let mut f = Mirror::new_mesh(&t);
            start(&mut f);
            assert_eq!(f.m_set_rule(3), 0);
            if guard {
                let g = f.m_side() / 9.0;
                assert_eq!(f.m_set_guard(g), 0);
            }
            f.m_set_frame(0.0, 0.0, 0.0, f64::INFINITY);
            assert_eq!(f.m_rule(), 3);
            for step in 1..=64 {
                u.m_advance(1);
                f.m_advance(1);
                assert!(bits3(f.r5()) == bits3(u.r5()) && bits3(f.v5()) == bits3(u.v5()), "scene {scene}, guard {guard}: R5 or V5 leaves the unframed run's at step {step}");
                assert!((0..f.m_n() as usize).all(|i| f.m_coarse(i) == 0), "scene {scene}, guard {guard}: a molecule is coarse at step {step}");
            }
            assert_eq!(f.ledger_count(), 0, "scene {scene}: a row with nothing coarse");
            assert_eq!(f.m_work().to_bits(), 0.0f64.to_bits(), "scene {scene}: work with nothing coarse");
            assert!((0..3).all(|c| f.m_ground(c).to_bits() == 0.0f64.to_bits()), "scene {scene}: the ground took an impulse with nothing coarse");
            cases += 1;
        }
        cases
    });
    println!("L0 (c): rule 3 with half = +inf gives the unframed run's R5 and V5 by bits over 64 steps ({cases} cases: scene 1, scene 6, scene 6 with the guard)");
}

fn item8(name: &str, r: &Rescue, m: &MeshRead, closed: bool) {
    assert_eq!(r.vel_split, 0, "{name}: a coarse composite's sites hold more than one velocity at a force pass");
    assert_eq!(r.shift_moved, 0, "{name}: a returned pair has another minimum image than it left with");
    assert_eq!(r.over_bar, 0, "{name}: a returned pair is over its own bar");
    assert_eq!(r.delta_over, 0, "{name}: a returned pair's delta is over 2^-31");
    assert_eq!(r.unmatched_over, 0, "{name}: a pair with no record, or a record never returned, is over 2^-50 + 2^-47 a");
    assert_eq!(m.rest_moved, 0, "{name}: a site coarse before and after a step moved");
    assert_eq!(m.ret_neq, 0, "{name}: a returned pair's u_in is not its u_out by bits");
    assert_eq!(m.walk_miss, 0, "{name}: a pair is evaluated with no molecule fine now or at the last pass");
    if closed {
        assert_eq!(r.held(), 0, "{name}: a record is held after the close");
    }
}

/// The digests `ds`, each after the one before it, in `pins` from `at`; returns where the last one ends.
fn follow(pins: &str, mut at: usize, what: &str, ds: &[u64]) -> usize {
    for (k, &d) in ds.iter().enumerate() {
        let want = format!("\"0x{:016x}\"", d);
        match pins[at..].find(&want) {
            Some(o) => at += o + want.len(),
            None => panic!("{what}: value {k} ({want}) is not in pins5m.json after the one before it"),
        }
    }
    at
}

fn states(r: &Mesh5) -> Vec<u64> {
    r.frames.iter().map(|f| f.base.state).collect()
}

#[test]
fn l0def_the_ground_the_scripts_and_pins5m() {
    if !release() {
        println!("the table is the release build's: not read under debug");
        return;
    }
    let t = big(table);
    // ---- the scripts, once
    let (fence, lone, fence_m, lone_m, refuse) = {
        let t = t.clone();
        big(move || (run_fence5m(&t, false), run_lone5(&t, false), run_fence5m(&t, true), run_lone5(&t, true), [run_refuse6(&t, false), run_refuse6(&t, true)]))
    };
    let (free5, rest, rest_m) = {
        let t = t.clone();
        big(move || {
            let free5 = run_free5(&t, false);
            let rest: Vec<Mesh5> = [1, 2].iter().map(|&p| run_mesh(&t, &MeshCfg::rest5(p, false), &free5)).collect();
            let rest_m: Vec<Mesh5> = [1, 2].iter().map(|&p| run_mesh(&t, &MeshCfg::rest5(p, true), &free5)).collect();
            (free5, rest, rest_m)
        })
    };
    let (free6, floor6, mesh, walk, far) = {
        let t = t.clone();
        big(move || {
            let (r1, free6) = run_free6(&t, false);
            let (r2, floor6) = run_free6(&t, true);
            assert_eq!((r1, r2), (1, 1), "m_init_m(6, fnv1) on the mesh module");
            let mesh: Vec<Mesh5> = [1, 2].iter().map(|&p| run_mesh(&t, &MeshCfg::mesh6(p), &free6)).collect();
            let walk = run_mesh(&t, &MeshCfg::walk6(), &free6);
            let far: Vec<Mesh5> = [1, 2].iter().map(|&p| run_mesh(&t, &MeshCfg::far6(p), &free6)).collect();
            (free6, floor6, mesh, walk, far)
        })
    };

    // ---- (d): the ground is rule 2 at the cube's mass
    let (cube_slab, cube_6, eight) = {
        let (t, free5, free6) = (t.clone(), free5.clone(), free6.clone());
        big(move || {
            let slab = |p: i32, mfar: f64| MeshCfg { rule: 2, mfar, ..MeshCfg::rest5(p, false) };
            let cube_slab: Vec<Mesh5> = [1, 2].iter().map(|&p| run_mesh(&t, &slab(p, MFAR_CUBE), &free5)).collect();
            let eight = run_mesh(&t, &slab(1, 8.0 * 144.0 * 18.0154), &free5);
            let cube_6 = run_mesh(&t, &MeshCfg { rule: 2, mfar: MFAR_CUBE, far_set: false, ..MeshCfg::mesh6(1) }, &free6);
            (cube_slab, cube_6, eight)
        })
    };
    for p in 0..2 {
        assert!(rest[p].halt.is_none() && cube_slab[p].halt.is_none(), "slab, position {}: a run halts", p + 1);
        let (a, b) = (states(&rest[p]), states(&cube_slab[p]));
        let first = (0..a.len()).find(|&h| a[h] != b[h]);
        assert!(first.is_none(), "slab, position {}: rule 2 at the cube's mass leaves rule 3's state digest at frame {}", p + 1, first.unwrap() + 1);
        let v = cube_slab[p].vfar;
        println!("L0 (d): slab, position {}: rule 2 at the cube's mass ({MFAR_CUBE:.4e} amu) gives rule 3's state digest after each of {} frames; the object's speed at the end {:.3e} A/ps", p + 1, a.len(), ((v[0] * v[0]) + (v[1] * v[1]) + (v[2] * v[2])).sqrt());
    }
    {
        assert!(mesh[0].halt.is_none() && cube_6.halt.is_none(), "scene 6, position 1: a run halts");
        let (a, b) = (states(&mesh[0]), states(&cube_6));
        let first = (0..a.len()).find(|&h| a[h] != b[h]);
        assert!(first.is_none(), "scene 6 with the guard: rule 2 at the cube's mass leaves rule 3's state digest at frame {}", first.unwrap() + 1);
        println!("L0 (d): scene 6 with the guard, position 1: rule 2 at the cube's mass gives rule 3's state digest after each of {} frames", a.len());
    }
    {
        let (a, b) = (states(&rest[0]), states(&eight));
        let first = (0..a.len().min(b.len())).find(|&h| a[h] != b[h]);
        assert!(first.is_some(), "a far mass of 8 slabs gives rule 3's digests: the read cannot tell the ground from an object");
        let v = eight.vfar;
        println!("L0 (d): a far mass of 8 slabs leaves rule 3's state digest at frame {}; its object's speed at the end {:.4} A/ps", first.unwrap() + 1, ((v[0] * v[0]) + (v[1] * v[1]) + (v[2] * v[2])).sqrt());
    }

    // ---- (e), (f): item 8's assertions in every script
    for (name, f) in [("fence5m", &fence), ("lone5", &lone)] {
        item8(name, &f.rescue, &f.mesh, true);
        assert!(f.bound.is_finite() && f.work.abs() <= f.bound, "{name}: |m_work| {:e} against B {:e}", f.work.abs(), f.bound);
        println!("L0 (e): {name}: returned {}, |m_work| {:.3e} <= B {:.3e}; pairs visited {}", f.rescue.ret_n, f.work.abs(), f.bound, f.mesh.visited);
    }
    assert_eq!((fence.set_ret, lone.set_ret, lone.guard_refused, lone.guard_ret), (0, 0, -1, 0), "the fences' returns");
    for r in rest.iter().chain(mesh.iter()).chain(std::iter::once(&walk)).chain(far.iter()) {
        let name = r.cfg.name();
        assert!(r.halt.is_none(), "{name}: halts in frame {:?}", r.halt);
        item8(&name, &r.rescue, &r.mesh, true);
        println!(
            "L0 (e): {name}: In {} Out {} returned {}; no record or held {}; pairs visited {}, none without a molecule fine now or before; skips in the shadow {}; reach {:.3} A (fine), {:.3} A (in a pair)",
            r.rescue.n_in, r.rescue.n_out, r.rescue.ret_n, r.rescue.unmatched, r.mesh.visited, r.mesh.skip_shadow, r.mesh.reach_fine, r.mesh.reach_pair
        );
    }

    // ---- S5's module and the mesh module: the same records where both run a script
    let fence_key = |f: &Fence5m| (f.recs.iter().map(|q| (q.rec.state, q.rec.marks, q.rec.f5, q.work.to_bits(), q.rec.fine, q.rec.skip, q.rec.transitions)).collect::<Vec<_>>(), f.ledger.clone(), f.work.to_bits());
    assert!(fence_key(&fence) == fence_key(&fence_m), "fence5m differs between the two modules' Mirrors");
    assert!(fence_key(&lone) == fence_key(&lone_m), "lone5 differs between the two modules' Mirrors");
    for p in 0..2 {
        let key = |r: &Mesh5| (r.frames.iter().map(|f| (f.base.state, f.base.rows_fnv, f.base.work.to_bits(), f.base.marks, f.ground.map(|x| x.to_bits()))).collect::<Vec<_>>(), r.window.iter().map(|w| w.state).collect::<Vec<_>>(), r.last.state, r.work.to_bits(), r.bound.to_bits());
        assert!(key(&rest[p]) == key(&rest_m[p]), "rest5({}) differs between the two modules' Mirrors", p + 1);
    }
    println!("fence5m, lone5 and rest5(1), rest5(2) are the same on S5's Mirror and on the mesh module's");

    // ---- (g)'s script
    assert_eq!(refuse[0], vec![(0, 0, 1), (0, 0, 2), (0, 0, 3)], "refuse6 on S5's module");
    assert_eq!(refuse[1], vec![(0, 0, 1), (0, 0, 2), (1, N_MESH as i32, 2)], "refuse6 on the mesh module");

    // ---- pins5m.json holds these runs
    let pins = std::fs::read_to_string(kernel_file("pins5m.json")).expect("pins5m.json (examples/pin5m.rs writes it)");
    let section = |key: &str, from: usize| -> usize { from + pins[from..].find(key).unwrap_or_else(|| panic!("pins5m.json has no {key} after byte {from}")) };
    let mut at = section("\"fence5m\":", 0);
    at = follow(&pins, at, "fence5m", &fence.recs.iter().map(|q| q.rec.state).collect::<Vec<_>>());
    at = follow(&pins, at, "fence5m", &[fence.f5, fence.work.to_bits(), fence.bound.to_bits()]);
    at = section("\"lone5\":", at);
    at = follow(&pins, at, "lone5", &lone.recs.iter().map(|q| q.rec.state).collect::<Vec<_>>());
    at = follow(&pins, at, "lone5", &[lone.f5, lone.work.to_bits(), lone.bound.to_bits()]);
    at = section("\"free5\":", at);
    at = follow(&pins, at, "free5", &free5.states);
    at = section("\"free6\":", at);
    at = follow(&pins, at, "free6", &free6.states);
    at = section("\"floor6\":", at);
    at = follow(&pins, at, "floor6", &floor6.states);
    let run = |key: &str, rs: &[&Mesh5], mut at: usize| -> usize {
        at = section(key, at);
        for r in rs {
            at = follow(&pins, at, key, &states(r));
            at = follow(&pins, at, key, &r.frames.iter().map(|f| f.base.ratio.to_bits()).collect::<Vec<_>>());
            at = follow(&pins, at, key, &r.window.iter().map(|w| w.state).collect::<Vec<_>>());
            at = follow(&pins, at, key, &[r.last.state, r.work.to_bits(), r.work_sum.to_bits(), r.bound.to_bits()]);
        }
        at
    };
    at = run("\"rest5\":", &rest.iter().collect::<Vec<_>>(), at);
    at = run("\"mesh6\":", &mesh.iter().collect::<Vec<_>>(), at);
    at = run("\"walk6\":", &[&walk], at);
    at = run("\"far6\":", &far.iter().collect::<Vec<_>>(), at);
    println!("pins5m.json holds this Mirror's fence5m, lone5, free5, free6, floor6, rest5, mesh6, walk6 and far6 ({} bytes read)", at);
}

#[test]
fn l0g_the_refusals_of_the_guard_and_of_scene_6() {
    if !release() {
        println!("the table is the release build's: not read under debug");
        return;
    }
    big(|| {
        let t = table();
        let mut m = Mirror::new(&t);
        m.m_boot();
        m.m_init(1, t.fnv1());
        assert_eq!(m.m_set_guard(1.0), -1, "m_set_guard under rule 0");
        assert_eq!(m.m_set_rule(1), 0);
        assert_eq!(m.m_set_guard(1.0), -1, "m_set_guard under rule 1");
        assert_eq!(m.m_guard().to_bits(), 0.0f64.to_bits(), "a refused m_set_guard stores something");
        for k in [2, 3] {
            assert_eq!(m.m_set_rule(k), 0);
            assert_eq!(m.m_rule(), k, "m_set_rule({k}) stores {k}");
            for g in [0.0, -0.0, -1.0, f64::NAN, f64::NEG_INFINITY] {
                assert_eq!(m.m_set_guard(g), -1, "m_set_guard({g}) under rule {k}");
                assert_eq!(m.m_guard().to_bits(), 0.0f64.to_bits(), "a refused m_set_guard stores something");
            }
            assert_eq!(m.m_set_guard(2.5), 0, "m_set_guard(2.5) under rule {k}");
            assert_eq!(m.m_guard(), 2.5);
        }
        assert_eq!(m.m_set_rule(3), 0);
        assert_eq!(m.m_guard().to_bits(), 0.0f64.to_bits(), "m_set_rule leaves a guard");
        assert_eq!(m.m_set_guard(1.5), 0);
        let side = m.m_side();
        m.m_set_frame(0.5 * side, 0.5 * side, 0.0, 0.25 * side);
        let before = (m.m_state_digest(), m.f5_digest(), m.m_work().to_bits(), m.ledger_count(), m.m_guard().to_bits());
        for g in [3.0, 0.5, f64::INFINITY] {
            assert_eq!(m.m_set_guard(g), -1, "m_set_guard({g}) under a frame");
        }
        assert_eq!(m.m_set_rule(2), -1, "m_set_rule under a frame");
        assert_eq!(before, (m.m_state_digest(), m.f5_digest(), m.m_work().to_bits(), m.ledger_count(), m.m_guard().to_bits()), "a refused call changes something");
        for c in [-1, 3, 7] {
            assert_eq!(m.m_ground(c).to_bits(), 0.0f64.to_bits(), "m_ground({c})");
        }
        m.m_init(1, t.fnv1());
        assert_eq!((m.m_rule(), m.m_guard().to_bits()), (0, 0.0f64.to_bits()), "m_init leaves a rule or a guard");
        // scene 6 where N_MAX is 144
        assert_eq!(m.n_max(), N_MAX);
        let (r, n, refusals) = (m.m_init_m(6, t.fnv1()), m.m_n(), m.m_init_refusals());
        assert_eq!((r, n), (0, 144), "m_init_m(6, fnv1) on S5's module: refused, the scene before it kept");
        assert_eq!(refusals, 1);
        let mut w = Mirror::new_mesh(&t);
        w.m_boot();
        assert_eq!(w.m_init_m(6, t.fnv1()), 1, "m_init_m(6, fnv1) on the mesh module");
        assert_eq!(w.m_n(), N_MESH as i32);
        assert_eq!(w.m_side().to_bits(), (3.0 * side).to_bits(), "side5 = 3.0 · side_1");
    });
    println!("L0 (g): m_set_guard under a frame, under rule 0 or 1, or with a guard not above 0.0 returns -1 and changes nothing; m_init_m(6, fnv1) is refused where N_MAX is 144 and starts 1,296 molecules on the mesh module");
}
