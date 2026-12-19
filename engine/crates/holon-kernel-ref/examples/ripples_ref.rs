//! The RIPPLES hosts' referee replay (RIPPLES-1 amendment 3 item 9; RIPPLES-2 amendment 1 item 5): every call the host made on
//! lane C or lane D is re-executed on the Rust referee in kernel mode (`walkc::eval_c`, `walkc::eval_d` and the export
//! functions of `ripples_c` and `ripples_d`) and compared with the lane's outputs, output for output, in bits. One difference
//! voids the run: exit 1, every differing call printed.
//!
//! usage: `ripples_ref replay <log.bin> [--threads N]`
//!
//! The log is a stream of little-endian u64 frames, written by `engine/kernel/gate_s1x/ripples_lane.mjs`:
//! - tag 1, a batch: `lane` (0 C, 1 D), `fn`, `n`, `ret` (the batch's return), then `n x 16` inputs, then `n x 48` outputs;
//! - tag 2, an export: `id`, `nargs`, args (f64 bits), `nret`, rets (bits), `nmem`, memory words (bits). Ids:
//!   1 `sxc_pairsum(n)` (mem `PAIR[0..n)`; ret the sum); 2 `sxd_coh(n)` (ret the i32; one ret word more: the FNV-1a of `COH`);
//!   3 `sxd_pctl(n, l)` (ret the f64); 4 `sxd_kernel(plant)` (ret the i32; mem `KBLD`, 432 words);
//!   8 `sxc_chain(L, R, axis, p, state, cone, mb, mc, drop)` (mem `PAR` 8 words, then `OUTC` 4 words out; ret i32);
//!   5 `sxc_slab(L, R, win)` (mem `PAIR[0..L)`; ret the f64); 6 `sxc_line(N, inv)` (mem: `LINE` in, then `LINE` out; ret i32).
use holon_kernel_ref::walkc::{eval_c, eval_d, fnv, Kernel, TablesD, NI, NO};
use holon_unify::ripples_c as rc;
use holon_unify::ripples_d as rd;
use std::io::Read;

struct Rec {
    lane: u64,
    f: u32,
    inp: [f64; NI],
    out: [u64; NO],
    call: usize,
}

fn words(path: &str) -> Vec<u64> {
    let mut b = Vec::new();
    std::fs::File::open(path).expect("open log").read_to_end(&mut b).expect("read log");
    assert!(b.len() % 8 == 0, "log length not a multiple of 8");
    b.chunks_exact(8).map(|c| u64::from_le_bytes(c.try_into().unwrap())).collect()
}

fn table_vals(t: &rd::Table) -> Vec<f64> {
    let mut v = Vec::with_capacity(432);
    for r in 0..3 {
        for s in 0..18 {
            for i in 0..2 {
                for j in 0..2 {
                    v.push(t[r][s][i][j].0);
                    v.push(t[r][s][i][j].1);
                }
            }
        }
    }
    v
}

