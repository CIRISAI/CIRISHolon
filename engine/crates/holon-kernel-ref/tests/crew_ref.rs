//! The referee of the crew's walk (`engine/kernel/briefs/CREW.md`, part 4) held against things it does not compute the
//! same way. Each test forms its bar from the counts of its operations and prints it, then reads, and then reads again
//! with a fault planted, which it has to convict.
//!
//! - (a) one walker on a plane wave against the closed form, a product of 2 by 2 matrices over the fifteen hops;
//! - (b) the matrix of a set against a product of Kronecker products, one to four walkers;
//! - (c) a beat out and a beat back return the start, S1 to S9;
//! - (d) two walkers whose every meeting is `(1, 0)` against the product of two single runs;
//! - (e) the law of the words against the numbers of `lean/CIRISHolon/ReadCharge.lean`;
//! - (f) a class of an even box against the box, bit for bit, after every call;
//! - (g) relative places at a total momentum against every place, out and back;
//! - (h) a field that only changes the walkers' phases against the walk with no field;
//! - (i) the groups and the tables against the rule as one factor a read and one a meeting, one to six walkers;
//! - (j) the refusals.
//!
//! ```text
//! cargo test --release -p holon-kernel-ref --test crew_ref -- --nocapture --test-threads=2
//! ```

use holon_kernel_ref::crew::*;
use std::f64::consts::{PI, SQRT_2};

// ------------------------------------------------------------------ the bars

/// The largest relative error of one rounding.
const U: f64 = f64::EPSILON / 2.0;

/// The largest relative error after `k` roundings.
fn g(k: usize) -> f64 {
    let x = k as f64 * U;
    x / (1.0 - x)
}

/// A product of two complex doubles, as a share of its size: each part is two products and a sum.
fn product() -> f64 {
    SQRT_2 * g(2)
}

/// One `nw_shift` with no phase, as a share of the state's size. Along axis 2 it copies. Along the others a part is two
/// sums, one after the other, and the two halves it is made of are orthogonal.
fn shift(axis: usize) -> f64 {
    if axis == 2 {
        0.0
    } else {
        g(2)
    }
}

/// A set of `n` walkers turned by its record, `d = 2^n`. A part is a sum of `d` complex products, so each real product
/// in it is rounded `d + 1` times, and the sizes of a unitary matrix's entries have a 2-norm of at most `√d`.
fn turned(n: usize) -> f64 {
    let d = 1usize << n;
    SQRT_2 * g(d + 1) * (d as f64).sqrt()
}

/// The distance, in the Frobenius norm, of a set's matrix from the exact product of its `t = n(n + 1)/2` turns. A term
/// of an entry is `t - 1 + n` products, since the first turn multiplies `(1, 0)`, of `n` entries of the halves, each
/// rounded three times at most, and an entry is `2^n` terms. The sizes of the two halves of the line add up to
/// `[[1, √(2/3)], [√(2/3), 1]]`, whose norm is `√(10/3)`.
fn formed(n: usize) -> f64 {
    let t = n * (n + 1) / 2;
    ((t - 1 + n) as f64 * product() + n as f64 * g(3) + g((1 << n) - 1)) * (10.0f64 / 3.0).powf(n as f64 / 2.0)
}

/// The largest sum of `of` over the ways to part `n` walkers into sets: the sets of a place are turned one after
/// another, and the errors at two places are orthogonal.
fn parted(n: usize, of: &dyn Fn(usize) -> f64) -> f64 {
    (1..=n).map(|k| of(k) + parted(n - k, of)).fold(0.0, f64::max)
}

/// A beat of `n` walkers with no field, as a share of the state's size.
fn beat_bar(n: usize) -> f64 {
    let rule = parted(n, &|k| turned(k) + formed(k));
    HOPS.iter().map(|hop| n as f64 * shift(hop.0) + rule).sum()
}

/// A bar from a sum of errors: `(1 + a)(1 + b).. - 1` is at most `sum / (1 - sum)`. It is printed before any read.
fn bar(test: &str, sum: f64) -> f64 {
    let bar = sum / (1.0 - sum);
    println!("{test}: bar {bar:.3e}");
    bar
}

/// Holds a test: what it reads is within its bar, and every planted fault is past it.
fn hold(test: &str, count: usize, bar: f64, read: f64, plants: &[(&str, f64)]) {
    println!("{test}: {count} compared, read {read:.3e}");
    for (fault, read) in plants {
        println!("{test}: planted, {fault}: {read:.3e}");
    }
    assert!(count > 0, "{test} compares nothing");
    assert!(read <= bar, "{test}: {read:e} is past its bar {bar:e}");
    for (fault, read) in plants {
        assert!(*read > bar, "{test}: a planted fault goes unseen: {fault}, {read:e}");
    }
}

// ------------------------------------------------------------------ this file's own arithmetic

fn plus(a: Z, b: Z) -> Z {
    [a[0] + b[0], a[1] + b[1]]
}

fn times(a: Z, b: Z) -> Z {
    [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]]
}

fn mirror(a: Z) -> Z {
    [a[0], -a[1]]
}

/// The 2-norm of `a - b` over that of `b`.
fn apart(a: &[Z], b: &[Z]) -> f64 {
    assert_eq!(a.len(), b.len());
    let square = |z: Z| z[0] * z[0] + z[1] * z[1];
    let far: f64 = a.iter().zip(b).map(|(a, b)| square([a[0] - b[0], a[1] - b[1]])).sum();
    (far / b.iter().map(|&b| square(b)).sum::<f64>()).sqrt()
}

/// A 2 by 2 matrix, rows then columns.
type M2 = [[Z; 2]; 2];

const ONE: M2 = [[[1.0, 0.0], [0.0, 0.0]], [[0.0, 0.0], [1.0, 0.0]]];

/// `x σx + y σy + z σz`.
fn pauli(x: f64, y: f64, z: f64) -> M2 {
    [[[z, 0.0], [x, -y]], [[x, y], [-z, 0.0]]]
}

/// The spin matrix of an axis.
fn along(axis: usize) -> M2 {
    let on = |a| if a == axis { 1.0 } else { 0.0 };
    pauli(on(0), on(1), on(2))
}

/// The line `(σx + σy + σz)/√3`, its number rounded twice.
fn line() -> M2 {
    let a = (1.0f64 / 3.0).sqrt();
    pauli(a, a, a)
}

