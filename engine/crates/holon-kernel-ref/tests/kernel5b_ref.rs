//! The referee's own checks for S5b (`engine/kernel/SPEC_S5.md` section 10 as Amendment 13 settles it): the type
//! table reads back; S5b's regions are disjoint; `Mirror`'s allocator equals `holon_draw::alloc`'s `Ring` and
//! `Bits`; scene 4's hand counts; the typed scene's readings; the refused rows; and S5a's pins are what this
//! `Mirror`, with the type column in place, computes.
//!
//! ```text
//! cargo test --release -p holon-kernel-ref --test kernel5b_ref -- --nocapture --test-threads=1
//! ```
//!
//! `horizon5` is not run here: Amendment 13 item 8 puts its first run after the gates are green, and
//! `examples/pin5b.rs --horizon` is that run. The scripts read `rows5`'s table as `examples/pin5.rs` forms it, which
//! is the release build's, so the tests that need it run under `--release` only.

use holon_kernel_ref::water5::*;
use holon_kernel_ref::water5b::*;

fn big<T: Send + 'static>(f: impl FnOnce() -> T + Send + 'static) -> T {
    std::thread::Builder::new().stack_size(256 << 20).spawn(f).expect("spawn").join().expect("the case")
}

fn table() -> Table5 {
    let path = concat!(env!("CARGO_MANIFEST_DIR"), "/../../kernel/src_s5/9a_table5.wat");
    let text = std::fs::read_to_string(path).expect("kernel/src_s5/9a_table5.wat (written by examples/pin5.rs)");
    parse_table_wat(&text).expect("9a_table5.wat parses")
}

fn release() -> bool {
    !cfg!(debug_assertions)
}

/// `rows5`'s table as `examples/pin5.rs` forms it (`powi` on constant operands).
fn rows5() -> Vec<u8> {
    const S: f64 = 3.0;
    const RC5: f64 = 5.5;
    rows5_rows((S / RC5).powi(6), (S / RC5).powi(12))
}

fn ledger_rows(b: &[u8]) -> Vec<(i64, i32, i32, f64, f64)> {
    b.chunks(32)
        .map(|r| {
            (
                i64::from_le_bytes(r[0..8].try_into().unwrap()),
                i32::from_le_bytes(r[8..12].try_into().unwrap()),
                i32::from_le_bytes(r[12..16].try_into().unwrap()),
                f64::from_le_bytes(r[16..24].try_into().unwrap()),
                f64::from_le_bytes(r[24..32].try_into().unwrap()),
            )
        })
        .collect()
}

#[test]
fn the_type_table_reads_back_and_regenerates() {
    let t = table();
    let text = std::fs::read_to_string(concat!(env!("CARGO_MANIFEST_DIR"), "/../../kernel/src_s5/9b_table5b.wat")).unwrap();
    let moltype = parse_table_b_wat(&text).expect("9b_table5b.wat parses");
    assert_eq!(moltype, moltype_default(t.values().sinh), "9b_table5b.wat is the default rows on CONST5's sinh");
    assert_eq!(table_b_wat(&moltype), text, "9b_table5b.wat is table_b_wat of its own bytes");
    // row 0 is water as SPEC section 3 writes it, bit for bit
    let rows = default_types(t.values().sinh);
    let w = &rows[0];
    use holon_render::tip3p::{MASS, OH};
    assert_eq!(w.mass_total.to_bits(), ((MASS[0] + MASS[1]) + MASS[2]).to_bits());
    assert_eq!((w.cons[0].2.to_bits(), w.cons[1].2.to_bits()), (OH.to_bits(), OH.to_bits()));
    assert_eq!(w.cons[2].2.to_bits(), ((2.0 * OH) * t.values().sinh).to_bits());
    assert_eq!((rows[1].mass_total, rows[2].mass_total), (24.0, 19.0));
    assert_eq!(moltype.len(), MOLTYPE_BYTES);
}

#[test]
fn m9_every_region_of_s5b_is_disjoint_and_inside_page_488() {
    let r = regions_b();
    for pair in r.windows(2) {
        assert!(pair[0].end <= pair[1].base, "{:?} overlaps {:?}", pair[0], pair[1]);
    }
    for x in &r {
        assert!(x.base < x.end && x.end <= MEMORY_END, "{x:?} outside 0x1E90000");
    }
    assert_eq!(r.len(), regions().len() + 2);
    let named = |n: &str| *r.iter().find(|x| x.name == n).unwrap();
    assert_eq!((named("MTYPE5").base, named("MTYPE5").end), (0x1E8_F400, 0x1E8_F640));
    assert_eq!((named("MOLTYPE5").base, named("MOLTYPE5").end), (0x1E8_F900, 0x1E8_FBA0));
}

