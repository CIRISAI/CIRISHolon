//! V1's own half, V2, V3 and V5's far pair of `kernel/briefs/ARMS.md`: the referee of what a water's arms answer,
//! against closed forms, against itself turned and exchanged, and against its pins. A test that reads a formula also
//! breaks it, and the broken one stands past the bar.

use holon_kernel_ref::arms4::*;
use holon_kernel_ref::atom4::exp_k;
use holon_kernel_ref::water5::fit5y;

const KJ: f64 = 2625.499639;
/// An arm's end, the rigid water of the scripts.
const X: f64 = 1.4386;
const Z: f64 = 1.1253;

/// The two curves on energies of one coordinate each.
fn curves(arm: &dyn Fn(f64) -> f64, angle: &dyn Fn(f64) -> f64) -> Arms {
    let mut k = Arms::new();
    assert_eq!(k.init(X, Z), 1);
    for i in 0..N as i32 {
        let x = k.place(0, i, 0).unwrap();
        k.put(0, i, arm(x));
        let t = k.place(1, i, 2).unwrap();
        k.put(1, i, angle(t));
    }
    assert_eq!((k.curve(0), k.curve(1)), (1, 1), "code {}", k.h.why);
    k
}

/// The lone water's list laid.
fn listed(k: &mut Arms, e: &dyn Fn(f64, f64, f64) -> f64) {
    for i in 0..201 {
        let [a, b, t] = [0, 1, 2].map(|c| k.place(2, i, c).unwrap());
        assert_eq!(k.put(2, i, e(a, b, t)), 1);
    }
}

fn water() -> Arms {
    let mut k = curves(&|x| model(x, 0.0, 0.0), &|t| model(0.0, 0.0, t));
    listed(&mut k, &model);
    assert_eq!(k.lone(), 1);
    k
}

/// What a body adds at the six places of a water, pulled by a slope and a curve a coordinate.
fn six(k: &mut Arms, pull: [(f64, f64); 3]) -> [f64; 6] {
    std::array::from_fn(|j| {
        let p = [0, 1, 2].map(|c| k.place(3, 1 + j as i32, c).unwrap());
        let mut v = model(p[0], p[1], p[2]) - model(0.0, 0.0, 0.0);
        for (x, (g, c)) in p.into_iter().zip(pull) {
            v += g * x + 0.5 * c * x * x;
        }
        v
    })
}

#[test]
fn v1_the_pins_are_the_referees() {
    let path = concat!(env!("CARGO_MANIFEST_DIR"), "/../../kernel/pins4d.json");
    let stood = std::fs::read_to_string(path).expect("read pins4d.json");
    assert!(stood == pins_json(), "pins4d.json is not what the referee computes: run examples/pin4d.rs");
    assert_eq!((24_360u32 * 65_536, V4D_BASE as usize % 65_536), (V4D_BASE, 0));
    assert_eq!((8 * WORDS).div_ceil(65_536), (PAGES - 24_360) as usize);
}

#[test]
fn v2_morses_curve_has_its_closed_form() {
    let (deep, rate) = (0.19, 1.2);
    let k = curves(&|x| deep * (1.0 - exp_k(-(rate * x))).powi(2), &|t| 0.08 * t * t);
    let closed = |mass: f64, n: f64| {
        let w = rate * (2.0 * deep * (1.0 / mass + 1.0 / MO)).sqrt();
        w * (n + 0.5) - (w * (n + 0.5)).powi(2) / (4.0 * deep)
    };
    let own = |n: i32| k.level(0, n) + k.m[CV + 7];
    let miss = (own(0) - closed(MH, 0.0)).abs();
    println!("Morse: {:.10} against {:.10}, off by {miss:.1e} hartree; the second by {:.1e}", own(0), closed(MH, 0.0),
        (own(1) - closed(MH, 1.0)).abs());
    assert!(miss < 1e-7);
    // oxygen's mass for hydrogen's
    assert!((own(0) - closed(MO, 0.0)).abs() > 1e-3);
}

