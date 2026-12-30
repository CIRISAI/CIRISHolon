//! Writes `engine/kernel/pinsq1.json`: the scripts of `kernel/briefs/CHARGE.md` (Q8) run on the referee
//! (`src/charge.rs`), one record a call, and the second moments of FQ3. `PINSQ1_SHAPE.md` names the fields.
//! With `--print` it writes nothing and prints what part 5 and part 6 of the brief ask to be seen.
//! With `--time` it writes nothing and prints the referee's time for seven frames, for the gate's cost line.

use holon_kernel_ref::charge::{run, scripts, Call, Charge, Record, N3_SIXTEEN};

fn hex(v: u64) -> String {
    format!("\"0x{v:016x}\"")
}

fn record(r: &Record) -> String {
    format!(
        "[{},{},{},\"{}\",[{}],[{}],{},{},{}]",
        r.ret,
        r.w,
        r.res,
        r.emax,
        r.norms.iter().map(|n| format!("\"{n}\"")).collect::<Vec<_>>().join(","),
        r.dig_x.iter().map(|d| hex(*d)).collect::<Vec<_>>().join(","),
        hex(r.dig_k),
        hex(r.dig_e),
        r.gauss
    )
}

/// Field 0's second moment about 16 on each axis, at the end of a script.
fn moments(q: &Charge) -> [i128; 3] {
    [q.moment2(0, 0, 16), q.moment2(0, 1, 16), q.moment2(0, 2, 16)]
}

/// The mean time of seven `q_frame(0)`, each with one `q_gauss()`, after `lay`, in milliseconds.
fn time_frames(lay: &[Call]) -> f64 {
    let mut q = Charge::new();
    for c in lay {
        assert_eq!(c.apply(&mut q), 0);
    }
    let t = std::time::Instant::now();
    for _ in 0..7 {
        assert_eq!(q.frame(0), 0);
        assert_eq!(q.gauss(), 0);
    }
    t.elapsed().as_secs_f64() * 1e3 / 7.0
}

fn main() {
    let all = scripts();
    if std::env::args().any(|a| a == "--time") {
        let demo = &all.iter().find(|s| s.name == "demo").unwrap().calls[..5];
        let c = 16 + 32 * (16 + 32 * 16);
        let pair = [Call::Reset(32), Call::Lay(0, 3, c, 0), Call::Lay(1, -3, c, 0), Call::Rand(41)];
        let mut sixteen = vec![Call::Reset(32)];
        sixteen.extend((0..16).map(|i| Call::Lay(i as i32, N3_SIXTEEN[i], c, 0)));
        sixteen.push(Call::Rand(41));
        println!("referee ms a frame: demo {:.3} pair {:.3} sixteen {:.3}", time_frames(demo), time_frames(&pair), time_frames(&sixteen));
        return;
    }
    let print = std::env::args().any(|a| a == "--print");
    let mut out = String::from("{\n");
    let mut fq3: Vec<(String, [i128; 3])> = Vec::new();
    let mut count = 0;
    for sc in &all {
        let (q, recs) = run(&sc.calls);
        count += recs.len();
        if sc.name == "free" || sc.name == "flux" {
            fq3.push((sc.name.clone(), moments(&q)));
        }
        if print {
            let codes: Vec<String> = recs.iter().filter(|r| r.ret != 0).map(|r| r.ret.to_string()).collect();
            println!(
                "{:12} calls {:3}  side {:2}  W {:2}  RES {}  links with field {:6}  EMAX {:.2} units of 4^W  refused {}",
                sc.name,
                recs.len(),
                q.l,
                q.w,
                q.res,
                q.links_with_field(),
                q.emax as f64 / 4f64.powi(q.w as i32),
                codes.len()
            );
        }
        let lines: Vec<String> = recs.iter().map(record).collect();
        out.push_str(&format!("\"{}\":[\n{}\n],\n", sc.name, lines.join(",\n")));
    }
    let m: Vec<String> = fq3
        .iter()
        .map(|(n, v)| format!("\"{}\":[\"{}\",\"{}\",\"{}\"]", n, v[0], v[1], v[2]))
        .collect();
    out.push_str(&format!("\"fq3\":{{{}}}\n}}\n", m.join(",")));
    if print {
        let (free, flux) = (fq3[0].1, fq3[1].1);
        for a in 0..3 {
            println!("FQ3 axis {a}: flux {} over free {} = {:.6}", flux[a], free[a], flux[a] as f64 / free[a] as f64);
        }
        println!("{count} records");
        return;
    }
    let path = concat!(env!("CARGO_MANIFEST_DIR"), "/../../kernel/pinsq1.json");
    std::fs::write(path, out).expect("write pinsq1.json");
    println!("wrote {path} ({count} records)");
}
