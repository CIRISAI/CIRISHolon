//! G0 of S5g (`engine/kernel/briefs/SPREAD.md`, brief 34): the referee's own checks of the spread walk, read before
//! any other S5g test.
//!
//! (a) `pins5g.json` is what this referee computes, and its `refuse` meets every code of the brief; (b) a draw is its
//! key's, formed again in whole numbers of 128 bits, and of 360,000 draws a kind each value's count stands within 3
//! of its error; (c) the turn's two series are the sine's and the cosine's; (d) a spring's width is its closed form,
//! and the free width where no spring stands; (e) widths of zero give the walk as it stood, by bits; (f) a side keeps
//! a molecule's shape, and the two sides stand as far from the middle.
//!
//! The whole numbers of (b), the closed forms of (c) and (d) and the lengths of (f) are this file's own arithmetic,
//! with the host's sine, cosine and hyperbolic tangent.
//!
//! ```text
//! cargo test --release -p holon-kernel-ref --test kernel5g_ref -- --nocapture --test-threads=1
//! ```

use holon_kernel_ref::water5::spread5g::{draw, mix, step_word, turn, wide, word, ROOT3};
use holon_kernel_ref::water5::Mirror;
use holon_kernel_ref::water5l::Cell;
use holon_kernel_ref::water5x::Step;
use holon_kernel_ref::water5z::Hashes;
use holon_render::tip3p::{ACCEL, K_B};
use std::sync::OnceLock;

#[allow(dead_code)]
#[path = "../examples/pin5g.rs"]
mod pins;
use pins::{hashes, pins_json, run_all, run_steps, script, Laid, FIELDS, KERNEL, WIDTHS};

struct All {
    l: Laid,
    h: Hashes,
}

fn all() -> &'static All {
    static A: OnceLock<All> = OnceLock::new();
    A.get_or_init(|| {
        let l = Laid::read();
        let h = hashes(&l);
        All { l, h }
    })
}

fn near(a: f64, b: f64, bar: f64, what: &str) {
    assert!((a - b).abs() <= bar * b.abs(), "{what}: {a} against {b}");
}

#[test]
fn a_the_pins_are_what_the_referee_computes() {
    let a = all();
    let runs = run_all(&a.l, &a.h);
    let why = FIELDS.iter().position(|f| *f == "g_why").expect("a field");
    let refused = runs.iter().find(|r| r.name == "refuse").expect("a script");
    let met: std::collections::BTreeSet<i64> =
        refused.recs.iter().map(|r| if let Cell::Int(x) = r[why] { x } else { -1 }).collect();
    println!("G0 (a): refuse meets the codes {met:?}");
    assert!([1, 2, 3, 4, 5, 6, 8].iter().all(|c| met.contains(c)));
    let file = std::fs::read_to_string(format!("{KERNEL}/pins5g.json")).expect("kernel/pins5g.json");
    assert!(pins_json(&a.h, &runs) == file, "kernel/pins5g.json is not what this referee computes");
    let n: usize = runs.iter().map(|r| r.recs.len()).sum();
    println!("G0 (a): pins5g.json, {n} records of {} scripts, by bits", runs.len());
}

/// The mixer in whole numbers of 128 bits, each product cut to its low 64.
fn mix128(z: u128) -> u128 {
    let low = (1u128 << 64) - 1;
    let mut z = z & low;
    z ^= z >> 30;
    z = (z * 0xBF58_476D_1CE4_E5B9u128) & low;
    z ^= z >> 27;
    z = (z * 0x94D0_49BB_1331_11EBu128) & low;
    z ^ (z >> 31)
}

/// A draw's word by its key, in whole numbers of 128 bits.
fn word128(seed: u32, step: i32, molecule: u32, motion: u32) -> u128 {
    let low = (1u128 << 64) - 1;
    let step1 = (i128::from(step) + 1).rem_euclid(1i128 << 64) as u128;
    let of_step = mix128(u128::from(seed) + ((0x9E37_79B9_7F4A_7C15u128 * step1) & low));
    let key = u128::from((6 * molecule) + motion + 1);
    mix128(of_step ^ ((0xD1B5_4A32_D192_ED03u128 * key) & low))
}

