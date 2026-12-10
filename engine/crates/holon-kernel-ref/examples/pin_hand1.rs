//! Pin writer for HAND-1 stage A (`engine/kernel/SPEC_HAND1.md` section 6):
//! writes `engine/kernel/pins_hand1.json` from the Rust bit referee `holon_kernel_ref::hand1`.
//!
//! Contents of `pins_hand1.json`:
//!   - `q_vecs`: the 6 external momentum vectors `{0.4, 0.0125} * e_a` (each 3 f64 hex strings)
//!   - `points`: 65,536 fixed points spread evenly over the 5 lists x 4 fields x 6 q_vecs (`seed = 0x4831_2026`),
//!     each entry `[list_id, field, q_idx, k0, k1, k2, re, im]`
//!   - `special`: 40 special points (k = (0,0,0) and k = (-0.0, 0.0, 0.3) across all 5 lists x 4 fields)
//!   - `refuse`: 12 invalid input calls with expected return 0 and refusal count
//!   - `plants`: 120 points (one per `(list_id, field, q_idx)` combination, `seed = 0x4831_2027`) evaluated
//!     unplanted (`base`) and with each of the 4 plant masks P-H2 (1), P-H3 (2), P-H4 (4), P-H8 (8).
//!
//! No sum or average of any integrand is taken or printed.

struct G(u64);
impl G {
    fn new(seed: u64) -> G {
        G(seed)
    }
    fn g(&mut self) -> f64 {
        self.0 = self.0.wrapping_mul(6364136223846793005).wrapping_add(1442695040888963407);
        ((self.0 >> 11) as f64) / (1u64 << 53) as f64
    }
}
use holon_kernel_ref::hand1::{
    pol_integrand, Hand1, PLANT_PH2, PLANT_PH3, PLANT_PH4, PLANT_PH8, Q_VECS,
};
use std::f64::consts::PI;
use std::fmt::Write as _;

const SEED_MAIN: u64 = 0x4831_2026;
const SEED_PLANTS: u64 = 0x4831_2027;
const N_POINTS: usize = 65_536;
const THREADS: usize = 4;

