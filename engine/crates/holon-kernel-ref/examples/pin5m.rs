//! Writes S5m's pins (SPEC_S5 Amendments 21 and 22): `engine/kernel/pins5m.json`, the scripts `refuse6`,
//! `fence5m`, `lone5`, `free5`, `free6`, `floor6`, `rest5(p)`, `mesh6(p)`, `walk6` and `far6(p)` run on the
//! referee's `Mirror` (`holon_kernel_ref::water5`, `water5m`). The shape of the pins is
//! `kernel/PINS5M_SHAPE.md`.
//!
//! ```text
//! cargo run --release -p holon-kernel-ref --example pin5m            # pins5m.json, and the readings printed
//! cargo run --release -p holon-kernel-ref --example pin5m -- --print # the readings printed, nothing written
//! ```
//!
//! CONST5, SCENE0 and SCENE1 are read back from `src_s5/9a_table5.wat`, which `pin5` writes. Like `pin5`, it
//! refuses to run without `--release`.

use holon_kernel_ref::water5::*;
use holon_kernel_ref::water5m::*;
use holon_kernel_ref::water5r::{run_free5, temp5r, Free5, FRAMES5R};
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

fn mesh_json(m: &MeshRead) -> String {
    format!(
        "{{\"skip_shadow\":{},\"visited\":{},\"walk_miss\":{},\"rest_moved\":{},\"ret_neq\":{},\"reach_fine\":{},\"reach_pair\":{},\"reach_passes\":{}}}",
        m.skip_shadow, m.visited, m.walk_miss, m.rest_moved, m.ret_neq, h(m.reach_fine), h(m.reach_pair), m.reach_passes
    )
}

fn fence_json(f: &Fence5m) -> String {
    let recs = join(
        f.recs
            .iter()
            .map(|q| {
                let r = &q.rec;
                format!(
                    "{{\"ret\":{},\"n\":{},\"live\":{},\"init_refusals\":{},\"refusals\":{},\"across\":{},\"fine\":{},\"skip\":{},\"transitions\":{},\"ledger_count\":{},\"state\":{},\"marks\":{},\"count\":{},\"f5\":{},\"rule\":{},\"work\":{},\"ground\":[{},{},{}],\"guard\":{}}}",
                    r.ret, r.n, r.live, r.init_refusals, r.refusals, r.across, r.fine, r.skip, r.transitions, r.ledger_count, hd(r.state), hd(r.marks), r.count, hd(r.f5), q.rule, h(q.work),
                    h(q.ground[0]), h(q.ground[1]), h(q.ground[2]), h(q.guard)
                )
            })
            .collect(),
    );
    format!(
        "{{\"set_ret\":{},\"guard_refused\":{},\"guard_ret\":{},\"recs\":[{}],\"ledger\":{},\"f5\":{},\"work\":{},\"bound\":{},\"referee\":{{\"terms\":{},\"mesh\":{}}}}}",
        f.set_ret, f.guard_refused, f.guard_ret, recs, hex_bytes(&f.ledger), hd(f.f5), h(f.work), h(f.bound), rescue_json(&f.rescue), mesh_json(&f.mesh)
    )
}

fn free_json(ret: i32, u: &Free5) -> String {
    format!(
        "{{\"ret\":{},\"states\":[{}],\"wander\":{},\"ekin\":{},\"epot\":{},\"energy\":[{}]}}",
        ret,
        join(u.states.iter().map(|&d| hd(d)).collect()),
        h(u.wander),
        h(u.ekin),
        h(u.epot),
        join(u.energy.iter().map(|&x| h(x)).collect())
    )
}

fn step_cols(v: &[MStep]) -> String {
    format!(
        "{{\"state\":[{}],\"transitions\":[{}],\"outside\":[{}],\"work\":[{}],\"fine\":[{}],\"gx\":[{}],\"gy\":[{}],\"gz\":[{}]}}",
        join(v.iter().map(|w| hd(w.state)).collect()),
        join(v.iter().map(|w| w.transitions.to_string()).collect()),
        join(v.iter().map(|w| hd(w.outside)).collect()),
        join(v.iter().map(|w| h(w.work)).collect()),
        join(v.iter().map(|w| w.fine.to_string()).collect()),
        join(v.iter().map(|w| h(w.ground[0])).collect()),
        join(v.iter().map(|w| h(w.ground[1])).collect()),
        join(v.iter().map(|w| h(w.ground[2])).collect())
    )
}

