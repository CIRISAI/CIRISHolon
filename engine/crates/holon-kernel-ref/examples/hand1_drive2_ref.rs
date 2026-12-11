//! HAND-1 (stage B) Rust twin of `engine/kernel/hand1_drive2.mjs`: the zone added up as an exterior and one cube
//! for each singular centre (`SPEC_HAND1_DRIVE_AMEND2.md` as amended by `SPEC_HAND1_DRIVE_AMEND3.md`).
//!
//! The integrand is `holon_kernel_ref::hand1::Hand1` (the bit referee). Every constant, order and sum follows
//! amendment 3, so `(re_bits, im_bits)` and the six counts equal the driver's bit for bit on any thread count.
//!
//! Usage:
//!   hand1_drive2_ref <list_id> <field> <axis_q> <q> <tol> <plants> <threads> [max_evals]
//!       [--cost-only] [--amax <f64>] [--drop-cube <p>] [--centres] [--check-nodes] [--plant-nodes0]

use holon_kernel_ref::hand1::{walk_vn, Hand1};
use std::sync::atomic::{AtomicBool, AtomicU64, AtomicUsize, Ordering};
use std::time::Instant;

const PI: f64 = std::f64::consts::PI; // 0x400921fb54442d18
const TWO_PI: f64 = 2.0 * PI; // 0x401921fb54442d18
const TWO_PI_3: f64 = (TWO_PI * TWO_PI) * TWO_PI; // 0x406f019b59389d7b
const STEP: f64 = PI / 4.0; // 0x3fe921fb54442d18
const GX: [f64; 4] = [-0.8611363115940526, -0.3399810435848563, 0.3399810435848563, 0.8611363115940526];
const GW: [f64; 4] = [0.3478548451374538, 0.6521451548625461, 0.6521451548625461, 0.3478548451374538];
const T3: f64 = PI / 3.0; // 0x3ff0c152382d7365
const HP: f64 = PI / 2.0; // 0x3ff921fb54442d18
const THETA: f64 = 0.6662394324925153; // 0x3fe551d55bbb8ced
const PMT: f64 = PI - THETA; // 0x4003cd85fd5549dd
const A_FRAC: f64 = 0.49;
const N_TOP: usize = 512;
const N_CTOP: usize = 24;
const EXT_MAX_DEPTH: u32 = 22;
const CUBE_MAX_DEPTH: u32 = 16;
const CULL_MARGIN: f64 = 1e-9;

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

/// Amendment 3 section 2: the nodes of `list_id`, in the binding order.
fn nodes(list_id: i32) -> Vec<[f64; 3]> {
    let corner = |m: usize| -> [f64; 3] {
        [if m & 4 != 0 { PI } else { 0.0 }, if m & 2 != 0 { PI } else { 0.0 }, if m & 1 != 0 { PI } else { 0.0 }]
    };
    let mut v: Vec<[f64; 3]> = Vec::new();
    match list_id {
        0 | 1 => {
            v.push([0.0, 0.0, 0.0]);
            for a in 0..3 {
                for n in [1.0f64, -1.0, 2.0, -2.0] {
                    let mut k = [0.0f64; 3];
                    k[a] = n * T3;
                    v.push(k);
                }
            }
            for m in 1..8 {
                v.push(corner(m));
            }
            for m in 0..8usize {
                v.push([
                    if m & 4 != 0 { HP } else { -HP },
                    if m & 2 != 0 { HP } else { -HP },
                    if m & 1 != 0 { HP } else { -HP },
                ]);
            }
            for m in [0usize, 3, 5, 6] {
                let e = [
                    if m & 4 != 0 { 1.0f64 } else { -1.0 },
                    if m & 2 != 0 { 1.0f64 } else { -1.0 },
                    if m & 1 != 0 { 1.0f64 } else { -1.0 },
                ];
                v.push([e[0] * THETA, e[1] * THETA, e[2] * THETA]);
                v.push([e[0] * PMT, e[1] * PMT, e[2] * PMT]);
            }
            if list_id == 1 {
                for k in v.iter_mut() {
                    *k = [0.0 - k[0], 0.0 - k[1], 0.0 - k[2]];
                }
            }
        }
        4 => {
            for m in 0..8 {
                v.push(corner(m));
            }
        }
        _ => panic!("list_id {list_id} has no discrete node set (SPEC_HAND1_DRIVE_AMEND3.md section 2)"),
    }
    v
}

