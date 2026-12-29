//! W0 of `kernel/briefs/WEAK.md`: the referee of the nucleus's weak side, against things it does not compute the
//! same way. B9's three second roads are the first three tests. The others read the numbers worked by hand, what a
//! turn does to a word and to a set, what a refused call leaves alone, and the scripts. No test reads a measured
//! number.

use std::f64::consts::{LN_2, PI};

use holon_kernel_ref::closed3::Word;
use holon_kernel_ref::weak3::*;

/// A turn of the walker's two parts as a matrix of two by two, each entry a complex number.
type Two = [[(f64, f64); 2]; 2];

/// The turn about a vector by its length. The two parts take half the angle, as they do in a hop.
fn about(v: [f64; 3]) -> Two {
    let angle = v.iter().map(|x| x * x).sum::<f64>().sqrt();
    let (sin, cos) = (angle / 2.0).sin_cos();
    let [x, y, z] = v.map(|a| if angle == 0.0 { 0.0 } else { a / angle * sin });
    [[(cos, -z), (-y, -x)], [(y, -x), (cos, z)]]
}

fn after(m: Two, first: Two) -> Two {
    let at = |r: usize, c: usize| {
        (0..2).fold((0.0, 0.0), |(re, im), k| {
            let ((a, b), (c, d)) = (m[r][k], first[k][c]);
            (re + a * c - b * d, im + a * d + b * c)
        })
    };
    [[at(0, 0), at(0, 1)], [at(1, 0), at(1, 1)]]
}

/// The first number of the true beat at a word's corner plus `delta` on all three momenta, with a turn by `theta`
/// about (1, 1, 1) after every hop: half the matrix's trace. The turn's vector is `theta` times (1, 1, 1). The beat
/// is one frame of five hops taken three times, each time one axis further on.
fn first_number(w: Word, delta: f64, theta: f64) -> f64 {
    let mut beat = about([0.0; 3]);
    for frame in 0..3 {
        for (step, weight) in [(0, 1.0), (1, 1.0), (2, 2.0), (1, 1.0), (0, 1.0)] {
            let axis = (frame + step) % 3;
            let mut hop = [0.0; 3];
            hop[axis] = weight * (if w.places[axis] { PI } else { 0.0 } + delta);
            beat = after(about([theta; 3]), after(about(hop), beat));
        }
    }
    (beat[0][0].0 + beat[1][1].0) / 2.0
}

#[test]
fn w0_the_read_is_the_true_beats() {
    const D: f64 = 1e-3;
    for w in 0..16 {
        let word = Word::at(w).unwrap();
        let k = corner(word);
        let c = |delta, theta| first_number(word, delta, theta);
        let read = -2.0 * (c(D, D) - c(D, -D) - c(-D, D) + c(-D, -D)) / (4.0 * D * D);
        assert!((read - f64::from(k.read)).abs() < 0.01, "word {w}: {read} against {}", k.read);
        assert!((c(0.0, 0.0) - f64::from(k.beat)).abs() < 1e-12, "word {w}: the beat's sign {}", c(0.0, 0.0));
        // by the number of its π: the read, the hand, and whether the weak force acts
        let pis = word.places.iter().filter(|p| **p).count();
        assert_eq!((k.read, k.hand, k.weak), [(135, 1, 1), (-45, -1, 1), (-1, -1, 0), (3, 1, 0)][pis]);
    }
}

/// A state of three words as 64 whole numbers. A word is 0 an up of spin up, 1 an up of spin down, 2 a down of spin
/// up, 3 a down of spin down.
type Flat = [i32; 64];

/// Three words added over their six orders.
fn six_orders(words: [usize; 3]) -> Flat {
    let mut s = [0; 64];
    for o in [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]] {
        s[16 * words[o[0]] + 4 * words[o[1]] + words[o[2]]] += 1;
    }
    s
}

fn sum(x: i32, s: Flat, y: i32, t: Flat) -> Flat {
    std::array::from_fn(|at| x * s[at] + y * t[at])
}

/// Each of the three words in turn made another, and the results added. `to` gives the word that a word is made and a
/// number.
fn each(s: &Flat, to: [Option<(usize, i32)>; 4]) -> Flat {
    let mut out = [0; 64];
    for (at, v) in s.iter().enumerate() {
        for place in [16, 4, 1] {
            let one = at / place % 4;
            if let Some((new, c)) = to[one] {
                out[at - place * one + place * new] += c * v;
            }
        }
    }
    out
}

fn dot(s: &Flat, t: &Flat) -> i32 {
    s.iter().zip(t).map(|(a, b)| a * b).sum()
}

