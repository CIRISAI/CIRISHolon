//! WORKLOADS-1 S4a: CPU m-tick slab line referee (Drive.lean::mTickEquiv, m_tick_slab_perm).
//! Compiled with RUSTFLAGS="-C target-feature=-fma", pinned to E-core 16 via `taskset -c 16`.
//! Verifies site bijection (0 holes, 0 clashes), norm conservation (<= 1e-12), and prints FNV-1a
//! bit-exact hashes matching `workloads_mtick_line.cu` (-fmad=false).
//!
//! Usage: workloads_mtick_cpu <n> <ticks> <reps> [--plant-no-reflect]

use std::f64::consts::FRAC_PI_4;
use std::time::Instant;

fn thread_cpu_ms() -> f64 {
    // Read CLOCK_THREAD_CPUTIME_ID via libc syscall-free /proc or libc? Use inline extern "C" clock_gettime.
    #[repr(C)]
    struct Timespec {
        tv_sec: i64,
        tv_nsec: i64,
    }
    extern "C" {
        fn clock_gettime(clk_id: i32, tp: *mut Timespec) -> i32;
    }
    const CLOCK_THREAD_CPUTIME_ID: i32 = 3;
    let mut ts = Timespec { tv_sec: 0, tv_nsec: 0 };
    unsafe { clock_gettime(CLOCK_THREAD_CPUTIME_ID, &mut ts) };
    (ts.tv_sec as f64) * 1e3 + (ts.tv_nsec as f64) * 1e-6
}

fn bijection_check(n: usize, a: usize, b: usize, plant_nr: bool) -> (usize, usize) {
    // Check reflFn(a, b, 1) on 2*n sites: [0..n) = true (u), [n..2n) = false (d)
    let mut cnt = vec![0u32; 2 * n];
    for y in 0..n {
        // (y, true)
        if y >= a && y < b {
            if y + 1 < b {
                cnt[y + 1] += 1;
            } else if !plant_nr {
                cnt[n + (b - 1)] += 1;
            }
        } else {
            cnt[y] += 1;
        }
        // (y, false)
        if y >= a && y < b {
            if y > a {
                cnt[n + (y - 1)] += 1;
            } else {
                cnt[a] += 1;
            }
        } else {
            cnt[n + y] += 1;
        }
    }
    let holes = cnt.iter().filter(|&&c| c == 0).count();
    let clashes: usize = cnt.iter().map(|&c| if c > 1 { (c - 1) as usize } else { 0 }).sum();
    (holes, clashes)
}

#[inline(always)]
fn step_full(src: &[f64], dst: &mut [f64], n: usize, c: f64, s: f64) {
    for y in 0..n {
        let ym = if y == 0 { n - 1 } else { y - 1 };
        let yp = if y + 1 == n { 0 } else { y + 1 };
        let ur_m = src[4 * ym];
        let ui_m = src[4 * ym + 1];
        let dr_m = src[4 * ym + 2];
        let di_m = src[4 * ym + 3];
        let ur_p = src[4 * yp];
        let ui_p = src[4 * yp + 1];
        let dr_p = src[4 * yp + 2];
        let di_p = src[4 * yp + 3];
        dst[4 * y] = c * ur_m - s * dr_m;
        dst[4 * y + 1] = c * ui_m - s * di_m;
        dst[4 * y + 2] = s * ur_p + c * dr_p;
        dst[4 * y + 3] = s * ui_p + c * di_p;
    }
}

#[inline(always)]
fn step_slab(src: &[f64], dst: &mut [f64], n: usize, a: usize, b: usize, c: f64, s: f64, plant_nr: bool) {
    dst[..4 * a].copy_from_slice(&src[..4 * a]);
    dst[4 * b..4 * n].copy_from_slice(&src[4 * b..4 * n]);
    for y in a..b {
        let (u_r, u_i) = if y > a {
            let ym = y - 1;
            (c * src[4 * ym] - s * src[4 * ym + 2], c * src[4 * ym + 1] - s * src[4 * ym + 3])
        } else {
            (s * src[4 * a] + c * src[4 * a + 2], s * src[4 * a + 1] + c * src[4 * a + 3])
        };
        let (d_r, d_i) = if y + 1 < b {
            let yp = y + 1;
            (s * src[4 * yp] + c * src[4 * yp + 2], s * src[4 * yp + 1] + c * src[4 * yp + 3])
        } else if plant_nr {
            (0.0, 0.0)
        } else {
            let bm1 = b - 1;
            (c * src[4 * bm1] - s * src[4 * bm1 + 2], c * src[4 * bm1 + 1] - s * src[4 * bm1 + 3])
        };
        dst[4 * y] = u_r;
        dst[4 * y + 1] = u_i;
        dst[4 * y + 2] = d_r;
        dst[4 * y + 3] = d_i;
    }
}

