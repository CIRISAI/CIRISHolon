//! Lane GW's referee gates (`engine/kernel/SPEC_GOLDWORM.md` section 11), step 1: GW2, GW-RD, GW-SM's referee half, the paper
//! checks of GWP1 and GWP4 (section 19), and the counts of GWP3, GWP3b, GWP10, GWP12 and GWP12r, printed for step 1's commit.
//! Every gate prints every row and every red row. Exit 1 if any gate is red.
//!
//! Plants compiled in by `GW_PLANT` (`goldworm.rs`): `GWP13` must turn GW2 red; `GWP12r` must turn GW-RD red.

use holon_kernel_ref::goldworm::*;
use holon_unify::splitmix::{at, mix, GAMMA};
use trace_engine::{self as te, Engine, D};

fn hex(v: &[f32]) -> String {
    v.iter().map(|x| format!("{:08x}", x.to_bits())).collect::<Vec<_>>().join(" ")
}

fn main() {
    sha256_self_test();
    println!("referee plant: {}", PLANT.unwrap_or("none"));
    let mut red: Vec<&str> = vec![];

    // ---------------------------------------------------------------- GW-SM, the referee half
    let mut sm_bad = 0usize;
    let v1 = at(0, 1);
    let v2 = at(0, 2);
    println!("GW-SM row: at(0, 1) = {v1:016x} (published 0xE220A8397B1DCDAF): {}", if v1 == 0xE220_A839_7B1D_CDAF { "equal" } else { "RED" });
    println!("GW-SM row: at(0, 2) = {v2:016x} (published 0x6E789E6AA1B965F4): {}", if v2 == 0x6E78_9E6A_A1B9_65F4 { "equal" } else { "RED" });
    if v1 != 0xE220_A839_7B1D_CDAF || v2 != 0x6E78_9E6A_A1B9_65F4 || mix(GAMMA) != v1 {
        sm_bad += 1;
    }
    let mut keys = 0usize;
    let mut key_bad = 0usize;
    for l in 0..6 {
        for side in 0..2u64 {
            for n in 0..768 {
                for j in 0..4u64 {
                    let k = key(l, side, n, j);
                    keys += 1;
                    if at(k, 1) != te::splitmix(k) {
                        key_bad += 1;
                        println!("GW-SM RED row: key {k:016x}: at(key, 1) = {:016x}, splitmix = {:016x}", at(k, 1), te::splitmix(k));
                    }
                }
            }
        }
    }
    println!("GW-SM row: at(key, 1) against lib.rs's splitmix(key) on every gw-hash key: {key_bad} of {keys} differ");
    sm_bad += key_bad;
    let sm = if sm_bad == 0 { "EXACT" } else { "RED" };
    println!("GW-SM (referee half) {sm}");
    if sm_bad != 0 {
        red.push("GW-SM");
    }

    // ---------------------------------------------------------------- the paper checks (section 19)
    let mut neg = 0usize;
    let mut gwp1_changed = 0usize;
    for l in 0..6 {
        for side in 0..2u64 {
            for n in 0..768 {
                for j in 0..4u64 {
                    let k = key(l, side, n, j);
                    let (h, hp) = (te::splitmix(k), splitmix_gwp1(k));
                    if h >> 63 != 0 {
                        neg += 1;
                    }
                    if h % 192 != hp % 192 || (h >> 63) != (hp >> 63) {
                        gwp1_changed += 1;
                    }
                }
            }
        }
    }
    println!("paper GWP1: {gwp1_changed} of 36864 terms change atom or sign (section 19: 36,782)");
    println!("paper GWP4: {neg} of 36864 terms carry a minus sign (section 19: 18,374)");
    for (l, side, n) in [(0usize, 0u64, 0usize), (0, 1, 0), (5, 1, 767)] {
        let t: Vec<String> = (0..4u64)
            .map(|j| {
                let h = te::splitmix(key(l, side, n, j));
                format!("{}{}", if h >> 63 != 0 { "-" } else { "+" }, h % 192)
            })
            .collect();
        println!("paper unit ({l}, {side}, {n}): {}", t.join(" "));
    }

    // ---------------------------------------------------------------- GW2 and GW-RD's first half
    let seqs = sequences();
    let mut gw2_bad = 0usize;
    let mut gw2_total = 0usize;
    let mut rd_bad = 0usize;
    let mut rd_total = 0usize;
    for (cname, q, atoms) in CORES {
        let core = synthetic_core(q, atoms);
        println!("core {cname}: q {q}, atoms {atoms}, {} floats, sha256 {}", core.len(), sha256(&core_bytes(&core)));
        for (sname, ops) in &seqs {
            let mut eng = Engine::new(core.clone(), q, atoms);
            let mut st = StepStates::new(core.clone(), q, atoms, Var::Plain);
            let rd_run = (cname == "S32" || cname == "S64") && *sname == "T2";
            let (mut bad, mut total, mut first) = (0usize, 0usize, None);
            let (mut rbad, mut rtotal) = (0usize, 0usize);
            for (i, op) in ops.iter().enumerate() {
                match op {
                    Op::Reset => {
                        eng.reset();
                        st.reset();
                    }
                    Op::Step(b) => {
                        eng.step(*b);
                        st.step(*b);
                        for c in 0..256 {
                            total += 1;
                            if eng.logits[c].to_bits() != st.logits[c].to_bits() {
                                bad += 1;
                                first.get_or_insert((i, c));
                            }
                        }
                        if rd_run {
                            for (x, wi, bi) in st.norm_inputs() {
                                rtotal += 1;
                                let a = te::ln(&x, st.tensor(wi), st.tensor(bi));
                                let r = ln_via_read(&x, st.tensor(wi), st.tensor(bi));
                                if a.iter().zip(&r).any(|(u, v)| u.to_bits() != v.to_bits()) {
                                    rbad += 1;
                                }
                            }
                        }
                    }
                }
            }
            println!(
                "GW2 row {cname}/{sname}: {bad} of {total} logits differ{}",
                first.map(|(i, c)| format!(" (first: op {i}, logit {c})")).unwrap_or_default()
            );
            if bad != 0 {
                println!("GW2 RED row {cname}/{sname}");
            }
            gw2_bad += bad;
            gw2_total += total;
            if rd_run {
                println!("GW-RD row (a) {cname}/{sname}: {rbad} of {rtotal} norm inputs where the norm on the read differs from lib.rs's ln");
                if rbad != 0 {
                    println!("GW-RD RED row (a) {cname}/{sname}");
                }
                rd_bad += rbad;
                rd_total += rtotal;
            }
        }
    }
    let gw2 = if gw2_bad == 0 { "EXACT" } else { "RED" };
    println!("GW2 {gw2}: {gw2_bad} of {gw2_total} logits differ (Gw::step_states against Engine::step, 4 cores x T1..T4)");
    if gw2_bad != 0 {
        red.push("GW2");
    }

    // ---------------------------------------------------------------- GW-RD's second half: width 3, f64, against read_vec
    let (mut i, mut taken, mut drawn, mut wbad) = (0u64, 0usize, 0usize, 0usize);
    while taken < 4096 {
        let v = [draw_unit_f64(i), draw_unit_f64(i + 1), draw_unit_f64(i + 2)];
        let f = [draw_unit_f64(i + 3), draw_unit_f64(i + 4), draw_unit_f64(i + 5)];
        let e = draw_keep(i + 6) as f64;
        i += 7;
        drawn += 1;
        let vv = {
            let mut s = 0f64;
            for k in 0..3 {
                s += v[k] * v[k];
            }
            s
        };
        if vv == 0.0 {
            continue;
        }
        let r = vv.sqrt();
        let n = [v[0] / r, v[1] / r, v[2] / r];
        let nn = {
            let mut s = 0f64;
            for k in 0..3 {
                s += n[k] * n[k];
            }
            s
        };
        if nn != 1.0 || (0..3).any(|k| n[k] * f[k] == 0.0) {
            continue;
        }
        taken += 1;
        let (out, _) = read_axis_f64(&f, &n, e);
        let mut g = f;
        holon_closure::one_read::inline_read_vec(&mut g, &n, e);
        if (0..3).any(|k| out[k].to_bits() != g[k].to_bits()) {
            wbad += 1;
            if wbad <= 5 {
                println!("GW-RD RED row (b): f {f:?} n {n:?} e {e}: read_axis {out:?}, read_vec {g:?}");
            }
        }
    }
    println!("GW-RD row (b): read_axis_f64 against held_reads::read_vec at width 3: {wbad} of {taken} axes differ ({drawn} drawn, {} rejected)", drawn - taken);
    rd_bad += wbad;
    let gwrd = if rd_bad == 0 { "EXACT" } else { "RED" };
    println!("GW-RD {gwrd}: {rd_bad} red of {} (13 norms x 256 steps x 2 cores, and 4096 axes)", rd_total + taken);
    if rd_bad != 0 {
        red.push("GW-RD");
    }

    // ---------------------------------------------------------------- the plants' counts (printed, committed with step 1)
    let core = synthetic_core(32, 192);
    let mut plain = StepStates::new(core.clone(), 32, 192, Var::Plain);
    plain.step(0);
    for (name, var) in [("GWP3", Var::Gwp3), ("GWP3b", Var::Gwp3b), ("GWP10", Var::Gwp10), ("GWP12", Var::Gwp12)] {
        let mut p = StepStates::new(core.clone(), 32, 192, var);
        p.step(0);
        let changed = (0..256).filter(|&c| p.logits[c].to_bits() != plain.logits[c].to_bits()).count();
        println!("count {name}: {changed} of 256 S32/T1 step-0 logits change");
    }
    let means = plain.norm_inputs();
    let changed_means = means.iter().filter(|(x, _, _)| mean_form(x, true).to_bits() != mean_form(x, false).to_bits()).count();
    println!("count GWP12, GWP12r: {changed_means} of 13 S32/T1 step-0 norm means change (the read normalised against lib.rs's m)");
    let mut lib_m_equal = 0usize;
    for (x, _, _) in &means {
        let mut m = 0f32;
        for a in x {
            m += a;
        }
        m /= D as f32;
        if m.to_bits() == mean_form(x, false).to_bits() {
            lib_m_equal += 1;
        }
    }
    println!("check: the read's along part equals lib.rs's m on {lib_m_equal} of 13 step-0 norm inputs");
    let (mut codes, mut code_changed) = (0usize, 0usize);
    for l in 0..6 {
        for side in 0..2u64 {
            let pool = plain.tensor(4 + 12 * l + 10 + side as usize).to_vec();
            for n in 0..768 {
                codes += 1;
                let a = code_form(&pool, 32, 192, l, side, n, [0, 1, 2, 3], te::splitmix);
                let b = code_form(&pool, 32, 192, l, side, n, [3, 2, 1, 0], te::splitmix);
                if a.iter().zip(&b).any(|(u, v)| u.to_bits() != v.to_bits()) {
                    code_changed += 1;
                }
            }
        }
    }
    println!("count GWP3b: {code_changed} of {codes} S32 codes change with the term order 3, 2, 1, 0");
    let e0 = Engine::new(core.clone(), 32, 192);
    let mut cmis = 0usize;
    for l in 0..6 {
        for side in 0..2u64 {
            let pool = plain.tensor(4 + 12 * l + 10 + side as usize).to_vec();
            for n in 0..768 {
                let mut o = vec![0f32; 32];
                e0.trace(&pool, l, side, n, &mut o);
                let a = code_form(&pool, 32, 192, l, side, n, [0, 1, 2, 3], te::splitmix);
                if a.iter().zip(&o).any(|(u, v)| u.to_bits() != v.to_bits()) {
                    cmis += 1;
                }
            }
        }
    }
    println!("check: code_form in lib.rs's order equals Engine::trace on {} of {codes} S32 codes", codes - cmis);
    println!("unit (0, 0, 0) on S32: {}", hex(&code_form(plain.tensor(14), 32, 192, 0, 0, 0, [0, 1, 2, 3], te::splitmix)[..4]));

    if red.is_empty() {
        println!("step 1 referee gates: GW-SM (referee half) EXACT, GW2 EXACT, GW-RD EXACT");
    } else {
        println!("step 1 referee gates RED: {red:?}");
        std::process::exit(1);
    }
}
