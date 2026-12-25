//! KD's tests (`src/kproc.rs`): the whole gradient, the turn's reverse, the beat held by a byte at `n = 15`, a planted
//! process recovered, the tables file, K0's tables, and the pin of two steps. Each has a planted fault in
//! `plants_kd.sh`.

use holon_reason_train::data::{Source, Text};
use holon_reason_train::kproc::{self, turn, turn_back, Counts, Shape, Tables, WIN};
use holon_reason_train::rng::{stream_seed, SplitMix64};
use holon_reason_train::sha256;
use holon_reason_train::train::{draw_full, Recipe, RECIPE};
use std::hint::black_box;

const EPS: f64 = f64::EPSILON / 2.0; // 2^-53, the unit rounding of f64

/// A window of letters and spaces from its own stream.
fn window(seed: u64) -> Vec<u8> {
    let mut r = SplitMix64(seed);
    (0..WIN).map(|_| b" abcdefghijklmnopqrstuvwxyz.,"[r.below(29) as usize]).collect()
}

/// Tables moved off the start: every offset, row and read-out drawn, and each `A_j = a I + N`, `a = 0.7^(1/n)`, `N`
/// of spread `0.1 (1 - a) / sqrt(k)`, so its spectral radius stays near `a + 0.1 (1 - a) < 1`.
fn shaken(sh: Shape, seed: u64) -> Tables {
    let mut r = SplitMix64(seed);
    let mut t = Tables::zero(sh);
    let o = sh.offsets();
    let k = sh.k;
    for q in 0..o[3] {
        t.x[q] = 0.3 * r.normal();
    }
    for q in o[4]..o[6] {
        t.x[q] = 0.3 * r.normal();
    }
    let a = 0.7f64.powf(1.0 / sh.n as f64);
    let s = 0.1 * (1.0 - a) / (k as f64).sqrt();
    for j in 0..sh.p {
        for i in 0..k {
            for m in 0..k {
                t.x[o[3] + (j * k + i) * k + m] = s * r.normal() + if i == m { a } else { 0.0 };
            }
        }
    }
    t
}

/// The whole gradient against central differences along a random direction, on every mode and `n`.
///
/// The bound, for f64: the central difference at `h` is `g . u + C h^2 + rho`, with `C h^2` the truncation and `rho`
/// the rounding of the two losses over `2 h`. Halving `h` divides the truncation by four, so
/// `C h^2 = (4/3) (fd(h) - fd(h/2))` up to the next order. The loss is a chain of about
/// `N = 128 (n k^2 + 256 k + 3 * 256)` rounded operations, each off by at most `EPS` relative, so each loss is off by
/// at most `N EPS |L|` (a first-order bound on a sum of positive cross-entropies), and `rho <= N EPS |L| / h`. The
/// check: `|fd(h) - g . u| <= (4/3) |fd(h) - fd(h/2)| + 2 N EPS |L| / h` (the factor 2 covers the `h/2` estimate's own
/// rounding), and the bound itself under 1e-3 of `|g . u|`, so it cannot pass a gradient off by a thousandth.
#[test]
fn gradient_every_mode_and_n() {
    let mut shapes = vec![];
    for n in [1, 5, 15] {
        shapes.push(Shape::new(0, 6, 5, n).unwrap());
        shapes.push(Shape::new(1, 5, 3, n).unwrap());
    }
    shapes.push(Shape::new(1, 4, 1, 1).unwrap());
    for (q, sh) in shapes.iter().enumerate() {
        let t = shaken(*sh, 300 + q as u64);
        for d in 0..2u64 {
            let win = window(400 + 10 * q as u64 + d);
            let mut g = vec![0.0; t.x.len()];
            let l = t.loss_grad(&win, &mut g);
            assert_eq!(l.to_bits(), t.nats(&win).to_bits(), "the forward of the reverse pass is the forward");
            let mut r = SplitMix64(500 + 10 * q as u64 + d);
            let u: Vec<f64> = (0..t.x.len()).map(|_| 0.1 * r.normal()).collect();
            let gu: f64 = g.iter().zip(&u).map(|(a, b)| a * b).sum();
            let fd = |h: f64| {
                let mut p = t.clone();
                let mut m = t.clone();
                for i in 0..t.x.len() {
                    p.x[i] = t.x[i] + h * u[i];
                    m.x[i] = t.x[i] - h * u[i];
                }
                (p.nats(&win) - m.nats(&win)) / (2.0 * h)
            };
            let h = 1e-4;
            let (f1, f2) = (fd(h), fd(h / 2.0));
            let nops = (128 * (sh.n * sh.k * sh.k + 256 * sh.k + 3 * 256)) as f64;
            let bound = 4.0 / 3.0 * (f1 - f2).abs() + 2.0 * nops * EPS * l.abs() / h;
            let err = (f1 - gu).abs();
            println!(
                "{} direction {d}: g.u {gu:+.12e}, fd(h) {f1:+.12e}, fd(h/2) {f2:+.12e}, error {err:.2e}, bound {bound:.2e} ({:.2e} of g.u)",
                sh.tag(),
                bound / gu.abs()
            );
            assert!(err <= bound, "{}: error {err:.3e} over the bound {bound:.3e}", sh.tag());
            assert!(bound < 1e-3 * gu.abs(), "{}: the bound {bound:.3e} is not sharp against {gu:.3e}", sh.tag());
        }
    }
}