/// The sum of the sizes of a row of the line: `(1 + √2)/√3`, a bound of the 2-norm of the sizes.
fn row() -> f64 {
    (1.0 + SQRT_2) / 3f64.sqrt()
}

/// `c - i s G` for a turn `(c, s)`.
fn turn_about([c, s]: Z, g: &M2) -> M2 {
    std::array::from_fn(|i| {
        std::array::from_fn(|j| {
            let c = if i == j { c } else { 0.0 };
            [c + s * g[i][j][1], -s * g[i][j][0]]
        })
    })
}

fn apply(m: &M2, v: [Z; 2]) -> [Z; 2] {
    m.map(|row| plus(times(row[0], v[0]), times(row[1], v[1])))
}

/// `e^(2πi m/12)`. Its parts are 0, 1/2, √3/2 and 1, and only √3/2 is rounded.
fn twelfth(m: usize) -> Z {
    let h = 0.75f64.sqrt();
    let cos = [1.0, h, 0.5, 0.0, -0.5, -h, -1.0, -h, -0.5, 0.0, 0.5, h];
    [cos[m % 12], cos[(m + 9) % 12]]
}

/// A turn of any direction.
fn unit(from: &mut Steps) -> Z {
    let [c, s] = from.turn();
    match from.step() >> 29 {
        0 => [c, s],
        1 => [-s, c],
        2 => [-c, -s],
        _ => [s, -c],
    }
}

/// A state of `len` amplitudes.
fn state(seed: u64, len: usize) -> Vec<Z> {
    let mut from = Steps(seed);
    (0..len).map(|_| [from.double(), from.double()]).collect()
}

/// The three coordinates of walker `j` at the place `i` of a crew on a side.
fn cell(i: usize, j: usize, side: usize) -> [usize; 3] {
    [0, 1, 2].map(|a| i / side.pow((3 * j + a) as u32) % side)
}

/// The turn by which a word is read in a frame, for its mark.
fn read_of(word: Word, mark: bool, frame: usize) -> Z {
    let r = f64::from(read_in(word, frame)) * if mark { -1.0 } else { 1.0 };
    if r == 0.0 {
        [1.0, 0.0]
    } else {
        [C, r * S]
    }
}

/// An edit of a beat: for a hop and the place of a call in it, it changes the call and says whether it is played.
type Edit<'a> = &'a dyn Fn(usize, usize, &mut Call) -> bool;

const AS_IT_IS: Edit = &|_, _, _| true;

fn play(run: &mut Run, back: bool, edit: Edit) {
    for (h, hop) in run.beat(back).into_iter().enumerate() {
        for (k, mut call) in hop.into_iter().enumerate() {
            if edit(h, k, &mut call) {
                run.play(&call);
            }
        }
    }
}

/// The two indices of a block or of a run of links are 1,024 bytes apart.
const WAY_BACK: u32 = 1024;

// ------------------------------------------------------------------ (a) one walker on a plane wave

#[test]
fn a_one_walker_on_a_wave_against_the_closed_form() {
    // by hand a hop is two products of a 2 by 2 matrix and a spin; of the matrices, the hop's entries are rounded once
    // and the read's three times, and each has the norm √2; the wave is one product with a number rounded once, at the
    // start and at the end
    let by_hand = 2.0 * turned(1) + SQRT_2 * (g(1) + g(3));
    let bar = bar("(a)", beat_bar(1) + 15.0 * by_hand + 2.0 * (product() + g(1)));
    let marked = |word| [(word, false), (word, true)];
    let walkers: Vec<(Word, bool)> = [ELECTRON, NEUTRINO, up(0), down(2), anti(ELECTRON)].map(marked).concat();
    let read = |edit: Edit| {
        let (mut most, mut waves) = (0.0f64, 0);
        for (side, class) in [(3, false), (4, false), (4, true), (6, true)] {
            for &(word, mark) in &walkers {
                let crew = Crew::of(&[word], &[mark], side);
                let mut run = if class { crew.on_class() } else { crew }.lay().unwrap();
                // a class holds the cells of even coordinates when a beat starts and when it ends
                let (held, step) = if class { (side / 2, 2) } else { (side, 1) };
                for n in (0..side.pow(3)).map(|n| cell(n, 0, side)) {
                    let wave = |i: usize| {
                        let x = cell(i, 0, held);
                        twelfth(12 / side * step * (n[0] * x[0] + n[1] * x[1] + n[2] * x[2]))
                    };
                    for spin in [[[1.0, 0.0], [0.0, 0.0]], [[0.6, 0.0], [0.0, 0.8]]] {
                        run.set(|i| times(wave(i / 2), spin[i % 2]));
                        play(&mut run, false, edit);
                        // ψ'(x) = P+ ψ(x - w) + P- ψ(x + w), so a wave e^(ikx) is turned by cos(wk) - i sin(wk) σ
                        let mut v = spin;
                        for (h, &(axis, weight)) in HOPS.iter().enumerate() {
                            v = apply(&turn_about(twelfth(12 / side * n[axis] * weight as usize), &along(axis)), v);
                            v = apply(&turn_about(read_of(word, mark, h / 5), &line()), v);
                        }
                        let amplitudes = run.amplitudes();
                        let closed: Vec<Z> = (0..amplitudes.len()).map(|i| times(wave(i / 2), v[i % 2])).collect();
                        most = most.max(apart(&amplitudes, &closed));
                        waves += 1;
                    }
                }
            }
        }
        (most, waves)
    };
    let (most, waves) = read(AS_IT_IS);
    let shifts = |change: fn(&mut Shift)| {
        move |_: usize, _: usize, call: &mut Call| {
            if let Call::Shift(a) = call {
                change(a);
            }
            true
        }
    };
    let other_way = read(&shifts(|a| a.inv = 1)).0;
    let one_for_two = read(&shifts(|a| (a.lo, a.hi) = (a.lo.min(1), a.hi.min(1)))).0;
    let read_back = read(&|h, _, call| {
        if let (6, Call::Collide(a)) = (h, call) {
            a.index += WAY_BACK;
        }
        true
    });
    hold(
        "(a)",
        waves,
        bar,
        most,
        &[
            ("the walker hops the other way", other_way),
            ("a hop of two places taken as one", one_for_two),
            ("the read of one hop turned the other way", read_back.0),
        ],
    );
}