#[test]
fn b_a_draw_is_its_keys() {
    let mut count = 0;
    for (seed, step) in [(7u32, 0i32), (20260, 16), (u32::MAX, -1), (99, i32::MAX), (5, 123_456)] {
        for molecule in (0..1440u32).step_by(7) {
            for motion in 0..6u32 {
                let w = word128(seed, step, molecule, motion);
                let mine = word(step_word(u64::from(seed), i64::from(step)), molecule, motion);
                assert_eq!(u128::from(mine), w, "the word of ({seed}, {step}, {molecule}, {motion})");
                let coin = if w >> 63 == 0 { 1.0 } else { -1.0 };
                let three = [-ROOT3, ROOT3, 0.0, 0.0, 0.0, 0.0][(w % 6) as usize];
                assert_eq!(draw(1, mine).to_bits(), f64::to_bits(coin));
                assert_eq!(draw(2, mine).to_bits(), f64::to_bits(three));
                count += 1;
            }
        }
    }
    assert_eq!(u128::from(mix(1)), mix128(1), "the mixer alone");
    near(ROOT3 * ROOT3, 3.0, 1e-15, "the root of three");
    // 100 steps of 600 molecules: each value's count against its share
    let n = 360_000.0f64;
    let (mut up, mut low, mut high, mut none) = (0.0f64, 0.0f64, 0.0f64, 0.0f64);
    let (mut sum, mut fourth) = (0.0f64, 0.0f64);
    for step in 0..100i64 {
        let of_step = step_word(20260, step);
        for molecule in 0..600u32 {
            for motion in 0..6u32 {
                let w = word(of_step, molecule, motion);
                up += f64::from(u8::from(draw(1, w) > 0.0));
                let c = draw(2, w);
                low += f64::from(u8::from(c < 0.0));
                high += f64::from(u8::from(c > 0.0));
                none += f64::from(u8::from(c == 0.0));
                sum += c * c;
                fourth += (c * c) * (c * c);
            }
        }
    }
    let within = |got: f64, share: f64, what: &str| {
        let error = (n * share * (1.0 - share)).sqrt();
        assert!((got - n * share).abs() <= 3.0 * error, "{what}: {got} of {n}, {} its share", n * share);
        (got - n * share) / error
    };
    let off = [
        within(up, 0.5, "the coins up"),
        within(low, 1.0 / 6.0, "the low value"),
        within(high, 1.0 / 6.0, "the high value"),
        within(none, 2.0 / 3.0, "the middle value"),
    ];
    near(sum / n, 1.0, 0.01, "the three values' second moment");
    near(fourth / n, 3.0, 0.02, "the three values' fourth moment");
    println!("G0 (b): {count} words by whole numbers; of 360,000 draws the four counts stand {off:.2?} errors off");
}

#[test]
fn c_the_turn_is_the_sines_and_the_cosines() {
    let mut most = 0.0f64;
    for k in 1..=1000 {
        let t = f64::from(k) / 1000.0;
        let (s, c) = turn(t * t);
        // one less the cosine is twice the half turn's sine squared, which loses no places
        let half = (0.5 * t).sin();
        most = most.max((s - t.sin() / t).abs()).max((c - (2.0 * half * half) / (t * t)).abs());
    }
    let (s, c) = turn(0.0);
    assert_eq!((s, c), (1.0, 0.5), "no turn");
    let (s, c) = turn(1.0e-8);
    near(s, 1.0 - 1.0e-8 / 6.0, 1e-15, "a small turn's sine");
    near(c, 0.5 - 1.0e-8 / 24.0, 1e-15, "a small turn's cosine");
    assert!(most < 1e-15, "a turn's series stands {most:e} from the host's");
    println!("G0 (c): the two series within {most:.1e} of the host's to 1 rad");
}

#[test]
fn d_a_springs_width_is_its_closed_form() {
    let hbar = 0.0635078f64;
    let mut most = 0.0f64;
    for t in [77.0, 240.0, 300.0, 647.0] {
        let kt = K_B * t;
        for m in [18.0, 0.63, 1.79, 1.16] {
            let free = hbar * hbar * ACCEL / (12.0 * m * kt);
            near(wide(hbar, 0.0, m, t), free, 1e-15, "the free width");
            near(wide(hbar, -5.0, m, t), free, 1e-15, "the free width under a spring that pushes away");
            assert_eq!(wide(hbar, f64::NAN, m, t).to_bits(), wide(hbar, 0.0, m, t).to_bits());
            for x in [1.0e-3, 0.01, 0.0624, 0.0626, 0.3, 1.0, 3.0, 5.0, 12.0, 40.0] {
                // the spring whose quantum is x kT
                let omega = x * kt / hbar;
                let k = m * omega * omega / ACCEL;
                let f = 0.5 * x;
                // under a twentieth the host's difference loses its places, and four terms of the series stand
                let f2 = f * f;
                let series = f2 * (1.0 / 3.0 - f2 * (1.0 / 45.0 - f2 * (2.0 / 945.0 - f2 / 4725.0)));
                let closed = (kt / k) * if f < 0.05 { series } else { f / f.tanh() - 1.0 };
                let got = wide(hbar, k, m, t);
                most = most.max(((got - closed) / closed).abs());
                assert!(got <= free * (1.0 + 1e-12), "a spring's width is at most the free one");
            }
        }
    }
    assert!(most < 1e-11, "a width stands {most:e} of itself from its closed form");
    println!("G0 (d): a spring's width within {most:.1e} of its closed form, the quantum from 0.001 to 40 kT");
}