/// The turn's reverse pass against differences, and the turn three times is the identity.
///
/// `f(x) = sum_i r_i turn(x)_i` is linear, so its central difference has no truncation: it equals `turn_back(r)` up
/// to the rounding of two sums of `k` products over `2 h`, at most `2 k EPS sum |r_i x_i| / h` and checked so.
#[test]
fn turn_reverse_against_differences() {
    for g in [1usize, 3, 10] {
        let k = 3 * g;
        let mut rr = SplitMix64(600 + g as u64);
        let x: Vec<f64> = (0..k).map(|_| rr.normal()).collect();
        let r: Vec<f64> = (0..k).map(|_| rr.normal()).collect();
        let f = |x: &[f64]| {
            let mut c = vec![0.0; k];
            turn(g, x, &mut c);
            c.iter().zip(&r).map(|(a, b)| a * b).sum::<f64>()
        };
        let mut gx = vec![0.0; k];
        turn_back(g, &r, &mut gx);
        let h = 1e-3;
        let scale: f64 = x.iter().map(|v| v.abs() + h).zip(&r).map(|(a, b)| a * b.abs()).sum();
        for i in 0..k {
            let (mut p, mut m) = (x.clone(), x.clone());
            p[i] += h;
            m[i] -= h;
            let fd = (f(&p) - f(&m)) / (2.0 * h);
            let bound = 2.0 * k as f64 * EPS * scale / h + 4.0 * EPS * gx[i].abs();
            assert!((fd - gx[i]).abs() <= bound, "g {g}, coordinate {i}: difference {fd}, reverse {}", gx[i]);
        }
        let mut c1 = vec![0.0; k];
        let mut c2 = vec![0.0; k];
        let mut c3 = vec![0.0; k];
        turn(g, &x, &mut c1);
        turn(g, &c1, &mut c2);
        turn(g, &c2, &mut c3);
        assert_eq!(c3, x, "three turns return every group");
        assert_ne!(c1, x, "one turn moves the groups");
        println!("g {g}: the reverse equals the differences on {k} coordinates; three turns are the identity");
    }
}

type Mat = Vec<Vec<i64>>;

fn mul(a: &Mat, b: &Mat) -> Mat {
    let n = a.len();
    (0..n).map(|i| (0..n).map(|j| (0..n).map(|q| a[i][q] * b[q][j]).sum()).collect()).collect()
}

