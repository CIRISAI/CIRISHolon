//! NODES45's routines for SPEC_WC amendment 1 (section 2): `nodes()`, `slowest_rate` with its double-double helpers, and
//! `walk_delta`, copied from ONE-READ-1's referee `engine/crates/holon-closure/examples/one_read1.rs` at `f5b14484`
//! (blob `f4c686fcafed1fe13ac4c71fc6e00ed2a9083bf5`, committed beside the referee as `src/words_nodes.src.rs`) and pinned
//! by text identity ([`text_pins`]), as ONE-READ-1's G9 pins `gamma()`. `pinwc.rs` and `gatewca_ref.rs` include this file
//! as a module; run alone it prints the pins, the source's git blob id and the two `k` digests.
#![allow(dead_code)]

use holon_closure::held_reads::*;
use holon_closure::one_read;
use std::f64::consts::PI;

/// The functions pinned, by their first line.
pub const PINNED: [&str; 8] = [
    "fn dd_two_sum(a: f64, b: f64) -> Dd {",
    "fn dd_add(a: Dd, b: Dd) -> Dd {",
    "fn dd_neg(a: Dd) -> Dd {",
    "fn dd_mul(a: Dd, b: Dd) -> Dd {",
    "fn dd_sqrt(a: Dd) -> Dd {",
    "fn walk_delta(k: [f64; 3], n: [f64; 3], delta: f64, h: f64) -> M3 {",
    "fn slowest_rate(d: &M3) -> f64 {",
    "fn nodes() -> Vec<[f64; 3]> {",
];
pub const SOURCE: &str = include_str!("../src/words_nodes.src.rs");
pub const SOURCE_BLOB: &str = "f4c686fcafed1fe13ac4c71fc6e00ed2a9083bf5";
const HERE: &str = include_str!("words_nodes.rs");

/// Each pinned function's text, from its first line to the closing `\n}\n`, in this file and in the source: equal or not.
pub fn text_pins() -> Vec<(&'static str, bool)> {
    let body = |s: &str, head: &str| -> Option<String> {
        let a = s.find(&format!("\n{}", head))?;
        let b = a + s[a..].find("\n}\n")?;
        Some(s[a..b].to_string())
    };
    PINNED.iter().map(|h| (*h, body(SOURCE, h).is_some() && body(SOURCE, h) == body(HERE, h))).collect()
}

/// git's blob id of a text: SHA-1 over `"blob <len>\0"` and the bytes (std only).
pub fn git_blob_id(text: &str) -> String {
    let mut msg = format!("blob {}\0", text.len()).into_bytes();
    msg.extend_from_slice(text.as_bytes());
    let ml = (msg.len() as u64) * 8;
    msg.push(0x80);
    while msg.len() % 64 != 56 {
        msg.push(0);
    }
    msg.extend_from_slice(&ml.to_be_bytes());
    let mut h: [u32; 5] = [0x67452301, 0xEFCDAB89, 0x98BADCFE, 0x10325476, 0xC3D2E1F0];
    for chunk in msg.chunks(64) {
        let mut w = [0u32; 80];
        for i in 0..16 {
            w[i] = u32::from_be_bytes([chunk[4 * i], chunk[4 * i + 1], chunk[4 * i + 2], chunk[4 * i + 3]]);
        }
        for i in 16..80 {
            w[i] = (w[i - 3] ^ w[i - 8] ^ w[i - 14] ^ w[i - 16]).rotate_left(1);
        }
        let (mut a, mut b, mut c, mut d, mut e) = (h[0], h[1], h[2], h[3], h[4]);
        for (i, wi) in w.iter().enumerate() {
            let (f, k) = match i {
                0..=19 => ((b & c) | (!b & d), 0x5A827999),
                20..=39 => (b ^ c ^ d, 0x6ED9EBA1),
                40..=59 => ((b & c) | (b & d) | (c & d), 0x8F1BBCDC),
                _ => (b ^ c ^ d, 0xCA62C1D6),
            };
            let t = a.rotate_left(5).wrapping_add(f).wrapping_add(e).wrapping_add(k).wrapping_add(*wi);
            e = d;
            d = c;
            c = b.rotate_left(30);
            b = a;
            a = t;
        }
        h[0] = h[0].wrapping_add(a);
        h[1] = h[1].wrapping_add(b);
        h[2] = h[2].wrapping_add(c);
        h[3] = h[3].wrapping_add(d);
        h[4] = h[4].wrapping_add(e);
    }
    h.iter().map(|x| format!("{:08x}", x)).collect()
}

