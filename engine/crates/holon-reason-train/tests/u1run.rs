//! U1's command (`src/u1run.rs`): the windows it draws, the code's stream, the layout and the count of John, the
//! bits and their standard error formed again here, the run's repeat, and the held text kept out of training. The
//! tests on the real files run when `/home/user/data/u1` (or `U1_DATA_DIR`) holds them, and say so when it does not.

mod common;

use holon_reason_train::beat::{Arm, Net};
use holon_reason_train::code3;
use holon_reason_train::data::{Source, Text};
use holon_reason_train::rng::{stream_seed, SplitMix64};
use holon_reason_train::run::{run, Length, Plan, TrainText};
use holon_reason_train::sha256;
use holon_reason_train::train;
use holon_reason_train::u1;
use holon_reason_train::u1run::*;
use std::path::PathBuf;

const LN2: f64 = std::f64::consts::LN_2;

/// A made text in four scripts' characters (1, 2, 3 and 4 UTF-8 bytes), lines of words, from the stream (seed, "u1run").
fn made(seed: u64, chars: usize) -> String {
    let pools: [&[char]; 4] = [
        &['a', 'b', 'c', 'd', 'e', ' ', 'o'],
        &['α', 'β', 'γ', 'δ', 'ж', 'ш', 'ש', 'ب'],
        &['आ', 'क', '中', '文', '書', '。'],
        &['😀', '𝄞'],
    ];
    let mut r = SplitMix64(stream_seed(seed, "u1run"));
    let mut s = String::new();
    for i in 0..chars {
        if i % 61 == 60 {
            s.push('\n');
            continue;
        }
        let k = match r.below(10) {
            0..=5 => 0,
            6 | 7 => 1,
            8 => 2,
            _ => 3,
        };
        let p = pools[k];
        s.push(p[r.below(p.len() as u64) as usize]);
    }
    s
}

fn data_dir() -> Option<PathBuf> {
    let d = PathBuf::from(std::env::var("U1_DATA_DIR").unwrap_or_else(|_| "/home/user/data/u1".into()));
    if d.join("u1_train.txt").exists() && d.join("u1_held.txt").exists() && d.join("u1_blocks.tsv").exists() {
        Some(d)
    } else {
        eprintln!("the real U1 files are not at {}: the test on them is not run", d.display());
        None
    }
}

fn real_spec(code: &str, arm: &str) -> Option<Spec> {
    let d = data_dir()?;
    let a: Vec<String> = [
        "--code", code, "--arm", arm, "--seed", "1", "--train", &d.join("u1_train.txt").display().to_string(),
        "--held", &d.join("u1_held.txt").display().to_string(), "--blocks", &d.join("u1_blocks.tsv").display().to_string(),
        "--steps", "2", "--out", "/nonexistent",
    ]
    .iter()
    .map(|s| s.to_string())
    .collect();
    Some(Spec::parse(&a).unwrap())
}

// ---------------------------------------------------------------- the windows drawn

#[test]
fn utf8_windows_are_the_trainers_own() {
    let t = made(1, 40_000);
    let text = Text { bytes: t.as_bytes().to_vec(), source: Source::Named, offset: 0 };
    for wlen in [129usize, 385] {
        let d = Drawer::new(Code::Utf8, &t, wlen);
        assert_eq!(d.stream(), t.as_bytes(), "the utf8 stream is the text's bytes");
        let (mut r1, mut r2) = (SplitMix64(stream_seed(3, "windows")), SplitMix64(stream_seed(3, "windows")));
        for i in 0..3_000 {
            let mine = d.draw(&mut r1);
            let theirs = if wlen == 129 {
                train::draw_full(&text, &mut r2)
            } else {
                train::draw_window(&text, &mut r2, wlen, 1).0
            };
            assert_eq!(mine, theirs, "window {i} of {wlen} symbols differs from the trainer's");
        }
    }
}

