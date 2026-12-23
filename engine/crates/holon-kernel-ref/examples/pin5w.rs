//! Writes S5w's pins (SPEC_S5 Amendments 26 and 27): `engine/kernel/pins5w.json`, the scripts `home`, `walk`,
//! `cross`, `hop`, `stay`, `edge` and `refuse` at their addresses, run on the referee's `Mirror`
//! (`holon_kernel_ref::water5`, `water5w`). The shape of the pins is `kernel/PINS5W_SHAPE.md`.
//!
//! ```text
//! cargo run --release -p holon-kernel-ref --example pin5w            # pins5w.json, and the readings printed
//! cargo run --release -p holon-kernel-ref --example pin5w -- --print # the readings printed, nothing written
//! ```
//!
//! CONST5, SCENE0 and SCENE1 are read back from `src_s5/9a_table5.wat`, which `pin5` writes. Like `pin5`, it
//! refuses to run without `--release`. The scripts do not read one another, so they run on as many threads as
//! the machine has cores; each script's values do not depend on the thread it ran on.

use holon_kernel_ref::water5::*;
use holon_kernel_ref::water5w::*;
use std::fmt::Write as _;

fn h(x: f64) -> String {
    format!("\"0x{:016x}\"", x.to_bits())
}

fn hd(x: u64) -> String {
    format!("\"0x{:016x}\"", x)
}

fn join(v: Vec<String>) -> String {
    v.join(",")
}

fn addr(a: &[i64; 3]) -> String {
    format!("[\"{}\",\"{}\",\"{}\"]", a[0], a[1], a[2])
}

fn table() -> Table5 {
    let path = concat!(env!("CARGO_MANIFEST_DIR"), "/../../kernel/src_s5/9a_table5.wat");
    let text = std::fs::read_to_string(path).expect("src_s5/9a_table5.wat (pin5 writes it)");
    parse_table_wat(&text).expect("9a_table5.wat parses")
}

/// The values of a frame's record, in `frame_fields`' order.
const FRAME_FIELDS: &str = "\"state\",\"walk\",\"marks\",\"work\",\"ground_x\",\"ground_y\",\"ground_z\",\"e_kin\",\"e_pot\",\"n\",\"live\",\"fine\",\"skip\",\"transitions\",\"refusals\",\"across\",\"span_x\",\"span_y\",\"touched\",\"rows\",\"rows_fnv\"";

fn frame_json(f: &WFrame) -> String {
    format!(
        "[{},{},{},{},{},{},{},{},{},{},{},{},{},{},{},{},{},{},{},{},{}]",
        hd(f.state),
        hd(f.walk),
        hd(f.marks),
        h(f.work),
        h(f.ground[0]),
        h(f.ground[1]),
        h(f.ground[2]),
        h(f.ekin),
        h(f.epot),
        f.n,
        f.live,
        f.fine,
        f.skip,
        f.transitions,
        f.refusals,
        f.across,
        h(f.span[0]),
        h(f.span[1]),
        f.touched,
        f.rows,
        hd(f.rows_fnv)
    )
}

fn place_json(p: &WPlace) -> String {
    format!(
        "{{\"before\":{},\"ret\":{},\"n\":{},\"bank\":{},\"bank_digest\":{},\"touched\":{},\"walk\":{},\"legs\":{},\"work\":{},\"ground\":[{},{},{}],\"addr\":{}}}",
        p.before,
        p.ret,
        p.n,
        p.bank,
        hd(p.bank_digest),
        p.touched,
        hd(p.walk),
        p.legs,
        h(p.work),
        h(p.ground[0]),
        h(p.ground[1]),
        h(p.ground[2]),
        addr(&p.addr)
    )
}

/// A read of the counts: for each level 1 to 27 its composites' counts, whole, as decimal text; a level whose
/// composites all read one count is written as that one.
fn counts_json(c: &WCounts) -> String {
    let mut levels: Vec<String> = Vec::with_capacity(27);
    let mut at = 0usize;
    for l in 1..=27 {
        let nj = if l == 1 {
            36
        } else if l == 27 {
            1
        } else {
            27
        };
        let vals: Vec<u128> = (0..nj).map(|j| (c.words[at + 2 * j] as u128) | ((c.words[at + 2 * j + 1] as u128) << 64)).collect();
        at += 2 * nj;
        let same = vals.iter().all(|&v| v == vals[0]);
        let list: Vec<String> = if same { vec![format!("\"{}\"", vals[0])] } else { vals.iter().map(|v| format!("\"{v}\"")).collect() };
        levels.push(format!("[{}]", join(list)));
    }
    assert_eq!(at, c.words.len());
    format!("{{\"after\":{},\"addr\":{},\"levels\":[{}]}}", c.after, addr(&c.addr), join(levels))
}

