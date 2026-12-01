use super::*;
use crate::Ladder;
use holon_draw::ladder::{visible, Band, Status, Z_MIN};
use std::time::Instant;

/// The marks when the view is 10^`zv` metres high (a thousand pixels of 10^(zv - 3) m).
fn marks(s: &mut dyn Scene, zv: f64, clock: f64) -> Vec<Instance> {
    s.tiles(zv - VIEW_DECADES, clock, 1.0).into_iter().flat_map(|t| t.marks).collect()
}

/// The sub-atom solver's state is one per process: the tests that solve or step it, or time a
/// frame of it, take turns.
static SOLVER: std::sync::Mutex<()> = std::sync::Mutex::new(());
fn solver() -> std::sync::MutexGuard<'static, ()> {
    SOLVER.lock().unwrap_or_else(|p| p.into_inner())
}

/// A clock like a host's: seconds since 1970.
const NOW: f64 = 1.7e9;

#[test]
fn the_rungs_cover_the_vacuum_to_the_street_with_no_gap() {
    let mut spans: Vec<(f64, f64)> = inward().iter().map(|s| s.span()).collect();
    spans.sort_by(|a, b| a.0.total_cmp(&b.0));
    // from the end of what is computed (the ladder's Z_MIN) to a street: 0.1 m a pixel
    // seven rungs of this module's own; the eighth, the 3+1D gauge field's, is registered by
    // its own module and owns the bottom of the ladder. Until it is, the sea is the finest
    // rung and the ladder stretches it down to Z_MIN.
    let gauge4 = inward().len() == 8;
    assert_eq!(spans[0].0, if gauge4 { Z_MIN } else { -18.0 });
    assert_eq!(spans.last().unwrap().1, -1.0);
    for w in spans.windows(2) {
        assert_eq!(w[0].1, w[1].0, "a gap or an overlap between {:?} and {:?}", w[0], w[1]);
    }
    // on the ladder, under a host whose street is at 0.1 m a pixel: every z below it is drawn, the
    // weights and the host's summing to one
    let l = Ladder::new(inward(), Band { z_lo: -1.0, z_hi: 4.2, clamp: false });
    for k in 0..=1840 {
        let z = Z_MIN + 0.3 + k as f64 * 0.01;
        let host = holon_draw::ladder::host_weight(&l.band, z);
        let sum: f64 = visible(&l.rungs, z).iter().map(|x| x.1).sum();
        assert!((host + sum - 1.0).abs() < 1e-9, "z = {z}: host {host} + rungs {sum}");
    }
}

#[test]
fn every_rung_says_what_it_is_and_where_its_numbers_come_from() {
    let scenes = inward();
    // seven of this module's own, and the 3+1D gauge field's rung once it is registered
    assert!(scenes.len() == 7 || scenes.len() == 8, "{}", scenes.len());
    for s in &scenes {
        assert!(!s.name().is_empty());
        assert!(s.source().len() > 80, "{}: a source line that says something", s.name());
        assert!(!s.source().contains('\n'));
        // the unit is within the rung's own span of scales
        let (lo, hi) = s.span();
        let (lo, hi) = (lo + VIEW_DECADES, hi + VIEW_DECADES);
        assert!((s.unit() as f64) >= lo - 2.0 && (s.unit() as f64) <= hi + 2.0, "{}", s.name());
    }
    let status = |name: &str| scenes.iter().find(|s| s.name() == name).unwrap().status();
    // what an engine computes in the page says simulated; the declared input says declared;
    // the rest are pictures and say so
    for n in ["hydrogen, atom by atom", "liquid water, molecule by molecule", "below the nucleus: a baryon on a chain", "the gauge vacuum: the sea"] {
        assert_eq!(status(n), Status::Simulated, "{n}");
    }
    assert_eq!(status("inside the atom: the nucleus"), Status::Declared);
    // the chain and the 3+1D field are different theories: the boundaries between them are cuts
    let chain = |name: &str| scenes.iter().find(|s| s.name() == name).unwrap();
    assert!(chain("the gauge vacuum: the sea").cut_below());
    assert!(!chain("the gauge vacuum: the sea").cut_above() && !chain("below the nucleus: a baryon on a chain").cut_below());
    for n in ["the ground underfoot", "a drop of water"] {
        assert_eq!(status(n), Status::Simulated, "{n}");
    }
    // the honest words are in the lines
    let source = |name: &str| scenes.iter().find(|s| s.name() == name).unwrap().source();
    assert!(source("liquid water, molecule by molecule").contains("Computed as you watch") && source("liquid water, molecule by molecule").contains("TIP3P") && source("liquid water, molecule by molecule").contains("SHAKE"));
    assert!(source("hydrogen, atom by atom").contains("STO-3G") && source("hydrogen, atom by atom").contains("computed ahead of time") && source("hydrogen, atom by atom").contains("No three-body table"));
    let baryon = source("below the nucleus: a baryon on a chain");
    assert!(baryon.contains("ONE space dimension") && baryon.contains("NOT the proton") && baryon.contains("no transverse gluons") && baryon.contains("by choice"));
    assert!(baryon.contains("flux tube") && baryon.contains("NOT the 3+1D vacuum of lattice QCD") && baryon.contains("colour-electric energy") && baryon.contains("drawn and not computed"));
    let sea = source("the gauge vacuum: the sea");
    assert!(sea.contains("not the vacuum") && sea.contains("Schwinger") && sea.contains("GF1_RESULTS.md") && sea.contains("different model"));
}

#[test]
fn every_mark_is_finite_and_of_a_size_its_unit_can_hold_at_every_zoom() {
    for mut s in inward() {
        let (lo, hi) = s.span();
        let mut n = 0;
        for k in 0..=24 {
            // through the span and the fade beyond each edge
            let z = lo - 0.25 + (hi - lo + 0.5) * k as f64 / 24.0;
            for clock in [0.0, 12.34, NOW] {
                for t in s.tiles(z, clock, 1.0) {
                    assert_eq!(t.version, 1);
                    assert!(!t.screen);
                    assert!(t.params.iter().all(|v| v.is_finite()));
                    for m in &t.marks {
                        let all = m.pos.iter().chain(&m.size).chain(&m.aux);
                        assert!(all.clone().all(|v| v.is_finite()), "{} at z = {z}", s.name());
                        assert!(all.clone().all(|v| v.abs() < 1.0e6), "{} at z = {z}: {m:?}", s.name());
                        assert!(m.size[0] > 1.0e-6, "{} at z = {z}: {m:?}", s.name());
                        n += 1;
                    }
                }
            }
        }
        assert!(n > 0, "{} draws something", s.name());
    }
}