#[test]
fn code3_windows_start_on_a_character_and_decode() {
    let t = made(2, 40_000);
    let chars: Vec<char> = t.chars().collect();
    for wlen in [129usize, 385] {
        let d = Drawer::new(Code::Code3, &t, wlen);
        let mut r = SplitMix64(stream_seed(4, "windows"));
        let mut replay = SplitMix64(stream_seed(4, "windows"));
        let len = d.stream().len();
        for i in 0..3_000 {
            let w = d.draw(&mut r);
            assert_eq!(w.len(), wlen);
            // the start, drawn again here: 3 * below((len - 4 n) / 3)
            let a = 3 * replay.below(((len - 4 * wlen) / 3) as u64) as usize;
            assert_eq!(a % 3, 0);
            let whole = wlen / 3 * 3;
            let got = code3::decode_str(&w[..whole]).unwrap_or_else(|e| panic!("window {i}: units do not decode: {e:?}"));
            let want: String = chars[a / 3..a / 3 + wlen / 3].iter().collect();
            assert_eq!(got, want, "window {i} is not the text's characters from character {}", a / 3);
        }
    }
}

#[test]
fn the_codes_stream_round_trips() {
    let t = made(5, 20_000);
    assert_eq!(code3::decode_str(&Code::Code3.stream(&t)).unwrap(), t);
    assert_eq!(Code::Code3.stream(&t).len(), 3 * t.chars().count());
    assert!(Code::Code3.stream(&t).iter().all(|&u| u < 128));
    assert_eq!(Code::Utf8.stream(&t), t.as_bytes());
    assert_eq!(Code::Utf8.lens(&t).iter().sum::<usize>(), t.len());
    assert_eq!(Code::Code3.lens(&t).iter().sum::<usize>(), 3 * t.chars().count());
}

// ---------------------------------------------------------------- the count of John

/// A model made by hand: the nats of predicting symbol `y` after symbol `x` are `0.05 (1 + (7 x + 3 y) mod 11)`.
struct Tiny {
    w: usize,
}

fn tiny_nats(x: u8, y: u8) -> f64 {
    0.05 * (1 + (7 * x as u32 + 3 * y as u32) % 11) as f64
}

impl Predictor for Tiny {
    fn w(&self) -> usize {
        self.w
    }
    fn nats(&mut self, win: &[u8]) -> Vec<f64> {
        assert_eq!(win.len(), self.w + 1);
        (0..self.w).map(|j| tiny_nats(win[j], win[j + 1])).collect()
    }
}

/// Seven made blocks and their rows, as `held_blocks` returns them.
fn made_held() -> (String, Vec<HeldBlock>) {
    let mut held = String::new();
    let mut blocks = Vec::new();
    for (k, s) in u1::SCRIPTS.iter().enumerate() {
        let b = made(10 + k as u64, 3_000 + 997 * k);
        let b = format!("{b}\n");
        blocks.push(HeldBlock { script: s.name.to_string(), offset: held.len(), bytes: b.len(), chars: b.chars().count() });
        held.push_str(&b);
    }
    (held, blocks)
}

fn held_cases() -> Vec<(String, Vec<HeldBlock>)> {
    let mut v = vec![made_held()];
    if let Some(d) = data_dir() {
        let held = std::fs::read_to_string(d.join("u1_held.txt")).unwrap();
        let tsv = std::fs::read_to_string(d.join("u1_blocks.tsv")).unwrap();
        let blocks = held_blocks(&tsv, &held).unwrap();
        v.push((held, blocks));
    }
    v
}