#[inline]
fn pd(x: f64, y: f64) -> f64 {
    let d = x - y;
    if d > PI {
        d - TWO_PI
    } else if d < -PI {
        d + TWO_PI
    } else {
        d
    }
}

#[inline]
fn psi(u: f64) -> f64 {
    if u >= 1.0 {
        return 0.0;
    }
    let u2 = u * u;
    let u3 = u2 * u;
    let u4 = u2 * u2;
    let s = ((35.0 - (84.0 * u)) + (70.0 * u2)) - (20.0 * u3);
    1.0 - (u4 * s)
}

struct Geo {
    c: Vec<[f64; 3]>,
    a: Vec<f64>,
}

/// Amendment 3 section 2: centres and half-widths.
fn geometry(node_list: &[[f64; 3]], q_vec: [f64; 3], amax: f64) -> Geo {
    let mut c: Vec<[f64; 3]> = Vec::with_capacity(3 * node_list.len());
    for nd in node_list {
        for s in [0.0f64, 1.0, -1.0] {
            let mut x = [0.0f64; 3];
            for ax in 0..3 {
                let mut xa = nd[ax] + (s * q_vec[ax]);
                if xa >= PI {
                    xa = xa - TWO_PI;
                } else if xa < -PI {
                    xa = xa + TWO_PI;
                }
                x[ax] = xa;
            }
            c.push(x);
        }
    }
    let n = c.len();
    let mut a = vec![0.0f64; n];
    for p in 0..n {
        let mut dmin = f64::INFINITY;
        for pp in 0..n {
            if pp == p {
                continue;
            }
            let mut dist = 0.0f64;
            for ax in 0..3 {
                let d = pd(c[p][ax], c[pp][ax]).abs();
                if d > dist {
                    dist = d;
                }
            }
            if dist < dmin {
                dmin = dist;
            }
        }
        assert!(dmin >= 1e-6, "centres {p} coincide with another (dmin = {dmin}): refused");
        let mut ap = A_FRAC * dmin;
        if ap > amax {
            ap = amax;
        }
        a[p] = ap;
    }
    Geo { c, a }
}

#[derive(Clone, Copy)]
struct StackEntry {
    c: [f64; 3],
    h: [f64; 3],
    v: [f64; 2],
    d: u32,
}

#[derive(Clone, Copy, Default)]
struct TaskResult {
    task: usize,
    acc: [f64; 2],
    evals: u64,
    boxes: u64,
    capped: u64,
    hit_cap: bool,
}

struct Ctx<'a> {
    referee: Hand1,
    list_id: i32,
    field: i32,
    plants: i32,
    q_vec: [f64; 3],
    geo: &'a Geo,
    cand: Vec<usize>,
}

impl<'a> Ctx<'a> {
    #[inline]
    fn f(&mut self, k: [f64; 3]) -> [f64; 2] {
        let rc = self.referee.eval(self.list_id, self.field, self.plants, self.q_vec, k);
        if rc != 1 {
            panic!("Hand1::eval refused (rc={rc}) at k=({},{},{})", k[0], k[1], k[2]);
        }
        let v = self.referee.out;
        if !v[0].is_finite() || !v[1].is_finite() {
            panic!("non-finite integrand output ({},{}) at k=({},{},{})", v[0], v[1], k[0], k[1], k[2]);
        }
        v
    }