#[test]
fn a_scene_is_the_same_for_the_same_clock_and_moves_with_it() {
    for (mut a, mut b) in inward().into_iter().zip(inward()) {
        let z = 0.5 * (a.span().0 + a.span().1);
        assert_eq!(a.tiles(z, NOW, 1.0), b.tiles(z, NOW, 1.0), "{}", a.name());
    }
    // water moves by the dynamics stepping in advance(), as long as it is on screen
    let mut s = Water::new();
    let z = 0.5 * (s.span().0 + s.span().1);
    let before = s.tiles(z, NOW, 1.0);
    assert_eq!(before, s.tiles(z, NOW + 0.5, 1.0), "the clock alone does not move it");
    s.advance(0.5);
    assert_ne!(before, s.tiles(z, NOW + 0.5, 1.0));
}

#[test]
fn the_ground_and_the_drop_are_at_true_size_and_show_one_drop() {
    // the ground is in centimetres, the drop in micrometres: a 2 mm drop whose top is the origin
    let mut g = Ground::new();
    let ball = |m: &[Instance]| m.iter().filter(|m| m.kind == Kind::Sphere && m.pos[0] == 0.0 && m.pos[1] == 0.0).map(|m| (m.size[0], m.pos[2])).next().unwrap();
    let (r, zc) = ball(&marks(&mut g, -1.0, 0.0));
    assert!((r - 0.1).abs() < 1e-6 && (zc + r).abs() < 1e-6, "0.1 cm, its top at the origin");
    let mut d = Drop::new();
    let all = marks(&mut d, -4.0, 0.0);
    let (r, zc) = ball(&all);
    assert!((r - 1000.0).abs() < 1e-3 && (zc + r).abs() < 1e-3, "1000 µm, its top at the origin");
    // close to its top the surface is one disc on the tangent plane, out to the drop's horizon
    assert!(Drop::top(-3.0).is_none(), "a millimetre view shows the sphere");
    let (rho, a) = Drop::top(-6.0).unwrap();
    assert!((rho as f64 - 1000f64.sqrt()).abs() < 1e-4 && a == 1.0);
    assert!(marks(&mut d, -6.0, 0.0).iter().any(|m| m.kind == Kind::Disc && m.pos == [0.0; 3] && m.size[0] == rho));
    // the same grit, in both units
    let cm = marks(&mut g, -1.0, 0.0).iter().filter(|m| m.kind == Kind::Disc).count();
    let um = all.iter().filter(|m| m.kind == Kind::Disc && m.pos[2] < -1500.0).count();
    assert_eq!(cm, um);
    // far out the blades and grit are not built
    assert!(!marks(&mut g, 1.9, 0.0).iter().any(|m| matches!(m.kind, Kind::Line | Kind::Disc)));
    // the paving has no edge: 80 m of view is slabs gathered four by four, and no slab is drawn finer than a pixel can show
    let far = marks(&mut g, 1.9, 0.0);
    assert!(far.iter().any(|m| m.kind == Kind::Box && (m.size[0] - 4.0 * ground::SLAB_PITCH).abs() < 1e-3), "16 slabs as one square");
    assert!(far.len() < 2 * 20_000 + 2_200, "{} marks", far.len());
    // a slab is 40 cm and a blade under 11 cm tall
    assert!(marks(&mut g, 0.5, 0.0).iter().any(|m| m.kind == Kind::Box && (m.size[0] - (ground::SLAB_PITCH - ground::JOINT)).abs() < 1e-4));
    assert!(marks(&mut g, 0.5, 0.0).iter().filter(|m| m.kind == Kind::Line).all(|m| (m.aux[2] - m.pos[2]).abs() < 11.0));
}

#[test]
fn water_is_rigid_molecules_at_the_liquids_density() {
    let mut w = Water::new();
    // every molecule, at the start and after the dynamics has run: O-H 0.9572 Å and 104.52 degrees
    for round in 0..2 {
        for i in 0..w.molecules() {
            let (a, b, angle) = water::geometry(&w, i);
            assert!((a - water::OH).abs() < 2e-5 && (b - water::OH).abs() < 2e-5, "{i}: {a} {b}");
            assert!((angle - water::HOH_DEG).abs() < 0.02, "{i}: {angle}");
        }
        w.tiles(-11.0, NOW, 1.0);
        for _ in 0..40 {
            w.advance(0.1);
            w.tiles(-11.0, NOW, 1.0);
        }
        assert!(round < 2);
    }
    // 33.4 molecules per nm^3: the lattice the slab is thrown from, and the slab as run, counted
    // in the box's middle layers (the surface and the wall are not bulk)
    assert!((1.0 / Water::spacing().powi(3) - water::DENSITY).abs() < 1e-12);
    let md = w.dynamics().clone();
    let zs: Vec<f64> = (0..md.n).map(|m| md.r[3 * m][2]).collect();
    let mut sorted = zs.clone();
    sorted.sort_by(|a, b| b.total_cmp(a));
    let top = sorted[..12].iter().sum::<f64>() / 12.0;
    let inside = zs.iter().filter(|&&z| z < top - 3.5 && z > top - 3.5 - 6.2).count();
    let density = inside as f64 / (md.side * md.side * 6.2);
    assert!((density / water::DENSITY - 1.0).abs() < 0.2, "{density} per cubic Å");
    // no two oxygens closer than 2.3 Å (the liquid's first peak is at 2.8)
    for i in 0..md.n {
        for j in 0..i {
            let (p, q) = (water::oxygen(&w, i), water::oxygen(&w, j));
            let mut d = [p[0] - q[0], p[1] - q[1], p[2] - q[2]];
            d[0] -= md.side as f32 * (d[0] / md.side as f32).round();
            d[1] -= md.side as f32 * (d[1] / md.side as f32).round();
            let d = (d[0] * d[0] + d[1] * d[1] + d[2] * d[2]).sqrt();
            assert!(d > 2.3, "{i} {j}: {d}");
        }
    }
    // the hydrogen the zoom goes into is at the origin, wherever the dynamics has taken it
    let all = marks(&mut w, -8.8, NOW);
    assert!(all.iter().any(|m| m.kind == Kind::Sphere && m.size[0] == water::R_H && m.pos == [0.0, 0.0, 0.0]));
    let stick = |m: &Instance| m.kind == Kind::Rod && m.size[0] < 0.2;
    assert!(all.iter().any(stick), "sticks when close");
    assert!(!marks(&mut w, -7.6, NOW).iter().any(stick), "none when far");
    // the vapour is empty: nothing above the slab's own surface
    let surface = top as f32 - md.r[1][2] as f32;
    assert!(all.iter().filter(|m| m.kind == Kind::Sphere).all(|m| m.pos[2] < surface + 3.5), "{surface}");
    // the box's own tiles hold each molecule once, and the liquid goes on beyond it in tiles of its own
    let own = |w: &mut Water, zv: f64| w.tiles(zv - VIEW_DECADES, NOW, 1.0).into_iter().filter(|t| t.id < 1000).flat_map(|t| t.marks).filter(|m| m.kind == Kind::Sphere && m.size[0] == water::R_O).count();
    assert_eq!(own(&mut w, -8.95), w.molecules());
    assert_eq!(own(&mut w, -8.0), w.molecules());
    let beyond = |w: &mut Water, zv: f64| w.tiles(zv - VIEW_DECADES, NOW, 1.0).into_iter().filter(|t| t.id >= 1000).map(|t| t.marks.len()).sum::<usize>();
    assert!(beyond(&mut w, -8.0) > 0 && beyond(&mut w, -8.0) <= 60_000, "{}", beyond(&mut w, -8.0));
}

