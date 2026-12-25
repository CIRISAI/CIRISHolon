//! KG's tests (`src/kg.rs`, `examples/kg.rs`): the gradient against central differences for every table of the
//! factored and the whole-map forms; "g frozen is KD"; a planted process known by hand; the counts against the
//! brief's literals; the tables file; the sweep's held-out windows; `kd-heldout` at 300 steps against KD's own sweep;
//! the two-step pin of each of the four cells; a run that is not finite stops; the bar's verdict (`kg::paired`) on
//! made reads worked by hand; the choice of the rate and of the bar table (`kg::least`). Each has a planted fault in
//! `plants_kg.sh`.

use holon_reason_train::data::{Source, Text};
use holon_reason_train::kg::{self, Form, KShape, Kg, NotFinite};
use holon_reason_train::kproc::{self, Shape, Tables, WIN};
use holon_reason_train::rng::{stream_seed, SplitMix64};
use holon_reason_train::sha256;
use holon_reason_train::train::{draw_full, RECIPE};
use std::hint::black_box;
use std::path::PathBuf;

const EPS: f64 = f64::EPSILON / 2.0; // 2^-53, the unit rounding of f64
const TRAIN: &str = "/home/user/data/tinystories-valid/TinyStories-valid.txt";

fn window(seed: u64) -> Vec<u8> {
    let mut r = SplitMix64(seed);
    (0..WIN).map(|_| b" abcdefghijklmnopqrstuvwxyz.,"[r.below(29) as usize]).collect()
}

/// The trainer's made text of the pins: 65,536 bytes `0x20 + below(95)` of the stream (seed, "text").
fn made_text(seed: u64) -> Text {
    let mut r = SplitMix64(stream_seed(seed, "text"));
    Text { bytes: (0..65_536).map(|_| 0x20 + r.below(95) as u8).collect(), source: Source::Valid, offset: 0 }
}

/// Tables moved off the start: offsets, rows and read-out `0.3 normal()`; the map `0.7 I` plus a spread
/// `0.03 / sqrt(k)`; `U` and `V` `0.1 normal()`, `g` `0.5 normal()`: every map's spectral radius stays under one.
fn shaken(sh: KShape, seed: u64) -> Kg {
    shaken_at(sh, seed, 0.7, 0.1)
}

/// [`shaken`] with the map's diagonal `diag` and `U`, `V` at `uv normal()`.
fn shaken_at(sh: KShape, seed: u64, diag: f64, uv: f64) -> Kg {
    let mut r = SplitMix64(seed);
    let mut t = Kg::zero(sh);
    let o = sh.offsets();
    let k = sh.k;
    for q in (o[0]..o[3]).chain(o[4]..o[6]) {
        t.x[q] = 0.3 * r.normal();
    }
    let s = 0.03 / (k as f64).sqrt();
    for q in o[3]..o[4] {
        let ij = (q - o[3]) % (k * k);
        t.x[q] = s * r.normal() + if ij / k == ij % k { diag } else { 0.0 };
    }
    for q in o[6]..o[8] {
        t.x[q] = uv * r.normal();
    }
    for q in o[8]..o[9] {
        t.x[q] = 0.5 * r.normal();
    }
    t
}