fn run_json(r: &Mesh5, r0: &[f64]) -> String {
    let col_h = |g: &dyn Fn(&MFrame) -> f64| join(r.frames.iter().map(|f| h(g(f))).collect());
    let col_d = |g: &dyn Fn(&MFrame) -> u64| join(r.frames.iter().map(|f| hd(g(f))).collect());
    let col_i = |g: &dyn Fn(&MFrame) -> i64| join(r.frames.iter().map(|f| g(f).to_string()).collect());
    let frames = format!(
        "{{\"state\":[{}],\"rows\":[{}],\"fnv\":[{}],\"work\":[{}],\"wander\":[{}],\"fine\":[{}],\"skip\":[{}],\"transitions\":[{}],\"refusals\":[{}],\"across\":[{}],\"live\":[{}],\"maxdeg\":[{}],\"marks\":[{}],\"count\":[{}],\"fu\":[{}],\"uu\":[{}],\"ratio\":[{}],\"gx\":[{}],\"gy\":[{}],\"gz\":[{}],\"outside\":[{}]}}",
        col_d(&|f| f.base.state),
        col_i(&|f| f.base.rows as i64),
        col_d(&|f| f.base.rows_fnv),
        col_h(&|f| f.base.work),
        col_h(&|f| f.base.wander),
        col_i(&|f| f.base.fine),
        col_i(&|f| f.base.skip),
        col_i(&|f| f.base.transitions),
        col_i(&|f| f.base.refusals as i64),
        col_i(&|f| f.base.across as i64),
        col_i(&|f| f.base.live as i64),
        col_i(&|f| f.base.maxdeg as i64),
        col_d(&|f| f.base.marks),
        col_i(&|f| f.base.count as i64),
        col_h(&|f| f.base.fu),
        col_h(&|f| f.base.uu),
        col_h(&|f| f.base.ratio),
        col_h(&|f| f.ground[0]),
        col_h(&|f| f.ground[1]),
        col_h(&|f| f.ground[2]),
        col_d(&|f| f.outside)
    );
    let m = means5m(r);
    let referee = format!(
        "{{\"true0\":{},\"true\":[{}],\"true_end\":{},\"energy_end\":{},\"coarse\":[{}],\"t_fine\":{},\"t_true\":{},\"inside\":{},\"cc\":{},\"cf\":{},\"ff\":{},\"fine_mean\":{},\"fine_most\":{},\"touched_mean\":{},\"touched_most\":{},\"ever_fine\":{},\"dp_max\":[{},{},{}],\"mesh\":{},\"terms\":{}}}",
        h(r.true0),
        col_h(&|f| f.base.true_e),
        h(r.true_end),
        h(r.energy_end),
        col_i(&|f| f.base.coarse as i64),
        h(m.t_fine),
        h(m.t_true),
        h(m.inside),
        h(m.cc),
        h(m.cf),
        h(m.ff),
        h(m.fine_mean),
        m.fine_most,
        h(m.touched_mean),
        m.touched_most,
        r.ever_fine,
        h(r.dp_max[0]),
        h(r.dp_max[1]),
        h(r.dp_max[2]),
        mesh_json(&r.mesh),
        rescue_json(&r.rescue)
    );
    format!(
        "{{\"name\":\"{}\",\"scene\":{},\"p\":{},\"rule\":{},\"init_ret\":{},\"set_ret\":{},\"guard_ret\":{},\"guard\":{},\"cz\":{},\"centre\":[{},{}],\"half\":{},\"S\":[{}],\"halt\":{},\"frames\":{},\"ratio0\":[{}],\"far_reach\":{},\"far_count\":{},\"far_fnv\":{},\"window_coarse\":{},\"window\":{},\"window_rows\":{},\"window_fnv\":{},\"last\":{},\"last_coarse\":{},\"last_rows\":{},\"last_fnv\":{},\"work\":{},\"work_sum\":{},\"bound\":{},\"referee\":{}}}",
        r.cfg.name(), r.cfg.scene, r.cfg.p, r.cfg.rule, r.init_ret, r.set_ret, r.guard_ret, h(r.guard), h(r.cz), h(r.centre[0]), h(r.centre[1]), h(r.half),
        join(r.s.iter().map(|x| x.to_string()).collect()),
        r.halt.map(|x| x as i64).unwrap_or(-1),
        frames,
        join(r0.iter().map(|&x| h(x)).collect()),
        h(r.far_reach), r.far_count, hd(r.far_fnv),
        r.window_coarse,
        step_cols(&r.window),
        r.window_rows, hd(r.window_fnv),
        step_cols(std::slice::from_ref(&r.last)),
        r.last_coarse, r.last_rows, hd(r.last_fnv), h(r.work), h(r.work_sum), h(r.bound), referee
    )
}

