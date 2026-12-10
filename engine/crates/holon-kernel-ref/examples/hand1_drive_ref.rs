//! HAND-1 (stage B) Rust twin of `engine/kernel/hand1_drive.mjs` (`SPEC_HAND1_DRIVE.md` and
//! `SPEC_HAND1_DRIVE_AMEND1.md`).
//!
//! Uses `holon_kernel_ref::hand1::Hand1` (the Rust bit referee) with the exact binding constants,
//! 8 x 8 x 8 top-box partition, LIFO stack order, and ascending index summation `0..511` so that
//! `(re_bits, im_bits, evals, boxes, capped)` match `hand1_drive.mjs` bit for bit for any thread count.
//!
//! Usage:
//!   hand1_drive_ref <list_id> <field> <axis_q> <q> <tol> <plants> <threads> [max_evals] [--cost-only]

use holon_kernel_ref::hand1::Hand1;
use std::sync::atomic::{AtomicBool, AtomicU64, AtomicUsize, Ordering};
use std::time::Instant;

const PI: f64 = std::f64::consts::PI; // 0x400921fb54442d18
const TWO_PI: f64 = 2.0 * PI; // 0x401921fb54442d18
const TWO_PI_3: f64 = (TWO_PI * TWO_PI) * TWO_PI; // 0x406f019b59389d7b
const STEP: f64 = PI / 4.0; // 0x3fe921fb54442d18
const GX: [f64; 4] = [-0.8611363115940526, -0.3399810435848563, 0.3399810435848563, 0.8611363115940526];
const GW: [f64; 4] = [0.3478548451374538, 0.6521451548625461, 0.6521451548625461, 0.3478548451374538];
const N_TOP: usize = 512;
const MAX_DEPTH: u32 = 22;

#[derive(Clone, Copy)]
struct StackEntry {
    c: [f64; 3],
    h: [f64; 3],
    v: [f64; 2],
    d: u32,
}

#[derive(Clone, Copy, Default)]
struct BoxResult {
    idx: usize,
    acc: [f64; 2],
    evals: u64,
    boxes: u64,
    capped: u64,
    hit_cap: bool,
}

fn hex(x: f64) -> String {
    format!("0x{:016x}", x.to_bits())
}

fn parse_f64(s: &str) -> f64 {
    if let Some(h) = s.strip_prefix("0x").or_else(|| s.strip_prefix("0X")) {
        if h.len() == 16 {
            let bits = u64::from_str_radix(h, 16).unwrap_or_else(|e| panic!("invalid hex f64 {s}: {e}"));
            return f64::from_bits(bits);
        }
    }
    let v: f64 = s.parse().unwrap_or_else(|e| panic!("invalid f64 {s}: {e}"));
    assert!(v.is_finite(), "non-finite f64 argument: {s}");
    v
}

fn parse_i32(s: &str, name: &str) -> i32 {
    if let Some(h) = s.strip_prefix("0x").or_else(|| s.strip_prefix("0X")) {
        i32::from_str_radix(h, 16).unwrap_or_else(|e| panic!("invalid hex {name} {s}: {e}"))
    } else {
        s.parse().unwrap_or_else(|e| panic!("invalid integer {name} {s}: {e}"))
    }
}

fn eval_rule(
    referee: &mut Hand1,
    list_id: i32,
    field: i32,
    plants: i32,
    q_vec: [f64; 3],
    c: [f64; 3],
    h: [f64; 3],
) -> [f64; 2] {
    let mut r0 = 0.0f64;
    let mut r1 = 0.0f64;
    for i in 0..4 {
        let gwi = GW[i];
        let k0 = c[0] + h[0] * GX[i];
        for j in 0..4 {
            let gwij = gwi * GW[j];
            let k1 = c[1] + h[1] * GX[j];
            for k in 0..4 {
                let w = (((gwij * GW[k]) * h[0]) * h[1]) * h[2];
                let k2 = c[2] + h[2] * GX[k];
                let rc = referee.eval(list_id, field, plants, q_vec, [k0, k1, k2]);
                if rc != 1 {
                    panic!("Hand1::eval refused (rc={rc}) at k=({k0},{k1},{k2})");
                }
                let v0 = referee.out[0];
                let v1 = referee.out[1];
                if !v0.is_finite() || !v1.is_finite() {
                    panic!("non-finite integrand output ({v0},{v1}) at k=({k0},{k1},{k2})");
                }
                r0 = r0 + w * v0;
                r1 = r1 + w * v1;
            }
        }
    }
    [r0, r1]
}