#[test]
fn every_character_of_a_block_but_its_first_is_counted_once_and_no_other_scripts() {
    for (held, blocks) in held_cases() {
        for code in [Code::Utf8, Code::Code3] {
            for w in [128usize, 384] {
                let mut all = Tally::default();
                let mut sum_chars = 0;
                for b in &blocks {
                    let s = score_block(&mut Tiny { w }, code, &held, b);
                    let mut seen = vec![0u32; b.chars];
                    let nsym = code.lens(&held[b.offset..b.offset + b.bytes]).iter().sum::<usize>();
                    for (k, win) in s.windows.iter().enumerate() {
                        assert!(win.start + win.len <= nsym, "{}: a window reaches past its block", b.script);
                        if k + 1 < s.windows.len() {
                            assert_eq!(win.len, w + 1, "{}: a window before the last is not w + 1 symbols", b.script);
                        }
                        for (i, _) in &win.chars {
                            seen[*i] += 1;
                        }
                    }
                    assert_eq!(seen[0], 0, "{}: the block's first character counted", b.script);
                    assert!(seen[1..].iter().all(|&n| n == 1), "{} {code:?} w {w}: a character not counted once", b.script);
                    assert_eq!(s.tally.chars(), b.chars - 1);
                    assert_eq!(s.tally.windows(), s.windows.len());
                    sum_chars += b.chars - 1;
                    all.extend(&s.tally);
                }
                assert_eq!(all.chars(), sum_chars);
            }
        }
    }
}

#[test]
fn the_script_lines_sum_to_the_all_script_line() {
    let (held, blocks) = made_held();
    for code in [Code::Utf8, Code::Code3] {
        let mut all = Tally::default();
        let (mut c, mut n, mut bits) = (0usize, 0usize, 0.0f64);
        for b in &blocks {
            let s = score_block(&mut Tiny { w: 128 }, code, &held, b);
            c += s.tally.chars();
            n += s.tally.windows();
            bits += s.tally.bits() * s.tally.chars() as f64;
            all.extend(&s.tally);
        }
        let l = line(code, Arm::Beat, 1, 25, "all", &all);
        assert!(l.starts_with(&format!("U1 {} a s1 step 25 all: chars {c} windows {n} bits ", code.tag())), "{l}");
        // the two sides add the same windows' bits in other orders (one sum of n terms; seven script sums, each
        // divided and multiplied back, then summed): each rounding is within EPSILON of its value, so they differ by
        // under (n + 4 * 7) roundings of the total
        let tol = (n + 4 * 7) as f64 * f64::EPSILON * all.bits();
        assert!((all.bits() - bits / c as f64).abs() <= tol, "the all-script bits are not the characters' weighted mean");
    }
}

/// The bits a character of block `b` under `code` by the test's own arithmetic: each counted character's symbols
/// predicted after the symbol before them, which the layout always holds in the same window.
fn own_bits(code: Code, held: &str, b: &HeldBlock) -> f64 {
    let block = &held[b.offset..b.offset + b.bytes];
    let s = code.stream(block);
    let first = code.lens(block)[0];
    let mut nats = 0.0;
    for i in first..s.len() {
        nats += tiny_nats(s[i - 1], s[i]);
    }
    nats / LN2 / (b.chars - 1) as f64
}

#[test]
fn bits_a_character_on_a_tiny_model_equal_the_tests_own_sum() {
    for (held, blocks) in held_cases() {
        for code in [Code::Utf8, Code::Code3] {
            for w in [128usize, 384] {
                for b in &blocks {
                    let s = score_block(&mut Tiny { w }, code, &held, b);
                    let own = own_bits(code, &held, b);
                    // the two sums add the same terms in other orders: f64 rounding of at most (terms) ulps of the sum
                    let terms = (3 * b.chars) as f64;
                    let tol = terms * f64::EPSILON * own;
                    assert!((s.tally.bits() - own).abs() <= tol, "{} {code:?} w {w}: {} against {own}", b.script, s.tally.bits());
                    assert!((s.bits_per_char - own).abs() <= tol, "{}: u1::bits_per_char {} against {own}", b.script, s.bits_per_char);
                }
            }
        }
    }
}