fn main() {
    let a: Vec<String> = std::env::args().collect();
    if a.len() < 3 || a[1] != "replay" {
        eprintln!("usage: ripples_ref replay <log.bin> [--threads N]");
        std::process::exit(2);
    }
    let threads: usize = a.iter().position(|x| x == "--threads").map(|i| a[i + 1].parse().unwrap()).unwrap_or(8);
    let w = words(&a[2]);
    let pow3 = rc::pow3_table();
    let tabs = TablesD::new();
    let mut recs: Vec<Rec> = Vec::new();
    let mut calls = 0usize;
    let mut bad_calls: Vec<String> = Vec::new();
    let mut ret_checks: Vec<(usize, u64, u64, i64)> = Vec::new(); // (call, lane, fn, ret)
    let mut exports = 0usize;
    let mut p = 0usize;
    let f = |b: u64| f64::from_bits(b);
    while p < w.len() {
        let tag = w[p];
        p += 1;
        calls += 1;
        match tag {
            1 => {
                let (lane, fnc, n, ret) = (w[p], w[p + 1] as u32, w[p + 2] as usize, w[p + 3] as i64);
                p += 4;
                let i0 = p;
                let o0 = p + 16 * n;
                for k in 0..n {
                    let mut inp = [0.0; NI];
                    for j in 0..NI {
                        inp[j] = f(w[i0 + 16 * k + j]);
                    }
                    let mut out = [0u64; NO];
                    out.copy_from_slice(&w[o0 + 48 * k..o0 + 48 * k + 48]);
                    recs.push(Rec { lane, f: fnc, inp, out, call: calls });
                }
                ret_checks.push((calls, lane, fnc as u64, ret));
                p = o0 + 48 * n;
            }
            2 => {
                exports += 1;
                let id = w[p];
                let na = w[p + 1] as usize;
                let args: Vec<u64> = w[p + 2..p + 2 + na].to_vec();
                p += 2 + na;
                let nr = w[p] as usize;
                let rets: Vec<u64> = w[p + 1..p + 1 + nr].to_vec();
                p += 1 + nr;
                let nm = w[p] as usize;
                let mem: Vec<u64> = w[p + 1..p + 1 + nm].to_vec();
                p += 1 + nm;
                let ok = match id {
                    1 => {
                        let n = f(args[0]) as usize;
                        let v: Vec<f64> = mem[..n].iter().map(|&b| f(b)).collect();
                        rc::tree(&v).to_bits() == rets[0]
                    }
                    2 => {
                        let n = f(args[0]) as usize;
                        let coh = rd::coherent(&tabs.ktab[0], n);
                        let vals: Vec<f64> = coh.iter().flat_map(|m| (0..2).flat_map(move |i| (0..2).flat_map(move |j| [m[i][j].0, m[i][j].1]))).collect();
                        rets[0] == 1 && fnv(vals) == rets[1]
                    }
                    3 => {
                        let n = f(args[0]) as usize;
                        let l = f(args[1]) as i64;
                        let coh = rd::coherent(&tabs.ktab[0], n);
                        rd::p_ctl(&coh, n, l).to_bits() == rets[0]
                    }
                    4 => {
                        let plant = f(args[0]) as i64;
                        let t = rd::kernel_build(plant == 1);
                        let v = table_vals(&t);
                        rets[0] == 1 && v.len() == mem.len() && v.iter().zip(&mem).all(|(x, b)| x.to_bits() == *b)
                    }
                    5 => {
                        let (l, r, win) = (f(args[0]) as i64, f(args[1]) as i64, f(args[2]) as u32);
                        let pz: Vec<f64> = mem[..l as usize].iter().map(|&b| f(b)).collect();
                        rc::slab(&Kernel, l, r, win, &pz).to_bits() == rets[0]
                    }
                    6 => {
                        let (nn, inv) = (f(args[0]) as usize, f(args[1]) as i64 == 1);
                        let mut line: Vec<rc::C> = (0..nn).map(|i| (f(mem[2 * i]), f(mem[2 * i + 1]))).collect();
                        rc::fft3_line(&Kernel, &mut line, inv);
                        rets[0] == 1 && (0..nn).all(|i| line[i].0.to_bits() == mem[2 * nn + 2 * i] && line[i].1.to_bits() == mem[2 * nn + 2 * i + 1])
                    }
                    8 => {
                        let g = |i: usize| f(args[i]) as i64;
                        let pm: Vec<f64> = mem[..8].iter().map(|&b| f(b)).collect();
                        let state = g(4) as u32;
                        let mut par = rc::Par::default();
                        match state {
                            0 => par.p = pm[0],
                            3 => par.t = pm[0],
                            4 => par.mu = pm[0],
                            5 => par.r = pm[0],
                            _ => {}
                        }
                        let (e, c, sw, rot) = rc::chain(&Kernel, g(0), g(1), g(2) as usize, g(3) == 1, state, g(5) as i32, &par, g(6), g(7), g(8));
                        rets[0] == 1 && mem[8] == e.to_bits() && mem[9] == c.to_bits() && mem[10] == (sw as f64).to_bits() && mem[11] == (rot as f64).to_bits()
                    }
                    _ => false,
                };
                if !ok {
                    bad_calls.push(format!("call {calls}: export id {id} args {:?} differs", args.iter().map(|&b| f(b)).collect::<Vec<_>>()));
                }
            }
            _ => {
                eprintln!("ripples_ref: bad frame tag {tag} at word {}", p - 1);
                std::process::exit(2);
            }
        }
    }
    // the records, in parallel
    let nrec = recs.len();
    let chunk = nrec.div_ceil(threads.max(1)).max(1);
    let results: Vec<Vec<(usize, usize, bool)>> = std::thread::scope(|s| {
        let hs: Vec<_> = recs
            .chunks(chunk)
            .enumerate()
            .map(|(ci, part)| {
                let (pow3, tabs) = (&pow3, &tabs);
                s.spawn(move || {
                    part.iter()
                        .enumerate()
                        .map(|(k, r)| {
                            let o = if r.lane == 0 { eval_c(&Kernel, r.f, &r.inp, pow3) } else { eval_d(&Kernel, r.f, &r.inp, tabs, false) };
                            let refused = o.map(|o| o[NO - 1] == 1.0).unwrap_or(true);
                            let same = match o {
                                Some(o) => o.iter().zip(&r.out).all(|(x, b)| x.to_bits() == *b),
                                None => false,
                            };
                            (ci * chunk + k, if refused { 1 } else { 0 }, same)
                        })
                        .collect()
                })
            })
            .collect();
        hs.into_iter().map(|h| h.join().unwrap()).collect()
    });
    let mut differ = 0usize;
    let mut refused_by_call: std::collections::HashMap<usize, i64> = Default::default();
    let mut n_by_call: std::collections::HashMap<usize, i64> = Default::default();
    for part in &results {
        for &(i, refd, same) in part {
            let r = &recs[i];
            *n_by_call.entry(r.call).or_default() += 1;
            *refused_by_call.entry(r.call).or_default() += refd as i64;
            if !same {
                differ += 1;
                if differ <= 20 {
                    bad_calls.push(format!("call {}: lane {} fn {} record inputs {:?} differs", r.call, if r.lane == 0 { 'C' } else { 'D' }, r.f, r.inp));
                }
            }
        }
    }
    let mut ret_bad = 0usize;
    for &(c, lane, fnc, ret) in &ret_checks {
        let n = *n_by_call.get(&c).unwrap_or(&0);
        let want = n - refused_by_call.get(&c).unwrap_or(&0);
        if ret != want {
            ret_bad += 1;
            bad_calls.push(format!("call {c}: lane {lane} fn {fnc} returned {ret}, the referee reads {want} of {n}"));
        }
    }
    let total_refused: i64 = refused_by_call.values().sum();
    for b in &bad_calls {
        println!("REPLAY DIFF {b}");
    }
    let ok = differ == 0 && ret_bad == 0 && bad_calls.is_empty();
    println!(
        "replay: {calls} calls ({} batches, {exports} exports), {nrec} records, {total_refused} refused by both, {differ} records differ, {ret_bad} returns differ: {}",
        ret_checks.len(),
        if ok { "EQUAL" } else { "VOID" }
    );
    std::process::exit(if ok { 0 } else { 1 });
}