fn fnv_doubles(a: &[f64]) -> u64 {
    let mut h = 14695981039346656037u64;
    for &v in a {
        h ^= v.to_bits();
        h = h.wrapping_mul(1099511628211u64);
    }
    h
}

fn med_iqr(mut v: Vec<f64>) -> (f64, f64) {
    v.sort_by(|a, b| a.partial_cmp(b).unwrap());
    let n = v.len();
    (v[n / 2], v[(3 * n) / 4] - v[n / 4])
}

fn main() {
    let args: Vec<String> = std::env::args().collect();
    let n: usize = args.get(1).and_then(|s| s.parse().ok()).unwrap_or(512);
    let ticks: usize = args.get(2).and_then(|s| s.parse().ok()).unwrap_or(200);
    let reps: usize = args.get(3).and_then(|s| s.parse().ok()).unwrap_or(9);
    let plant_nr = args.iter().any(|s| s == "--plant-no-reflect");

    let c = FRAC_PI_4.cos();
    let s = FRAC_PI_4.sin();

    // Identical Gaussian packet to workloads_mtick_line.cu
    let mut init = vec![0.0f64; 4 * n];
    let center = (n / 8) as f64;
    let sig = 6.0;
    let mut n0 = 0.0;
    for y in 0..n {
        let d = y as f64 - center;
        let g = (-0.5 * (d / sig) * (d / sig)).exp();
        init[4 * y] = g;
        init[4 * y + 1] = 0.25 * g;
        init[4 * y + 2] = -0.5 * g;
        init[4 * y + 3] = 0.125 * g;
        n0 += init[4 * y] * init[4 * y]
            + init[4 * y + 1] * init[4 * y + 1]
            + init[4 * y + 2] * init[4 * y + 2]
            + init[4 * y + 3] * init[4 * y + 3];
    }
    let inv = 1.0 / n0.sqrt();
    for v in &mut init {
        *v *= inv;
    }

    let fracs = [0.25f64, 0.50, 1.00];
    for f in fracs {
        if plant_nr && (f - 0.50).abs() > 1e-9 {
            continue;
        }
        let a = 0usize;
        let b = (f * n as f64).floor() as usize;
        let (holes, clashes) = bijection_check(n, a, b, plant_nr);
        let mut base_cpu = 0.0;
        for m in 1..=4usize {
            if plant_nr && m != 2 {
                continue;
            }
            let mut v_cpu = Vec::with_capacity(reps);
            let mut v_wall = Vec::with_capacity(reps);
            let mut norm = 0.0;
            let mut hash = 0u64;
            let mut cur = vec![0.0f64; 4 * n];
            let mut nxt = vec![0.0f64; 4 * n];
            for r in -2..(reps as isize) {
                cur.copy_from_slice(&init);
                let tw0 = Instant::now();
                let tc0 = thread_cpu_ms();
                for _ in 0..ticks {
                    step_full(&cur, &mut nxt, n, c, s);
                    std::mem::swap(&mut cur, &mut nxt);
                    for _ in 1..m {
                        step_slab(&cur, &mut nxt, n, a, b, c, s, plant_nr);
                        std::mem::swap(&mut cur, &mut nxt);
                    }
                }
                let tc1 = thread_cpu_ms();
                let tw1 = tw0.elapsed().as_secs_f64() * 1e3;
                if r < 0 {
                    continue;
                }
                v_cpu.push(tc1 - tc0);
                v_wall.push(tw1);
                if r == 0 {
                    hash = fnv_doubles(&cur);
                    norm = cur.iter().map(|v| v * v).sum();
                }
            }
            let (mc, ic) = med_iqr(v_cpu);
            let (mw, iw) = med_iqr(v_wall);
            if m == 1 {
                base_cpu = mc;
                println!(
                    "S4_CPU n={n} f={f:.2} m=1 plant={} holes={holes} clashes={clashes} cpu_ms={mc:.4} (iqr={ic:.4} rel={:.4}) wall_ms={mw:.4} w/c={:.4} norm={norm:.15} hash={hash:016x}",
                    plant_nr as u8,
                    ic / mc,
                    mw / mc
                );
            } else {
                let c_extra = if base_cpu > 0.0 {
                    (mc - base_cpu) / ((m - 1) as f64 * base_cpu)
                } else {
                    0.0
                };
                println!(
                    "S4_CPU n={n} f={f:.2} m={m} plant={} holes={holes} clashes={clashes} cpu_ms={mc:.4} (iqr={ic:.4} rel={:.4}) wall_ms={mw:.4} w/c={:.4} c_extra={c_extra:.4} norm={norm:.15} hash={hash:016x}",
                    plant_nr as u8,
                    ic / mc,
                    mw / mc
                );
            }
        }
    }
}
