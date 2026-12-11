//! Pin writer for HAND-1 stage A2 (`engine/kernel/SPEC_HAND1_READ.md` section 7): writes `engine/kernel/pins_hand1_read.json`
//! from the Rust bit referee `holon_kernel_ref::hand1`.
//!
//! Two kinds of row, every `f64` as 16 hexadecimal digits:
//!   - an `eval` row, a call of `h1_read_eval_args` and what it returns:
//!     `[list_id, field, plants, q0, q1, q2, k0, k1, k2, delta, eps, weight, rplants, rc, re, im]`;
//!   - a `sum` row, a call of `h1_pair_sum`: `[phi1, phi2, eps, zre, zim, weight, rplants, rc, re, im]`.
//! Sets: `points` (65,536), `special`, `refuse`, `gr1` (G-R1's 4,096 points at both weights, and with P-R1), `plants`
//! (240 points unplanted and with each of the 4 bits), `pr2b` (20 points unplanted and planted), `sums` (4,096 at each
//! weight), `sum_refuse`, `gr2` (20 cases at both weights, unplanted and with P-R2), `gr3` (10 cases at each weight),
//! `pr1b` (the stake's point, unplanted and with the hole's turn for both).
//!
//! No sum or average of any integrand is taken or printed.
use holon_kernel_ref::hand1::{self as h1, Hand1};
use holon_unify::lorentz::C;
use std::f64::consts::PI;
use std::fmt::Write as _;

struct Lcg(u64);
impl Lcg {
    fn next(&mut self) -> f64 {
        self.0 = self.0.wrapping_mul(6364136223846793005).wrapping_add(1442695040888963407);
        ((self.0 >> 11) as f64) / ((1u64 << 53) as f64)
    }
    fn k(&mut self) -> [f64; 3] {
        [(2.0 * self.next() - 1.0) * PI, (2.0 * self.next() - 1.0) * PI, (2.0 * self.next() - 1.0) * PI]
    }
}

const THREADS: usize = 4;
const READS_H: [(f64, f64); 5] = [(0.0, 0.0), (0.0, 0.02), (0.0075, 0.005), (0.015, 0.01), (0.03, 0.02)];
const QMAGS: [f64; 3] = [0.4, 0.0125, 7.8125e-5];

fn hx(x: f64) -> String {
    format!("\"0x{:016x}\"", x.to_bits())
}

#[derive(Clone, Copy)]
struct Ev {
    list: i32,
    field: i32,
    plants: i32,
    q: [f64; 3],
    k: [f64; 3],
    delta: f64,
    eps: f64,
    weight: i32,
    rplants: i32,
}

fn ev_row(e: &Ev) -> String {
    let mut h = Hand1::new();
    h.init();
    let rc = h.eval_read(e.list, e.field, e.plants, e.q, e.k, e.delta, e.eps, e.weight, e.rplants);
    format!(
        "[{},{},{},{},{},{},{},{},{},{},{},{},{},{},{},{}]",
        e.list, e.field, e.plants, hx(e.q[0]), hx(e.q[1]), hx(e.q[2]), hx(e.k[0]), hx(e.k[1]), hx(e.k[2]), hx(e.delta), hx(e.eps), e.weight, e.rplants, rc, hx(h.out[0]), hx(h.out[1])
    )
}

#[derive(Clone, Copy)]
struct Sm {
    phi1: f64,
    phi2: f64,
    eps: f64,
    z: [f64; 2],
    weight: i32,
    rplants: i32,
}

