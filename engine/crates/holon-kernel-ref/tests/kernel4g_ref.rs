//! G0 of `kernel/briefs/LAG.md`: the referee of the electrons' lag against things it does not compute the same
//! way. The overlap of a place with itself is stage 2's. Hydrogen's pair moved whole has twice its electrons'
//! kinetic energy. S4l's pins stand. The pins are what it computes.

use holon_kernel_ref::lim4::lag4::{self, Lag4};
use holon_kernel_ref::lim4::{self, hydrogen, water, S4W};

/// The text of a record's file.
fn file(name: &str) -> String {
    std::fs::read_to_string(format!("{}/../../kernel/{name}", env!("CARGO_MANIFEST_DIR"))).expect(name)
}

fn laid(basis: i32, list: Vec<lim4::At>) -> Lag4 {
    let mut g = Lag4::new();
    g.k.space(basis);
    for (s, z, a, r) in list {
        assert!(g.k.atom(3, s, z, a, r[0], r[1], r[2]) >= 0);
    }
    g
}

#[test]
fn g0_a_place_meets_itself_as_stage_two_has_it() {
    let bar = f64::from_bits(0x3d70_0000_0000_0000);
    let mut g = laid(2, water(0, [0.0; 3]));
    assert_eq!(g.k.solve_one(), 1);
    g.keep();
    assert_eq!(g.meet(), 0);
    let n = g.k.n;
    let mut most = 0.0f64;
    for i in 0..n {
        for j in 0..n {
            most = most.max((g.over(i, j) - g.stage_overlap(i, j)).abs());
        }
    }
    println!("{n} functions: the overlaps differ by {most:.2e} at the most, det less 1 is {:.2e}", g.det - 1.0);
    assert!((n == 92) && (most < bar) && ((g.det - 1.0).abs() < bar));
}

#[test]
fn g0_a_pair_of_electrons_moved_whole_has_twice_its_kinetic_energy() {
    let mut g = laid(1, hydrogen(0, [0.1, -0.2, 0.3]));
    let mut b = [0.0f64; 3];
    for (i, k) in [6, 7, 8].into_iter().enumerate() {
        g.step(k);
        assert_eq!(g.whole_body(1, 1), 1);
        b[i] = (g.body[0] + g.body[1]) + g.body[2];
    }
    assert_eq!(g.k.solve_one(), 1);
    let twice = 2.0 * g.kinetic();
    // what is left falls as h^4 and then as h^6: two steps of the same rule take both away
    let (r1, r2) = (((4.0 * b[1]) - b[0]) / 3.0, ((4.0 * b[2]) - b[1]) / 3.0);
    let end = ((16.0 * r2) - r1) / 15.0;
    println!("the axes sum to {b:?}; carried on {end:.12}; twice the kinetic energy {twice:.12}");
    assert!(((end - twice) / twice).abs() < f64::from_bits(0x3eb0_0000_0000_0000));
}

#[test]
fn g0_the_older_pins_are_what_they_were() {
    let short = ["small", "bent", "refuse"];
    let pins = file("pins4l.json");
    for (name, calls) in lim4::scripts().iter().filter(|s| short.contains(&s.0)) {
        let held = |r: String| pins.contains(&format!("\"{name}\":[\n{r}\n],\n"));
        assert!(held(lim4::records(calls)), "S4l's {name} is another");
        assert!((*name == "refuse") || held(lim4::records_in(S4W, calls)), "S4l's {name} is another within S4w's");
    }
}

#[test]
fn g0_the_pins_are_what_it_computes() {
    assert!(file("pins4g.json") == lag4::pins_json(), "pins4g.json is not what the referee computes");
}
