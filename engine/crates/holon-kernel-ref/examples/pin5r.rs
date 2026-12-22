//! Writes S5r's pins (SPEC_S5 Amendment 18): `engine/kernel/pins5r.json`, the scripts `fence5r(1)`, `fence5r(2)`,
//! `free5`, `floor5` and the four `rescue5(k, p)` run on the referee's `Mirror` (`holon_kernel_ref::water5`,
//! `water5r`). The shape of the pins is `kernel/PINS5R_SHAPE.md`.
//!
//! ```text
//! cargo run --release -p holon-kernel-ref --example pin5r            # pins5r.json, and the readings printed
//! cargo run --release -p holon-kernel-ref --example pin5r -- --print # the readings printed, nothing written
//! ```
//!
//! CONST5, SCENE0 and SCENE1 are read back from `src_s5/9a_table5.wat`, which `pin5` writes. Like `pin5`, it
//! refuses to run without `--release`.

use holon_kernel_ref::water5::*;
use holon_kernel_ref::water5r::*;
use std::fmt::Write as _;

fn h(x: f64) -> String {
    format!("\"0x{:016x}\"", x.to_bits())
}

fn hd(x: u64) -> String {
    format!("\"0x{:016x}\"", x)
}

fn hex_bytes(b: &[u8]) -> String {
    let mut s = String::with_capacity(2 + 2 * b.len());
    s.push('"');
    for v in b {
        let _ = write!(s, "{:02x}", v);
    }
    s.push('"');
    s
}

fn join(v: Vec<String>) -> String {
    v.join(",")
}

fn table() -> Table5 {
    let path = concat!(env!("CARGO_MANIFEST_DIR"), "/../../kernel/src_s5/9a_table5.wat");
    let text = std::fs::read_to_string(path).expect("src_s5/9a_table5.wat (pin5 writes it)");
    parse_table_wat(&text).expect("9a_table5.wat parses")
}

fn rescue_json(r: &Rescue) -> String {
    format!(
        "{{\"x\":{},\"n_in\":{},\"n_out\":{},\"ret_n\":{},\"ret_sum\":{},\"ret_max\":{},\"u_in_max\":{},\"near_min\":{},\"t_max\":{},\"delta_max\":{},\"over_bar\":{},\"shift_moved\":{},\"delta_over\":{},\"unmatched\":{},\"unmatched_over\":{},\"vel_split\":{},\"b_ret\":{},\"b_3\":{},\"b_k\":{},\"q_abs\":{},\"rows\":{}}}",
        h(r.x), r.n_in, r.n_out, r.ret_n, h(r.ret_sum), h(r.ret_max), h(r.u_in_max), h(r.near_min), r.t_max, h(r.delta_max),
        r.over_bar, r.shift_moved, r.delta_over, r.unmatched, r.unmatched_over, r.vel_split, h(r.b_ret), h(r.b_3), h(r.b_k), h(r.q_abs), r.rows
    )
}

fn fence_json(f: &Fence5r) -> String {
    let recs = join(
        f.recs
            .iter()
            .map(|q| {
                let r = &q.rec;
                format!(
                    "{{\"ret\":{},\"n\":{},\"live\":{},\"init_refusals\":{},\"refusals\":{},\"across\":{},\"fine\":{},\"skip\":{},\"transitions\":{},\"ledger_count\":{},\"state\":{},\"marks\":{},\"count\":{},\"f5\":{},\"rule\":{},\"work\":{}}}",
                    r.ret, r.n, r.live, r.init_refusals, r.refusals, r.across, r.fine, r.skip, r.transitions, r.ledger_count, hd(r.state), hd(r.marks), r.count, hd(r.f5), q.rule, h(q.work)
                )
            })
            .collect(),
    );
    format!(
        "{{\"k\":{},\"set_ret\":{},\"refused_ret\":{},\"recs\":[{}],\"ledger\":{},\"f5\":{},\"work\":{},\"bound\":{},\"referee\":{}}}",
        f.k, f.set_ret, f.refused_ret, recs, hex_bytes(&f.ledger), hd(f.f5), h(f.work), h(f.bound), rescue_json(&f.rescue)
    )
}