fn claim_evals(max_evals: u64, eval_counter: &AtomicU64, cap_flag: &AtomicBool, delta: u64) -> bool {
    if max_evals == 0 {
        return true;
    }
    if cap_flag.load(Ordering::Relaxed) {
        return false;
    }
    let prev = eval_counter.fetch_add(delta, Ordering::Relaxed);
    if prev.saturating_add(delta) > max_evals {
        cap_flag.store(true, Ordering::Relaxed);
        return false;
    }
    true
}

fn main() {
    let raw_args: Vec<String> = std::env::args().skip(1).collect();
    let mut cost_only = false;
    let mut pos: Vec<String> = Vec::new();
    for a in &raw_args {
        if a == "--cost-only" {
            cost_only = true;
        } else if a.starts_with("--") {
            eprintln!("unknown option: {a}");
            std::process::exit(2);
        } else {
            pos.push(a.clone());
        }
    }
    if pos.len() < 7 || pos.len() > 8 {
        eprintln!(
            "usage: hand1_drive_ref <list_id> <field> <axis_q> <q> <tol> <plants> <threads> [max_evals] [--cost-only]"
        );
        std::process::exit(2);
    }

    let list_id = parse_i32(&pos[0], "list_id");
    let field = parse_i32(&pos[1], "field");
    let axis_q = parse_i32(&pos[2], "axis_q");
    let q = parse_f64(&pos[3]);
    let tol = parse_f64(&pos[4]);
    let plants = parse_i32(&pos[5], "plants");
    let threads = parse_i32(&pos[6], "threads");
    let max_evals: u64 = if pos.len() == 8 {
        pos[7].replace('_', "").parse().expect("invalid max_evals")
    } else {
        0
    };

    assert!((0..=4).contains(&list_id), "list_id out of range 0..4: {list_id}");
    assert!((0..=3).contains(&field), "field out of range 0..3: {field}");
    assert!((0..=2).contains(&axis_q), "axis_q out of range 0..2: {axis_q}");
    assert!(tol > 0.0, "tol must be > 0: {tol}");
    assert!((plants & !0x0f) == 0, "invalid plant bits: {plants}");
    assert!(threads >= 1, "threads must be >= 1: {threads}");

    let mut q_vec = [0.0f64; 3];
    q_vec[axis_q as usize] = q;
    let box_tol = (tol * TWO_PI_3) / 512.0;

    let next_idx = AtomicUsize::new(0);
    let eval_counter = AtomicU64::new(0);
    let cap_flag = AtomicBool::new(false);

    let t0 = Instant::now();
    let n_workers = (threads as usize).min(N_TOP);
    let all_parts: Vec<BoxResult> = std::thread::scope(|s| {
        let mut handles = Vec::with_capacity(n_workers);
        for _ in 0..n_workers {
            handles.push(s.spawn(|| {
                let mut referee = Hand1::new();
                referee.init();
                let mut stack: Vec<StackEntry> = Vec::with_capacity(256);
                let mut kids: [StackEntry; 8] = [StackEntry {
                    c: [0.0; 3],
                    h: [0.0; 3],
                    v: [0.0; 2],
                    d: 0,
                }; 8];
                let mut results: Vec<BoxResult> = Vec::new();
                loop {
                    if max_evals > 0 && cap_flag.load(Ordering::Relaxed) {
                        break;
                    }
                    let idx = next_idx.fetch_add(1, Ordering::Relaxed);
                    if idx >= N_TOP {
                        break;
                    }
                    let ix = (idx >> 6) as i32;
                    let iy = ((idx >> 3) & 7) as i32;
                    let iz = (idx & 7) as i32;

                    let lo0 = ((ix - 4) as f64) * STEP;
                    let hi0 = ((ix - 3) as f64) * STEP;
                    let lo1 = ((iy - 4) as f64) * STEP;
                    let hi1 = ((iy - 3) as f64) * STEP;
                    let lo2 = ((iz - 4) as f64) * STEP;
                    let hi2 = ((iz - 3) as f64) * STEP;

                    let c0 = [(lo0 + hi0) / 2.0, (lo1 + hi1) / 2.0, (lo2 + hi2) / 2.0];
                    let h0 = [(hi0 - lo0) / 2.0, (hi1 - lo1) / 2.0, (hi2 - lo2) / 2.0];
                    let vol0 = (h0[0] * h0[1]) * h0[2];

                    let mut acc0 = 0.0f64;
                    let mut acc1 = 0.0f64;
                    let mut boxes = 0u64;
                    let mut evals = 0u64;
                    let mut capped = 0u64;
                    let mut hit_cap = false;

                    if !claim_evals(max_evals, &eval_counter, &cap_flag, 64) {
                        hit_cap = true;
                        results.push(BoxResult { idx, acc: [acc0, acc1], evals, boxes, capped, hit_cap });
                        break;
                    }
                    let root_v = eval_rule(&mut referee, list_id, field, plants, q_vec, c0, h0);
                    boxes += 1;
                    evals += 64;

                    stack.clear();
                    stack.push(StackEntry { c: c0, h: h0, v: root_v, d: 3 });

                    while let Some(cur) = stack.pop() {
                        if !claim_evals(max_evals, &eval_counter, &cap_flag, 512) {
                            hit_cap = true;
                            break;
                        }
                        let hc = [cur.h[0] / 2.0, cur.h[1] / 2.0, cur.h[2] / 2.0];
                        let mut sum0 = 0.0f64;
                        let mut sum1 = 0.0f64;
                        let mut kid = 0usize;
                        for sx in [-1.0f64, 1.0] {
                            let cc0 = cur.c[0] + sx * hc[0];
                            for sy in [-1.0f64, 1.0] {
                                let cc1 = cur.c[1] + sy * hc[1];
                                for sz in [-1.0f64, 1.0] {
                                    let cc2 = cur.c[2] + sz * hc[2];
                                    let cc = [cc0, cc1, cc2];
                                    let v = eval_rule(&mut referee, list_id, field, plants, q_vec, cc, hc);
                                    sum0 = sum0 + v[0];
                                    sum1 = sum1 + v[1];
                                    kids[kid] = StackEntry { c: cc, h: hc, v, d: cur.d + 1 };
                                    kid += 1;
                                }
                            }
                        }
                        boxes += 8;
                        evals += 512;

                        let e0 = (sum0 - cur.v[0]).abs();
                        let e1 = (sum1 - cur.v[1]).abs();
                        let err = if e0 >= e1 { e0 } else { e1 };
                        let share = ((cur.h[0] * cur.h[1]) * cur.h[2]) / vol0;
                        let limit = box_tol * share;

                        if (err <= limit && cur.d + 1 >= 3) || cur.d + 1 >= MAX_DEPTH {
                            if err > limit {
                                capped += 1;
                            }
                            acc0 = acc0 + sum0;
                            acc1 = acc1 + sum1;
                        } else {
                            for k in 0..8 {
                                stack.push(kids[k]);
                            }
                        }
                    }

                    results.push(BoxResult { idx, acc: [acc0, acc1], evals, boxes, capped, hit_cap });
                    if hit_cap {
                        break;
                    }
                }
                results
            }));
        }
        let mut flat = Vec::with_capacity(N_TOP);
        for h in handles {
            flat.extend(h.join().expect("worker panicked"));
        }
        flat
    });

    let secs = t0.elapsed().as_secs_f64();
    let hit_cap = cap_flag.load(Ordering::Relaxed) || all_parts.iter().any(|r| r.hit_cap);

    let mut total_evals = 0u64;
    let mut total_boxes = 0u64;
    let mut total_capped = 0u64;

    if hit_cap {
        for r in &all_parts {
            total_evals += r.evals;
            total_boxes += r.boxes;
            total_capped += r.capped;
        }
        println!(
            "CAPPED list={} field={} axis={} q={} tol={} plants={} threads={} evals={} boxes={} capped={} max_evals={} secs={:.3}",
            list_id, field, axis_q, pos[3], pos[4], plants, threads, total_evals, total_boxes, total_capped, max_evals, secs
        );
        return;
    }

    assert_eq!(all_parts.len(), N_TOP, "expected {N_TOP} top boxes, got {}", all_parts.len());
    let mut by_idx: [Option<BoxResult>; N_TOP] = [None; N_TOP];
    for r in all_parts {
        by_idx[r.idx] = Some(r);
    }

    let mut tot0 = 0.0f64;
    let mut tot1 = 0.0f64;
    for idx in 0..N_TOP {
        let r = by_idx[idx].unwrap_or_else(|| panic!("missing top box {idx}"));
        tot0 = tot0 + r.acc[0];
        tot1 = tot1 + r.acc[1];
        total_evals += r.evals;
        total_boxes += r.boxes;
        total_capped += r.capped;
    }

    let re = tot0 / TWO_PI_3;
    let im = tot1 / TWO_PI_3;

    if cost_only {
        println!(
            "OK list={} field={} axis={} q={} tol={} plants={} threads={} re_bits=HIDDEN im_bits=HIDDEN evals={} boxes={} capped={} secs={:.3}",
            list_id, field, axis_q, pos[3], pos[4], plants, threads, total_evals, total_boxes, total_capped, secs
        );
    } else {
        println!(
            "OK list={} field={} axis={} q={} tol={} plants={} threads={} re_bits={} im_bits={} re={:.16e} im={:.16e} evals={} boxes={} capped={} secs={:.3}",
            list_id,
            field,
            axis_q,
            pos[3],
            pos[4],
            plants,
            threads,
            hex(re),
            hex(im),
            re,
            im,
            total_evals,
            total_boxes,
            total_capped,
            secs
        );
    }
}
