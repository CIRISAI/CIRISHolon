//! ARRAY-DRIVE-1 amendment 6: the walk as the medium W, on the card (SYNC or FREE) and in its twin on the CPU.
//! usage: array-walk1 <arm> <sync|free> <C> <T> <theta_deg> <plant 0..3> <out_stem>
//! Prints the gates and the front; writes <out_stem>.bin (|psi|^2, card then twin, f64, T x 38 x C each).
use cudarc::driver::{CudaContext, LaunchConfig, PushKernelArg};
use cudarc::nvrtc::Ptx;
use std::io::Write;
const PTX: &str = include_str!("../../kernels/array_walk.ptx");
const NPOS: usize = 38;

fn ticks_for(arm: &str) -> Vec<i32> {
    (0..NPOS).map(|p| {
        let inn = match arm { "s" => (14..=21).contains(&p), "n" => (16..=19).contains(&p), "w" => [14, 15, 20, 21].contains(&p), "f" => (30..=37).contains(&p), _ => false };
        if inn { 2 } else { 1 }
    }).collect()
}

/// The twin: the same operations in the same order, with SYNC's reading rule.
fn twin(ticks: &[i32], c_cells: usize, t_max: usize, c: f64, s: f64, src: usize, plant: i32) -> Vec<f64> {
    let mut psi = vec![0f64; NPOS * c_cells * 2];
    psi[(src * c_cells) * 2] = 1.0;
    let mut rec = vec![0f64; t_max * NPOS * c_cells];
    // pubs[p][k] = (outR, outL) for the current outer tick
    let mut pubs = vec![[(0f64, 0f64); 2]; NPOS];
    let coin = |p: usize, my: &mut [f64]| {
        let cc = if plant == 1 && p == 5 { c + 1e-12 } else { c };
        for i in 0..c_cells { let (r, l) = (my[2 * i], my[2 * i + 1]); my[2 * i] = cc * r - s * l; my[2 * i + 1] = s * r + cc * l; }
    };
    let shift = |p: usize, my: &mut [f64], in_r: f64, in_l: f64| {
        let sh = if plant == 2 && p == 3 { 2 } else { 1 };
        for rep in 0..sh {
            for i in (1..c_cells).rev() { my[2 * i] = my[2 * (i - 1)]; }
            my[0] = if rep == 0 { in_r } else { 0.0 };
            for i in 0..c_cells - 1 { my[2 * i + 1] = my[2 * (i + 1) + 1]; }
            my[2 * (c_cells - 1) + 1] = if rep == 0 { in_l } else { 0.0 };
        }
    };
    let kq = |tk: i32, tq: i32, k: usize| -> usize { if tk == 2 && tq == 2 { k } else if tk == 2 && tq == 1 { 0 } else if tk == 1 && tq == 2 { 1 } else { 0 } };
    for t in 0..t_max {
        // phase A: every position coins its sub-tick 0 and publishes
        for p in 0..NPOS { let my = &mut psi[p * c_cells * 2..(p + 1) * c_cells * 2]; coin(p, my); pubs[p][0] = (my[2 * (c_cells - 1)], my[1]); }
        let read = |pubs: &Vec<[(f64, f64); 2]>, p: usize, k: usize| -> (f64, f64) {
            let mut in_r = 0.0; let mut in_l = 0.0;
            if p > 0 { in_r = pubs[p - 1][kq(ticks[p], ticks[p - 1], k)].0; if plant == 3 && p == 7 { in_r = 0.0; } }
            if p + 1 < NPOS { in_l = pubs[p + 1][kq(ticks[p], ticks[p + 1], k)].1; }
            (in_r, in_l)
        };
        // phase B: positions in the block read sub-tick 0, shift, coin sub-tick 1 and publish
        let mut ins = vec![(0f64, 0f64); NPOS];
        for p in 0..NPOS { if ticks[p] == 2 { ins[p] = read(&pubs, p, 0); } }
        for p in 0..NPOS { if ticks[p] == 2 { let my = &mut psi[p * c_cells * 2..(p + 1) * c_cells * 2]; shift(p, my, ins[p].0, ins[p].1); coin(p, my); pubs[p][1] = (my[2 * (c_cells - 1)], my[1]); } }
        // phase C: every position reads its last sub-tick and shifts
        for p in 0..NPOS { let k = if ticks[p] == 2 { 1 } else { 0 }; ins[p] = read(&pubs, p, k); }
        for p in 0..NPOS { let my = &mut psi[p * c_cells * 2..(p + 1) * c_cells * 2]; shift(p, my, ins[p].0, ins[p].1); }
        for p in 0..NPOS { for i in 0..c_cells { let (r, l) = (psi[(p * c_cells + i) * 2], psi[(p * c_cells + i) * 2 + 1]); rec[(t * NPOS + p) * c_cells + i] = r * r + l * l; } }
    }
    rec
}

