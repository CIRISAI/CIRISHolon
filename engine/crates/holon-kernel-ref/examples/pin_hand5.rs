//! Pin writer for the HAND-5 kernel fragment (`engine/kernel/SPEC_HAND5.md` section 5): writes
//! `engine/kernel/pins_hand5.json` from the bit referee `holon_kernel_ref::hand5`.
//!
//! - `points`: 16,384 points over 4 fields x 3 lam x 3 axes x 3 q (`seed = 0x4835_2027`), each
//!   `[field, lam_idx, axis, q_idx, k0, k1, k2, re, im]`; `k` uniform on `[-pi, pi]^3`.
//! - `special`: the origin `k = (0, 0, 0)` and the signed zeros `k = (-0.0, 0.0, 0.3)` for every field, lam and axis at q = 0.4.
//! - `refuse`: invalid calls, each with return 0 and the running refusal count.
//! - `plants`: 72 points (every field, lam in {0.3, 1.0}, every axis, every q; `seed = 0x4835_2028`), unplanted and
//!   with each plant bit P-W2 (1), P-W3 (2), P-W5 (4), P-W8 (8), with the bit REV (0x10) and with P-W10 (0x20)
//!   (SPEC_HAND5_AMEND1).
//! - `box64`: 64 box rules (`seed = 0x4835_2029`), each `[field, lam_idx, axis, bits, c0, c1, c2, h0, h1, h2, re, im]`.
//!
//! No sum or average of any integrand is taken or printed.

use holon_kernel_ref::hand5::{box64_5, eval5, pol_integrand5, CARRIER_REV, PLANT_PW10, PLANT_PW2, PLANT_PW3, PLANT_PW5, PLANT_PW8};
use std::f64::consts::PI;
use std::fmt::Write as _;

struct G(u64);
impl G {
    fn g(&mut self) -> f64 {
        self.0 = self.0.wrapping_mul(6364136223846793005).wrapping_add(1442695040888963407);
        ((self.0 >> 11) as f64) / (1u64 << 53) as f64
    }
}

const SEED_MAIN: u64 = 0x4835_2027;
const SEED_PLANTS: u64 = 0x4835_2028;
const N_POINTS: usize = 16_384;
const THREADS: usize = 4;
const LAMS: [f64; 3] = [0.0, 0.3, 1.0];
const QS: [f64; 3] = [0.4, 0.05, 0.00625];

fn hx(x: f64) -> String {
    format!("\"0x{:016x}\"", x.to_bits())
}

fn qv(axis: usize, qi: usize) -> [f64; 3] {
    let mut q = [0.0; 3];
    q[axis] = QS[qi];
    q
}

fn par<T: Send, F: Fn(usize) -> T + Sync>(n: usize, f: F) -> Vec<T> {
    let mut out: Vec<Option<T>> = (0..n).map(|_| None).collect();
    let chunk = n.div_ceil(THREADS).max(1);
    std::thread::scope(|s| {
        for (ci, part) in out.chunks_mut(chunk).enumerate() {
            let f = &f;
            s.spawn(move || {
                for (k, slot) in part.iter_mut().enumerate() {
                    *slot = Some(f(ci * chunk + k));
                }
            });
        }
    });
    out.into_iter().map(|x| x.unwrap()).collect()
}

fn row(field: usize, li: usize, axis: usize, qi: usize, k: [f64; 3], r: [f64; 2]) -> String {
    format!("[{field},{li},{axis},{qi},{},{},{},{},{}]", hx(k[0]), hx(k[1]), hx(k[2]), hx(r[0]), hx(r[1]))
}

