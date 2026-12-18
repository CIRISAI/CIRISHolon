//! The pin writer of kernel tier D1 (`kernel/SPEC_D1.md` section 11): drives the REAL ladder scene 1 object (`holon_kernel_ref::d1::D1Ref`) through
//! the scripts `straight`, `fast`, `cold`, `dt`, `rate`, `weights`, `owed`, `caps` and `plain`, and writes `engine/kernel/pinsd1.json`; the shape is in
//! `kernel/PINSD1_SHAPE.md`. Every number a gate compares is written as bits (a `"0x"` hex string); counts are integers.
//!
//! `pind1`            writes `pinsd1.json` (digests only).
//! `pind1 --bytes <script> <step>`  writes `pind1_bytes.json` for that one step instead (header image, draw buffer, rows, tile regions as hex).
//!
//! The writer asserts DD11's coverage (every item reached) and the internal facts the spec states: the L1 pins of `sincos(0.72)`, `ncloud = min(1400, sites
//! with v >= cull)` at every timeline frame, the 16th take restarting, the digest of every build equal to `Frame::digest` of the hand-assembled batches.
//! It exits 1 where one fails.

use holon_kernel_ref::d1::*;
use holon_kernel_ref::draw::{fnv, Row};
use std::fmt::Write as _;

fn h64(x: u64) -> String {
    format!("\"0x{:016x}\"", x)
}
fn h32(x: u32) -> String {
    format!("\"0x{:08x}\"", x)
}
fn hex(b: &[u8]) -> String {
    let mut s = String::with_capacity(b.len() * 2);
    for v in b {
        let _ = write!(s, "{:02x}", v);
    }
    s
}
fn opt<T>(x: Option<T>, f: impl Fn(T) -> String) -> String {
    x.map_or("null".to_string(), f)
}
fn ou32(x: Option<u32>) -> String {
    opt(x, |v| v.to_string())
}
fn oh64(x: Option<u64>) -> String {
    opt(x, h64)
}

fn row_json(r: &Row) -> String {
    format!("[{},{},{},{},{},{},{},{}]", h64(r.tile), r.first, r.count, r.layer, r.screen, r.kind, r.pinned, r.coarse)
}

fn settings_json(s: &Settings) -> String {
    let params: Vec<String> = s.params.iter().map(|p| h32(*p)).collect();
    format!(
        "{{\"id\":{},\"layer\":{},\"screen\":{},\"version\":{},\"origin\":[{},{},{}],\"params\":[{}],\"block_fnv\":{}}}",
        h64(s.id),
        s.layer,
        s.screen as u8,
        s.version,
        h64(s.origin[0]),
        h64(s.origin[1]),
        h64(s.origin[2]),
        params.join(","),
        h64(fnv(&s.block()))
    )
}

fn build_json(b: &BuildRec, bytes: bool) -> String {
    let rows: Vec<String> = b.built.rows.iter().map(row_json).collect();
    let mut s = format!(
        "{{\"ret\":{},\"count\":{},\"rows\":[{}],\"rows_fnv\":{},\"dropped\":{},\"skipped\":{},\"zeroed\":{},\"refusals\":{},\"digest\":{},\"frame_digest\":{},\"bytes_fnv\":{},\"solid_fnv\":{},\"shell_fnv\":{},\"nsolid\":{},\"nshell\":{},\"active\":{},\"s\":{},\"branches\":[{},{},{}],\"prev_at_zero\":{},\"settings\":[{},{}]",
        b.ret,
        b.built.count,
        rows.join(","),
        h64(b.rows_fnv),
        b.built.dropped,
        b.built.skipped,
        b.built.zeroed,
        b.built.refusals,
        h64(b.built.digest),
        h64(b.built.frame_digest),
        h64(fnv(&b.built.bytes)),
        h64(b.solid_fnv),
        h64(b.shell_fnv),
        b.nsolid,
        b.nshell,
        b.active,
        h32(b.s_bits),
        b.branches.0,
        b.branches.1,
        b.branches.2,
        b.prev_at_zero,
        settings_json(&b.settings[0]),
        settings_json(&b.settings[1])
    );
    if bytes {
        let _ = write!(s, ",\"solid_hex\":\"{}\",\"shell_hex\":\"{}\"", hex(&b.solid), hex(&b.shell));
    }
    s.push('}');
    s
}