    /// Amendment 3 section 3: `g(k) = 1 - W_p(k)` for the one cube that holds `k`, among the box's candidates.
    #[inline]
    fn g(&self, k: [f64; 3]) -> f64 {
        for &p in &self.cand {
            let ap = self.geo.a[p];
            let d0 = pd(k[0], self.geo.c[p][0]).abs();
            if !(d0 < ap) {
                continue;
            }
            let d1 = pd(k[1], self.geo.c[p][1]).abs();
            if !(d1 < ap) {
                continue;
            }
            let d2 = pd(k[2], self.geo.c[p][2]).abs();
            if !(d2 < ap) {
                continue;
            }
            let w = (psi(d0 / ap) * psi(d1 / ap)) * psi(d2 / ap);
            return 1.0 - w;
        }
        1.0
    }

    /// The exterior's rule (amendment 3 section 4).
    fn rule_ext(&mut self, c: [f64; 3], h: [f64; 3]) -> [f64; 2] {
        self.cand.clear();
        for p in 0..self.geo.c.len() {
            let ap = self.geo.a[p];
            if pd(c[0], self.geo.c[p][0]).abs() <= h[0] + ap + CULL_MARGIN
                && pd(c[1], self.geo.c[p][1]).abs() <= h[1] + ap + CULL_MARGIN
                && pd(c[2], self.geo.c[p][2]).abs() <= h[2] + ap + CULL_MARGIN
            {
                self.cand.push(p);
            }
        }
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
                    let v = self.f([k0, k1, k2]);
                    let g = self.g([k0, k1, k2]);
                    r0 = r0 + (w * (g * v[0]));
                    r1 = r1 + (w * (g * v[1]));
                }
            }
        }
        [r0, r1]
    }

    /// One cube's rule in the pyramid coordinates `(t, al, be)` (amendment 3 section 5).
    fn rule_cube(&mut self, p: usize, m: usize, sg: f64, c: [f64; 3], h: [f64; 3]) -> [f64; 2] {
        let ap = self.geo.a[p];
        let cp = self.geo.c[p];
        let m1 = (m + 1) % 3;
        let m2 = (m + 2) % 3;
        let a3 = (ap * ap) * ap;
        let mut r0 = 0.0f64;
        let mut r1 = 0.0f64;
        for i in 0..4 {
            let gwi = GW[i];
            let t = c[0] + h[0] * GX[i];
            let at = ap * t;
            let pt = psi(t);
            let jac = a3 * (t * t);
            for j in 0..4 {
                let gwij = gwi * GW[j];
                let al = c[1] + h[1] * GX[j];
                let pa = psi(t * al.abs());
                for k in 0..4 {
                    let w = (((gwij * GW[k]) * h[0]) * h[1]) * h[2];
                    let be = c[2] + h[2] * GX[k];
                    let mut kk = [0.0f64; 3];
                    kk[m] = cp[m] + (at * sg);
                    kk[m1] = cp[m1] + (at * al);
                    kk[m2] = cp[m2] + (at * be);
                    let ww = (pt * pa) * psi(t * be.abs());
                    let jw = jac * ww;
                    let v = self.f(kk);
                    r0 = r0 + (w * (jw * v[0]));
                    r1 = r1 + (w * (jw * v[1]));
                }
            }
        }
        [r0, r1]
    }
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