/// At `n = 15` in mode 0 a byte holds a whole beat: the fifteen sub-steps compose to one affine map, formed here
/// again in whole numbers as `(P S_4 S_3 S_2 S_1 S_0)^2 (P S_4 S_3 S_2 S_1 S_0^v)` on augmented matrices (`P` the
/// copy's turn, `S_0^v` the first sub-step with the byte's row), the turn at residue 4. The kernel's process on whole
/// entries in f64 is exact (every value under 2^53) and must equal it on every chart tried, for two bytes in a row
/// (the sub-step comes back to 0 after a byte), and the beat's map seen in a fixed order is
/// `(P F P^-1)(P^2 F P^-2) F` with `F` a frame's maps, since `P^3 = I`.
#[test]
fn beat_n15_one_map() {
    let (g, k) = (2usize, 6usize);
    let sh = Shape::new(0, k, 5, 15).unwrap();
    let mut r = SplitMix64(700);
    let mut t = Tables::zero(sh);
    let o = sh.offsets();
    let whole = |r: &mut SplitMix64, lo: i64, n: u64| (r.below(n) as i64 + lo) as f64;
    for q in 0..t.x.len() {
        t.x[q] = if (o[3]..o[4]).contains(&q) { whole(&mut r, -1, 3) } else { whole(&mut r, -2, 5) };
    }
    let a = |j: usize, i: usize, m: usize| t.x[o[3] + (j * k + i) * k + m] as i64;
    let aug = |j: usize, v: Option<u8>| -> Mat {
        let mut s = vec![vec![0i64; k + 1]; k + 1];
        for i in 0..k {
            for m in 0..k {
                s[i][m] = a(j, i, m);
            }
            s[i][k] = t.x[o[1] + j * k + i] as i64 + v.map_or(0, |v| t.x[o[2] + v as usize * k + i] as i64);
        }
        s[k][k] = 1;
        s
    };
    // the copy's turn: c[g + i] = x[i], c[2g + i] = x[g + i], c[i] = x[2g + i]
    let mut p = vec![vec![0i64; k + 1]; k + 1];
    for i in 0..g {
        p[g + i][i] = 1;
        p[2 * g + i][g + i] = 1;
        p[i][2 * g + i] = 1;
    }
    p[k][k] = 1;
    let frame = |v: Option<u8>| {
        let mut f = aug(0, v);
        for j in 1..5 {
            f = mul(&aug(j, None), &f);
        }
        f
    };
    let beat = |v: u8| {
        let f = frame(None);
        let pf = mul(&p, &f);
        mul(&pf, &mul(&pf, &mul(&p, &frame(Some(v)))))
    };
    for trial in 0..4u64 {
        let v1 = (r.below(256)) as u8;
        let v2 = (r.below(256)) as u8;
        let c0: Vec<i64> = (0..k).map(|_| r.below(5) as i64 - 2).collect();
        let mut c: Vec<f64> = c0.iter().map(|&z| z as f64).collect();
        let mut x = vec![0.0; k];
        let mut s = 0usize;
        t.step(&mut c, &mut x, &mut s, v1);
        assert_eq!(s, 0, "a byte at n = 15 is a whole beat: the sub-step returns to 0");
        t.step(&mut c, &mut x, &mut s, v2);
        let m = mul(&beat(v2), &beat(v1));
        let want: Vec<i64> = (0..k).map(|i| (0..k).map(|q| m[i][q] * c0[q]).sum::<i64>() + m[i][k]).collect();
        let got: Vec<i64> = c.iter().map(|&z| z as i64).collect();
        assert!(c.iter().all(|z| z.fract() == 0.0 && z.abs() < 9.0e15));
        assert_eq!(got, want, "trial {trial}: two bytes at n = 15 against two beats formed in whole numbers");
    }
    // the fixed order: (P F)^3 = (P F P^-1)(P^2 F P^-2) F
    let f = frame(None);
    let pi = mul(&p, &p); // P^-1 = P^2
    let pf = mul(&p, &f);
    let lhs = mul(&pf, &mul(&pf, &pf));
    let rhs = mul(&mul(&mul(&p, &f), &pi), &mul(&mul(&mul(&pi, &f), &p), &f));
    assert_eq!(lhs, rhs);
    println!("n = 15: two bytes equal two beats formed in whole numbers on 4 trials; the fixed order holds");
}