/// The gradient against central differences along a random direction confined to each table in turn.
///
/// The bound, for f64, is KD's (`tests/kproc.rs`): the central difference at `h` is `g . u + C h^2 + rho`; halving
/// `h` divides the truncation by four, so `C h^2 = (4/3) (fd(h) - fd(h/2))` to the next order; the loss is a chain of
/// about `N = 128 (madds + 3 * 256)` rounded operations (`madds` = the byte's multiply-adds, `k^2 + 2 k r + r + 256 k`
/// or `k^2 + 256 k`, the read-out's included; `3 * 256` the soft-max), each off by at most `EPS` relative, so each
/// loss is off by at most `N EPS |L|` and `rho <= N EPS |L| / h`. The check: `|fd(h) - g . u| <= (4/3) |fd(h) -
/// fd(h/2)| + 2 N EPS |L| / h`. The bound holds at every `h`; of `h` = 1e-2, 1e-3, 1e-4 and 1e-5 the one with the
/// least bound is taken (chosen by the bound, never by the error), and that bound must be under 1e-3 of `|g . u|`,
/// so it cannot pass a gradient off by a thousandth.
fn gradient_check(sh: KShape, seed: u64, t: &Kg, win: &[u8], what: &str) {
    let mut g = vec![0.0; t.x.len()];
    let l = t.loss_grad(win, &mut g);
    assert_eq!(l.to_bits(), t.nats(win).to_bits(), "the forward of the reverse pass is the forward");
    let o = sh.offsets();
    let names = ["c0", "b", "E", if sh.form == Form::Whole { "A_v" } else { "A" }, "W", "w0", "U", "V", "g"];
    let nops = (128 * (sh.madds() + 3 * 256)) as f64;
    let mut checked = 0;
    for tb in 0..9 {
        if o[tb] == o[tb + 1] {
            continue;
        }
        let mut r = SplitMix64(seed + 100 + tb as u64);
        let mut u = vec![0.0; t.x.len()];
        for q in o[tb]..o[tb + 1] {
            u[q] = r.normal();
        }
        let gu: f64 = g.iter().zip(&u).map(|(a, b)| a * b).sum();
        let fd = |h: f64| {
            let mut p = t.clone();
            let mut m = t.clone();
            for q in o[tb]..o[tb + 1] {
                p.x[q] = t.x[q] + h * u[q];
                m.x[q] = t.x[q] - h * u[q];
            }
            (p.nats(win) - m.nats(win)) / (2.0 * h)
        };
        let mut best: Option<(f64, f64, f64)> = None;
        for h in [1e-2, 1e-3, 1e-4, 1e-5] {
            let (f1, f2) = (fd(h), fd(h / 2.0));
            let bound = 4.0 / 3.0 * (f1 - f2).abs() + 2.0 * nops * EPS * l.abs() / h;
            if best.map_or(true, |b| bound < b.0) {
                best = Some((bound, f1, h));
            }
        }
        let (bound, f1, h) = best.unwrap();
        let err = (f1 - gu).abs();
        println!(
            "{what} {} {}: g.u {gu:+.12e}, fd {f1:+.12e} at h {h:e}, error {err:.2e}, bound {bound:.2e} ({:.2e} of g.u)",
            sh.tag(),
            names[tb],
            bound / gu.abs()
        );
        assert!(err <= bound, "{} {}: error {err:.3e} over the bound {bound:.3e}", sh.tag(), names[tb]);
        assert!(bound < 1e-3 * gu.abs(), "{} {}: the bound {bound:.3e} is not sharp against {gu:.3e}", sh.tag(), names[tb]);
        checked += 1;
    }
    if let Form::Factored(rk) = sh.form {
        // g's gradient is formed only at the bytes that occur
        for v in 0..256usize {
            if !win[..WIN - 1].contains(&(v as u8)) {
                assert!(g[o[8] + v * rk..o[8] + (v + 1) * rk].iter().all(|&z| z == 0.0), "g[{v}] has a gradient and byte {v} is not stepped");
            }
        }
    }
    println!("{what} {}: {checked} tables checked", sh.tag());
}

/// A window of real text: TinyStories-valid's 129 bytes from offset 1,234,567.
fn story_window() -> Vec<u8> {
    let b = std::fs::read(TRAIN).unwrap_or_else(|e| panic!("{TRAIN}: {e}"));
    b[1_234_567..1_234_567 + WIN].to_vec()
}

/// Each form is checked twice with the same derived bound: on a window of 29 drawn letters with the map at `0.7 I`
/// and `U`, `V` at `0.1 normal()`; and on a window of TinyStories-valid with the map at `0.4 I` and `U`, `V` at
/// `0.2 normal()`, so the real byte statistics and a larger factored part are in the check.
fn gradient_both(sh: KShape, seed: u64) {
    gradient_check(sh, seed, &shaken(sh, seed), &window(seed + 1), "drawn letters");
    gradient_check(sh, seed + 7, &shaken_at(sh, seed + 7, 0.4, 0.2), &story_window(), "TinyStories-valid");
}