#[test]
fn w0_the_strengths_from_the_six_orders() {
    // two ups and a down, even under every exchange, spin up over all: two states, and a nucleon is the one mixture
    // that a raising of the spin takes to nothing
    let (a, b) = (six_orders([0, 0, 3]), six_orders([0, 1, 2]));
    let raise = |s: &Flat| each(s, [None, Some((0, 1)), None, Some((2, 1))]);
    for x in -3..=3 {
        for y in -3..=3 {
            assert_eq!(raise(&sum(x, a, y, b)) == [0; 64], x + y == 0, "{x} and {y}");
        }
    }
    let p = sum(1, a, -1, b);
    // the neutron is the proton with each of its ups in turn made a down, and the six orders of two downs and an up
    let n = each(&p, [Some((2, 1)), Some((3, 1)), None, None]);
    assert_eq!(n, sum(-1, six_orders([2, 2, 1]), 1, six_orders([2, 3, 0])));
    for (odd, state) in [(0, &p), (1, &n)] {
        let own = nucleon(odd);
        for at in 0..64 {
            let ones = [at / 16, at / 4 % 4, at % 4].map(|one| (one / 2, one % 2));
            assert_eq!(own.get(&ones).copied().unwrap_or(0), state[at], "odd word {odd}, {ones:?}");
        }
    }
    let moment = [Some((0, 2)), Some((1, -2)), Some((2, -1)), Some((3, 1))];
    let second = Strengths {
        f: dot(&p, &each(&n, [None, None, Some((0, 1)), Some((1, 1))])),
        g: dot(&p, &each(&n, [None, None, Some((0, 1)), Some((1, -1))])),
        n: dot(&p, &p),
        mu_p: dot(&p, &each(&p, moment)),
        mu_n: dot(&n, &each(&n, moment)),
    };
    assert_eq!(strengths(), second);
    assert_eq!(second, Strengths { f: 18, g: 30, n: 18, mu_p: 54, mu_n: -36 });
    assert_eq!(dot(&n, &n), second.n);
}

/// The sum `f` over the energy and not the momentum: 20,000 steps, each read at its middle, with the brief's one
/// factor for both ways and the library's exponential.
fn over_the_energy(end: f64, z: i32, way: i32) -> f64 {
    let step = (end - 1.0) / 20_000.0;
    let point = |j: i32| {
        let e = 1.0 + (f64::from(j) + 0.5) * step;
        let p = (e * e - 1.0).sqrt();
        let x = f64::from(-way * z) * 2.0 * PI * ALPHA * e / p;
        p * e * (end - e).powi(2) * x / (1.0 - (-x).exp())
    };
    (0..20_000).map(point).sum::<f64>() * step
}

#[test]
fn w0_the_sum_is_the_one_over_the_energy() {
    let mut falls = vec![(1, -1, neutron_fall(&strengths()))];
    for row in (0..10).filter_map(mirror_row) {
        let (way, fall) = mirror_fall(&row);
        if way == 1 {
            falls.push((row.z, way, fall));
        }
    }
    assert_eq!(falls.len(), 4);
    for (z, way, fall) in falls {
        let second = over_the_energy(fall.end, z, way);
        assert!((second - fall.f).abs() <= 1e-6 * fall.f, "charge {z}: {} against {second}", fall.f);
    }
    // the exponential's own floor, which no script reaches
    assert_eq!((exp(0.0), exp(-700.5)), (1.0, 0.0));
}

#[test]
fn w0_the_numbers_worked_by_hand() {
    let near = |x: f64, y: f64, half: f64| assert!((x - y).abs() <= half, "{x} against {y}");
    let mut k = Weak3::default();
    assert_eq!(k.neutron(), 1);
    let fall = k.fall;
    near(fall.q_mev, 0.78235, 0.5e-5);
    near(fall.end, 2.531015, 0.5e-6);
    near(fall.f, 1.691779, 0.5e-6);
    near(fall.life, 545.36, 0.5e-2);
    near(fall.ft, 639.5, 0.5e-1);
    // the bar of the lines under this: 64 roundings of a number near 1, more than any of them takes
    let bar = 32.0 * f64::EPSILON;
    let lambda = -f64::from(k.hands.same * k.strengths.g) / f64::from(k.strengths.f);
    assert_eq!(lambda, -5.0 / 3.0);
    let over = 1.0 + 3.0 * lambda * lambda;
    // `ft` does not hold the sum: times 1 + 3λ² it is 2π³ħ·ln 2 over the square of Fermi's constant and the fifth
    // power of the electron's mass, all in GeV
    let gev = electron_mev() / 1000.0;
    let whole = 2.0 * PI.powi(3) * LN_2 * (HBAR / 1000.0) / (G_F.powi(2) * gev.powi(5));
    near(fall.ft * over / whole, 1.0, bar);
    // the three numbers by the brief's forms in λ
    let forms = [1.0 - lambda * lambda, -2.0 * lambda * (lambda + 1.0), 2.0 * lambda * (lambda - 1.0)];
    for (top, form) in k.hands.tops.iter().zip(forms) {
        near(f64::from(*top) / f64::from(k.hands.bottom), form / over, bar);
    }
    assert_eq!((k.hands.same, k.hands.tops, k.hands.bottom), (1, [-16, -20, 80], 84));
    assert_eq!(k.hands.tops[2] - k.hands.tops[1], k.hands.bottom - k.hands.tops[0]);
    // the four mirrors: S3's row, the energy, the way, the sum
    let hand = [(2, 0.8606, 0, 0.0), (3, 1.3431, 1, 0.044548), (4, 1.9992, 1, 3.390680), (8, 3.3750, 1, 124.516856)];
    let rows: Vec<i32> = (-1..=10).filter(|&row| mirror_row(row).is_some()).collect();
    assert_eq!(rows, hand.map(|h| h.0));
    for (row, q_mev, way, f) in hand {
        assert_eq!((k.mirror(row), k.row, k.way), (1, row, way));
        near(k.fall.q_mev, q_mev, 0.5e-4);
        near(k.fall.f, f, 0.5e-6);
        assert_eq!((k.fall.rate, k.fall.life, k.fall.ft), (0.0, 0.0, 0.0));
    }
}

