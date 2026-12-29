//! A0 of `kernel/briefs/NITROGEN.md`: the referee of two nitrogen molecules. That the pins of the older tiers are
//! what they were is read by their own tests, `kernel4b_ref` to `kernel4i_ref`, and here on their scripts within the
//! two new limits. A2's lone N2 stands against part 2's numbers, by a program outside the tree on the exact
//! integrals.

use holon_kernel_ref::lim4::{self, Lim4, S4A, S4H};
use holon_kernel_ref::wide4::{self, lone_n2, Shell, Wide4, NITROGEN, S4B, S4K, SPACES};

/// The text of a record's file.
fn file(name: &str) -> String {
    std::fs::read_to_string(format!("{}/../../kernel/{name}", env!("CARGO_MANIFEST_DIR"))).expect(name)
}

/// Every record of a script without its stage 0, the only field that the new shells move: a record's digests stand
/// at its end, `after` of them behind stage 0.
fn but_for_stage_0(records: &str, after: usize) -> Vec<String> {
    records
        .lines()
        .map(|l| {
            let all: Vec<&str> = l.split(',').filter(|s| !s.is_empty()).collect();
            let at = all.len() - after - 1;
            all.iter().enumerate().filter(|(k, _)| *k != at).map(|(_, s)| *s).collect::<Vec<_>>().join(",")
        })
        .collect()
}

#[test]
fn a0_the_older_scripts_are_the_same_within_the_new_limits() {
    std::thread::scope(|s| {
        s.spawn(|| {
            for (name, calls) in lim4::scripts_h().iter().filter(|c| ["next", "water"].contains(&c.0)) {
                let [was, is] = [S4H, S4A].map(|l| lim4::records_in(l, calls));
                assert!(file("pins4h.json").contains(&was), "S4h's {name} is another");
                assert_ne!(was, is, "stage 0 is S4h's");
                assert_eq!(but_for_stage_0(&was, 7), but_for_stage_0(&is, 7), "S4h's {name} within S4a's limits");
            }
        });
        for (name, calls) in wide4::scripts().into_iter().filter(|c| ["small", "turned", "bent"].contains(&c.0)) {
            s.spawn(move || {
                let [was, is] = [S4B, S4K].map(|l| wide4::records_in(l, &calls));
                assert!(file("pins4b.json").contains(&was), "S4b's {name} is another");
                assert_ne!(was, is, "stage 0 is S4b's");
                assert_eq!(but_for_stage_0(&was, 11), but_for_stage_0(&is, 11), "S4b's {name} within S4k's limits");
            });
        }
    });
}

/// Nitrogen's shells are oxygen's in every space: the same orders, functions along the radius and Gaussians. A start
/// gives a nucleus its seven electrons.
#[test]
fn a0_nitrogens_shells_are_oxygens_with_other_numbers() {
    for (space, shells) in NITROGEN.iter().enumerate() {
        let kind = |s: &Shell| (s.0, s.1, s.2);
        assert!(shells.iter().map(kind).eq(lim4::SPACES[space][1].iter().map(kind)), "space {space}");
        assert!(shells.iter().zip(lim4::SPACES[space][1]).all(|(a, b)| a.3 != b.3), "space {space}");
        let start: f64 = shells.iter().map(|s| (2 * s.0 + 1) as f64 * (s.4[0] + s.4[1])).sum();
        assert_eq!(start, 7.0, "space {space}");
    }
    assert_eq!(SPACES.len(), S4K.nitrogen.len());
}

/// Part 2's lone N2: the field, second order, CCSD, the triples, hartree, each past the one before; a wide space has
/// the first two.
const TRIAL: [[f64; 4]; 4] = [
    [-107.4973175656, -0.1561562446, -0.1546596055, -0.0017370648],
    [-108.9598140297, -0.3189227859, -0.3210936683, -0.0136033294],
    [-108.9834904772, -0.3810436019, 0.0, 0.0],
    [-108.9903054451, -0.4032612319, 0.0, 0.0],
];

fn alone(limits: lim4::Limits, space: i32) -> [f64; 2] {
    let mut k = Lim4::within(limits);
    k.space(space);
    for (s, z, a, r) in lone_n2() {
        assert!(k.atom(1, s, z, a, r[0], r[1], r[2]) >= 0);
    }
    assert_eq!(k.solve_one(), 1, "code {}", k.head.why);
    let e = k.head.level[0];
    [e[0], e[1] - e[0]]
}

fn alone_whole(limits: wide4::Limits, space: i32) -> [f64; 4] {
    let mut k = Wide4::within(limits);
    k.space(space);
    for (s, z, a, r) in lone_n2() {
        assert!(k.atom(1, s, z, a, r[0], r[1], r[2]) >= 0);
    }
    assert_eq!(k.solve_one(), 1, "code {}", k.head.why);
    let e = k.head.level[0];
    [e[0], e[1] - e[0], e[2] - e[0], e[3] - e[2]]
}

fn off<const N: usize>(got: [f64; N], space: usize) -> f64 {
    got.iter().zip(TRIAL[space]).map(|(g, t)| (g - t).abs()).fold(0.0, f64::max)
}

