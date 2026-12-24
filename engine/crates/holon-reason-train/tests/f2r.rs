//! R22: the writers and readers of a trained arm (`src/armio.rs`, `src/logp.rs`, `src/stageset.rs`, `src/split.rs`,
//! `src/table.rs`, `examples/f2r.rs`). No TinyStories is needed: nets at their start values or after two steps on a
//! made text, and made texts in memory. One test reads the real texts when `HRT_VALID` and `HRT_SCORE` are set (as
//! `tests/origin.rs` does) and is skipped otherwise.
//!
//! The bounds are derived from f32 rounding, `u = 2^-24` the unit roundoff, with `expf` and `logf` taken within one
//! ulp (a relative `2u`):
//!
//! - **A row's probabilities sum to 1.** The forward pass forms `e_j = exp(l_j - mx)` in f32, `s` their f32 sum in
//!   order, and `p_j = fl(e_j / s)`. The sum of 256 terms in order is `(sum e_j)(1 + theta)`, `|theta| <= 255u / (1 -
//!   255u)`, and each quotient carries `(1 + delta_j)`, `|delta_j| <= u`, so `|sum p_j - 1| <= 257u (1 + 1e-3)`. The
//!   file stores `fl32(ln p_j)`, an absolute error up to `u |ln p_j|`, which moves `p_j` by a relative `u |ln p_j|`:
//!   the row's bound adds `sum_j p_j u |ln p_j|` (formed from the row itself), and `256 * 2^-52` for the f64 sum.
//! - **The mean at the target equals the forward pass's nats.** Both paths start from the same `d = fl(l_y - mx)`
//!   and the same `s`. The forward pass returns `-fl(d - fl(ln s))`: errors `2u ln s` and `u nats`. The file holds
//!   `fl32(ln fl(fl(exp d) / s))`: errors `2u + u` in the quotient and `u nats` in the store. A position differs by at
//!   most `u (3 + 2 ln 256 + 2 nats) (1 + 1e-3)`, the window's mean by the mean of that, while every target's
//!   probability is a normal f32 (asserted).

use holon_reason_train::armio::{self, read_f32, read_text, Rule, W};
use holon_reason_train::beat::{Arm, Net, D, V};
use holon_reason_train::data::Text;
use holon_reason_train::rng::{choice_floyd, stream_seed, Pcg64, SplitMix64};
use holon_reason_train::split::{self, INSIDE, OTHER, START};
use holon_reason_train::train::{self, draw_full, Adam, Model, RECIPE, T};
use holon_reason_train::{logp, sha256, stageset, table};
use std::path::{Path, PathBuf};

const U: f64 = 1.0 / 16_777_216.0;
const LN2: f64 = std::f64::consts::LN_2;

fn scratch(name: &str) -> PathBuf {
    let d = PathBuf::from(env!("CARGO_TARGET_TMPDIR")).join(format!("f2r-{}-{name}", std::process::id()));
    let _ = std::fs::remove_dir_all(&d);
    std::fs::create_dir_all(&d).unwrap();
    d
}

/// A made text of words, spaces and punctuation, from its own stream.
fn made_text(seed: u64, len: usize) -> Vec<u8> {
    let mut r = SplitMix64(seed);
    let mut v = Vec::with_capacity(len);
    while v.len() < len {
        let k = r.below(100);
        let c = if k < 70 {
            b"etaoinshrdlucmfwyp"[r.below(18) as usize]
        } else if k < 74 {
            b"ETAOS"[r.below(5) as usize]
        } else if k < 90 {
            b' '
        } else if k < 95 {
            b".,!?"[r.below(4) as usize]
        } else {
            b"\n0123456789\"'"[r.below(13) as usize]
        };
        v.push(c);
    }
    v
}

fn text_of(bytes: Vec<u8>) -> Text {
    Text { bytes, source: holon_reason_train::data::Source::Valid, offset: 0 }
}

/// Arm `arm` after two steps of the recipe on windows of `text`.
fn two_steps(arm: Arm, text: &Text) -> Net {
    let mut net = Net::new(arm, &mut SplitMix64(stream_seed(7, "init")));
    let mut adam = Adam::new(&mut net);
    let mut wr = SplitMix64(stream_seed(7, "windows"));
    train::train(&mut net, &RECIPE, &mut adam, 0, 2, || draw_full(text, &mut wr), |_| {});
    net
}