#[test]
fn the_standard_error_is_the_rows_formula() {
    let (held, blocks) = made_held();
    for code in [Code::Utf8, Code::Code3] {
        let b = &blocks[2];
        let s = score_block(&mut Tiny { w: 128 }, code, &held, b);
        let st = code.stream(&held[b.offset..b.offset + b.bytes]);
        // each window's bits and count formed here from the layout's windows and the stream
        let (mut bi, mut ci) = (Vec::new(), Vec::new());
        for win in &s.windows {
            let mut nats = 0.0;
            for (_, r) in &win.chars {
                for j in r.clone() {
                    let k = win.start + j + 1;
                    nats += tiny_nats(st[k - 1], st[k]);
                }
            }
            bi.push(nats / LN2);
            ci.push(win.chars.len() as f64);
        }
        let n = bi.len() as f64;
        let sc: f64 = ci.iter().sum();
        let bb = bi.iter().sum::<f64>() / sc;
        let ss: f64 = bi.iter().zip(&ci).map(|(b, c)| (b - bb * c) * (b - bb * c)).sum();
        let se = (n / (n - 1.0) * ss).sqrt() / sc;
        assert!(se > 0.0);
        // the same terms in the same order: equal to the bit
        assert_eq!(s.tally.se(), se, "se against the formula's");
        let l = line(code, Arm::Frame, 1, 25, &b.script, &s.tally);
        assert!(l.ends_with(&format!(" bits {bb:.6} se {se:.6}")), "{l}");
        assert!(l.starts_with(&format!("U1 {} f s1 step 25 Russian: chars {} windows {} ", code.tag(), sc, s.windows.len())), "{l}");
    }
}

#[test]
fn held_blocks_are_refused_when_they_do_not_tile_the_text() {
    let (held, blocks) = made_held();
    let tsv = |bs: &[HeldBlock]| {
        let mut t = String::from("file\tscript\toffset\tbytes\tchars\tverses\tlast\n");
        for b in bs {
            t.push_str(&format!("held\t{}\t{}\t{}\t{}\t1\tx\n", b.script, b.offset, b.bytes, b.chars));
        }
        t
    };
    assert_eq!(held_blocks(&tsv(&blocks), &held).unwrap(), blocks);
    let mut bad = blocks.clone();
    bad[3].chars += 1;
    assert!(held_blocks(&tsv(&bad), &held).is_err());
    let mut bad = blocks.clone();
    bad.swap(1, 2);
    assert!(held_blocks(&tsv(&bad), &held).is_err());
    assert!(held_blocks(&tsv(&blocks[..6]), &held).is_err());
}

/// The net's nats a prediction, read for U1, against its own forward pass. Each term is `-ln p` with `p` the f32
/// softmax, against the forward pass's `-(l - max - ln s)` in f32: the softmax's `exp`, sum and division and the f32
/// `ln` round at most four times, each within 2^-24 of its value, and the logit spread at a fresh start is under one,
/// so a term differs by under `8 · 2^-24` nats and so does the mean.
#[test]
fn the_nets_nats_are_its_forward_pass() {
    let t = made(40, 2_000);
    let st = Code::Code3.stream(&t);
    for arm in [Arm::Beat, Arm::Frame] {
        let mut net = Net::new(arm, &mut SplitMix64(stream_seed(1, "init")));
        let w = Predictor::w(&net);
        assert_eq!(w, if arm == Arm::Beat { 128 } else { 384 });
        let win = st[30..30 + w + 1].to_vec();
        let nats = net.nats(&win);
        assert_eq!(nats.len(), w);
        let mine = nats.iter().sum::<f64>() / w as f64;
        let theirs = net.forward(&win);
        let tol = 8.0 * 2f64.powi(-24);
        assert!((mine - theirs).abs() <= tol, "{arm:?}: {mine} against forward's {theirs}");
        // and prediction j is of symbol j + 1: the probabilities the forward pass leaves, read here
        let j = w / 2;
        let p = if net.on_read_path() { net.pred_probs(j + 1)[win[j + 1] as usize] } else { net.probs()[j * 256 + win[j + 1] as usize] };
        assert_eq!(nats[j], -(p as f64).ln());
    }
}