fn free_json(u: &Free5) -> String {
    format!(
        "{{\"states\":[{}],\"wander\":{},\"ekin\":{},\"epot\":{},\"energy\":[{}]}}",
        join(u.states.iter().map(|&d| hd(d)).collect()),
        h(u.wander),
        h(u.ekin),
        h(u.epot),
        join(u.energy.iter().map(|&x| h(x)).collect())
    )
}

fn rescue5_json(r: &Rescue5, r0: &[f64]) -> String {
    let col_h = |g: &dyn Fn(&RFrame) -> f64| join(r.frames.iter().map(|f| h(g(f))).collect());
    let col_d = |g: &dyn Fn(&RFrame) -> u64| join(r.frames.iter().map(|f| hd(g(f))).collect());
    let col_i = |g: &dyn Fn(&RFrame) -> i64| join(r.frames.iter().map(|f| g(f).to_string()).collect());
    let frames = format!(
        "{{\"state\":[{}],\"rows\":[{}],\"fnv\":[{}],\"work\":[{}],\"wander\":[{}],\"fine\":[{}],\"skip\":[{}],\"transitions\":[{}],\"refusals\":[{}],\"across\":[{}],\"live\":[{}],\"maxdeg\":[{}],\"marks\":[{}],\"count\":[{}],\"fu\":[{}],\"uu\":[{}],\"ratio\":[{}]}}",
        col_d(&|f| f.state),
        col_i(&|f| f.rows as i64),
        col_d(&|f| f.rows_fnv),
        col_h(&|f| f.work),
        col_h(&|f| f.wander),
        col_i(&|f| f.fine),
        col_i(&|f| f.skip),
        col_i(&|f| f.transitions),
        col_i(&|f| f.refusals as i64),
        col_i(&|f| f.across as i64),
        col_i(&|f| f.live as i64),
        col_i(&|f| f.maxdeg as i64),
        col_d(&|f| f.marks),
        col_i(&|f| f.count as i64),
        col_h(&|f| f.fu),
        col_h(&|f| f.uu),
        col_h(&|f| f.ratio)
    );
    let m = means5r(r);
    let referee = format!(
        "{{\"true0\":{},\"true\":[{}],\"true_end\":{},\"energy_end\":{},\"coarse\":[{}],\"t_fine\":{},\"t_true\":{},\"inside\":{},\"cc\":{},\"cf\":{},\"ff\":{},\"terms\":{}}}",
        h(r.true0),
        col_h(&|f| f.true_e),
        h(r.true_end),
        h(r.energy_end),
        col_i(&|f| f.coarse as i64),
        h(m.t_fine),
        h(m.t_true),
        h(m.inside),
        h(m.cc),
        h(m.cf),
        h(m.ff),
        rescue_json(&r.rescue)
    );
    format!(
        "{{\"k\":{},\"p\":{},\"set_ret\":{},\"cz\":{},\"centre\":[{},{}],\"half\":{},\"S\":[{}],\"halt\":{},\"frames\":{},\"ratio0\":[{}],\"window_coarse\":{},\"window\":{{\"state\":[{}],\"transitions\":[{}]}},\"window_rows\":{},\"window_fnv\":{},\"last_state\":{},\"last_coarse\":{},\"last_rows\":{},\"last_fnv\":{},\"work\":{},\"work_sum\":{},\"bound\":{},\"referee\":{}}}",
        r.k, r.p, r.set_ret, h(r.cz), h(r.centre[0]), h(r.centre[1]), h(r.half),
        join(r.s.iter().map(|x| x.to_string()).collect()),
        r.halt.map(|x| x as i64).unwrap_or(-1),
        frames,
        join(r0.iter().map(|&x| h(x)).collect()),
        r.window_coarse,
        join(r.window.iter().map(|&(d, _)| hd(d)).collect()),
        join(r.window.iter().map(|&(_, t)| t.to_string()).collect()),
        r.window_rows, hd(r.window_fnv), hd(r.last_state), r.last_coarse, r.last_rows, hd(r.last_fnv), h(r.work), h(r.work_sum), h(r.bound), referee
    )
}