fn file_f32(p: &Path) -> Vec<f32> {
    read_f32(p).unwrap()
}

#[test]
fn a_text_is_read_by_its_digest() {
    let d = scratch("digest");
    let p = d.join("t.txt");
    std::fs::write(&p, b"a made text").unwrap();
    let good = sha256::hex(b"a made text");
    let t = read_text(&p, &good).expect("the right digest is read");
    assert_eq!(t.bytes, b"a made text");
    let bad = sha256::hex(b"another text");
    let e = read_text(&p, &bad).err().expect("a text whose digest differs is refused");
    assert!(e.contains("refused"), "{e}");
    println!("a text read by its digest; a wrong digest refused: {e}");
}

#[test]
#[cfg_attr(feature = "narrow", ignore = "KA's width switch: it loads weights of width 192")]
fn weights_of_another_arm_are_refused() {
    let d = scratch("weights");
    let mut b = Net::new(Arm::Plain, &mut SplitMix64(3));
    let wb = d.join("w.bin");
    train::save(&wb, b.params());
    // read back into its own arm: every tensor bit for bit
    let (back, sha) = armio::load_net(Arm::Plain, &wb).unwrap();
    assert_eq!(sha, sha256::hex(&std::fs::read(&wb).unwrap()));
    for (x, y) in back.w.iter().zip(b.w.iter()) {
        assert_eq!(x.iter().map(|v| v.to_bits()).collect::<Vec<_>>(), y.iter().map(|v| v.to_bits()).collect::<Vec<_>>());
    }
    // (b)'s weights into (a): refused, naming the arm and the lengths
    let e = armio::load_net(Arm::Beat, &wb).err().expect("(b)'s weights refused for arm a");
    assert!(e.contains("arm a") && e.contains("16384") && e.contains("49152"), "{e}");
    // (a)'s weights into v6's shape: refused
    let mut a = Net::new(Arm::Beat, &mut SplitMix64(3));
    let wa = d.join("w2.bin");
    train::save(&wa, a.params());
    assert!(armio::load_net(Arm::V6, &wa).is_err());
    assert!(armio::load_net(Arm::Beat, &wa).is_ok());
    // a file named for arm b is refused for arm a, whatever it holds
    let named = d.join("arm_b.s1.2.bin");
    train::save(&named, a.params());
    let e2 = armio::load_net(Arm::Beat, &named).err().expect("a file named arm_b refused for arm a");
    assert!(e2.contains("names arm b"), "{e2}");
    println!("refused: {e}");
}

#[test]
fn the_window_rules() {
    // score400: ORIGIN-1's starts, formed again from NumPy's generator
    let len = 30_000;
    let s = Rule::parse("score400").unwrap().starts(len).unwrap();
    let mut g = Pcg64::from_entropy(&[20_261_208]);
    let want: Vec<usize> = choice_floyd(&mut g, (len - 130) as u64, 400).into_iter().map(|x| x as usize).collect();
    assert_eq!(s, want);
    assert!(Rule::Score400.starts(20_129).is_err());
    // stride
    let s = Rule::parse("stride:5:410:7").unwrap().starts(len).unwrap();
    assert_eq!(s, vec![5, 415, 825, 1235, 1645, 2055, 2465]);
    assert!(Rule::parse("stride:29000:410:4").unwrap().starts(len).is_err());
    // train: the windows the training stream draws, indices FIRST .. FIRST + COUNT, against draw_full itself
    let text = text_of(made_text(11, len));
    let s = Rule::parse("train:3:20:12").unwrap().starts(len).unwrap();
    let mut rng = SplitMix64(stream_seed(3, "windows"));
    let drawn: Vec<Vec<u8>> = (0..32).map(|_| draw_full(&text, &mut rng)).collect();
    assert_eq!(s.len(), 12);
    let mut r2 = SplitMix64((3u64 << 32) + b"windows".iter().map(|&c| c as u64).sum::<u64>());
    let mut mine = Vec::new();
    for i in 0..32 {
        let a = r2.below((len - 4 * 129) as u64) as usize;
        if i >= 20 {
            mine.push(a);
        }
    }
    assert_eq!(s, mine);
    for (j, &a) in s.iter().enumerate() {
        assert_eq!(&text.bytes[a..a + W], &drawn[20 + j][..], "window {}", 20 + j);
    }
    assert!(Rule::parse("stride:1:2").is_err() && Rule::parse("train:x:1:1").is_err());
    println!("score400, stride and train rules give the starts formed again");
}