// ------------------------------------------------------------------ (b) the matrix of a set

/// A matrix on the `2^n` lanes, rows then columns.
type Dense = Vec<Vec<Z>>;

/// The Kronecker product of one matrix a walker, the first walker's the outermost.
fn kronecker(parts: &[M2]) -> Dense {
    parts.iter().fold(vec![vec![[1.0, 0.0]]], |left, m| {
        let d = 2 * left.len();
        (0..d).map(|i| (0..d).map(|j| times(left[i / 2][j / 2], m[i % 2][j % 2])).collect()).collect()
    })
}

/// The product over a set of `c - i m s A` for each read and `c - i s A A` for each meeting, each built on all `n`
/// walkers.
fn by_kronecker(n: usize, law: &Law, marks: &[bool], set: &[usize]) -> Dense {
    let on = |walkers: &[usize]| {
        kronecker(&(0..n).map(|k| if walkers.contains(&k) { line() } else { ONE }).collect::<Vec<_>>())
    };
    let mut out = kronecker(&vec![ONE; n]);
    let mut turn = |[c, s]: Z, line: Dense| {
        let mut next = vec![vec![[0.0, 0.0]; 1 << n]; 1 << n];
        for (i, to) in next.iter_mut().enumerate() {
            for (k, a) in line[i].iter().enumerate() {
                let entry = [if i == k { c } else { 0.0 } + s * a[1], -s * a[0]];
                if entry != [0.0, 0.0] {
                    for (to, x) in to.iter_mut().zip(&out[k]) {
                        *to = plus(*to, times(entry, *x));
                    }
                }
            }
        }
        out = next;
    };
    for (t, &k) in set.iter().enumerate() {
        let [c, s] = law.reads[k];
        turn([c, if marks[k] { -s } else { s }], on(&[k]));
        for &l in &set[t + 1..] {
            turn(law.meets[Law::pair(n, k, l)], on(&[k, l]));
        }
    }
    out
}

/// What [`by_kronecker`] misses the exact product by, in the Frobenius norm. A row of a read's factor has two numbers
/// and a meeting's four, so each real product is rounded three or five times. A number of the line is rounded twice, a
/// product of two of them less than seven times, and its product with the sine once more.
fn kronecker_bar(n: usize, law: &Law, set: &[usize]) -> f64 {
    let factor = |[c, s]: Z, numbers: usize, sizes: f64| {
        SQRT_2 * g(numbers + 1) * (c.abs() + s.abs() * sizes) + g(8) * s.abs() * sizes
    };
    let mut sum = 0.0;
    for (t, &k) in set.iter().enumerate() {
        sum += factor(law.reads[k], 2, row());
        sum += set[t + 1..].iter().map(|&l| factor(law.meets[Law::pair(n, k, l)], 4, row() * row())).sum::<f64>();
    }
    sum * f64::from(1 << n).sqrt()
}

/// The record that word `byte` of an index names, as a matrix on the lanes. Its length, its words and its zeros are
/// checked against part 4's.
fn record(bytes: &[u8], index: u32, byte: usize, n: usize) -> Dense {
    let word = |at: usize| u32::from_le_bytes(bytes[at..at + 4].try_into().unwrap()) as usize;
    let double = |at: usize| f64::from_le_bytes(bytes[at..at + 8].try_into().unwrap());
    let zeros = |at: usize| assert!(bytes[at..at + 12].iter().all(|&b| b == 0), "twelve bytes of 0 at {at}");
    let d = 1 << byte.count_ones();
    let mut at = word((index - TABLES) as usize + 4 * byte) - TABLES as usize;
    assert_eq!(word(at), 32 * d, "the record's first word");
    zeros(at + 4);
    at += 16;
    let mut out = vec![vec![[0.0, 0.0]; 1 << n]; 1 << n];
    for row in &mut out {
        for _ in 0..d {
            zeros(at + 4);
            row[word(at) / 16] = [double(at + 16), double(at + 24)];
            at += 32;
        }
    }
    out
}

fn frobenius(a: &Dense, b: &Dense) -> f64 {
    let parts = a.iter().flatten().zip(b.iter().flatten()).map(|(a, b)| [a[0] - b[0], a[1] - b[1]]);
    parts.flatten().map(|x| x * x).sum::<f64>().sqrt()
}

#[test]
fn b_the_matrix_of_a_set_against_kronecker_products() {
    let mut from = Steps(201);
    for n in 1..=4usize {
        // the trials' laws come first, so that the bar is formed from their turns before a matrix is made
        let trials: Vec<(Law, Vec<bool>)> = (0..12)
            .map(|_| {
                let mut turns = |count| (0..count).map(|_| unit(&mut from)).collect();
                let law = Law { reads: turns(n), meets: turns(n * (n - 1) / 2) };
                (law, (0..n).map(|_| from.step() >> 30 == 1).collect())
            })
            .collect();
        let sets: Vec<(usize, Vec<usize>)> =
            (1..1usize << n).map(|byte| (byte, (0..n).filter(|k| byte >> (n - 1 - k) & 1 == 1).collect())).collect();
        let whole = |law: &Law, set: &[usize]| {
            formed(set.len()) * f64::from(1 << (n - set.len())).sqrt() + kronecker_bar(n, law, set)
        };
        let most = trials.iter().flat_map(|t| sets.iter().map(|s| whole(&t.0, &s.1))).fold(0.0, f64::max);
        let test = format!("(b), N = {n}");
        let bar = bar(&test, most);

        let (mut count, mut read, mut unlike, mut unmirrored) = (0, 0.0f64, 0, 0);
        let mut plants = [f64::INFINITY; 3];
        for (law, marks) in &trials {
            let (bytes, hops) = rule_blocks(&[law.clone()], &[marks.clone()]);
            for (byte, set) in &sets {
                let out = record(&bytes, hops[0], *byte, n);
                let back = record(&bytes, hops[0] + WAY_BACK, *byte, n);
                let dense = by_kronecker(n, law, marks, set);
                read = read.max(frobenius(&out, &dense));
                count += 1;
                for (i, j) in (0..1 << n).flat_map(|i| (0..1 << n).map(move |j| (i, j))) {
                    let same = |a: Z, b: Z| a[0] == b[0] && a[1] == b[1];
                    unlike += usize::from(!same(back[i][j], mirror(out[j][i])));
                    unmirrored += usize::from(!same(out[i][j], mirror(out[j][i])));
                }
                // the first walker's mark turned over, the first pair turned the other way, and the first and the last
                // walker's reads exchanged, as if the first were the low bit
                let (first, last) = (set[0], set[set.len() - 1]);
                let mut marked = marks.clone();
                marked[first] = !marked[first];
                plants[0] = plants[0].min(frobenius(&out, &by_kronecker(n, law, &marked, set)));
                if first != last {
                    let mut turned = law.clone();
                    let pair = &mut turned.meets[Law::pair(n, first, set[1])];
                    *pair = mirror(*pair);
                    plants[1] = plants[1].min(frobenius(&out, &by_kronecker(n, &turned, marks, set)));
                    let (mut law, mut marks) = (law.clone(), marks.clone());
                    law.reads.swap(first, last);
                    marks.swap(first, last);
                    plants[2] = plants[2].min(frobenius(&out, &by_kronecker(n, &law, &marks, set)));
                }
            }
        }
        // the least that any set reads
        let plants = [
            ("a mark turned over", plants[0]),
            ("a pair turned the other way", plants[1]),
            ("the first walker taken as the low bit", plants[2]),
        ];
        hold(&test, count, bar, read, &plants[..if n == 1 { 1 } else { 3 }]);
        println!("{test}: numbers of a record back that are not the mirror's {unlike}; of the record out {unmirrored}");
        assert!(unlike == 0 && unmirrored > 0);
    }
}