/// The adaptive stack of `SPEC_HAND1_DRIVE.md` section 4.2 over one top box, with a caller's rule.
#[allow(clippy::too_many_arguments)]
fn adapt(
    task: usize,
    rule: &mut dyn FnMut([f64; 3], [f64; 3]) -> [f64; 2],
    c0: [f64; 3],
    h0: [f64; 3],
    start_depth: u32,
    min_depth: u32,
    max_depth: u32,
    box_tol: f64,
    max_evals: u64,
    eval_counter: &AtomicU64,
    cap_flag: &AtomicBool,
    stack: &mut Vec<StackEntry>,
) -> TaskResult {
    let vol0 = (h0[0] * h0[1]) * h0[2];
    let mut acc0 = 0.0f64;
    let mut acc1 = 0.0f64;
    let mut boxes = 0u64;
    let mut evals = 0u64;
    let mut capped = 0u64;
    let mut hit_cap = false;

    if !claim_evals(max_evals, eval_counter, cap_flag, 64) {
        return TaskResult { task, acc: [acc0, acc1], evals, boxes, capped, hit_cap: true };
    }
    let root_v = rule(c0, h0);
    boxes += 1;
    evals += 64;

    let mut kids: [StackEntry; 8] = [StackEntry { c: [0.0; 3], h: [0.0; 3], v: [0.0; 2], d: 0 }; 8];
    stack.clear();
    stack.push(StackEntry { c: c0, h: h0, v: root_v, d: start_depth });

    while let Some(cur) = stack.pop() {
        if !claim_evals(max_evals, eval_counter, cap_flag, 512) {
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
                    let v = rule(cc, hc);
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

        if (err <= limit && cur.d + 1 >= min_depth) || cur.d + 1 >= max_depth {
            if err > limit {
                capped += 1;
            }
            acc0 = acc0 + sum0;
            acc1 = acc1 + sum1;
        } else {
            for k in kids {
                stack.push(k);
            }
        }
    }
    TaskResult { task, acc: [acc0, acc1], evals, boxes, capped, hit_cap }
}

fn main() {
    let raw_args: Vec<String> = std::env::args().skip(1).collect();
    let mut cost_only = false;
    let mut centres_only = false;
    let mut check_nodes = false;
    let mut plant_nodes0 = false;
    let mut amax = 0.25f64;
    let mut amax_str = String::from("0.25");
    let mut drop_cube: Option<usize> = None;
    let mut pos: Vec<String> = Vec::new();
    let mut i = 0usize;
    while i < raw_args.len() {
        let a = &raw_args[i];
        match a.as_str() {
            "--cost-only" => cost_only = true,
            "--centres" => centres_only = true,
            "--check-nodes" => check_nodes = true,
            "--plant-nodes0" => plant_nodes0 = true,
            "--amax" => {
                i += 1;
                amax_str = raw_args[i].clone();
                amax = parse_f64(&amax_str);
            }
            "--drop-cube" => {
                i += 1;
                drop_cube = Some(raw_args[i].parse().expect("invalid --drop-cube"));
            }
            _ if a.starts_with("--") => {
                eprintln!("unknown option: {a}");
                std::process::exit(2);
            }
            _ => pos.push(a.clone()),
        }
        i += 1;
    }
    if pos.len() < 7 || pos.len() > 8 {
        eprintln!(
            "usage: hand1_drive2_ref <list_id> <field> <axis_q> <q> <tol> <plants> <threads> [max_evals] \
             [--cost-only] [--amax <f64>] [--drop-cube <p>] [--centres] [--check-nodes] [--plant-nodes0]"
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
    let max_evals: u64 = if pos.len() == 8 { pos[7].replace('_', "").parse().expect("invalid max_evals") } else { 0 };

    assert!(list_id == 0 || list_id == 1 || list_id == 4, "list_id must be 0, 1 or 4: {list_id}");
    assert!((0..=3).contains(&field), "field out of range 0..3: {field}");
    assert!((0..=2).contains(&axis_q), "axis_q out of range 0..2: {axis_q}");
    assert!(tol > 0.0, "tol must be > 0: {tol}");
    assert!((plants & !0x0f) == 0, "invalid plant bits: {plants}");
    assert!(threads >= 1, "threads must be >= 1: {threads}");
    assert!(amax > 0.0, "amax must be > 0: {amax}");

    if check_nodes {
        // Gate G-D2a (ii): |v| of the referee's walk matrix at every node of N(list); the plant reads N(0).
        let nl = nodes(if plant_nodes0 { 0 } else { list_id });
        let mut max_vn = 0.0f64;
        let mut bad = 0usize;
        for k in &nl {
            let vn = walk_vn(list_id as usize, *k);
            if vn > max_vn {
                max_vn = vn;
            }
            if !(vn <= 1e-12) {
                bad += 1;
            }
        }
        println!(
            "{} nodes list={} n={} max_vn={:.3e} bad={} plant_nodes0={}",
            if bad == 0 { "OK" } else { "FAIL" },
            list_id,
            nl.len(),
            max_vn,
            bad,
            plant_nodes0 as u8
        );
        std::process::exit(if bad == 0 { 0 } else { 1 });
    }

    let mut q_vec = [0.0f64; 3];
    q_vec[axis_q as usize] = q;
    let geo = geometry(&nodes(list_id), q_vec, amax);
    let n_c = geo.c.len();

    if centres_only {
        println!("centres list={} axis={} q={} amax={} n={}", list_id, axis_q, hex(q), hex(amax), n_c);
        for p in 0..n_c {
            println!(
                "centre p={} c0={} c1={} c2={} a={}",
                p,
                hex(geo.c[p][0]),
                hex(geo.c[p][1]),
                hex(geo.c[p][2]),
                hex(geo.a[p])
            );
        }
        return;
    }
    if let Some(d) = drop_cube {
        assert!(d < n_c, "--drop-cube {d} out of range 0..{n_c}");
    }

    let ext_box_tol = ((tol / 2.0) * TWO_PI_3) / 512.0;
    let cube_tol = (tol * TWO_PI_3) / (2.0 * (n_c as f64));
    let cube_box_tol = cube_tol / 24.0;
    let n_tasks = N_TOP + N_CTOP * n_c;

    let next_task = AtomicUsize::new(0);
    let eval_counter = AtomicU64::new(0);
    let cap_flag = AtomicBool::new(false);

    let t0 = Instant::now();
    let n_workers = (threads as usize).min(n_tasks);
    let geo_ref = &geo;
    let all_parts: Vec<TaskResult> = std::thread::scope(|s| {
        let mut handles = Vec::with_capacity(n_workers);
        for _ in 0..n_workers {
            handles.push(s.spawn(|| {
                let mut referee = Hand1::new();
                referee.init();
                let mut ctx = Ctx { referee, list_id, field, plants, q_vec, geo: geo_ref, cand: Vec::with_capacity(8) };
                let mut stack: Vec<StackEntry> = Vec::with_capacity(256);
                let mut results: Vec<TaskResult> = Vec::new();
                loop {
                    if max_evals > 0 && cap_flag.load(Ordering::Relaxed) {
                        break;
                    }
                    let task = next_task.fetch_add(1, Ordering::Relaxed);
                    if task >= n_tasks {
                        break;
                    }
                    let r = if task < N_TOP {
                        let ix = (task >> 6) as i32;
                        let iy = ((task >> 3) & 7) as i32;
                        let iz = (task & 7) as i32;
                        let lo0 = ((ix - 4) as f64) * STEP;
                        let hi0 = ((ix - 3) as f64) * STEP;
                        let lo1 = ((iy - 4) as f64) * STEP;
                        let hi1 = ((iy - 3) as f64) * STEP;
                        let lo2 = ((iz - 4) as f64) * STEP;
                        let hi2 = ((iz - 3) as f64) * STEP;
                        let c0 = [(lo0 + hi0) / 2.0, (lo1 + hi1) / 2.0, (lo2 + hi2) / 2.0];
                        let h0 = [(hi0 - lo0) / 2.0, (hi1 - lo1) / 2.0, (hi2 - lo2) / 2.0];
                        adapt(
                            task,
                            &mut |c, h| ctx.rule_ext(c, h),
                            c0,
                            h0,
                            3,
                            3,
                            EXT_MAX_DEPTH,
                            ext_box_tol,
                            max_evals,
                            &eval_counter,
                            &cap_flag,
                            &mut stack,
                        )
                    } else {
                        let t = task - N_TOP;
                        let p = t / N_CTOP;
                        let b = t % N_CTOP;
                        let y = b >> 2;
                        let ia = (b >> 1) & 1;
                        let ib = b & 1;
                        let m = y >> 1;
                        let sg = if y & 1 == 0 { 1.0f64 } else { -1.0 };
                        let c0 = [0.5, if ia != 0 { 0.5 } else { -0.5 }, if ib != 0 { 0.5 } else { -0.5 }];
                        let h0 = [0.5, 0.5, 0.5];
                        adapt(
                            task,
                            &mut |c, h| ctx.rule_cube(p, m, sg, c, h),
                            c0,
                            h0,
                            0,
                            2,
                            CUBE_MAX_DEPTH,
                            cube_box_tol,
                            max_evals,
                            &eval_counter,
                            &cap_flag,
                            &mut stack,
                        )
                    };
                    let hit = r.hit_cap;
                    results.push(r);
                    if hit {
                        break;
                    }
                }
                results
            }));
        }
        let mut flat = Vec::with_capacity(n_tasks);
        for h in handles {
            flat.extend(h.join().expect("worker panicked"));
        }
        flat
    });

    let secs = t0.elapsed().as_secs_f64();
    let hit_cap = cap_flag.load(Ordering::Relaxed) || all_parts.iter().any(|r| r.hit_cap);
    let drop_str = match drop_cube {
        Some(d) => d.to_string(),
        None => String::from("none"),
    };

    let mut ext = [0u64; 3];
    let mut cube = [0u64; 3];
    let mut tally = |r: &TaskResult| {
        let t = if r.task < N_TOP { &mut ext } else { &mut cube };
        t[0] += r.evals;
        t[1] += r.boxes;
        t[2] += r.capped;
    };

    if hit_cap {
        for r in &all_parts {
            tally(r);
        }
        println!(
            "CAPPED list={} field={} axis={} q={} tol={} plants={} threads={} evals={} boxes={} capped={} ext_evals={} ext_boxes={} ext_capped={} cube_evals={} cube_boxes={} cube_capped={} centres={} amax={} drop={} max_evals={} secs={:.3}",
            list_id, field, axis_q, pos[3], pos[4], plants, threads,
            ext[0] + cube[0], ext[1] + cube[1], ext[2] + cube[2],
            ext[0], ext[1], ext[2], cube[0], cube[1], cube[2],
            n_c, amax_str, drop_str, max_evals, secs
        );
        return;
    }

    assert_eq!(all_parts.len(), n_tasks, "expected {n_tasks} tasks, got {}", all_parts.len());
    let mut by_task: Vec<Option<TaskResult>> = vec![None; n_tasks];
    for r in all_parts {
        by_task[r.task] = Some(r);
    }

    let mut tot0 = 0.0f64;
    let mut tot1 = 0.0f64;
    for (idx, slot) in by_task.iter().enumerate().take(N_TOP) {
        let r = slot.unwrap_or_else(|| panic!("missing task {idx}"));
        tot0 = tot0 + r.acc[0];
        tot1 = tot1 + r.acc[1];
        tally(&r);
    }
    for p in 0..n_c {
        let mut c0 = 0.0f64;
        let mut c1 = 0.0f64;
        for b in 0..N_CTOP {
            let task = N_TOP + N_CTOP * p + b;
            let r = by_task[task].unwrap_or_else(|| panic!("missing task {task}"));
            c0 = c0 + r.acc[0];
            c1 = c1 + r.acc[1];
            tally(&r);
        }
        if drop_cube != Some(p) {
            tot0 = tot0 + c0;
            tot1 = tot1 + c1;
        }
    }

    let re = tot0 / TWO_PI_3;
    let im = tot1 / TWO_PI_3;
    let value = if cost_only {
        String::from("re_bits=HIDDEN im_bits=HIDDEN")
    } else {
        format!("re_bits={} im_bits={} re={:.16e} im={:.16e}", hex(re), hex(im), re, im)
    };
    println!(
        "OK list={} field={} axis={} q={} tol={} plants={} threads={} {} evals={} boxes={} capped={} ext_evals={} ext_boxes={} ext_capped={} cube_evals={} cube_boxes={} cube_capped={} centres={} amax={} drop={} secs={:.3}",
        list_id, field, axis_q, pos[3], pos[4], plants, threads, value,
        ext[0] + cube[0], ext[1] + cube[1], ext[2] + cube[2],
        ext[0], ext[1], ext[2], cube[0], cube[1], cube[2],
        n_c, amax_str, drop_str, secs
    );
}