#[test]
fn water_is_a_liquid_that_the_dynamics_holds_to_its_model() {
    use md::{WaterMd, ACCEL, DT, K_B};
    let text = include_str!("../../../data/water_slab.txt");
    // constant energy: the potential at a step plus the kinetic energy of the velocity averaged
    // over the half steps either side of it. It stays within 5% of the kinetic energy over 5 ps
    // (2500 steps; the wander is the 2.5 fs step's noise), and its mean over the last half ps is within 0.3% of its mean over the first
    let mut w = WaterMd::from_text(text).unwrap();
    w.bath = None;
    let kinetic = |a: &[[f64; 3]], b: &[[f64; 3]]| -> f64 {
        a.iter().zip(b).enumerate().map(|(s, (p, q))| 0.5 * md::MASS[s % 3] * (((p[0] + q[0]) / 2.0).powi(2) + ((p[1] + q[1]) / 2.0).powi(2) + ((p[2] + q[2]) / 2.0).powi(2)) / ACCEL).sum()
    };
    let mut trace = Vec::new();
    for _ in 0..2500 {
        let before = w.v.clone();
        w.step(DT);
        trace.push(w.epot + kinetic(&before, &w.v));
    }
    let ke = w.ekin();
    let (first, last) = (trace[..250].iter().sum::<f64>() / 250.0, trace[2250..].iter().sum::<f64>() / 250.0);
    let wander = trace.iter().map(|e| (e - first).abs()).fold(0.0, f64::max);
    assert!(wander < 0.05 * ke, "energy moved {wander} kJ/mol against {ke} of kinetic energy");
    assert!((last - first).abs() < 0.003 * ke, "energy drifted {} kJ/mol against {ke} of kinetic energy", last - first);
    // and every bond held: the sites are the rigid molecule to 1e-6 relative
    for m in 0..w.n {
        let d = |a: usize, b: usize| {
            let (p, q) = (w.r[3 * m + a], w.r[3 * m + b]);
            ((p[0] - q[0]).powi(2) + (p[1] - q[1]).powi(2) + (p[2] - q[2]).powi(2)).sqrt()
        };
        assert!((d(0, 1) - md::OH).abs() < 1e-6 && (d(0, 2) - md::OH).abs() < 1e-6, "{m}");
    }
    // the bath holds 300 K: the mean over 5 ps at 2.5 fs, from the slab as shipped
    let mut w = WaterMd::from_text(text).unwrap();
    let (mut t, mut oo_peak, mut hb) = (0.0, vec![0u32; 80], 0.0);
    for k in 0..2000 {
        w.step(DT);
        t += w.temperature() / 2000.0;
        if k % 20 == 19 {
            // the oxygen-oxygen distances inside the slab's bulk (3.5 Å below the top and deeper by 6 Å)
            let top = (0..w.n).map(|m| w.r[3 * m][2]).fold(f64::MIN, f64::max);
            let bulk: Vec<usize> = (0..w.n).filter(|&m| w.r[3 * m][2] < top - 4.0 && w.r[3 * m][2] > top - 9.0).collect();
            for &i in &bulk {
                for j in 0..w.n {
                    if i == j {
                        continue;
                    }
                    let mut d = [w.r[3 * i][0] - w.r[3 * j][0], w.r[3 * i][1] - w.r[3 * j][1], w.r[3 * i][2] - w.r[3 * j][2]];
                    d[0] -= w.side * (d[0] / w.side).round();
                    d[1] -= w.side * (d[1] / w.side).round();
                    let r = (d[0] * d[0] + d[1] * d[1] + d[2] * d[2]).sqrt();
                    if r < 4.0 {
                        oo_peak[(r / 0.05) as usize] += 1;
                    }
                    // a hydrogen bond from i's hydrogens to j's oxygen
                    for h in 1..3 {
                        let mut v = [w.r[3 * j][0] - w.r[3 * i + h][0], w.r[3 * j][1] - w.r[3 * i + h][1], w.r[3 * j][2] - w.r[3 * i + h][2]];
                        v[0] -= w.side * (v[0] / w.side).round();
                        v[1] -= w.side * (v[1] / w.side).round();
                        let rv = (v[0] * v[0] + v[1] * v[1] + v[2] * v[2]).sqrt();
                        let b = [w.r[3 * i][0] - w.r[3 * i + h][0], w.r[3 * i][1] - w.r[3 * i + h][1], w.r[3 * i][2] - w.r[3 * i + h][2]];
                        let cos = (v[0] * b[0] + v[1] * b[1] + v[2] * b[2]) / (rv * md::OH);
                        if rv < 2.4 && cos < -0.766 {
                            hb += 1.0 / (bulk.len() as f64 * 100.0);
                        }
                    }
                }
            }
        }
    }
    assert!((t - 300.0).abs() < 8.0, "mean temperature {t}");
    // the first peak of the oxygen-oxygen distribution is at 2.6 to 2.95 Å (TIP3P: 2.77), and
    // the molecules in the bulk each give about 3 hydrogen bonds, one on each side of a pair (1.5 donated)
    let peak = oo_peak.iter().enumerate().max_by_key(|(_, &c)| c).unwrap().0 as f64 * 0.05 + 0.025;
    assert!((2.6..2.95).contains(&peak), "first peak at {peak} Å");
    assert!((1.2..2.2).contains(&hb), "{hb} hydrogen bonds donated per molecule");
    let _ = (ACCEL, K_B);
}