#[test]
fn gradient_factored_rank8() {
    gradient_both(KShape::new(32, Form::Factored(8)).unwrap(), 1000);
}

#[test]
fn gradient_whole_map() {
    gradient_both(KShape::new(32, Form::Whole).unwrap(), 2000);
}

/// "g frozen is KD": two descent steps with `g` frozen at ranks 8, 16 and 32 give `c0`, `b`, `E`, `A`, `W`, `w0`
/// equal bit for bit to kproc's run of mode 1, `k` = 32, `P` = 1, `n` = 1 from the same start and windows (seed 9:
/// streams (9, "kd init"), (9, "kd windows"), the made text (9, "text")); and at seed 7 equal to tests/kproc.rs's own
/// pin of that shape on its platform.
#[test]
fn g_frozen_is_kd() {
    let sh = Shape::new(1, 32, 1, 1).unwrap();
    for seed in [9u64, 7] {
        let text = made_text(seed);
        let rc = kproc::recipe(2, RECIPE.lr);
        let mut kd = Tables::init(sh, &mut SplitMix64(stream_seed(seed, "kd init")));
        let mut wr = SplitMix64(stream_seed(seed, "kd windows"));
        kproc::train(&mut kd, &rc, || draw_full(&text, &mut wr), |_| {});
        let want = sha256::hex(&kd.to_bytes());
        for r in [8, 16, 32] {
            let ks = KShape::new(32, Form::Factored(r)).unwrap();
            let mut t = Kg::init(ks, &mut SplitMix64(stream_seed(seed, "kd init")));
            t.frozen = true;
            let mut w2 = SplitMix64(stream_seed(seed, "kd windows"));
            kg::train(&mut t, &rc, || draw_full(&text, &mut w2), |_| {}).unwrap();
            let got = sha256::hex(&t.kproc_part().to_bytes());
            assert_eq!(got, want, "seed {seed} rank {r}: the six tables after two steps");
            assert!(t.x[ks.offsets()[8]..].iter().all(|&z| z == 0.0), "g stays zero when frozen");
        }
        println!("seed {seed}: ranks 8, 16, 32 with g frozen equal kproc's m1_k32_P1_n1 after two steps: {want}");
        if seed == 7 && fingerprint() == KPROC_FP {
            assert_eq!(want, KPROC_PIN_M1_K32, "tests/kproc.rs's pin of m1_k32_P1_n1");
            println!("and equal tests/kproc.rs's pin {KPROC_PIN_M1_K32}");
        }
    }
}

/// tests/kproc.rs's platform fingerprint and its pin of m1_k32_P1_n1 after two steps at seed 7.
const KPROC_FP: &str = "82336340d16cb38f9ef99b7663061da04ed06dd0de2a51febcba83185fd7dfef";
const KPROC_PIN_M1_K32: &str = "2c439e448641731ecf062c3a1f077b12d797e018802eb4875f48d20601b1c2b8";

/// The sha256 of the bits of f64 exp, ln, cos, powf and sqrt at 64 fixed inputs (tests/kproc.rs's fingerprint).
fn fingerprint() -> String {
    let mut b = Vec::new();
    for j in 0..64u32 {
        let x = black_box(-9.0f64 + 0.290_317_f64 * j as f64);
        let p = black_box(0.013_7f64 + 0.731_9f64 * j as f64);
        for v in [x.exp(), p.ln(), x.cos(), black_box(0.95f64).powf(p), black_box(0.9f64).powf(1.0 / (j as f64 + 1.0)), p.sqrt()] {
            b.extend_from_slice(&v.to_bits().to_le_bytes());
        }
    }
    sha256::hex(&b)
}

fn set(t: &mut Kg, at: usize, vals: &[f64]) {
    t.x[at..at + vals.len()].copy_from_slice(vals);
}