/// Reads a logp directory and checks it against the net: rows sum to 1, the target's mean against the forward pass.
fn check_logp(net: &mut Net, text: &Text, starts: &[usize], dir: &Path, run: &logp::Run) {
    let win = std::fs::read(dir.join("win.u8")).unwrap();
    let lp = file_f32(&dir.join("logp.f32"));
    let n = starts.len();
    assert_eq!(win.len(), n * W);
    assert_eq!(lp.len(), n * T * V);
    let (mut worst_row, mut worst_mean) = (0.0f64, 0.0f64);
    let (mut sum_nl, mut sum_nf) = (0.0f64, 0.0f64);
    for (j, &s) in starts.iter().enumerate() {
        let w = &win[j * W..(j + 1) * W];
        assert_eq!(w, &text.bytes[s..s + W]);
        let l = &lp[j * T * V..(j + 1) * T * V];
        for t in 0..T {
            let row = &l[t * V..(t + 1) * V];
            let sum: f64 = row.iter().map(|&x| (x as f64).exp()).sum();
            let store: f64 = row.iter().map(|&x| (x as f64).exp() * U * (x as f64).abs()).sum();
            let bound = 257.0 * U * 1.001 + store * 1.001 + 256.0 * f64::EPSILON;
            assert!((sum - 1.0).abs() <= bound, "window {j} row {t}: sum {sum}, bound {bound}");
            worst_row = worst_row.max((sum - 1.0).abs() / bound);
        }
        let nf = net.forward(w);
        let mut nl = 0.0f64;
        let mut lim = 0.0f64;
        for t in 0..T {
            let y = w[t + 1] as usize;
            assert!(net.probs()[t * V + y] >= f32::MIN_POSITIVE, "a target's probability is not a normal f32");
            let x = -(l[t * V + y] as f64);
            nl += x;
            lim += U * (3.0 + 2.0 * (256f64).ln() + 2.0 * x) * 1.001;
        }
        nl /= T as f64;
        lim = lim / T as f64 + 4.0 * T as f64 * f64::EPSILON * nl;
        assert!((nl - nf).abs() <= lim, "window {j}: logp mean {nl}, forward {nf}, bound {lim}");
        worst_mean = worst_mean.max((nl - nf).abs() / lim);
        sum_nl += nl;
        sum_nf += nf;
    }
    assert_eq!(run.n, n);
    assert_eq!(run.bits_forward, sum_nf / n as f64 / LN2);
    assert!((run.bits_logp - sum_nl / n as f64 / LN2).abs() <= 4.0 * n as f64 * f64::EPSILON * run.bits_logp);
    println!("logp: {n} windows, worst row sum at {worst_row:.3} of its bound, worst mean at {worst_mean:.3} of its bound");
}

#[test]
fn logp_rows_and_the_target_mean() {
    let text = text_of(made_text(21, 40_000));
    for arm in [Arm::Beat, Arm::Plain] {
        let mut net = two_steps(arm, &text);
        let starts = Rule::parse("stride:100:333:24").unwrap().starts(text.bytes.len()).unwrap();
        let dir = scratch(&format!("logp-{}", arm.tag()));
        let run = logp::write(&mut net, &text, &starts, &dir).unwrap();
        check_logp(&mut net, &text, &starts, &dir, &run);
    }
}

#[test]
fn score400_is_train_score() {
    let text = text_of(made_text(31, 21_000));
    let mut net = two_steps(Arm::Beat, &text);
    let starts = Rule::Score400.starts(text.bytes.len()).unwrap();
    let dir = scratch("score400");
    let run = logp::write(&mut net, &text, &starts, &dir).unwrap();
    let s = train::score(&mut net, &text);
    assert_eq!(run.bits_forward.to_bits(), s.to_bits(), "score400 {} against train::score {s}", run.bits_forward);
    check_logp(&mut net, &text, &starts, &dir, &run);
    println!("score400: {:.9} = train::score {:.9}; from logp {:.9}", run.bits_forward, s, run.bits_logp);
}