// ------------------------------------------------------------------ (c) the beat back

#[test]
fn c_a_beat_back_returns_the_start() {
    for script in scripts() {
        let crew = &script.crew;
        let n = crew.walkers();
        let momentum = crew.momentum.is_some_and(|k| k != [0.0; 3]);
        // both calls' roundings; a record times its mirror is one but for twice the distance of the matrix from the
        // exact one and for what the squares of each turn miss one by, two roundings; a link's squares miss it by seven
        // and its two sums by 2√2; the kernel's cosine and sine are three roundings from a turn
        let rule = parted(n, &|k| 2.0 * (turned(k) + formed(k)) + (k * (k + 1) / 2) as f64 * g(2));
        let link = if crew.field.is_some() { n as f64 * (2.0 * turned(1) + g(10)) } else { 0.0 };
        let phase = if momentum { 2.0 * (product() + g(3)) } else { 0.0 };
        let test = format!("(c), {}", script.name);
        let bar = bar(&test, HOPS.iter().map(|hop| 2.0 * n as f64 * shift(hop.0) + rule + link + phase).sum());

        let mut run = crew.lay().unwrap();
        let start = state(script.seed, run.amplitudes().len());
        run.set(|i| start[i]);
        play(&mut run, false, AS_IT_IS);
        let there = run.amplitudes();
        let mut back = |edit: Edit| {
            run.set(|i| there[i]);
            play(&mut run, true, edit);
            apart(&run.amplitudes(), &start)
        };
        let read = back(AS_IT_IS);
        // the last pass of the first hop back
        let pass = n.div_ceil(4) - 1;
        let mut plants = vec![("one pass left out of the way back", back(&|h, k, _| (h, k) != (0, pass)))];
        if n < 5 {
            plants.push(("the way out's tables on the way back", {
                back(&|_, _, call| {
                    if let Call::Collide(a) = call {
                        a.index -= WAY_BACK;
                    }
                    true
                })
            }));
        }
        if momentum {
            plants.push(("the way out's angle on the way back", {
                back(&|_, _, call| {
                    if let Call::Shift(a) = call {
                        a.angle = -a.angle;
                    }
                    true
                })
            }));
        }
        hold(&test, start.len(), bar, read, &plants);
    }
}

// ------------------------------------------------------------------ (d) two walkers who never meet

#[test]
fn d_two_walkers_who_never_meet_are_two_single_runs() {
    // the pair's run, the two single runs, and the product of the two states at the start and at the end
    let bar = bar("(d)", beat_bar(2) + 2.0 * beat_bar(1) + 2.0 * product());
    let pairs = [
        ([ELECTRON, up(1)], [false, true]),
        ([up(0), up(1)], [true, true]),
        ([anti(ELECTRON), ELECTRON], [false, false]),
    ];
    let place = |crew: Crew, class: bool| if class { crew.on_class() } else { crew };
    // the largest and the least distance over the pairs and the places held
    let read = |meets: &dyn Fn(usize, Z) -> Z| {
        let (mut most, mut least, mut count) = (0.0f64, f64::INFINITY, 0);
        for (words, marks) in pairs {
            for (side, class) in [(2usize, false), (3, false), (4, true), (6, true)] {
                let v = (if class { side / 2 } else { side }).pow(3);
                let singles: Vec<[Vec<Z>; 2]> = (0..2)
                    .map(|k| {
                        let mut run = place(Crew::of(&[words[k]], &[marks[k]], side), class).lay().unwrap();
                        let start = state(301 + k as u64, 2 * v);
                        run.set(|i| start[i]);
                        play(&mut run, false, AS_IT_IS);
                        [start, run.amplitudes()]
                    })
                    .collect();
                // the first walker's spin is the high bit and its place the low digit
                let both = |end: usize| -> Vec<Z> {
                    let first = |i: usize| singles[0][end][2 * (i / 4 % v) + (i >> 1 & 1)];
                    let second = |i: usize| singles[1][end][2 * (i / 4 / v) + (i & 1)];
                    (0..4 * v * v).map(|i| times(first(i), second(i))).collect()
                };
                let mut crew = place(Crew::of(&words, &marks, side), class);
                crew.laws = (0..15).map(|h| crew.laws[h / 5].clone()).collect();
                for (h, law) in crew.laws.iter_mut().enumerate() {
                    law.meets[0] = meets(h, law.meets[0]);
                }
                let mut run = crew.lay().unwrap();
                let start = both(0);
                run.set(|i| start[i]);
                play(&mut run, false, AS_IT_IS);
                let far = apart(&run.amplitudes(), &both(1));
                (most, least) = (most.max(far), least.min(far));
                count += start.len();
            }
        }
        (most, least, count)
    };
    let (most, _, count) = read(&|_, _| [1.0, 0.0]);
    let on = read(&|_, words| words).1;
    let faint = read(&|h, _| if h == 6 { [1.0, 1e-11] } else { [1.0, 0.0] }).1;
    let plants = [("the words' own meeting left on", on), ("one hop's meeting with a sine of 1e-11", faint)];
    hold("(d)", count, bar, most, &plants);
}