/// A planted process, factored at `k` = 2, `r` = 1, and whole, worked by hand in exact binary fractions.
///
/// Factored: `c0 = (1/2, 1/4)`, `b = (1/8, 0)`, `E[a] = (1/4, 1/2)`, `E[b] = (0, 1/4)`, `E[c] = (1/2, 0)`,
/// `A = ((1/2, 0), (1/4, 1/2))`, `U = (1, 1/2)^T`, `V = (1, 1/2)`, `g[a] = 1/2`, `g[b] = 0`, `g[c] = 1`.
/// Byte a: `h = (1/2)(1/2 + 1/8) = 5/16`; `c = (1/8 + 1/4 + 1/4 + 5/16, 1/2 + 1/4 + 5/32) = (15/16, 29/32)`.
/// Byte b: `h = 0`; `c = (1/8 + 15/32, 1/4 + 15/64 + 29/64) = (19/32, 15/16)`.
/// Byte c: `h = 19/32 + 15/32 = 17/16`; `c = (1/8 + 1/2 + 19/64 + 17/16, 19/128 + 15/32 + 17/32) = (127/64, 147/128)`.
/// Read-out: `w0[' '] = 1/2`, `W[a] = (1, 0)`, `W[b] = (0, 2)`, `W[c] = (1/2, -1)`: `lg[a] = 127/64`,
/// `lg[b] = 147/64`, `lg[c] = 127/128 - 147/128 = -5/32`, `lg[' '] = 1/2`, every other logit 0.
///
/// Whole: `c0 = (1, 1/2)`, `b = 0`, `E[a] = (1/2, 0)`, `E[b] = (0, 1/2)`, `E[c] = (1/4, 1/4)`,
/// `A_a = ((1/2, 1/2), (0, 1/4))`, `A_b = ((0, 1), (1, 0))`, `A_c = I/2`. Byte a: `c = (1/2 + 3/4, 1/8) = (5/4, 1/8)`;
/// byte b: `c = (1/8, 1/2 + 5/4) = (1/8, 7/4)`; byte c: `c = (1/4 + 1/16, 1/4 + 7/8) = (5/16, 9/8)`. The same read-out:
/// `lg[a] = 5/16`, `lg[b] = 9/4`, `lg[c] = 5/32 - 9/8 = -31/32`, `lg[' '] = 1/2`.
#[test]
fn planted_process_by_hand() {
    let (a, b, c) = (b'a' as usize, b'b' as usize, b'c' as usize);
    let readout = |t: &mut Kg, o: &[usize; 10]| {
        t.x[o[5] + b' ' as usize] = 0.5;
        set(t, o[4] + a * 2, &[1.0, 0.0]);
        set(t, o[4] + b * 2, &[0.0, 2.0]);
        set(t, o[4] + c * 2, &[0.5, -1.0]);
    };
    let check = |t: &Kg, chart: [[f64; 2]; 3], lg3: [f64; 4]| {
        let cs = t.charts(b"abc");
        for q in 0..3 {
            assert_eq!(cs[q], chart[q].to_vec(), "{}: the chart after byte {}", t.shape.tag(), q + 1);
        }
        let mut lg = vec![0.0; 256];
        t.logits(&cs[2], &mut lg);
        for v in 0..256 {
            let want = match v {
                _ if v == a => lg3[0],
                _ if v == b => lg3[1],
                _ if v == c => lg3[2],
                0x20 => lg3[3],
                _ => 0.0,
            };
            assert_eq!(lg[v], want, "{}: logit {v}", t.shape.tag());
        }
    };
    let sh = KShape::new(2, Form::Factored(1)).unwrap();
    let o = sh.offsets();
    let mut t = Kg::zero(sh);
    set(&mut t, o[0], &[0.5, 0.25]);
    set(&mut t, o[1], &[0.125, 0.0]);
    set(&mut t, o[2] + a * 2, &[0.25, 0.5]);
    set(&mut t, o[2] + b * 2, &[0.0, 0.25]);
    set(&mut t, o[2] + c * 2, &[0.5, 0.0]);
    set(&mut t, o[3], &[0.5, 0.0, 0.25, 0.5]);
    set(&mut t, o[6], &[1.0, 0.5]);
    set(&mut t, o[7], &[1.0, 0.5]);
    t.x[o[8] + a] = 0.5;
    t.x[o[8] + c] = 1.0;
    readout(&mut t, &o);
    check(&t, [[15.0 / 16.0, 29.0 / 32.0], [19.0 / 32.0, 15.0 / 16.0], [127.0 / 64.0, 147.0 / 128.0]], [127.0 / 64.0, 147.0 / 64.0, -5.0 / 32.0, 0.5]);

    let sh = KShape::new(2, Form::Whole).unwrap();
    let o = sh.offsets();
    let mut t = Kg::zero(sh);
    set(&mut t, o[0], &[1.0, 0.5]);
    set(&mut t, o[2] + a * 2, &[0.5, 0.0]);
    set(&mut t, o[2] + b * 2, &[0.0, 0.5]);
    set(&mut t, o[2] + c * 2, &[0.25, 0.25]);
    set(&mut t, o[3] + a * 4, &[0.5, 0.5, 0.0, 0.25]);
    set(&mut t, o[3] + b * 4, &[0.0, 1.0, 1.0, 0.0]);
    set(&mut t, o[3] + c * 4, &[0.5, 0.0, 0.0, 0.5]);
    readout(&mut t, &o);
    check(&t, [[1.25, 0.125], [0.125, 1.75], [0.3125, 1.125]], [0.3125, 2.25, -31.0 / 32.0, 0.5]);
    println!("the planted process, factored and whole, gives the charts and logits worked by hand");
}