#[test]
fn a_set_holds_the_streams() {
    let text = text_of(made_text(41, 30_000));
    let mut net = Net::new(Arm::Beat, &mut SplitMix64(stream_seed(5, "init")));
    let rule = Rule::parse("stride:1:257:32").unwrap();
    let starts = rule.starts(text.bytes.len()).unwrap();
    let stages: Vec<usize> = (0..=15).collect();
    stageset::check(&net, 1, 32, &stages).unwrap();
    let dir = scratch("set");
    stageset::write(&mut net, &text, &starts, &stages, &dir).unwrap();
    let files: Vec<Vec<f32>> = stages.iter().map(|&s| file_f32(&dir.join(stageset::stage_name(s)))).collect();
    let lp = file_f32(&dir.join("logp.f32"));
    let win = std::fs::read(dir.join("windows.win")).unwrap();
    let ctx = std::fs::read(dir.join("windows.ctx")).unwrap();
    assert_eq!(win.len(), 32 * T);
    assert_eq!(ctx.len(), 32 * (T + 2));
    let mut row = vec![0f32; T * V];
    for (j, &s) in starts.iter().enumerate() {
        assert_eq!(&win[j * T..(j + 1) * T], &text.bytes[s..s + T]);
        assert_eq!(&ctx[j * (T + 2)..(j + 1) * (T + 2)], &text.bytes[s - 1..s + T + 1], "the ctx record of window {j}");
        net.forward(&text.bytes[s..s + W]);
        for (k, f) in files.iter().enumerate() {
            assert_eq!(f.len(), 32 * T * D);
            let got = &f[j * T * D..(j + 1) * T * D];
            let want = net.stream(stages[k]);
            assert!(got.iter().zip(want).all(|(a, b)| a.to_bits() == b.to_bits()), "stage {} of window {j}", stages[k]);
        }
        for (o, &q) in row.iter_mut().zip(net.probs()) {
            *o = (q as f64).ln() as f32;
        }
        assert!(lp[j * T * V..(j + 1) * T * V].iter().zip(&row).all(|(a, b)| a.to_bits() == b.to_bits()));
    }
    // the turned places, from the shape
    let ta: Vec<usize> = (0..=15).map(|s| stageset::turned(&net.shape, s)).collect();
    assert_eq!(ta, [0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 2, 2, 2, 2, 2, 0]);
    let b = Net::new(Arm::Plain, &mut SplitMix64(1));
    assert!((0..=15).all(|s| stageset::turned(&b.shape, s) == 0));
    let v6 = Net::new(Arm::V6, &mut SplitMix64(1));
    assert!((0..=12).all(|s| stageset::turned(&v6.shape, s) == 0));
    // refusals
    assert!(stageset::check(&net, 1, 33, &stages).is_err());
    assert!(stageset::check(&net, 0, 32, &stages).is_err());
    assert!(stageset::check(&net, 1, 32, &[16]).is_err());
    assert!(stageset::check(&v6, 1, 32, &[13]).is_err());
    println!("a set of 32 windows at 16 stages: every stage file is Net::stream's bits");
}

/// The test's own class rule.
fn my_class(x: u8, y: u8) -> usize {
    let letter = |c: u8| c.is_ascii_uppercase() || c.is_ascii_lowercase();
    match (letter(x), x == 0x20, letter(y)) {
        (true, _, true) => INSIDE,
        (false, true, true) => START,
        _ => OTHER,
    }
}