#[test]
fn water_changes_at_every_half_second_of_a_twenty_second_hold() {
    // the picture at three views (the balls, the near copies, the far copies), every half second
    // of twenty: each differs from the one before it, in positions and in the bonds drawn
    for zv in [-8.95, -8.3, -7.7] {
        let mut w = Water::new();
        let mut last = marks(&mut w, zv, NOW);
        let mut seen_bonds = std::collections::BTreeSet::new();
        for k in 1..=40 {
            for _ in 0..30 {
                w.advance(0.5 / 30.0);
                w.tiles(zv - VIEW_DECADES, NOW, 1.0);
            }
            let now = marks(&mut w, zv, NOW);
            assert_ne!(last, now, "z {zv}: nothing changed in the half second to {}", 0.5 * k as f64);
            let moved = last.iter().zip(&now).filter(|(a, b)| a.pos != b.pos).count();
            assert!(moved * 4 > now.len().min(last.len()), "z {zv}: only {moved} of {} marks moved in the half second to {}", now.len(), 0.5 * k as f64);
            seen_bonds.insert(w.bonds());
            last = now;
        }
        assert!(seen_bonds.len() > 5, "the hydrogen bonds make and break: {seen_bonds:?}");
    }
}

#[test]
fn the_atoms_rung_loads_the_engines_own_curve_without_solving_and_steps() {
    let (r, e, f, e2, r_e, d_e, e_inf) = Atoms::curve().expect("the built-in curve parses");
    assert_eq!((r.len(), e.len(), f.len(), e2.len()), (492, 492, 492, 492));
    assert_eq!((r[0], r[491]), (0.3, 10.0));
    assert_eq!((r_e, d_e, e_inf), (1.3886940180177756, 0.20414235210759035, -0.933163699114551));
    assert!(r.windows(2).all(|w| w[1] > w[0]));
    assert!(Atoms::provenance().contains("STO-3G") && Atoms::provenance().contains("492 knots") && Atoms::provenance().contains("commit"));
    let t = Instant::now();
    let mut a = Atoms::new();
    let built = t.elapsed();
    assert!(a.world.ready(), "the curve was accepted: status {}", a.world.status);
    assert_eq!(a.world.sim.n, 2);
    if !cfg!(debug_assertions) {
        assert!(built.as_secs_f64() < 0.05, "built in {built:?}");
    }
    println!("atoms rung built in {built:?}");
    // stretched 15% beyond R_e at the start
    let start = a.bond();
    assert!((start - 1.15 * 1.3886940180177756 * atoms::ANGSTROM_PER_BOHR).abs() < 1e-9, "{start}");
    // off screen it does not step
    a.advance(0.016);
    assert_eq!(a.substeps, 0);
    // on screen it does, the bond stays bound and oscillates about R_e (0.7349 Å)
    let (mut lo, mut hi) = (f64::MAX, f64::MIN);
    let t = Instant::now();
    for _ in 0..600 {
        let m = marks(&mut a, -9.6, 0.0);
        assert_eq!(m.iter().filter(|m| m.kind == Kind::Sphere).count(), 2);
        // the first atom is the origin; the other is a bond away, in Å
        let s: Vec<&Instance> = m.iter().filter(|m| m.kind == Kind::Sphere).collect();
        assert_eq!(s[0].pos, [0.0, 0.0, 0.0]);
        let d = (s[1].pos[0].powi(2) + s[1].pos[1].powi(2) + s[1].pos[2].powi(2)).sqrt() as f64;
        assert!((d - a.bond()).abs() < 1e-5);
        assert!((s[0].size[0] as f64 - 0.694_347 * atoms::ANGSTROM_PER_BOHR).abs() < 1e-6, "the engine's radius for hydrogen, in Å");
        a.advance(1.0 / 60.0);
        lo = lo.min(a.bond());
        hi = hi.max(a.bond());
    }
    let per_frame = t.elapsed() / 600;
    println!("atoms rung: {} substeps in 600 frames, {per_frame:?} a frame, bond {lo:.4} to {hi:.4} Å", a.substeps);
    assert!(a.substeps > 0);
    assert!(lo > 0.55 && lo < 0.7349 && hi > 0.7349 && hi < 0.95, "bond from {lo} to {hi}");
    // the box is the engine's 24 bohr, drawn in Å
    let m = marks(&mut a, -9.6, 0.0);
    let edge = m.iter().filter(|m| m.kind == Kind::Line).map(|m| ((m.aux[0] - m.pos[0]).powi(2) + (m.aux[1] - m.pos[1]).powi(2) + (m.aux[2] - m.pos[2]).powi(2)).sqrt()).fold(0.0f32, f32::max);
    assert!((edge as f64 - 24.0 * atoms::ANGSTROM_PER_BOHR).abs() < 1e-4, "{edge}");
}

