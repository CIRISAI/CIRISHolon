//! L0 of S5l (`engine/kernel/briefs/LAW.md`, brief 9): the referee's own checks of the molecule's law, read before
//! any other S5l test.
//!
//! (a) `pins5l.json` and `src_s5l/9l_table5l.wat` are what this referee computes, and what `pin5`, `pin5b`, `pin5r`
//! and `pin5k` write is byte for byte the committed files (the other pin files up to `pins5q.json` are
//! `kernel5q_ref`'s Q0 (a)); (b) record 1 under the engine's shape has its hash, and that shape is the engine's;
//! (c) law 0's record through `l_law` on the booted Mirror moves no table byte, and the column under law 0 is the
//! bench's; (d) in bohr and hartree with the host's exponential, `m_e_pot` equals the engine's `Sim::e_seam` by bits
//! on the 65 dimers, for each seam column alone and for the five together.
//!
//! ```text
//! cargo test --release -p holon-kernel-ref --test kernel5l_ref -- --nocapture --test-threads=1
//! ```

use holon_chem::elements::{HYDROGEN, OXYGEN};
use holon_chem::pair::{generate_pair_table, PairTable};
use holon_chem::{trimer, water};
use holon_kernel_ref::nucleus3::fnv_bytes;
use holon_kernel_ref::water5::bench::ice_table;
use holon_kernel_ref::water5::law::*;
use holon_kernel_ref::water5::{parse_table_wat, Mirror, Table5};
use holon_kernel_ref::water5l::*;
use holon_render::bank::Host;
use holon_render::field::{water_charge_at_pin, WATER_PIN_R_BOHR, WATER_PIN_THETA_RAD};
use holon_render::seam::{SeamModel, SeamPlant};
use holon_render::sim::{Boundary, Dims, Sim};
use holon_render::{load_pair_table, TABLE_OK};
use std::sync::OnceLock;

fn release() -> bool {
    !cfg!(debug_assertions)
}

fn kernel_file(name: &str) -> String {
    format!("{}/../../kernel/{name}", env!("CARGO_MANIFEST_DIR"))
}

fn table() -> &'static Table5 {
    static T: OnceLock<Table5> = OnceLock::new();
    T.get_or_init(|| {
        let text = std::fs::read_to_string(kernel_file("src_s5/9a_table5.wat")).expect("src_s5/9a_table5.wat");
        parse_table_wat(&text).expect("9a_table5.wat parses")
    })
}

// ---------------------------------------------------------------------------------------------- (a)

#[test]
fn l0a_the_pins_are_what_this_referee_computes() {
    if !release() {
        println!("the pins are the release build's: not read under debug");
        return;
    }
    let (t, ds) = (table(), dimers());
    let l = Table5l::new(t, shape(), &ds);
    let runs = run_all(t, &l);
    let refuse = runs.last().expect("refuse is the last script");
    assert_eq!(refuse.recs.len(), 59, "57 calls after the opening two");
    assert_eq!(refuse.recs[58][8], Cell::Int(42), "refused by l_law and l_dimer");
    let mut bytes = 0;
    for (name, text) in [("pins5l.json", pins_json(t, &l, &ds, &runs)), ("src_s5l/9l_table5l.wat", l.wat())] {
        let file = std::fs::read(kernel_file(name)).unwrap_or_else(|e| panic!("{name}: {e}"));
        assert!(file == text.as_bytes(), "{name} is not what this referee computes");
        bytes += file.len();
    }
    println!("L0 (a): pins5l.json and src_s5l/9l_table5l.wat are what this referee computes ({bytes} bytes)");
}

#[test]
fn l0a_the_earlier_pins_are_byte_unchanged_when_written_again() {
    if !release() {
        println!("the pins are the release build's: not written under debug");
        return;
    }
    let names = [
        "pins5.json",
        "pins5b.json",
        "pins5b_h.json",
        "pins5r.json",
        "pins5k.json",
        "src_s5/9a_table5.wat",
        "src_s5/9b_table5b.wat",
        "src_s5k/9j_table5k.wat",
    ];
    let read = || names.map(|n| std::fs::read(kernel_file(n)).unwrap_or_else(|e| panic!("{n}: {e}")));
    let before = read();
    let cargo = std::env::var("CARGO").unwrap_or_else(|_| "cargo".to_string());
    let engine = format!("{}/../..", env!("CARGO_MANIFEST_DIR"));
    let horizon = &["--", "--horizon"][..];
    for (example, args) in [("pin5", &[][..]), ("pin5b", &[]), ("pin5b", horizon), ("pin5r", &[]), ("pin5k", &[])] {
        let out = std::process::Command::new(&cargo)
            .current_dir(&engine)
            .args(["run", "-q", "--release", "-p", "holon-kernel-ref", "--example", example])
            .args(args)
            .output()
            .expect("cargo runs");
        assert!(out.status.success(), "{example} {args:?} fails: {}", String::from_utf8_lossy(&out.stderr));
    }
    let after = read();
    for k in 0..names.len() {
        assert!(before[k] == after[k], "{} moved when this referee wrote it again", names[k]);
    }
    println!(
        "L0 (a): the pins of S5, S5b, S5r and S5k and their tables, written again, are byte-unchanged ({} bytes)",
        after.iter().map(|b| b.len()).sum::<usize>()
    );
}

