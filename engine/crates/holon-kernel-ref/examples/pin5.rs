//! Writes `engine/kernel/src_s5/9a_table5.wat` (SPEC_S5 section 1: CONST5, SCENE0, SCENE1) and, run with no
//! argument, that file again and `engine/kernel/pins5.json`: the eight scripts of SPEC_S5 section 9 and gate M2's
//! calls run on the referee's `Mirror` (`holon_kernel_ref::water5`). The shape of `pins5.json` is
//! `kernel/PINS5_SHAPE.md`.
//!
//! ```text
//! cargo run --release -p holon-kernel-ref --example pin5 -- table   # the table only
//! cargo run --release -p holon-kernel-ref --example pin5            # the table and pins5.json
//! ```
//!
//! It refuses to run without `--release`: CONST5's four values are the record's expressions as the `--release`
//! build that wrote `data/water_slab.txt` evaluates them (SPEC_S5 section 1, Amendment 2 item 3). `sin` and `cos`
//! of the half angle and `powi` of `SIGMA/RC` are taken on constant operands, as `tip3p.rs:445` and `:308` take
//! them, so the build folds them as it folds the record's own; `rows5`'s `x6`, `x12` the same way on its own
//! constants (Amendment 2 item 5).

use holon_kernel_ref::nucleus3::fnv_bytes;
use holon_kernel_ref::water5::*;
use holon_render::tip3p::{HOH_DEG, RC, SIGMA};
use std::fmt::Write as _;

/// CONST5's four DECLARED values by the record's own expressions (`tip3p.rs:445`, `:308`).
fn const5_values() -> Const5Values {
    let half = (0.5 * HOH_DEG).to_radians();
    Const5Values { sinh: half.sin(), cosh: half.cos(), x6: (SIGMA / RC).powi(6), x12: (SIGMA / RC).powi(12) }
}

/// `rows5`'s `x6`, `x12`: `(σ/RC)^6`, `^12` with `σ = 3.0`, `RC = 5.5`, `powi` on constant operands.
fn rows5_x() -> (f64, f64) {
    const S: f64 = 3.0;
    const RC5: f64 = 5.5;
    ((S / RC5).powi(6), (S / RC5).powi(12))
}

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

fn slab_json(s: &Slab5) -> String {
    let steps = join(
        s.steps
            .iter()
            .map(|r| format!("{{\"ekin\":{},\"epot\":{},\"etest\":{},\"elf\":{}}}", h(r.ekin), h(r.epot), h(r.etest), h(r.elf)))
            .collect(),
    );
    let states = join(s.states.iter().map(|&d| hd(d)).collect());
    format!(
        "{{\"init_ret\":{},\"f5_init\":{},\"steps\":[{}],\"states\":[{}],\"end\":{{\"wander\":{},\"mom_peak\":{},\"mom_bound\":{},\"f5\":{},\"ledger_count\":{}}}}}",
        s.init_ret,
        hd(s.f5_init),
        steps,
        states,
        h(s.wander),
        h(s.mom_peak),
        h(s.mom_bound),
        hd(s.f5),
        s.ledger_count
    )
}

fn frame_json(r: &FrameRec) -> String {
    format!(
        "{{\"ret\":{},\"state\":{},\"ekin\":{},\"epot\":{},\"work\":{},\"elf\":{},\"wander\":{},\"fine\":{},\"skip\":{},\"transitions\":{},\"refusals\":{},\"across\":{},\"live\":{},\"maxdeg\":{},\"marks\":{},\"count\":{}}}",
        r.ret,
        hd(r.state),
        h(r.ekin),
        h(r.epot),
        h(r.work),
        h(r.elf),
        h(r.wander),
        r.fine,
        r.skip,
        r.transitions,
        r.refusals,
        r.across,
        r.live,
        r.maxdeg,
        hd(r.marks),
        r.count
    )
}