/// The counts against the brief's literals (REASON.md part 6.3, row KG, with its correction at eacebcf6e).
#[test]
fn counts_are_the_briefs() {
    let lit = [(Form::Factored(8), 9_736, 20_288), (Form::Factored(16), 10_256, 22_848), (Form::Factored(32), 11_296, 27_968), (Form::Whole, 9_216, 278_848)];
    for (form, madds, numbers) in lit {
        let sh = KShape::new(32, form).unwrap();
        assert_eq!((sh.madds(), sh.numbers()), (madds, numbers), "{}", sh.tag());
        assert_eq!(sh.offsets()[9], numbers, "{}: the flat vector holds the numbers counted", sh.tag());
        assert_eq!(sh.bytes_held(), 8 * numbers);
    }
    // the factored form at r: kproc's mode-1 numbers plus U, V and g
    let kd = Shape::new(1, 32, 1, 1).unwrap();
    assert_eq!(KShape::new(32, Form::Factored(8)).unwrap().numbers(), kd.numbers() + 2 * 32 * 8 + 256 * 8);
    println!("the four cells' counts are the brief's");
}

/// The file round-trips by bits, its layout is the sheet's, and a damaged file is refused.
#[test]
fn tables_file_round_trips() {
    for form in [Form::Factored(8), Form::Whole] {
        let sh = KShape::new(32, form).unwrap();
        let t = shaken(sh, 3000 + sh.r() as u64);
        let b = t.to_bytes();
        assert_eq!(b.len(), kg::HEADER + 8 * sh.numbers());
        assert_eq!(&b[..4], b"KGT1");
        let h: Vec<i32> = (0..4).map(|q| i32::from_le_bytes(b[4 + 4 * q..8 + 4 * q].try_into().unwrap())).collect();
        assert_eq!(h, vec![if form == Form::Whole { 1 } else { 0 }, 32, sh.r() as i32, sh.numbers() as i32]);
        let w0_at = kg::HEADER + 8 * sh.offsets()[5];
        assert_eq!(f64::from_le_bytes(b[w0_at..w0_at + 8].try_into().unwrap()).to_bits(), t.x[sh.offsets()[5]].to_bits());
        let back = Kg::from_bytes(&b).unwrap();
        assert_eq!(back.shape, sh);
        assert!(back.x.iter().zip(&t.x).all(|(p, q)| p.to_bits() == q.to_bits()));
        let mut bad = b.clone();
        bad[0] = b'X';
        assert!(Kg::from_bytes(&bad).is_err(), "a wrong magic is refused");
        assert!(Kg::from_bytes(&b[..b.len() - 8]).is_err(), "a short file is refused");
        let mut bad = b.clone();
        bad[12..16].copy_from_slice(&(sh.r() as i32 + 1).to_le_bytes());
        assert!(Kg::from_bytes(&bad).is_err(), "a rank the numbers do not fit is refused");
        let mut bad = b.clone();
        bad[16..20].copy_from_slice(&(sh.numbers() as i32 - 1).to_le_bytes());
        assert!(Kg::from_bytes(&bad).is_err(), "a count of numbers not the shape's is refused");
    }
    println!("both forms round-trip by bits; four damaged files refused");
}