fn head_json(h: &Head) -> String {
    format!(
        "{{\"t\":{},\"cycle\":{},\"cur\":{},\"built\":{},\"started\":{},\"owed\":{},\"rate\":{},\"idle\":{},\"run\":{},\"prev_valid\":{},\"refusals\":{},\"ncloud_cur\":{},\"ncloud_prev\":{},\"nsites\":{},\"peak\":{},\"cull\":{},\"sy\":{},\"cy\":{},\"nsolid\":{},\"nshell\":{}}}",
        h.t,
        h.cycle,
        h.cur_parity,
        h.built,
        h.started,
        h64(h.owed),
        h64(h.rate),
        h64(h.idle),
        h.run,
        h.prev_valid,
        h.refusals,
        ou32(h.ncloud_cur),
        ou32(h.ncloud_prev),
        ou32(h.nsites),
        oh64(h.peak),
        oh64(h.cull),
        oh64(h.sy),
        oh64(h.cy),
        ou32(h.nsolid),
        ou32(h.nshell)
    )
}

fn step_json(s: &Step, bytes: bool) -> String {
    let (name, arg) = match s.op {
        Op::SetRate(v) => ("set_rate", h64(v.to_bits())),
        Op::Frame(v) => ("frame", h64(v.to_bits())),
        Op::Build(v) => ("build", h64(v.to_bits())),
        Op::Cap(_) => ("cap", s.cap_arg.map_or("null".to_string(), |c| c.to_string())),
    };
    format!(
        "{{\"op\":\"{}\",\"arg\":{},\"ret\":{},\"cap\":{},\"cap_n\":{},\"hdr\":{},\"cells_fnv\":{},\"cur_fnv\":{},\"prev_fnv\":{},\"build\":{}}}",
        name,
        arg,
        s.ret,
        s.cap,
        s.cap_n.map_or("null".to_string(), |n| n.to_string()),
        head_json(&s.head),
        oh64(s.cells_fnv),
        oh64(s.cur_fnv),
        oh64(s.prev_fnv),
        s.build.as_ref().map_or("null".to_string(), |b| build_json(b, bytes))
    )
}

fn timeline_json(bytes: bool) -> String {
    let fs: Vec<String> = timeline()
        .frames
        .iter()
        .map(|f| {
            let rank: Vec<String> = f.rank.iter().map(|r| oh64(r.map(|x| x.to_bits()))).collect();
            let mut s = format!(
                "{{\"t\":{},\"cells_fnv\":{},\"nsites\":{},\"peak\":{},\"cull\":{},\"ncloud\":{},\"ncloud_cull\":{},\"rank\":[{}],\"n_eq_cull\":{},\"n_gap_cull\":{},\"block_fnv\":{}",
                f.t,
                h64(f.cells_fnv),
                f.nsites,
                h64(f.peak.to_bits()),
                h64(f.cull.to_bits()),
                f.ncloud,
                f.ncloud_cull,
                rank.join(","),
                f.n_eq_cull,
                f.n_gap_cull,
                h64(fnv(&f.block))
            );
            if bytes {
                let _ = write!(s, ",\"block_hex\":\"{}\"", hex(&f.block));
            }
            s.push('}');
            s
        })
        .collect();
    format!("[{}]", fs.join(","))
}

fn trig_json() -> String {
    let p = trig_points();
    let (mut xs, mut sn, mut cs) = (String::new(), String::new(), String::new());
    for (x, s, c) in &p {
        let _ = write!(xs, "{:016x}", x.to_bits());
        let _ = write!(sn, "{:016x}", s.to_bits());
        let _ = write!(cs, "{:016x}", c.to_bits());
    }
    let (hs, hc) = holon_closure::sincos::sincos(HOME_YAW);
    format!(
        "{{\"seed\":{},\"n\":{},\"xs_hex\":\"{}\",\"sin_hex\":\"{}\",\"cos_hex\":\"{}\",\"home\":{{\"x\":{},\"sin\":{},\"cos\":{}}}}}",
        h64(L1_SEED),
        p.len(),
        xs,
        sn,
        cs,
        h64(HOME_YAW.to_bits()),
        h64(hs.to_bits()),
        h64(hc.to_bits())
    )
}