fn first_at_one(r: &[f64]) -> String {
    match r.iter().position(|&x| x >= 1.0) {
        Some(k) => format!("{}", k + 1),
        None => "none".to_string(),
    }
}

fn print_terms(name: &str, work: f64, bound: f64, r: &Rescue) {
    println!(
        "  {name}: |m_work| {:.3e} against B {:.3e} kJ/mol (b_ret {:.3e}, cutoff {:.3e}, rows {:.3e}); X {:.3} A; In {} Out {} returned {}; sum|u_in - u_out| {:.3e}, largest {:.3e}; largest u_in {:.3}; nearest sites {:.3} A; t <= {}; delta <= {:.3e} A",
        work.abs(),
        bound,
        r.b_ret,
        ((r.n_in + r.n_out) as f64) * (2.0f64).powi(-50),
        (2.0f64).powi(-52) * (r.b_3 + r.b_k + ((r.rows as f64) * r.q_abs)),
        r.x,
        r.n_in,
        r.n_out,
        r.ret_n,
        r.ret_sum,
        r.ret_max,
        r.u_in_max,
        r.near_min,
        r.t_max,
        r.delta_max
    );
    println!(
        "  {name}: item 6's counts: over its bar {}, image moved {}, delta over 2^-31 {}, no record or held {} (over {}), velocities split {}",
        r.over_bar, r.shift_moved, r.delta_over, r.unmatched, r.unmatched_over, r.vel_split
    );
}