#[test]
fn scene4_gives_the_hand_counts() {
    let s = big(|| run_scene4(&table()));
    assert_eq!(s.recs.len(), 15);
    assert_eq!((s.recs[1].rec.ret, s.recs[1].bath_on), (1, 1), "m_init_b(4, 0) starts the scene with the bath on");
    for r in &s.recs[2..] {
        assert_eq!(r.bath_on, 0, "the bath is off after {}", r.call);
    }
    // the eight coarse steps: both molecules coarse, the wall all of epot5
    for r in &s.recs[5..13] {
        assert_eq!(r.coarse, [1, 1]);
        assert!(r.epot > 0.0);
    }
    let end = &s.recs[14].rec;
    assert_eq!((end.live, end.across, end.refusals, end.transitions, end.fine, end.skip), (1, 0, 0, 4, 32, 8));
    let rows = ledger_rows(&s.ledger);
    let shape: Vec<(i64, i32, i32, f64)> = rows.iter().map(|r| (r.0, r.1, r.2, r.4)).collect();
    assert_eq!(shape, vec![(24, 5, 1, 2.0), (25, 5, 3, 1.0), (32, 5, 2, 2.0), (33, 5, 3, 1.0)]);
    assert!(rows[0].3 < 0.0);
    let work = rows.iter().fold(0.0f64, |a, r| a + r.3);
    assert_eq!(work.to_bits(), s.recs[14].work.to_bits(), "m_work is the rows' left-to-right sum");
    println!("scene4: q1 {:.13}, q2 {:.13}, q1 + q2 {:.3e}", rows[0].3, rows[2].3, rows[0].3 + rows[2].3);
}

#[test]
fn types5_holds_its_rows() {
    if !release() {
        println!("types5 reads rows5's table, the release build's: not run under debug");
        return;
    }
    let (ty, tyb, refused) = big(|| {
        let t = table();
        let rows = rows5();
        (run_types5(&t, &rows), run_types5b(&t), run_refused5(&t, &rows))
    });
    assert_eq!((ty.init_ret, ty.init_refusals), (1, 0));
    assert_eq!(ty.ext, 1.2);
    let count = |x: i32| ty.types.iter().filter(|&&y| y == x).count();
    assert_eq!((count(0), count(1), count(2)), (58, 58, 28));
    assert!(ty.past_floor.iter().any(|x| x.1 == 1) && ty.past_floor.iter().any(|x| x.1 == 2), "a molecule of type 1 and of type 2 are past the floor");
    assert!(ty.past_floor.iter().all(|x| x.1 != 0), "no molecule of type 0 is past the floor at the start");
    assert!(ty.dev_mid <= 1e-6 && ty.dev_end <= 1e-6, "constraints within the bond edge: {:e}, {:e}", ty.dev_mid, ty.dev_end);
    assert!(ty.slots_zero);
    assert_eq!(ty.report.shake_cap_hits, 0);
    assert_eq!(ty.report.list_misses, 0);
    // m_rigid: molecule 0 is the diatomic (om = +0.0 and its third site +0.0), 2 water, 4 the triangle
    assert_eq!((ty.types[0], ty.types[2], ty.types[4]), (1, 0, 2));
    assert!(ty.rigid[6..9].iter().chain(&ty.rigid[12..15]).all(|x| x.to_bits() == 0));
    assert!(ty.rigid[15 + 12..15 + 15].iter().any(|&x| x != 0.0) && ty.rigid[30 + 12..30 + 15].iter().any(|&x| x != 0.0));
    assert_eq!((tyb.init_ret, tyb.ext.to_bits()), (1, holon_render::tip3p::OH.to_bits()));
    assert_eq!(refused, vec![(0, 1), (0, 1), (1, 0)]);
    println!("types5: past the floor {:?}; deviation {:.3e}, {:.3e}; SHAKE max {} sweeps", ty.past_floor, ty.dev_mid, ty.dev_end, ty.report.shake_max_sweeps);
}