/// A process planted with known tables is recovered to its entropy rate.
///
/// The planted process (mode 1, `P = 1`, `n = 1`, `k = 4`) writes 31,000 windows of 129 bytes, each from its own
/// reset by the arms' protocol (byte 0 drawn from the softmax at `c0`, then each byte from the softmax of the chart
/// the bytes before it leave), so the planted tables read from reset are the true conditional of every byte of a
/// window and their bits on fresh windows are the process's entropy rate on them. A fresh process is trained by
/// `kproc::train` on those windows (16 windows a step, each drawn whole by its own SplitMix64 stream, rate 1e-1, the
/// weight decay off: the decay pulls `E`, `A` and `W` toward zero and so off any planted process by design, and this
/// test reads the descent itself), once for `S = 3,000` steps and once for `S / 2`, and all three are scored on 400
/// fresh windows. The excess `e(S)`, the trained bits less the planted bits, is what the descent has left to gain:
/// when the excess falls as `1 / S`, what is left after `S` steps is `r = e(S / 2) - e(S)`. So the check is
/// `|e(S) - r| <= p / (2 N ln 2) + 3 SE`: the first term the expected held-out excess of a maximum-likelihood fit of
/// `p` numbers on `N` predictions (Akaike), `N` the predictions of the distinct windows drawn, and `SE` the standard
/// error of the mean of the 400 windows' paired differences at `S`. It holds on both sides: a trainer that stops
/// short (`e(S) = e(S / 2) > 0`, so `r = 0`), descends to another process, or climbs, misses it.
#[test]
fn planted_process_recovered() {
    let sh = Shape::new(1, 4, 1, 1).unwrap();
    let k = sh.k;
    let o = sh.offsets();
    let mut r = SplitMix64(800);
    let mut pl = Tables::zero(sh);
    for q in o[0]..o[2] {
        pl.x[q] = 0.5 * r.normal();
    }
    for q in o[2]..o[3] {
        pl.x[q] = r.normal();
    }
    for i in 0..k {
        for m in 0..k {
            pl.x[o[3] + i * k + m] = 0.1 * r.normal() + if i == m { 0.6 } else { 0.0 };
        }
    }
    let ws = 1.0;
    for q in o[4]..o[5] {
        pl.x[q] = ws * r.normal();
    }
    for q in o[5]..o[6] {
        pl.x[q] = r.normal();
    }
    // a byte drawn from the softmax of the logits
    let draw = |lg: &[f64], r: &mut SplitMix64| -> u8 {
        let mx = lg.iter().cloned().fold(f64::NEG_INFINITY, f64::max);
        let se: f64 = lg.iter().map(|l| (l - mx).exp()).sum();
        let mut u = (r.next() >> 11) as f64 * (1.0 / 9_007_199_254_740_992.0) * se;
        for (q, l) in lg.iter().enumerate() {
            u -= (l - mx).exp();
            if u < 0.0 {
                return q as u8;
            }
        }
        255
    };
    let gen = |seed: u64, nwin: usize| -> Vec<u8> {
        let mut r = SplitMix64(seed);
        let mut x = vec![0.0; k];
        let mut lg = vec![0.0; 256];
        let mut out = Vec::with_capacity(nwin * WIN);
        for _ in 0..nwin {
            let mut c = pl.x[o[0]..o[0] + k].to_vec();
            let mut s = 0usize;
            for _ in 0..WIN {
                pl.logits(&c, &mut lg);
                let v = draw(&lg, &mut r);
                out.push(v);
                pl.step(&mut c, &mut x, &mut s, v);
            }
        }
        out
    };
    let nwin = 31_000;
    let train_bytes = gen(801, nwin);
    let held_bytes = gen(802, 400);
    let fit = |steps: usize| {
        let mut t = Tables::init(sh, &mut SplitMix64(stream_seed(8, "kd init")));
        let mut wr = SplitMix64(stream_seed(8, "kd windows"));
        let mut seen = vec![false; nwin];
        let rc = Recipe { wd: 0.0, ..kproc::recipe(steps, 1e-1) };
        kproc::train(
            &mut t,
            &rc,
            || {
                let w = wr.below(nwin as u64) as usize;
                seen[w] = true;
                train_bytes[w * WIN..(w + 1) * WIN].to_vec()
            },
            |_| {},
        );
        (t, seen.iter().filter(|&&z| z).count())
    };
    let steps = 3000;
    let (t, distinct) = fit(steps);
    let (th, _) = fit(steps / 2);
    let wins: Vec<&[u8]> = held_bytes.chunks(WIN).collect();
    let d: Vec<f64> = wins.iter().map(|w| (t.nats(w) - pl.nats(w)) / std::f64::consts::LN_2).collect();
    let mean_d = d.iter().sum::<f64>() / d.len() as f64;
    let sd = (d.iter().map(|x| (x - mean_d) * (x - mean_d)).sum::<f64>() / (d.len() - 1) as f64).sqrt();
    let se = sd / (d.len() as f64).sqrt();
    let np = sh.numbers() as f64;
    let nn = (distinct * (WIN - 1)) as f64;
    let akaike = np / (2.0 * nn * std::f64::consts::LN_2);
    let rate = kproc::score(&pl, &wins);
    let got = kproc::score(&t, &wins);
    let half = kproc::score(&th, &wins);
    let remainder = half - got;
    let bound = akaike + 3.0 * se;
    println!(
        "planted {rate:.5} bits a character (its entropy rate on the windows), trained {got:.5} at {steps} steps and {half:.5} at {}: excess {mean_d:+.5}, left to gain at 1 / S {remainder:+.5}, their difference {:+.5}, bound {bound:.5} (Akaike {akaike:.5} on {distinct} distinct windows, 3 SE {:.5})",
        steps / 2,
        mean_d - remainder,
        3.0 * se
    );
    // the standard error of the planted bits a window: a fit near the planted process moves with it window by window,
    // so its paired differences spread less than the bits themselves; a fit far from it does not, and its standard
    // error would widen the bound without end
    let pw: Vec<f64> = wins.iter().map(|w| pl.nats(w) / std::f64::consts::LN_2).collect();
    let pm = pw.iter().sum::<f64>() / pw.len() as f64;
    let pse = (pw.iter().map(|x| (x - pm) * (x - pm)).sum::<f64>() / (pw.len() - 1) as f64).sqrt() / (pw.len() as f64).sqrt();
    println!("the paired standard error {se:.5} against the planted bits' own {pse:.5}");
    assert!(got.is_finite() && half.is_finite() && se <= pse, "the paired spread {se} is not under the bits' own {pse}");
    assert!((mean_d - remainder).abs() <= bound, "excess {mean_d:+.5} against {remainder:+.5} left to gain: over the bound {bound:.5}");
}