/// Half the sum of the three frequencies of springs `f` under a motion `g`, both at rest: the roots of
/// `|f^1/2 g f^1/2 - w^2| = 0` by the cubic's own trigonometric form.
fn springs(f: [f64; 3], g: [[f64; 3]; 3]) -> f64 {
    let a: [[f64; 3]; 3] = std::array::from_fn(|i| std::array::from_fn(|j| (f[i] * f[j]).sqrt() * g[i][j]));
    let q = (a[0][0] + a[1][1] + a[2][2]) / 3.0;
    let off = a[0][1].powi(2) + a[0][2].powi(2) + a[1][2].powi(2);
    let p = ((0..3).map(|i| (a[i][i] - q).powi(2)).sum::<f64>() / 6.0 + off / 3.0).sqrt();
    let less = |i: usize, j: usize| if i == j { q } else { 0.0 };
    let b: [[f64; 3]; 3] = std::array::from_fn(|i| std::array::from_fn(|j| (a[i][j] - less(i, j)) / p));
    let det = b[0][0] * (b[1][1] * b[2][2] - b[1][2] * b[2][1]) - b[0][1] * (b[1][0] * b[2][2] - b[1][2] * b[2][0])
        + b[0][2] * (b[1][0] * b[2][1] - b[1][1] * b[2][0]);
    let phi = (det / 2.0).clamp(-1.0, 1.0).acos() / 3.0;
    let third = 2.0 * std::f64::consts::PI / 3.0;
    (0..3).map(|n| (q + 2.0 * p * (phi + third * n as f64).cos()).sqrt()).sum::<f64>() / 2.0
}

#[test]
fn v2_three_springs_give_half_their_frequencies() {
    // the motion's factors held at rest, so that the springs have a closed form, cross terms and all
    let f = [0.7, 0.7, 0.3];
    let mut k = curves(&|x| 0.5 * f[0] * x * x, &|t| 0.5 * f[2] * t * t);
    listed(&mut k, &|a, b, t| 0.5 * f[0] * (a * a + b * b) + 0.5 * f[2] * t * t);
    assert_eq!(k.lone(), 1);
    let least = k.m[LN + 10];
    let [r, cos, sin, ga, gt] = [0, 1, 2, 3, 4].map(|n| k.m[SH + n]);
    let (both_arms, arm_angle) = (cos / MO, -sin / (MO * r));
    let g = [[ga, both_arms, arm_angle], [both_arms, ga, arm_angle], [arm_angle, arm_angle, gt]];
    let mut at_rest = |out: bool| {
        k.factors();
        k.m[GC..GC + 7].fill(if out { 0.0 } else { g[0][1] });
        k.m[GS..GS + 49].fill(-g[0][2]);
        k.m[G3..G3 + 343].fill(gt);
        k.levels(least);
        k.level(2, 0) + least
    };
    let (own, closed) = (at_rest(false), springs(f, g));
    println!("three springs: {own:.12} against {closed:.12}, off by {:.1e} hartree", (own - closed).abs());
    assert!((own - closed).abs() < 1e-9);
    // `G_12` out
    assert!((at_rest(true) - closed).abs() > 1e-7);
}

#[test]
fn v2_the_levels_are_the_whole_matrixs() {
    // the two blocks against the 343 places in one matrix, by their own residual: H Phi = w Phi
    let k = water();
    let least = k.m[LN + 10];
    let at = |g: usize| [g / 49, (g / 7) % 7, g % 7];
    let v = |g: usize| {
        let [a, b, t] = at(g);
        let u = (0..28).find(|&u| both(u) == (a.min(b), a.max(b))).unwrap();
        k.m[EN + STARTS[2] + 7 * u + t] - least
    };
    for n in [0, 1, 3, 9] {
        let phi = &k.m[FI + 344 * n..][..343];
        let w = k.level(2, n as i32);
        let mut worst = 0.0f64;
        for g in (0..343).step_by(5) {
            let s: f64 = (0..343).map(|h| k.element(at(g), at(h)) * phi[h]).sum();
            worst = worst.max((s + v(g) * phi[g] - w * phi[g]).abs());
        }
        assert!(worst < 1e-10, "state {n}: {worst:e}");
        assert!((phi.iter().map(|x| x * x).sum::<f64>() - 1.0).abs() < 1e-12);
    }
}

