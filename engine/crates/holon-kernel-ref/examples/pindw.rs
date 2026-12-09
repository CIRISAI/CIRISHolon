//! SPEC_S1X amendment 9 (lane D-W), step 1: XW2, the referee's own gate, and lane D-W's pins (`engine/kernel/pinsdw.json`, the path
//! the first argument), from the referee `holon_unify::ripples_dw`. The doubling history enters the pins by digests and sites only,
//! never by its moments (section 8, XW1). Prints `XW2 GREEN|RED`; exit 1 on red.
use holon_kernel_ref::walkx::scripts::Gen;
use holon_unify::ripples_d as rd;
use holon_unify::ripples_dw::{self as dw, Amp};

fn hx(x: f64) -> String {
    format!("{:016x}", x.to_bits())
}
struct Run {
    name: &'static str,
    t: u32,
    r0: usize,
    pad: i64,
    mults: Vec<i64>,
    fmax: usize,
    moments: bool,
}
fn h_of(mults: &[i64], f: usize) -> i64 {
    mults[..f].iter().sum()
}

fn main() {
    let path = std::env::args().nth(1).unwrap_or_else(|| "kernel/pinsdw.json".into());
    let k0 = rd::kernel_table(0);
    // ---------------------------------------------------------------- XW2
    let mut ok = true;
    let unit = dw::build(&k0, &[1; 6], 0, 0, 6);
    for n in 1..=6 {
        let coh = rd::coherent(&k0, n);
        let a = &unit[n - 1];
        let same = coh.len() == a.a.len() && coh.iter().zip(&a.a).all(|(x, y)| (0..2).all(|i| (0..2).all(|j| x[i][j].0.to_bits() == y[i][j].0.to_bits() && x[i][j].1.to_bits() == y[i][j].1.to_bits())));
        println!("XW2 build with unit multipliers, n = {n}: {} entries, equal to ripples_d::coherent in bits: {same}", a.a.len());
        ok &= same;
    }
    let tri = dw::build(&k0, &[1, 3, 9, 27], 0, 0, 4);
    for j in 1..=4u32 {
        let a = &tri[j as usize - 1];
        let l = 3f64.powi(j as i32);
        let m = dw::moments(a, 0, a.a.len(), 2f64.powi(j as i32), l, i64::MAX);
        let p = 1.0 - m[4];
        let want = rd::leak(&k0, j, 3);
        let d = (p - want).abs();
        println!("XW2 tripling p_{j} from the moments {p:.17} against ripples_d::leak {want:.17}: {d:.3e} (bar 1e-12)");
        ok &= d <= 1e-12;
    }
    println!("{}", if ok { "XW2 GREEN" } else { "XW2 RED" });
    // ---------------------------------------------------------------- the pins
    let doubling: Vec<i64> = (0..8).map(|n| 1i64 << n).collect();
    let runs = vec![
        Run { name: "doubling", t: 0, r0: 0, pad: 0, mults: doubling.clone(), fmax: 6, moments: false },
        Run { name: "doubling-r1", t: 0, r0: 1, pad: 0, mults: doubling.clone(), fmax: 6, moments: false },
        Run { name: "doubling-r2", t: 0, r0: 2, pad: 0, mults: doubling.clone(), fmax: 6, moments: false },
        Run { name: "doubling-pad", t: 0, r0: 0, pad: 1, mults: doubling.clone(), fmax: 5, moments: false },
        Run { name: "tripling", t: 0, r0: 0, pad: 0, mults: vec![1, 3, 9, 27, 81], fmax: 4, moments: true },
        Run { name: "unit", t: 0, r0: 0, pad: 0, mults: vec![1; 8], fmax: 6, moments: true },
        Run { name: "mover", t: 1, r0: 0, pad: 0, mults: doubling.clone(), fmax: 6, moments: true },
        Run { name: "tblp", t: 2, r0: 0, pad: 0, mults: doubling.clone(), fmax: 4, moments: false },
        Run { name: "offpoint-r0", t: 0, r0: 0, pad: 0, mults: vec![1, 3, 5, 7, 9, 11, 13], fmax: 6, moments: true },
        Run { name: "offpoint-r1", t: 0, r0: 1, pad: 0, mults: vec![1, 3, 5, 7, 9, 11, 13], fmax: 6, moments: true },
        Run { name: "offpoint-r2", t: 0, r0: 2, pad: 0, mults: vec![1, 3, 5, 7, 9, 11, 13], fmax: 6, moments: true },
    ];
    let mut out = String::from("{\"runs\":[\n");
    let mut g = Gen::new();
    for (ri, run) in runs.iter().enumerate() {
        let t = dw::table_of(run.t);
        let amps: Vec<Amp> = dw::build(&t, &run.mults, run.r0, run.pad, run.fmax);
        let mut parts = Vec::new();
        for f in 1..=run.fmax {
            let a = &amps[f - 1];
            let mut s = format!("{{\"f\":{f},\"digest\":\"{:016x}\"", dw::digest(a));
            if run.moments {
                let (ydiv, l, reach) = (2f64.powi(f as i32), 3f64.powi(f as i32), h_of(&run.mults, f) - 1);
                let m = dw::moments(a, 0, a.a.len(), ydiv, l, reach);
                s.push_str(&format!(",\"mom\":{{\"ydiv\":\"{}\",\"l\":\"{}\",\"reach\":{reach},\"out\":[{}]}}", hx(ydiv), hx(l), m.iter().map(|x| format!("\"{}\"", hx(*x))).collect::<Vec<_>>().join(",")));
            }
            s.push('}');
            parts.push(s);
        }
        // sites: 4096 drawn sites of A_F (from the built A_(F-1)) and of A_(F+1) (from A_F), F = fmax
        let big_f = run.fmax;
        let mut sites = Vec::new();
        for f in [big_f, big_f + 1] {
            let prev = &amps[f - 2];
            let cube = if f == big_f { amps[f - 1].clone() } else { dw::next_cube(prev, run.mults[f - 1], run.pad) };
            let n3 = (cube.side * cube.side * cube.side) as f64;
            for _ in 0..4096 {
                let k = ((g.g() * n3) as usize).min(n3 as usize - 1);
                let m = dw::site(&t, prev, f, run.mults[f - 1], run.r0, cube.coords(k));
                let v: Vec<String> = (0..2).flat_map(|i| (0..2).flat_map(move |j| [m[i][j].0, m[i][j].1])).map(|x| format!("\"{}\"", hx(x))).collect();
                sites.push(format!("[{f},{k},{}]", v.join(",")));
            }
        }
        let mut next = String::new();
        if run.name.starts_with("offpoint") {
            let prev = &amps[big_f - 1];
            let cube = dw::next_cube(prev, run.mults[big_f], run.pad);
            let n3 = (cube.side * cube.side * cube.side) as usize;
            let (ydiv, l, reach) = (2f64.powi(big_f as i32 + 1), 3f64.powi(big_f as i32 + 1), h_of(&run.mults, big_f + 1) - 1);
            let m = dw::moments_next(&t, prev, big_f + 1, run.mults[big_f], run.r0, run.pad, 0, n3, ydiv, l, reach);
            next = format!(",\"mom_next\":{{\"lo\":0,\"n\":{n3},\"ydiv\":\"{}\",\"l\":\"{}\",\"reach\":{reach},\"out\":[{}]}}", hx(ydiv), hx(l), m.iter().map(|x| format!("\"{}\"", hx(*x))).collect::<Vec<_>>().join(","));
        }
        out.push_str(&format!(
            "{{\"name\":\"{}\",\"t\":{},\"r0\":{},\"pad\":{},\"mults\":[{}],\"fmax\":{},\"builds\":[{}],\"sites\":[{}]{next}}}{}\n",
            run.name, run.t, run.r0, run.pad, run.mults.iter().map(|x| x.to_string()).collect::<Vec<_>>().join(","), run.fmax, parts.join(","), sites.join(","), if ri + 1 < runs.len() { "," } else { "" }
        ));
        eprintln!("pindw: run {} done", run.name);
    }
    out.push_str("]}\n");
    std::fs::write(&path, out).unwrap();
    println!("pindw: {} runs written to {path}", runs.len());
    std::process::exit(if ok { 0 } else { 1 });
}