/// NODES45's 45 momenta (section 2): beat P's 36 nodes, then the approach `k = q e`, state `36 + 3 dir + qi`. `plant_q01`:
/// WA-P9, the `q = 0.1` slot built at `0.12`.
pub fn nodes45(plant_q01: bool) -> Vec<[f64; 3]> {
    let mut ks = nodes();
    let dirs = [[1.0, 0.0, 0.0], [1.0 / 2f64.sqrt(), 1.0 / 2f64.sqrt(), 0.0], [1.0 / 3f64.sqrt(); 3]];
    let qs = [0.05, if plant_q01 { 0.12 } else { 0.1 }, 0.2];
    for e in dirs {
        for q in qs {
            ks.push(e.map(|x: f64| x * q));
        }
    }
    ks
}

/// The pinned `slowest_rate`, reachable from the including example (the copy keeps its text, so it stays private).
pub fn rate(d: &M3) -> f64 {
    slowest_rate(d)
}
/// The pinned `walk_delta`.
pub fn walk(k: [f64; 3], n: [f64; 3], delta: f64, h: f64) -> M3 {
    walk_delta(k, n, delta, h)
}
/// SPEC_WC amendment 2, section 4 (B1): `K = 2 |n^T D n| / (n . n)` from `D`'s and `n`'s bits, beside the pinned `slowest_rate`:
/// `sum_i sum_j n_i n_j D_ij` in double-double, `i` then `j` rising, each product by TwoProduct (`dd_mul`'s fused multiply-add),
/// `n . n` the same way, the quotient of the two leading parts rounded once, doubled, in magnitude.
pub fn kept_k(d: &M3, n: [f64; 3]) -> f64 {
    let mut acc: Dd = (0.0, 0.0);
    let mut nn: Dd = (0.0, 0.0);
    for i in 0..3 {
        for j in 0..3 {
            acc = dd_add(acc, dd_mul(dd_mul((n[i], 0.0), (n[j], 0.0)), (d[i][j], 0.0)));
        }
        nn = dd_add(nn, dd_mul((n[i], 0.0), (n[i], 0.0)));
    }
    2.0 * (acc.0 / nn.0).abs()
}

// ---- copied from one_read1.rs at f5b14484, text identical (text_pins) ----

type Dd = (f64, f64);
fn dd_two_sum(a: f64, b: f64) -> Dd {
    let s = a + b;
    let bb = s - a;
    (s, (a - (s - bb)) + (b - bb))
}
fn dd_add(a: Dd, b: Dd) -> Dd {
    let (s, e) = dd_two_sum(a.0, b.0);
    let e = e + a.1 + b.1;
    let hi = s + e;
    (hi, e - (hi - s))
}
fn dd_neg(a: Dd) -> Dd {
    (-a.0, -a.1)
}
fn dd_mul(a: Dd, b: Dd) -> Dd {
    let p = a.0 * b.0;
    let e = a.0.mul_add(b.0, -p) + a.0 * b.1 + a.1 * b.0;
    let hi = p + e;
    (hi, e - (hi - p))
}
fn dd_sqrt(a: Dd) -> Dd {
    if a.0 <= 0.0 {
        return (0.0, 0.0);
    }
    let x = a.0.sqrt();
    let r = dd_add(a, dd_neg(dd_mul((x, 0.0), (x, 0.0))));
    dd_add((x, 0.0), (r.0 / (2.0 * x), 0.0))
}