fn first_at_one(r: &[f64]) -> String {
    match r.iter().position(|&x| x >= 1.0) {
        Some(k) => format!("{}", k + 1),
        None => "none".to_string(),
    }
}

fn print_terms(name: &str, work: f64, bound: f64, r: &Rescue, m: &MeshRead) {
    println!(
        "  {name}: |m_work| {:.3e} against B {:.3e} kJ/mol (b_ret {:.3e}, cutoff {:.3e}, rows {:.3e}); X {:.3} A; In {} Out {} returned {}; sum|u_in - u_out| {:.3e}, largest {:.3e}; nearest {:.4} A; longest {} steps",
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
        r.near_min,
        r.t_max
    );
    println!(
        "  {name}: counts: over its bar {}, image moved {}, delta over 2^-31 {}, no record or held {} (over {}), velocities split {}; rule 3: sites at rest moved {}, returned pairs with u_in != u_out {}, pairs visited {} (with no molecule fine now or before: {}), skips in the shadow {}",
        r.over_bar, r.shift_moved, r.delta_over, r.unmatched, r.unmatched_over, r.vel_split, m.rest_moved, m.ret_neq, m.visited, m.walk_miss, m.skip_shadow
    );
}

fn print_fence(name: &str, f: &Fence5m) {
    let last = &f.recs[f.recs.len() - 1];
    println!(
        "  {name}: m_set_rule {}; m_set_guard {} before the rule, {} after; refusals {:?}; across {}, live {}, transitions {}, fine {}, skip {}; rows {}",
        f.set_ret,
        f.guard_refused,
        f.guard_ret,
        f.recs.iter().map(|q| q.rec.refusals).collect::<Vec<_>>(),
        last.rec.across,
        last.rec.live,
        last.rec.transitions,
        last.rec.fine,
        last.rec.skip,
        f.ledger.len() / 32
    );
    println!("  {name}: m_ground after each call: {:?}", f.recs.iter().map(|q| format!("({:+.6e}, {:+.6e}, {:+.6e})", q.ground[0], q.ground[1], q.ground[2])).collect::<Vec<_>>());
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
    print_terms(name, f.work, f.bound, &f.rescue, &f.mesh);
}