fn wall_json(w: &Wall5) -> String {
    let steps = join(
        w.steps
            .iter()
            .map(|s| format!("{{\"state\":{},\"epot\":{},\"ekin\":{},\"pz\":{}}}", hd(s.state), h(s.epot), h(s.ekin), h(s.pz)))
            .collect(),
    );
    format!(
        "{{\"init_ret\":{},\"f5_init\":{},\"epot0\":{},\"steps\":[{}],\"end\":{{\"f5\":{}}}}}",
        w.init_ret,
        hd(w.f5_init),
        h(w.epot0),
        steps,
        hd(w.f5)
    )
}

fn fence_json(r: &FenceRec) -> String {
    format!(
        "{{\"ret\":{},\"n\":{},\"live\":{},\"init_refusals\":{},\"refusals\":{},\"across\":{},\"fine\":{},\"skip\":{},\"transitions\":{},\"ledger_count\":{},\"state\":{},\"marks\":{},\"count\":{},\"f5\":{}}}",
        r.ret,
        r.n,
        r.live,
        r.init_refusals,
        r.refusals,
        r.across,
        r.fine,
        r.skip,
        r.transitions,
        r.ledger_count,
        hd(r.state),
        hd(r.marks),
        r.count,
        hd(r.f5)
    )
}

fn m_json(v: &[(i32, i32)]) -> String {
    join(v.iter().map(|&(r, i)| format!("{{\"ret\":{},\"init_refusals\":{}}}", r, i)).collect())
}