// ------------------------------------------------------------------ (e) the law of the words

/// How many rows of `ReadCharge.lean` a law misses, and how many there are. `read` is a word's read in a frame and
/// `meet` two words' meeting, each its sine over `S`.
fn rows_missed(read: &dyn Fn(Word, usize) -> f64, meet: &dyn Fn(Word, Word, usize) -> f64) -> (usize, usize) {
    let words: Vec<Word> = (0..32u8).map(|w| [0, 1, 2, 3, 4].map(|b| w >> b & 1)).collect();
    let over = |f: &dyn Fn(usize) -> f64| f(0) + f(1) + f(2);
    let met = |w, v| over(&|f| meet(w, v, f));
    let mut rows: Vec<(f64, f64)> = Vec::new();
    // `inFrame` in whole numbers of its own, and `meets_at_its_read`
    for &w in &words {
        for f in 0..3 {
            rows.push((read(w, f), f64::from(w[3] + w[f]) - 1.0));
            rows.push((meet(w, w, f), read(w, f).abs()));
            rows.push((read(anti(w), f), -read(w, f)));
        }
        // the neutrino meets no word
        rows.push((met(NEUTRINO, w), 0.0));
    }
    // `frames_met`
    rows.push((met(ELECTRON, ELECTRON), 3.0));
    for c in 0..3 {
        rows.push((met(ELECTRON, up(c)), -2.0));
        rows.push((met(ELECTRON, down(c)), 1.0));
        // the brief's table: an up quark is read in the frames that are not its colour, a down quark in the one that is
        rows.extend((0..3).map(|f| (read(up(c), f), if f == c { 0.0 } else { 1.0 })));
        rows.extend((0..3).map(|f| (read(down(c), f), if f == c { -1.0 } else { 0.0 })));
        for d in 0..3 {
            let same = c == d;
            rows.push((met(up(c), up(d)), if same { 2.0 } else { 1.0 }));
            rows.push((met(down(c), down(d)), if same { 1.0 } else { 0.0 }));
            rows.push((met(up(c), down(d)), if same { 0.0 } else { -1.0 }));
        }
    }
    // `one_of_each_colour`
    for (a, b, c) in [(0, 1, 2), (0, 2, 1), (1, 0, 2), (1, 2, 0), (2, 0, 1), (2, 1, 0)] {
        for f in 0..3 {
            rows.push((read(up(a), f) + read(up(b), f) + read(down(c), f), 1.0));
            rows.push((read(up(a), f) + read(down(b), f) + read(down(c), f), 0.0));
        }
    }
    (rows.iter().filter(|(a, b)| a != b).count(), rows.len())
}

#[test]
fn e_the_law_of_the_words_is_the_library_s() {
    // a turn of the law as its sine over `S`, a whole number, with the cosine that belongs to it
    let whole = |[c, s]: Z| {
        assert!(c == if s == 0.0 { 1.0 } else { C });
        s / S
    };
    let read = |w: Word, f: usize| whole(law_of_words(&[w])[f].reads[0]);
    let meet = |w: Word, v: Word, f: usize| whole(law_of_words(&[w, v])[f].meets[0]);
    println!("(e): bar 0 rows");
    let (missed, rows) = rows_missed(&read, &meet);
    let after = rows_missed(&|w, f| read(w, (f + 1) % 3), &|w, v, f| meet(w, v, (f + 1) % 3)).0;
    let is_up = |w: Word| (0..3).any(|c| w == up(c));
    let spread = rows_missed(&|w, f| if is_up(w) { 2.0 / 3.0 } else { read(w, f) }, &meet).0;
    let plants = [
        ("the frame after in the frame's place", after as f64),
        ("two thirds of the turn in every frame for an up quark", spread as f64),
    ];
    hold("(e)", rows, 0.0, missed as f64, &plants);
}

// ------------------------------------------------------------------ (f) a class against the box

/// How many doubles of a class are not the box's, bit for bit, after every call, with how many more doubles of the box
/// are not zero than the class has; and how many were compared. `edit` changes the class's calls.
fn class_against_box(words: &[Word], marks: &[bool], side: usize, ways: &[bool], edit: Edit) -> (usize, usize) {
    let (n, held) = (words.len(), side / 2);
    let crew = Crew::of(words, marks, side);
    let mut whole = crew.clone().lay().unwrap();
    let mut class = crew.on_class().lay().unwrap();
    let start = state(401, class.amplitudes().len());
    let lanes = 1usize << n;
    // an index of the class as the box's: a coordinate is twice the class's, and one more after an odd number of hops
    // of one place
    let at = |i: usize, odd: &[[usize; 3]]| {
        let place = |j: usize| {
            let u = cell(i / lanes, j, held);
            (0..3).map(|a| (2 * u[a] + odd[j][a]) * side.pow((3 * j + a) as u32)).sum::<usize>()
        };
        i % lanes + lanes * (0..n).map(place).sum::<usize>()
    };
    let mut odd = vec![[0usize; 3]; n];
    class.set(|i| start[i]);
    let mut spread = vec![[0.0, 0.0]; whole.amplitudes().len()];
    for (i, z) in start.iter().enumerate() {
        spread[at(i, &odd)] = *z;
    }
    whole.set(|i| spread[i]);
    let (mut differ, mut compared) = (0, 0);
    for &back in ways {
        for (h, (a, b)) in whole.beat(back).into_iter().zip(class.beat(back)).enumerate() {
            let (axis, weight) = HOPS[if back { 14 - h } else { h }];
            for (k, (a, mut b)) in a.into_iter().zip(b).enumerate() {
                edit(h, k, &mut b);
                whole.play(&a);
                class.play(&b);
                if let Call::Shift(a) = a {
                    // the walker of this call, by its bit
                    let j = n - 1 - (a.spin / 16).trailing_zeros() as usize;
                    odd[j][axis] ^= weight as usize & 1;
                }
                let (big, small) = (whole.amplitudes(), class.amplitudes());
                let filled = |s: &[Z]| s.iter().flatten().filter(|&&x| x != 0.0).count();
                for (i, z) in small.iter().enumerate() {
                    let here = big[at(i, &odd)];
                    differ += (0..2).filter(|&part| here[part].to_bits() != z[part].to_bits()).count();
                }
                differ += filled(&big).abs_diff(filled(&small));
                compared += 2 * small.len();
            }
        }
    }
    (differ, compared)
}