/// The last window of a block is fed padded to the arm's window; no counted prediction reads a pad. A window of 100
/// symbols padded with zeros and with 255s: its 99 predictions are equal bit for bit, on (a) and on (f).
#[test]
fn a_short_windows_predictions_do_not_read_its_pad() {
    let t = made(41, 2_000);
    let st = Code::Utf8.stream(&t);
    for arm in [Arm::Beat, Arm::Frame] {
        let mut net = Net::new(arm, &mut SplitMix64(stream_seed(1, "init")));
        let w = Predictor::w(&net);
        let len = 100;
        let mut zeros = vec![0u8; w + 1];
        let mut ones = vec![255u8; w + 1];
        zeros[..len].copy_from_slice(&st[..len]);
        ones[..len].copy_from_slice(&st[..len]);
        let (a, b) = (net.nats(&zeros), net.nats(&ones));
        assert_eq!(a[..len - 1], b[..len - 1], "{arm:?}: a prediction of the window's own symbols reads the pad");
        assert_ne!(a[len - 1..], b[len - 1..], "{arm:?}: the pad's own predictions are the same: the test reads nothing");
    }
}

// ---------------------------------------------------------------- the training

fn digest(net: &mut Net, name: &str) -> String {
    common::saved_digest(net.w.as_slice(), name)
}

#[test]
fn utf8_training_is_f2_trains_on_the_same_bytes() {
    let t = made(20, 30_000);
    let dir = common::scratch("u1run_f2");
    let p = dir.join("t.txt");
    std::fs::write(&p, t.as_bytes()).unwrap();
    let sha = sha256::hex(t.as_bytes());
    let plan = Plan {
        arm: Arm::Beat,
        seed: 1,
        length: Length::Cut(2),
        train: TrainText::Named { path: p.clone(), sha256: sha.clone() },
        score: None,
        out: None,
        score_at: vec![],
        save_start: false,
        align: 1,
    };
    let text = plan.train.load().unwrap();
    let mut theirs = run(&plan, &text, None, &mut |_| {});
    let d = Drawer::new(Code::Utf8, &t, 129);
    let mut mine = train_on(Arm::Beat, 1, 2, &d, &mut |_| {}, &mut |_| {});
    assert_eq!(digest(&mut mine, "u1run_mine"), digest(&mut theirs, "u1run_theirs"), "u1run's utf8 training is not f2's");
}

#[test]
fn two_steps_made_twice_give_the_same_weights() {
    let t = made(21, 30_000);
    let d = Drawer::new(Code::Code3, &t, 129);
    let mut one = train_on(Arm::Beat, 1, 2, &d, &mut |_| {}, &mut |_| {});
    let mut two = train_on(Arm::Beat, 1, 2, &d, &mut |_| {}, &mut |_| {});
    let (a, b) = (digest(&mut one, "twice_1"), digest(&mut two, "twice_2"));
    assert_eq!(a, b);
    // and the windows are the seed's: another seed moves the weights
    let mut other = train_on(Arm::Beat, 2, 2, &d, &mut |_| {}, &mut |_| {});
    assert_ne!(digest(&mut other, "twice_3"), a);
}