fn main() {
    if cfg!(debug_assertions) {
        eprintln!("pin5r: the tables are the --release build's (SPEC_S5 section 1, Amendment 2 item 3); run with --release");
        std::process::exit(2);
    }
    let write = match std::env::args().nth(1).as_deref() {
        None => true,
        Some("--print") => false,
        Some(other) => {
            eprintln!("pin5r: unknown argument {other:?} (none or `--print`)");
            std::process::exit(2);
        }
    };
    std::thread::Builder::new()
        .stack_size(256 << 20)
        .spawn(move || {
            let t = table();
            let clock = std::time::Instant::now();
            let fences = [run_fence5r(&t, 1), run_fence5r(&t, 2)];
            let free = run_free5(&t, false);
            let floor = run_free5(&t, true);
            let mut runs = Vec::new();
            for k in [1, 2] {
                for p in [1, 2] {
                    runs.push(run_rescue5(&t, k, p, &free));
                }
            }
            println!("pin5r: the scripts on Mirror, {:.1} s", clock.elapsed().as_secs_f64());
            for f in &fences {
                let name = format!("fence5r({})", f.k);
                let last = &f.recs[f.recs.len() - 1].rec;
                println!(
                    "  {name}: m_set_rule {} then {} under a frame; refusals {:?}; across {}, live {}, transitions {}, fine {}, skip {}; rows {}",
                    f.set_ret,
                    f.refused_ret,
                    f.recs[3..].iter().map(|q| q.rec.refusals).collect::<Vec<_>>(),
                    last.across,
                    last.live,
                    last.transitions,
                    last.fine,
                    last.skip,
                    f.ledger.len() / 32
                );
                for row in f.ledger.chunks(32) {
                    println!(
                        "    row: t {}, tier {}, dir {}, q {:+.13}, price {}",
                        i64::from_le_bytes(row[0..8].try_into().unwrap()),
                        i32::from_le_bytes(row[8..12].try_into().unwrap()),
                        i32::from_le_bytes(row[12..16].try_into().unwrap()),
                        f64::from_le_bytes(row[16..24].try_into().unwrap()),
                        f64::from_le_bytes(row[24..32].try_into().unwrap())
                    );
                }
                print_terms(&name, f.work, f.bound, &f.rescue);
            }
            println!("  free5: wander {:.6}; energy {:.6} at the start, {:.6} after 512 frames (change {:+.6}); temperature over frames 17 to 512 {:.2} K", free.wander, free.energy[0], free.energy[FRAMES5R], free.energy[FRAMES5R] - free.energy[0], temp5r(&free));
            println!("  floor5: wander {:.6}; energy change {:+.6}; temperature over frames 17 to 512 {:.2} K", floor.wander, floor.energy[FRAMES5R] - floor.energy[0], temp5r(&floor));
            let mut r0s = Vec::new();
            for r in &runs {
                let name = format!("rescue5({}, {})", r.k, r.p);
                let r0 = ratio0(&free, &floor, &r.s);
                match r.halt {
                    Some(x) => println!("  {name}: HALTS in frame {x}"),
                    None => {
                        let ratio: Vec<f64> = r.frames.iter().map(|f| f.ratio).collect();
                        let at = |v: &[f64]| [16usize, 32, 64, 128, 256, 512].iter().map(|&x| format!("{:.4}", v[x - 1])).collect::<Vec<_>>().join(", ");
                        let last = &r.frames[FRAMES5R - 1];
                        let m = means5r(r);
                        let te: Vec<f64> = r.frames.iter().map(|f| f.true_e - r.true0).collect();
                        let (lo, hi) = te.iter().fold((f64::INFINITY, f64::NEG_INFINITY), |(a, b), &x| (a.min(x), b.max(x)));
                        println!("  {name}: 512 frames, no halt; |S| {}; ratio at 16, 32, 64, 128, 256, 512: {}; first at 1.0: frame {}", r.s.len(), at(&ratio), first_at_one(&ratio));
                        println!("  {name}: floor ratio at the same frames: {}; first at 1.0: frame {}", at(&r0), first_at_one(&r0));
                        println!(
                            "  {name}: skipped share {:.4}; transitions {}; wander {:.6}; true energy change at 512 frames {:+.6} (least {:+.6}, most {:+.6}); after the frame opens: true {:+.6}, epot + ekin {:+.6}",
                            (last.skip as f64) / ((last.skip + last.fine) as f64),
                            last.transitions,
                            last.wander,
                            te[FRAMES5R - 1],
                            lo,
                            hi,
                            r.true_end - r.true0,
                            r.energy_end - r.true0
                        );
                        println!(
                            "  {name}: fine T {:.2} K, T of the true kinetic energy {:.2} K, molecules inside {:.1}; smallest O-O: coarse-coarse {:.3}, coarse-fine {:.3}, fine-fine {:.3} A; coarse molecules before the window {}; window rows {}, last rows {}, coarse at the end {}",
                            m.t_fine, m.t_true, m.inside, m.cc, m.cf, m.ff, r.window_coarse, r.window_rows, r.last_rows, r.last_coarse
                        );
                        println!("  {name}: m_work {:.6e} against the drained rows' sum {:.6e} (equal by bits: {})", r.work, r.work_sum, r.work.to_bits() == r.work_sum.to_bits());
                        print_terms(&name, r.work, r.bound, &r.rescue);
                    }
                }
                r0s.push(r0);
            }
            if write {
                let mut json = String::with_capacity(1 << 20);
                let _ = write!(
                    json,
                    "{{\"profile\":\"release\",\"fence5r\":[{}],\"free5\":{},\"floor5\":{},\"rescue5\":[{}]}}\n",
                    join(fences.iter().map(fence_json).collect()),
                    free_json(&free),
                    free_json(&floor),
                    join(runs.iter().zip(r0s.iter()).map(|(r, r0)| rescue5_json(r, r0)).collect())
                );
                let path = concat!(env!("CARGO_MANIFEST_DIR"), "/../../kernel/pins5r.json");
                std::fs::write(path, &json).expect("write pins5r.json");
                println!("wrote {path} ({} bytes)", json.len());
            }
        })
        .expect("spawn")
        .join()
        .expect("pin5r");
}