#[test]
fn the_nucleus_is_a_proton_at_its_radius_in_a_cloud_of_the_right_size() {
    let mut n = Nucleus::new();
    // 1.5 Bohr radii is the 1s state's mean distance; 6000 dots give it to a few percent
    assert!((n.mean_distance() / (1.5 * nucleus::BOHR_FM) - 1.0).abs() < 0.03, "{}", n.mean_distance());
    for z in [-10.3, -12.0, -14.4] {
        let m = marks(&mut n, z, 0.0);
        let p: Vec<&Instance> = m.iter().filter(|m| m.kind == Kind::Sphere).collect();
        assert_eq!(p.len(), 1, "hydrogen: one proton");
        assert_eq!((p[0].pos, p[0].size[0]), ([0.0; 3], 0.8414), "0.84 fm, in fm");
    }
    // the cloud is there at the atom's scale and gone at the nucleus's; the ring the other way
    let dots = |n: &mut Nucleus, z: f64| marks(n, z, 0.0).iter().filter(|m| m.kind == Kind::Box).count();
    assert!(dots(&mut n, -10.3) > 5900);
    assert!(dots(&mut n, -12.0) > 20 && dots(&mut n, -12.0) < 1500);
    assert_eq!(dots(&mut n, -14.0), 0);
    let ring = |n: &mut Nucleus, z: f64| marks(n, z, 0.0).iter().filter(|m| m.kind == Kind::Line).count();
    assert!(ring(&mut n, -12.0) > 0);
    assert_eq!(ring(&mut n, -14.2), 0);
}


#[test]
fn the_chain_below_the_nucleus_is_the_engines_exact_solve() {
    use hadron::*;
    let _turn = solver();
    // the solve itself, timed: both sectors of the 4-site chain
    let t = Instant::now();
    let r = Record::solve();
    let took = t.elapsed();
    println!("the 4-site chain, both sectors: solved in {took:?}");
    println!("links: sea {:?}, baryon {:?}", r.sea_links, r.baryon_links);
    if !cfg!(debug_assertions) {
        assert!(took.as_secs_f64() < 0.05, "{took:?}");
    }
    assert_eq!(r.exit, (0, 0), "both converged");
    assert_eq!(r.n_det, (216.0, 64.0));
    assert!(r.residual.0 < 1e-9 && r.residual.1 < 1e-9);
    // the numbers the captions quote
    assert!((r.e_sea - E_SEA).abs() < 1e-9 && (r.e_baryon - E_BARYON).abs() < 1e-9 && (r.mass - BARYON_MASS).abs() < 1e-9, "{r:?}");
    assert!((r.mass - (r.e_baryon - r.e_sea) / (2.0 * X.sqrt())).abs() < 1e-12);
    // the sea is half filling on every site; the baryon adds three quarks, mirror-symmetric
    assert!(r.sea.iter().all(|v| (v - 1.5).abs() < 1e-9), "{:?}", r.sea);
    assert!((r.baryon.iter().sum::<f64>() - 9.0).abs() < 1e-9);
    assert!((r.baryon[0] - r.baryon[3]).abs() < 1e-8 && (r.baryon[1] - r.baryon[2]).abs() < 1e-8, "{:?}", r.baryon);
    assert!(r.baryon.iter().zip(&r.sea).all(|(b, s)| b > s), "an excess on every site");
    // the string: the links' energies the captions quote, none negative, mirror-symmetric
    for (got, want) in [(&r.sea_links, SEA_LINKS), (&r.baryon_links, BARYON_LINKS)] {
        assert!(got.len() == 3 && got.iter().zip(want).all(|(a, b)| (a - b).abs() < 1e-8 && *a >= 0.0), "{got:?}");
    }
    // the same again: the solve is deterministic
    assert_eq!(Record::solve(), r);

    // sizes: the chain is the proton's charge diameter long BY CHOICE, in tenths of a fm
    assert!((CHAIN_FM - 1.6828).abs() < 1e-4 && (SPACING_FM - 0.4207).abs() < 1e-4);
    assert!((site_fm(3) - site_fm(0) - 3.0 * SPACING_FM).abs() < 1e-12 && (site_fm(0) + site_fm(3)).abs() < 1e-12);
    let mut h = Hadron::new();
    let m = marks(&mut h, -14.8, 0.0);
    let boxes: Vec<&Instance> = m.iter().filter(|m| m.kind == Kind::Box && m.pos[2] == 0.0 && m.rgba[3] == 255).collect();
    assert_eq!(boxes.len(), 4, "a column per site up to the sea's level");
    for (k, b) in boxes.iter().enumerate() {
        assert!((b.pos[0] as f64 - 10.0 * site_fm(k as u32)).abs() < 1e-5);
        assert!((b.size[2] as f64 - 1.5 * 10.0 * QUARK_FM).abs() < 1e-5, "1.5 quarks high");
    }
    // the excess over the sea stands on it and is three quarks in all
    let excess: f64 = m.iter().filter(|m| m.kind == Kind::Box && m.pos[2] > 1.0).map(|m| m.size[2] as f64 / (10.0 * QUARK_FM)).sum();
    assert!((excess - 3.0).abs() < 1e-5, "{excess}");
    // the string: a tube per link from site to site, its cross-section the link's energy
    let tubes: Vec<&Instance> = m.iter().filter(|m| m.kind == Kind::Rod).collect();
    assert_eq!(tubes.len(), 3);
    for (k, t) in tubes.iter().enumerate() {
        assert!((t.pos[0] as f64 - 10.0 * site_fm(k as u32)).abs() < 1e-5 && (t.aux[0] as f64 - 10.0 * site_fm(k as u32 + 1)).abs() < 1e-5);
        assert!((t.size[0] as f64 - 10.0 * tube_fm(BARYON_LINKS[k])).abs() < 1e-5);
    }
    assert!((tube_fm(4.0 / 3.0) - 0.1).abs() < 1e-12 && (tube_fm(BARYON_LINKS[1]) / tube_fm(BARYON_LINKS[0]) - (BARYON_LINKS[1] / BARYON_LINKS[0]).sqrt()).abs() < 1e-12);
    // the ring is the proton's charge radius
    let ring = m.iter().filter(|m| m.kind == Kind::Line && m.rgba[3] == 150).map(|m| (m.pos[0].powi(2) + m.pos[1].powi(2)).sqrt()).fold(0.0f32, f32::max);
    assert!((ring - 8.414).abs() < 1e-4);

    // the sea rung: four equal columns and its own string
    let mut s = Sea::new();
    let m = marks(&mut s, -15.4, 0.0);
    assert_eq!(m.iter().filter(|m| m.kind == Kind::Box && (m.size[2] as f64 - 1.5 * 10.0 * QUARK_FM).abs() < 1e-5).count(), 4);
    let tubes: Vec<f64> = m.iter().filter(|m| m.kind == Kind::Rod).map(|m| m.size[0] as f64).collect();
    assert!(tubes.len() == 3 && tubes.iter().zip(SEA_LINKS).all(|(r, e)| (r - 10.0 * tube_fm(e)).abs() < 1e-5), "{tubes:?}");
}

