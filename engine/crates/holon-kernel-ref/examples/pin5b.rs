//! Writes S5b's generated files (SPEC_S5 section 10 as Amendment 13 settles it): `engine/kernel/src_s5/9b_table5b.wat`
//! (MOLTYPE5's default rows) and `engine/kernel/pins5b.json`, the scripts `scene4`, `types5`, `types5b`, the refused
//! rows and `alloc5` run on the referee's `Mirror` (`holon_kernel_ref::water5`, `water5b`). The shape of the pins is
//! `kernel/PINS5B_SHAPE.md`.
//!
//! ```text
//! cargo run --release -p holon-kernel-ref --example pin5b              # the table and pins5b.json
//! cargo run --release -p holon-kernel-ref --example pin5b -- table     # the table only
//! cargo run --release -p holon-kernel-ref --example pin5b -- --horizon # pins5b_h.json only
//! cargo run --release -p holon-kernel-ref --example pin5b -- --probe   # the framed half past its horizon, printed
//! ```
//!
//! `--horizon` runs `horizon5` and writes `kernel/pins5b_h.json` and nothing else. Amendment 13 item 8 puts that run
//! after S5a's eight gates and M8, M12, M13, M9 are green on two runs and the plants have run: the horizon is the
//! staked read, and the other modes of this example never run it. The script ends at a crossing or at the frame
//! before the framed half halts, where the kernel's cell conversion traps (Amendments 14 and 15).
//! `--probe` writes nothing: it prints the framed half frame by frame until 128 frames or its halt (Amendment 14
//! item 4, Amendment 15 item 6; reported, gating nothing).
//!
//! CONST5, SCENE0 and SCENE1 are read back from `src_s5/9a_table5.wat`, which `pin5` writes; `rows5`'s table is formed
//! as `pin5` forms it and held to the bytes `pins5.json` carries. Like `pin5`, it refuses to run without `--release`.

use holon_kernel_ref::water5::*;
use holon_kernel_ref::water5b::*;
use std::fmt::Write as _;

/// `rows5`'s `x6`, `x12` as `examples/pin5.rs` forms them: `powi` on constant operands.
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