fn sm_row(s: &Sm) -> String {
    let mut h = Hand1::new();
    h.init();
    let rc = h.pair_sum(s.phi1, s.phi2, s.eps, s.z[0], s.z[1], s.weight, s.rplants);
    format!("[{},{},{},{},{},{},{},{},{},{}]", hx(s.phi1), hx(s.phi2), hx(s.eps), hx(s.z[0]), hx(s.z[1]), s.weight, s.rplants, rc, hx(h.out[0]), hx(h.out[1]))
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

fn qvec(qc: usize) -> [f64; 3] {
    let mut q = [0.0; 3];
    if qc < 9 {
        q[qc % 3] = QMAGS[qc / 3];
    }
    q
}

fn nodes() -> Vec<[f64; 3]> {
    let mut v = vec![[0.0; 3]];
    for a in 0..3 {
        for m in [1.0, -1.0, 2.0, -2.0] {
            let mut k = [0.0; 3];
            k[a] = m * PI / 3.0;
            v.push(k);
        }
    }
    for m in 1..8 {
        v.push([(m & 1) as f64 * PI, (m >> 1 & 1) as f64 * PI, (m >> 2 & 1) as f64 * PI]);
    }
    let th = ((5.0f64.sqrt() - 1.0) / 2.0).asin();
    for m in 0..8 {
        let e = [if m & 1 == 1 { -1.0 } else { 1.0 }, if m >> 1 & 1 == 1 { -1.0 } else { 1.0 }, if m >> 2 & 1 == 1 { -1.0 } else { 1.0 }];
        v.push([e[0] * PI / 2.0, e[1] * PI / 2.0, e[2] * PI / 2.0]);
        if e[0] * e[1] * e[2] < 0.0 {
            v.push([e[0] * th, e[1] * th, e[2] * th]);
            v.push([e[0] * (PI - th), e[1] * (PI - th), e[2] * (PI - th)]);
        }
    }
    v
}

fn main() {
    assert_eq!(h1::N0.to_bits(), (PI / 3.0).sin().to_bits(), "N0 is not the platform's sin(pi/3)");
    assert_eq!(h1::N2.to_bits(), (PI / 3.0).cos().to_bits(), "N2 is not the platform's cos(pi/3)");
    let reads: Vec<(f64, f64)> = READS_H.iter().map(|&(d, h)| (d, (-h).exp())).collect();
    let mut json = String::with_capacity(24 * 1024 * 1024);
    json.push_str("{\n\"spec\":\"engine/kernel/SPEC_HAND1_READ.md\",\n\"eps\":{");
    for (i, h) in [0.005f64, 0.01, 0.02].iter().enumerate() {
        write!(json, "{}\"{h}\":{}", if i > 0 { "," } else { "" }, hx((-h).exp())).unwrap();
    }
    json.push_str("},\n\"reads\":[");
    for (i, (d, e)) in reads.iter().enumerate() {
        write!(json, "{}[{},{}]", if i > 0 { "," } else { "" }, hx(*d), hx(*e)).unwrap();
    }
    json.push_str("],\n");
    let mut counts = Vec::new();
    let mut put = |json: &mut String, name: &str, rows: Vec<String>, last: bool| {
        counts.push(format!("{name} {}", rows.len()));
        write!(json, "\"{name}\":[\n{}\n]{}\n", rows.join(",\n"), if last { "" } else { "," }).unwrap();
    };

    // points: 65,536 over 5 lists x 4 fields x 2 weights x 5 reads x 10 values of q
    let mut g = Lcg(0x4831_2028);
    let evs: Vec<Ev> = (0..65_536usize)
        .map(|i| {
            let c = i % 2000;
            let (d, e) = reads[(c / 10) % 5];
            Ev { list: (c / 400) as i32, field: ((c / 100) % 4) as i32, plants: 0, q: qvec(c % 10), k: g.k(), delta: d, eps: e, weight: ((c / 50) % 2) as i32, rplants: 0 }
        })
        .collect();
    let rows = par(evs.len(), |i| ev_row(&evs[i]));
    put(&mut json, "points", rows, false);

    // special: the origin with q = 0 on every list, field and weight; the beat's 36 nodes shifted along (0.48, -0.6, 0.64)
    let mut sp = Vec::new();
    for list in 0..5 {
        for field in 0..4 {
            for weight in 0..2 {
                for (d, e) in [reads[0], reads[4]] {
                    sp.push(Ev { list, field, plants: 0, q: [0.0; 3], k: [0.0; 3], delta: d, eps: e, weight, rplants: 0 });
                }
            }
        }
    }
    let dir = [0.48, -0.6, 0.64];
    for (ni, nd) in nodes().iter().enumerate() {
        for (si, r) in [1e-3f64, 1e-6].iter().enumerate() {
            for weight in 0..2 {
                let k = [nd[0] + r * dir[0], nd[1] + r * dir[1], nd[2] + r * dir[2]];
                let (d, e) = reads[4];
                sp.push(Ev { list: 0, field: ((ni + si) % 4) as i32, plants: 0, q: qvec((ni + 3 * si + weight as usize) % 10), k, delta: d, eps: e, weight, rplants: 0 });
            }
        }
    }
    put(&mut json, "special", sp.iter().map(ev_row).collect(), false);

    // refusals, replayed in order after h1_init; the last entry of each row is the count of refusals so far
    let ok = Ev { list: 0, field: 0, plants: 0, q: [0.4, 0.0, 0.0], k: [0.1, 0.2, 0.3], delta: 0.03, eps: reads[4].1, weight: 0, rplants: 0 };
    let bad: Vec<Ev> = vec![
        Ev { list: -1, ..ok },
        Ev { list: 5, ..ok },
        Ev { field: 4, ..ok },
        Ev { plants: 0x10, ..ok },
        Ev { q: [16.0, 0.0, 0.0], ..ok },
        Ev { q: [0.0, 0.0, f64::NAN], ..ok },
        Ev { k: [0.1, -16.0, 0.3], ..ok },
        Ev { k: [0.1, f64::INFINITY, 0.3], ..ok },
        Ev { delta: 2.5, ..ok },
        Ev { delta: f64::NAN, ..ok },
        Ev { eps: 1.5, ..ok },
        Ev { eps: -0.1, ..ok },
        Ev { eps: f64::NAN, ..ok },
        Ev { weight: 2, ..ok },
        Ev { weight: -1, ..ok },
        Ev { rplants: 0x10, ..ok },
    ];
    let mut h = Hand1::new();
    h.init();
    let mut rr = Vec::new();
    for e in &bad {
        let rc = h.eval_read(e.list, e.field, e.plants, e.q, e.k, e.delta, e.eps, e.weight, e.rplants);
        assert_eq!(rc, 0);
        rr.push(format!(
            "[{},{},{},{},{},{},{},{},{},{},{},{},{},{},{}]",
            e.list, e.field, e.plants, hx(e.q[0]), hx(e.q[1]), hx(e.q[2]), hx(e.k[0]), hx(e.k[1]), hx(e.k[2]), hx(e.delta), hx(e.eps), e.weight, e.rplants, rc, h.refusals
        ));
    }
    put(&mut json, "refuse", rr, false);

    // G-R1's 4,096 points on the beat: each at both weights, unplanted and with P-R1
    let mut r = Lcg(1);
    let mut g1 = Vec::new();
    let mut first20 = Vec::new();
    for i in 0..4096usize {
        let k = r.k();
        let j = ((3.0 * r.next()).floor() as usize) % 3;
        let q = 0.001 * 400f64.powf(r.next());
        let mut qv = [0.0; 3];
        qv[j] = q;
        let eps = if i % 2 == 0 { reads[0].1 } else { reads[1].1 };
        if i < 20 {
            first20.push((k, qv, (i % 4) as i32));
        }
        for weight in 0..2 {
            for rplants in [0, h1::RPLANT_R1 as i32] {
                g1.push(Ev { list: 0, field: (i % 4) as i32, plants: 0, q: qv, k, delta: 0.0, eps, weight, rplants });
            }
        }
    }
    let rows = par(g1.len(), |i| ev_row(&g1[i]));
    put(&mut json, "gr1", rows, false);

    // plants: 240 points over every list, field, weight and read setting with delta > 0, q not zero
    let mut gp = Lcg(0x4831_202b);
    let mut pl = Vec::new();
    for c in 0..240usize {
        let (d, e) = reads[2 + (c % 3)];
        let base = Ev { list: ((c / 48) % 5) as i32, field: ((c / 12) % 4) as i32, plants: 0, q: qvec(c % 9), k: gp.k(), delta: d, eps: e, weight: ((c / 6) % 2) as i32, rplants: 0 };
        for rplants in [0, 1, 2, 4, 8] {
            pl.push(Ev { rplants, ..base });
        }
    }
    put(&mut json, "plants", pl.iter().map(ev_row).collect(), false);

    // P-R2b's 20 points: G-R1's first 20 with the read on (h = 0.02, delta = 0.03), at both weights, unplanted and planted
    let mut p2 = Vec::new();
    for (k, qv, field) in &first20 {
        for weight in 0..2 {
            for rplants in [0, h1::RPLANT_R2B as i32] {
                p2.push(Ev { list: 0, field: *field, plants: 0, q: *qv, k: *k, delta: reads[4].0, eps: reads[4].1, weight, rplants });
            }
        }
    }
    put(&mut json, "pr2b", p2.iter().map(ev_row).collect(), false);

    // the sums: 4,096 cases at each weight
    let mut gs = Lcg(0x4831_2029);
    let mut sums = Vec::new();
    for _ in 0..4096 {
        let (p1, p2v, hh, t) = (0.9 * gs.next(), 0.9 * gs.next(), 0.005 + 0.195 * gs.next(), 0.05 + (2.0 * PI - 0.1) * gs.next());
        let z = C::exp_i(t);
        for weight in 0..2 {
            sums.push(Sm { phi1: p1, phi2: p2v, eps: (-hh).exp(), z: [z.re, z.im], weight, rplants: 0 });
        }
    }
    let rows = par(sums.len(), |i| sm_row(&sums[i]));
    put(&mut json, "sums", rows, false);

    let oks = Sm { phi1: 0.3, phi2: 0.2, eps: reads[4].1, z: [0.6, 0.8], weight: 0, rplants: 0 };
    let bads = [
        Sm { phi1: 64.0, ..oks },
        Sm { phi2: f64::NAN, ..oks },
        Sm { eps: 1.0000001, ..oks },
        Sm { eps: -1e-9, ..oks },
        Sm { z: [4.0, 0.0], ..oks },
        Sm { z: [0.0, f64::INFINITY], ..oks },
        Sm { weight: 2, ..oks },
        Sm { rplants: 0x20, ..oks },
    ];
    let mut h = Hand1::new();
    h.init();
    let mut rr = Vec::new();
    for s in &bads {
        let rc = h.pair_sum(s.phi1, s.phi2, s.eps, s.z[0], s.z[1], s.weight, s.rplants);
        assert_eq!(rc, 0);
        rr.push(format!("[{},{},{},{},{},{},{},{},{}]", hx(s.phi1), hx(s.phi2), hx(s.eps), hx(s.z[0]), hx(s.z[1]), s.weight, s.rplants, rc, h.refusals));
    }
    put(&mut json, "sum_refuse", rr, false);

    // G-R2: two unturned things, 20 read strengths, both weights, unplanted and with P-R2
    let mut g2 = Vec::new();
    for i in 0..20 {
        let z = C::exp_i(0.1 + 0.3 * i as f64);
        let eps = (-(0.02 * (1 + i) as f64)).exp();
        for weight in 0..2 {
            for rplants in [0, h1::RPLANT_R2 as i32] {
                g2.push(Sm { phi1: 0.0, phi2: 0.0, eps, z: [z.re, z.im], weight, rplants });
            }
        }
    }
    put(&mut json, "gr2", g2.iter().map(sm_row).collect(), false);

    // G-R3: the 10 cases of hand3_checks.rs (weight 0) and of hand4_line.rs (weight 1); the gate sums the beats itself
    let mut g3 = Vec::new();
    for i in 0..10 {
        let z = C::exp_i(0.7 * i as f64);
        let eps = (-0.05f64).exp();
        g3.push(Sm { phi1: 0.3 + 0.2 * i as f64, phi2: 0.11 * i as f64, eps, z: [z.re, z.im], weight: 0, rplants: 0 });
        g3.push(Sm { phi1: 0.2 + 0.31 * i as f64, phi2: 0.2 + 0.31 * i as f64, eps, z: [z.re, z.im], weight: 1, rplants: 0 });
    }
    put(&mut json, "gr3", g3.iter().map(sm_row).collect(), false);

    // P-R1b at the stake's point: S with the two turns, and with the hole's turn for both
    let (phi0, phiq, z) = h1::pair_args(0, [0.4, 0.0, 0.0], [0.3, -0.7, 1.1], 0.03);
    let mut pb = Vec::new();
    for weight in 0..2 {
        pb.push(Sm { phi1: phi0, phi2: phiq, eps: reads[4].1, z: [z.re, z.im], weight, rplants: 0 });
        pb.push(Sm { phi1: phi0, phi2: phi0, eps: reads[4].1, z: [z.re, z.im], weight, rplants: 0 });
    }
    put(&mut json, "pr1b", pb.iter().map(sm_row).collect(), true);
    json.push_str("}\n");

    let out_path = std::path::Path::new(env!("CARGO_MANIFEST_DIR")).join("../../kernel/pins_hand1_read.json");
    std::fs::write(&out_path, &json).unwrap();
    println!("wrote {} ({} bytes): {}", out_path.display(), json.len(), counts.join(", "));
    // how many rows returned each code (no value is printed)
    let (mut c1, mut c2) = (0usize, 0usize);
    for line in json.lines() {
        if line.starts_with('[') {
            let f: Vec<&str> = line.trim_end_matches(',').trim_end_matches(']').split(',').collect();
            if f.len() == 16 || f.len() == 10 {
                match f[f.len() - 3] {
                    "1" => c1 += 1,
                    "2" => c2 += 1,
                    _ => {}
                }
            }
        }
    }
    println!("rows returning 1: {c1}; rows returning 2 (not finite): {c2}");
}