#[test]
fn the_baryon_moves_under_the_exact_hamiltonian_only_while_it_is_seen() {
    use hadron::*;
    let _turn = solver();
    let mut h = Hadron::new();
    let start = h.occ.clone();
    // off screen: no step
    h.advance(0.016);
    assert_eq!((h.occ.clone(), h.time), (start.clone(), 0.0));
    // on screen: 600 frames of a sixtieth of a second are 6 units of model time
    let t = Instant::now();
    let mut moved = 0.0f64;
    let (mut lo, mut hi, mut series) = ([f64::MAX; 3], [f64::MIN; 3], Vec::new());
    for _ in 0..600 {
        h.tiles(-17.8, 0.0, 1.0);
        h.advance(1.0 / 60.0);
        moved = moved.max(h.occ.iter().zip(&start).map(|(a, b)| (a - b).abs()).fold(0.0, f64::max));
        assert!(h.links.iter().all(|e| *e >= 0.0));
        for l in 0..3 {
            lo[l] = lo[l].min(h.links[l]);
            hi[l] = hi[l].max(h.links[l]);
        }
        series.push(h.links[0]);
        // quarks are neither made nor lost, and the two readouts hold still
        assert!((h.occ.iter().sum::<f64>() - 9.0).abs() < 1e-8);
        assert!((h.norm - 1.0).abs() < 1e-8, "norm {}", h.norm);
    }
    println!("the baryon rung: {:?} a frame; model time {:.3}; largest change of a site's density {moved:.3}; norm {:.12}", t.elapsed() / 600, h.time, h.norm);
    assert!((h.time - 6.0).abs() < 1e-9, "{}", h.time);
    assert!(moved > 0.01, "the pull moves the density: {moved}");
    // the string swings: each link's energy, and with it its tube's radius
    for l in 0..3 {
        println!("link {l}: energy {:.3} to {:.3}, tube {:.4} to {:.4} fm", lo[l], hi[l], tube_fm(lo[l]), tube_fm(hi[l]));
    }
    assert!(hi[0] - lo[0] > 0.2 && tube_fm(hi[0]) / tube_fm(lo[0]) > 1.3, "the first link's tube swells by a third and more");
    // the first link swings mostly at the pulled chain's first gap: its strongest line over
    // these 6 units of model time (which resolve a frequency to about 1) is at 3.48
    let mean = series.iter().sum::<f64>() / series.len() as f64;
    let power = |w: f64| {
        let (mut c, mut s) = (0.0, 0.0);
        for (i, v) in series.iter().enumerate() {
            let t = (i + 1) as f64 * RATE / 60.0;
            c += (v - mean) * (w * t).cos();
            s += (v - mean) * (w * t).sin();
        }
        (c * c + s * s).sqrt() * 2.0 / series.len() as f64
    };
    let best = (0..=300).map(|k| 1.0 + 0.05 * k as f64).max_by(|a, b| power(*a).total_cmp(&power(*b))).unwrap();
    println!("the first link's strongest line: frequency {best:.2} (the first gap is {FIRST_GAP}), amplitude {:.3}", power(best));
    assert!((best - FIRST_GAP).abs() < 0.5, "{best}");
    // the energy under the pulled Hamiltonian is conserved: one more stretch changes it by nothing
    let e = h.energy;
    for _ in 0..40 {
        h.tiles(-17.8, 0.0, 1.0);
        h.advance(0.05);
    }
    assert!((h.energy - e).abs() < 1e-7, "{} against {e}", h.energy);
    // and it is not the ground state's: the pull changed the Hamiltonian under the state
    assert!((h.energy - E_BARYON).abs() > 0.1);
}

#[test]
fn building_every_rung_and_drawing_a_frame_of_each_is_fast() {
    let _turn = solver();
    let t = Instant::now();
    let mut scenes = inward();
    let built = t.elapsed();
    println!("the inward rungs built in {built:?}");
    let mut worst = (0.0f64, "");
    for s in scenes.iter_mut() {
        let (lo, hi) = s.span();
        for z in [lo + 0.1, 0.5 * (lo + hi), hi - 0.1] {
            s.tiles(z, NOW, 1.0);
            let t = Instant::now();
            let mut n = 0;
            for k in 0..20 {
                n += s.tiles(z, NOW + k as f64 * 0.016, 1.0).iter().map(|t| t.marks.len()).sum::<usize>();
                s.advance(0.016);
            }
            let ms = t.elapsed().as_secs_f64() * 1000.0 / 20.0;
            println!("{:36} z = {z:6.1}: {:6} marks, {ms:.3} ms a frame", s.name(), n / 20);
            if ms > worst.0 {
                worst = (ms, s.name());
            }
        }
    }
    if !cfg!(debug_assertions) {
        assert!(built.as_secs_f64() < 0.05, "built in {built:?}");
        assert!(worst.0 < 5.0, "{} took {} ms a frame", worst.1, worst.0);
    }
}