/// The walk's beat at a node, written as `M = I + D` with `D` carried directly (cancellation-free): the read at place 0 through the
/// shared path (`D_R = bloch_minus_identity(n, 1 - e)`), then the fifteen flavour turns about z by `delta g_s(k)`, each `I + D_s` with
/// `D_s = [[-2 sin^2(t/2), -sin t, 0], [sin t, -2 sin^2(t/2), 0], [0, 0, 0]]`; `(I + A)(I + B) = I + (A + B + A B)`.
fn walk_delta(k: [f64; 3], n: [f64; 3], delta: f64, h: f64) -> M3 {
    // the read's D through the shared path's cancellation-free form (first run used bloch(n, e) - I and lost digits near the
    // origin: g9_first_harness_fault.txt)
    // beta = 1.0 - e, e the exponential the instruments form (ONE-READ-1 amendment 1; the first runs used -expm1(-h))
    let mut d = one_read::bloch_minus_identity(n, 1.0 - (-h).exp());
    let g = gvec(k);
    for s in 0..15 {
        let t = delta * g[s];
        let (c1, sn) = (-2.0 * (t / 2.0).sin().powi(2), t.sin());
        let ds = [[c1, -sn, 0.0], [sn, c1, 0.0], [0.0, 0.0, 0.0]];
        let prod = mm(&ds, &d);
        for i in 0..3 {
            for j in 0..3 {
                d[i][j] = ds[i][j] + d[i][j] + prod[i][j];
            }
        }
    }
    d
}

/// The slowest `|f|^2` rate per beat of `I + D`, from the eigenvalues `mu` of `D` (characteristic polynomial and roots in double-double):
/// a real `mu` decays `|f|^2` at `-2 ln(1 + mu)`; a pair at `-ln((1 + re)^2 + im^2) = -ln(1 + s + pr)` with `s = mu + mu*`, `pr = |mu|^2`.
fn slowest_rate(d: &M3) -> f64 {
    let e = |i: usize, j: usize| -> Dd { (d[i][j], 0.0) };
    let minor = |a: Dd, dd: Dd, b: Dd, c: Dd| dd_add(dd_mul(a, dd), dd_neg(dd_mul(b, c)));
    let c2 = dd_add(dd_add(e(0, 0), e(1, 1)), e(2, 2));
    let c1 = dd_add(dd_add(minor(e(0, 0), e(1, 1), e(0, 1), e(1, 0)), minor(e(0, 0), e(2, 2), e(0, 2), e(2, 0))), minor(e(1, 1), e(2, 2), e(1, 2), e(2, 1)));
    let c0 = dd_add(
        dd_add(dd_mul(e(0, 0), minor(e(1, 1), e(2, 2), e(1, 2), e(2, 1))), dd_neg(dd_mul(e(0, 1), minor(e(1, 0), e(2, 2), e(1, 2), e(2, 0))))),
        dd_mul(e(0, 2), minor(e(1, 0), e(2, 1), e(1, 1), e(2, 0))),
    );
    let p = |x: Dd| dd_add(dd_mul(dd_add(dd_mul(dd_add(x, dd_neg(c2)), x), c1), x), dd_neg(c0));
    // the real root nearest 0 from below: every eigenvalue of D has real part in [-2, 0]; p(0) = -c0 >= 0 side is checked by sign
    let (mut lo, mut hi): (Dd, Dd) = ((-2.5, 0.0), (1e-300, 0.0));
    let plo = p(lo);
    let sgn = |v: Dd| v.0 > 0.0 || (v.0 == 0.0 && v.1 > 0.0);
    let slo = sgn(plo);
    for _ in 0..200 {
        let s = dd_add(lo, hi);
        let mid = (0.5 * s.0, 0.5 * s.1);
        if sgn(p(mid)) == slo { lo = mid } else { hi = mid }
    }
    let s2 = dd_add(lo, hi);
    let r: Dd = (0.5 * s2.0, 0.5 * s2.1);
    let ssum = dd_add(c2, dd_neg(r));
    let pr = dd_add(c1, dd_neg(dd_mul(r, ssum)));
    let disc = dd_add(dd_mul(ssum, ssum), dd_neg(dd_mul((4.0, 0.0), pr)));
    let rate_real = |mu: Dd| -2.0 * (mu.0 + mu.1).ln_1p();
    let mut rates = vec![rate_real(r)];
    if disc.0 < 0.0 {
        let x = dd_add(ssum, pr);
        rates.push(-(x.0 + x.1).ln_1p());
    } else {
        let sq = dd_sqrt(disc);
        let (a, b) = (dd_add(ssum, sq), dd_add(ssum, dd_neg(sq)));
        rates.push(rate_real((0.5 * a.0, 0.5 * a.1)));
        rates.push(rate_real((0.5 * b.0, 0.5 * b.1)));
    }
    rates.into_iter().fold(f64::INFINITY, f64::min)
}