fn main() {
    let tp = 2.0 * PI;
    let mut g = G(SEED_MAIN);
    let inputs: Vec<(usize, usize, usize, usize, [f64; 3])> = (0..N_POINTS)
        .map(|i| {
            let c = i % 108;
            let (field, li, axis, qi) = (c / 27, (c / 9) % 3, (c / 3) % 3, c % 3);
            let k = [(g.g() - 0.5) * tp, (g.g() - 0.5) * tp, (g.g() - 0.5) * tp];
            (field, li, axis, qi, k)
        })
        .collect();
    let outs: Vec<[f64; 2]> = par(N_POINTS, |i| {
        let (field, li, axis, qi, k) = inputs[i];
        let r = pol_integrand5(field, 0, LAMS[li], qv(axis, qi), k);
        assert!(r[0].is_finite() && r[1].is_finite(), "non-finite output at point {i}");
        r
    });

    let mut special = Vec::new();
    for k in [[0.0, 0.0, 0.0], [-0.0, 0.0, 0.3]] {
        for field in 0..4 {
            for li in 0..3 {
                for axis in 0..3 {
                    let r = pol_integrand5(field, 0, LAMS[li], qv(axis, 0), k);
                    assert!(r[0].is_finite() && r[1].is_finite(), "non-finite special point");
                    special.push(row(field, li, axis, 0, k, r));
                }
            }
        }
    }

    let refuse_cases: Vec<(i32, i32, f64, [f64; 3], [f64; 3])> = vec![
        (-1, 0, 1.0, [0.4, 0.0, 0.0], [0.1, 0.2, 0.3]),
        (4, 0, 1.0, [0.4, 0.0, 0.0], [0.1, 0.2, 0.3]),
        (0, 0x80, 1.0, [0.4, 0.0, 0.0], [0.1, 0.2, 0.3]),
        (0, -1, 1.0, [0.4, 0.0, 0.0], [0.1, 0.2, 0.3]),
        (0, 0, -0.5, [0.4, 0.0, 0.0], [0.1, 0.2, 0.3]),
        (0, 0, 4.5, [0.4, 0.0, 0.0], [0.1, 0.2, 0.3]),
        (0, 0, f64::NAN, [0.4, 0.0, 0.0], [0.1, 0.2, 0.3]),
        (0, 0, 1.0, [16.0, 0.0, 0.0], [0.1, 0.2, 0.3]),
        (0, 0, 1.0, [0.0, -16.0, 0.0], [0.1, 0.2, 0.3]),
        (0, 0, 1.0, [0.0, 0.0, f64::NAN], [0.1, 0.2, 0.3]),
        (0, 0, 1.0, [0.4, 0.0, 0.0], [16.0, 0.2, 0.3]),
        (0, 0, 1.0, [0.4, 0.0, 0.0], [0.1, f64::INFINITY, 0.3]),
        (0, 0, 1.0, [0.4, 0.0, 0.0], [0.1, 0.2, f64::NAN]),
        (0, 0x40, 1.0, [0.4, 0.0, 0.0], [0.1, 0.2, 0.3]),
    ];
    let mut refuse = Vec::new();
    for (n, (field, plants, lam, q, k)) in refuse_cases.into_iter().enumerate() {
        assert!(eval5(field, plants, lam, q, k).is_none(), "expected refusal");
        refuse.push(format!(
            "{{\"a\":[{field},{plants},{},{},{},{},{},{},{}],\"ret\":0,\"refusals\":{}}}",
            hx(lam),
            hx(q[0]),
            hx(q[1]),
            hx(q[2]),
            hx(k[0]),
            hx(k[1]),
            hx(k[2]),
            n + 1
        ));
    }

    let mut gp = G(SEED_PLANTS);
    let mut p_in = Vec::new();
    for field in 0..4 {
        for li in 1..3 {
            for axis in 0..3 {
                for qi in 0..3 {
                    let k = [(gp.g() - 0.5) * tp, (gp.g() - 0.5) * tp, (gp.g() - 0.5) * tp];
                    p_in.push((field, li, axis, qi, k));
                }
            }
        }
    }
    let base: Vec<String> =
        p_in.iter().map(|&(f, li, a, qi, k)| row(f, li, a, qi, k, pol_integrand5(f, 0, LAMS[li], qv(a, qi), k))).collect();
    let mut sections = Vec::new();
    for (name, mask) in [
        ("P-W2", PLANT_PW2),
        ("P-W3", PLANT_PW3),
        ("P-W5", PLANT_PW5),
        ("P-W8", PLANT_PW8),
        ("REV", CARRIER_REV),
        ("P-W10", PLANT_PW10),
    ] {
        let o: Vec<String> = p_in
            .iter()
            .map(|&(f, li, a, qi, k)| {
                let r = pol_integrand5(f, mask, LAMS[li], qv(a, qi), k);
                format!("[{},{}]", hx(r[0]), hx(r[1]))
            })
            .collect();
        sections.push(format!("\"{name}\":{{\"mask\":{mask},\"out\":[{}]}}", o.join(",")));
    }

    let mut gb = G(0x4835_2029);
    let mut boxes = Vec::new();
    for field in 0..4usize {
        for li in 1..3usize {
            for (axis, bits) in [(0usize, 0u32), (1, CARRIER_REV), (2, PLANT_PW8), (0, PLANT_PW10)]
                .iter()
                .copied()
                .chain([(1usize, 0u32), (2, CARRIER_REV), (0, PLANT_PW8), (1, PLANT_PW10)])
            {
                let c = [(gb.g() - 0.5) * tp, (gb.g() - 0.5) * tp, (gb.g() - 0.5) * tp];
                let h = [0.01 + 0.49 * gb.g(), 0.01 + 0.49 * gb.g(), 0.01 + 0.49 * gb.g()];
                let q = qv(axis, 1);
                let r = box64_5(field as i32, bits as i32, LAMS[li], q, c, h).expect("box refused");
                boxes.push(format!(
                    "[{field},{li},{axis},{bits},{},{},{},{},{},{},{},{}]",
                    hx(c[0]),
                    hx(c[1]),
                    hx(c[2]),
                    hx(h[0]),
                    hx(h[1]),
                    hx(h[2]),
                    hx(r[0]),
                    hx(r[1])
                ));
            }
        }
    }

    let mut json = String::with_capacity(4 << 20);
    json.push_str("{\n");
    writeln!(json, "\"seed\":\"0x{SEED_MAIN:08x}\",").unwrap();
    writeln!(json, "\"lams\":[{}],", LAMS.iter().map(|&x| hx(x)).collect::<Vec<_>>().join(",")).unwrap();
    writeln!(json, "\"qs\":[{}],", QS.iter().map(|&x| hx(x)).collect::<Vec<_>>().join(",")).unwrap();
    json.push_str("\"points\":[\n");
    let rows: Vec<String> = (0..N_POINTS)
        .map(|i| {
            let (f, li, a, qi, k) = inputs[i];
            row(f, li, a, qi, k, outs[i])
        })
        .collect();
    json.push_str(&rows.join(",\n"));
    json.push_str("\n],\n\"special\":[\n");
    json.push_str(&special.join(",\n"));
    json.push_str("\n],\n\"refuse\":[\n");
    json.push_str(&refuse.join(",\n"));
    json.push_str("\n],\n\"plants\":{\n\"base\":[\n");
    json.push_str(&base.join(",\n"));
    json.push_str("\n],\n");
    json.push_str(&sections.join(",\n"));
    json.push_str("\n},\n\"box64\":[\n");
    json.push_str(&boxes.join(",\n"));
    json.push_str("\n]\n}\n");
    let out = std::path::Path::new(env!("CARGO_MANIFEST_DIR")).join("../../kernel/pins_hand5.json");
    std::fs::write(&out, &json).unwrap();
    println!(
        "wrote {} ({} bytes, {} points, {} special, {} refuse, {} plant base x 6 bit sets, {} box rules)",
        out.display(),
        json.len(),
        N_POINTS,
        special.len(),
        refuse.len(),
        base.len(),
        boxes.len()
    );
}