/// The tables file round-trips, and its layout is the sheet's: the header's eight i32, `w0` at
/// `32 + 8 (k + P k + 256 k + P k^2 + 256 k)`, and the size; a file of a wrong size or header is refused.
#[test]
fn tables_file_round_trips() {
    for sh in [Shape::new(0, 30, 5, 15).unwrap(), Shape::new(1, 32, 1, 1).unwrap(), Shape::new(1, 7, 3, 5).unwrap()] {
        let t = shaken(sh, 900 + sh.k as u64);
        let b = t.to_bytes();
        let (k, p) = (sh.k, sh.p);
        let len = k + p * k + 256 * k + p * k * k + 256 * k + 256;
        assert_eq!(b.len(), 32 + 8 * len);
        let h: Vec<i32> = (0..8).map(|q| i32::from_le_bytes(b[4 * q..4 * q + 4].try_into().unwrap())).collect();
        assert_eq!(h, vec![sh.mode as i32, k as i32, p as i32, sh.n as i32, sh.g as i32, 0, 0, 0]);
        let w0_at = 32 + 8 * (k + p * k + 256 * k + p * k * k + 256 * k);
        let o = sh.offsets();
        for v in [0usize, 97, 255] {
            let got = f64::from_le_bytes(b[w0_at + 8 * v..w0_at + 8 * v + 8].try_into().unwrap());
            assert_eq!(got.to_bits(), t.x[o[5] + v].to_bits());
        }
        let c0 = f64::from_le_bytes(b[32..40].try_into().unwrap());
        assert_eq!(c0.to_bits(), t.x[0].to_bits());
        let back = Tables::from_bytes(&b).unwrap();
        assert_eq!(back.shape, sh);
        assert!(back.x.iter().zip(&t.x).all(|(a, c)| a.to_bits() == c.to_bits()));
        let f = std::path::PathBuf::from(env!("CARGO_TARGET_TMPDIR")).join(format!("kd_{}.tables", sh.tag()));
        t.save(&f);
        assert_eq!(Tables::load(&f), t);
        std::fs::remove_file(&f).unwrap();
        assert!(Tables::from_bytes(&b[..b.len() - 8]).is_err());
        let mut bad = b.clone();
        bad[20] = 1; // nV = 1
        assert!(Tables::from_bytes(&bad).is_err());
    }
    println!("three shapes round-trip by bits in the sheet's layout");
}