fn at(steps: &[Step], name: &str) -> usize {
    steps.iter().position(|s| s.name == name).expect("the script has the call")
}

#[test]
fn e_widths_of_zero_give_the_walk_as_it_stood() {
    let a = all();
    let steps = script("zero");
    // the script to its mode, and its walk; the other walks the same calls without the spread's
    let mut spread = pins::module(&a.l);
    let mut plain = pins::module(&a.l);
    let mode = at(&steps, "g_mode");
    run_steps(&mut spread, &steps[..=mode], &a.h, |_, _| ());
    let before: Vec<Step> = steps[..=mode].iter().filter(|s| !s.name.starts_with("g_")).cloned().collect();
    run_steps(&mut plain, &before, &a.h, |_, _| ());
    assert_eq!(spread.u.m.g_read(14), 0.0, "the widths are zero");
    let mut looks = 0;
    for s in &steps[mode + 1..] {
        run_steps(&mut spread, std::slice::from_ref(s), &a.h, |_, _| ());
        if s.name.starts_with("g_") {
            continue;
        }
        run_steps(&mut plain, std::slice::from_ref(s), &a.h, |_, _| ());
        let (x, y): (&Mirror, &Mirror) = (&spread.u.m, &plain.u.m);
        assert_eq!(x.m_steps(), y.m_steps());
        assert_eq!(x.m_state_digest(), y.m_state_digest(), "the places and the velocities after {}", s.name);
        assert_eq!(x.m_e_pot().to_bits(), y.m_e_pot().to_bits(), "the potential after {}", s.name);
        assert_eq!(x.m_e_kin().to_bits(), y.m_e_kin().to_bits(), "the kinetic energy after {}", s.name);
        let same =
            x.g_sites().2.iter().zip(y.g_sites().2).all(|(p, q)| (0..3).all(|c| p[c].to_bits() == q[c].to_bits()));
        assert!(same, "the pushes after {}", s.name);
        looks += 1;
    }
    let m = &spread.u.m;
    assert!(m.g_read(0) > 0.0, "the gap is read");
    assert_eq!(m.g_read(1), 0.0, "the gap of a spread of no width is nothing");
    println!(
        "G0 (e): {} steps, {looks} calls compared by bits; {} looks at the gap, each 0.0",
        m.m_steps(),
        m.g_read(0)
    );
}

#[test]
fn f_a_side_keeps_a_molecules_shape() {
    let a = all();
    let steps = script("spread");
    let upto = at(&steps, "g_side");
    let mut s = pins::module(&a.l);
    run_steps(&mut s, &steps[..upto], &a.h, |_, _| ());
    let n = s.u.m.m_n() as usize;
    let middle: Vec<[f64; 3]> = s.u.m.g_sites().0.to_vec();
    let length = |p: [f64; 3], q: [f64; 3]| (0..3).map(|c| (p[c] - q[c]) * (p[c] - q[c])).sum::<f64>().sqrt();
    let centre = |r: &[[f64; 3]], m: usize| -> [f64; 3] {
        std::array::from_fn(|c| (16.0 * r[3 * m][c] + r[3 * m + 1][c] + r[3 * m + 2][c]) / 18.0)
    };
    let mut sides = Vec::new();
    for (sg, sx) in [(1, 1.002), (-1, 1.002), (0, 1.002)] {
        assert_eq!(s.call(|m: &mut Mirror| m.g_side(sg, sx)), n as i32);
        sides.push(s.u.m.spread.side.clone());
    }
    let (mut shape, mut travel, mut carried) = (0.0f64, 0.0f64, 0.0f64);
    for m in 0..n {
        let c0 = centre(&middle, m);
        for side in &sides {
            for (p, q) in [(0, 1), (0, 2), (1, 2)] {
                let d = length(side[3 * m + p], side[3 * m + q]) - length(middle[3 * m + p], middle[3 * m + q]);
                shape = shape.max(d.abs());
            }
        }
        // the middle is carried whole; the two sides stand a travel's width from it, each its own way
        let [plus, minus, mid] = [0, 1, 2].map(|k| centre(&sides[k], m));
        for c in 0..3 {
            let moved = if c < 2 { 0.002 * c0[c] } else { 0.0 };
            carried = carried.max((mid[c] - c0[c] - moved).abs());
            travel = travel.max(((plus[c] - mid[c]).abs() - WIDTHS[0].sqrt()).abs());
            travel = travel.max(((plus[c] - mid[c]) + (minus[c] - mid[c])).abs());
        }
    }
    assert!(shape < 1e-12, "a side's molecule is {shape:e} angstrom from its shape");
    assert!(carried < 1e-12, "the middle is carried {carried:e} angstrom from its place");
    assert!(travel < 1e-12, "a side's centre stands {travel:e} angstrom from its travel");
    println!("G0 (f): {n} molecules at three sides: shapes within {shape:.1e}, travels within {travel:.1e} angstrom");
}