#[test]
fn the_training_draws_from_the_training_text_alone() {
    let train_t: String = made(30, 30_000).chars().filter(|c| c.is_ascii()).collect();
    let d = Drawer::new(Code::Code3, &train_t, 129);
    let mut windows = 0;
    let _net = train_on(Arm::Beat, 1, 1, &d, &mut |w| {
        windows += 1;
        assert!(w.iter().step_by(3).all(|&u| u == 0) && w.iter().all(|&u| u < 128), "a window holds a character not of the training text");
    }, &mut |_| {});
    assert_eq!(windows, 16);
    // on the real files: the drawer's stream is the training text's, by digest, and every draw is a run of it
    for code in ["utf8", "code3"] {
        let Some(spec) = real_spec(code, "a") else { return };
        let p = prepare(&spec).unwrap();
        let want = std::fs::read_to_string(&spec.train).unwrap();
        assert_eq!(sha256::hex(p.drawer.stream()), sha256::hex(&spec.code.stream(&want)), "the {code} drawer's stream is not the training text");
        let held_stream = spec.code.stream(&p.held);
        let mut r = SplitMix64(stream_seed(1, "windows"));
        let w = p.drawer.draw(&mut r);
        assert!(!held_stream.windows(w.len()).any(|h| h == w.as_slice()), "a training window is a run of the held text");
    }
}

#[test]
fn the_command_refuses_texts_not_its_own() {
    let Some(spec) = real_spec("utf8", "a") else { return };
    let mut s = spec.clone();
    s.train = spec.held.clone();
    assert!(prepare(&s).is_err(), "the held text taken as the training text");
    let mut s = spec.clone();
    s.held = spec.train.clone();
    assert!(prepare(&s).is_err(), "the training text taken as the held text");
}

#[test]
fn the_flags() {
    let ok = |v: &[&str]| Spec::parse(&v.iter().map(|s| s.to_string()).collect::<Vec<_>>());
    let base = ["--code", "code3", "--arm", "f", "--seed", "1", "--train", "t", "--held", "h", "--blocks", "b", "--out", "o"];
    let s = ok(&base).unwrap();
    assert!(s.john && s.win.is_none());
    let mut v = base.to_vec();
    v.extend(["--john", "no"]);
    assert!(!ok(&v).unwrap().john);
    v[15] = "maybe";
    assert!(ok(&v).is_err(), "--john maybe was not refused");
    assert_eq!((s.code, s.arm, s.seed, s.steps), (Code::Code3, Arm::Frame, 1, 1500));
    assert_eq!(s.file_name(), "arm_f.u1-code3.s1.1500.bin");
    let mut v = base.to_vec();
    v.extend(["--steps", "25"]);
    assert_eq!(ok(&v).unwrap().steps, 25);
    for bad in [["--arm", "b"], ["--code", "utf16"], ["--steps", "0"], ["--steps", "1501"], ["--seed", "x"]] {
        let mut v: Vec<&str> = base.to_vec();
        if let Some(i) = v.iter().position(|x| *x == bad[0]) {
            v[i + 1] = bad[1];
        } else {
            v.extend(bad);
        }
        assert!(ok(&v).is_err(), "{bad:?} was not refused");
    }
    assert!(ok(&base[2..]).is_err(), "no --code");
}

#[test]
fn a_scoring_cut_a_script_at_a_time_joins_to_the_same_lines() {
    let (held, blocks) = made_held();
    let lab = Label { code: Code::Code3, arm: Arm::Beat, seed: 1, steps: 25 };
    let dir = common::scratch("u1run_join");
    let mut whole = Vec::new();
    score_john(&mut Tiny { w: 128 }, &lab, &held, &blocks, None, None, &mut |l| whole.push(l)).unwrap();
    for b in &blocks {
        score_john(&mut Tiny { w: 128 }, &lab, &held, &blocks, Some(&b.script), Some(&dir), &mut |_| {}).unwrap();
    }
    let mut joined = Vec::new();
    join(&lab, &dir, &mut |l| joined.push(l)).unwrap();
    // the command's own path: `u1run join` reads the same files under the same label
    let a: Vec<String> = ["--code", "code3", "--arm", "a", "--seed", "1", "--steps", "25", "--win", &dir.display().to_string()]
        .iter()
        .map(|s| s.to_string())
        .collect();
    let mut by_command = Vec::new();
    join_command(&a, &mut |l| by_command.push(l)).unwrap();
    assert_eq!(by_command, joined, "u1run join's lines differ from join's");
    let lines: Vec<String> = whole.into_iter().filter(|l| l.starts_with("U1 ")).collect();
    assert_eq!(lines.len(), 8);
    assert_eq!(joined, lines, "the joined lines differ from one process's");
    assert!(score_john(&mut Tiny { w: 128 }, &lab, &held, &blocks, Some("Latin"), None, &mut |_| {}).is_err());
}