/// Beat P's nodes, refined by Newton from NODES-READ-1's printed `k/pi` (`NODES_READ1_RUN.txt`), on `beat(true, k)`'s vector part.
fn nodes() -> Vec<[f64; 3]> {
    let printed: [[f64; 3]; 36] = [
        [0.0, 0.0, 0.0], [0.0, 0.0, 1.666667], [0.0, 1.666667, 0.0], [1.666667, 0.0, 0.0], [0.333333, 0.0, 0.0], [0.0, 0.0, 0.333333],
        [0.0, 0.333333, 0.0], [0.212071, 1.787929, 0.212071], [0.212071, 0.212071, 1.787929], [1.787929, 0.212071, 0.212071],
        [1.787929, 1.787929, 1.787929], [0.0, 1.333333, 0.0], [0.0, 0.0, 1.333333], [0.0, 0.666667, 0.0], [0.0, 0.0, 0.666667],
        [0.666667, 0.0, 0.0], [1.333333, 0.0, 0.0], [0.0, 0.0, 1.0], [0.0, 1.0, 0.0], [1.0, 0.0, 0.0], [0.0, 1.0, 1.0], [1.0, 0.0, 1.0],
        [1.0, 1.0, 0.0], [1.5, 0.5, 1.5], [0.5, 0.5, 0.5], [0.5, 1.5, 0.5], [0.5, 1.5, 1.5], [0.5, 0.5, 1.5], [1.5, 0.5, 0.5],
        [1.5, 1.5, 0.5], [1.5, 1.5, 1.5], [0.787929, 1.212071, 0.787929], [0.787929, 0.787929, 1.212071], [1.212071, 0.787929, 0.787929],
        [1.212071, 1.212071, 1.212071], [1.0, 1.0, 1.0],
    ];
    let v_of = |k: [f64; 3]| { let u = beat(true, k); [u[1], u[2], u[3]] };
    printed
        .iter()
        .map(|p| {
            let mut k = p.map(|x| x * PI);
            for _ in 0..60 {
                let v = v_of(k);
                if dot3(v, v).sqrt() < 1e-15 {
                    break;
                }
                let hh = 1e-7;
                let mut j = [[0.0; 3]; 3];
                for a in 0..3 {
                    let (mut kp, mut km) = (k, k);
                    kp[a] += hh;
                    km[a] -= hh;
                    let (vp, vm) = (v_of(kp), v_of(km));
                    for i in 0..3 {
                        j[i][a] = (vp[i] - vm[i]) / (2.0 * hh);
                    }
                }
                if det3(&j).abs() < 1e-14 {
                    break;
                }
                let dk = mv(&inv3(&j), v);
                for a in 0..3 {
                    k[a] -= dk[a];
                }
            }
            k
        })
        .collect()
}

fn main() {
    let mut ok = true;
    for (h, same) in text_pins() {
        println!("text pin {}: {}", h, if same { "identical" } else { "DIFFERS" });
        ok &= same;
    }
    let blob = git_blob_id(SOURCE);
    println!("source blob {} (bound {}): {}", blob, SOURCE_BLOB, if blob == SOURCE_BLOB { "equal" } else { "DIFFERS" });
    ok &= blob == SOURCE_BLOB;
    let ks = nodes45(false);
    let mut b = Vec::new();
    for k in &ks {
        for x in k {
            b.extend_from_slice(&x.to_le_bytes());
        }
    }
    let mut hsh: u64 = 0xcbf2_9ce4_8422_2325;
    for &x in &b {
        hsh = (hsh ^ x as u64).wrapping_mul(0x0000_0100_0000_01b3);
    }
    println!("NODES45 k digest {:016x} ({} states; bound 6d54cf5fa07b8840)", hsh, ks.len());
    let _ = PI;
    std::process::exit(if ok { 0 } else { 1 });
}