#[test]
fn what_a_rung_draws_at_a_zoom_does_not_depend_on_the_windows_size() {
    // z is metres per device pixel: a phone and a large screen at one z are handed the same
    // marks, and only the camera differs. The exception is a CONTINUOUS MEDIUM (liquid water, the
    // ground): it has no edge, so it is told the window and draws what the window shows
    // (`crate::view`; `tests/tiling.rs` measures that it fills both windows).
    let media = ["liquid water, molecule by molecule", "the ground underfoot"];
    let band = Band { z_lo: -1.0, z_hi: 4.2, clamp: false };
    let (mut small, mut large) = (Ladder::new(inward(), band), Ladder::new(inward(), band));
    for k in 0..=37 {
        let z = -19.9 + k as f64 * 0.5;
        let a = small.passes(z, 0.8, 0.42, 390.0, 844.0, 3.0, NOW);
        let b = large.passes(z, 0.8, 0.42, 2560.0, 1440.0, 1.0, NOW);
        assert_eq!(a.len(), b.len(), "z = {z}");
        for (p, q) in a.iter().zip(&b) {
            assert_eq!((p.rung, p.weight), (q.rung, q.weight));
            let world = |f: &holon_draw::Frame| f.batches.iter().filter(|b| !b.screen).map(|b| (b.tile, b.kind, b.coarse, b.bytes.clone(), b.params)).collect::<Vec<_>>();
            if media.contains(&small.rungs[p.rung].name) {
                assert!(!world(&p.frame).is_empty() && !world(&q.frame).is_empty(), "z = {z}, rung {}", small.rungs[p.rung].name);
            } else {
                assert!(world(&p.frame) == world(&q.frame), "z = {z}, rung {}", small.rungs[p.rung].name);
            }
        }
    }
}

#[test]
fn the_built_in_curve_is_the_curve_the_engine_solves() {
    // the solve (over a second in release; it is why the rung does not do it) against the file
    let mut solved = holon_draw_atoms::World::new();
    assert_eq!(solved.load(0), 1);
    let mut loaded = Atoms::new();
    let read = |w: &mut holon_draw_atoms::World| {
        let t = w.sim.table_mut();
        (t.knots(), (0..=2000).map(|k| t.eval(0.3 + 9.7 * k as f64 / 2000.0)).collect::<Vec<_>>())
    };
    // energy, slope and curvature at 2001 separations: the same floats
    assert!(read(&mut solved) == read(&mut loaded.world));
    // and the clocks that are functions of the curve alone (dt itself is refined by each
    // scene's own energy envelope, and the two scenes differ)
    let (s, l) = (&solved.sim.timescale, &loaded.world.sim.timescale);
    assert_eq!((s.dt_reference, s.period, s.omega_e), (l.dt_reference, l.period, l.omega_e));
}

/// Triangles the backend draws for a frame's world batches (`holon-draw/web/draw.js`: a
/// sphere is 28 by 14, or 10 by 6 when its batch is coarse; a rod 20 sides, or 8; a box 12,
/// a disc 24, a line 12), and the same if every batch were drawn fine.
fn triangles(f: &holon_draw::Frame) -> (u64, u64) {
    let (mut drawn, mut fine) = (0u64, 0u64);
    for b in f.batches.iter().filter(|b| !b.screen) {
        let (full, cheap) = match b.kind {
            Kind::Sphere => (728, 100),
            Kind::Rod => (80, 32),
            Kind::Box | Kind::Prism | Kind::Line | Kind::Arc => (12, 12),
            Kind::Disc | Kind::Glyph => (24, 24),
            _ => (2, 2),
        };
        drawn += b.count as u64 * if b.coarse { cheap } else { full };
        fine += b.count as u64 * full;
    }
    (drawn, fine)
}

#[test]
fn water_far_from_the_eye_is_drawn_on_the_cheap_mesh_and_near_it_on_the_full_one() {
    let band = Band { z_lo: -1.0, z_hi: 4.2, clamp: false };
    let mut l = Ladder::new(inward(), band);
    let water = l.rungs.iter().position(|r| r.name == "liquid water, molecule by molecule").unwrap();
    let mut seen = Vec::new();
    for k in 0..=30 {
        let z = -12.0 + 0.05 * k as f64;
        let passes = l.passes(z, 0.8, 0.42, 1100.0, 720.0, 1.0, NOW);
        let p = passes.iter().find(|p| p.rung == water).unwrap();
        let (drawn, fine) = triangles(&p.frame);
        println!("water z = {z:6.2}: {:2} tiles fine, {:2} coarse, {drawn:8} triangles ({fine:8} if all were fine), remainder {:.2} px", p.frame.fine, p.frame.coarse, p.frame.remainder_px);
        // what is left coarse is within the pixel the allocator was given
        assert!(p.frame.remainder_px <= 1.0);
        assert!(drawn <= fine);
        // the nearest 300 molecules are in the frame as balls while a ball is 6 pixels and more (a spacing of 20: z under -10.8)
        let balls: u32 = p.frame.batches.iter().filter(|b| b.kind == Kind::Sphere).map(|b| b.count).sum();
        assert!(balls >= 900 || z > -10.85, "{balls}");
        // the moving tiles' balls (the nearest), and every ball of the frame: any on the cheap mesh?
        let near_coarse = p.frame.batches.iter().any(|b| b.kind == Kind::Sphere && (10..20).contains(&b.tile) && b.coarse);
        let all_coarse = p.frame.batches.iter().filter(|b| b.kind == Kind::Sphere).all(|b| b.coarse);
        seen.push((z, drawn, fine, near_coarse, all_coarse));
    }
    // closest in, the near molecules are on the full mesh
    assert!(!seen[0].3);
    // by the time the whole patch is in view every ball is on the cheap one
    let wide = seen.last().unwrap();
    assert!(wide.4, "{wide:?}");
    // never more than 4 million triangles, with the liquid drawn to the window's edge
    assert!(seen.iter().all(|s| s.1 < 4_000_000), "{seen:?}");
    // on a phone what is left coarse is within the pixel too
    let mut phone = Ladder::new(inward(), band);
    for (z, ..) in &seen {
        let passes = phone.passes(*z, 0.8, 0.42, 390.0, 844.0, 3.0, NOW);
        let p = passes.iter().find(|p| p.rung == water).unwrap();
        assert!(p.frame.remainder_px <= 1.0, "z = {z}");
    }
}