// ---------------------------------------------------------------- the command's own path, on the real files

#[test]
fn the_command_trains_on_the_training_text_alone_and_scores_its_own_weights() {
    for code in ["utf8", "code3"] {
        let Some(mut spec) = real_spec(code, "a") else { return };
        spec.steps = 1;
        spec.john = false;
        spec.out = common::scratch(&format!("u1run_command_{code}"));
        let mut log = Vec::new();
        command(&spec, &mut |l| log.push(l)).unwrap();
        // the stream the command trained on is the training text's, of the length the test forms: its bytes under
        // utf8, three units a character under code3
        let train = std::fs::read_to_string(&spec.train).unwrap();
        let want = match spec.code {
            Code::Utf8 => train.len(),
            Code::Code3 => 3 * train.chars().count(),
        };
        assert!(log.iter().any(|l| l.contains(&format!(", stream {want} symbols, "))), "{code}: the command's stream is not the training text's {want} symbols: {log:?}");
        // its weights are the trainer's on the training text alone, by the file it wrote and the digest it printed
        let d = Drawer::new(spec.code, &train, 129);
        let mut mine = train_on(Arm::Beat, 1, 1, &d, &mut |_| {}, &mut |_| {});
        let f = spec.out.join(spec.file_name());
        let wrote = sha256::hex(&std::fs::read(&f).unwrap());
        assert_eq!(wrote, digest(&mut mine, &format!("command_{code}")), "{code}: the command's weights are not train_on's on the training text");
        assert!(log.contains(&format!("weights sha256: {wrote}")), "{code}: the printed digest is not the file's");
        assert!(!log.iter().any(|l| l.starts_with("U1 ")), "{code}: --john no scored John");
        if spec.code != Code::Utf8 {
            continue;
        }
        // `u1run score` on the weights it wrote, one script, equals score_john on the test's own net, and its windows'
        // file joins to the same line
        let win = common::scratch("u1run_command_win");
        let a: Vec<String> = [
            "--code", "utf8", "--arm", "a", "--seed", "1", "--steps", "1", "--weights", &f.display().to_string(),
            "--held", &spec.held.display().to_string(), "--blocks", &spec.blocks.display().to_string(),
            "--script", "Chinese", "--win", &win.display().to_string(),
        ]
        .iter()
        .map(|s| s.to_string())
        .collect();
        let mut by_command = Vec::new();
        score_command(&a, &mut |l| by_command.push(l)).unwrap();
        let held = std::fs::read_to_string(&spec.held).unwrap();
        let blocks = held_blocks(&std::fs::read_to_string(&spec.blocks).unwrap(), &held).unwrap();
        let lab = Label { code: Code::Utf8, arm: Arm::Beat, seed: 1, steps: 1 };
        let mut own = Vec::new();
        score_john(&mut mine, &lab, &held, &blocks, Some("Chinese"), None, &mut |l| own.push(l)).unwrap();
        let u1 = |v: &[String]| v.iter().filter(|l| l.starts_with("U1 ")).cloned().collect::<Vec<_>>();
        assert_eq!(u1(&by_command).len(), 1);
        assert_eq!(u1(&by_command), u1(&own), "u1run score's line differs from score_john's on the same weights");
        let t = read_windows(&win.join(lab.win_name("Chinese"))).expect("u1run score wrote no windows' file");
        assert_eq!(line(Code::Utf8, Arm::Beat, 1, 1, "Chinese", &t), u1(&own)[0], "the windows' file does not form the line");
    }
}