#[test]
fn f_a_class_of_an_even_box_is_the_box() {
    println!("(f): bar 0 doubles");
    let (electron, positron) = (ELECTRON, anti(ELECTRON));
    let (one, two, three) = ([electron], [electron, up(1)], [positron, up(0), down(0)]);
    let (mut differ, mut compared) = (0, 0);
    let both = [false, true];
    for (words, marks, side, ways) in [
        (&one[..], &[true][..], 4, &both[..]),
        (&one, &[false], 6, &both),
        (&one, &[false], 12, &both),
        (&two, &[false, true], 4, &both),
        (&two, &[true, true], 6, &both),
        (&three, &[false, true, true], 4, &both[..1]),
    ] {
        let (d, c) = class_against_box(words, marks, side, ways, AS_IT_IS);
        (differ, compared) = (differ + d, compared + c);
    }
    // the half of a hop of one never turned over, and the two halves exchanged at one hop
    let still = |_: usize, _: usize, call: &mut Call| {
        if let Call::Shift(a) = call {
            if a.lo + a.hi == 1 {
                (a.lo, a.hi) = (0, 1);
            }
        }
        true
    };
    let once = |h: usize, _: usize, call: &mut Call| {
        if let (4, Call::Shift(a)) = (h, call) {
            (a.lo, a.hi) = (a.hi, a.lo);
        }
        true
    };
    let plants = [
        ("the half never turned over", class_against_box(&two, &[true, true], 6, &both, &still).0 as f64),
        ("the halves exchanged at one hop", class_against_box(&one, &[false], 12, &both, &once).0 as f64),
    ];
    hold("(f)", compared, 0.0, differ as f64, &plants);
}

// ------------------------------------------------------------------ (g) relative places

#[test]
fn g_relative_places_at_a_momentum_are_the_whole_box() {
    let cases: [(&[Word], &[bool], usize, bool, [usize; 3]); 5] = [
        (&[ELECTRON], &[true], 6, true, [1, 2, 3]),
        (&[ELECTRON, up(1)], &[false, true], 3, false, [1, 0, 2]),
        (&[up(0), down(0)], &[true, false], 6, true, [5, 3, 1]),
        (&[anti(ELECTRON), up(2), down(1)], &[false, true, true], 6, true, [1, 2, 4]),
        (&[ELECTRON, up(1), down(1)], &[true, false, true], 3, false, [2, 1, 1]),
    ];
    for (words, marks, side, class, n) in cases {
        let walkers = words.len();
        let k = n.map(|n| 2.0 * PI * n as f64 / side as f64);
        // a phase is one product; its angle is rounded three times and its cosine and sine, with the reduction, four;
        // the wave is a product with a number rounded once, at the start and at the end
        let phases: f64 = HOPS.iter().map(|&(a, w)| product() + g(4) + g(3) * k[a] * f64::from(w)).sum();
        let one_way = 2.0 * beat_bar(walkers) + phases;
        let places = if class { "class" } else { "box" };
        let test = format!("(g), N = {walkers}, {places} of side {side}, K = 2π {n:?}/{side}");
        let bar = bar(&test, 2.0 * one_way + 2.0 * (product() + g(1)));

        let crew = Crew::of(words, marks, side);
        let crew = if class { crew.on_class() } else { crew };
        let (held, step) = if class { (side / 2, 2) } else { (side, 1) };
        let (v, lanes) = (held.pow(3), 1usize << walkers);
        let mut whole = crew.clone().lay().unwrap();
        let mut relative = crew.relative(k).lay().unwrap();
        let start = state(501, relative.amplitudes().len());
        // the state of the whole box that the relative one stands for: each place from the last walker's, and the wave
        // at the last walker's own
        let stands_for = |s: &[Z]| -> Vec<Z> {
            (0..lanes * v.pow(walkers as u32))
                .map(|i| {
                    let last = cell(i / lanes, walkers - 1, held);
                    let from_last = |j: usize| {
                        let x = cell(i / lanes, j, held);
                        (0..3).map(|a| (x[a] + held - last[a]) % held * held.pow((3 * j + a) as u32)).sum::<usize>()
                    };
                    let at: usize = (0..walkers - 1).map(from_last).sum();
                    let wave = twelfth(12 / side * step * (n[0] * last[0] + n[1] * last[1] + n[2] * last[2]));
                    times(wave, s[i % lanes + lanes * at])
                })
                .collect()
        };
        let first = stands_for(&start);
        whole.set(|i| first[i]);
        let boxes = [false, true].map(|back| {
            play(&mut whole, back, AS_IT_IS);
            whole.amplitudes()
        });
        // the larger distance of the two, after the beat out and after the beat back
        let mut read = |angle: &dyn Fn(bool, f64) -> f64| {
            relative.set(|i| start[i]);
            let far = [false, true].map(|back| {
                play(&mut relative, back, &|_, _, call| {
                    if let Call::Shift(a) = call {
                        a.angle = angle(back, a.angle);
                    }
                    true
                });
                apart(&stands_for(&relative.amplitudes()), &boxes[usize::from(back)])
            });
            far[0].max(far[1])
        };
        let plants = [
            ("momentum zero in its place", read(&|_, _| 0.0)),
            ("the way out's angle on the way back", read(&|back, angle| if back { -angle } else { angle })),
        ];
        hold(&test, 2 * first.len(), bar, read(&|_, angle| angle), &plants);
    }
}

// ------------------------------------------------------------------ (h) a field that only changes phases