/// K0's tables against counts formed again here by nested loops in whole numbers, on a made text.
#[test]
fn pair_and_byte_tables() {
    let mut r = SplitMix64(1000);
    let text: Vec<u8> = (0..20_000).map(|_| b"abcde "[r.below(6) as usize]).collect();
    let c = Counts::count(&text);
    let wins: Vec<&[u8]> = (0..20).map(|w| &text[w * 500..w * 500 + WIN]).collect();
    let (one, pair) = c.score(&wins);
    let (mut a, mut b) = (0.0, 0.0);
    for w in &wins {
        let (mut wa, mut wb) = (0.0, 0.0);
        for t in 1..WIN {
            let (u, v) = (w[t - 1], w[t]);
            let nv = text.iter().filter(|&&z| z == v).count() as f64;
            let nu = text[..text.len() - 1].iter().filter(|&&z| z == u).count() as f64;
            let nuv = text.windows(2).filter(|p| p[0] == u && p[1] == v).count() as f64;
            wa += -((nv + 0.5) / (text.len() as f64 + 128.0)).log2();
            wb += -((nuv + 0.5) / (nu + 128.0)).log2();
        }
        a += wa / 128.0;
        b += wb / 128.0;
    }
    a /= wins.len() as f64;
    b /= wins.len() as f64;
    println!("byte table {one:.6} (by loops {a:.6}), pair table {pair:.6} (by loops {b:.6})");
    assert!((one - a).abs() < 1e-12 && (pair - b).abs() < 1e-12);
}

/// The sha256 of the bits of f64 exp, ln, cos, powf and sqrt at 64 fixed inputs: the libm the pins were made on.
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