// ---------------------------------------------------------------------------------------------- (b)

#[test]
fn l0b_record_1_under_the_engines_shape() {
    let s = shape_engine();
    let r = law1(s);
    let b = r.bytes();
    assert_eq!(b.len(), LREC_BYTES);
    assert_eq!(Record::read(&b), r, "the record its bytes hold");
    assert_eq!(fnv_bytes(&b), 0x210e_1a22_4b98_662e, "record 1's hash under the engine's shape");
    let half = 0.5 * WATER_PIN_THETA_RAD;
    let engine = [WATER_PIN_R_BOHR, half.sin(), half.cos(), water_charge_at_pin()];
    let mine = [s.arm, s.sine, s.cosine, s.charge];
    assert_eq!(engine.map(f64::to_bits), mine.map(f64::to_bits), "the engine's pin: {engine:?} against {mine:?}");
    println!("L0 (b): record 1 under shape_engine() has its hash; the shape's four words are the engine's by bits");
}

// ---------------------------------------------------------------------------------------------- (c)

#[test]
fn l0c_law_0_comes_back() {
    let t = table();
    let l = Table5l::new(t, shape(), &dimers());
    let h = hashes(t, &l);
    let mut m = Mirror::new_law(t, &l);
    m.m_boot();
    let read = |m: &Mirror| (m.const5().to_vec(), m.moltype().to_vec(), m.l_digest());
    let boot = read(&m);
    assert_eq!(m.l_law(0, 0, h.lf0), 0);
    assert!(read(&m) == boot, "law 0's record moves a byte of the boot's tables, or l_digest");
    assert_eq!(m.l_law(1, 0, h.lf1), 0);
    let law1 = read(&m);
    assert!(law1.0 != boot.0 && law1.1 != boot.1 && law1.2 != boot.2, "law 1 is laid");
    assert_eq!(m.l_law(0, 0, h.lf0), 0);
    assert!(read(&m) == boot, "law 0's record after law 1's is not the boot's tables");
    // a column laid after law 1 and law 0 is the boot's, and law 1's is not
    let mut k = Mirror::new_law(t, &l);
    k.m_boot();
    let column = |m: &mut Mirror, nz: i32| {
        assert_eq!(m.k_column(nz, 22.0, 7.62, 30.0, fnv_bytes(ice_table())), 1);
        record(m, 1, true)
    };
    let mut w = Mirror::new_law(t, &l);
    w.m_boot();
    assert_eq!(w.l_law(1, 0, h.lf1), 0);
    for nz in [2, 10] {
        let boot = column(&mut k, nz);
        assert_eq!(column(&mut m, nz), boot, "the column of {nz} cells under law 0");
        assert!(column(&mut w, nz) != boot, "the column of {nz} cells under law 1 is law 0's");
        k.m_boot();
        m.m_boot();
        w.m_boot();
    }
    println!(
        "L0 (c): law 0's record through l_law moves no byte of the tables; its columns are the boot's, and law 1's \
         are not"
    );
}

// ---------------------------------------------------------------------------------------------- (d)

/// The engine's tables, as `holon-render/tests/common/quartet.rs` banks them for every scene: the pair curves of 48
/// knots and the two three-body tables. The O-O slot here holds the O-H curve, for its own takes minutes to solve and
/// nothing behind `e_seam` reads it: a pair of two units is the seam's and not the table's (`seam_drops_pair`), and a
/// unit is read from the O-H curve (`units_reading`).
struct Bank {
    pairs: [PairTable; 3],
    trimer: trimer::TrimerTable,
    water: water::WaterTable,
}

fn bank() -> Bank {
    let hh = generate_pair_table(HYDROGEN, HYDROGEN, 48);
    let oh = generate_pair_table(OXYGEN, HYDROGEN, 48);
    let mut oo = oh.clone();
    (oo.meta.z_a, oo.meta.z_b) = (8, 8);
    let path = format!("{}/../holon-chem/tests/data/s2/s2_water_table.txt", env!("CARGO_MANIFEST_DIR"));
    Bank {
        pairs: [hh, oh, oo],
        trimer: trimer::generate().expect("the H3 table"),
        water: water::from_text(&std::fs::read_to_string(path).expect("the (O, H, H) table")).expect("it parses"),
    }
}