#[test]
fn w0_a_turn_moves_the_beat_alone() {
    let mut k = Weak3::default();
    let word = |i: i32| Word::at(i).unwrap();
    for w in 0..16 {
        let t = k.turn(w);
        assert_eq!((t, k.turn(t)), (w ^ 8, w));
        assert_eq!((word(t).charge6() - word(w).charge6()).abs(), 6);
        // the act alone stands at the corners with one π or none
        let acts = word(w).places.iter().filter(|p| **p).count() <= 1;
        assert_eq!(k.act(w), if acts { w ^ 8 } else { -1 });
    }
    assert_eq!((k.refusals, k.why), (8, 2));
    // a set: its charge after, the charge that left, its kind
    let sets = [
        (0, 0, [6, 5, 3], -6, 6, -1), (0, 1, [14, 13, 3], 6, -6, 1), (0, 2, [14, 5, 11], 6, -6, 1),
        (1, 0, [6, 13, 3], 0, 6, 0), (1, 1, [14, 5, 3], 0, 6, 0), (1, 2, [14, 13, 11], 12, -6, -1),
    ];
    for (z, i, words, q6, gone6, kind) in sets {
        assert_eq!(k.set(z, i), i32::from(kind != -1));
        assert_eq!(k.set, Set { words, q6, gone6, kind });
    }
}

#[test]
fn w0_a_refused_call_moves_two_words_alone() {
    let mut k = Weak3::default();
    k.neutron();
    k.set(0, 1);
    k.mirror(8);
    k.read(0);
    let refused = [
        (Call::Read(-1), 1, -999), (Call::Read(16), 1, -999), (Call::Act(-1), 1, -1), (Call::Act(16), 1, -1),
        (Call::Act(14), 2, -1), (Call::Turn(-1), 1, -1), (Call::Turn(16), 1, -1), (Call::Set(-1, 0), 3, -1),
        (Call::Set(2, 0), 3, -1), (Call::Set(0, -1), 3, -1), (Call::Set(1, 3), 3, -1), (Call::Mirror(-1), 4, 0),
        (Call::Mirror(0), 4, 0), (Call::Mirror(5), 4, 0), (Call::Mirror(10), 4, 0),
    ];
    for (n, (call, code, ret)) in refused.into_iter().enumerate() {
        let before = k.bytes();
        assert_eq!(run(&mut k, call), ret, "{call:?}");
        assert_eq!((k.num(22), k.num(23)), (n as i32 + 1, code), "{call:?}");
        let after = k.bytes();
        assert!(before[..88] == after[..88] && before[96..] == after[96..], "{call:?} moves a byte");
    }
    // a reading outside its range is 0 and no refusal
    assert_eq!((k.num(-1), k.num(24), k.val(-1), k.val(6)), (0, 0, 0.0, 0.0));
    assert_eq!((k.num(20), k.val(0), k.refusals), (8, k.fall.q_mev, 15));
}

#[test]
fn w0_the_scripts_are_b10s() {
    let all = scripts();
    let counts: Vec<(&str, usize)> = all.iter().map(|(name, calls)| (*name, calls.len())).collect();
    assert_eq!(
        counts,
        [("corners", 18), ("act", 18), ("turn", 18), ("sets", 20), ("count", 2), ("fall", 1), ("mirrors", 13)]
    );
    for (name, calls) in all {
        let mut k = Weak3::default();
        for c in calls {
            run(&mut k, c);
            let b = k.bytes();
            assert!(b.len() == BYTES && b[144..].iter().all(|v| *v == 0), "{name}: a spare byte is not 0");
        }
    }
}