#[test]
fn the_specks_diffuse_as_stokes_and_einstein_say_and_stay_in_their_rings() {
    let mut d = Drop::new();
    // D r = kT / 6 pi eta: 0.2139 µm^3/s at 20 C in water, for every speck from 1 nm to 12 µm
    for i in 0..d.specks() {
        let (_, _, r) = d.speck(i);
        assert!((d.diffusion(i) * r - 0.2139).abs() < 0.002, "{i}: {}", d.diffusion(i) * r);
    }
    // the mean squared displacement of the specks that no ring confines in the time (those 50 µm out
    // and over, radius 1 to 12 µm) is 4 D t in the plane: over 100 s, within 40% (15 specks of two
    // coordinates each)
    let free: Vec<usize> = (0..d.specks()).filter(|&i| d.speck(i).1 .0 >= 50.0).collect();
    assert!(free.len() >= 12);
    let start: Vec<(f64, f64)> = free.iter().map(|&i| d.at(i)).collect();
    for _ in 0..2000 {
        d.diffuse(0.05);
    }
    let ratio = free.iter().zip(&start).map(|(&i, s)| ((d.at(i).0 - s.0).powi(2) + (d.at(i).1 - s.1).powi(2)) / (4.0 * d.diffusion(i) * 100.0)).sum::<f64>() / free.len() as f64;
    assert!((0.6..1.4).contains(&ratio), "mean squared displacement over 4 D t: {ratio}");
    // and every speck, however fast it goes, is still in its own ring
    for _ in 0..200 {
        d.diffuse(0.1);
    }
    for i in 0..d.specks() {
        let (rho, (lo, hi), _) = d.speck(i);
        assert!(rho >= lo * (1.0 - 1e-9) && rho <= hi * (1.0 + 1e-9), "{i}: {rho} outside [{lo}, {hi}]");
    }
}

#[test]
fn the_drop_changes_at_every_half_second_of_a_twenty_second_hold() {
    // at a view 20 µm high, the specks of the rings in it (0.4 to 10 µm out, a tenth of a micrometre
    // across and over) move by many pixels in half a second
    let mut d = Drop::new();
    let mut last = marks(&mut d, -4.7, NOW);
    for k in 1..=40 {
        for _ in 0..30 {
            d.advance(0.5 / 30.0);
            d.tiles(-4.7 - VIEW_DECADES, NOW, 1.0);
        }
        let now = marks(&mut d, -4.7, NOW);
        let px = 20.0 / 1000.0;
        let moved = last.iter().zip(&now).filter(|(a, b)| (a.pos[0] - b.pos[0]).hypot(a.pos[1] - b.pos[1]) as f64 > 2.0 * px).count();
        assert!(moved >= 6, "{moved} marks moved two pixels in the half second to {}", 0.5 * k as f64);
        last = now;
    }
}

#[test]
fn a_blade_is_a_cantilever_spring_and_the_wind_is_a_turbulent_field() {
    // a 7 cm blade of this leaf rings at 5 Hz (grass blades are 2 to 15 Hz)
    let f = ground::blade_hz(7.0);
    assert!((f - 5.04).abs() < 0.1, "{f} Hz");
    assert!(ground::blade_hz(4.0) > 14.0 && ground::blade_hz(10.0) < 2.6);
    // a step of the target: the spring overshoots by exp(-pi zeta / sqrt(1 - zeta^2)) = 62% for zeta 0.15,
    // rings at its damped frequency, and settles on the target
    let omega = 2.0 * std::f32::consts::PI * 5.0;
    let (mut s, mut peak, mut peak_at) = ([0.0f32; 4], 0.0f32, 0.0f32);
    for k in 1..=4800 {
        ground::spring(omega, &mut s, [1.0, 0.0], 1.0 / 240.0);
        if s[0] > peak {
            (peak, peak_at) = (s[0], k as f32 / 240.0);
        }
    }
    assert!((peak - 1.0 - 0.621).abs() < 0.03, "peak {peak}");
    let damped = omega * (1.0f32 - 0.15 * 0.15).sqrt();
    assert!((peak_at - std::f32::consts::PI / damped).abs() < 0.01, "peak at {peak_at} s");
    assert!((s[0] - 1.0).abs() < 1e-3 && s[1].abs() < 1e-6, "settles at {:?}", s);
    // the wind: along the mean it averages 1.5 m/s and has a turbulence intensity of 45% (the gusts' standard deviation)
    let w = ground::Wind::new();
    let n = 16000;
    let along: Vec<f64> = (0..n)
        .map(|k| {
            let u = w.at(100.0, -40.0, 0.5 * k as f64);
            let (c, s) = (20f64.to_radians().cos(), 20f64.to_radians().sin());
            u[0] * c + u[1] * s
        })
        .collect();
    let mean = along.iter().sum::<f64>() / n as f64;
    let sd = (along.iter().map(|u| (u - mean).powi(2)).sum::<f64>() / n as f64).sqrt();
    assert!((mean - 1.5).abs() < 0.12, "mean {mean}");
    assert!((sd / 1.5 - 0.45).abs() < 0.08, "intensity {}", sd / 1.5);
    // and it is a FIELD: the gusts are carried downwind at the mean speed (the same at x + U t at t as at x at 0) ...
    let (a, b) = (w.at(0.0, 0.0, 0.0), w.at(150.0 * 20f64.to_radians().cos(), 150.0 * 20f64.to_radians().sin(), 1.0));
    assert!((a[0] - b[0]).abs() < 1e-9 && (a[1] - b[1]).abs() < 1e-9, "{a:?} {b:?}");
    // ... and differs between places a metre apart
    assert_ne!(w.at(0.0, 0.0, 3.0), w.at(100.0, 0.0, 3.0));
}

#[test]
fn the_grass_moves_in_every_half_second_of_a_twenty_second_hold() {
    // a view 2 m high, the lawn's blades in squares 200 pixels across
    let mut g = Ground::new();
    let lines = |g: &mut Ground| -> Vec<Instance> { marks(g, 0.3, NOW).into_iter().filter(|m| m.kind == Kind::Line).collect() };
    let mut last = lines(&mut g);
    assert!(last.len() > 500, "{} blade segments", last.len());
    for k in 1..=40 {
        for _ in 0..30 {
            g.advance(0.5 / 30.0);
            g.tiles(0.3 - VIEW_DECADES, NOW, 1.0);
        }
        let now = lines(&mut g);
        assert_eq!(last.len(), now.len());
        let moved = last.iter().zip(&now).filter(|(a, b)| a.aux != b.aux).count();
        assert!(moved * 2 > now.len(), "{moved} of {} segments moved in the half second to {}", now.len(), 0.5 * k as f64);
        last = now;
    }
}
