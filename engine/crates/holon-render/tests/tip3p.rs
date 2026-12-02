//! The engine's rigid TIP3P water ([`holon_render::tip3p`]): its slab is a liquid, energy is
//! conserved at constant energy, the bonds are held, the bath holds 300 K, the O-O distribution
//! peaks where TIP3P's does and the molecules hydrogen-bond.
use holon_render::tip3p::*;

#[test]
fn water_is_a_liquid_that_the_dynamics_holds_to_its_model() {
    let text = SLAB;
    // constant energy: the potential at a step plus the kinetic energy of the velocity averaged
    // over the half steps either side of it. It stays within 5% of the kinetic energy over 5 ps
    // (2500 steps; the wander is the 2.5 fs step's noise), and its mean over the last half ps is within 0.3% of its mean over the first
    let mut w = WaterMd::from_text(text).unwrap();
    w.bath = None;
    let kinetic = |a: &[[f64; 3]], b: &[[f64; 3]]| -> f64 {
        a.iter().zip(b).enumerate().map(|(s, (p, q))| 0.5 * MASS[s % 3] * (((p[0] + q[0]) / 2.0).powi(2) + ((p[1] + q[1]) / 2.0).powi(2) + ((p[2] + q[2]) / 2.0).powi(2)) / ACCEL).sum()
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
        assert!((d(0, 1) - OH).abs() < 1e-6 && (d(0, 2) - OH).abs() < 1e-6, "{m}");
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
                        let cos = (v[0] * b[0] + v[1] * b[1] + v[2] * b[2]) / (rv * OH);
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
}


#[test]
fn the_bond_finder_gives_each_molecule_about_one_and_a_half_bonds_donated() {
    let w = WaterMd::slab();
    let per = w.hydrogen_bonds().len() as f64 / w.n as f64;
    assert!((0.9..2.0).contains(&per), "{per} donated per molecule over the whole slab, surface included");
}