#[test]
fn the_split_partitions_the_predictions() {
    let n = 40;
    let text = made_text(51, n * W);
    let mut r = SplitMix64(9);
    let lp: Vec<f32> = (0..n * T * V).map(|_| -(0.01 + 8.0 * (r.below(1 << 20) as f64 / (1u64 << 20) as f64)) as f32).collect();
    let s = split::split(&text, &lp, n).unwrap();
    let mut count = [0u64; 3];
    let mut bits = [0f64; 3];
    let mut total = 0f64;
    let mut big = 0f64;
    for j in 0..n {
        let w = &text[j * W..(j + 1) * W];
        for t in 0..T {
            let c = my_class(w[t], w[t + 1]);
            let b = -(lp[(j * T + t) * V + w[t + 1] as usize] as f64) / LN2;
            count[c] += 1;
            bits[c] += b;
            total += b;
            big = big.max(b);
        }
    }
    assert_eq!(s.count, count, "the classes' counts");
    assert_eq!(count.iter().sum::<u64>(), (n * T) as u64, "the classes partition the predictions");
    assert_eq!(s.count.iter().sum::<u64>(), (n * T) as u64);
    assert!(count.iter().all(|&c| c > 0), "the made text holds every class");
    // sums of n*T terms in f64: each within (n T) eps of the sum of magnitudes
    let lim = (n * T) as f64 * f64::EPSILON * big * (n * T) as f64;
    for c in 0..3 {
        assert!((s.bits[c] - bits[c]).abs() <= lim, "class {c}");
    }
    let weighted = (0..3).map(|c| s.count[c] as f64 * s.mean(c)).sum::<f64>() / (n * T) as f64;
    let overall = total / (n * T) as f64;
    assert!((weighted - overall).abs() <= 2.0 * lim / (n * T) as f64, "weighted {weighted} overall {overall}");
    assert!((s.overall() - overall).abs() <= lim / (n * T) as f64);
    assert!(split::split(&text, &lp[1..], n).is_err());
    println!("split: counts {:?} sum to {}, weighted mean {weighted:.9} = overall {overall:.9}", s.count, n * T);
}

/// The test's own counts: the byte table on the second byte of each pair, and the pairs.
fn my_counts(pairs: &[(u8, u8)]) -> (Vec<u64>, Vec<u64>, Vec<u64>) {
    let (mut uni, mut pair, mut nx) = (vec![0u64; 256], vec![0u64; 65536], vec![0u64; 256]);
    for &(x, y) in pairs {
        uni[y as usize] += 1;
        pair[x as usize * 256 + y as usize] += 1;
        nx[x as usize] += 1;
    }
    (uni, pair, nx)
}

/// The test's own bits of the two tables on the scoring windows.
fn my_bits(uni: &[u64], pair: &[u64], nx: &[u64], score: &[u8]) -> (f64, f64, [f64; 3], [f64; 3], [u64; 3]) {
    let n: u64 = uni.iter().sum();
    let (mut bb, mut bp, mut cb, mut cp, mut cc) = (0f64, 0f64, [0f64; 3], [0f64; 3], [0u64; 3]);
    let mut g = Pcg64::from_entropy(&[20_261_208]);
    for s in choice_floyd(&mut g, (score.len() - 130) as u64, 400) {
        let w = &score[s as usize..s as usize + W];
        for t in 0..T {
            let (x, y) = (w[t] as usize, w[t + 1] as usize);
            let a = -((uni[y] as f64 + 0.5) / (n as f64 + 128.0)).log2();
            let b = -((pair[x * 256 + y] as f64 + 0.5) / (nx[x] as f64 + 128.0)).log2();
            let c = my_class(w[t], w[t + 1]);
            bb += a;
            bp += b;
            cb[c] += a;
            cp[c] += b;
            cc[c] += 1;
        }
    }
    (bb / 51_200.0, bp / 51_200.0, cb, cp, cc)
}