fn ref_json(r: &WRef) -> String {
    format!(
        "{{\"r\":{},\"reach_fine\":{},\"passes\":{},\"visited\":{},\"skip_shadow\":{},\"walk_miss\":{},\"rest_moved\":{},\"ret_neq\":{},\"live0\":{},\"in_elements0\":{},\"outside_most\":{},\"bank_most\":{},\"n_most\":{},\"n_least\":{},\"fine_most\":{}}}",
        h(r.r),
        h(r.reach_fine),
        r.passes,
        r.visited,
        r.skip_shadow,
        r.walk_miss,
        r.rest_moved,
        r.ret_neq,
        r.live0,
        r.in_elements0,
        r.outside_most,
        r.bank_most,
        r.n_most,
        r.n_least,
        r.fine_most
    )
}

fn looks_fnv(looks: &[[f64; 4]]) -> u64 {
    let mut b = Vec::with_capacity(32 * looks.len());
    for l in looks {
        for v in l {
            b.extend_from_slice(&v.to_le_bytes());
        }
    }
    holon_kernel_ref::nucleus3::fnv_bytes(&b)
}

fn run_json(r: &WRun) -> String {
    let (kind, a, b) = match r.script {
        Script::Home(a) => ("home", a, None),
        Script::Walk(a) => ("walk", a, None),
        Script::Cross(a) => ("cross", a, None),
        Script::Hop(a, b) => ("hop", a, Some(b)),
        Script::Stay(a) => ("stay", a, None),
        Script::Edge(a) => ("edge", a, None),
    };
    let b = match b {
        Some(b) => format!(",\"b\":{}", addr(&b)),
        None => String::new(),
    };
    format!(
        "{{\"name\":\"{}\",\"kind\":\"{}\",\"a\":{}{},\"ops_fnv\":{},\"begin\":{{\"ret\":{},\"addr\":{}}},\"looks_n\":{},\"looks_fnv\":{},\"frames\":[{}],\"places\":[{}],\"counts\":[{}],\"ref\":{}}}",
        r.script.name(),
        kind,
        addr(&a),
        b,
        hd(r.ops_fnv),
        r.begin_ret,
        addr(&r.begin_addr),
        r.looks.len(),
        hd(looks_fnv(&r.looks)),
        join(r.frames.iter().map(frame_json).collect()),
        join(r.places.iter().map(place_json).collect()),
        join(r.counts.iter().map(counts_json).collect()),
        ref_json(&r.refe)
    )
}

fn print_run(r: &WRun) {
    let f = r.frames.last().expect("a script of no frame");
    let span = |k: usize| r.frames.iter().map(|f| f.span[k]).fold(0.0f64, f64::max);
    let touched = r.frames.iter().map(|f| f.touched).max().unwrap_or(0);
    println!(
        "  {}: {} frames; r {:.3} Å over {} passes (a fine oxygen within {:.3} Å); span x {:.3}, y {:.3} Å; touched at most {}; n {} to {}; fine at most {}; bank at most {} of {} stacks outside; moved at rest {}, returned unequal {}, missed by the walk {}; m_work {:+.6}",
        r.script.name(),
        r.frames.len(),
        r.refe.r,
        r.refe.passes,
        r.refe.reach_fine,
        span(0),
        span(1),
        touched,
        r.refe.n_least,
        r.refe.n_most,
        r.refe.fine_most,
        r.refe.bank_most,
        r.refe.outside_most,
        r.refe.rest_moved,
        r.refe.ret_neq,
        r.refe.walk_miss,
        f.work
    );
    for p in &r.places {
        println!(
            "      placement before frame {}: {} columns; n {}; bank {}; touched {}; legs {}; the walk's work {:+.6}; at ({}, {}, {})",
            p.before, p.ret, p.n, p.bank, p.touched, p.legs, p.work, p.addr[0], p.addr[1], p.addr[2]
        );
    }
    if let Script::Edge(a) = r.script {
        // the two composites on either side of the boundary the focus stands at: level 3 at X = 9, level 26 at 3^25
        let l = if a == E0 { 3 } else { 26 };
        let g = 3888u128 * 27u128.pow(l as u32 - 3);
        let ks: Vec<String> = r
            .counts
            .iter()
            .map(|c| {
                let (lo, hi) = (word(&c.words, l, 0), word(&c.words, l, 1));
                format!("{}/{:+}/{:+}", c.after, (lo as i128) - (g as i128), (hi as i128) - (g as i128))
            })
            .collect();
        println!("      level {l}, frames/low side/high side less G_{l}: {}", ks.join(" "));
    }
}