fn print_run(r: &Mesh5, r0: Option<&[f64]>) {
    let name = r.cfg.name();
    let x = match r.halt {
        Some(x) => {
            println!("  {name}: HALTS in frame {x}");
            return;
        }
        None => r,
    };
    let ratio: Vec<f64> = x.frames.iter().map(|f| f.base.ratio).collect();
    let at = |v: &[f64]| [16usize, 32, 64, 128, 256, 512].iter().map(|&k| format!("{:.4}", v[k - 1])).collect::<Vec<_>>().join(", ");
    let last = &x.frames[FRAMES5R - 1].base;
    let m = means5m(x);
    let te: Vec<f64> = x.frames.iter().map(|f| f.base.true_e - x.true0).collect();
    let (lo, hi) = te.iter().fold((f64::INFINITY, f64::NEG_INFINITY), |(a, b), &v| (a.min(v), b.max(v)));
    println!("  {name}: 512 frames, no halt; |S| {}; ratio at 16, 32, 64, 128, 256, 512: {}; first at 1.0: frame {}", x.s.len(), at(&ratio), first_at_one(&ratio));
    if let Some(r0) = r0 {
        println!("  {name}: floor ratio at the same frames: {}; first at 1.0: frame {}", at(r0), first_at_one(r0));
    }
    println!(
        "  {name}: guard {:.6} A; fine molecules over frames 4 to 512: mean {:.1}, most {}; coarse molecules with a pair evaluated: mean {:.1}, most {}; ever fine after frame 3: {}; share of pairs not visited {:.4}",
        x.guard,
        m.fine_mean,
        m.fine_most,
        m.touched_mean,
        m.touched_most,
        x.ever_fine,
        (x.mesh.skip_shadow as f64) / ((x.mesh.skip_shadow as f64) + (x.mesh.visited as f64))
    );
    println!(
        "  {name}: reach over {} passes from frame 17: fine oxygen {:.3} A, oxygen in an evaluated pair {:.3} A, against the far set's {:.3} A; far set {} molecules",
        x.mesh.reach_passes, x.mesh.reach_fine, x.mesh.reach_pair, x.far_reach, x.far_count
    );
    println!(
        "  {name}: transitions {}; wander {:.6}; true energy change at 512 frames {:+.6} (least {:+.6}, most {:+.6}); after the box opens: true {:+.6}, epot + ekin {:+.6}",
        last.transitions,
        last.wander,
        te[FRAMES5R - 1],
        lo,
        hi,
        x.true_end - x.true0,
        x.energy_end - x.true0
    );
    println!(
        "  {name}: fine T {:.2} K, T of the true kinetic energy {:.2} K, molecules inside {:.1}; smallest O-O: coarse-coarse {:.3}, coarse-fine {:.3}, fine-fine {:.3} A; coarse before the 64 steps {}; rows in them {}, after the opening {}; coarse at the end {}",
        m.t_fine, m.t_true, m.inside, m.cc, m.cf, m.ff, x.window_coarse, x.window_rows, x.last_rows, x.last_coarse
    );
    let g = x.frames[FRAMES5R - 1].ground;
    println!(
        "  {name}: the ground's impulse after 512 frames ({:+.6e}, {:+.6e}, {:+.6e}) kJ/mol/A ps; largest change of sum(mass V5) + ACCEL jg5: x {:.3e}, y {:.3e}, z {:.3e}",
        g[0], g[1], g[2], x.dp_max[0], x.dp_max[1], x.dp_max[2]
    );
    println!("  {name}: m_work {:.6e} against the drained rows' sum {:.6e} (equal by bits: {})", x.work, x.work_sum, x.work.to_bits() == x.work_sum.to_bits());
    print_terms(&name, x.work, x.bound, &x.rescue, &x.mesh);
}