fn check_k0(k: &table::K0, pairs: &[(u8, u8)], score: &[u8]) {
    let (uni, pair, nx) = my_counts(pairs);
    assert_eq!(k.tables.uni, uni);
    assert_eq!(k.tables.pair, pair);
    assert_eq!(k.tables.nx, nx);
    assert_eq!(k.tables.n, pairs.len() as u64);
    let (bb, bp, cb, cp, cc) = my_bits(&uni, &pair, &nx, score);
    // each term is at most log2(n + 128) + 1 bits; a sum of 51,200 terms in f64 is within 51,200 eps of their sum
    let lim = 51_200.0 * f64::EPSILON * ((pairs.len() as f64 + 128.0).log2() + 1.0);
    assert!((k.byte.mean() - bb).abs() <= lim, "byte table {} against {bb}", k.byte.mean());
    assert!((k.pair.mean() - bp).abs() <= lim, "pair table {} against {bp}", k.pair.mean());
    assert_eq!(k.byte.count, cc);
    assert_eq!(k.pair.count, cc);
    assert_eq!(cc.iter().sum::<u64>(), 51_200);
    for c in 0..3 {
        assert!((k.byte.class_bits[c] - cb[c]).abs() <= lim * 51_200.0);
        assert!((k.pair.class_bits[c] - cp[c]).abs() <= lim * 51_200.0);
    }
    // every row of each table sums to 1
    let s: f64 = (0..=255u8).map(|y| k.tables.p_byte(y)).sum();
    assert!((s - 1.0).abs() <= 256.0 * f64::EPSILON);
    for x in [b' ', b'e', b'.', 0u8] {
        let s: f64 = (0..=255u8).map(|y| k.tables.p_pair(x, y)).sum();
        assert!((s - 1.0).abs() <= 256.0 * f64::EPSILON);
    }
}

#[test]
fn the_tables_by_counting() {
    let train = text_of(made_text(61, 30_000));
    let score = text_of(made_text(62, 22_000));
    // the whole training text: every adjacent pair
    let k = table::k0(&train, None, &score);
    let pairs: Vec<(u8, u8)> = train.bytes.windows(2).map(|p| (p[0], p[1])).collect();
    check_k0(&k, &pairs, &score.bytes);
    // windows: the 128 pairs of each window the stream draws in 3 steps of 16
    let kw = table::k0(&train, Some((4, 3)), &score);
    let mut rng = SplitMix64(stream_seed(4, "windows"));
    let mut wp = Vec::new();
    for _ in 0..48 {
        let w = draw_full(&train, &mut rng);
        wp.extend(w.windows(2).map(|p| (p[0], p[1])));
    }
    assert_eq!(wp.len(), 48 * 128);
    check_k0(&kw, &wp, &score.bytes);
    println!("K0 on a made text: byte {:.6}, pair {:.6} bits a character", k.byte.mean(), k.pair.mean());
    // a text where every byte follows from the one before: the pair table reads under the byte table
    let chain: Vec<u8> = (0..30_000).map(|i| b'a' + ((i * 7) % 26) as u8).collect();
    let chain = text_of(chain);
    let kc = table::k0(&chain, None, &chain);
    println!("a chain of 26 letters: byte {:.6}, pair {:.6}", kc.byte.mean(), kc.pair.mean());
    assert!(kc.pair.mean() < 0.1 * kc.byte.mean(), "pair {} byte {}", kc.pair.mean(), kc.byte.mean());
    assert!((kc.byte.mean() - 26f64.log2()).abs() < 0.05);
}

#[test]
fn the_real_texts() {
    let (Some(v), Some(s)) = (std::env::var_os("HRT_VALID"), std::env::var_os("HRT_SCORE")) else {
        println!("HRT_VALID and HRT_SCORE not given: the texts were not read");
        return;
    };
    use holon_reason_train::data::{SCORE_SHA256, VALID_SHA256};
    let valid = read_text(&PathBuf::from(&v), VALID_SHA256).unwrap();
    let score = read_text(&PathBuf::from(&s), SCORE_SHA256).unwrap();
    assert_eq!(score.offset, 80_000_000);
    assert!(read_text(&PathBuf::from(&s), VALID_SHA256).is_err());
    let st = Rule::parse("train:1:0:64").unwrap().starts(valid.bytes.len()).unwrap();
    let mut rng = SplitMix64(stream_seed(1, "windows"));
    for &a in &st {
        assert_eq!(&valid.bytes[a..a + W], draw_full(&valid, &mut rng).as_slice());
    }
    let sc = Rule::Score400.starts(score.bytes.len()).unwrap();
    assert_eq!(sc.len(), 400);
    let whole = table::count_whole(&valid.bytes);
    assert_eq!(whole.n, valid.bytes.len() as u64 - 1);
    println!("the real texts read by their digests; the training rule's windows are draw_full's");
}
