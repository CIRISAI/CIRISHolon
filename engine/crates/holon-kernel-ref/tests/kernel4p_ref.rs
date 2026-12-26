//! P0 of `kernel/briefs/PAIR.md`: the referee of two molecules solved together, against the engine's own four states
//! of small pairs and against its record at one hydrogen bond of two waters.

use holon_chem::elements::by_z;
use holon_chem::embed::{solve_embedded, Fragment};
use holon_chem::heitler_london::{fci_block_localised, heitler_london_undeformed};
use holon_kernel_ref::pair4::*;

const NAMES: [&str; 6] = ["E_A", "E_B", "E_es", "E_HL", "E_no", "E"];

/// The nuclei of a pair of a script.
fn nuclei(script: &str, name: &str) -> Vec<At> {
    let all = pairs();
    let list = &all.iter().find(|s| s.0 == script).expect("a script").1;
    list.iter().find(|m| m.0 == name).expect("a pair").1.clone()
}

/// A pair of a script, solved.
fn solved(script: &str, name: &str) -> Head {
    let mut p = Pair4::new();
    for (s, z, a, r) in nuclei(script, name) {
        assert!(p.atom(s, z, a, r[0], r[1], r[2]) >= 0);
    }
    assert_eq!(p.solve(3), 1, "{script} {name}");
    p.head
}

/// The largest difference of two rows of numbers.
fn most_off(a: &[f64], b: &[f64]) -> f64 {
    a.iter().zip(b).map(|(x, y)| (x - y).abs()).fold(0.0, f64::max)
}

#[test]
fn p0_the_energies_of_small_pairs_are_the_engines_own() {
    let mut worst = 0.0f64;
    for (name, m) in pairs().remove(0).1 {
        let side = |s: i32| {
            let mine: Vec<&At> = m.iter().filter(|n| n.0 == s).collect();
            let species = mine.iter().map(|n| by_z(n.1 as u32).expect("one of the ten")).collect();
            Fragment::new(species, mine.iter().map(|n| n.3).collect(), vec![0.0; mine.len()])
        };
        let (a, b) = (side(0), side(1));
        let product = heitler_london_undeformed(&a, &b);
        let stay = fci_block_localised(&a, &b);
        let species: Vec<_> = m.iter().map(|n| by_z(n.1 as u32).expect("one of the ten")).collect();
        let at: Vec<[f64; 3]> = m.iter().map(|n| n.3).collect();
        let whole = solve_embedded(&species, &at, &[]).e_total;
        assert!(stay.converged);
        let theirs = [product.e_a0, product.e_b0, product.e_es, product.e_hl, stay.e_noct, whole];
        let h = solved("small", name);
        let off: Vec<String> = h.energy.iter().zip(theirs).map(|(x, y)| format!("{:.1e}", x - y)).collect();
        println!("{name}: E {whole:.12}, off by {off:?} hartree, norm by {:.1e}", h.norm - product.norm);
        assert!((h.norm - product.norm).abs() < 1e-9);
        worst = worst.max(most_off(&h.energy, &theirs));
        assert!(worst < 1e-9, "{name}");
    }
    println!("the most {worst:.1e} hartree");
}

/// The number that stands after `"key": ` in `text`.
fn number(text: &str, key: &str) -> f64 {
    let at = text.find(&format!("\"{key}\": ")).expect("the key") + key.len() + 4;
    let rest = &text[at..];
    rest[..rest.find([',', '}']).expect("an end")].trim().parse().expect("a number")
}