#[test]
fn mirrors_allocator_is_the_draw_crates() {
    let a = big(|| run_alloc5(&table()));
    assert_eq!(a.init_ret, 1);
    assert_eq!(a.calls.len(), 24);
    for c in a.calls.iter().chain(std::iter::once(&a.mode2.call)) {
        assert_eq!((c.ret, c.afine), (c.draw_ret, c.draw_afine), "m_alloc({}, {}) against holon_draw", c.kind, c.budget);
    }
    // before the third close every composite is one molecule and the two kinds select the same set
    assert_eq!((a.frames[0].1, a.frames[0].2), (0, 144));
    for j in 0..6 {
        let (ring, bits) = (&a.calls[j], &a.calls[6 + j]);
        assert_eq!((ring.kind, bits.kind, ring.budget, bits.budget), (0, 1, 72 * (j as i64 + 1), 72 * (j as i64 + 1)));
        assert_eq!((ring.ret, ring.afine), (bits.ret, bits.afine));
    }
    // after it Bits takes at least as many composites at every budget
    assert!(a.frames[1].1 > 0);
    for j in 0..6 {
        let (ring, bits) = (&a.calls[12 + j], &a.calls[18 + j]);
        assert!(bits.ret >= ring.ret, "budget {}: Bits {} against Ring {}", ring.budget, bits.ret, ring.ret);
    }
    // mode 2: a molecule is coarse exactly when it was a member of an element with afine 0 at the call
    let m = &a.mode2;
    assert_eq!((m.framed, m.mode, m.bath_on), (1, 2, 0));
    assert_eq!(m.coarse_set, m.handed_set);
    assert!(!m.coarse_set.is_empty());
    println!(
        "alloc5: composites {} then {}; Ring {:?}; Bits {:?}; mode 2 hands up {} molecules",
        a.frames[0].2,
        a.frames[1].2,
        a.calls[12..18].iter().map(|c| c.ret).collect::<Vec<_>>(),
        a.calls[18..24].iter().map(|c| c.ret).collect::<Vec<_>>(),
        m.coarse_set.len()
    );
}

/// S5a's pins against this `Mirror`: every state digest of the eight scripts, searched for in `pins5.json` in the
/// order the file holds them. The file's bytes are `pin5`'s (`pins5.sha256`); this reads that the `Mirror` here, with
/// the type column in place, still gives them.
#[test]
fn s5as_pins_are_this_mirrors() {
    if !release() {
        println!("pins5.json is the release build's: not read under debug");
        return;
    }
    let pins = std::fs::read_to_string(concat!(env!("CARGO_MANIFEST_DIR"), "/../../kernel/pins5.json")).expect("pins5.json");
    let out = big(|| {
        let t = table();
        let rows = rows5();
        (run_quench5(&t), run_slab5(&t, 0), run_slab5(&t, 1), run_rows5(&t, &rows), run_framed5(&t), run_wall5(&t, None), run_wall5(&t, Some(&rows)), run_fence5(&t))
    });
    let (quench, slab0, slab1, rows, framed, wall, wallb, fence) = out;
    let hd = |x: u64| format!("\"0x{:016x}\"", x);
    let section = |key: &str| -> usize { pins.find(&format!("\"{key}\":")).unwrap_or_else(|| panic!("pins5.json has no {key}")) };
    let follow = |key: &str, field: &str, digests: &[u64]| {
        let mut at = section(key);
        for (k, &d) in digests.iter().enumerate() {
            let want = format!("{field}{}", hd(d));
            match pins[at..].find(&want) {
                Some(o) => at += o + want.len(),
                None => panic!("{key}: digest {k} ({}) is not in pins5.json after the one before it", hd(d)),
            }
        }
    };
    follow("quench5", "\"state\":", &quench.chunks.iter().map(|c| c.state).collect::<Vec<_>>());
    follow("quench5", "\"state\":", &[quench.state]);
    follow("slab5_0", "", &slab0.states);
    follow("slab5_1", "", &slab1.states);
    follow("rows5", "", &rows.states);
    follow("framed5", "\"state\":", &framed.frames.iter().map(|f| f.state).collect::<Vec<_>>());
    follow("framed5", "\"marks\":", &framed.frames.iter().map(|f| f.marks).collect::<Vec<_>>());
    follow("wall5", "\"state\":", &wall.steps.iter().map(|s| s.state).collect::<Vec<_>>());
    follow("wall5b", "\"state\":", &wallb.steps.iter().map(|s| s.state).collect::<Vec<_>>());
    follow("fence5", "\"state\":", &fence.recs.iter().map(|r| r.state).collect::<Vec<_>>());
    follow("fence5_end", "\"f5\":", &[fence.f5]);
    println!(
        "S5a's pins on this Mirror: quench5 {} chunks, slab5 {} and {} digests, rows5 {}, framed5 {} frames, wall5 and wall5b {} steps each, fence5 {} records",
        quench.chunks.len(),
        slab0.states.len(),
        slab1.states.len(),
        rows.states.len(),
        framed.frames.len(),
        wall.steps.len(),
        fence.recs.len()
    );
}