/// The sweep's held-out windows share no byte with any training window, checked against every training window one
/// by one on the made text; and the replayed training starts are the trainer's own draws.
#[test]
fn heldout_share_no_byte() {
    let text = made_text(11);
    let len = text.bytes.len();
    let (steps, seed) = (8, 11u64);
    let (held, drawn) = kg::heldout_starts(len, seed, steps);
    assert_eq!(held.len(), 400);
    let mut wr = SplitMix64(stream_seed(seed, "kd windows"));
    let wins: Vec<Vec<u8>> = (0..steps * RECIPE.batch).map(|_| draw_full(&text, &mut wr)).collect();
    let mut wr = SplitMix64(stream_seed(seed, "kd windows"));
    let starts: Vec<usize> = (0..steps * RECIPE.batch).map(|_| wr.below((len - 4 * WIN) as u64) as usize).collect();
    for (w, &s) in wins.iter().zip(&starts) {
        assert_eq!(&w[..], &text.bytes[s..s + WIN], "the replayed start is the trainer's draw");
    }
    for &h in &held {
        for &s in &starts {
            assert!(h + WIN <= s || s + WIN <= h, "held-out window at {h} meets the training window at {s}");
        }
    }
    assert!(drawn > 400, "on this text some draws meet a training window: {drawn} drawn");
    println!("400 held-out windows, {drawn} drawn, none meets any of the {} training windows", starts.len());
}

/// `kd-heldout`'s windows at 300 steps are KD's sweep's own: on the training text at seed 9 they are reached after
/// 419 draws, and KD's tables of m1_k32_P1_n1 trained 300 steps at 1e-1 read 2.7485 on them, KD's sweep's printed
/// number (`/home/user/runs/kd/sweep_m1_k32_P1_n1.txt`).
#[test]
fn kd_heldout_is_the_sweeps() {
    let p = PathBuf::from(TRAIN);
    let text = Text::valid(&p);
    let (held, drawn) = kg::heldout_starts(text.bytes.len(), 9, 300);
    assert_eq!(drawn, 419, "KD's sweep drew 419");
    let sh = Shape::new(1, 32, 1, 1).unwrap();
    let mut t = Tables::init(sh, &mut SplitMix64(stream_seed(9, "kd init")));
    let mut wr = SplitMix64(stream_seed(9, "kd windows"));
    kproc::train(&mut t, &kproc::recipe(300, 1e-1), || draw_full(&text, &mut wr), |_| {});
    let wins: Vec<&[u8]> = held.iter().map(|&s| text.window(s, WIN)).collect();
    let bits = kproc::score(&t, &wins);
    assert_eq!(format!("{bits:.4}"), "2.7485", "KD's sweep printed 2.7485 for rate 1e-1");
    println!("kd-heldout at 300 steps: {drawn} drawn, {bits:.4} bits, KD's sweep's own windows");
}