fn ints<T: std::fmt::Display>(v: &[T]) -> String {
    join(v.iter().map(|x| x.to_string()).collect())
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

fn rec4_json(r: &Rec4) -> String {
    let f = &r.rec;
    format!(
        "{{\"call\":\"{}\",\"ret\":{},\"n\":{},\"live\":{},\"init_refusals\":{},\"refusals\":{},\"across\":{},\"fine\":{},\"skip\":{},\"transitions\":{},\"ledger_count\":{},\"state\":{},\"marks\":{},\"count\":{},\"f5\":{},\"epot\":{},\"ekin\":{},\"work\":{},\"bath_on\":{},\"coarse\":[{},{}]}}",
        r.call,
        f.ret,
        f.n,
        f.live,
        f.init_refusals,
        f.refusals,
        f.across,
        f.fine,
        f.skip,
        f.transitions,
        f.ledger_count,
        hd(f.state),
        hd(f.marks),
        f.count,
        hd(f.f5),
        h(r.epot),
        h(r.ekin),
        h(r.work),
        r.bath_on,
        r.coarse[0],
        r.coarse[1]
    )
}

fn call_json(c: &AllocCall) -> String {
    format!(
        "{{\"kind\":{},\"budget\":{},\"ret\":{},\"afine\":{},\"cand\":{},\"order\":{},\"draw\":{{\"ret\":{},\"afine\":{}}}}}",
        c.kind,
        c.budget,
        c.ret,
        hd(c.afine),
        hd(c.cand),
        hd(c.order),
        c.draw_ret,
        hd(c.draw_afine)
    )
}

fn table() -> Table5 {
    let path = concat!(env!("CARGO_MANIFEST_DIR"), "/../../kernel/src_s5/9a_table5.wat");
    let text = std::fs::read_to_string(path).expect("src_s5/9a_table5.wat (pin5 writes it)");
    parse_table_wat(&text).expect("9a_table5.wat parses")
}

/// `rows5`'s 640 bytes, held to the bytes `pins5.json` carries for them.
fn rows5_table() -> Vec<u8> {
    let (r6, r12) = rows5_x();
    let rows = rows5_rows(r6, r12);
    let pins = std::fs::read_to_string(concat!(env!("CARGO_MANIFEST_DIR"), "/../../kernel/pins5.json")).expect("pins5.json (pin5 writes it)");
    assert!(pins.contains(&format!("\"tables\":{{\"rows5\":{}", hex_bytes(&rows))), "rows5's table is not the one pins5.json carries");
    rows
}

fn write_table(t: &Table5) -> Vec<u8> {
    let moltype = moltype_default(t.values().sinh);
    let wat = table_b_wat(&moltype);
    assert_eq!(parse_table_b_wat(&wat).expect("the table parses back"), moltype, "the table reads back as written");
    let path = concat!(env!("CARGO_MANIFEST_DIR"), "/../../kernel/src_s5/9b_table5b.wat");
    let before = std::fs::read_to_string(path).ok();
    std::fs::write(path, &wat).expect("write src_s5/9b_table5b.wat");
    println!(
        "wrote {path} ({} bytes; {}): MOLTYPE5 FNV 0x{:016x}",
        wat.len(),
        match before {
            None => "new",
            Some(b) if b == wat => "unchanged",
            Some(_) => "changed",
        },
        holon_kernel_ref::nucleus3::fnv_bytes(&moltype)
    );
    moltype
}

fn run_pins(t: &Table5, moltype: &[u8]) {
    let rows5 = rows5_table();
    let sinh = t.values().sinh;
    let clock = std::time::Instant::now();
    let scene4 = run_scene4(t);
    let types = run_types5(t, &rows5);
    let typesb = run_types5b(t);
    let refused = run_refused5(t, &rows5);
    let alloc = run_alloc5(t);
    println!("the scripts: {:.1} s", clock.elapsed().as_secs_f64());

    let mut json = String::with_capacity(1 << 18);
    json.push('{');
    let _ = write!(json, "\"profile\":\"release\",\"moltype\":{},", hex_bytes(moltype));
    let regions = join(
        regions_b()
            .iter()
            .map(|r| format!("{{\"tier\":\"{}\",\"name\":\"{}\",\"base\":{},\"end\":{}}}", r.tier, r.name, r.base, r.end))
            .collect(),
    );
    let _ = write!(json, "\"regions\":[{}],", regions);
    let _ = write!(json, "\"tables\":{{\"types5b_row0\":{}", hex_bytes(&types5b_row0(sinh).bytes()));
    for (name, row, b) in &refused_rows(sinh) {
        let _ = write!(json, ",\"{}\":{{\"row\":{},\"bytes\":{}}}", name, row, hex_bytes(b));
    }
    json.push_str("},");

    let _ = write!(
        json,
        "\"scene4\":{{\"recs\":[{}],\"end\":{{\"ledger\":{},\"f5\":{}}}}},",
        join(scene4.recs.iter().map(rec4_json).collect()),
        hex_bytes(&scene4.ledger),
        hd(scene4.f5)
    );

    let steps = join(
        types
            .steps
            .iter()
            .map(|r| format!("{{\"ekin\":{},\"epot\":{},\"etest\":{},\"elf\":{},\"temp\":{},\"state\":{}}}", h(r.ekin), h(r.epot), h(r.etest), h(r.elf), h(r.temp), hd(r.state)))
            .collect(),
    );
    let _ = write!(
        json,
        "\"types5\":{{\"init_ret\":{},\"init_refusals\":{},\"f5_init\":{},\"ext\":{},\"types\":[{}],\"steps\":[{}],\"mid\":{{\"rigid\":[{}],\"wander\":{},\"mom_peak\":{},\"mom_bound\":{},\"f5\":{}}},\"cz\":{},\"frames\":[{}],\"end\":{{\"ledger_count\":{},\"ledger\":{},\"f5\":{}}}}},",
        types.init_ret,
        types.init_refusals,
        hd(types.f5_init),
        h(types.ext),
        ints(&types.types),
        steps,
        join(types.rigid.iter().map(|&x| h(x)).collect()),
        h(types.wander),
        h(types.mom_peak),
        h(types.mom_bound),
        hd(types.f5_mid),
        h(types.cz),
        join(types.frames.iter().map(frame_json).collect()),
        types.ledger_count,
        hex_bytes(&types.ledger),
        hd(types.f5)
    );
    let _ = write!(
        json,
        "\"types5b\":{{\"init_ret\":{},\"ext\":{},\"states\":[{}]}},",
        typesb.init_ret,
        h(typesb.ext),
        join(typesb.states.iter().map(|&d| hd(d)).collect())
    );
    let _ = write!(json, "\"refused\":[{}],", join(refused.iter().map(|&(r, i)| format!("{{\"ret\":{},\"init_refusals\":{}}}", r, i)).collect()));

    let m2 = &alloc.mode2;
    let _ = write!(
        json,
        "\"alloc5\":{{\"init_ret\":{},\"cz\":{},\"frames\":[{}],\"calls\":[{}],\"mode2\":{{\"call\":{},\"framed\":{},\"mode\":{},\"bath_on\":{},\"frame_ret\":{},\"state\":{},\"live\":{},\"transitions\":{},\"refusals\":{},\"ledger_count\":{},\"coarse\":{},\"marks\":{},\"count\":{}}}}},",
        alloc.init_ret,
        h(alloc.cz),
        join(alloc.frames.iter().map(|&(r, live, nc)| format!("{{\"ret\":{},\"live\":{},\"ncand\":{}}}", r, live, nc)).collect()),
        join(alloc.calls.iter().map(call_json).collect()),
        call_json(&m2.call),
        m2.framed,
        m2.mode,
        m2.bath_on,
        m2.frame_ret,
        hd(m2.state),
        m2.live,
        m2.transitions,
        m2.refusals,
        m2.ledger_count,
        hd(m2.coarse),
        hd(m2.marks),
        m2.count
    );

    // the referee's own counts and readings (not compared by the gate)
    let named: [(&str, &Report); 4] = [("scene4", &scene4.report), ("types5", &types.report), ("types5b", &typesb.report), ("alloc5", &alloc.report)];
    let mut all = Report::default();
    for (_, r) in &named {
        all.add(r);
    }
    let per = |f: &dyn Fn(&Report) -> String| join(named.iter().map(|(n, r)| format!("\"{}\":{}", n, f(r))).collect());
    let _ = write!(
        json,
        "\"report\":{{\"shake_max_sweeps\":{{{}}},\"shake_cap_hits\":{},\"round_ties\":{},\"ledger_peak\":{{{}}},\"list_misses\":{},\"wall_passes\":{{{}}},\"force_passes\":{{{}}},\"types5\":{{\"past_floor\":[{}],\"dev_mid\":{},\"dev_end\":{},\"slots_zero\":{},\"trans_steps\":{}}}}}",
        per(&|r| r.shake_max_sweeps.to_string()),
        all.shake_cap_hits,
        all.round_ties,
        per(&|r| r.ledger_peak.to_string()),
        all.list_misses,
        per(&|r| r.wall_passes.to_string()),
        per(&|r| r.force_passes.to_string()),
        join(types.past_floor.iter().map(|&(m, ty, d)| format!("{{\"m\":{},\"type\":{},\"depth\":{}}}", m, ty, h(d))).collect()),
        h(types.dev_mid),
        h(types.dev_end),
        types.slots_zero,
        types.report.trans_steps
    );
    json.push_str("}\n");
    let path = concat!(env!("CARGO_MANIFEST_DIR"), "/../../kernel/pins5b.json");
    std::fs::write(path, &json).expect("write pins5b.json");
    println!("wrote {path} ({} bytes)", json.len());

    // what the run printed for the record
    for (n, r) in &named {
        println!(
            "  {n:8} SHAKE max {} sweeps, {} at 200; round ties {}; ledger peak {}; list misses {}; walls pushed at {} of {} passes",
            r.shake_max_sweeps, r.shake_cap_hits, r.round_ties, r.ledger_peak, r.list_misses, r.wall_passes, r.force_passes
        );
    }
    let coarse_steps: Vec<String> = scene4.recs[5..13].iter().map(|r| format!("{}{} {:.6}", r.coarse[0], r.coarse[1], r.epot)).collect();
    println!("  scene4: coarse flags and epot at the eight steps under the empty box: {}", coarse_steps.join(", "));
    let end = scene4.recs.last().unwrap();
    println!(
        "  scene4: live {} across {} refusals {} transitions {} fine {} skip {}; ledger rows {}",
        end.rec.live,
        end.rec.across,
        end.rec.refusals,
        end.rec.transitions,
        end.rec.fine,
        end.rec.skip,
        scene4.ledger.len() / 32
    );
    for row in scene4.ledger.chunks(32) {
        println!(
            "    ledger row t {} tier {} dir {} quantity {:.13} price {}",
            i64::from_le_bytes(row[0..8].try_into().unwrap()),
            i32::from_le_bytes(row[8..12].try_into().unwrap()),
            i32::from_le_bytes(row[12..16].try_into().unwrap()),
            f64::from_le_bytes(row[16..24].try_into().unwrap()),
            f64::from_le_bytes(row[24..32].try_into().unwrap())
        );
    }
    let count = |ty: i32| types.types.iter().filter(|&&x| x == ty).count();
    println!(
        "  types5: init {} ({} refusals), ext {}, types 0/1/2: {}/{}/{}; past the floor at the start: {}",
        types.init_ret,
        types.init_refusals,
        types.ext,
        count(0),
        count(1),
        count(2),
        types.past_floor.iter().map(|&(m, ty, d)| format!("molecule {m} (type {ty}) by {d:.4}")).collect::<Vec<_>>().join(", ")
    );
    let (first, last) = (types.steps.first().unwrap(), types.steps.last().unwrap());
    println!(
        "  types5: T after step 1 {:.2} K, after step 64 {:.2} K; constraint deviation {:.3e} after the steps, {:.3e} after the frames; third slots zero: {}",
        first.temp, last.temp, types.dev_mid, types.dev_end, types.slots_zero
    );
    let fr = types.frames.last().unwrap();
    println!(
        "  types5: after 6 frames live {}, transitions {}, refusals {}, across {}, ledger rows {}, marks {}",
        fr.live, fr.transitions, fr.refusals, fr.across, types.ledger_count, fr.count
    );
    println!("  types5b: init {}, ext {}; refused rows (ret, init_refusals): {:?}", typesb.init_ret, typesb.ext, refused);
    for (phase, name) in ["before the third close", "after the third close"].iter().enumerate() {
        let (r, live, nc) = alloc.frames[phase];
        let of = |kind: i32| alloc.calls[12 * phase..12 * phase + 12].iter().filter(|c| c.kind == kind).map(|c| c.ret.to_string()).collect::<Vec<_>>().join(", ");
        println!("  alloc5 {name}: m_frame {r}, live {live}, composites {nc}; Ring {}; Bits {}", of(0), of(1));
    }
    let agree = alloc.calls.iter().chain(std::iter::once(&m2.call)).all(|c| c.ret == c.draw_ret && c.afine == c.draw_afine);
    println!(
        "  alloc5: Mirror's m_alloc equals holon_draw's Ring and Bits at all {} calls: {agree}; mode 2: m_alloc(1, 216) took {}, after the frame live {}, transitions {}, refusals {}, coarse molecules {} (handed {})",
        alloc.calls.len() + 1,
        m2.call.ret,
        m2.live,
        m2.transitions,
        m2.refusals,
        m2.coarse_set.len(),
        m2.handed_set.len()
    );
}

fn run_horizon(t: &Table5) {
    let clock = std::time::Instant::now();
    let hz = run_horizon5(t, 128);
    println!("horizon5: {:.1} s", clock.elapsed().as_secs_f64());
    let mut json = String::with_capacity(1 << 16);
    let _ = write!(
        json,
        "{{\"profile\":\"release\",\"frames\":{},\"cz\":{},\"S\":[{}],\"fu\":[{}],\"uu\":[{}],\"ratio\":[{}],\"horizon\":{},\"halt\":{},\"states_u\":[{}],\"states_f\":[{}],\"drained\":[{}],\"work\":{},\"work_sum\":{}}}\n",
        hz.frames,
        h(hz.cz),
        ints(&hz.s),
        join(hz.fu.iter().map(|&x| h(x)).collect()),
        join(hz.uu.iter().map(|&x| h(x)).collect()),
        join(hz.ratio.iter().map(|&x| h(x)).collect()),
        hz.horizon.map(|x| x as i64).unwrap_or(-1),
        hz.halt.map(|x| x as i64).unwrap_or(-1),
        join(hz.states_u.iter().map(|&d| hd(d)).collect()),
        join(hz.states_f.iter().map(|&d| hd(d)).collect()),
        join(hz.drained.iter().map(|&(k, d)| format!("{{\"rows\":{},\"fnv\":{}}}", k, hd(d))).collect()),
        h(hz.work),
        h(hz.work_sum)
    );
    let path = concat!(env!("CARGO_MANIFEST_DIR"), "/../../kernel/pins5b_h.json");
    std::fs::write(path, &json).expect("write pins5b_h.json");
    println!("wrote {path} ({} bytes)", json.len());
    println!(
        "horizon5: {} frames read; |S| {}; rows drained {}, most in one frame {}; m_work {:.6} against the drained rows' sum {:.6}",
        hz.frames,
        hz.s.len(),
        hz.drained.iter().map(|x| x.0 as i64).sum::<i64>(),
        hz.drained.iter().map(|x| x.0).max().unwrap_or(0),
        hz.work,
        hz.work_sum
    );
    for hh in 1..=hz.frames {
        println!("  H {hh:3}: fu {:.6} A, uu {:.6} A, ratio {:.6}", hz.fu[hh - 1], hz.uu[hh - 1], hz.ratio[hh - 1]);
    }
    let peak = (0..hz.frames).fold(0, |b, k| if hz.ratio[k] > hz.ratio[b] { k } else { b });
    println!("  the largest ratio in frames 1 to {}: {:.6} at frame {}", hz.frames, hz.ratio[peak], peak + 1);
    match (hz.horizon, hz.halt) {
        (Some(x), _) => println!("  the horizon: ratio first reaches 1.0 at frame {x}"),
        (None, Some(x)) => println!("  no crossing in frames 1 to {}; the framed half halts in frame {x}: a cell conversion outside i32.trunc_f64_s's domain, where the kernel traps", hz.frames),
        (None, None) => println!("  no crossing within 128 frames"),
    }
}

/// The framed half frame by frame, printed and not pinned (Amendment 14 item 4, Amendment 16 item 2): until 128
/// frames or the frame in which it halts.
fn run_probe(t: &Table5) {
    let (mut f, _) = framed_start(t);
    println!("probe: the framed half of horizon5 after every frame. T: m_temp (K). coarse: coarse molecules. trans: m_transitions.");
    println!("  cc, cf, ff: the smallest O-O distance (A) between two coarse molecules of different elements, a coarse and a fine, two fine.");
    println!("  In: the pairs the frame's force passes took as In (both coarse at the pass before, not both now), with the smallest O-O and site-site distance (A) among them and the largest pair energy u (kJ/mol).");
    let dist = |x: f64| if x.is_finite() { format!("{x:.3}") } else { "-".to_string() };
    let opened = |o: &InStats| if o.pairs == 0 { "In   0".to_string() } else { format!("In {:3}  O-O {}  sites {}  u {:.6e}", o.pairs, dist(o.min_oo), dist(o.min_site), o.max_u) };
    let show = |r: &ProbeRow| println!("  frame {:3}: T {:9.2}  coarse {:3}  trans {:4}  cc {}  cf {}  ff {}  {}", r.frame, r.temp, r.coarse, r.transitions, dist(r.cc), dist(r.cf), dist(r.ff), opened(&r.opened));
    show(&probe_row(&mut f, 0));
    for frame in 1..=128usize {
        f.m_frame(1);
        if f.halted() {
            println!("probe: the framed half halts in frame {frame}: a cell conversion outside i32.trunc_f64_s's domain, where the kernel traps; in that frame's force passes: {}", opened(&f.take_in_stats()));
            return;
        }
        f.m_drain();
        show(&probe_row(&mut f, frame));
    }
    println!("probe: 128 frames, no halt");
}

fn main() {
    if cfg!(debug_assertions) {
        eprintln!("pin5b: the tables are the --release build's (SPEC_S5 section 1, Amendment 2 item 3); run with --release");
        std::process::exit(2);
    }
    let mode = match std::env::args().nth(1).as_deref() {
        None => 0,
        Some("table") => 1,
        Some("--horizon") => 2,
        Some("--probe") => 3,
        Some(other) => {
            eprintln!("pin5b: unknown argument {other:?} (none, `table`, `--horizon` or `--probe`)");
            std::process::exit(2);
        }
    };
    // the Mirror's arrays are on the heap; the thread keeps pin5's convention
    std::thread::Builder::new()
        .stack_size(256 << 20)
        .spawn(move || {
            let t = table();
            match mode {
                3 => run_probe(&t),
                2 => run_horizon(&t),
                1 => {
                    write_table(&t);
                }
                _ => {
                    let moltype = write_table(&t);
                    run_pins(&t, &moltype);
                }
            }
        })
        .expect("spawn")
        .join()
        .expect("pin5b");
}