fn braid_json() -> String {
    let us: Vec<String> = braid_us().iter().map(|u| h64(u.to_bits())).collect();
    let pts: Vec<String> = braid_grid().iter().map(|(d, q, i, b)| format!("[{},{},{},{},{},{}]", d, q, i, h64(b[0]), h64(b[1]), h64(b[2]))).collect();
    format!("{{\"us\":[{}],\"points\":[{}]}}", us.join(","), pts.join(","))
}

fn plain_json() -> String {
    let steps: Vec<String> = run_plain()
        .iter()
        .enumerate()
        .map(|(i, (t, f))| format!("{{\"op\":\"{}\",\"t\":{},\"cycle\":0,\"cells_fnv\":{}}}", if i == 0 { "walk_init" } else { "step" }, t, h64(*f)))
        .collect();
    format!("[{}]", steps.join(","))
}

fn check(ok: &mut bool, cond: bool, what: &str) {
    println!("{} {}", if cond { "ok  " } else { "FAIL" }, what);
    *ok &= cond;
}

fn write_pins(bytes: bool) -> bool {
    let mut ok = true;
    // the L1 pins of sincos(0.72), and the cell literal
    let (s, c) = holon_closure::sincos::sincos(HOME_YAW);
    check(&mut ok, s.to_bits() == 0x3FE5_19AD_E233_3CBE && c.to_bits() == 0x3FE8_0ECA_E373_60E5, "sincos(0.72) is the pinned pair");
    check(&mut ok, holon_draw_ladder::scenes::frame::cell_units().to_bits() == CELL_BITS, "cell_units() is the literal 1.616255");
    // the timeline: DD3's ncloud rule at every frame, and the facts the pin writer must see
    let tl = timeline();
    check(&mut ok, tl.frames.iter().all(|f| f.ncloud == f.ncloud_cull), "ncloud = min(1400, sites with v >= cull) at every timeline frame");
    check(&mut ok, tl.frames.iter().any(|f| f.nsites > CLOUD_BUDGET), "a frame with nsites > 1400");
    check(&mut ok, tl.frames.iter().any(|f| matches!(f.rank, [Some(a), Some(b), Some(c)] if !(a.to_bits() == b.to_bits() && b.to_bits() == c.to_bits()))), "a frame whose ranks 1399, 1400, 1401 are not all equal");
    let mut cov = Coverage::default();
    let mut scripts_json = Vec::new();
    for sc in scripts() {
        let steps = run_script(&sc);
        if !sc.poked {
            cov.add(sc.name, &steps);
        }
        if sc.name == "straight" {
            check(&mut ok, steps.iter().any(|s| s.head.run == 1 && s.head.t == 1), "straight: the 16th take restarts (run 1, t 1)");
            check(&mut ok, steps.iter().all(|s| f64::from_bits(s.head.owed) < 1.0), "straight: owed never reaches 1.0");
        }
        println!("script {:9} {} steps, {} builds", sc.name, steps.len(), steps.iter().filter(|s| s.build.is_some()).count());
        let sj: Vec<String> = steps.iter().map(|s| step_json(s, bytes)).collect();
        let poke = if sc.poked { format!(",\"poke\":{{\"seed\":{},\"cells_fnv\":{},\"t\":0,\"cycle\":1,\"frames\":{}}}", h64(POKE_SEED), h64(poke_fnv()), poked_frames_json()) } else { String::new() };
        scripts_json.push(format!("{{\"name\":\"{}\"{},\"steps\":[{}]}}", sc.name, poke, sj.join(",")));
    }
    let (kc, ap) = (&cov, &cov.active);
    check(&mut ok, kc.nsites_over_1400, "DD11: a build with nsites > 1400");
    check(&mut ok, kc.ranks_not_all_equal, "DD11: a build whose ranks 1399, 1400, 1401 are not all equal");
    check(&mut ok, kc.prev_at_zero, "DD11: a build whose prev block is the walk at t = 0 (negative zeros)");
    check(&mut ok, kc.parity == [true, true], "DD11: both cur parities");
    check(&mut ok, ap.iter().all(|a| *a), "DD11: each active bead index 0..4");
    check(&mut ok, kc.less && kc.equal && kc.greater, "DD11: a Less, an Equal and a Greater branch of the cloud merge");
    check(&mut ok, kc.restart, "DD11: a restart");
    check(&mut ok, kc.late4, "DD11: cold's four late frames");
    check(&mut ok, kc.weight_outside, "DD11: a weight outside [0, 1]");
    check(&mut ok, kc.refused, "DD11: a refused build");
    check(&mut ok, kc.site_at_cull, "PD10: a site at v == cull exactly with cull above its floor (else the plant is recorded unreachable, PD10b)");
    println!("PD10b: a site in the gap [cull, cull * 1.0000000000000002): {}", kc.site_in_gap);
    check(&mut ok, kc.complete(), "coverage complete");
    let json = format!(
        "{{\"version\":1,\"spec\":\"SPEC_D1 FROZEN 2026-12-04\",\"constants\":{{\"cell\":{},\"cull_min\":{},\"home_z\":{},\"home_yaw\":{},\"home_pitch\":{},\"tile_solid\":{},\"tile_shell\":{},\"cloud_budget\":{},\"block_tail\":{},\"run_frames\":{}}},\"trig\":{},\"braid\":{},\"timeline\":{},\"scripts\":[{}],\"plain\":{},\"coverage\":{{\"site_in_gap\":{},\"site_at_cull\":{}}}}}\n",
        h64(CELL_BITS),
        h64(CULL_MIN.to_bits()),
        h64(HOME_Z.to_bits()),
        h64(HOME_YAW.to_bits()),
        h64(HOME_PITCH.to_bits()),
        h64(TILE_SOLID),
        h64(TILE_SHELL),
        CLOUD_BUDGET,
        BLOCK_TAIL,
        holon_draw_ladder::scenes::frame::RUN_FRAMES,
        trig_json(),
        braid_json(),
        timeline_json(bytes),
        scripts_json.join(","),
        plain_json(),
        kc.site_in_gap,
        kc.site_at_cull
    );
    if ok {
        let path = concat!(env!("CARGO_MANIFEST_DIR"), "/../../kernel/pinsd1.json");
        std::fs::write(path, json).expect("write pinsd1.json");
        println!("wrote pinsd1.json");
    }
    ok
}