/// The pin: each of the four cells from the start of seed 7 (stream (7, "kd init")), two steps of the recipe at
/// length 2 and ORIGIN-1's rate on the made text (7, "text"), windows from (7, "kd windows"); the sha256 of the KGT1
/// file, keyed by the platform's libm.
#[test]
fn pin_two_steps() {
    let text = made_text(7);
    let fp = fingerprint();
    let mut got = vec![];
    for form in [Form::Factored(8), Form::Factored(16), Form::Factored(32), Form::Whole] {
        let sh = KShape::new(32, form).unwrap();
        let mut t = Kg::init(sh, &mut SplitMix64(stream_seed(7, "kd init")));
        let mut wr = SplitMix64(stream_seed(7, "kd windows"));
        kg::train(&mut t, &kproc::recipe(2, RECIPE.lr), || draw_full(&text, &mut wr), |_| {}).unwrap();
        let d = sha256::hex(&t.to_bytes());
        println!("{}: {d}", sh.tag());
        got.push((sh.tag(), d));
    }
    println!("platform fingerprint {fp}");
    let Some((_, pins)) = PINS.iter().find(|(f, _)| *f == fp) else {
        println!("no pin for this libm: fingerprint {fp}");
        return;
    };
    for (tag, d) in &got {
        let p = pins.iter().find(|(t, _)| t == tag).map(|(_, p)| *p);
        assert_eq!(p, Some(d.as_str()), "{tag}: {d}, pinned {p:?}");
    }
    println!("{} of {} cells equal their pins", got.len(), got.len());
}

/// (platform fingerprint, [(cell, sha256 of the KGT1 file after two steps)])
const PINS: &[(&str, &[(&str, &str)])] = &[(
    // x86_64 Linux, glibc 2.39, toolchain 1.95.0: recorded from the code of lane/kg when the gradient checks of both
    // forms and "g frozen is KD" first read green
    "82336340d16cb38f9ef99b7663061da04ed06dd0de2a51febcba83185fd7dfef",
    &[
        ("k32_r8", "790cfef1f8a0fcef54d7a2afa3a235ffe5d36916a5fedc7d643736d4b207f24b"),
        ("k32_r16", "8f18f37cf8fd81827bc6deecfca522fab4eff29f1f10a3ccb5fe4c1e5589801b"),
        ("k32_r32", "0c12585554a663c73093bae4ab052b78f53c1863761864eb452a5427ce1379ed"),
        ("k32_whole", "02058479a61f46b0c0619ab49b47af131cfcf90279cd2f352000c97a1cc62fb1"),
    ],
)];

/// A run whose loss is not finite stops at that step: a rate of 1e30 sends the chart past f64's range.
#[test]
fn not_finite_stops() {
    let text = made_text(13);
    for form in [Form::Factored(8), Form::Whole] {
        let sh = KShape::new(32, form).unwrap();
        let mut t = Kg::init(sh, &mut SplitMix64(stream_seed(13, "kd init")));
        let mut wr = SplitMix64(stream_seed(13, "kd windows"));
        let mut lines = 0;
        let res = kg::train(&mut t, &kproc::recipe(200, 1e30), || draw_full(&text, &mut wr), |_| lines += 1);
        let Err(NotFinite(s)) = res else { panic!("{}: a rate of 1e30 ran 200 steps finite", sh.tag()) };
        assert!(s >= 1, "step 0 starts from finite tables");
        assert_eq!(format!("{}", NotFinite(s)), format!("not finite at step {s}"));
        println!("{}: not finite at step {s}", sh.tag());
    }
}

/// Two made reads of 400 windows: `x` (a predictor) at `2 + i / 1024`, and `y = x + d` with `d` = `mean + 1/16` at
/// even windows and `mean - 1/16` at odd ones. Every value is a binary fraction, so every difference, the mean and
/// the deviations are exact; the squares sum to 400 / 256 = 1.5625 exactly, and the standard error is
/// `sqrt(1.5625 / 399) / 20` = 0.0031289135895... with one rounding each in the division, the root and the last
/// division.
fn made_pair(mean: f64) -> (Vec<f64>, Vec<f64>) {
    let x: Vec<f64> = (0..400).map(|i| 2.0 + i as f64 / 1024.0).collect();
    let y: Vec<f64> = x.iter().enumerate().map(|(i, v)| v + mean + if i % 2 == 0 { 0.0625 } else { -0.0625 }).collect();
    (x, y)
}