#[test]
fn v3_nothing_pulled_and_exchanged() {
    let mut k = water();
    let own: Vec<u64> = (0..13).map(|n| k.m[LA + n].to_bits()).collect();
    let still = six(&mut k, [(0.0, 0.0); 3]);
    assert_eq!(k.answer(still).unwrap().to_bits(), 0);
    // the lone level left on is no zero
    assert!(k.level(2, 0) > 1e-3);
    for n in 0..13 {
        assert!((k.m[LA + n] - f64::from_bits(own[n])).abs() < 1e-14);
    }
    let pull = [(-0.012, -0.03), (0.003, 0.004), (-0.003, 0.012)];
    let e = six(&mut k, pull);
    let a = k.answer(e).unwrap();
    let mean = [0, 1, 2].map(|c| k.mean(c));
    assert!(a < -1e-5, "the pull answers {a}");
    // the two arms exchanged
    let b = k.answer([e[2], e[3], e[0], e[1], e[4], e[5]]).unwrap();
    assert!((a - b).abs() * KJ < 1e-6 && (k.mean(1) - mean[0]).abs() < 1e-9);
    // an arm for the angle is another water
    let c = k.answer([e[4], e[5], e[2], e[3], e[0], e[1]]).map_or(1.0, |c| (a - c).abs() * KJ);
    assert!(c > 1e-3);
    // the sign
    let turned = k.answer(six_of(&still, &e)).unwrap();
    assert!((a - turned).abs() * KJ > 1e-3);
}

/// The pull of `e` past `still`, its sign changed.
fn six_of(still: &[f64; 6], e: &[f64; 6]) -> [f64; 6] {
    std::array::from_fn(|n| 2.0 * still[n] - e[n])
}

#[test]
fn v3_a_pair_and_a_third() {
    let mut k = water();
    let p = six(&mut k, [(-0.012, -0.03), (0.003, 0.004), (-0.003, 0.012)]);
    let q = six(&mut k, [(0.001, -0.002), (0.0, -0.001), (0.004, 0.02)]);
    let lay = |k: &mut Arms, kind: i32, rest: f64, waters: &[[f64; 6]]| {
        assert_eq!(k.put(kind, 0, rest), 1);
        for (w, e) in waters.iter().enumerate() {
            (0..6).for_each(|j| assert_eq!(k.put(kind, (1 + 6 * w + j) as i32, rest + e[j]), 1));
        }
    };
    lay(&mut k, 3, -150.0, &[p, q]);
    let one = k.pair().unwrap();
    lay(&mut k, 3, -150.0, &[q, p]);
    let two = k.pair().unwrap();
    println!("a pair {:.6} kJ/mol, exchanged off by {:.1e}", one * KJ, ((one - two) * KJ).abs());
    assert!(((one - two) * KJ).abs() < 1e-6);
    // three waters that feel no more than one pair's pull each, the rest of their pairs none
    let still = six(&mut k, [(0.0, 0.0); 3]);
    lay(&mut k, 4, -225.0, &[p, q, still]);
    lay(&mut k, 5, -150.0, &[p, q]);
    lay(&mut k, 6, -150.0, &[still, still]);
    lay(&mut k, 7, -150.0, &[still, still]);
    assert!((k.third().unwrap() * KJ).abs() < 1e-6);
    // a pair's answer left in a third is its whole answer
    lay(&mut k, 5, -150.0, &[still, still]);
    assert!((k.third().unwrap() - one).abs() * KJ < 1e-6);
}

/// The rows of the pins' own script, formed.
fn formed(skip: Option<usize>, q: f64) -> Arms {
    let mut k = Arms::new();
    k.init(X, Z);
    k.charge(q, 0.7402, 0.739);
    for (n, (c, e)) in places().iter().enumerate() {
        if Some(n) != skip {
            k.m[PG..PG + 18].copy_from_slice(c);
            assert!(k.row(*e, 0.02 * e - 1e-4 * field(c)) > 0);
        }
    }
    k.form().expect("a function");
    k
}

fn part(k: &mut Arms, c: &[f64; 18]) -> f64 {
    k.m[PG..PG + 18].copy_from_slice(c);
    k.part().unwrap()
}