fn main() {
    let a: Vec<String> = std::env::args().collect();
    if a.len() < 8 { eprintln!("usage: array-walk1 <arm> <sync|free> <C> <T> <theta_deg> <plant> <out_stem>"); std::process::exit(2); }
    let arm = a[1].as_str();
    let sync = a[2] == "sync";
    let c_cells: usize = a[3].parse().unwrap();
    let t_max: usize = a[4].parse().unwrap();
    let th: f64 = a[5].parse::<f64>().unwrap().to_radians();
    let plant: i32 = a[6].parse().unwrap();
    let stem = &a[7];
    let (c, s) = (th.cos(), th.sin());
    let src = 2usize;
    let ticks = ticks_for(arm);
    let e = |x: cudarc::driver::DriverError| format!("{x:?}");
    let ctx = CudaContext::new(0).expect("context");
    let st = ctx.default_stream();
    let m = ctx.load_module(Ptx::from_src(PTX)).expect("module");
    let f = m.load_function("walk_run").expect("walk_run");
    let n_sm = 76usize;
    let pos_of_sm: Vec<i32> = (0..n_sm).map(|sm| if sm % 2 == 0 && sm / 2 < NPOS { (sm / 2) as i32 } else { -1 }).collect();
    let mut psi0 = vec![0f64; NPOS * c_cells * 2];
    psi0[(src * c_cells) * 2] = 1.0;
    let d = 16usize;
    let pos_d = st.memcpy_stod(&pos_of_sm).map_err(e).unwrap();
    let ticks_d = st.memcpy_stod(&ticks).map_err(e).unwrap();
    let mut claim = st.alloc_zeros::<i32>(n_sm).map_err(e).unwrap();
    let mut psi = st.memcpy_stod(&psi0).map_err(e).unwrap();
    let mut pubb = st.alloc_zeros::<f64>(NPOS * d * 2).map_err(e).unwrap();
    let mut key = st.alloc_zeros::<u32>(NPOS * d).map_err(e).unwrap();
    let mut latest = st.alloc_zeros::<f64>(NPOS * 2).map_err(e).unwrap();
    let mut rec = st.alloc_zeros::<f64>(t_max * NPOS * c_cells).map_err(e).unwrap();
    let mut placed = st.alloc_zeros::<u32>(n_sm).map_err(e).unwrap();
    let mut spins = st.alloc_zeros::<u64>(NPOS).map_err(e).unwrap();
    let (np, cc, tt, sy) = (NPOS as u32, c_cells as u32, t_max as u32, sync as i32);
    let t0 = std::time::Instant::now();
    {
        let mut b = st.launch_builder(&f);
        b.arg(&pos_d).arg(&ticks_d).arg(&mut claim).arg(&mut psi).arg(&mut pubb).arg(&mut key).arg(&mut latest).arg(&mut rec)
            .arg(&np).arg(&cc).arg(&tt).arg(&c).arg(&s).arg(&sy).arg(&plant).arg(&mut placed).arg(&mut spins);
        unsafe { b.launch(LaunchConfig { grid_dim: (n_sm as u32, 1, 1), block_dim: (1024, 1, 1), shared_mem_bytes: 0 }) }.map_err(e).unwrap();
    }
    let g = st.memcpy_dtov(&rec).map_err(e).unwrap();
    let secs = t0.elapsed().as_secs_f64();
    let plc = st.memcpy_dtov(&placed).map_err(e).unwrap();
    let placed_n = (0..n_sm).filter(|&sm| pos_of_sm[sm] >= 0 && plc[sm] > 0).count();
    let tw = twin(&ticks, c_cells, t_max, c, s, src, 0); // the twin is never planted: a plant is a fault in the card's run
    let ncell = NPOS * c_cells;
    // gates
    let mut ndiff = 0usize; let mut first_diff: Option<(usize, usize)> = None; let mut maxd = 0f64;
    for t in 0..t_max { for i in 0..ncell { let (x, y) = (g[t * ncell + i], tw[t * ncell + i]); if x.to_bits() != y.to_bits() { ndiff += 1; if first_diff.is_none() { first_diff = Some((t, i)); } maxd = maxd.max((x - y).abs()); } } }
    let norm = |r: &[f64], t: usize| r[t * ncell..(t + 1) * ncell].iter().sum::<f64>();
    let tn = (src * c_cells).min(30);
    let norm_dev = (0..tn).map(|t| (norm(&tw, t) - 1.0).abs()).fold(0f64, f64::max);
    // the cone: in the twin, weight beyond the reachable cell must be exactly zero
    let mut reach = src * c_cells; let mut cone_bad = 0usize;
    for t in 0..t_max {
        // the furthest cell reachable after tick t: one cell a sub-tick
        let p_of = |cell: usize| cell / c_cells;
        let step = if reach + 1 < ncell { ticks[p_of(reach + 1)] as usize } else { 1 };
        reach = (reach + step).min(ncell - 1);
        for i in reach + 1..ncell { if tw[t * ncell + i] != 0.0 { cone_bad += 1; } }
    }
    let front = |r: &[f64], th_w: f64| -> Vec<usize> { (0..t_max).map(|t| (0..ncell).rev().find(|&i| r[t * ncell + i] > th_w).unwrap_or(0)).collect() };
    let cross = |fr: &[usize], cell: usize| fr.iter().position(|&x| x >= cell);
    let (b0, b1) = (14 * c_cells, 22 * c_cells);
    for (name, r) in [("card", &g), ("twin", &tw)] {
        for th_w in [1e-12, 1e-6] {
            let fr = front(r, th_w);
            let (x0, x1, xe) = (cross(&fr, b0), cross(&fr, b1), cross(&fr, ncell - 1));
            println!("{name} front > {th_w:e}: reaches the block at tick {:?}, its far side at {:?}, crossing {:?}; the line's end at {:?}",
                x0, x1, match (x0, x1) { (Some(a), Some(b)) => Some(b - a), _ => None }, xe);
        }
        // reflection: weight left of the block's near wall, at the tick the front reaches the far side of the block
        if let Some(tx) = cross(&front(r, 1e-12), b1) { let w: f64 = (src * c_cells..b0).map(|i| r[tx * ncell + i]).sum(); let inb: f64 = (b0..b1).map(|i| r[tx * ncell + i]).sum(); println!("{name} at that tick: weight left of the block {w:.6e}, inside it {inb:.6e}"); }
    }
    println!("arm {arm} {} C {c_cells} T {t_max} theta {} plant {plant}: placed {placed_n} of {NPOS}; card {secs:.3} s", if sync { "SYNC" } else { "FREE" }, a[5]);
    println!("G-W-BITS: {} of {} recorded weights differ from the twin{}", ndiff, t_max * ncell, match first_diff { Some((t, i)) => format!(" (first at tick {t}, cell {i}; largest difference {maxd:.3e})"), None => String::new() });
    println!("G-W-NORM: twin's total weight over the first {tn} ticks within {norm_dev:.3e} of 1");
    // the cone on the card's own record
    let mut reach_c = src * c_cells; let mut cone_card = 0usize;
    for t in 0..t_max { let step = if reach_c + 1 < ncell { ticks[(reach_c + 1) / c_cells] as usize } else { 1 }; reach_c = (reach_c + step).min(ncell - 1); for i in reach_c + 1..ncell { if g[t * ncell + i] != 0.0 { cone_card += 1; } } }
    println!("G-W-CONE: weight beyond the reachable cell: card {cone_card} entries, twin {cone_bad}");
    let mut w = std::io::BufWriter::new(std::fs::File::create(format!("{stem}.bin")).unwrap());
    for v in g.iter().chain(tw.iter()) { w.write_all(&v.to_le_bytes()).unwrap(); }
}