fn main() {
    let args: Vec<String> = std::env::args().collect();
    if let Some(i) = args.iter().position(|a| a == "--bytes") {
        let (sc, st) = (args.get(i + 1).cloned().unwrap_or_default(), args.get(i + 2).and_then(|x| x.parse::<usize>().ok()));
        let ok = std::thread::Builder::new().stack_size(256 << 20).spawn(move || dump_bytes(&sc, st)).expect("spawn").join().expect("pind1");
        if !ok {
            std::process::exit(1);
        }
        return;
    }
    let bytes = false;
    let ok = std::thread::Builder::new().stack_size(256 << 20).spawn(move || write_pins(bytes)).expect("spawn").join().expect("pind1");
    if !ok {
        std::process::exit(1);
    }
}

/// `pind1 --bytes <script> <step>`: runs the one script and writes `engine/kernel/pind1_bytes.json` for that step (0-based index into the script's steps):
/// the referee's header image (`$D1HEAD`, 0x300 bytes: the fields the referee states at their offsets, the two tile-settings blocks at 0x100 and 0x200,
/// every other byte zero), the draw buffer, the rows, and the two native tile regions, all as hex. It does not write `pinsd1.json`.
fn dump_bytes(script: &str, step: Option<usize>) -> bool {
    let Some(sc) = scripts().into_iter().find(|s| s.name == script) else {
        println!("FAIL no script named {:?}", script);
        return false;
    };
    let steps = run_script(&sc);
    let Some(st) = step.and_then(|i| steps.get(i)) else {
        println!("FAIL step out of range (the script has {} steps)", steps.len());
        return false;
    };
    let h = &st.head;
    let mut m = vec![0u8; 0x300];
    let (p8, p4) = (|m: &mut Vec<u8>, o: usize, v: u64| m[o..o + 8].copy_from_slice(&v.to_le_bytes()), |m: &mut Vec<u8>, o: usize, v: u32| m[o..o + 4].copy_from_slice(&v.to_le_bytes()));
    p8(&mut m, 0x00, h.t);
    p4(&mut m, 0x08, h.cycle);
    p4(&mut m, 0x0C, h.cur_parity);
    p4(&mut m, 0x10, h.built);
    p4(&mut m, 0x14, h.started);
    p8(&mut m, 0x18, h.owed);
    p8(&mut m, 0x20, h.rate);
    p8(&mut m, 0x28, h.idle);
    p8(&mut m, 0x30, h.run);
    p4(&mut m, 0x3C, h.ncloud_cur.unwrap_or(0));
    p4(&mut m, 0x40, h.ncloud_prev.unwrap_or(0));
    p4(&mut m, 0x44, h.nsites.unwrap_or(0));
    p8(&mut m, 0x48, h.peak.unwrap_or(0));
    p8(&mut m, 0x50, h.cull.unwrap_or(0));
    p8(&mut m, 0x58, h.sy.unwrap_or(0));
    p8(&mut m, 0x60, h.cy.unwrap_or(0));
    p4(&mut m, 0x68, h.nsolid.unwrap_or(0));
    p4(&mut m, 0x6C, h.nshell.unwrap_or(0));
    p4(&mut m, 0x70, h.refusals);
    p4(&mut m, 0x74, h.prev_valid);
    let (mut buf, mut rows, mut solid, mut shell) = (String::new(), String::new(), String::new(), String::new());
    if let Some(b) = &st.build {
        m[0x100..0x200].copy_from_slice(&b.settings[0].block());
        m[0x200..0x300].copy_from_slice(&b.settings[1].block());
        buf = hex(&b.built.bytes);
        rows = hex(&b.built.rows.iter().flat_map(|r| r.to_bytes()).collect::<Vec<u8>>());
        solid = hex(&b.solid);
        shell = hex(&b.shell);
    }
    let json = format!("{{\"script\":\"{}\",\"step\":{},\"op\":\"{}\",\"header_hex\":\"{}\",\"drawbuf_hex\":\"{}\",\"rows_hex\":\"{}\",\"solid_hex\":\"{}\",\"shell_hex\":\"{}\"}}\n", script, step.unwrap(), match st.op { Op::SetRate(_) => "set_rate", Op::Frame(_) => "frame", Op::Build(_) => "build", Op::Cap(_) => "cap" }, hex(&m), buf, rows, solid, shell);
    std::fs::write(concat!(env!("CARGO_MANIFEST_DIR"), "/../../kernel/pind1_bytes.json"), json).expect("write pind1_bytes.json");
    println!("wrote pind1_bytes.json");
    true
}

/// The poked walk's own timeline (t = 0, 1, 2), as `timeline[]` but for the poked state: `{t, cells_fnv, nsites, peak, cull, ncloud, rank, block_fnv}`.
fn poked_frames_json() -> String {
    let fs: Vec<String> = poked_timeline()
        .frames
        .iter()
        .map(|f| {
            let rank: Vec<String> = f.rank.iter().map(|r| oh64(r.map(|x| x.to_bits()))).collect();
            format!(
                "{{\"t\":{},\"cells_fnv\":{},\"nsites\":{},\"peak\":{},\"cull\":{},\"ncloud\":{},\"rank\":[{}],\"block_fnv\":{}}}",
                f.t,
                h64(f.cells_fnv),
                f.nsites,
                h64(f.peak.to_bits()),
                h64(f.cull.to_bits()),
                f.ncloud,
                rank.join(","),
                h64(fnv(&f.block))
            )
        })
        .collect();
    format!("[{}]", fs.join(","))
}