/// (platform fingerprint, [(shape, sha256 of the tables file after two steps)])
const PINS: &[(&str, &[(&str, &str)])] = &[(
    // x86_64 Linux, glibc 2.39, toolchain 1.95.0: recorded when the gradient check first read green on every mode
    // and n, and read equal at 1f8c4d44
    "82336340d16cb38f9ef99b7663061da04ed06dd0de2a51febcba83185fd7dfef",
    &[
        ("m0_k30_P5_n1", "260ef74e51de5aa9f170ad49052fa4199574de344f47f14832cc4af205ea6ed0"),
        ("m0_k30_P5_n5", "3762d6a7675c4610134b1f70e08dd56e6ebd907d0f56fedb133f63f8277630e4"),
        ("m0_k30_P5_n15", "ac1ef369c07d9ed54dfb67bca9c627c04f7660414e11afc98f5077bc061e40e5"),
        ("m1_k32_P1_n1", "2c439e448641731ecf062c3a1f077b12d797e018802eb4875f48d20601b1c2b8"),
    ],
)];

/// The pin: for each of the four shapes KD runs, the start of seed 7 (stream (7, "kd init")), two steps of the
/// recipe at length 2 and ORIGIN-1's rate on the trainer's made text (65,536 bytes `0x20 + below(95)` of the stream
/// (7, "text")), windows by `draw_full` from the stream (7, "kd windows"); the tables file's sha256, keyed by the
/// platform's libm as the trainer's pins are.
#[test]
fn pin_two_steps() {
    let mut r = SplitMix64(stream_seed(7, "text"));
    let text = Text { bytes: (0..65_536).map(|_| 0x20 + r.below(95) as u8).collect(), source: Source::Valid, offset: 0 };
    let fp = fingerprint();
    let mut got = vec![];
    for sh in [
        Shape::new(0, 30, 5, 1).unwrap(),
        Shape::new(0, 30, 5, 5).unwrap(),
        Shape::new(0, 30, 5, 15).unwrap(),
        Shape::new(1, 32, 1, 1).unwrap(),
    ] {
        let mut t = Tables::init(sh, &mut SplitMix64(stream_seed(7, "kd init")));
        let mut wr = SplitMix64(stream_seed(7, "kd windows"));
        kproc::train(&mut t, &kproc::recipe(2, RECIPE.lr), || draw_full(&text, &mut wr), |_| {});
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
    println!("{} of {} shapes equal their pins", got.len(), got.len());
}

/// A run cut into two spans, its state written to bytes and read back between them, equals the run made whole, by
/// the bits of the tables file: the long runs are made in spans under ten minutes each.
#[test]
fn spans_equal_the_whole_run() {
    use holon_reason_train::kproc::{Adam, State};
    let mut r = SplitMix64(stream_seed(7, "text"));
    let text = Text { bytes: (0..65_536).map(|_| 0x20 + r.below(95) as u8).collect(), source: Source::Valid, offset: 0 };
    let sh = Shape::new(0, 6, 5, 5).unwrap();
    let rc = kproc::recipe(9, 1e-2);
    let mut whole = Tables::init(sh, &mut SplitMix64(1100));
    let mut wr = SplitMix64(1101);
    kproc::train(&mut whole, &rc, || draw_full(&text, &mut wr), |_| {});
    let mut t = Tables::init(sh, &mut SplitMix64(1100));
    let mut adam = Adam::new(&t);
    let mut w1 = SplitMix64(1101);
    kproc::train_span(&mut t, &mut adam, &rc, 0, 4, || draw_full(&text, &mut w1), |_| {});
    let b = State { step: 4, rng: w1.0, tables: t, adam }.to_bytes();
    let mut st = State::from_bytes(&b).unwrap();
    let mut w2 = SplitMix64(st.rng);
    kproc::train_span(&mut st.tables, &mut st.adam, &rc, st.step, 9, || draw_full(&text, &mut w2), |_| {});
    assert_eq!(sha256::hex(&st.tables.to_bytes()), sha256::hex(&whole.to_bytes()), "two spans against the whole run");
    println!("two spans with the state between them equal the whole run of 9 steps by bits");
}