#[test]
fn v3_a_pair_turned_or_exchanged_has_one_part() {
    let mut k = formed(None, 0.33);
    let (c, _) = places()[5];
    let own = part(&mut k, &c);
    let mut other = c;
    (0..9).for_each(|n| (other[n], other[9 + n]) = (c[9 + n], c[n]));
    assert!((part(&mut k, &other) - own).abs() * KJ < 1e-6);
    let (s, d) = 0.7f64.sin_cos();
    let mut turned = c;
    for a in 0..6 {
        let [x, y, z] = [c[3 * a], c[3 * a + 1], c[3 * a + 2]];
        turned[3 * a..3 * a + 3].copy_from_slice(&[d * x - s * y + 1.0, z - 2.0, -(s * x + d * y)]);
    }
    assert!((part(&mut k, &turned) - own).abs() * KJ < 1e-6);
    // one water of the two turned is another pair
    other = c;
    other[9..].copy_from_slice(&turned[9..]);
    assert!((part(&mut k, &other) - own).abs() * KJ > 1e-3);
}

#[test]
fn v5_a_far_pair_answers_as_its_charges_alone() {
    let mut k = formed(None, 0.33);
    let (mut c, _) = places()[0];
    let near = part(&mut k, &c);
    let bare = |c: &[f64; 18]| (0.33 * 0.33) * ((0.7402 / 0.739) * (0.7402 / 0.739) - 1.0) * field(c);
    assert!((near - bare(&c)).abs() * KJ > 1e-2);
    (0..3).for_each(|a| c[9 + 3 * a] -= 9.0);
    let far = part(&mut k, &c);
    println!("a far pair: {:.6e} kJ/mol, its charges {:.6e}", far * KJ, bare(&c) * KJ);
    assert!((far - bare(&c)).abs() <= 1e-14 * far.abs() && far != 0.0);
    // the charges' part left out, or not squared
    let ratio = 0.7402 / 0.739;
    assert!((far - (0.33 * 0.33) * (ratio - 1.0) * field(&c)).abs() > 0.4 * far.abs());
}

#[test]
fn v5_a_row_left_out_is_a_fit_without_it() {
    let whole = formed(None, 0.33);
    let list = places();
    let n = list.len();
    for skip in [3, 60, 119] {
        // the same rate and ridge on the others by plain elimination of the ridge's equations
        let (rate, ridge) = (whole.constant(1), whole.constant(2) * n as f64);
        let mut v = vec![[0.0f64; COLS]; n];
        let (mut w, mut y) = (vec![0.0; n], vec![0.0; n]);
        for (i, (c, e)) in list.iter().enumerate() {
            let mut row = [0.0; 20];
            row[..18].copy_from_slice(c);
            columns(&fit5y::coordinates(&row, 8.0), rate, &mut v[i]);
            w[i] = fit5y::weight(*e);
            y[i] = 0.02 * e - 1e-4 * field(c) - whole.m[SH + 7] * field(c);
        }
        let s: Vec<f64> = (0..COLS).map(|j| (v.iter().map(|r| r[j] * r[j]).sum::<f64>() / n as f64).sqrt()).collect();
        let mut a = vec![[0.0f64; COLS + 1]; COLS];
        for i in (0..n).filter(|&i| i != skip) {
            for j in 0..COLS {
                for l in 0..COLS {
                    a[j][l] += v[i][j] / s[j] * v[i][l] / s[l] * w[i] * w[i];
                }
                a[j][COLS] += v[i][j] / s[j] * w[i] * w[i] * y[i];
            }
        }
        (0..COLS).for_each(|j| a[j][j] += ridge);
        for j in 0..COLS {
            for l in (0..COLS).filter(|&l| l != j) {
                let f = a[l][j] / a[j][j];
                (0..=COLS).for_each(|m| a[l][m] -= f * a[j][m]);
            }
        }
        let at: f64 = (0..COLS).map(|j| a[j][COLS] / a[j][j] * v[skip][j] / s[j]).sum();
        let (own, other) = (whole.left(skip as i32), (at - y[skip]) * w[skip]);
        assert!((own - other).abs() < 1e-12, "row {skip}: {own:e} against {other:e}");
    }
}

#[test]
fn v1_the_last_row_and_the_far_mean() {
    let mut k = formed(None, 0.33);
    while k.stands(6) < ROWS as i32 {
        assert!(k.row(0.0, 0.0) > 0);
    }
    assert_eq!((k.row(0.0, 0.0), k.h.why, k.stands(6)), (0, 1, ROWS as i32));
    let mut k = water();
    let e = six(&mut k, [(0.0, 0.0), (0.0, 0.0), (-1.0, 0.0)]);
    let own = k.stage(7);
    assert_eq!((k.answer(e), k.h.why, k.stage(7)), (None, 4, own));
}