#[test]
fn h_a_field_of_phases_is_the_walk_with_no_field() {
    let cases: [(&[Word], &[bool], usize, usize); 2] =
        [(&[ELECTRON], &[true], 7, 300), (&[up(0), anti(ELECTRON)], &[false, true], 3, 20)];
    for (words, marks, side, unturned) in cases {
        let (n, v) = (words.len(), side.pow(3));
        // both runs; for each hop and walker in the field a call, two sums to form the matrix, a product for each of
        // its two turns, and the seven roundings by which a phase's squares miss one; a product for each walker at both
        // ends
        let link_bar = turned(1) + SQRT_2 * g(1) + product() + g(7);
        let test = format!("(h), N = {n}, box of side {side}");
        let bar = bar(&test, 2.0 * beat_bar(n) + 15.0 * n as f64 * link_bar + 2.0 * n as f64 * product());

        // a phase for each walker and each place, at the start and after each hop
        let mut from = Steps(601);
        let phases: Vec<Z> = (0..16 * n * v).map(|_| unit(&mut from)).collect();
        let phase = |h: usize, j: usize, s: usize| phases[(h * n + j) * v + s];
        let mut field: Vec<[Z; 4]> = Vec::new();
        for (h, &(axis, weight)) in HOPS.iter().enumerate() {
            for (j, s) in (0..n).flat_map(|j| (0..v).map(move |s| (j, s))) {
                // the part along the axis comes from `weight` places before, the part against it from as many after
                let source = |step: usize| {
                    let (x, stride) = (cell(s, 0, side)[axis], side.pow(axis as u32));
                    s - x * stride + (x + step) % side * stride
                };
                let turn = |from: usize| times(phase(h + 1, j, s), mirror(phase(h, j, from)));
                field.push(link(axis, turn(source(side - weight as usize)), turn(source(weight as usize))));
            }
        }
        let turn_all = |h: usize, psi: &[Z]| -> Vec<Z> {
            let place = |i: usize, j: usize| (i >> n) / v.pow(j as u32) % v;
            let turn = |(i, &z): (usize, &Z)| (0..n).fold(z, |z, j| times(z, phase(h, j, place(i, j))));
            psi.iter().enumerate().map(turn).collect()
        };
        let mut free = Crew::of(words, marks, side).lay().unwrap();
        let start = state(602, free.amplitudes().len());
        free.set(|i| start[i]);
        play(&mut free, false, AS_IT_IS);
        let expected = turn_all(15, &free.amplitudes());
        let read = |field: Vec<[Z; 4]>, edit: Edit| {
            let mut run = Crew { field: Some(field), ..Crew::of(words, marks, side) }.lay().unwrap();
            let start = turn_all(0, &start);
            run.set(|i| start[i]);
            play(&mut run, false, edit);
            apart(&run.amplitudes(), &expected)
        };
        let mut one_link = field.clone();
        one_link[7 * n * v + unturned] = [ONE[0][0], ONE[0][1], ONE[1][0], ONE[1][1]];
        // after the first walker's shift come its runs, one call each
        let runs = v.div_ceil(255);
        let plants = [
            ("one link left unturned", read(one_link, AS_IT_IS)),
            ("the last of a walker's runs left out at one hop", read(field.clone(), &|h, k, _| (h, k) != (3, runs))),
        ];
        hold(&test, expected.len(), bar, read(field, AS_IT_IS), &plants);
    }
}

// ------------------------------------------------------------------ (i) the rule by its factors

/// One hop of every walker on a box, each by the two halves `(1 ± σ)/2` of its own spin matrix.
fn hop_by_halves(n: usize, side: usize, (axis, weight): (usize, u32), mut psi: Vec<Z>) -> Vec<Z> {
    let sigma = along(axis);
    for j in 0..n {
        let (bit, stride) = (1usize << (n - 1 - j), side.pow((3 * j + axis) as u32));
        psi = (0..psi.len())
            .map(|i| {
                let (place, lane) = (i >> n, i & ((1 << n) - 1));
                let x = place / stride % side;
                let (b, mut sum) = (usize::from(lane & bit != 0), [0.0, 0.0]);
                for (sign, step) in [(1.0, side - weight as usize % side), (-1.0, weight as usize)] {
                    let from = place - x * stride + (x + step) % side * stride;
                    for c in 0..2 {
                        let entry = [0, 1].map(|part| 0.5 * (ONE[b][c][part] + sign * sigma[b][c][part]));
                        sum = plus(sum, times(entry, psi[from << n | (lane & !bit | c * bit)]));
                    }
                }
                sum
            })
            .collect();
    }
    psi
}

/// The rule at every place: a factor `c - i m s A` for each read and a factor `c - i s A A` for each pair that shares a
/// place, one after another. `place` gives a walker's place at each place of the crew.
fn rule_by_factors(n: usize, place: &dyn Fn(usize, usize) -> usize, law: &Law, marks: &[bool], psi: &mut [Z]) {
    let a = line();
    let on_line = |j: usize, v: &[Z]| -> Vec<Z> {
        let bit = 1usize << (n - 1 - j);
        (0..v.len())
            .map(|l| {
                let row = &a[usize::from(l & bit != 0)];
                plus(times(row[0], v[l & !bit]), times(row[1], v[l | bit]))
            })
            .collect()
    };
    let turn = |[c, s]: Z, y: Vec<Z>, v: &mut [Z]| {
        for (v, y) in v.iter_mut().zip(y) {
            *v = [c * v[0] + s * y[1], c * v[1] - s * y[0]];
        }
    };
    for (i, v) in psi.chunks_mut(1 << n).enumerate() {
        for j in 0..n {
            let [c, s] = law.reads[j];
            turn([c, if marks[j] { -s } else { s }], on_line(j, v), v);
            for l in (j + 1..n).filter(|&l| place(i, l) == place(i, j)) {
                turn(law.meets[Law::pair(n, j, l)], on_line(j, &on_line(l, v)), v);
            }
        }
    }
}