fn main() {
    if cfg!(debug_assertions) {
        eprintln!("pin5m: the tables are the --release build's (SPEC_S5 section 1, Amendment 2 item 3); run with --release");
        std::process::exit(2);
    }
    let write = match std::env::args().nth(1).as_deref() {
        None => true,
        Some("--print") => false,
        Some(other) => {
            eprintln!("pin5m: unknown argument {other:?} (none or `--print`)");
            std::process::exit(2);
        }
    };
    std::thread::Builder::new()
        .stack_size(256 << 20)
        .spawn(move || {
            let t = table();
            let clock = std::time::Instant::now();
            let refuse = [run_refuse6(&t, false), run_refuse6(&t, true)];
            let fence = run_fence5m(&t, false);
            let lone = run_lone5(&t, false);
            let free5 = run_free5(&t, false);
            let (ret6, free6) = run_free6(&t, false);
            let (ret6f, floor6) = run_free6(&t, true);
            let rest: Vec<Mesh5> = [1, 2].iter().map(|&p| run_mesh(&t, &MeshCfg::rest5(p, false), &free5)).collect();
            let mesh: Vec<Mesh5> = [1, 2].iter().map(|&p| run_mesh(&t, &MeshCfg::mesh6(p), &free6)).collect();
            let walk = run_mesh(&t, &MeshCfg::walk6(), &free6);
            let far: Vec<Mesh5> = [1, 2].iter().map(|&p| run_mesh(&t, &MeshCfg::far6(p), &free6)).collect();
            println!("pin5m: the scripts on Mirror, {:.1} s", clock.elapsed().as_secs_f64());
            println!("  refuse6 (return, m_n, m_init_refusals): S {:?}; M {:?}", refuse[0], refuse[1]);
            print_fence("fence5m", &fence);
            print_fence("lone5", &lone);
            println!("  free5: wander {:.6}; energy change {:+.6}; temperature over frames 17 to 512 {:.2} K", free5.wander, free5.energy[FRAMES5R] - free5.energy[0], temp5r(&free5));
            println!("  free6: m_init_m {}; wander {:.6}; energy {:.6} at the start, change {:+.6}; temperature over frames 17 to 512 {:.2} K", ret6, free6.wander, free6.energy[0], free6.energy[FRAMES5R] - free6.energy[0], temp5r(&free6));
            println!("  floor6: m_init_m {}; wander {:.6}; energy change {:+.6}; temperature over frames 17 to 512 {:.2} K", ret6f, floor6.wander, floor6.energy[FRAMES5R] - floor6.energy[0], temp5r(&floor6));
            for r in &rest {
                print_run(r, None);
            }
            let mut r0s: Vec<Vec<f64>> = Vec::new();
            for r in mesh.iter().chain(std::iter::once(&walk)).chain(far.iter()) {
                let r0 = ratio0(&free6, &floor6, &r.s);
                print_run(r, Some(&r0));
                r0s.push(r0);
            }
            for p in 0..2 {
                if rest[p].halt.is_none() && mesh[p].halt.is_none() {
                    let (a, b) = (mesh[p].frames[15].base.ratio, rest[p].frames[15].base.ratio);
                    println!("  position {}: mesh6 over rest5 at 16 frames: {:.4} / {:.4} = {:.4}", p + 1, a, b, a / b);
                }
            }
            if write {
                let mut json = String::with_capacity(4 << 20);
                let six: Vec<&Mesh5> = mesh.iter().chain(std::iter::once(&walk)).chain(far.iter()).collect();
                let _ = write!(
                    json,
                    "{{\"profile\":\"release\",\"refuse6\":{{\"S\":[{}],\"M\":[{}]}},\"fence5m\":{},\"lone5\":{},\"free5\":{},\"free6\":{},\"floor6\":{},\"rest5\":[{}],\"mesh6\":[{}],\"walk6\":{},\"far6\":[{}]}}\n",
                    join(refuse[0].iter().map(|&(a, b, c)| format!("[{a},{b},{c}]")).collect()),
                    join(refuse[1].iter().map(|&(a, b, c)| format!("[{a},{b},{c}]")).collect()),
                    fence_json(&fence),
                    fence_json(&lone),
                    free_json(1, &free5),
                    free_json(ret6, &free6),
                    free_json(ret6f, &floor6),
                    join(rest.iter().map(|r| run_json(r, &[])).collect()),
                    join(six[0..2].iter().zip(r0s[0..2].iter()).map(|(r, r0)| run_json(r, r0)).collect()),
                    run_json(six[2], &r0s[2]),
                    join(six[3..5].iter().zip(r0s[3..5].iter()).map(|(r, r0)| run_json(r, r0)).collect())
                );
                let path = concat!(env!("CARGO_MANIFEST_DIR"), "/../../kernel/pins5m.json");
                std::fs::write(path, &json).expect("write pins5m.json");
                println!("wrote {path} ({} bytes)", json.len());
            }
        })
        .expect("spawn")
        .join()
        .expect("pin5m");
}