fn hx(x: f64) -> String {
    format!("\"0x{:016x}\"", x.to_bits())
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

fn main() {
    let two_pi = 2.0 * PI;

    // 1. Draw 65,536 fixed points deterministically in order
    let mut g = G::new(SEED_MAIN);
    let mut inputs: Vec<(usize, usize, usize, [f64; 3])> = Vec::with_capacity(N_POINTS);
    for i in 0..N_POINTS {
        let combo = i % 120;
        let list_id = (combo / 24) % 5;
        let field = (combo / 6) % 4;
        let q_idx = combo % 6;
        let k = [
            (g.g() - 0.5) * two_pi,
            (g.g() - 0.5) * two_pi,
            (g.g() - 0.5) * two_pi,
        ];
        inputs.push((list_id, field, q_idx, k));
    }
    let outputs: Vec<[f64; 2]> = par(N_POINTS, |i| {
        let (list_id, field, q_idx, k) = inputs[i];
        let r = pol_integrand(list_id, field, 0, Q_VECS[q_idx], k);
        assert!(r[0].is_finite() && r[1].is_finite(), "non-finite output at point {i}");
        r
    });

    // 2. Special points: k = (0, 0, 0) (vn <= 1e-14) and k = (-0.0, 0.0, 0.3) (signed zeros)
    let mut special_rows = Vec::with_capacity(40);
    for &(q_idx, k) in &[(0usize, [0.0, 0.0, 0.0]), (0usize, [-0.0, 0.0, 0.3])] {
        for list_id in 0..5 {
            for field in 0..4 {
                let r = pol_integrand(list_id, field, 0, Q_VECS[q_idx], k);
                assert!(r[0].is_finite() && r[1].is_finite(), "non-finite special point");
                special_rows.push(format!(
                    "[{list_id},{field},{q_idx},{},{},{},{},{}]",
                    hx(k[0]),
                    hx(k[1]),
                    hx(k[2]),
                    hx(r[0]),
                    hx(r[1])
                ));
            }
        }
    }

    // 3. Refusal cases
    let mut h1 = Hand1::new();
    h1.init();
    let refuse_cases: Vec<(i32, i32, i32, [f64; 3], [f64; 3])> = vec![
        (-1, 0, 0, [0.4, 0.0, 0.0], [0.1, 0.2, 0.3]),
        (5, 0, 0, [0.4, 0.0, 0.0], [0.1, 0.2, 0.3]),
        (0, -1, 0, [0.4, 0.0, 0.0], [0.1, 0.2, 0.3]),
        (0, 4, 0, [0.4, 0.0, 0.0], [0.1, 0.2, 0.3]),
        (0, 0, 0x10, [0.4, 0.0, 0.0], [0.1, 0.2, 0.3]),
        (0, 0, -1, [0.4, 0.0, 0.0], [0.1, 0.2, 0.3]),
        (0, 0, 0, [32.0, 0.0, 0.0], [0.1, 0.2, 0.3]),
        (0, 0, 0, [0.0, -32.0, 0.0], [0.1, 0.2, 0.3]),
        (0, 0, 0, [0.0, 0.0, f64::NAN], [0.1, 0.2, 0.3]),
        (0, 0, 0, [0.4, 0.0, 0.0], [32.0, 0.2, 0.3]),
        (0, 0, 0, [0.4, 0.0, 0.0], [0.1, f64::INFINITY, 0.3]),
        (0, 0, 0, [0.4, 0.0, 0.0], [0.1, 0.2, f64::NAN]),
    ];
    let mut refuse_rows = Vec::with_capacity(refuse_cases.len());
    for (list_id, field, plants, q, k) in refuse_cases {
        let rc = h1.eval(list_id, field, plants, q, k);
        assert_eq!(rc, 0, "expected refusal");
        assert_eq!(h1.out[0].to_bits(), 0);
        assert_eq!(h1.out[1].to_bits(), 0);
        refuse_rows.push(format!(
            "{{\"a\":[{list_id},{field},{plants},{},{},{},{},{},{}],\"ret\":{rc},\"refusals\":{}}}",
            hx(q[0]),
            hx(q[1]),
            hx(q[2]),
            hx(k[0]),
            hx(k[1]),
            hx(k[2]),
            h1.refusals
        ));
    }

    // 4. Plant test set: 120 points covering all 5 lists x 4 fields x 6 q_vecs
    let mut gp = G::new(SEED_PLANTS);
    let mut p_inputs: Vec<(usize, usize, usize, [f64; 3])> = Vec::with_capacity(120);
    for combo in 0..120 {
        let list_id = (combo / 24) % 5;
        let field = (combo / 6) % 4;
        let q_idx = combo % 6;
        let k = [
            (gp.g() - 0.5) * two_pi,
            (gp.g() - 0.5) * two_pi,
            (gp.g() - 0.5) * two_pi,
        ];
        p_inputs.push((list_id, field, q_idx, k));
    }
    let mut p_base_rows = Vec::with_capacity(120);
    for &(list_id, field, q_idx, k) in &p_inputs {
        let r = pol_integrand(list_id, field, 0, Q_VECS[q_idx], k);
        p_base_rows.push(format!(
            "[{list_id},{field},{q_idx},{},{},{},{},{}]",
            hx(k[0]),
            hx(k[1]),
            hx(k[2]),
            hx(r[0]),
            hx(r[1])
        ));
    }
    let plant_defs = [
        ("P-H2", PLANT_PH2),
        ("P-H3", PLANT_PH3),
        ("P-H4", PLANT_PH4),
        ("P-H8", PLANT_PH8),
    ];
    let mut plant_sections = Vec::with_capacity(plant_defs.len());
    for &(name, mask) in &plant_defs {
        let mut outs = Vec::with_capacity(120);
        for &(list_id, field, q_idx, k) in &p_inputs {
            let r = pol_integrand(list_id, field, mask, Q_VECS[q_idx], k);
            outs.push(format!("[{},{}]", hx(r[0]), hx(r[1])));
        }
        plant_sections.push(format!(
            "\"{name}\":{{\"mask\":{mask},\"out\":[{}]}}",
            outs.join(",")
        ));
    }

    // Serialize JSON
    let mut json = String::with_capacity(8 * 1024 * 1024);
    json.push_str("{\n");
    writeln!(json, "\"seed\":\"0x{SEED_MAIN:08x}\",").unwrap();
    json.push_str("\"q_vecs\":[");
    for (qi, q) in Q_VECS.iter().enumerate() {
        if qi > 0 {
            json.push(',');
        }
        write!(json, "[{},{},{}]", hx(q[0]), hx(q[1]), hx(q[2])).unwrap();
    }
    json.push_str("],\n\"points\":[\n");
    for i in 0..N_POINTS {
        let (list_id, field, q_idx, k) = inputs[i];
        let r = outputs[i];
        if i > 0 {
            json.push_str(",\n");
        }
        write!(
            json,
            "[{list_id},{field},{q_idx},{},{},{},{},{}]",
            hx(k[0]),
            hx(k[1]),
            hx(k[2]),
            hx(r[0]),
            hx(r[1])
        )
        .unwrap();
    }
    json.push_str("\n],\n\"special\":[\n");
    json.push_str(&special_rows.join(",\n"));
    json.push_str("\n],\n\"refuse\":[\n");
    json.push_str(&refuse_rows.join(",\n"));
    json.push_str("\n],\n\"plants\":{\n\"base\":[\n");
    json.push_str(&p_base_rows.join(",\n"));
    json.push_str("\n],\n");
    json.push_str(&plant_sections.join(",\n"));
    json.push_str("\n}\n}\n");

    let out_path = std::path::Path::new(env!("CARGO_MANIFEST_DIR")).join("../../kernel/pins_hand1.json");
    std::fs::write(&out_path, &json).unwrap();
    println!(
        "wrote {} ({} bytes, {} points, {} special, {} refuse, {} plant base x 4 plants)",
        out_path.display(),
        json.len(),
        N_POINTS,
        special_rows.len(),
        refuse_rows.len(),
        p_base_rows.len()
    );
}