fn run(table_only: bool) {
    let v = const5_values();
    let t = Table5::build(&v);
    let wat = table_wat(&t);
    assert_eq!(parse_table_wat(&wat).expect("the table parses back"), t, "the table reads back as written");
    let wat_path = concat!(env!("CARGO_MANIFEST_DIR"), "/../../kernel/src_s5/9a_table5.wat");
    let before = std::fs::read_to_string(wat_path).ok();
    std::fs::write(wat_path, &wat).expect("write src_s5/9a_table5.wat");
    let table_fnv = fnv_bytes(&t.const5);
    println!(
        "wrote {wat_path} ({} bytes; {}): CONST5 FNV 0x{table_fnv:016x}, fnv0 0x{:016x}, fnv1 0x{:016x}",
        wat.len(),
        match before {
            None => "new",
            Some(b) if b == wat => "unchanged",
            Some(_) => "changed",
        },
        t.fnv0(),
        t.fnv1()
    );
    println!(
        "CONST5: sinh 0x{:016x}  cosh 0x{:016x}  x6 0x{:016x}  x12 0x{:016x}",
        v.sinh.to_bits(),
        v.cosh.to_bits(),
        v.x6.to_bits(),
        v.x12.to_bits()
    );
    if table_only {
        return;
    }

    // SPEC_S5 section 1's report: the correctly rounded value of each, and for the powers the debug build's chain
    let half = (0.5 * HOH_DEG).to_radians();
    let (s_dd, c_dd) = dd_sin_cos(half);
    let (sinh_cr, sinh_mid) = dd_round(s_dd);
    let (cosh_cr, cosh_mid) = dd_round(c_dd);
    let q = SIGMA / RC;
    let (x6_cr, x12_cr) = (exact_pow(q, 6), exact_pow(q, 12));
    let (x6_ch, x12_ch) = (chain6(q), chain12(q));
    println!(
        "report: sinh cr 0x{:016x} (midpoint distance {sinh_mid:.3} ulp), cosh cr 0x{:016x} ({cosh_mid:.3}), x6 cr 0x{:016x} chain 0x{:016x}, x12 cr 0x{:016x} chain 0x{:016x}",
        sinh_cr.to_bits(),
        cosh_cr.to_bits(),
        x6_cr.to_bits(),
        x6_ch.to_bits(),
        x12_cr.to_bits(),
        x12_ch.to_bits()
    );

    // the rewritten tables (Amendment 2 item 5)
    let (r6, r12) = rows5_x();
    let rows5 = rows5_rows(r6, r12);
    let m2t = m2_tables(v.x6, v.x12);
    println!("rows5: x6 0x{:016x}  x12 0x{:016x}", r6.to_bits(), r12.to_bits());

    // the scripts
    let clock = std::time::Instant::now();
    let m2 = run_m2(&t, &m2t.iter().map(|(_, b)| b.clone()).collect::<Vec<_>>());
    let quench = run_quench5(&t);
    println!("quench5: {:.1} s, end T {:.4} K, state 0x{:016x}", clock.elapsed().as_secs_f64(), quench.temp, quench.state);
    let slab0 = run_slab5(&t, 0);
    let slab1 = run_slab5(&t, 1);
    let rows = run_rows5(&t, &rows5);
    let framed = run_framed5(&t);
    let wall = run_wall5(&t, None);
    let wallb = run_wall5(&t, Some(&rows5));
    let fence = run_fence5(&t);
    println!("all scripts: {:.1} s", clock.elapsed().as_secs_f64());
    println!("framed5: ledger_count {}, E {} (steps at whose refresh the transition counter changed)", framed.ledger_count, framed.report.trans_steps);

    let mut json = String::with_capacity(1 << 20);
    json.push('{');
    let _ = write!(json, "\"profile\":\"release\",\"table_fnv\":{},", hd(table_fnv));
    let _ = write!(
        json,
        "\"const5\":{{\"sinh\":{},\"cosh\":{},\"x6\":{},\"x12\":{},\"fnv0\":{},\"fnv1\":{}}},",
        h(v.sinh),
        h(v.cosh),
        h(v.x6),
        h(v.x12),
        hd(t.fnv0()),
        hd(t.fnv1())
    );
    let _ = write!(
        json,
        "\"const5_report\":{{\"sinh\":{{\"dd\":{}}},\"cosh\":{{\"dd\":{}}},\"x6\":{{\"dd\":{},\"chain\":{}}},\"x12\":{{\"dd\":{},\"chain\":{}}}}},",
        h(sinh_cr),
        h(cosh_cr),
        h(x6_cr),
        h(x6_ch),
        h(x12_cr),
        h(x12_ch)
    );
    let regions = join(
        regions()
            .iter()
            .map(|r| format!("{{\"tier\":\"{}\",\"name\":\"{}\",\"base\":{},\"end\":{}}}", r.tier, r.name, r.base, r.end))
            .collect(),
    );
    let _ = write!(json, "\"regions\":[{}],", regions);
    let _ = write!(json, "\"scene0\":{},", hex_bytes(&t.scene0));
    let _ = write!(json, "\"tables\":{{\"rows5\":{}", hex_bytes(&rows5));
    for (name, b) in &m2t {
        let _ = write!(json, ",\"{}\":{}", name, hex_bytes(b));
    }
    json.push_str("},");
    let _ = write!(json, "\"m2\":{{\"scenes\":[{}],\"tables\":[{}]}},", m_json(&m2.scenes), m_json(&m2.tables));

    let chunks = join(
        quench
            .chunks
            .iter()
            .map(|c| format!("{{\"steps\":{},\"state\":{},\"ekin\":{},\"epot\":{},\"temp\":{}}}", c.steps, hd(c.state), h(c.ekin), h(c.epot), h(c.temp)))
            .collect(),
    );
    let rigid = join(quench.rigid.iter().map(|&x| h(x)).collect());
    let _ = write!(
        json,
        "\"quench5\":{{\"init_ret\":{},\"f5_init\":{},\"chunks\":[{}],\"end\":{{\"rigid\":[{}],\"temp\":{},\"side\":{},\"floor\":{},\"ceil\":{},\"state\":{},\"f5\":{}}}}},",
        quench.init_ret,
        hd(quench.f5_init),
        chunks,
        rigid,
        h(quench.temp),
        h(quench.side),
        h(quench.floor),
        h(quench.ceil),
        hd(quench.state),
        hd(quench.f5)
    );
    let _ = write!(json, "\"slab5_0\":{},\"slab5_1\":{},\"rows5\":{},", slab_json(&slab0), slab_json(&slab1), slab_json(&rows));
    let frames = join(framed.frames.iter().map(frame_json).collect());
    let _ = write!(
        json,
        "\"framed5\":{{\"init_ret\":[{},{}],\"f5_init\":[{},{}],\"cz\":{},\"frames\":[{}],\"end\":{{\"ledger_count\":{},\"ledger\":{},\"asum\":{},\"bsum\":{},\"f5\":{}}}}},",
        framed.init_ret[0],
        framed.init_ret[1],
        hd(framed.f5_init[0]),
        hd(framed.f5_init[1]),
        h(framed.cz),
        frames,
        framed.ledger_count,
        hex_bytes(&framed.ledger),
        h(framed.asum),
        h(framed.bsum),
        hd(framed.f5)
    );
    let _ = write!(json, "\"m4\":{{\"E\":{}}},", framed.report.trans_steps);
    let _ = write!(json, "\"wall5\":{},\"wall5b\":{},", wall_json(&wall), wall_json(&wallb));
    let _ = write!(
        json,
        "\"fence5\":[{}],\"fence5_end\":{{\"ledger\":{},\"f5\":{}}},",
        join(fence.recs.iter().map(fence_json).collect()),
        hex_bytes(&fence.ledger),
        hd(fence.f5)
    );

    // the referee's own counts (not compared by the gate)
    let named: [(&str, &Report); 8] = [
        ("quench5", &quench.report),
        ("slab5_0", &slab0.report),
        ("slab5_1", &slab1.report),
        ("rows5", &rows.report),
        ("framed5", &framed.report),
        ("wall5", &wall.report),
        ("wall5b", &wallb.report),
        ("fence5", &fence.report),
    ];
    let mut all = Report::default();
    for (_, r) in &named {
        all.add(r);
    }
    let per = |f: &dyn Fn(&Report) -> String| join(named.iter().map(|(n, r)| format!("\"{}\":{}", n, f(r))).collect());
    let _ = write!(
        json,
        "\"report\":{{\"shake_max_sweeps\":{},\"shake_cap_hits\":{},\"round_ties\":{},\"ledger_peak\":{{{}}},\"list_misses\":{},\"list_rebuilds\":{{{}}},\"moved_peak2\":{{{}}},\"wall_passes\":{{{}}},\"force_passes\":{{{}}},\"max_calls\":{},\"ekmean_sums\":{}}}",
        all.shake_max_sweeps,
        all.shake_cap_hits,
        all.round_ties,
        per(&|r| r.ledger_peak.to_string()),
        all.list_misses,
        per(&|r| r.list_rebuilds.to_string()),
        per(&|r| h(r.moved_peak2)),
        per(&|r| r.wall_passes.to_string()),
        per(&|r| r.force_passes.to_string()),
        all.max_calls,
        all.ekmean_sums
    );
    json.push_str("}\n");
    let path = concat!(env!("CARGO_MANIFEST_DIR"), "/../../kernel/pins5.json");
    std::fs::write(path, &json).expect("write pins5.json");
    println!("wrote {path} ({} bytes)", json.len());
    println!(
        "report: SHAKE max sweeps {}, cap hits {}, round ties {}, list misses {}, ledger peaks {}",
        all.shake_max_sweeps,
        all.shake_cap_hits,
        all.round_ties,
        all.list_misses,
        named.iter().map(|(n, r)| format!("{n} {}", r.ledger_peak)).collect::<Vec<_>>().join(", ")
    );
}

fn main() {
    if cfg!(debug_assertions) {
        eprintln!("pin5: CONST5 is the --release build's (SPEC_S5 section 1, Amendment 2 item 3); run with --release");
        std::process::exit(2);
    }
    let table_only = match std::env::args().nth(1).as_deref() {
        None => false,
        Some("table") => true,
        Some(other) => {
            eprintln!("pin5: unknown argument {other:?} (none, or `table`)");
            std::process::exit(2);
        }
    };
    // the Mirror's arrays are on the heap; the thread keeps pin4's convention
    std::thread::Builder::new().stack_size(256 << 20).spawn(move || run(table_only)).expect("spawn").join().expect("pin5");
}
