//! W0 of `kernel/briefs/DEEP.md`: the referees of a third in two spaces and of a third past second order. S4l's and
//! S4b's pins stand under limits that are a field. The two solvers meet on three of hydrogen's pairs. A limit one
//! past refuses with its code.

use holon_kernel_ref::lim4::{self, Lim4, S4L, S4W};
use holon_kernel_ref::wide4::{self, three_pairs, Wide4, S4B, S4C};

const KJ: f64 = 2625.4996394799;

/// The text of a record's file.
fn file(name: &str) -> String {
    std::fs::read_to_string(format!("{}/../../kernel/{name}", env!("CARGO_MANIFEST_DIR"))).expect(name)
}

fn squares(limits: lim4::Limits) -> Lim4 {
    let mut k = Lim4::within(limits);
    for n in three_pairs() {
        assert!(lim4::run(&mut k, lim4::Call::Atom('t', n)) >= 0);
    }
    k
}

fn whole(limits: wide4::Limits) -> Wide4 {
    let mut k = Wide4::within(limits);
    for n in three_pairs() {
        assert!(wide4::run(&mut k, wide4::Call::Atom('t', n)) >= 0);
    }
    k
}

/// What the three add to their pairs, of the field's levels.
fn field(e: &[[f64; 4]; 7]) -> f64 {
    (((((e[6][0] - e[3][0]) - e[4][0]) - e[5][0]) + e[0][0]) + e[1][0]) + e[2][0]
}

#[test]
fn w0_the_older_pins_are_what_they_were() {
    let short = ["small", "bent", "refuse"];
    let pins = file("pins4l.json");
    for (name, calls) in lim4::scripts().iter().filter(|s| short.contains(&s.0)) {
        let held = |r: String| pins.contains(&format!("\"{name}\":[\n{r}\n],\n"));
        assert!(held(lim4::records(calls)), "S4l's {name} is another");
        // no limit moves a bit of a solve that passes none
        assert!((*name == "refuse") || held(lim4::records_in(S4W, calls)), "S4l's {name} is another within S4w's");
    }
    let pins = file("pins4b.json");
    for (name, calls) in wide4::scripts().iter().filter(|s| short.contains(&s.0)) {
        let held = |r: String| pins.contains(&format!("\"{name}\":[\n{r}\n],\n"));
        assert!(held(wide4::records(calls)), "S4b's {name} is another");
        assert!((*name == "refuse") || held(wide4::records_in(S4C, calls)), "S4b's {name} is another within S4w's");
    }
}

#[test]
fn w0_the_two_solvers_meet_on_three_pairs() {
    let mut a = squares(S4W);
    assert_eq!(a.wide_third(), 1, "code {}", a.head.why);
    let mut b = whole(S4C);
    assert_eq!(b.deep_third(1), 1, "code {}", b.head.why);
    let p = a.head.part;
    let off = [p[2] - b.head.third, p[3] - field(&b.head.level)];
    println!("the third {:.6} kJ/mol, the field's {:.6}", p[2] * KJ, p[3] * KJ);
    println!("off by {:.1e} and {:.1e} hartree", off[0], off[1]);
    assert!(off.iter().all(|v| v.abs() < 1e-7));
    // the narrower space's words are `l_third`'s, by bits, and the rule stands on the six
    let mut c = squares(S4L);
    assert_eq!(c.limit_third(), 1);
    for k in 0..3 {
        assert_eq!(p[2 + k].to_bits(), c.head.part[k].to_bits());
    }
    let limit = p[6] + 1.75 * p[7] - 0.75 * p[4];
    println!("the limit {:.6} kJ/mol, the shift {:.6}", p[1] * KJ, p[0] * KJ);
    assert!((p[1] - limit).abs() < 1e-15 && (p[0] - (limit - p[2])).abs() < 1e-15);
    assert_eq!((a.head.third, a.basis), (p[1], 1));
}

#[test]
fn w0_a_limit_one_past_refuses_with_its_code() {
    // three pairs in the three's functions of aug-cc-pVDZ: 54 functions, 53 empty past one filled, 30 shells
    let of = |functions, filled, empty, active, shells, columns| lim4::Limits {
        functions,
        filled,
        empty,
        active,
        shells,
        columns,
        ..S4L
    };
    let mut k = squares(S4L);
    assert_eq!(k.limit_third(), 1);
    let n = k.columns;
    let third = k.head.third;
    let mut k = squares(of(54, 3, 53, 54, 30, n));
    assert_eq!((k.limit_third(), k.head.third.to_bits()), (1, third.to_bits()));
    for (limits, code) in [
        (of(53, 3, 53, 54, 30, n), 11),
        (of(54, 2, 53, 54, 30, n), 11),
        (of(54, 3, 52, 54, 30, n), 11),
        (of(54, 3, 53, 53, 30, n), 11),
        (of(54, 3, 53, 54, 29, n), 11),
        (of(54, 3, 53, 54, 30, n - 1), 14),
    ] {
        let mut k = squares(limits);
        assert_eq!((k.limit_third(), k.head.why), (0, code), "{limits:?}");
        assert_eq!((k.head.third, k.basis), (0.0, 1));
    }
    let of = |functions, filled, empty, active, shells| wide4::Limits {
        functions,
        filled,
        empty,
        active,
        shells,
        ..S4B
    };
    let mut k = whole(of(54, 3, 53, 54, 30));
    assert_eq!(k.deep_third(1), 1, "code {}", k.head.why);
    for limits in [
        of(53, 3, 53, 54, 30),
        of(54, 2, 53, 54, 30),
        of(54, 3, 52, 54, 30),
        of(54, 3, 53, 53, 30),
        of(54, 3, 53, 54, 29),
    ] {
        let mut k = whole(limits);
        assert_eq!((k.deep_third(1), k.head.why), (0, 11), "{limits:?}");
        assert_eq!(k.head.third, 0.0);
    }
}

#[test]
fn w0_the_pins_are_what_the_referee_computes() {
    let pins = file("pins4w.json");
    let at = pins.find("\n\"deep\":").expect("the second group");
    for (name, calls) in lim4::scripts_w() {
        let r = lim4::records_in(S4W, &calls);
        assert!(pins[..at].contains(&format!("\"{name}\":[\n{r}\n],\n")), "wide {name} is another");
    }
    for (name, calls) in wide4::scripts_w() {
        let r = wide4::records_in(S4C, &calls);
        assert!(pins[at..].contains(&format!("\"{name}\":[\n{r}\n],\n")), "deep {name} is another");
    }
}