/// The bar's verdict (`kg::paired`, called as `paired(table, kg)`): the mean of `a - b`, its standard error (sample
/// deviation, `n - 1`, over 20), the ratio, and MET only when `a - b` is over three standard errors, so only when the
/// table reads MORE bits than KG. With the operands turned the sign turns and the verdict is never MET.
#[test]
fn paired_verdict() {
    let se = (1.5625f64 / 399.0).sqrt() / 20.0;
    assert!((se - 0.0031289135895109926).abs() < 1e-15, "the worked standard error {se}");
    // table over KG by 1/8: ratio 39.95, MET
    let (kg_bits, table) = made_pair(0.125);
    let (m, s, r, met) = kg::paired(&table, &kg_bits);
    assert_eq!(m, 0.125, "mean of table less KG");
    assert_eq!(s.to_bits(), se.to_bits(), "standard error");
    assert_eq!(r.to_bits(), (0.125 / se).to_bits(), "ratio");
    assert!((r - 39.94996871087636).abs() < 1e-12, "ratio {r}");
    assert!(met, "the table over KG by 40 standard errors is MET");
    // turned: KG over the table by 1/8, never MET (an absolute value in the verdict would print MET)
    let (m, s, r, met) = kg::paired(&kg_bits, &table);
    assert_eq!(m, -0.125, "mean turned");
    assert_eq!(s.to_bits(), se.to_bits(), "standard error turned");
    assert!(r < -39.9, "ratio turned {r}");
    assert!(!met, "the table under KG is not MET");
    // 2.50 standard errors: under three, not MET
    let (kg_bits, table) = made_pair(1.0 / 128.0);
    let (m, _, r, met) = kg::paired(&table, &kg_bits);
    assert_eq!(m, 1.0 / 128.0);
    assert!((r - 2.4968730444297726).abs() < 1e-12, "ratio {r}");
    assert!(!met, "2.50 standard errors is not MET");
    // 3.75 standard errors: over three, MET
    let (kg_bits, table) = made_pair(3.0 / 256.0);
    let (m, _, r, met) = kg::paired(&table, &kg_bits);
    assert_eq!(m, 3.0 / 256.0);
    assert!((r - 3.745309566644659).abs() < 1e-12, "ratio {r}");
    assert!(met, "3.75 standard errors is MET");
}

/// `kg::least`, the choice of `kg sweep` and `kg bar`: the least bits, the first of equal values, never a NaN or
/// `+inf`; on the whole map's printed sweep it names 3e-2 (index 2) over the finite 1.4e16 at 2e-1. And
/// `examples/kg.rs` makes both choices by it: exactly two calls, and no comparison of its own against a best.
#[test]
fn least_is_the_choice() {
    assert_eq!(kg::least(&[2.5, 1.0, 3.0, 1.0, 0.5]), Some(4));
    assert_eq!(kg::least(&[2.5, 1.0, 3.0, 1.0, f64::NAN]), Some(1), "the first of equal values, a NaN never");
    assert_eq!(kg::least(&[f64::NAN, 3.0, 2.0]), Some(2));
    assert_eq!(kg::least(&[f64::INFINITY, f64::NAN]), None);
    assert_eq!(kg::least(&[]), None);
    assert_eq!(kg::least(&[2.7133, 2.0333, 1.8250, 4.8697, 14059756550064718.0]), Some(2), "the whole map's sweep");
    assert_eq!(kg::least(&[4.4619, 3.3107, 2.4482, 1.9054, 2.6627, 3.9347, 4.8009, 5.2353, 5.4731]), Some(3), "the bar at 162,304");
    let src = std::fs::read_to_string(concat!(env!("CARGO_MANIFEST_DIR"), "/examples/kg.rs")).unwrap();
    assert_eq!(src.matches("kg::least(").count(), 2, "examples/kg.rs chooses the rate and the bar table by kg::least");
    for own in ["< best", "> best", "< b.0", "> b.0"] {
        assert!(!src.contains(own), "examples/kg.rs makes a choice of its own: {own}");
    }
}