#[test]
fn p0_the_hydrogen_bond_is_the_engines_record() {
    let record = concat!(env!("CARGO_MANIFEST_DIR"), "/../../../conformance/water_observatory");
    let read = |f: &str| std::fs::read_to_string(format!("{record}/{f}")).expect("the record stands");
    let sector = read("ct1/sector_linear_R2.9.json");
    let served = read("compare0/served.json");
    let served = &served[served.find("\"node\": \"linear_R2.9\"").expect("the node")..];
    let product = read("field6/exchange_R2.9.json");
    let theirs = [
        number(&sector, "e_a0"),
        number(&sector, "e_b0"),
        number(&product, "e_es"),
        number(&sector, "e_hl_undeformed"),
        number(&sector, "e_noct"),
        number(served, "e_exact"),
    ];
    let h = solved("waters", "linear_R2.9");
    for k in 0..6 {
        println!("{:4} {:.12}, off by {:.1e} hartree", NAMES[k], h.energy[k], h.energy[k] - theirs[k]);
    }
    let norm = h.norm - number(&product, "norm");
    println!("passes {:?}, residual {:.2e}, the norm off by {norm:.1e}", h.passes, h.resid);
    assert!(most_off(&h.energy, &theirs) < 2e-9);
    assert_eq!((h.strings, h.dets), (number(&sector, "n_det").sqrt() as i32, number(&sector, "n_det") as i32));
}

/// Each state is allowed one thing more than the one before; at 40 bohr the last three steps are gone; and the frame
/// does not matter.
#[test]
fn p0_the_order_the_distance_and_the_frame() {
    let first = solved("swapped", "HF H2");
    for (script, list) in pairs() {
        if script == "waters" {
            continue;
        }
        for (name, _) in list {
            let h = solved(script, name);
            let [a, b, es, hl, no, e] = h.energy;
            assert!((e <= no) && (no <= hl), "{script} {name}: {:?}", h.energy);
            assert!(most_off(&h.step, &[es, ((hl - a) - b) - es, no - hl, e - no]) == 0.0);
            if script == "far" {
                println!("{name}: steps {:?} hartree", h.step);
                assert!(most_off(&h.step[1..], &[0.0; 3]) < 1e-9);
            }
            if script == "swapped" {
                let turn = if name == "exchanged" { [1, 0, 2, 3, 4, 5] } else { [0, 1, 2, 3, 4, 5] };
                let off = most_off(&h.energy, &turn.map(|k| first.energy[k]));
                println!("{name}: the energies off by {off:.1e} hartree");
                assert!(off < 1e-10);
            }
        }
    }
}

#[test]
fn p0_every_call_counts_whole_and_a_refused_one_moves_no_reading() {
    let choose = |n: i32, k: i32| (0..k).fold(1i32, |c, i| (c * (n - i)) / (i + 1));
    let mut codes = Vec::new();
    for (script, calls) in scripts() {
        if script == "waters" {
            continue;
        }
        let mut p = Pair4::new();
        let mut n = 0;
        for c in calls {
            let before = p.head;
            let ret = run(&mut p, c);
            let h = p.head;
            match c {
                Call::Init => n = 0,
                Call::Atom((_, z, _, _)) if ret >= 0 => n += if z > 2 { 5 } else { 1 },
                Call::Solve(depth) if ret == 1 => {
                    assert_eq!(h.strings, choose(n, h.electrons / 2), "{script} {c:?}");
                    assert_eq!(h.dets, h.strings * h.strings);
                    assert!(h.resid < 1.0 / 262_144.0);
                    assert!(h.passes[0] > 0);
                    assert_eq!((h.energy[4] != 0.0, h.energy[5] != 0.0, h.passes[1] > 0), (depth > 1, depth > 2, depth > 2));
                }
                _ => {
                    assert_eq!(ret, if matches!(c, Call::Solve(_)) { 0 } else { -1 });
                    assert_eq!(h.refusals, before.refusals + 1);
                    let same = Head { refusals: h.refusals, why: h.why, ..before };
                    assert_eq!(format!("{same:?}"), format!("{h:?}"), "{script} {c:?} moved a reading");
                    codes.push(h.why);
                }
            }
        }
    }
    println!("refused {codes:?}");
    assert!((1..=10).all(|k| codes.contains(&k)));
}

#[test]
fn p0_the_pins_are_what_the_referee_computes() {
    let path = concat!(env!("CARGO_MANIFEST_DIR"), "/../../kernel/pins4p.json");
    let pins = pins_json();
    assert!(pins.len() < 1 << 20);
    assert!(std::fs::read_to_string(path).expect("the file stands") == pins, "pins4p.json is another");
}