/// `compare0_harvest.rs`'s `engine_dimer`, its calls in its order up to the seam, with the six atoms at the record's
/// own centres.
fn engine_dimer(b: &Bank, sites: &[[f64; 3]; 6]) -> Box<Sim> {
    let mut s = Box::new(Sim::empty());
    for t in &b.pairs {
        assert_eq!(load_pair_table(&mut s, t, Host::Native), TABLE_OK);
    }
    s.trimer = b.trimer.clone();
    s.water = b.water.clone();
    s.reset(6);
    for (i, r) in sites.iter().enumerate() {
        assert!(s.set_species(i, if i % 3 == 0 { OXYGEN } else { HYDROGEN }));
        let a = &mut s.atoms[i];
        (a.x, a.y, a.z) = (r[0], r[1], r[2]);
        (a.vx, a.vy, a.vz) = (0.0, 0.0, 0.0);
    }
    s.many_body_order = 0;
    s.dims = Dims::Three;
    s.boundary = Boundary::Open;
    s.width = 80.0;
    s.height = 30.0;
    s.depth = 30.0;
    s.sync_species();
    s.adopt_table_timescale();
    s.rebase();
    s.set_field(true, Some(shape_engine().charge)).expect("open box admits the field");
    s.seam_plant = SeamPlant::None;
    s
}

/// `engine_dimer`'s last three calls: the seam's energy (hartree).
fn e_seam(s: &mut Sim, seam: SeamModel) -> f64 {
    s.set_seam(Some(seam)).expect("no acuity frame");
    s.refresh_pairs();
    s.compute_forces();
    s.e_seam
}

/// The engine's seam with the columns `on` of a record: the ten words, the record's cut, no dispersion, no table.
fn engine_seam(r: &Record, on: i32) -> SeamModel {
    let word = |bit: i32, x: f64| if on & bit != 0 { x } else { 0.0 };
    let [oo, ho, hh] = r.slots;
    SeamModel {
        a: word(COL_WALL, oo[0]),
        b: oo[1],
        a_oh: word(COL_WALL << 1, ho[0]),
        b_oh: ho[1],
        a_hh: word(COL_WALL << 2, hh[0]),
        b_hh: hh[1],
        p: word(COL_CONTACT << 1, ho[2]),
        c: ho[3],
        p_hh: word(COL_CONTACT << 2, hh[2]),
        c_hh: hh[3],
        r_cut: r.rc,
        ..SeamModel::NO_WALL
    }
}

fn the_engines_seam() {
    let (t, ds) = (table(), dimers());
    assert_eq!([5, 64].map(|k| ds[k].name.as_str()), ["linear_R2.9", "twistbent_R2.7_tw20_t85_d0"], "the rows");
    let mut l = Table5l::new(t, shape(), &ds);
    // the record's own units: hartree and bohr
    let one = 1.0f64.to_le_bytes();
    let at = LBANK_HEAD + LREC_BYTES;
    l.bank[at + 32..at + 40].copy_from_slice(&one);
    l.bank[at + 40..at + 48].copy_from_slice(&one);
    l.nodes[8..16].copy_from_slice(&one);
    let h = hashes(t, &l);
    let r = Record::read(l.record(1));
    let mut m = Mirror::new_law(t, &l);
    m.laws.exp = f64::exp;
    let columns = [
        (121, "the wall O-O"),
        (117, "the wall H-O"),
        (109, "the wall H-H"),
        (93, "the contact H-O"),
        (61, "the contact H-H"),
        (1, "the five together"),
    ];
    let (b, mut read) = (bank(), 0);
    for (k, d) in ds.iter().enumerate() {
        let mut sim = engine_dimer(&b, &d.sites);
        for (off, name) in columns {
            m.m_boot();
            assert_eq!(m.l_law(1, off, h.lf1), 0, "{name}");
            assert_eq!(m.l_dimer(k as i32, 0.0, 0.0, 0.0, h.lfn), 1, "{name}, {}", d.name);
            let (mine, engine) = (m.m_e_pot(), e_seam(&mut sim, engine_seam(&r, r.cols & !off)));
            assert!(mine != 0.0, "{name}, {}: no energy", d.name);
            assert_eq!(mine.to_bits(), engine.to_bits(), "{name}, {}: {mine:e}, the engine's {engine:e}", d.name);
            read += 1;
        }
    }
    println!("L0 (d): the engine's e_seam by bits at {read}: 65 dimers, five columns alone and the five together");
}

#[test]
fn l0d_the_engines_seam_on_the_65_dimers() {
    // a `Sim` is large
    let run = std::thread::Builder::new().stack_size(256 << 20).spawn(the_engines_seam).expect("spawn");
    run.join().expect("the case")
}
