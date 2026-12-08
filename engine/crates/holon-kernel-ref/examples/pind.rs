//! SPEC_S1X amendment 7, section 6: lane D's pins, from the referee in kernel mode. Writes `engine/kernel/pinsd.json`
//! (the path is the first argument), with `KTAB`'s bytes as the data segment's source.
use holon_kernel_ref::walkc::{self as wc, eval_d, hx, write_batches, Batch, Kernel, TablesD, NI};
use holon_kernel_ref::walkx::scripts::Gen;
use holon_unify::ripples_c as rc;
use holon_unify::ripples_d as rd;

fn rec(v: &[f64]) -> [f64; NI] {
    let mut r = [0.0; NI];
    r[..v.len()].copy_from_slice(v);
    r
}
fn table_vals(t: &rd::Table) -> Vec<f64> {
    let mut v = Vec::with_capacity(432);
    for r in 0..3 {
        for idx in 0..18 {
            for i in 0..2 {
                for j in 0..2 {
                    v.push(t[r][idx][i][j].0);
                    v.push(t[r][idx][i][j].1);
                }
            }
        }
    }
    v
}

fn main() {
    let path = std::env::args().nth(1).unwrap_or_else(|| "kernel/pinsd.json".into());
    let k = Kernel;
    let tabs = TablesD::new();
    let ev = |f: u32, r: &[f64; NI]| eval_d(&k, f, r, &tabs, false).unwrap();
    let mut g = Gen::new();
    let mut out = String::from("{\"lane\":\"D\",");
    let kt0 = table_vals(&tabs.ktab[0]);
    let kt1 = table_vals(&tabs.ktab[1]);
    let kb = table_vals(&tabs.kbld);
    out.push_str(&format!("\"ktab\":[{}],", kt0.iter().chain(kt1.iter()).map(|x| hx(*x)).collect::<Vec<_>>().join(",")));
    out.push_str(&format!("\"kbld\":\"{:016x}\",", wc::fnv(kb.iter().copied())));
    out.push_str(&format!("\"kbld_plant\":\"{:016x}\",", wc::fnv(table_vals(&rd::kernel_build(true)))));
    out.push_str("\"scripts\":[");
    let mut scripts: Vec<(String, Vec<Batch>)> = Vec::new();

    // d-kernel
    let mut v = Vec::new();
    for r in 0..3 {
        for _ in 0..64 {
            let q = [0, 1, 2].map(|_| (g.g() * 2.0 - 1.0) * std::f64::consts::PI);
            for src in 0..2 {
                v.push(rec(&[r as f64, q[0], q[1], q[2], src as f64]));
            }
        }
    }
    scripts.push(("d-kernel".into(), vec![Batch { f: 1, recs: v, sweep: None }]));

    // d-sum
    let mut bs = Vec::new();
    for j in 1..=4u32 {
        let total = 18i64.pow(j);
        for &base in &[3.0, 1.0] {
            for rule in 0..2 {
                let nb = (total + 1023) / 1024;
                bs.push(Batch { f: 2, recs: vec![rec(&[j as f64, base, rule as f64, 0.0, 0.0, 10.0])], sweep: Some(("idx", 4, 0, nb)) });
            }
        }
        bs.push(Batch { f: 2, recs: vec![rec(&[j as f64, 3.0, 0.0, 1.0, 0.0, 10.0])], sweep: None });
    }
    for &base in &[3.0, 1.0] {
        bs.push(Batch { f: 2, recs: vec![rec(&[5.0, base, 0.0, 0.0, 0.0, 10.0])], sweep: None });
        bs.push(Batch { f: 2, recs: vec![rec(&[5.0, base, 0.0, 0.0, 0.0, 0.0])], sweep: Some(("idx", 4, 0, 1024)) });
    }
    scripts.push(("d-sum".into(), bs));

    // d-spec
    let xth = (6.0 * std::f64::consts::PI * std::f64::consts::PI).cbrt();
    let mut sp = Vec::new();
    for win in 0..6 {
        for form in 0..2 {
            for _ in 0..64 {
                let nv = rc::direction(&k, 32, 32, ((g.g() * 1024.0) as i64).min(1023));
                let kk = (1.0 / 27.0) * 3f64.powf(g.g());
                let nt = 1 + ((g.g() * 5.0) as usize).min(4);
                let mut r = rec(&[win as f64, form as f64, kk, nv[0], nv[1], nv[2], 1.0 + g.g(), nt as f64, 1.0]);
                for i in 0..nt {
                    r[9 + i] = 0.1 + 0.15 * g.g();
                }
                r[14] = if g.g() < 0.25 { 3.0 } else { -1.0 };
                r[15] = xth;
                sp.push(r);
            }
        }
    }
    scripts.push(("d-spec".into(), vec![Batch { f: 3, recs: sp, sweep: None }]));

    // d-draw
    let mut dr = Vec::new();
    for j in 1..=5u32 {
        let rho = ((g.g() * 64.0) as i64).min(63);
        for plant in 0..2 {
            dr.push(Batch { f: 4, recs: vec![rec(&[rho as f64, j as f64, 0.2 + 0.6 * g.g(), 0.0, 1.0, plant as f64])], sweep: Some(("idx", 3, 0, 1024)) });
        }
    }
    scripts.push(("d-draw".into(), dr));

    // refuse
    let rf = vec![
        (2u32, rec(&[6.0, 3.0, 0.0, 0.0, 0.0, 10.0])), // j > 5
        (2, rec(&[2.0, 2.0, 0.0, 0.0, 0.0, 10.0])),    // base 2
        (2, rec(&[2.0, 3.0, 0.0, 0.0, 0.0, 21.0])),    // b > 20
        (1, rec(&[3.0, 0.0, 0.0, 0.0, 0.0])),          // r > 2
        (1, rec(&[0.0, 64.0, 0.0, 0.0, 0.0])),         // a sine argument at 64
        // spec's lattice W-SHARP, sin(b k n_a / 2) unreduced (ruling 3's domain line): tier 1 (b = 3) along an axis at k = 43,
        // the argument 64.5, refused; at k = 42, 63.0, read (the edge's two sides)
        (3, { let mut r = rec(&[0.0, 0.0, 43.0, 1.0, 0.0, 0.0, 1.0, 1.0, 1.0, 0.2]); r[14] = -1.0; r[15] = xth; r }),
        (3, { let mut r = rec(&[0.0, 0.0, 42.0, 1.0, 0.0, 0.0, 1.0, 1.0, 1.0, 0.2]); r[14] = -1.0; r[15] = xth; r }),
    ];
    scripts.push(("refuse".into(), rf.into_iter().map(|(f, r)| Batch { f, recs: vec![r], sweep: None }).collect()));

    let mut first = true;
    for (name, b) in &scripts {
        if !first {
            out.push(',');
        }
        first = false;
        write_batches(&mut out, name, b, &ev);
    }
    out.push_str("],\"exports\":[");
    let mut ex = Vec::new();
    for n in [4usize, 6] {
        let coh = rd::coherent(&tabs.ktab[0], n);
        let vals: Vec<f64> = coh.iter().flat_map(|m| (0..2).flat_map(move |i| (0..2).flat_map(move |j| [m[i][j].0, m[i][j].1]))).collect();
        ex.push(format!("{{\"op\":\"coh\",\"n\":{n},\"digest\":\"{:016x}\"}}", wc::fnv(vals)));
        for l in [3i64, 9, 27] {
            ex.push(format!("{{\"op\":\"pctl\",\"n\":{n},\"l\":{l},\"out\":{}}}", hx(rd::p_ctl(&coh, n, l))));
        }
    }
    let coh1 = rd::coherent(&tabs.ktab[0], 1);
    ex.push(format!("{{\"op\":\"pctl\",\"n\":1,\"l\":3,\"out\":{}}}", hx(rd::p_ctl(&coh1, 1, 3))));
    out.push_str(&ex.join(","));
    out.push_str("]}");
    std::fs::write(&path, out).expect("write pins");
    println!("pind: wrote {path}");
}