/// A2 at the brief's bars. The three wider spaces hold 1e-6 hartree with squares down to 2^-27; the tier's own end at
/// 2^-17, as S4h's do, and hold 1e-5.
#[test]
fn a2_a_lone_molecule_in_the_wider_spaces() {
    std::thread::scope(|s| {
        for space in 1..4 {
            s.spawn(move || {
                let fine = lim4::Limits { least: f64::from_bits(0x3e40_0000_0000_0000), ..S4A };
                let [own, fine] = [S4A, fine].map(|l| off(alone(l, space), space as usize));
                println!("space {space}: off by {own:.1e} hartree, with squares to 2^-27 by {fine:.1e}");
                assert!(fine < 1e-6 && own < 1e-5);
            });
        }
        s.spawn(|| {
            let whole = off(alone_whole(S4K, 1), 1);
            println!("space 1 by the exact integrals: off by {whole:.1e} hartree");
            assert!(whole < 1e-6);
        });
    });
}

/// STO-3G holds 1e-8 hartree on the seven decimals of an exponent and the eight of a coefficient that the outside
/// program has, and 1e-7 on the numbers of the table, which are the published ones.
#[test]
fn a2_a_lone_molecule_in_the_smallest_space() {
    static SHORT: [Shell; 3] = [
        (0, 1, 3, &[99.1061690, 18.0523124, 4.8856602, 0.15432897, 0.53532814, 0.44463454], [2.0, 0.0]),
        (0, 1, 3, &[3.7804559, 0.8784966, 0.2857144, -0.09996723, 0.39951283, 0.70011547], [2.0, 0.0]),
        (1, 1, 3, &[3.7804559, 0.8784966, 0.2857144, 0.15591627, 0.60768372, 0.39195739], [1.0, 0.0]),
    ];
    static THEIRS: [&[Shell]; 2] = [&SHORT, NITROGEN[1]];
    let own = off(alone_whole(S4K, 0), 0);
    let short = off(alone_whole(wide4::Limits { nitrogen: &THEIRS, ..S4K }, 0), 0);
    println!("STO-3G: off by {own:.1e} hartree, on the outside program's digits by {short:.1e}");
    assert!(short < 1e-8 && own < 1e-7);
}

/// On one spot every pair of Gaussians meets: the nitrogens, oxygens and hydrogens that fit in each space never pass
/// the room of the rows, in either solver.
#[test]
fn a0_no_set_of_shells_passes_the_rows_room() {
    // the nuclei on two sides, a hair apart
    let sets = |spaces: i32| {
        (0..spaces).flat_map(|space| {
            (1..6usize).flat_map(move |n| (0..6 - n).flat_map(move |o| (0..=20usize).map(move |h| (space, n, o, h))))
        })
    };
    let nuclei = |n: usize, o: usize, h: usize| {
        let all = (0..n).map(|_| (7, 14)).chain((0..o).map(|_| (8, 16))).chain((0..h).map(|_| (1, 1)));
        all.enumerate().map(|(i, (z, a))| (i32::from(i > 9), z, a, i as f64 / 60.0)).collect::<Vec<_>>()
    };
    let mut most = [0; 2];
    for (space, n, o, h) in sets(4) {
        let mut k = Lim4::within(lim4::Limits { columns: 0, ..S4A });
        k.space(space);
        if nuclei(n, o, h).iter().all(|&(s, z, a, x)| k.atom(2, s, z, a, x, 0.0, 0.0) >= 0) && k.lay_numbers() == 0 {
            most[0] = most[0].max(k.numbers(1).len());
        }
    }
    for (space, n, o, h) in sets(2) {
        let mut k = Wide4::within(S4K);
        k.space(space);
        if nuclei(n, o, h).iter().all(|&(s, z, a, x)| k.atom(2, s, z, a, x, 0.0, 0.0) >= 0) && k.lay_numbers() == 0 {
            most[1] = most[1].max(k.numbers(1).len());
        }
    }
    println!("{} numbers of {} in S4a, {} of {} in S4k", most[0], S4A.room, most[1], S4K.room);
    assert!(most[0] > 0 && most[0] <= S4A.room && most[1] > 0 && most[1] <= S4K.room);
}

#[test]
fn a0_the_tables_and_the_pins_are_what_the_referee_computes() {
    assert!(file("src_s4a/98b_table4a.wat") == lim4::table_wat_a(), "98b_table4a.wat is another");
    assert!(file("src_s4k/98b_table4k.wat") == wide4::table_wat_k(), "98b_table4k.wat is another");
    let pins = file("pins4a.json");
    // the whole place is pin4a's
    for (name, calls) in lim4::scripts_a().iter().filter(|s| ["lone", "pair", "refuse"].contains(&s.0)) {
        assert!(pins.contains(&lim4::records_in(S4A, calls)), "s4a {name} is another");
    }
    for (name, calls) in wide4::scripts_k().iter().filter(|s| s.0 != "place") {
        assert!(pins.contains(&wide4::records_in(S4K, calls)), "s4k {name} is another");
    }
}