#[test]
fn i_the_groups_and_the_tables_are_the_rule_by_its_factors() {
    // by hand a hop's part is four products with halves, which are exact, and three sums, of a norm of two; a factor is
    // two products and a sum after one or two products with the line, whose number is rounded twice
    let on_line = row() * (SQRT_2 * g(3) + g(2));
    let (read_by_hand, meet_by_hand) = (SQRT_2 * g(2) + on_line, SQRT_2 * g(2) + 2.0 * on_line);
    let by_hand = |n: usize| parted(n, &|k| k as f64 * read_by_hand + (k * (k - 1) / 2) as f64 * meet_by_hand);
    let mut from = Steps(701);
    for (n, side) in [(1, 3), (2, 3), (3, 3), (4, 2), (5, 2), (6, 2)] {
        // one to four walkers: a whole beat on a box, fifteen laws and fifteen lists of marks. Five and six: the passes
        // of one hop, on relative places of a side of two
        let whole = n < 5;
        let hops = if whole { 15 } else { 1 };
        let rule = parted(n, &|k| turned(k) + formed(k)) + by_hand(n);
        let moves = if whole { HOPS.iter().map(|hop| n as f64 * (shift(hop.0) + 2.0 * g(3))).sum() } else { 0.0 };
        let test = format!("(i), N = {n}, hops {hops}");
        let bar = bar(&test, f64::from(hops) * rule + moves);

        let mut turns = |count: usize| (0..count).map(|_| unit(&mut from)).collect::<Vec<Z>>();
        let laws: Vec<Law> = (0..15).map(|_| Law { reads: turns(n), meets: turns(n * (n - 1) / 2) }).collect();
        let marks: Vec<Vec<bool>> = (0..15).map(|_| (0..n).map(|_| from.step() >> 30 == 1).collect()).collect();
        let momentum = if whole { None } else { Some([0.0; 3]) };
        let crew = Crew { laws, marks, box_side: side, class: false, momentum, field: None };
        let (v, digits) = (side.pow(3), if whole { n } else { n - 1 });
        let place = |i: usize, j: usize| if j < digits { i / v.pow(j as u32) % v } else { 0 };

        let start = state(702, crew.lay().unwrap().amplitudes().len());
        let read = |change: &dyn Fn(&mut Run), edit: Edit| {
            let mut run = crew.lay().unwrap();
            change(&mut run);
            run.set(|i| start[i]);
            let mut psi = start.clone();
            for (h, hop) in run.beat(false).into_iter().enumerate().take(hops as usize) {
                let rule_at = hop.len() - n.div_ceil(4);
                for (k, mut call) in hop.into_iter().enumerate() {
                    if k == rule_at {
                        psi = if whole { hop_by_halves(n, side, HOPS[h], psi) } else { run.amplitudes() };
                        rule_by_factors(n, &place, &crew.laws[h], &crew.marks[h], &mut psi);
                    }
                    if edit(h, k, &mut call) {
                        run.play(&call);
                    }
                }
            }
            apart(&run.amplitudes(), &psi)
        };
        let mut plants = Vec::new();
        if n == 2 {
            // the word of the two together made the words of each alone
            plants.push(("two at a place read apart", read(&|run| regroup(run, 3, 1 << 8 | 2), AS_IT_IS)));
        }
        if n == 3 {
            // the first two a pair and the third alone, where the three stand together
            plants.push(("two pairs left out where three meet", read(&|run| regroup(run, 7, 6 << 8 | 1), AS_IT_IS)));
        }
        if n == 1 || n == 4 {
            plants.push(("the rule of one hop left out", read(&|_| (), &|h, k, _| (h, k) != (14, n))));
        }
        if n >= 5 {
            plants.push(("the second pass left out", read(&|_| (), &|_, k, _| k != n + 1)));
        }
        hold(&test, start.len(), bar, read(&|_| (), AS_IT_IS), &plants);
    }
}

/// Writes one group word in another's place, wherever it stands.
fn regroup(run: &mut Run, from: u32, to: u32) {
    let at: Vec<u32> = run.groups.clone().step_by(4).map(|a| a as u32).collect();
    let here: Vec<u32> = at.into_iter().filter(|&a| run.memory.word(a) == from).collect();
    assert!(!here.is_empty());
    here.into_iter().for_each(|a| run.memory.set_word(a, to));
}

// ------------------------------------------------------------------ (j) the refusals

#[test]
fn j_what_part_4_refuses_is_refused() {
    let crew = |n: usize, side: usize| Crew::of(&vec![ELECTRON; n], &vec![false; n], side);
    let turns = |t: Z| Crew { laws: vec![Law { reads: vec![t], meets: vec![] }], ..crew(1, 3) };
    let counts = |laws: usize, lists: usize| Crew {
        laws: vec![law_of_words(&[ELECTRON])[0].clone(); laws],
        marks: vec![vec![false]; lists],
        ..crew(1, 3)
    };
    let links = |n: usize, side: usize| {
        Some(vec![[ONE[0][0], ONE[0][1], ONE[1][0], ONE[1][1]]; 15 * n * side.pow(3)])
    };
    let field = links(1, 3);
    // each refusal, and below a crew on the other side of it
    let refused = [
        (crew(0, 2), Refusal::Walkers),
        (crew(7, 2), Refusal::Walkers),
        (crew(2, 5).on_class(), Refusal::OddSide),
        (crew(1, 1), Refusal::Side),
        (crew(3, 1).relative([0.0; 3]), Refusal::Side),
        (Crew { field: field.clone(), ..crew(1, 3) }.relative([0.0; 3]), Refusal::FieldOnRelative),
        (counts(2, 1), Refusal::Count),
        (counts(14, 15), Refusal::Count),
        (counts(3, 3), Refusal::Count),
        (turns([0.8, 0.6000000000000011]), Refusal::Turn),
        (turns([f64::NAN, 0.0]), Refusal::Turn),
        // both states alone; and both states that fit, with the groups of a field that do not
        (crew(2, 18), Refusal::Memory),
        (Crew { field: links(2, 17), ..crew(2, 17) }, Refusal::Memory),
        (crew(6, 24).on_class(), Refusal::Memory),
    ];
    let taken = [
        crew(1, 2),
        crew(6, 2).relative([0.0; 3]),
        // 3.20 GB of the 3.22, of which the tables and the groups alone are written
        crew(2, 17),
        crew(2, 6).on_class(),
        // one place a walker
        crew(2, 2).on_class(),
        Crew { field, ..crew(1, 3) },
        counts(1, 1),
        counts(15, 15),
        counts(3, 1),
        turns([0.6, -0.8]),
        turns([0.8, 0.6000000000000005]),
    ];
    for (crew, why) in &refused {
        assert_eq!(crew.lay().err(), Some(*why));
    }
    for crew in &taken {
        assert!(crew.lay().is_ok());
    }
    println!("(j): {} refused, {} taken", refused.len(), taken.len());
}