/// The count of composite `(L, j)` in a read's words.
fn word(words: &[u64], l: usize, j: usize) -> u128 {
    let at = if l == 1 { 2 * j } else { 72 + (l - 2) * 54 + 2 * j };
    (words[at] as u128) | ((words[at + 1] as u128) << 64)
}

fn main() {
    if cfg!(debug_assertions) {
        eprintln!("pin5w: the table is the release build's; run with --release");
        std::process::exit(2);
    }
    let write = match std::env::args().nth(1).as_deref() {
        None => true,
        Some("--print") => false,
        Some(other) => {
            eprintln!("pin5w: unknown argument {other:?} (none or `--print`)");
            std::process::exit(2);
        }
    };
    let t = table();
    let clock = std::time::Instant::now();
    let (runs, refuse, _) = run_all(&t);
    println!("pin5w: the scripts on Mirror, {:.1} s", clock.elapsed().as_secs_f64());
    for r in &runs {
        print_run(r);
    }
    let by_hand = refuse_by_hand();
    println!(
        "  refuse: {} calls; m_walk_refusals {} at the end; item 11 counts {} by hand",
        refuse.len(),
        refuse.last().map(|c| c.refusals).unwrap_or(0),
        by_hand.last().map(|c| c.2).unwrap_or(0)
    );
    // the record itself, read on a fresh instance: the same for every script
    let (g, cols, cells, side, cz, closes, live0, in_el0) = {
        let (m, ret) = begin(&t, A0);
        assert_eq!(ret, 1);
        let g: Vec<u128> = (3..=27).map(|l| m.walk_g(l)).collect();
        let cols: Vec<usize> = (0..81).map(|c| m.walk_gen_count(c)).collect();
        let cells: Vec<i32> = (0..CELLS_MESH).map(|c| m.walk_gen_cell(c)).collect();
        let (live0, in_el0) = m.walk_elements();
        let closes = m.m_closes();
        (g, cols, cells, m.m_side(), m.m_walk_cz(), closes, live0, in_el0)
    };
    println!(
        "  the record: {} elements alive holding {} molecules, {} alone; the columns hold {} to {} molecules; cz {:.6} Å; taken at close {}",
        live0,
        in_el0,
        N_MESH - in_el0,
        cols.iter().min().unwrap(),
        cols.iter().max().unwrap(),
        cz,
        closes
    );
    if write {
        let mut json = String::with_capacity(4 << 20);
        let _ = write!(
            json,
            "{{\"profile\":\"release\",\"side\":{},\"e\":{},\"cz\":{},\"gen\":{{\"closes\":{},\"live\":{},\"in_elements\":{},\"columns\":[{}],\"cells\":[{}],\"g\":[{}]}},\"frame_fields\":[{}],\"scripts\":[{}],\"refuse\":[{}]}}\n",
            h(side),
            h(side / 9.0),
            h(cz),
            closes,
            live0,
            in_el0,
            join(cols.iter().map(|c| c.to_string()).collect()),
            join(cells.iter().map(|c| c.to_string()).collect()),
            join(g.iter().map(|v| format!("\"{v}\"")).collect()),
            FRAME_FIELDS,
            join(runs.iter().map(run_json).collect()),
            join(refuse.iter().map(|c| format!("[{},{},{},{}]", c.ret, c.why, c.refusals, hd(c.walk))).collect())
        );
        let path = concat!(env!("CARGO_MANIFEST_DIR"), "/../../kernel/pins5w.json");
        std::fs::write(path, &json).expect("write pins5w.json");
        println!("wrote {path} ({} bytes)", json.len());
    }
}
