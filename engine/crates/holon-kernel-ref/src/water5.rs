//! The referee for S5a (`engine/kernel/SPEC_S5.md` sections 1 to 9, Amendments 1 and 2): the engine's rigid
//! TIP3P water (`holon_render::tip3p::WaterMd`) in the kernel, and on it the fluid element, the ledger, the
//! marks, the refusals and the across-the-face rule.
//!
//! [`Mirror`] is SPEC_S5 sections 3 to 7 in Rust. Its arithmetic is IEEE `+ - * /`, `sqrt`, `round`, `floor`,
//! `trunc`, `abs`, `copysign` and `max` only, every expression in the SPEC's grouping and loop order, with no
//! `mul_add`, `powi`, `sin`, `cos` or `pow`: its output does not depend on the build profile. It reads the
//! constants of SPEC sections 1 and 1B (`sinh`, `cosh`, the charges and the four term rows, `x6` and `x12`
//! among them) from a 4096-byte CONST5 image, applied as bytes as the gate applies them, and water's own
//! constants (`MASS`, `OH`, `K_B`, `ACCEL`) from `holon_render::tip3p`.
//!
//! [`const5_image`], [`scene0_bytes`] and [`scene1_bytes`] lay out the generated segments of SPEC section 1;
//! `examples/pin5.rs` forms CONST5's four libm values by the record's own expressions and writes the three
//! segments to `kernel/src_s5/9a_table5.wat` ([`table_wat`]); `tests/kernel5_ref.rs` reads them back
//! ([`parse_table_wat`]). The scripts of SPEC section 9 are here ([`run_quench5`] and the rest), so that the
//! example and the test run the same ones.
//!
//! The SPEC's own assertions are held here, on every script `Mirror` runs: no NaN and no negative zero at any
//! `max` (SPEC line 10); the kinetic closure `ekmean5`, the one sum the record's code takes from `-0.0`
//! (`tests/tip3p.rs:15`), never has all terms zero (line 10); the neighbour list `WaterMd` would keep is
//! complete at every force pass (line 85, Amendment 2 item 6: a shadow list kept by `tip3p.rs:246-258`'s
//! rule); no tie in `m_swap_top` (line 147); no ledger post at `ledger_count = 256` (lines 76-77).
//!
//! S5b (SPEC section 10 as Amendment 13 settles it) is here too: a molecule's masses, site count and
//! constraints are read from its MOLTYPE5 row through [`Mirror`]'s five row readers, `m_init_b` starts scenes 4
//! and 5, `m_alloc` and `m_use_alloc` are the allocator and mode 2, `m_drain` empties the ledger. On a scene of
//! water alone every expression has S5a's operands in S5a's order, so `examples/pin5.rs` writes the same
//! `pins5.json`. S5b's scripts are `water5b`.
//!
//! S5l (`engine/kernel/briefs/LAW.md`, B5 and B11) is here at six places: water's reach and its step are the fields
//! [`Mirror`]'s `oh5` and `dt5`, `table_refused` reads the rules of a kind-5 row, the pass takes kind 5, and each of
//! the three inits refuses a side its reach does not fit. The rest of it is the child module [`law`]. Law 0's words
//! stand from [`Mirror::new`] on, and under them every expression has S5a's operands in S5a's order.
//!
//! S5x (`engine/kernel/briefs/CROSSING.md`, B5) is here at two places: the pass takes the row of kind 6 after a
//! pair's site pairs, and `table_refused` reads its rules. The rest of it is the child modules [`cross`] and [`fit5`].
//!
//! S5y (`engine/kernel/briefs/GROWN.md`, B5) is here at the same two places: the pass takes the row of kind 7 where
//! kind 6 stands under law 2, and `table_refused` reads its rules. The rest of it is the child modules [`poly5`] and
//! [`fit5y`].
//!
//! S5z (`engine/kernel/briefs/THIRD.md`, B7) is here at three places: the pass keeps the pairs the third water's term
//! reads and runs the term after the walls, `table_refused` reads the rules of its row, and the ledger's row takes
//! what the In and the Out pairs change of it. The rest of it is the child modules [`sum5`] and [`fit5z`].
//!
//! S5o (`engine/kernel/briefs/LOOKS.md`, B2 to B4) is here at four places: the pass weighs a pair by its oxygens'
//! distance and the third water whole where `split` is 1, the step takes its pass from its place in the beat and
//! reads the level of the look it leaves, a frame's steps are counted, and a scene or a frame laid ends the beat. The
//! rest of it is the child module [`look5`].

use crate::nucleus3::fnv_bytes;
use holon_chem::scalar::{Dd, Scalar};
// S5t (kernel/briefs/CLOCK.md): the coarse clock above the window. It reads none of the fields below.
pub mod clock;
// S5p (kernel/briefs/PHASES.md): water's state read from a composite's volume and energy on the sheet. It reads
// none of the fields below.
pub mod phase;
// S5f (kernel/briefs/FLOW.md): mass, energy and momentum moved between composites as whole numbers, each
// composite's state read through `phase`. It reads none of the fields below.
pub mod flow;
// S5h (kernel/briefs/CELLS.md, B2 to B8): the beat on that flow, its looks and its fold. It reads none of the fields
// below.
pub mod beat5;
// S5k (kernel/briefs/BENCH.md): the bench on the window's molecules. A child module, so that it reads and writes
// the fields below as `k_*` reads and writes the kernel's memory. No function of the step is changed by it.
pub mod bench;
// S5q (kernel/briefs/PRICE.md): the allocator's price for each composite. A child module, as the bench is.
pub mod price;
// S5l (kernel/briefs/LAW.md): the molecule's law as a record of a bank, the seam's lines of the pass, and the dimers.
// A child module, as the bench is.
pub mod law;
// S5x (kernel/briefs/CROSSING.md, B2 and B3): the fit of the law's numbers from the map. It reads none of the fields
// below.
pub mod fit5;
// S5x (kernel/briefs/CROSSING.md): the crossing, a term on a pair of molecules, its row and its calls. A child
// module, as the law is.
pub mod cross;
// S5y (kernel/briefs/GROWN.md, B3): the fit of the contact's function from the map of solved pairs. It reads none of
// the fields below.
pub mod fit5y;
// S5y (kernel/briefs/GROWN.md): the contact's function, a term on a pair of molecules, its row and its calls. A child
// module, as the crossing is.
pub mod poly5;
// S5n (kernel/briefs/COUNT.md): the walk's own motions heard and counted. A child module, as the bench is. It writes
// none of the fields below but its own.
pub mod count5;
// S5c (kernel/briefs/STEP.md): the count with the walk's step in its weight. A child module beside count5, which it
// calls and leaves as it is.
pub mod count5c;
// S5v (kernel/briefs/SHEET.md, B2): the book of the push along z after each of the bench's steps. A child module, as
// the bench is.
pub mod press;
// S5v (kernel/briefs/SHEET.md, B6 to B8): the water of the cube's sheet and its laying. It reads none of the fields
// below.
pub mod fluid5v;
// S6b: the water of the pressed sheet over that one, to 60,000 atm, and its laying. It reads none of the fields below.
pub mod fluid6b;
// S5z (kernel/briefs/THIRD.md, B6): the fit of the third water's term from the map of solved triples. It reads none
// of the fields below.
pub mod fit5z;
// S5z (kernel/briefs/THIRD.md): what a third water adds, a term on the sums a molecule gathers, its row and its calls.
// A child module, as the contact's function is.
pub mod sum5;
// S5j (kernel/briefs/JOINED.md): law 5's head, the negative charge's seat, the field's cloud, the far pull and its
// sheets. A child module, as the third water's term is.
pub mod seat5;
// S5u (kernel/briefs/WHOLE.md, B2, B3, B9 and B10): the fits of law 6 from both maps, its record, its laying and the
// doubt of a walked liquid's energy and push. Its state stands beside the Mirror, whose fields it reads and writes.
pub mod fit5u;
// S5u (kernel/briefs/WHOLE.md, B4 to B8 and B11): law 6's pass but for its pairs' function and far pull. A child module,
// as law 5's seat is.
pub mod whole5;
// S5s (kernel/briefs/FINE.md, B3 to B6 and B8): law 7's pass and its laying. A child module, as law 6's pass is.
pub mod fine5;
// S5s (kernel/briefs/FINE.md, B7 and B9 to B11): the forming of law 7's numbers from rows that a host streams. Its
// state stands beside the Mirror. It reads none of the fields below.
pub mod form5;
// S4r (kernel/briefs/PULLS.md): what pulls an arm, the pull's columns, the water's answer, the words of the rows. It
// reads none of the fields below.
pub mod pull4;
// S4m (kernel/briefs/SUMMED.md): the level in the summed pull of all neighbours, on twenty states, and the own pull
// as slopes and curves. It reads the form and the pulls and none of the fields below.
pub mod sum4;
// S4s (kernel/briefs/SHARED.md): the arms' shared answer, the state in a pull, the added pull, the turning's pull and the
// line on the words of pairs and triples. It reads the form, the pulls and the sums and none of the fields below.
pub mod shared4;
// S4f (kernel/briefs/OWN.md): the field's own answer of three waters in four parts, beside the own pull's columns. It
// reads the form, the pulls and the sums and none of the fields below.
pub mod own4;
// S5o (kernel/briefs/LOOKS.md): the three parts of the force, each with a clock of its own, read from three looks at
// its power. A child module, as the bench is.
pub mod look5;
// S5g (kernel/briefs/SPREAD.md): the spread walk, each molecule laid to both sides of its place. A child module, as
// the count is.
pub mod spread5g;
// S5w (Amendment 26): the window on the folded cube. A child module, so that it reads and writes the fields
// below as `$m_walk_*` reads and writes the kernel's memory.
mod walk;
pub use walk::{WRow, Walk, AWAY_Z, BANK_RECORDS, POW3_25, POW3_26, STACK_MAX};
use holon_draw::{Instance, Kind};
use holon_render::tip3p::{ACCEL, CHARGE, COULOMB, EPSILON, K_B, LAYERS, MASS, OH, RC, SIDE, SIGMA, SLAB};

// ------------------------------------------------------------------ layout (SPEC_S5 sections 1, 1B, 2)

/// Base of CONST5 (4096 bytes).
pub const CONST5_BASE: u32 = 0x1E6_0000;
/// Base of SCENE0 (17 312 bytes used of 0x4400).
pub const SCENE0_BASE: u32 = 0x1E6_1000;
/// Base of SCENE1.
pub const SCENE1_BASE: u32 = 0x1E6_6000;
/// Bytes of CONST5.
pub const CONST5_BYTES: usize = 4096;
/// Bytes of one scene segment: the header (32) and 144 rows of 120.
pub const SCENE_BYTES: usize = 17_312;
/// CONST5 offsets: `sinh`, `cosh`, `x6`, `x12` (f64), `fnv0`, `fnv1` (i64).
pub const OFF_SINH: usize = 0;
pub const OFF_COSH: usize = 8;
pub const OFF_X6: usize = 16;
pub const OFF_X12: usize = 24;
pub const OFF_FNV0: usize = 32;
pub const OFF_FNV1: usize = 40;
/// SPECIES5 at CONST5 `+64`: 8 rows of 16 bytes (`charge` f64 @0, `flags` i32 @8).
pub const SPECIES5_OFF: usize = 64;
/// TERM5 at CONST5 `+192`: 8 rows of 64 bytes (`kind`, `ta`, `tb`, `flags` i32, `p0..p5` f64 @16).
pub const TERM5_OFF: usize = 192;
/// The end of TERM5: CONST5 `[64, 704)` is the 640 bytes a rewritten table replaces.
pub const ROWS_END: usize = 704;
/// Bytes of SPECIES5 and TERM5 together.
pub const ROWS_BYTES: usize = ROWS_END - SPECIES5_OFF;
/// The term kinds (SPEC section 1B).
pub const COULOMB_SF: i32 = 1;
pub const LJ_SF: i32 = 2;
pub const WALL: i32 = 3;
pub const BATH: i32 = 4;
/// Bit 0 of a row's `flags`.
pub const DECLARED: i32 = 1;
/// Molecules and sites the regions hold.
pub const N_MAX: usize = 144;
pub const SITES_MAX: usize = 3 * N_MAX;
/// The mesh module's `N_MAX` (Amendment 21 item 1): scene 6, the slab tiled 3 × 3. A `Mirror`'s arrays hold this
/// many molecules whichever module it stands for.
pub const N_MESH: usize = 1296;
/// The walk module's `N_MAX` (Amendment 26 item 1): the window of scene 6 with room for 144 molecules more.
pub const N_WALK: usize = 1440;
const N_CAP: usize = N_WALK;
/// The cells of the largest partition, `4·9·9` (the mesh module's `CELLS_MAX`; S5's module holds 36).
pub const CELLS_MESH: usize = 324;
/// Rows the shared ledger holds; a post at this count traps.
pub const LEDGER_ROWS: usize = 256;
/// Bytes of one mark (`SPEC.md` section 7).
pub const MARK_BYTES: usize = 52;
/// Marks `$m_marks` may write (SPEC section 7).
pub const MARKS_MAX: usize = 576;
/// The step of `m_frame` and `m_advance` (`tip3p.rs:46`), law 0's.
pub const DT5: f64 = 0.0025;
/// Steps a frame (SPEC section 5).
pub const FSUB5: usize = 8;
/// The population floor and the dwell of a birth (SPEC section 5).
pub const GMIN5: usize = 2;
pub const DWELL5: i32 = 3;
/// The neighbour list's skin (`tip3p.rs:42`, private there): the shadow list only.
pub const SKIN: f64 = 1.6;
/// The lattice seed of `export_water_slab.rs:10`.
pub const SEED: u64 = 0x7761_7465_7231;
/// ROW5, `m_rigid`'s return.
pub const ROW5_BASE: u32 = 0x1E8_5000;
/// The exporter's three stages: `(dt, tau, chunks of 1000 steps)` (`export_water_slab.rs:11`).
pub const QUENCH_STAGES: [(f64, f64, u32); 3] = [(0.0005, 0.01, 6), (0.001, 0.1, 5), (0.0025, 0.5, 8)];
/// The line 1 of the generated fragment (WAT_STYLE G1).
pub const TABLE_HEADER: &str =
    ";; generated by holon-kernel-ref examples/pin5.rs (pin5): CONST5, SCENE0, SCENE1 of SPEC_S5 §1 and §1B";
/// MTYPE5 (SPEC section 10 item 1): the type of each molecule, i32.
pub const MTYPE5_BASE: u32 = 0x1E8_F400;
/// MOLTYPE5 (Amendment 13 item 1): a region of its own, 4 rows of 168 bytes.
pub const MOLTYPE5_BASE: u32 = 0x1E8_F900;
pub const MOLTYPE_ROW: usize = 168;
pub const MOLTYPE_ROWS: usize = 4;
pub const MOLTYPE_BYTES: usize = MOLTYPE_ROW * MOLTYPE_ROWS;
/// A MOLTYPE5 row's offsets: `nsites`, `ncons`, `flags` i32; `species[4]` i32; `mass[4]`, `mass_total` f64;
/// constraint `c` at `MT_CONS + 16c`: `a`, `b` i32, `d` f64.
pub const MT_NSITES: usize = 0;
pub const MT_NCONS: usize = 4;
pub const MT_FLAGS: usize = 8;
pub const MT_SPECIES: usize = 16;
pub const MT_MASS: usize = 32;
pub const MT_MTOT: usize = 64;
pub const MT_CONS: usize = 72;
/// Bytes of one CAND5 row: `first` i32 @0, `g` i32 @4, `dist` f64 @8, `work` i64 @16, `read` i64 @24, `take` i32 @32.
pub const CAND_ROW: usize = 48;
/// The line 1 of the second generated fragment, `src_s5/9b_table5b.wat` (WAT_STYLE G1).
pub const TABLE_B_HEADER: &str =
    ";; generated by holon-kernel-ref examples/pin5b.rs (pin5b): MOLTYPE5 of SPEC_S5 §10 as Amendment 13 items 1 and 2 write it";

/// One region of S0 to S5: `[base, end)`.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub struct Region {
    pub tier: &'static str,
    pub name: &'static str,
    pub base: u32,
    pub end: u32,
}

const fn reg(tier: &'static str, name: &'static str, base: u32, size: u32) -> Region {
    Region { tier, name, base, end: base + size }
}

/// Every region of S0 to S5 (`SPEC.md` section 3, `SPEC_S1.md` section 3, `SPEC_S2.md` section 3, `SPEC_S3.md`
/// sections 1 and 2, `SPEC_S4.md` sections 1 and 2, SPEC_S5 section 2 and Amendment 1 item 1), base ascending.
/// `HEAD0` is page 0's header, every tier's fields (S5's end at byte 928, `ekmean5` at 920); the name is
/// Amendment 2 item 2's global for its base. Gate M9's disjointness row.
pub fn regions() -> Vec<Region> {
    let mut v = vec![
        reg("S0", "HEAD0", 0x0, 928),
        reg("S0", "CELLS", 0x1000, 601 * 32),
        reg("S0", "SCRATCH", 0x6000, 601 * 32),
        reg("S0", "BANK", 0xB000, 601 * 32),
        reg("S0", "LEDGER", 0x10000, 256 * 32),
        reg("S0", "MARKS", 0x12000, 1024 * 52),
        reg("S0", "XCELLS", 0x20000, 121 * 16),
        reg("S0", "XSCRATCH", 0x21000, 121 * 16),
        reg("S1", "CELLS3", 0x010_0000, 64 * 64 * 64 * 32),
        reg("S1", "SCRATCH3", 0x090_0000, 64 * 64 * 64 * 32),
        reg("S1", "BANK3", 0x110_0000, 64 * 64 * 64 * 32),
        reg("S1", "MARKS3", 0x190_0000, 65536 * 52),
        reg("S1", "XC3", 0x1D0_0000, 32 * 32 * 32 * 16),
        reg("S1", "XS3", 0x1D8_0000, 32 * 32 * 32 * 16),
        reg("S2", "STATE2", 0x1E0_0000, 576),
        reg("S2", "SCR2", 0x1E0_0400, 576),
        reg("S2", "BANK2", 0x1E0_0800, 576),
        reg("S2", "MARKS2", 0x1E0_0C00, 8 * 52),
        reg("S2", "INIT2", 0x1E0_1000, 3 * 576),
        reg("S2", "OPS2", 0x1E0_2000, 9 * 4096),
        reg("S2", "PROP2", 0x1E1_0000, 20_736),
        reg("S3", "NUC3", 0x1E2_0000, 64 + 10 * 32),
        reg("S3", "MARKS3N", 0x1E2_0400, 2 * 52),
        reg("S4", "CURVE4", 0x1E3_0000, 2 * 0x2000),
        reg("S4", "EXP4", 0x1E3_4000, 2112),
        reg("S4", "ATOMS4", 0x1E3_5000, 64 * 48),
        reg("S4", "APAIR4", 0x1E3_5C00, 64 * 24),
        reg("S4", "RELV4", 0x1E3_6200, 64 * 24),
        reg("S4", "FLAGS4", 0x1E3_6800, 64 * 16),
        reg("S4", "POS0", 0x1E3_6C00, 64 * 24),
        reg("S4", "REF4", 0x1E3_7200, 64 * 24),
        reg("S4", "TAKEN4", 0x1E3_7800, 64 * 4),
        reg("S4", "READ4", 0x1E3_8000, 2016 * 16),
        reg("S4", "CAND4", 0x1E4_0000, 2016 * 32),
        reg("S4", "ROWS4", 0x1E5_0000, 64 * 48),
        reg("S4", "ELIG4", 0x1E5_1000, 2016 * 4),
        reg("S4", "MARKS4", 0x1E5_4000, 128 * 52),
        reg("S5", "CONST5", 0x1E6_0000, 0x1000),
        reg("S5", "SCENE0", 0x1E6_1000, 0x4400),
        reg("S5", "SCENE1", 0x1E6_6000, 0x4400),
        reg("S5", "R5", 0x1E7_0000, 432 * 24),
        reg("S5", "V5", 0x1E7_3000, 432 * 24),
        reg("S5", "F5", 0x1E7_6000, 432 * 24),
        reg("S5", "RELV5", 0x1E7_9000, 432 * 24),
        reg("S5", "MOL5", 0x1E7_C000, 144 * 32),
        reg("S5", "ELEM5", 0x1E7_E000, 36 * 32),
        reg("S5", "VB5", 0x1E7_F000, 432 * 24),
        reg("S5", "CAND5", 0x1E8_2000, 144 * 48),
        reg("S5", "ORDER5", 0x1E8_4000, 144 * 4),
        reg("S5", "ROW5", 0x1E8_5000, 15 * 8),
        reg("S5", "DEG5", 0x1E8_6000, 144 * 4),
        reg("S5", "MARKS5", 0x1E8_7000, 640 * 52),
        reg("S5", "SCR5", 0x1E8_F800, 144),
    ];
    v.sort_by_key(|r| r.base);
    v
}

/// S5b's regions: [`regions`] and MTYPE5, MOLTYPE5 (Amendment 13 items 1 and 12), base ascending. `regions` is
/// S5a's pinned list and does not change.
pub fn regions_b() -> Vec<Region> {
    let mut v = regions();
    v.push(reg("S5", "MTYPE5", MTYPE5_BASE, (N_MAX * 4) as u32));
    v.push(reg("S5", "MOLTYPE5", MOLTYPE5_BASE, MOLTYPE_BYTES as u32));
    v.sort_by_key(|r| r.base);
    v
}

/// The end of the memory: 489 pages.
pub const MEMORY_END: u32 = 489 * 65536;

// ------------------------------------------------------------------ bytes

fn put_i32(b: &mut [u8], o: usize, v: i32) {
    b[o..o + 4].copy_from_slice(&v.to_le_bytes());
}
fn put_f64(b: &mut [u8], o: usize, v: f64) {
    b[o..o + 8].copy_from_slice(&v.to_le_bytes());
}
fn put_u64(b: &mut [u8], o: usize, v: u64) {
    b[o..o + 8].copy_from_slice(&v.to_le_bytes());
}
fn get_i32(b: &[u8], o: usize) -> i32 {
    i32::from_le_bytes(b[o..o + 4].try_into().unwrap())
}
fn get_f64(b: &[u8], o: usize) -> f64 {
    f64::from_le_bytes(b[o..o + 8].try_into().unwrap())
}
fn get_u64(b: &[u8], o: usize) -> u64 {
    u64::from_le_bytes(b[o..o + 8].try_into().unwrap())
}

// ------------------------------------------------------------------ the tables (SPEC_S5 sections 1 and 1B)

/// CONST5's four DECLARED libm values. `examples/pin5.rs` forms them under `--release` by the record's own
/// expressions on the `tip3p` constants (`shake`'s and `sites`' `half.sin()`, `half.cos()`; `forces`'
/// `(SIGMA / RC).powi(6)`, `.powi(12)`); nothing in this module evaluates `sin`, `cos` or `powi`.
#[derive(Clone, Copy, Debug, PartialEq)]
pub struct Const5Values {
    pub sinh: f64,
    pub cosh: f64,
    pub x6: f64,
    pub x12: f64,
}

/// One TERM5 row.
#[derive(Clone, Copy, Debug, PartialEq)]
pub struct TermRow {
    pub kind: i32,
    pub ta: i32,
    pub tb: i32,
    pub flags: i32,
    pub p: [f64; 6],
}

impl TermRow {
    pub const EMPTY: TermRow = TermRow { kind: 0, ta: 0, tb: 0, flags: 0, p: [0.0; 6] };
}

/// SPECIES5 and TERM5 as the 640 bytes of CONST5 `[64, 704)`.
pub fn rows_bytes(species: &[(f64, i32); 8], terms: &[TermRow; 8]) -> Vec<u8> {
    let mut b = vec![0u8; ROWS_BYTES];
    for (i, &(charge, flags)) in species.iter().enumerate() {
        put_f64(&mut b, 16 * i, charge);
        put_i32(&mut b, 16 * i + 8, flags);
    }
    for (i, t) in terms.iter().enumerate() {
        let o = (TERM5_OFF - SPECIES5_OFF) + 64 * i;
        put_i32(&mut b, o, t.kind);
        put_i32(&mut b, o + 4, t.ta);
        put_i32(&mut b, o + 8, t.tb);
        put_i32(&mut b, o + 12, t.flags);
        for (k, &p) in t.p.iter().enumerate() {
            put_f64(&mut b, o + 16 + 8 * k, p);
        }
    }
    b
}

/// The default species rows: 0 = O `CHARGE[0]`, 1 = H `CHARGE[1]`, DECLARED (`tip3p.rs:20-23`).
pub fn default_species() -> [(f64, i32); 8] {
    let mut s = [(0.0, 0); 8];
    s[0] = (CHARGE[0], DECLARED);
    s[1] = (CHARGE[1], DECLARED);
    s
}

/// The default term rows of SPEC section 1B, `x6` and `x12` copied into the LJ_SF row: COULOMB_SF
/// `(COULOMB, RC)`, LJ_SF O-O `(SIGMA, EPSILON, RC, x6, x12)`, WALL `(40.0)` (`tip3p.rs:358`), BATH
/// `(300.0, 0.5)` (`from_sites`' default, `tip3p.rs:116`).
pub fn default_terms(x6: f64, x12: f64) -> [TermRow; 8] {
    let mut t = [TermRow::EMPTY; 8];
    t[0] = TermRow { kind: COULOMB_SF, ta: -1, tb: -1, flags: DECLARED, p: [COULOMB, RC, 0.0, 0.0, 0.0, 0.0] };
    t[1] = TermRow { kind: LJ_SF, ta: 0, tb: 0, flags: DECLARED, p: [SIGMA, EPSILON, RC, x6, x12, 0.0] };
    t[2] = TermRow { kind: WALL, ta: -1, tb: -1, flags: DECLARED, p: [40.0, 0.0, 0.0, 0.0, 0.0, 0.0] };
    t[3] = TermRow { kind: BATH, ta: -1, tb: -1, flags: DECLARED, p: [300.0, 0.5, 0.0, 0.0, 0.0, 0.0] };
    t
}

/// The default 640 bytes of CONST5 `[64, 704)`.
pub fn default_rows(x6: f64, x12: f64) -> Vec<u8> {
    rows_bytes(&default_species(), &default_terms(x6, x12))
}

/// `rows5`'s rewritten table (SPEC section 9): O charge `-0.8`, H `0.4`; LJ `sigma = 3.0`, `epsilon = 0.7`; both
/// cutoffs `5.5`, with `x6`, `x12` `(3.0 / 5.5).powi(6)`, `.powi(12)` as `examples/pin5.rs` forms them;
/// `K_WALL = 30.0` (read by `wall5b` only); BATH `T0 = 280.0`, `tau = 0.3`. COULOMB is the record's.
pub fn rows5_rows(x6: f64, x12: f64) -> Vec<u8> {
    let mut s = [(0.0, 0); 8];
    s[0] = (-0.8, DECLARED);
    s[1] = (0.4, DECLARED);
    let mut t = [TermRow::EMPTY; 8];
    t[0] = TermRow { kind: COULOMB_SF, ta: -1, tb: -1, flags: DECLARED, p: [COULOMB, 5.5, 0.0, 0.0, 0.0, 0.0] };
    t[1] = TermRow { kind: LJ_SF, ta: 0, tb: 0, flags: DECLARED, p: [3.0, 0.7, 5.5, x6, x12, 0.0] };
    t[2] = TermRow { kind: WALL, ta: -1, tb: -1, flags: DECLARED, p: [30.0, 0.0, 0.0, 0.0, 0.0, 0.0] };
    t[3] = TermRow { kind: BATH, ta: -1, tb: -1, flags: DECLARED, p: [280.0, 0.3, 0.0, 0.0, 0.0, 0.0] };
    rows_bytes(&s, &t)
}

/// Gate M2's three refused tables (Amendment 2 item 5), each the default with one change: the LJ_SF row's
/// cutoff `p2` made 5.5 against COULOMB_SF's 6.0; a second COULOMB_SF row (row 4); the BATH row (row 3) zeroed.
pub fn m2_tables(x6: f64, x12: f64) -> [(&'static str, Vec<u8>); 3] {
    let sp = default_species();
    let mut cut = default_terms(x6, x12);
    cut[1].p[2] = 5.5;
    let mut two = default_terms(x6, x12);
    two[4] = two[0];
    let mut nob = default_terms(x6, x12);
    nob[3] = TermRow::EMPTY;
    [
        ("m2_cutoffs", rows_bytes(&sp, &cut)),
        ("m2_two_coulomb", rows_bytes(&sp, &two)),
        ("m2_no_bath", rows_bytes(&sp, &nob)),
    ]
}

/// The 4096 bytes of CONST5: the four values, the two scene digests, the default rows; every other byte zero.
pub fn const5_image(v: &Const5Values, fnv0: u64, fnv1: u64) -> Vec<u8> {
    let mut b = vec![0u8; CONST5_BYTES];
    put_f64(&mut b, OFF_SINH, v.sinh);
    put_f64(&mut b, OFF_COSH, v.cosh);
    put_f64(&mut b, OFF_X6, v.x6);
    put_f64(&mut b, OFF_X12, v.x12);
    put_u64(&mut b, OFF_FNV0, fnv0);
    put_u64(&mut b, OFF_FNV1, fnv1);
    b[SPECIES5_OFF..ROWS_END].copy_from_slice(&default_rows(v.x6, v.x12));
    b
}

/// One scene's row: nine position coordinates (O, H, H; x, y, z), `cv`, `om`.
pub type SceneRow = [f64; 15];

fn scene_bytes(side: f64, floor: f64, ceil: f64, rows: &[SceneRow]) -> Vec<u8> {
    assert_eq!(rows.len(), N_MAX);
    let mut b = vec![0u8; SCENE_BYTES];
    put_f64(&mut b, 0, side);
    put_f64(&mut b, 8, floor);
    put_f64(&mut b, 16, ceil);
    put_i32(&mut b, 24, rows.len() as i32);
    for (m, row) in rows.iter().enumerate() {
        for (k, &x) in row.iter().enumerate() {
            put_f64(&mut b, 32 + 120 * m + 8 * k, x);
        }
    }
    b
}

/// The seeded stream of `tip3p.rs:483-501`, copied statement for statement (it is private there).
struct Splitmix(u64);
impl Splitmix {
    fn u(&mut self) -> f64 {
        self.0 = self.0.wrapping_add(0x9e37_79b9_7f4a_7c15);
        let mut z = self.0;
        z = (z ^ (z >> 30)).wrapping_mul(0xbf58_476d_1ce4_e5b9);
        z = (z ^ (z >> 27)).wrapping_mul(0x94d0_49bb_1331_11eb);
        ((z ^ (z >> 31)) >> 11) as f64 / (1u64 << 53) as f64
    }
    /// In [-1, 1).
    fn s(&mut self) -> f64 {
        2.0 * self.u() - 1.0
    }
    /// Standard normal (Box-Muller).
    fn g(&mut self) -> f64 {
        let (a, b) = (self.u().max(1e-300), self.u());
        (-2.0 * a.ln()).sqrt() * (std::f64::consts::TAU * b).cos()
    }
}

/// SCENE0: `WaterMd::lattice(SEED)` (`tip3p.rs:133-160`) read where it calls `from_sites`: the statements
/// repeated (`spacing`, `rotation`, `sites` called; `Splitmix` copied), the rows the sites BEFORE the SHAKE
/// projection, `cv` and `om` as the gaussians gave them; `side = SIDE·a`, `floor = -(LAYERS - 1)·a - 1.5`,
/// `ceil = 12.0`.
pub fn scene0_rows() -> (f64, f64, f64, Vec<SceneRow>) {
    use holon_render::tip3p::{rotation, sites, spacing};
    let mut rng = Splitmix(SEED);
    let a = spacing();
    let mut r: Vec<[f64; 3]> = Vec::new();
    let mut rigid = Vec::new();
    for k in 0..LAYERS {
        for j in 0..SIDE {
            for i in 0..SIDE {
                let h = 0.5 * (SIDE as f64 - 1.0);
                let o = [(i as f64 - h + 0.2 * rng.s()) * a, (j as f64 - h + 0.2 * rng.s()) * a, -(k as f64 + 0.2 * rng.s()) * a];
                let q = [rng.s() + 1.5, rng.s(), rng.s(), rng.s()];
                r.extend(sites(o, rotation(q)));
                let mt: f64 = MASS.iter().sum();
                let sv = (K_B * 300.0 * ACCEL / mt).sqrt();
                let sw = (K_B * 300.0 * ACCEL / 1.5).sqrt();
                rigid.push(([sv * rng.g(), sv * rng.g(), sv * rng.g()], [sw * rng.g(), sw * rng.g(), sw * rng.g()]));
            }
        }
    }
    let side = SIDE as f64 * a;
    let floor = -(LAYERS as f64 - 1.0) * a - 1.5;
    let ceil = 12.0;
    let rows = rigid
        .iter()
        .enumerate()
        .map(|(m, (cv, om))| {
            let mut row = [0.0f64; 15];
            for k in 0..3 {
                for d in 0..3 {
                    row[3 * k + d] = r[3 * m + k][d];
                }
            }
            row[9..12].copy_from_slice(cv);
            row[12..15].copy_from_slice(om);
            row
        })
        .collect();
    (side, floor, ceil, rows)
}

/// The 17 312 bytes of SCENE0.
pub fn scene0_bytes() -> Vec<u8> {
    let (side, floor, ceil, rows) = scene0_rows();
    scene_bytes(side, floor, ceil, &rows)
}

/// SCENE1: `data/water_slab.txt` (`tip3p::SLAB`) as `from_text` reads it: line 2's header and lines 3 to 146,
/// each token through `str::parse::<f64>`.
pub fn scene1_rows() -> (f64, f64, f64, Vec<SceneRow>) {
    let mut lines = SLAB.lines().filter(|l| !l.starts_with('#'));
    let head: Vec<f64> = lines.next().expect("line 2").split_whitespace().map(|x| x.parse::<f64>().expect("f64")).collect();
    assert_eq!(head.len(), 4);
    let n = head[3] as usize;
    assert_eq!(n, N_MAX);
    let mut rows = Vec::with_capacity(n);
    for _ in 0..n {
        let x: Vec<f64> = lines.next().expect("a row").split_whitespace().map(|x| x.parse::<f64>().expect("f64")).collect();
        assert_eq!(x.len(), 15);
        let mut row = [0.0f64; 15];
        row.copy_from_slice(&x);
        rows.push(row);
    }
    (head[0], head[1], head[2], rows)
}

/// The 17 312 bytes of SCENE1.
pub fn scene1_bytes() -> Vec<u8> {
    let (side, floor, ceil, rows) = scene1_rows();
    scene_bytes(side, floor, ceil, &rows)
}

/// The three generated segments.
#[derive(Clone, Debug, PartialEq)]
pub struct Table5 {
    pub const5: Vec<u8>,
    pub scene0: Vec<u8>,
    pub scene1: Vec<u8>,
}

impl Table5 {
    /// The segments from CONST5's four values: the scenes generated here, their digests into CONST5.
    pub fn build(v: &Const5Values) -> Table5 {
        let scene0 = scene0_bytes();
        let scene1 = scene1_bytes();
        let const5 = const5_image(v, fnv_bytes(&scene0), fnv_bytes(&scene1));
        Table5 { const5, scene0, scene1 }
    }
    pub fn values(&self) -> Const5Values {
        Const5Values {
            sinh: get_f64(&self.const5, OFF_SINH),
            cosh: get_f64(&self.const5, OFF_COSH),
            x6: get_f64(&self.const5, OFF_X6),
            x12: get_f64(&self.const5, OFF_X12),
        }
    }
    pub fn fnv0(&self) -> u64 {
        get_u64(&self.const5, OFF_FNV0)
    }
    pub fn fnv1(&self) -> u64 {
        get_u64(&self.const5, OFF_FNV1)
    }
    /// A scene's header and rows read back from its bytes.
    pub fn scene_rows(&self, s: usize) -> (f64, f64, f64, Vec<SceneRow>) {
        let b = if s == 0 { &self.scene0 } else { &self.scene1 };
        let n = get_i32(b, 24) as usize;
        let rows = (0..n)
            .map(|m| {
                let mut row = [0.0f64; 15];
                for (k, x) in row.iter_mut().enumerate() {
                    *x = get_f64(b, 32 + 120 * m + 8 * k);
                }
                row
            })
            .collect();
        (get_f64(b, 0), get_f64(b, 8), get_f64(b, 16), rows)
    }
}

fn esc_bytes(b: &[u8]) -> String {
    use std::fmt::Write as _;
    let mut s = String::with_capacity(b.len() * 3);
    for v in b {
        let _ = write!(s, "\\{:02x}", v);
    }
    s
}

/// `src_s5/9a_table5.wat`: line 1 (G1), then CONST5, SCENE0, SCENE1 as active data segments, every byte `\hh`.
pub fn table_wat(t: &Table5) -> String {
    assert_eq!(t.const5.len(), CONST5_BYTES);
    assert_eq!(t.scene0.len(), SCENE_BYTES);
    assert_eq!(t.scene1.len(), SCENE_BYTES);
    format!(
        "{}\n(data (i32.const 0x{:X}) \"{}\")\n(data (i32.const 0x{:X}) \"{}\")\n(data (i32.const 0x{:X}) \"{}\")\n",
        TABLE_HEADER,
        CONST5_BASE,
        esc_bytes(&t.const5),
        SCENE0_BASE,
        esc_bytes(&t.scene0),
        SCENE1_BASE,
        esc_bytes(&t.scene1)
    )
}

/// The three segments read back from `9a_table5.wat`'s text: line 1 must be [`TABLE_HEADER`], then exactly the
/// three `(data (i32.const 0x…) "…")` lines at CONST5, SCENE0 and SCENE1, every byte `\hh` lowercase.
pub fn parse_table_wat(text: &str) -> Result<Table5, String> {
    let mut lines = text.lines();
    let first = lines.next().ok_or("empty file")?;
    if first != TABLE_HEADER {
        return Err(format!("line 1 is not the G1 header: {first:?}"));
    }
    let mut segs: Vec<(u32, Vec<u8>)> = Vec::new();
    for (k, line) in lines.enumerate() {
        if line.is_empty() {
            continue;
        }
        let rest = line.strip_prefix("(data (i32.const 0x").ok_or(format!("line {} is not a data segment", k + 2))?;
        let close = rest.find(')').ok_or("no ')' after the address")?;
        let base = u32::from_str_radix(&rest[..close], 16).map_err(|e| format!("address: {e}"))?;
        let body = rest[close..].strip_prefix(") \"").ok_or("no string")?;
        let body = body.strip_suffix("\")").ok_or("no closing '\")'")?;
        let raw = body.as_bytes();
        if raw.len() % 3 != 0 {
            return Err(format!("segment at 0x{base:X}: not \\hh bytes"));
        }
        let mut bytes = Vec::with_capacity(raw.len() / 3);
        for c in raw.chunks(3) {
            let ok = c[0] == b'\\' && c[1..].iter().all(|&d| d.is_ascii_digit() || (b'a'..=b'f').contains(&d));
            if !ok {
                return Err(format!("segment at 0x{base:X}: a byte that is not \\hh lowercase"));
            }
            bytes.push(u8::from_str_radix(std::str::from_utf8(&c[1..]).unwrap(), 16).unwrap());
        }
        segs.push((base, bytes));
    }
    let bases: Vec<u32> = segs.iter().map(|s| s.0).collect();
    if bases != [CONST5_BASE, SCENE0_BASE, SCENE1_BASE] {
        return Err(format!("segments at {bases:x?}, not CONST5, SCENE0, SCENE1"));
    }
    let mut it = segs.into_iter().map(|s| s.1);
    let (const5, scene0, scene1) = (it.next().unwrap(), it.next().unwrap(), it.next().unwrap());
    if const5.len() != CONST5_BYTES || scene0.len() != SCENE_BYTES || scene1.len() != SCENE_BYTES {
        return Err(format!("lengths {} {} {}", const5.len(), scene0.len(), scene1.len()));
    }
    Ok(Table5 { const5, scene0, scene1 })
}

// ------------------------------------------------------------------ the type rows (SPEC section 10 item 1, Amendment 13)

/// One MOLTYPE5 row.
#[derive(Clone, Copy, Debug, PartialEq)]
pub struct TypeRow {
    pub nsites: i32,
    pub ncons: i32,
    pub flags: i32,
    pub species: [i32; 4],
    pub mass: [f64; 4],
    pub mass_total: f64,
    /// `(a, b, d)` of constraint `c`; the first `ncons` are read.
    pub cons: [(i32, i32, f64); 6],
}

impl TypeRow {
    pub const EMPTY: TypeRow =
        TypeRow { nsites: 0, ncons: 0, flags: 0, species: [0; 4], mass: [0.0; 4], mass_total: 0.0, cons: [(0, 0, 0.0); 6] };

    /// The row's 168 bytes.
    pub fn bytes(&self) -> Vec<u8> {
        let mut b = vec![0u8; MOLTYPE_ROW];
        put_i32(&mut b, MT_NSITES, self.nsites);
        put_i32(&mut b, MT_NCONS, self.ncons);
        put_i32(&mut b, MT_FLAGS, self.flags);
        for k in 0..4 {
            put_i32(&mut b, MT_SPECIES + 4 * k, self.species[k]);
            put_f64(&mut b, MT_MASS + 8 * k, self.mass[k]);
        }
        put_f64(&mut b, MT_MTOT, self.mass_total);
        for (c, &(a, bb, d)) in self.cons.iter().enumerate() {
            put_i32(&mut b, MT_CONS + 16 * c, a);
            put_i32(&mut b, MT_CONS + 16 * c + 4, bb);
            put_f64(&mut b, MT_CONS + 16 * c + 8, d);
        }
        b
    }
}

/// `mass_total`: the masses summed in site order from 0.0 (SPEC section 10 item 1).
pub fn sum_masses(mass: &[f64]) -> f64 {
    let mut t = 0.0f64;
    for &m in mass {
        t = t + m;
    }
    t
}

/// The default rows (Amendment 13 item 2): 0 water as SPEC section 3 writes it, with `hh = (2.0·OH)·sinh` from
/// CONST5's `sinh`; 1 the diatomic; 2 the triangle whose three masses and three constraints all differ; 3 zero.
pub fn default_types(sinh: f64) -> [TypeRow; 4] {
    let hh = (2.0 * OH) * sinh;
    let none = (0, 0, 0.0);
    let water = TypeRow {
        nsites: 3,
        ncons: 3,
        flags: DECLARED,
        species: [0, 1, 1, 0],
        mass: [MASS[0], MASS[1], MASS[2], 0.0],
        mass_total: sum_masses(&MASS),
        cons: [(0, 1, OH), (0, 2, OH), (1, 2, hh), none, none, none],
    };
    let diatomic = TypeRow {
        nsites: 2,
        ncons: 1,
        flags: DECLARED,
        species: [0, 1, 0, 0],
        mass: [20.0, 4.0, 0.0, 0.0],
        mass_total: sum_masses(&[20.0, 4.0]),
        cons: [(0, 1, 1.2), none, none, none, none, none],
    };
    let triangle = TypeRow {
        nsites: 3,
        ncons: 3,
        flags: DECLARED,
        species: [0, 1, 1, 0],
        mass: [14.0, 2.0, 3.0, 0.0],
        mass_total: sum_masses(&[14.0, 2.0, 3.0]),
        cons: [(0, 2, 1.1), (1, 2, 1.6), (0, 1, 1.0), none, none, none],
    };
    [water, diatomic, triangle, TypeRow::EMPTY]
}

/// MOLTYPE5's 672 bytes from four rows.
pub fn moltype_bytes(rows: &[TypeRow; 4]) -> Vec<u8> {
    let mut b = Vec::with_capacity(MOLTYPE_BYTES);
    for r in rows {
        b.extend_from_slice(&r.bytes());
    }
    b
}

/// The default MOLTYPE5 image, the data segment of `src_s5/9b_table5b.wat`.
pub fn moltype_default(sinh: f64) -> Vec<u8> {
    moltype_bytes(&default_types(sinh))
}

/// `src_s5/9b_table5b.wat`: line 1 (G1), then MOLTYPE5 as one active data segment, every byte `\hh`.
pub fn table_b_wat(moltype: &[u8]) -> String {
    assert_eq!(moltype.len(), MOLTYPE_BYTES);
    format!("{}\n(data (i32.const 0x{:X}) \"{}\")\n", TABLE_B_HEADER, MOLTYPE5_BASE, esc_bytes(moltype))
}

/// MOLTYPE5's bytes read back from `9b_table5b.wat`'s text: line 1 [`TABLE_B_HEADER`], then the one segment.
pub fn parse_table_b_wat(text: &str) -> Result<Vec<u8>, String> {
    let mut lines = text.lines();
    let first = lines.next().ok_or("empty file")?;
    if first != TABLE_B_HEADER {
        return Err(format!("line 1 is not the G1 header: {first:?}"));
    }
    let line = lines.next().ok_or("no data segment")?;
    if lines.any(|l| !l.is_empty()) {
        return Err("more than one data segment".into());
    }
    let head = format!("(data (i32.const 0x{:X}) \"", MOLTYPE5_BASE);
    let body = line.strip_prefix(head.as_str()).ok_or("the segment is not at MOLTYPE5")?;
    let body = body.strip_suffix("\")").ok_or("no closing '\")'")?;
    let raw = body.as_bytes();
    if raw.len() != 3 * MOLTYPE_BYTES {
        return Err(format!("{} characters, not {} bytes of \\hh", raw.len(), MOLTYPE_BYTES));
    }
    let mut bytes = Vec::with_capacity(MOLTYPE_BYTES);
    for c in raw.chunks(3) {
        let ok = c[0] == b'\\' && c[1..].iter().all(|&d| d.is_ascii_digit() || (b'a'..=b'f').contains(&d));
        if !ok {
            return Err("a byte that is not \\hh lowercase".into());
        }
        bytes.push(u8::from_str_radix(std::str::from_utf8(&c[1..]).unwrap(), 16).unwrap());
    }
    Ok(bytes)
}

// ------------------------------------------------------------------ the report on CONST5's values (SPEC section 1)

/// `sin` and `cos` of the f64 `x` as double-doubles: the Taylor series summed in `Dd` until a term is under
/// `1e-40` (for `|x| < 1` the error is a few units of `2^-104`).
pub fn dd_sin_cos(x: f64) -> (Dd, Dd) {
    let xd = Dd::from_f64(x);
    let x2 = xd * xd;
    let (mut term, mut s, mut n) = (xd, xd, 1.0f64);
    loop {
        term = -(term * x2 / Dd::from_f64((n + 1.0) * (n + 2.0)));
        n += 2.0;
        s = s + term;
        if term.hi.abs() < 1e-40 {
            break;
        }
    }
    let (mut term, mut c, mut n) = (Dd::ONE, Dd::ONE, 0.0f64);
    loop {
        term = -(term * x2 / Dd::from_f64((n + 1.0) * (n + 2.0)));
        n += 2.0;
        c = c + term;
        if term.hi.abs() < 1e-40 {
            break;
        }
    }
    (s, c)
}

/// `x^n` for an f64 `x` as a double-double (binary powering in `Dd`).
pub fn dd_pow(x: f64, n: u32) -> Dd {
    let (mut acc, mut base, mut k) = (Dd::ONE, Dd::from_f64(x), n);
    while k > 0 {
        if k & 1 == 1 {
            acc = acc * base;
        }
        k >>= 1;
        if k > 0 {
            base = base * base;
        }
    }
    acc
}

/// A double-double rounded to f64 (`hi + lo`, one IEEE addition: the correctly rounded value of the pair), and
/// the distance of the pair from the nearest rounding midpoint, in units in the last place of the result.
pub fn dd_round(d: Dd) -> (f64, f64) {
    let r = d.hi + d.lo;
    let ulp = f64::from_bits(r.to_bits() + 1) - r;
    let rest = (d - Dd::from_f64(r)).to_f64();
    (r, 0.5 - (rest / ulp).abs())
}

/// `x^n` correctly rounded (round to nearest, ties to even), from the exact integer power of `x`'s significand:
/// no floating-point step. For positive normal `x` and a normal result.
pub fn exact_pow(x: f64, n: u32) -> f64 {
    assert!(x > 0.0 && x.is_normal() && n >= 1);
    let bits = x.to_bits();
    let mant = (bits & ((1u64 << 52) - 1)) | (1u64 << 52);
    let e = ((bits >> 52) & 0x7ff) as i64 - 1075; // x = mant * 2^e
    // the significand's power as little-endian u64 limbs
    let mut big: Vec<u64> = vec![1];
    for _ in 0..n {
        let mut carry: u128 = 0;
        for limb in big.iter_mut() {
            let p = (*limb as u128) * (mant as u128) + carry;
            *limb = p as u64;
            carry = p >> 64;
        }
        if carry > 0 {
            big.push(carry as u64);
        }
    }
    let bitlen = 64 * big.len() as i64 - big.last().unwrap().leading_zeros() as i64;
    let shift = bitlen - 53;
    let bit = |i: i64| -> u64 {
        if i < 0 {
            0
        } else {
            (big[(i / 64) as usize] >> (i % 64)) & 1
        }
    };
    let mut top: u64 = 0;
    for i in (shift..bitlen).rev() {
        top = (top << 1) | bit(i);
    }
    let half = bit(shift - 1);
    let sticky = (0..(shift - 1).max(0)).any(|i| bit(i) == 1);
    if half == 1 && (sticky || top & 1 == 1) {
        top += 1;
    }
    let mut exp2 = n as i64 * e + shift;
    if top == 1u64 << 53 {
        top >>= 1;
        exp2 += 1;
    }
    let biased = exp2 + 52 + 1023;
    assert!(biased > 0 && biased < 2047, "the power is normal");
    f64::from_bits(((biased as u64) << 52) | (top & ((1u64 << 52) - 1)))
}

/// `__powidf2`'s chain (compiler-builtins, the debug build's `powi`): `x2·x4` for 6.
pub fn chain6(x: f64) -> f64 {
    let x2 = x * x;
    let x4 = x2 * x2;
    x2 * x4
}

/// The same for 12: `x4·(x4·x4)`.
pub fn chain12(x: f64) -> f64 {
    let x2 = x * x;
    let x4 = x2 * x2;
    x4 * (x4 * x4)
}

// ------------------------------------------------------------------ the Mirror

#[derive(Clone, Copy, Debug)]
struct LRow {
    t: i64,
    tier: i32,
    dir: i32,
    quantity: f64,
    price: f64,
}

/// MOL5's i32 per molecule; `afine` @24 is written by `m_alloc` only (SPEC section 10 item 4).
#[derive(Clone, Copy, Debug, Default)]
struct Mol {
    coarse: i32,
    cprev: i32,
    grp: i32,
    ins: i32,
    cell: i32,
    dwell: i32,
    afine: i32,
    done: i32,
}

/// ELEM5's row per cell.
#[derive(Clone, Copy, Debug, Default)]
struct Elem {
    alive: i32,
    count: i32,
}

/// The counts `Mirror` keeps while it runs; none of them is a kernel value.
#[derive(Clone, Debug, Default)]
pub struct Report {
    /// `$m_shake` calls, the largest sweep count of one call, and the calls that ran all 200 sweeps.
    pub shake_calls: u64,
    pub shake_max_sweeps: u32,
    pub shake_cap_hits: u64,
    /// `round` calls of the SPEC (the minimum image, `$m_in`, the marks) and those at an exact `|fraction| = 0.5`.
    pub round_calls: u64,
    pub round_ties: u64,
    /// `max` calls of the SPEC, each asserted free of NaN and of `-0.0`.
    pub max_calls: u64,
    /// The largest `ledger_count` reached.
    pub ledger_peak: i32,
    /// Force passes, the shadow list's rebuilds, the pairs inside `R_MOL` checked against it (none missing),
    /// and the largest squared oxygen displacement from its listing at a pass that kept the list.
    pub force_passes: u64,
    pub list_rebuilds: u64,
    pub list_checks: u64,
    pub list_misses: u64,
    pub moved_peak2: f64,
    /// `$m_ekmean` sums, each asserted to have a nonzero term.
    pub ekmean_sums: u64,
    /// Force passes at which a wall pushed.
    pub wall_passes: u64,
    /// Steps at whose refresh the transition counter changed (`E` of gate M4, SPEC_S5 Amendment 7 item 1).
    pub trans_steps: u64,
}

impl Report {
    /// Sums `o` into `self` (peaks as peaks).
    pub fn add(&mut self, o: &Report) {
        self.shake_calls += o.shake_calls;
        self.shake_max_sweeps = self.shake_max_sweeps.max(o.shake_max_sweeps);
        self.shake_cap_hits += o.shake_cap_hits;
        self.round_calls += o.round_calls;
        self.round_ties += o.round_ties;
        self.max_calls += o.max_calls;
        self.ledger_peak = self.ledger_peak.max(o.ledger_peak);
        self.force_passes += o.force_passes;
        self.list_rebuilds += o.list_rebuilds;
        self.list_checks += o.list_checks;
        self.list_misses += o.list_misses;
        self.moved_peak2 = self.moved_peak2.max(o.moved_peak2);
        self.ekmean_sums += o.ekmean_sums;
        self.wall_passes += o.wall_passes;
        self.trans_steps += o.trans_steps;
    }
}

/// `max` as the SPEC uses it (`f64.max`, Rust's `f64::max`): the referee asserts that no argument is a NaN or
/// a negative zero, where the two differ (`SPEC_S5.md:10`, WAT_STYLE M4).
fn fmax(a: f64, b: f64, rep: &mut Report) -> f64 {
    assert!(!a.is_nan() && !b.is_nan(), "a NaN at a max: {a:e} {b:e}");
    assert!(!(a == 0.0 && a.is_sign_negative()) && !(b == 0.0 && b.is_sign_negative()), "-0.0 at a max");
    rep.max_calls += 1;
    a.max(b)
}

/// Rust's `round` (half away from zero), which `$m_round` is; counts the exact ties.
fn mround(x: f64, rep: &mut Report) -> f64 {
    rep.round_calls += 1;
    let t = x.trunc();
    if (x - t).abs() == 0.5 {
        rep.round_ties += 1;
    }
    x.round()
}

fn sub(a: [f64; 3], b: [f64; 3]) -> [f64; 3] {
    [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
}

/// `$m_dot(a, b) = (a0·b0 + a1·b1) + a2·b2`.
fn dot(a: [f64; 3], b: [f64; 3]) -> f64 {
    ((a[0] * b[0]) + (a[1] * b[1])) + (a[2] * b[2])
}

/// Water's `mt = (15.9994 + 1.008) + 1.008` (SPEC section 3), which row 0's `mass_total` holds.
fn mass_total() -> f64 {
    (MASS[0] + MASS[1]) + MASS[2]
}

/// `$m_shake(p, q)` (`tip3p.rs:444`, SPEC section 3) on a type's row (SPEC section 10 item 1): its constraints
/// `(a, b, d)` in the row's order, each against `d·d`, with the row's masses.
fn shake(p: &mut [[f64; 3]; 3], q: &[[f64; 3]; 3], cons: &[(usize, usize, f64)], mass: &[f64; 3], rep: &mut Report) {
    let mut sweeps = 0u32;
    for _ in 0..200 {
        sweeps += 1;
        let mut worst = 0.0f64;
        for &(a, b, d) in cons {
            let d2 = d * d;
            let s = sub(p[a], p[b]);
            let diff = d2 - dot(s, s);
            worst = fmax(worst, (diff / d2).abs(), rep);
            let r = sub(q[a], q[b]);
            let g = diff / ((2.0 * dot(s, r)) * ((1.0 / mass[a]) + (1.0 / mass[b])));
            for c in 0..3 {
                p[a][c] = p[a][c] + ((g * r[c]) / mass[a]);
                p[b][c] = p[b][c] - ((g * r[c]) / mass[b]);
            }
        }
        if worst < 1e-12 {
            break;
        }
    }
    rep.shake_calls += 1;
    rep.shake_max_sweeps = rep.shake_max_sweeps.max(sweeps);
    if sweeps == 200 {
        rep.shake_cap_hits += 1;
    }
}

/// `$m_solve3(a, b)` (`tip3p.rs:468`): Cramer's rule.
fn solve3(a: [[f64; 3]; 3], b: [f64; 3]) -> [f64; 3] {
    let det = |m: [[f64; 3]; 3]| {
        ((m[0][0] * ((m[1][1] * m[2][2]) - (m[1][2] * m[2][1]))) - (m[0][1] * ((m[1][0] * m[2][2]) - (m[1][2] * m[2][0]))))
            + (m[0][2] * ((m[1][0] * m[2][1]) - (m[1][1] * m[2][0])))
    };
    let d = det(a);
    let mut out = [0.0; 3];
    for c in 0..3 {
        let mut m = a;
        for r in 0..3 {
            m[r][c] = b[r];
        }
        out[c] = det(m) / d;
    }
    out
}

/// A pair's kind in a framed pass (SPEC section 3).
#[derive(Clone, Copy, PartialEq, Eq)]
enum PairKind {
    Unframed,
    Live,
    In,
    Out,
}

/// The constants of one force pass, read from the rows.
struct Law {
    qq: [[f64; 3]; 3],
    coul: [[bool; 3]; 3],
    lj: [[bool; 3]; 3],
    rc_coul: f64,
    rc_lj: f64,
    sigma: f64,
    eps: f64,
    x6: f64,
    x12: f64,
    k_wall: f64,
    /// `p0` to `p5` of the kind-5 row of each slot `ta + tb` (LAW.md, B6).
    seam: [Option<[f64; 6]>; 3],
    /// Kind 6: its row, its rule and its table (CROSSING.md, B5).
    cross: Option<Box<cross::Served>>,
    /// Kind 7: its row and its numbers (GROWN.md, B5).
    poly: Option<Box<poly5::Served>>,
    /// Kind 8: its row and its table (THIRD.md, B7).
    third: Option<Box<sum5::Served>>,
    /// Law 5's: kind 1's lines, the seat's weight and the far pull (JOINED.md, B4 to B6).
    joined: seat5::Pass,
}

/// SPEC_S5 sections 2 to 7 in Rust.
#[derive(Clone)]
pub struct Mirror {
    const5: Vec<u8>,
    scene: [Vec<u8>; 2],
    /// MOLTYPE5: a table, as CONST5's rows are (not cleared by `m_boot` or an init).
    moltype: Vec<u8>,
    // header (SPEC section 2)
    n5: usize,
    scene5: i32,
    side5: f64,
    floor5: f64,
    ceil5: f64,
    steps5: i64,
    closes5: i64,
    framed5: i32,
    mode5: i32,
    fc: [f64; 3],
    fhalf: f64,
    bath_on5: i32,
    bath_t0: f64,
    bath_tau: f64,
    epot5: f64,
    ekin5: f64,
    work5: f64,
    l0_5: f64,
    fine5: i64,
    skip5: i64,
    trans5: i64,
    refusals5: i32,
    init_refusals5: i32,
    across5: i32,
    live5: i32,
    mark_count5: i32,
    maxdeg5: i32,
    kb5: f64,
    elf5: f64,
    etest5: f64,
    p0: [f64; 3],
    mom_peak5: f64,
    asum5: f64,
    bsum5: f64,
    wander5: f64,
    ekmean5: f64,
    /// Header 888: the largest constraint `d` holding site 0 over the types present (Amendment 13 item 4).
    ext5: f64,
    // regions
    r5: Vec<[f64; 3]>,
    v5: Vec<[f64; 3]>,
    f5: Vec<[f64; 3]>,
    relv5: Vec<[f64; 3]>,
    mol: Vec<Mol>,
    elem: Vec<Elem>,
    vb5: Vec<[f64; 3]>,
    row5: [f64; 15],
    deg5: Vec<i32>,
    marks: Vec<u8>,
    ledger: Vec<LRow>,
    /// MTYPE5, CAND5 (144 rows of 48 bytes) and ORDER5 (144 i32), as the kernel's bytes.
    mtype: Vec<i32>,
    cand: Vec<u8>,
    order: Vec<u8>,
    // the shadow neighbour list (SPEC line 85, Amendment 2 item 6)
    inlist: Vec<bool>,
    listed_at: Vec<[f64; 3]>,
    report: Report,
    /// The referee's own (no kernel byte): whether a cell conversion outside its domain is a flag and not an
    /// assertion (`horizon5`'s framed half, Amendment 15 item 2), and the flag.
    halt_allowed: bool,
    halted: bool,
    /// The referee's own, for `horizon5`'s probe (Amendment 16 item 2; no pin and no gate reads it).
    in_stats: InStats,
    /// Header 928 (Amendment 18 item 1): 0 S5a's law and order; 1 an element is an object; 2 the coarse set is
    /// one object.
    rule5: i32,
    /// The referee's own under rules 1 and 2 (Amendment 18 item 6; no kernel byte).
    rr: Rescue,
    /// The module this stands for, by its `N_MAX`: 144 (`kernel_s5.wasm`) or 1,296 (`kernel_s5m.wasm`). It
    /// decides `m_init_m`'s refusal and nothing else (Amendment 21 items 1 and 3).
    n_max: usize,
    /// Header 936, and 944 to 960 (Amendment 21 item 2): the guard, and the impulse the ground has taken.
    guard5: f64,
    jg5: [f64; 3],
    /// The referee's own, for L0 (Amendment 21 item 8; no kernel byte): rule 2's far mass and the sum of its
    /// object's `dv`.
    mfar: f64,
    vfar: [f64; 3],
    /// The referee's own readings under rules 2 and 3 (Amendment 21 item 8; no kernel byte).
    mesh: MeshRead,
    /// S5w (Amendment 26): `walk5` @932 and `$WALK5`, `$GEN5` and the bank, with the cube held whole in the
    /// bank's place (item 13).
    walk: Walk,
    /// The coarse clock above the window (`engine/kernel/briefs/CLOCK.md`). No step of the window reads it and
    /// none of its calls reads the window.
    pub clock: clock::Clock,
    /// The phases' reader (`engine/kernel/briefs/PHASES.md`). No step of the window and no call of the clock
    /// reads it, and none of its calls reads them.
    pub phase: phase::Phases,
    /// The bench's words, bins and ice table (`engine/kernel/briefs/BENCH.md`). No step of the window reads
    /// them; `k_steps` reads and writes the window's velocities after the step.
    pub bench: bench::Bench,
    /// The price's words, rows and order (`engine/kernel/briefs/PRICE.md`). No step of the window reads them;
    /// `q_alloc` writes the marks `m_alloc` writes.
    pub price: price::Price,
    /// `$m_OH` and `$m_DT` (`engine/kernel/briefs/LAW.md`, B5 item 1): the reach of a hydrogen (Å) and the step (ps),
    /// law 0's from `new` on. `l_law` writes them and no boot clears them.
    oh5: f64,
    dt5: f64,
    /// The law's words, `$m_MO` and `$m_MH`, the bank, the dimers and the exponential of kind 5.
    pub laws: law::Laws,
    /// The crossing's words, its table, the fit's constants and the map (`engine/kernel/briefs/CROSSING.md`, B1).
    pub cross: cross::Cross,
    /// The words of the contact's function, its table, its fit's constants and work, and the map of solved pairs
    /// (`engine/kernel/briefs/GROWN.md`, B2).
    pub poly: poly5::Poly,
    /// The count's words, sums, cosines, shares and kept readings (`engine/kernel/briefs/COUNT.md`, B2).
    pub count: count5::Count,
    /// The spread walk's words and regions (`engine/kernel/briefs/SPREAD.md`, B1). A pass reads them where a start
    /// and a mode stand, and nowhere else.
    pub spread: spread5g::Spread,
    /// The book of the push along `z` (`engine/kernel/briefs/SHEET.md`, B2). No step reads it.
    pub press: press::Press,
    /// The words of the third water's term, its row, its table, its fit's constants and work, the map of solved
    /// triples and the run's regions (`engine/kernel/briefs/THIRD.md`, B1).
    pub sum: sum5::Sum,
    /// Law 5's words, its two rows, the sheets' table and grid (`engine/kernel/briefs/JOINED.md`, B2 to B6). All are
    /// empty in every earlier tier, and then the pass is its own.
    pub joined: seat5::Joined,
    /// Law 6's form where it stands (`engine/kernel/briefs/WHOLE.md`); none under every earlier law.
    pub whole: whole5::Whole,
    /// Law 7's words where it stands (`engine/kernel/briefs/FINE.md`); none under every earlier law.
    pub fine: fine5::Fine,
    /// The looks, the weights of a pass and the beat (`engine/kernel/briefs/LOOKS.md`, B1). `m` and `split` are 0 in
    /// every earlier tier, and then the pass and the step are its own.
    pub look: look5::Look,
}

/// The referee's readings of Amendment 21 item 8.
#[derive(Clone, Debug)]
pub struct MeshRead {
    /// Rule 3's Skips: the pairs inside `R_MOL` the kernel's walk does not visit.
    pub skip_shadow: i64,
    /// The pairs inside `R_MOL` that are not Skips, and those of them with no molecule fine now or at the last
    /// pass (the shadow of the walk: 0).
    pub visited: u64,
    pub walk_miss: u64,
    /// Under rule 3: the sites coarse before and after a step whose `R5` or `V5` changed, and the returned pairs
    /// whose `u_in` is not `u_out` by bits (both 0).
    pub rest_moved: u64,
    pub ret_neq: u64,
    /// The reach, over the framed force passes since `reach_reset`: the largest `|dx|` or `|dy|`, by the minimum
    /// image from the frame's centre, of a fine molecule's oxygen and of the oxygen of a molecule in a pair
    /// that is evaluated; the passes read.
    pub reach_fine: f64,
    pub reach_pair: f64,
    pub reach_passes: u64,
}

impl MeshRead {
    fn new() -> MeshRead {
        MeshRead { skip_shadow: 0, visited: 0, walk_miss: 0, rest_moved: 0, ret_neq: 0, reach_fine: 0.0, reach_pair: 0.0, reach_passes: 0 }
    }
}

/// A pair's record from its `Out` pass (Amendment 18 item 6).
#[derive(Clone, Copy, Debug)]
struct OutRec {
    t: i64,
    u: f64,
    a: f64,
    shift: [f64; 3],
}

/// The referee's readings under rules 1 and 2, and the terms of the bound `B` (Amendment 18 item 6).
#[derive(Clone, Debug)]
pub struct Rescue {
    /// `X`: the largest of `side5` and every `|coordinate|` of `R5` at every force pass.
    pub x: f64,
    rec: std::collections::BTreeMap<usize, OutRec>,
    /// The `In` and the `Out` pairs.
    pub n_in: u64,
    pub n_out: u64,
    /// The returned pairs: their number, `Σ|u_in − u_out|`, its largest term, the largest `u_in`, the smallest
    /// site-site distance, the largest `t` and the largest `δ`.
    pub ret_n: u64,
    pub ret_sum: f64,
    pub ret_max: f64,
    pub u_in_max: f64,
    pub near_min: f64,
    pub t_max: i64,
    pub delta_max: f64,
    /// Item 6's assertions, counted: a returned pair over its own bar; one whose minimum image is not its
    /// record's; one with `δ > 2^-31`; the `In` pairs with no record and the records held with nothing coarse,
    /// and those of them over `2^-50 + 2^-47·a`; the coarse molecules whose sites do not hold their element's
    /// one velocity by bits at a force pass.
    pub over_bar: u64,
    pub shift_moved: u64,
    pub delta_over: u64,
    pub unmatched: u64,
    pub unmatched_over: u64,
    pub vel_split: u64,
    /// `B`'s terms.
    pub b_ret: f64,
    pub b_3: f64,
    pub b_k: f64,
    pub q_abs: f64,
    pub rows: u64,
}

impl Rescue {
    fn new() -> Rescue {
        Rescue {
            x: 0.0,
            rec: std::collections::BTreeMap::new(),
            n_in: 0,
            n_out: 0,
            ret_n: 0,
            ret_sum: 0.0,
            ret_max: 0.0,
            u_in_max: f64::NEG_INFINITY,
            near_min: f64::INFINITY,
            t_max: 0,
            delta_max: 0.0,
            over_bar: 0,
            shift_moved: 0,
            delta_over: 0,
            unmatched: 0,
            unmatched_over: 0,
            vel_split: 0,
            b_ret: 0.0,
            b_3: 0.0,
            b_k: 0.0,
            q_abs: 0.0,
            rows: 0,
        }
    }

    /// `B = b_ret + (n_in + n_out)·2^-50 + 2^-52·(b_3 + b_k + R·q_abs)`.
    pub fn bound(&self) -> f64 {
        let p50 = (2.0f64).powi(-50);
        let p52 = (2.0f64).powi(-52);
        self.b_ret + (((self.n_in + self.n_out) as f64) * p50) + (p52 * (self.b_3 + self.b_k + ((self.rows as f64) * self.q_abs)))
    }

    /// The records held.
    pub fn held(&self) -> usize {
        self.rec.len()
    }
}

/// Over the `In` pairs of the force passes since it was last taken (Amendment 16 item 2): their number, the
/// smallest oxygen-oxygen distance, the smallest site-site distance and the largest pair energy.
#[derive(Clone, Copy, Debug)]
pub struct InStats {
    pub pairs: u64,
    pub min_oo: f64,
    pub min_site: f64,
    pub max_u: f64,
}

impl InStats {
    fn none() -> InStats {
        InStats { pairs: 0, min_oo: f64::INFINITY, min_site: f64::INFINITY, max_u: f64::NEG_INFINITY }
    }
}

/// The kernel's `i32.trunc_f64_s` on a cell's argument (SPEC section 5 item 1): it traps on a NaN,
/// `x <= -2147483649.0` and `x >= 2147483648.0` (Amendment 15 item 2). `None` is the trap.
fn cell_trunc(x: f64) -> Option<i32> {
    if x.is_nan() || x <= -2147483649.0 || x >= 2147483648.0 {
        None
    } else {
        Some(x as i32)
    }
}

impl Mirror {
    /// A fresh instance: every S5 byte zero but the data segments (CONST5, SCENE0, SCENE1 and MOLTYPE5's default
    /// rows), `ledger_count = 0`.
    pub fn new(t: &Table5) -> Mirror {
        Mirror::with_n_max(t, N_MAX)
    }

    /// A fresh instance of the mesh module (Amendment 21 item 1): the same text with `N_MAX` 1,296.
    pub fn new_mesh(t: &Table5) -> Mirror {
        Mirror::with_n_max(t, N_MESH)
    }

    fn with_n_max(t: &Table5, n_max: usize) -> Mirror {
        assert_eq!(t.const5.len(), CONST5_BYTES);
        assert_eq!(t.scene0.len(), SCENE_BYTES);
        assert_eq!(t.scene1.len(), SCENE_BYTES);
        Mirror {
            const5: t.const5.clone(),
            scene: [t.scene0.clone(), t.scene1.clone()],
            moltype: moltype_default(get_f64(&t.const5, OFF_SINH)),
            n5: 0,
            scene5: 0,
            side5: 0.0,
            floor5: 0.0,
            ceil5: 0.0,
            steps5: 0,
            closes5: 0,
            framed5: 0,
            mode5: 0,
            fc: [0.0; 3],
            fhalf: 0.0,
            bath_on5: 0,
            bath_t0: 0.0,
            bath_tau: 0.0,
            epot5: 0.0,
            ekin5: 0.0,
            work5: 0.0,
            l0_5: 0.0,
            fine5: 0,
            skip5: 0,
            trans5: 0,
            refusals5: 0,
            init_refusals5: 0,
            across5: 0,
            live5: 0,
            mark_count5: 0,
            maxdeg5: 0,
            kb5: 0.0,
            elf5: 0.0,
            etest5: 0.0,
            p0: [0.0; 3],
            mom_peak5: 0.0,
            asum5: 0.0,
            bsum5: 0.0,
            wander5: 0.0,
            ekmean5: 0.0,
            ext5: 0.0,
            r5: vec![[0.0; 3]; 3 * N_CAP],
            v5: vec![[0.0; 3]; 3 * N_CAP],
            f5: vec![[0.0; 3]; 3 * N_CAP],
            relv5: vec![[0.0; 3]; 3 * N_CAP],
            mol: vec![Mol::default(); N_CAP],
            elem: vec![Elem::default(); CELLS_MESH],
            vb5: vec![[0.0; 3]; 3 * N_CAP],
            row5: [0.0; 15],
            deg5: vec![0; N_CAP],
            marks: Vec::new(),
            ledger: Vec::new(),
            mtype: vec![0; N_CAP],
            cand: vec![0u8; N_CAP * CAND_ROW],
            order: vec![0u8; N_CAP * 4],
            halt_allowed: false,
            halted: false,
            in_stats: InStats::none(),
            rule5: 0,
            rr: Rescue::new(),
            n_max,
            guard5: 0.0,
            jg5: [0.0; 3],
            mfar: 0.0,
            vfar: [0.0; 3],
            mesh: MeshRead::new(),
            walk: Walk::new(),
            clock: clock::Clock::new(),
            phase: phase::Phases::new(),
            bench: bench::Bench::new(),
            price: price::Price::new(),
            oh5: OH,
            dt5: DT5,
            laws: law::Laws::new(),
            cross: cross::Cross::new(),
            poly: poly5::Poly::default(),
            count: count5::Count::default(),
            spread: spread5g::Spread::default(),
            press: press::Press::default(),
            sum: sum5::Sum::default(),
            joined: seat5::Joined::default(),
            whole: whole5::Whole::default(),
            fine: fine5::Fine::default(),
            look: look5::Look::new(),
            inlist: vec![false; N_CAP * N_CAP],
            listed_at: vec![[0.0; 3]; N_CAP],
            report: Report::default(),
        }
    }

    /// The gate's write of bytes into CONST5 (a rewritten table, SPEC section 9 and Amendment 2 item 5).
    pub fn write_const5(&mut self, off: usize, b: &[u8]) {
        self.const5[off..off + b.len()].copy_from_slice(b);
    }

    /// The gate's write of bytes into MOLTYPE5 (a rewritten type row, Amendment 13 items 1 and 9).
    pub fn write_moltype(&mut self, off: usize, b: &[u8]) {
        self.moltype[off..off + b.len()].copy_from_slice(b);
    }

    // ---------------------------------------------------------- the type rows (SPEC section 10 item 1)
    // The five readers below are the only reads of a row (Amendment 13 item 3).

    fn trow(&self, m: usize) -> usize {
        MOLTYPE_ROW * (self.mtype[m] as usize)
    }

    /// `nsites` of molecule `m`'s row.
    fn nsites(&self, m: usize) -> usize {
        get_i32(&self.moltype, self.trow(m) + MT_NSITES) as usize
    }

    /// `ncons` of molecule `m`'s row.
    fn ncons(&self, m: usize) -> usize {
        get_i32(&self.moltype, self.trow(m) + MT_NCONS) as usize
    }

    /// `mass[k]` of molecule `m`'s row.
    fn mass(&self, m: usize, k: usize) -> f64 {
        get_f64(&self.moltype, self.trow(m) + MT_MASS + 8 * k)
    }

    /// `mass_total` of molecule `m`'s row.
    fn mtot(&self, m: usize) -> f64 {
        get_f64(&self.moltype, self.trow(m) + MT_MTOT)
    }

    /// Constraint `c` of molecule `m`'s row: `(a, b, d)`.
    fn con(&self, m: usize, c: usize) -> (usize, usize, f64) {
        let o = self.trow(m) + MT_CONS + 16 * c;
        (get_i32(&self.moltype, o) as usize, get_i32(&self.moltype, o + 4) as usize, get_f64(&self.moltype, o + 8))
    }

    /// Molecule `m`'s constraints and its three site masses, as `shake` takes them.
    fn shake_row(&self, m: usize) -> (Vec<(usize, usize, f64)>, [f64; 3]) {
        let cons = (0..self.ncons(m)).map(|c| self.con(m, c)).collect();
        let ns = self.nsites(m);
        let mut mass = [0.0f64; 3];
        for (k, x) in mass.iter_mut().enumerate().take(ns) {
            *x = self.mass(m, k);
        }
        (cons, mass)
    }

    /// A row is refused (Amendment 13 item 4) when `nsites` is not 1, 2 or 3, when `ncons` is above 6, or when a
    /// site from 1 to `nsites - 1` is in none of its constraints together with site 0.
    fn type_refused(&self, t: usize) -> bool {
        let o = MOLTYPE_ROW * t;
        let ns = get_i32(&self.moltype, o + MT_NSITES);
        let nc = get_i32(&self.moltype, o + MT_NCONS);
        if !(1..=3).contains(&ns) || (nc as u32) > 6 {
            return true;
        }
        for k in 1..ns {
            let tied = (0..nc as usize).any(|c| {
                let (a, b) = (get_i32(&self.moltype, o + MT_CONS + 16 * c), get_i32(&self.moltype, o + MT_CONS + 16 * c + 4));
                (a == 0 && b == k) || (a == k && b == 0)
            });
            if !tied {
                return true;
            }
        }
        false
    }

    /// The largest `d` among the constraints holding site 0, over the rows `types` (from 0.0).
    fn ext_of(&self, types: &[usize]) -> f64 {
        let mut ext = 0.0f64;
        for &t in types {
            let o = MOLTYPE_ROW * t;
            let nc = get_i32(&self.moltype, o + MT_NCONS) as usize;
            for c in 0..nc {
                let (a, b) = (get_i32(&self.moltype, o + MT_CONS + 16 * c), get_i32(&self.moltype, o + MT_CONS + 16 * c + 4));
                let d = get_f64(&self.moltype, o + MT_CONS + 16 * c + 8);
                if (a == 0 || b == 0) && d > ext {
                    ext = d;
                }
            }
        }
        ext
    }

    // ---------------------------------------------------------- the rows (SPEC section 1B)

    fn term_row(&self, i: usize) -> TermRow {
        let o = TERM5_OFF + 64 * i;
        let b = &self.const5;
        let mut p = [0.0; 6];
        for (k, x) in p.iter_mut().enumerate() {
            *x = get_f64(b, o + 16 + 8 * k);
        }
        TermRow { kind: get_i32(b, o), ta: get_i32(b, o + 4), tb: get_i32(b, o + 8), flags: get_i32(b, o + 12), p }
    }

    /// The first row of a kind (Amendment 1 item 5).
    fn row_of(&self, kind: i32) -> TermRow {
        (0..8).map(|i| self.term_row(i)).find(|r| r.kind == kind).expect("a row of the kind (m_init refuses a table without one)")
    }

    fn charge(&self, species: usize) -> f64 {
        get_f64(&self.const5, SPECIES5_OFF + 16 * species)
    }

    fn sinh(&self) -> f64 {
        get_f64(&self.const5, OFF_SINH)
    }

    fn cosh(&self) -> f64 {
        get_f64(&self.const5, OFF_COSH)
    }

    /// `m_init`'s table refusal: not exactly one row of each kind 1 to 4, COULOMB_SF's `p1` and LJ_SF's `p2`
    /// differing, a row of kind 5 that fails a rule of LAW.md's B5 item 2, a row of kind 6 that fails one of
    /// CROSSING.md's, a row of kind 7 or 8 that fails one of GROWN.md's or THIRD.md's, or one of law 5's that fails
    /// JOINED.md's. A row of another kind is ignored.
    fn table_refused(&self) -> bool {
        let rows: Vec<TermRow> = (0..8).map(|i| self.term_row(i)).collect();
        for kind in [COULOMB_SF, LJ_SF, WALL, BATH] {
            if rows.iter().filter(|r| r.kind == kind).count() != 1 {
                return true;
            }
        }
        self.row_of(COULOMB_SF).p[1] != self.row_of(LJ_SF).p[2]
            || self.seam_rows_bad()
            || self.cross_rows_bad()
            || match self.whole.form {
                // law 6 has rules of its own for the rows of kinds 7 to 10 (`whole5.rs`)
                Some(_) => self.whole_rows_bad(),
                None => self.sum_rows_bad() || self.joined_rows_bad(),
            }
    }

    /// A row applies to a site pair iff `{ta, tb}` is `{sa, sb}` unordered, or both are -1.
    fn applies(r: &TermRow, sa: i32, sb: i32) -> bool {
        (r.ta == -1 && r.tb == -1) || (r.ta == sa && r.tb == sb) || (r.ta == sb && r.tb == sa)
    }

    fn law(&self) -> Law {
        let coul = self.row_of(COULOMB_SF);
        let lj = self.row_of(LJ_SF);
        let wall = self.row_of(WALL);
        let species = |a: usize| if a == 0 { 0i32 } else { 1i32 };
        let mut qq = [[0.0; 3]; 3];
        let mut cm = [[false; 3]; 3];
        let mut lm = [[false; 3]; 3];
        for a in 0..3 {
            for b in 0..3 {
                let (sa, sb) = (species(a), species(b));
                qq[a][b] = (coul.p[0] * self.charge(sa as usize)) * self.charge(sb as usize);
                cm[a][b] = Self::applies(&coul, sa, sb);
                lm[a][b] = Self::applies(&lj, sa, sb);
            }
        }
        Law {
            qq,
            coul: cm,
            lj: lm,
            rc_coul: coul.p[1],
            rc_lj: lj.p[2],
            sigma: lj.p[0],
            eps: lj.p[1],
            x6: lj.p[3],
            x12: lj.p[4],
            k_wall: wall.p[0],
            seam: self.seam_slots(),
            cross: self.crossing(),
            poly: self.grown(),
            third: self.third(),
            joined: self.joins(),
        }
    }

    /// `R_MOL = RC + (2.0·ext5)`, RC the COULOMB_SF row's `p1` (SPEC section 1B, Amendment 13 item 4); on water
    /// `ext5` is `OH`.
    fn r_mol(&self) -> f64 {
        self.row_of(COULOMB_SF).p[1] + (2.0 * self.ext5)
    }

    // ---------------------------------------------------------- boot and init (SPEC section 4)

    fn zero_scene_state(&mut self) {
        // the S5 header but init_refusals5
        self.n5 = 0;
        self.scene5 = 0;
        self.side5 = 0.0;
        self.floor5 = 0.0;
        self.ceil5 = 0.0;
        self.steps5 = 0;
        self.closes5 = 0;
        self.framed5 = 0;
        self.mode5 = 0;
        self.fc = [0.0; 3];
        self.fhalf = 0.0;
        self.bath_on5 = 0;
        self.bath_t0 = 0.0;
        self.bath_tau = 0.0;
        self.epot5 = 0.0;
        self.ekin5 = 0.0;
        self.work5 = 0.0;
        self.l0_5 = 0.0;
        self.fine5 = 0;
        self.skip5 = 0;
        self.trans5 = 0;
        self.refusals5 = 0;
        self.across5 = 0;
        self.live5 = 0;
        self.mark_count5 = 0;
        self.maxdeg5 = 0;
        self.kb5 = 0.0;
        self.elf5 = 0.0;
        self.etest5 = 0.0;
        self.p0 = [0.0; 3];
        self.mom_peak5 = 0.0;
        self.asum5 = 0.0;
        self.bsum5 = 0.0;
        self.wander5 = 0.0;
        self.ekmean5 = 0.0;
        self.ext5 = 0.0;
        self.rule5 = 0;
        self.guard5 = 0.0;
        self.jg5 = [0.0; 3];
        self.rr = Rescue::new();
        self.mfar = 0.0;
        self.vfar = [0.0; 3];
        self.mesh = MeshRead::new();
        // walk5 @932 goes with the header; `$WALK5`, `$GEN5` and the bank are not S5 regions and stay
        self.walk.boot();
        // S5o: a new scene has no beat, and the law's own step
        self.clears_look();
        // every S5 region but the tables (CONST5, SCENE0, SCENE1, MOLTYPE5)
        for s in 0..3 * N_CAP {
            self.r5[s] = [0.0; 3];
            self.v5[s] = [0.0; 3];
            self.f5[s] = [0.0; 3];
            self.relv5[s] = [0.0; 3];
            self.vb5[s] = [0.0; 3];
        }
        self.mol = vec![Mol::default(); N_CAP];
        self.elem = vec![Elem::default(); CELLS_MESH];
        self.row5 = [0.0; 15];
        self.deg5 = vec![0; N_CAP];
        self.marks.clear();
        self.mtype = vec![0; N_CAP];
        self.cand = vec![0u8; N_CAP * CAND_ROW];
        self.order = vec![0u8; N_CAP * 4];
        // ledger_count <- 0
        self.ledger.clear();
        self.inlist = vec![false; N_CAP * N_CAP];
        self.listed_at = vec![[0.0; 3]; N_CAP];
    }

    /// `m_boot()`: zero the S5 header and every S5 region but CONST5, SCENE0, SCENE1; `n5 <- 0`; `ledger_count <- 0`.
    pub fn m_boot(&mut self) {
        self.zero_scene_state();
        self.init_refusals5 = 0;
    }

    /// The scene's header and rows: scenes 0 and 1 from their segments; 2 (the fence), 3 (`wall5`'s) and 4 (the
    /// kinds together, Amendment 13 item 7) built; 5 SCENE1's with `floor = -9.0` (item 9).
    fn scene_data(&self, scene: i32) -> (f64, f64, f64, Vec<SceneRow>) {
        if scene == 6 {
            // Amendment 21 item 3: SCENE1's rows nine times, the side tripled; `start` moves each copy after its
            // SHAKE
            let (side, floor, ceil, rows) = self.scene_data(1);
            let mut all = Vec::with_capacity(9 * rows.len());
            for _ in 0..9 {
                all.extend_from_slice(&rows);
            }
            return (3.0 * side, floor, ceil, all);
        }
        if scene < 2 || scene == 5 {
            let b = &self.scene[if scene == 5 { 1 } else { scene as usize }];
            let n = get_i32(b, 24);
            assert!((0..=N_MAX as i32).contains(&n), "a scene of {n} molecules");
            let rows = (0..n as usize)
                .map(|m| {
                    let mut row = [0.0f64; 15];
                    for (k, x) in row.iter_mut().enumerate() {
                        *x = get_f64(b, 32 + 120 * m + 8 * k);
                    }
                    row
                })
                .collect();
            let floor = if scene == 5 { -9.0 } else { get_f64(b, 8) };
            return (get_f64(b, 0), floor, get_f64(b, 16), rows);
        }
        // scenes 2, 3 and 4: side and floor the f64 values SCENE1 holds, ceil SCENE1's (scene 4: 0.3); hydrogens at
        // OH·sinh, OH·cosh, `OH` the law's reach
        let s1 = &self.scene[1];
        let (side, floor) = (get_f64(s1, 0), get_f64(s1, 8));
        let ceil = if scene == 4 { 0.3 } else { get_f64(s1, 16) };
        let (sh, ch, oh) = (self.sinh(), self.cosh(), self.oh5);
        let oxygens: [[f64; 3]; 2] = match scene {
            2 => [[7.2, 9.0, 0.0], [11.6, 9.0, 0.0]],
            3 => [[3.0, 3.0, 12.4], [12.0, 12.0, -11.2]],
            _ => [[7.2, 9.0, 0.6], [11.6, 9.0, 0.0]],
        };
        let rows = oxygens
            .iter()
            .map(|o| {
                let h1 = [o[0] + (oh * sh), o[1] + 0.0, o[2] + (oh * ch)];
                let h2 = [o[0] + ((-oh) * sh), o[1] + 0.0, o[2] + (oh * ch)];
                let mut row = [0.0f64; 15];
                row[0..3].copy_from_slice(o);
                row[3..6].copy_from_slice(&h1);
                row[6..9].copy_from_slice(&h2);
                row
            })
            .collect();
        (side, floor, ceil, rows)
    }

    /// The type of molecule `m` in a scene (Amendment 13 item 9): scene 5 gives type 1 where `m mod 5` is 0 or 1,
    /// type 2 where it is 4; every other molecule of every scene is type 0.
    fn scene_type(scene: i32, m: usize) -> i32 {
        if scene != 5 {
            return 0;
        }
        match m % 5 {
            0 | 1 => 1,
            4 => 2,
            _ => 0,
        }
    }

    /// The types present in a scene.
    fn scene_types(scene: i32) -> &'static [usize] {
        if scene == 5 {
            &[0, 1, 2]
        } else {
            &[0]
        }
    }

    /// `m_init(scene, fnv) -> i32` (SPEC section 4 and section 1B's refusals; Amendment 13 item 4's on row 0; the
    /// side's, LAW.md's B5 item 4, read only when nothing else refuses, here and in the two inits below).
    pub fn m_init(&mut self, scene: i32, fnv: u64) -> i32 {
        let refused = !(0..=3).contains(&scene)
            || (scene < 2 && fnv_bytes(&self.scene[scene as usize]) != fnv)
            || (scene >= 2 && fnv != 0)
            || self.table_refused()
            || self.type_refused(0)
            || self.side_bad(scene);
        if refused {
            self.init_refusals5 += 1;
            return 0;
        }
        self.start(scene)
    }

    /// `m_init_b(scene, fnv) -> i32` (Amendment 13 item 5): scenes 4 and 5 and no other.
    pub fn m_init_b(&mut self, scene: i32, fnv: u64) -> i32 {
        let refused = !(scene == 4 || scene == 5)
            || (scene == 4 && fnv != 0)
            || (scene == 5 && fnv_bytes(&self.scene[1]) != fnv)
            || self.table_refused()
            || Self::scene_types(scene).iter().any(|&t| self.type_refused(t))
            || self.side_bad(scene);
        if refused {
            self.init_refusals5 += 1;
            return 0;
        }
        self.start(scene)
    }

    /// `m_init_m(scene, fnv) -> i32` (Amendment 21 item 3): scene 6 and no other, and only where `N_MAX` holds its
    /// 1,296 molecules.
    pub fn m_init_m(&mut self, scene: i32, fnv: u64) -> i32 {
        let refused = scene != 6
            || self.n_max < N_MESH
            || fnv_bytes(&self.scene[1]) != fnv
            || self.table_refused()
            || self.type_refused(0)
            || self.side_bad(scene);
        if refused {
            self.init_refusals5 += 1;
            return 0;
        }
        self.start(6)
    }

    /// The cells across (Amendment 21 item 3): 9 on scene 6 and 3 on every other.
    fn ncx(&self) -> i32 {
        if self.scene5 == 6 {
            9
        } else {
            3
        }
    }

    /// What the inits do once nothing is refused, in SPEC section 4's order.
    fn start(&mut self, scene: i32) -> i32 {
        self.zero_scene_state();
        let (side, floor, ceil, rows) = self.scene_data(scene);
        let n = rows.len();
        self.scene5 = scene;
        self.side5 = side;
        self.floor5 = floor;
        self.ceil5 = ceil;
        self.n5 = n;
        // the types, and the reach they give
        for m in 0..n {
            self.mtype[m] = Self::scene_type(scene, m);
        }
        self.ext5 = self.ext_of(Self::scene_types(scene));
        // from_sites / from_text (tip3p.rs:114): each molecule SHAKEn onto its type's geometry, v = 0.0
        for (m, row) in rows.iter().enumerate() {
            let q = [[row[0], row[1], row[2]], [row[3], row[4], row[5]], [row[6], row[7], row[8]]];
            let mut p = q;
            let (cons, mass) = self.shake_row(m);
            shake(&mut p, &q, &cons, &mass, &mut self.report);
            if scene == 6 {
                // copy `t = m div 144` moved by `(t mod 3, t div 3)` slab sides, `s = side5 / 3.0`
                let t = m / 144;
                let s = side / 3.0;
                for pk in p.iter_mut().take(self.nsites(m)) {
                    pk[0] = pk[0] + (((t % 3) as f64) * s);
                    pk[1] = pk[1] + (((t / 3) as f64) * s);
                }
            }
            for k in 0..self.nsites(m) {
                self.r5[3 * m + k] = p[k];
                self.v5[3 * m + k] = [0.0; 3];
            }
        }
        let r_mol = self.r_mol();
        self.relist(r_mol);
        let _ = self.forces();
        // set_rigid_velocity (tip3p.rs:225) about the centre of mass of the type's masses
        for (m, row) in rows.iter().enumerate() {
            let cv = [row[9], row[10], row[11]];
            let om = [row[12], row[13], row[14]];
            let ns = self.nsites(m);
            let mt = self.mtot(m);
            let mut c = [0.0f64; 3];
            for k in 0..ns {
                for d in 0..3 {
                    c[d] = c[d] + ((self.mass(m, k) * self.r5[3 * m + k][d]) / mt);
                }
            }
            for k in 0..ns {
                let dd = sub(self.r5[3 * m + k], c);
                let x = [(om[1] * dd[2]) - (om[2] * dd[1]), (om[2] * dd[0]) - (om[0] * dd[2]), (om[0] * dd[1]) - (om[1] * dd[0])];
                self.v5[3 * m + k] = [cv[0] + x[0], cv[1] + x[1], cv[2] + x[2]];
            }
        }
        let bath = self.row_of(BATH);
        self.bath_on5 = 1;
        self.bath_t0 = bath.p[0];
        self.bath_tau = bath.p[1];
        self.ekin5 = self.ekin();
        self.kb5 = self.ekin5;
        self.elf5 = self.epot5 + (0.5 * (self.kb5 + self.ekin5));
        self.l0_5 = self.elf5;
        self.p0 = self.momentum();
        for m in 0..n {
            self.mol[m].cell = -1;
            self.mol[m].grp = -1;
        }
        1
    }

    // ---------------------------------------------------------- the frame (SPEC section 5)

    /// `m_set_frame(cx, cy, cz, half)`: the box; `framed5 <- 1`; `mode5 <- 1`; `bath_on5 <- 0`.
    pub fn m_set_frame(&mut self, cx: f64, cy: f64, cz: f64, half: f64) {
        self.frames_look();
        self.fc = [cx, cy, cz];
        self.fhalf = half;
        self.framed5 = 1;
        self.mode5 = 1;
        self.bath_on5 = 0;
    }

    /// `m_set_bath(on, t0, tau)` stores its arguments.
    pub fn m_set_bath(&mut self, on: i32, t0: f64, tau: f64) {
        self.bath_on5 = on;
        self.bath_t0 = t0;
        self.bath_tau = tau;
    }

    /// `m_set_focus(cx, cy, cz)` stores `fcx, fcy, fcz` and changes nothing else (SPEC section 10 item 4).
    pub fn m_set_focus(&mut self, cx: f64, cy: f64, cz: f64) {
        self.fc = [cx, cy, cz];
    }

    /// `m_use_alloc()`: `framed5 <- 1`; `mode5 <- 2`; `bath_on5 <- 0`.
    pub fn m_use_alloc(&mut self) {
        self.frames_look();
        self.framed5 = 1;
        self.mode5 = 2;
        self.bath_on5 = 0;
    }

    /// `m_set_rule(k) -> i32` (Amendment 18 item 1, Amendment 21 item 4): under a frame −1 and no change;
    /// otherwise `rule5 <- k` for `k` 1, 2 or 3 and 0 for any other, `guard5` and the three `jg5` to 0.0, and 0.
    pub fn m_set_rule(&mut self, k: i32) -> i32 {
        if self.framed5 != 0 {
            return -1;
        }
        self.rule5 = if (1..=3).contains(&k) { k } else { 0 };
        self.guard5 = 0.0;
        self.jg5 = [0.0; 3];
        self.rr = Rescue::new();
        self.mfar = 0.0;
        self.vfar = [0.0; 3];
        self.mesh = MeshRead::new();
        0
    }

    /// `m_set_guard(g) -> i32` (Amendment 21 item 5): −1 and no change under a frame, under rule 0 or 1, or with
    /// a guard that is not above 0.0; otherwise `guard5 <- g` and 0.
    pub fn m_set_guard(&mut self, g: f64) -> i32 {
        if self.framed5 != 0 || self.rule5 < 2 || !(g > 0.0) {
            return -1;
        }
        self.guard5 = g;
        0
    }

    /// `m_guard() -> f64`.
    pub fn m_guard(&self) -> f64 {
        self.guard5
    }

    /// `m_ground(c) -> f64`: `jg5_c` for `c` 0, 1, 2 and 0.0 for any other.
    pub fn m_ground(&self, c: i32) -> f64 {
        if (0..3).contains(&c) {
            self.jg5[c as usize]
        } else {
            0.0
        }
    }

    /// The referee's own, for L0 (Amendment 21 item 8): rule 2's object takes `mfar` more mass, and `mfar·vfar`
    /// more momentum, `vfar` the sum of its `dv` from 0.0. No kernel holds it.
    pub fn set_far_mass(&mut self, mfar: f64) {
        self.mfar = mfar;
        self.vfar = [0.0; 3];
    }

    /// The far mass's velocity.
    pub fn vfar(&self) -> [f64; 3] {
        self.vfar
    }

    /// The readings of Amendment 21 item 8.
    pub fn mesh_read(&self) -> &MeshRead {
        &self.mesh
    }

    /// `R_MOL`, as the force pass reads it.
    pub fn m_r_mol(&self) -> f64 {
        self.r_mol()
    }

    /// DEG5 of molecule `m` after the last force pass: its pairs that were evaluated and are not `Out`.
    pub fn m_deg(&self, m: usize) -> i32 {
        self.deg5[m]
    }

    /// The module this `Mirror` stands for, by its `N_MAX`.
    pub fn n_max(&self) -> usize {
        self.n_max
    }

    /// The reach is read from the next force pass on.
    pub fn reach_reset(&mut self) {
        self.mesh.reach_fine = 0.0;
        self.mesh.reach_pair = 0.0;
        self.mesh.reach_passes = 0;
    }

    /// `Σ mass·V5` over every site (kJ/mol units of the kernel's momentum), for the report beside L4.
    pub fn momentum_now(&self) -> [f64; 3] {
        self.momentum()
    }

    /// `far6`'s far set (Amendment 21 item 6): the molecules whose oxygen's minimum image from `(cx, cy)` has
    /// `|dx|` or `|dy|` above `reach`, ascending.
    pub fn far_set(&self, cx: f64, cy: f64, reach: f64) -> Vec<usize> {
        let l = self.side5;
        let mut out = Vec::new();
        for m in 0..self.n5 {
            let o = self.r5[3 * m];
            let mut dx = o[0] - cx;
            dx = dx - (l * (dx / l).round());
            let mut dy = o[1] - cy;
            dy = dy - (l * (dy / l).round());
            if dx.abs() > reach || dy.abs() > reach {
                out.push(m);
            }
        }
        out
    }

    /// `far6`'s move: `d` added to the `x` of every site of every molecule of `set`. `F5` is not recomputed.
    pub fn lift_far(&mut self, set: &[usize], d: f64) {
        for &m in set {
            for k in 0..self.nsites(m) {
                self.r5[3 * m + k][0] = self.r5[3 * m + k][0] + d;
            }
        }
    }

    /// The `x` of every site of every molecule of `set`, and their write back.
    pub fn far_x(&self, set: &[usize]) -> Vec<f64> {
        let mut out = Vec::with_capacity(3 * set.len());
        for &m in set {
            for k in 0..self.nsites(m) {
                out.push(self.r5[3 * m + k][0]);
            }
        }
        out
    }
    pub fn set_far_x(&mut self, set: &[usize], x: &[f64]) {
        let mut i = 0;
        for &m in set {
            for k in 0..self.nsites(m) {
                self.r5[3 * m + k][0] = x[i];
                i += 1;
            }
        }
    }

    /// No site of `m` inside the box of half-width `half` (section 5's box test, Amendment 21 item 5).
    fn beyond(&mut self, m: usize, half: f64) -> bool {
        let l = self.side5;
        for k in 0..self.nsites(m) {
            let p = self.r5[3 * m + k];
            let mut dx = p[0] - self.fc[0];
            dx = dx - (l * mround(dx / l, &mut self.report));
            let mut dy = p[1] - self.fc[1];
            dy = dy - (l * mround(dy / l, &mut self.report));
            let dz = p[2] - self.fc[2];
            if dx.abs() <= half && dy.abs() <= half && dz.abs() <= half {
                return false;
            }
        }
        true
    }

    /// `m_rule() -> i32`.
    pub fn m_rule(&self) -> i32 {
        self.rule5
    }

    /// The referee's readings under rules 1 and 2 (Amendment 18 item 6).
    pub fn rescue(&self) -> &Rescue {
        &self.rr
    }

    /// Item 6's reading with nothing coarse: every record still held is counted, and counted over when its `|u|`
    /// passes `2^-50 + 2^-47·a`; returns `B`. With a molecule coarse `B` is not read: NaN, and nothing changes.
    pub fn rescue_close(&mut self) -> f64 {
        if (0..self.n5).any(|m| self.mol[m].coarse != 0) {
            return f64::NAN;
        }
        let p50 = (2.0f64).powi(-50);
        let p47 = (2.0f64).powi(-47);
        let recs = std::mem::take(&mut self.rr.rec);
        for r in recs.values() {
            self.rr.unmatched += 1;
            if r.u.abs() > p50 + (p47 * r.a) {
                self.rr.unmatched_over += 1;
            }
        }
        self.rr.bound()
    }

    /// `floor5`'s start (Amendment 18 item 4): `d` added to one coordinate of `R5`; `F5` is not recomputed.
    pub fn nudge(&mut self, site: usize, axis: usize, d: f64) {
        self.r5[site][axis] = self.r5[site][axis] + d;
    }

    /// `K_true` (Amendment 18 item 6): the sum of `((0.5·mass[k])·dot(w, w))/ACCEL`, `w = V5[s] + RELV5[s]`.
    pub fn k_true(&self) -> f64 {
        let mut e = 0.0f64;
        for m in 0..self.n5 {
            for k in 0..self.nsites(m) {
                let s = 3 * m + k;
                let w = [self.v5[s][0] + self.relv5[s][0], self.v5[s][1] + self.relv5[s][1], self.v5[s][2] + self.relv5[s][2]];
                e = e + (((0.5 * self.mass(m, k)) * dot(w, w)) / ACCEL);
            }
        }
        e
    }

    /// `true5 = U_all + K_true` (Amendment 18 item 6): `U_all` the `epot5` of a copy with `framed5 = 0` after
    /// `$m_forces`.
    pub fn true5(&self) -> f64 {
        let mut c = self.clone();
        c.framed5 = 0;
        c.forces();
        c.epot5 + self.k_true()
    }

    /// A frame's `$m_ekin` sum over its fine molecules, and their `3·nsites − ncons` (Amendment 18 item 6).
    pub fn fine_kin(&self) -> (f64, i32) {
        let (mut e, mut d) = (0.0f64, 0i32);
        for m in 0..self.n5 {
            if self.mol[m].coarse != 0 {
                continue;
            }
            for k in 0..self.nsites(m) {
                let v = self.v5[3 * m + k];
                e = e + (((0.5 * self.mass(m, k)) * dot(v, v)) / ACCEL);
            }
            d += 3 * (self.nsites(m) as i32) - (self.ncons(m) as i32);
        }
        (e, d)
    }

    /// The degrees of freedom of the scene.
    pub fn m_dof(&self) -> i32 {
        self.dof()
    }

    /// The molecules with every site inside the frame's box.
    pub fn inside_count(&mut self) -> usize {
        let mut c = 0;
        for m in 0..self.n5 {
            let ns = self.nsites(m);
            let mut ins = 0;
            for k in 0..ns {
                if self.in_box(self.r5[3 * m + k]) {
                    ins += 1;
                }
            }
            if ins == ns {
                c += 1;
            }
        }
        c
    }

    /// RELV5.
    pub fn relv5(&self) -> &[[f64; 3]] {
        &self.relv5[..3 * self.n_max]
    }

    /// `m_drain() -> i32` (Amendment 13 item 6): returns `ledger_count` and stores 0 there.
    pub fn m_drain(&mut self) -> i32 {
        let k = self.ledger.len() as i32;
        self.ledger.clear();
        k
    }

    /// `$m_in(p)` for a reader outside the step (the referee's own count of sites inside the frame's box).
    pub fn m_in(&mut self, p: [f64; 3]) -> bool {
        self.in_box(p)
    }

    /// `$m_in(p)`.
    fn in_box(&mut self, p: [f64; 3]) -> bool {
        let l = self.side5;
        let mut dx = p[0] - self.fc[0];
        dx = dx - (l * mround(dx / l, &mut self.report));
        let mut dy = p[1] - self.fc[1];
        dy = dy - (l * mround(dy / l, &mut self.report));
        let dz = p[2] - self.fc[2];
        dx.abs() <= self.fhalf && dy.abs() <= self.fhalf && dz.abs() <= self.fhalf
    }

    /// The molecules of `m`'s composite, ascending: `[m]` when `grp[m] = -1`.
    fn composite(&self, m: usize) -> Vec<usize> {
        let g = self.mol[m].grp;
        if g == -1 {
            vec![m]
        } else {
            (0..self.n5).filter(|&q| self.mol[q].grp == g).collect()
        }
    }

    /// `$m_refresh` (one per framed step, before the kick).
    fn refresh(&mut self) {
        let n = self.n5;
        for m in 0..n {
            let ns = self.nsites(m);
            let mut c = 0;
            if self.mode5 == 2 {
                // the allocator's frame: all of a molecule's sites or none (SPEC section 10 item 4)
                c = (ns as i32) * self.mol[m].afine;
            } else {
                for k in 0..ns {
                    if self.in_box(self.r5[3 * m + k]) {
                        c += 1;
                    }
                }
            }
            self.mol[m].ins = c;
        }
        for m in 0..n {
            self.mol[m].done = 0;
        }
        let before = self.ekin5 + self.epot5;
        let (mut tc, mut tf) = (0i64, 0i64);
        // the widened box's half-width, formed once a refresh (Amendment 21 item 5)
        let wide = if self.rule5 >= 2 && self.guard5 > 0.0 { Some(self.fhalf + self.guard5) } else { None };
        for m in 0..n {
            if self.mol[m].done != 0 {
                continue;
            }
            let members = self.composite(m);
            for &q in &members {
                self.mol[q].done = 1;
            }
            let ins_c: i32 = members.iter().map(|&q| self.mol[q].ins).sum();
            let tot: i32 = members.iter().map(|&q| self.nsites(q) as i32).sum();
            if 0 < ins_c && ins_c < tot {
                self.refusals5 += 1;
            }
            let wantfine = ins_c > 0;
            let coarse_c = self.mol[members[0]].coarse != 0;
            // a molecule in no element is handed up alone when no site of it is inside the widened box
            let alone = match wide {
                Some(half) if !wantfine && !coarse_c && self.mol[m].grp < 0 => self.beyond(m, half),
                _ => false,
            };
            if !wantfine && !coarse_c && (self.mol[m].grp >= 0 || alone) {
                // COARSEN
                let mut p = [0.0f64; 3];
                let mut mt_c = 0.0f64;
                for &q in &members {
                    for k in 0..self.nsites(q) {
                        let s = 3 * q + k;
                        let mk = self.mass(q, k);
                        for c in 0..3 {
                            p[c] = p[c] + (mk * self.v5[s][c]);
                        }
                        mt_c = mt_c + mk;
                    }
                }
                let vc = [p[0] / mt_c, p[1] / mt_c, p[2] / mt_c];
                for &q in &members {
                    for k in 0..self.nsites(q) {
                        let s = 3 * q + k;
                        for c in 0..3 {
                            self.relv5[s][c] = self.v5[s][c] - vc[c];
                            self.v5[s][c] = vc[c];
                        }
                    }
                    self.mol[q].coarse = 1;
                }
                tc += members.len() as i64;
            } else if wantfine && coarse_c {
                // REFINE
                for &q in &members {
                    for k in 0..self.nsites(q) {
                        let s = 3 * q + k;
                        for c in 0..3 {
                            self.v5[s][c] = self.v5[s][c] + self.relv5[s][c];
                            self.relv5[s][c] = 0.0;
                        }
                    }
                    self.mol[q].coarse = 0;
                }
                tf += members.len() as i64;
            }
        }
        if tc + tf > 0 {
            self.ekin5 = self.ekin();
            let de = (self.ekin5 + self.epot5) - before;
            self.work5 = self.work5 + de;
            self.trans5 += tc + tf;
            self.report.trans_steps += 1;
            let dir = if tf == 0 {
                1
            } else if tc == 0 {
                2
            } else {
                4
            };
            self.post(dir, de, (tc + tf) as f64);
        }
    }

    /// A cell's `i32.trunc_f64_s`. Outside the conversion's domain the kernel traps: the referee asserts that no
    /// script reaches it, but where a script has allowed a halt it sets the flag and the script reads nothing
    /// more of this instance (Amendment 15 items 2 and 3).
    fn cell_index(&mut self, x: f64) -> i32 {
        match cell_trunc(x) {
            Some(i) => i,
            None => {
                assert!(self.halt_allowed, "a cell conversion outside i32.trunc_f64_s's domain (the kernel traps): {x:e}");
                self.halted = true;
                0
            }
        }
    }

    /// `horizon5`'s framed half: a cell conversion outside its domain halts the instance, flagged, where every
    /// other script asserts.
    pub fn allow_halt(&mut self) {
        self.halt_allowed = true;
    }

    /// Whether a cell conversion has left its domain: the kernel has trapped in the call that held it.
    pub fn halted(&self) -> bool {
        self.halted
    }

    /// The `In` pairs' reading since the last call, for the probe; the count starts again.
    pub fn take_in_stats(&mut self) -> InStats {
        std::mem::replace(&mut self.in_stats, InStats::none())
    }

    /// `$m_close` (one per frame, after `FSUB5` steps).
    fn close(&mut self) {
        self.closes5 += 1;
        let n = self.n5;
        let l = self.side5;
        // Amendment 21 item 3: `ncx` cells across, 9 on scene 6 and 3 otherwise
        let ncx = self.ncx();
        let e = l / (ncx as f64);
        for m in 0..n {
            let o = self.r5[3 * m];
            let ux = o[0] - (l * (o[0] / l).floor());
            let uy = o[1] - (l * (o[1] / l).floor());
            let ix = self.cell_index(ux / e).clamp(0, ncx - 1);
            let iy = self.cell_index(uy / e).clamp(0, ncx - 1);
            let iz = self.cell_index(((o[2] - self.floor5) / e).floor()).clamp(0, 3);
            let c = (iz * ncx + iy) * ncx + ix;
            let mo = &mut self.mol[m];
            mo.dwell = if c == mo.cell { (mo.dwell + 1).min(255) } else { 1 };
            mo.cell = c;
        }
        // deaths (cells ascending; a coarse element's membership is frozen)
        for c in 0..(4 * ncx * ncx) {
            if self.elem[c as usize].alive == 0 {
                continue;
            }
            let members: Vec<usize> = (0..n).filter(|&q| self.mol[q].grp == c).collect();
            if self.mol[members[0]].coarse != 0 {
                continue;
            }
            let in_cell = (0..n).filter(|&q| self.mol[q].cell == c).count() as i32;
            if members.iter().any(|&q| self.mol[q].cell != c) || in_cell != self.elem[c as usize].count {
                self.elem[c as usize].alive = 0;
                for &q in &members {
                    self.mol[q].grp = -1;
                }
                self.live5 -= 1;
            }
        }
        // births (cells ascending)
        for c in 0..(4 * ncx * ncx) {
            if self.elem[c as usize].alive != 0 {
                continue;
            }
            let mols: Vec<usize> = (0..n).filter(|&q| self.mol[q].cell == c).collect();
            // Amendment 21 item 5: no element is born in a cell that holds a coarse molecule
            if mols.len() >= GMIN5 && mols.iter().all(|&q| self.mol[q].dwell >= DWELL5 && self.mol[q].grp == -1 && self.mol[q].coarse == 0) {
                let count = mols.len() as i32;
                self.elem[c as usize] = Elem { alive: 1, count };
                for &q in &mols {
                    self.mol[q].grp = c;
                }
                self.live5 += 1;
                if self.framed5 != 0 {
                    let s: i32 = mols.iter().map(|&q| self.mol[q].ins).sum();
                    let tot: i32 = mols.iter().map(|&q| self.nsites(q) as i32).sum();
                    if 0 < s && s < tot {
                        self.across5 += 1;
                    }
                }
            }
        }
    }

    // ---------------------------------------------------------- the law (SPEC section 3)

    fn post(&mut self, dir: i32, quantity: f64, price: f64) {
        if self.ledger.len() >= LEDGER_ROWS {
            panic!("ledger post at ledger_count = 256 (the kernel executes unreachable)");
        }
        self.ledger.push(LRow { t: self.steps5, tier: 5, dir, quantity, price });
        if self.rule5 != 0 {
            self.rr.q_abs = self.rr.q_abs + quantity.abs();
            self.rr.rows += 1;
        }
        self.report.ledger_peak = self.report.ledger_peak.max(self.ledger.len() as i32);
    }

    /// The shadow list's rebuild, by `tip3p.rs:246-258`: the pairs `i < j` whose oxygens are inside
    /// `R_MOL + SKIN` by the minimum image; every oxygen's place recorded.
    fn relist(&mut self, r_mol: f64) {
        let n = self.n5;
        let l = self.side5;
        let reach = r_mol + SKIN;
        let lim = reach * reach;
        for x in self.inlist.iter_mut() {
            *x = false;
        }
        for i in 0..n {
            for j in i + 1..n {
                let mut d = sub(self.r5[3 * i], self.r5[3 * j]);
                d[0] = d[0] - (l * (d[0] / l).round());
                d[1] = d[1] - (l * (d[1] / l).round());
                if dot(d, d) < lim {
                    self.inlist[i * N_CAP + j] = true;
                }
            }
        }
        for m in 0..n {
            self.listed_at[m] = self.r5[3 * m];
        }
        self.report.list_rebuilds += 1;
    }

    /// The shadow list at a force pass, by `tip3p.rs:299-302`: rebuilt when some oxygen has moved more than
    /// `0.5·SKIN` since it was listed.
    fn list_pass(&mut self, r_mol: f64) {
        let n = self.n5;
        let mut moved = 0.0f64;
        for m in 0..n {
            let d = sub(self.r5[3 * m], self.listed_at[m]);
            moved = moved.max(dot(d, d));
        }
        let h = 0.5 * SKIN;
        if moved > h * h {
            self.relist(r_mol);
        } else {
            self.report.moved_peak2 = self.report.moved_peak2.max(moved);
        }
    }

    /// `$m_forces` (`tip3p.rs:298`, SPEC section 3). Returns `asum_step`.
    fn forces(&mut self) -> f64 {
        if self.g_stands() {
            return self.g_pass();
        }
        self.forces0()
    }

    /// The pass of the law as it stood before the spread (`$m_pass0`).
    fn forces0(&mut self) -> f64 {
        let n = self.n5;
        let framed = self.framed5 != 0;
        let r_mol = self.r_mol();
        self.list_pass(r_mol);
        self.report.force_passes += 1;
        for s in 0..3 * N_CAP {
            self.f5[s] = [0.0; 3];
        }
        let (mut pe_in, mut pe_out, mut nio) = (0.0f64, 0.0f64, 0i32);
        let mut asum_step = 0.0f64;
        for d in self.deg5.iter_mut() {
            *d = 0;
        }
        let law = self.law();
        // the referee's own under rules 1 and 2 (Amendment 18 item 6)
        let track = framed && self.rule5 != 0;
        let mut row_a = 0.0f64;
        if track {
            let mut x = self.rr.x.max(self.side5);
            for s in 0..3 * n {
                for c in 0..3 {
                    x = x.max(self.r5[s][c].abs());
                }
            }
            self.rr.x = x;
            for m in 0..n {
                if self.mol[m].coarse == 0 {
                    continue;
                }
                // a molecule handed up alone (Amendment 21 item 5) is its own composite
                let g = self.mol[m].grp;
                let low = if g < 0 { m } else { (0..n).find(|&q| self.mol[q].coarse != 0 && self.mol[q].grp == g).unwrap() };
                let v0 = self.v5[3 * low];
                for k in 0..self.nsites(m) {
                    let v = self.v5[3 * m + k];
                    if (0..3).any(|c| v[c].to_bits() != v0[c].to_bits()) {
                        self.rr.vel_split += 1;
                        break;
                    }
                }
            }
        }
        let q_max = {
            let mut q = 0.0f64;
            for a in 0..3 {
                for b in 0..3 {
                    if law.coul[a][b] {
                        q = q.max(law.qq[a][b].abs());
                    }
                }
            }
            q
        };
        let (s6c, s12c) = (law.x6, law.x12);
        let vlj_c = (4.0 * law.eps) * (s12c - s6c);
        let flj_c = ((24.0 * law.eps) * ((2.0 * s12c) - s6c)) / law.rc_lj;
        let rc = law.rc_coul;
        let rc2 = rc * rc;
        let l = self.side5;
        let r_mol2 = r_mol * r_mol;
        // kind 8 (THIRD.md, B7): the pairs its run reads, kept in the pass's order
        let mut kept = std::mem::take(&mut self.sum.work);
        let third_cut2 = match law.third.as_deref() {
            Some(t) => {
                kept.open(n);
                t.p[5] * t.p[5]
            }
            None => 0.0,
        };
        // S5o: the weights of the three parts where the pass is split; none and S5z's lines where it is not
        let weights = self.weights();
        let has_third = weights.map_or(true, |w| w.w3 != 0.0);
        let stands = self.epot5;
        self.epot5 = 0.0;
        // law 5 (`seat5.rs`, 7): every molecule's seat (Å), where its row stands
        let mut held_at = vec![[0.0f64; 3]; 0];
        if let Some(w) = law.joined.w {
            let of = |m: usize| [self.r5[3 * m], self.r5[3 * m + 1], self.r5[3 * m + 2]];
            held_at = (0..n).map(|m| seat5::seat(&of(m), w)).collect();
        }
        for i in 0..n {
            for j in i + 1..n {
                let o = sub(self.r5[3 * i], self.r5[3 * j]);
                let shift = [l * mround(o[0] / l, &mut self.report), l * mround(o[1] / l, &mut self.report), 0.0];
                let oo = [o[0] - shift[0], o[1] - shift[1], o[2]];
                if dot(oo, oo) >= r_mol2 {
                    continue;
                }
                // the list WaterMd would walk holds this pair
                self.report.list_checks += 1;
                if !self.inlist[i * N_CAP + j] {
                    self.report.list_misses += 1;
                    panic!("the shadow neighbour list misses pair ({i}, {j}) at force pass {}", self.report.force_passes);
                }
                let kind = if framed {
                    // rule 1 (Amendment 18 item 3): one object is one element
                    let same = self.rule5 != 1 || self.mol[i].grp == self.mol[j].grp;
                    let now = self.mol[i].coarse != 0 && self.mol[j].coarse != 0 && same;
                    let was = self.mol[i].cprev != 0 && self.mol[j].cprev != 0 && same;
                    match (now, was) {
                        (true, true) => {
                            // rule 3 (Amendment 21 item 4): the kernel does not visit the pair and `skip5` does
                            // not count it
                            if self.rule5 == 3 {
                                self.mesh.skip_shadow += 1;
                            } else {
                                self.skip5 += 1;
                            }
                            continue;
                        }
                        (true, false) => PairKind::Out,
                        (false, true) => PairKind::In,
                        (false, false) => PairKind::Live,
                    }
                } else {
                    PairKind::Unframed
                };
                let out = kind == PairKind::Out;
                if track && self.rule5 >= 2 {
                    // the shadow of the walk, and the reach (Amendment 21 item 8)
                    let active = |q: usize| self.mol[q].coarse == 0 || self.mol[q].cprev == 0;
                    self.mesh.visited += 1;
                    if !(active(i) || active(j)) {
                        self.mesh.walk_miss += 1;
                    }
                    for q in [i, j] {
                        let d = self.centre_reach(q);
                        self.mesh.reach_pair = self.mesh.reach_pair.max(d);
                    }
                }
                let (ns_i, ns_j) = (self.nsites(i), self.nsites(j));
                // a pair whose oxygens stand inside the cut; without the row the cut is 0
                if has_third && dot(oo, oo) < third_cut2 && (ns_i, ns_j) == (3, 3) {
                    let p1 = law.third.as_deref().map_or(0.0, |t| t.p[1]);
                    let moved = match kind {
                        PairKind::In => 4,
                        PairKind::Out => 8,
                        _ => 0,
                    };
                    kept.keep(i, j, [shift[0] * p1, shift[1] * p1], moved);
                }
                // S5o: the pair's weight; at 0 it is not made. Its sizes are summed from 0.0 and weighed after it
                let share = weights.map(|w| w.of(dot(oo, oo)));
                if share.is_some_and(|s| s.w == 0.0) {
                    continue;
                }
                let held = asum_step;
                if share.is_some() {
                    asum_step = 0.0;
                }
                let mut u = 0.0f64;
                let mut fi = [[0.0f64; 3]; 3];
                let mut fj = [[0.0f64; 3]; 3];
                let mut near2 = f64::INFINITY; // the probe's: the pair's smallest site-site distance, squared
                let (mut a_pair, mut g_pair) = (0.0f64, 0.0f64); // item 6's `a` and `G`
                let seated = law.joined.w.filter(|_| (ns_i, ns_j) == (3, 3));
                for a in 0..ns_i {
                    for b in 0..ns_j {
                        let ra = self.r5[3 * i + a];
                        let rb = self.r5[3 * j + b];
                        let d = [(ra[0] - rb[0]) - shift[0], (ra[1] - rb[1]) - shift[1], ra[2] - rb[2]];
                        let r2 = ((d[0] * d[0]) + (d[1] * d[1])) + (d[2] * d[2]);
                        if r2 < near2 {
                            near2 = r2;
                        }
                        if r2 >= rc2 {
                            continue;
                        }
                        let rs = r2.sqrt();
                        let inv = 1.0 / rs;
                        let r = r2 * inv;
                        let (mut e, mut k) = (0.0f64, 0.0f64);
                        if law.coul[a][b] && law.joined.field.cloud && !(seated.is_some() && (a == 0 || b == 0)) {
                            (e, k) = law.joined.field.at(law.qq[a][b], r2);
                        } else if law.coul[a][b] && !(seated.is_some() && (a == 0 || b == 0)) {
                            let qq = law.qq[a][b];
                            e = qq * ((inv - (1.0 / rc)) + ((r - rc) / rc2));
                            k = (qq * inv) * ((inv * inv) - (1.0 / rc2));
                            if track {
                                a_pair = a_pair + (qq * inv).abs();
                            }
                        }
                        if law.lj[a][b] {
                            let s2 = (law.sigma * law.sigma) / r2;
                            let s6 = (s2 * s2) * s2;
                            e = e + ((((4.0 * law.eps) * ((s6 * s6) - s6)) - vlj_c) + ((r - law.rc_lj) * flj_c));
                            k = k + ((((24.0 * law.eps) * (((2.0 * s6) * s6) - s6)) / r2) - (flj_c * inv));
                            if track {
                                a_pair = a_pair + ((((4.0 * law.eps) * ((s6 * s6) + s6)) + vlj_c.abs()) + ((r + law.rc_lj) * flj_c.abs()));
                            }
                        }
                        // kind 5 (LAW.md, B6). `track`'s two sums and the bound they enter are kinds 1 and 2's.
                        if let Some(p) = &law.seam[(a != 0) as usize + (b != 0) as usize] {
                            (e, k) = law::seam_lines(p, rs, self.laws.exp, e, k);
                        }
                        if track {
                            g_pair = g_pair + (((k * d[0]).abs() + (k * d[1]).abs()) + (k * d[2]).abs());
                        }
                        if !out {
                            self.epot5 = self.epot5 + e;
                        }
                        u = u + e;
                        if !out {
                            for c in 0..3 {
                                fi[a][c] = fi[a][c] + (k * d[c]);
                                fj[b][c] = fj[b][c] - (k * d[c]);
                            }
                            asum_step = asum_step + (((k * d[0]).abs() + (k * d[1]).abs()) + (k * d[2]).abs());
                        }
                    }
                }
                // law 5: the seats' five site pairs (`seat5.rs`, 7)
                if let Some(w) = seated.filter(|_| law.coul[0][0]) {
                    let sites = |m: usize| [self.r5[3 * m], self.r5[3 * m + 1], self.r5[3 * m + 2]];
                    let (ri, rj, sh) = (sites(i), sites(j), [shift[0], shift[1]]);
                    let (si, sj) = (&held_at[i], &held_at[j]);
                    let f = &law.joined.field;
                    let (e, size) = seat5::seats(f, w, &law.qq, (&ri, si), (&rj, sj), sh, out, &mut fi, &mut fj);
                    if !out {
                        self.epot5 = self.epot5 + e;
                        asum_step = asum_step + size;
                    }
                    u = u + e;
                }
                // kind 6 (CROSSING.md, B5 item 1): the pair's crossing, after its site pairs and before its energy is
                // booked, on two molecules of three sites
                if let Some(x) = law.cross.as_deref().filter(|_| (ns_i, ns_j) == (3, 3)) {
                    let sites = |m: usize| [self.r5[3 * m], self.r5[3 * m + 1], self.r5[3 * m + 2]];
                    let sh = [shift[0], shift[1]];
                    let (e, size) = cross::x_term(x, &sites(i), &sites(j), sh, out, &mut fi, &mut fj);
                    if !out {
                        self.epot5 = self.epot5 + e;
                        asum_step = asum_step + size;
                    }
                    u = u + e;
                }
                // kind 7 (GROWN.md, B5): the contact's function, in the place of the crossing
                if let Some(y) = law.poly.as_deref().filter(|_| (ns_i, ns_j) == (3, 3)) {
                    let sites = |m: usize| [self.r5[3 * m], self.r5[3 * m + 1], self.r5[3 * m + 2]];
                    let sh = [shift[0], shift[1]];
                    // law 7 (`fine5.rs`, 5): the finer function of the pair, in the same place
                    let (e, size) = match self.fine.law.as_deref() {
                        Some(f) => f.pair.term(y, [&sites(i), &sites(j)], sh, out, [&mut fi, &mut fj]),
                        None => poly5::y_term(y, &sites(i), &sites(j), sh, out, &mut fi, &mut fj),
                    };
                    if !out {
                        self.epot5 = self.epot5 + e;
                        asum_step = asum_step + size;
                    }
                    u = u + e;
                }
                // kind 9 (`seat5.rs`, 8): the far pull between the oxygens
                if let Some(p) = law.joined.pull.filter(|p| dot(oo, oo) < p.cut2 && (ns_i, ns_j) == (3, 3)) {
                    let (e, k) = p.at(dot(oo, oo));
                    if !out {
                        self.epot5 = self.epot5 + e;
                        for c in 0..3 {
                            fi[0][c] = fi[0][c] + (k * oo[c]);
                            fj[0][c] = fj[0][c] - (k * oo[c]);
                        }
                        asum_step = asum_step + (((k * oo[0]).abs() + (k * oo[1]).abs()) + (k * oo[2]).abs());
                    }
                    u = u + e;
                }
                if let Some(s) = share {
                    let slope = s.weigh(u, oo, &mut fi, &mut fj);
                    asum_step = (held + (s.w * asum_step)) + slope;
                }
                match kind {
                    PairKind::Out => {
                        pe_out = pe_out + u;
                        self.skip5 += 1;
                        nio += 1;
                        if track {
                            self.rr.n_out += 1;
                            row_a = row_a + a_pair;
                            self.rr.rec.insert(i * N_CAP + j, OutRec { t: self.steps5, u, a: a_pair, shift });
                        }
                    }
                    _ => {
                        for a in 0..ns_i {
                            for c in 0..3 {
                                self.f5[3 * i + a][c] = self.f5[3 * i + a][c] + fi[a][c];
                            }
                        }
                        for b in 0..ns_j {
                            for c in 0..3 {
                                self.f5[3 * j + b][c] = self.f5[3 * j + b][c] + fj[b][c];
                            }
                        }
                        self.deg5[i] += 1;
                        self.deg5[j] += 1;
                        match kind {
                            PairKind::In => {
                                pe_in = pe_in + u;
                                self.fine5 += 1;
                                nio += 1;
                                // the probe's reading (Amendment 16 item 2)
                                let st = &mut self.in_stats;
                                st.pairs += 1;
                                st.min_oo = st.min_oo.min(dot(oo, oo).sqrt());
                                st.min_site = st.min_site.min(near2.sqrt());
                                st.max_u = st.max_u.max(u);
                                if track {
                                    let p47 = (2.0f64).powi(-47);
                                    let rr = &mut self.rr;
                                    rr.n_in += 1;
                                    row_a = row_a + a_pair;
                                    match rr.rec.remove(&(i * N_CAP + j)) {
                                        Some(rec) => {
                                            let t = self.steps5 - rec.t;
                                            let delta = (((t + 3) as f64) * (2.0f64).powi(-52)) * rr.x;
                                            let near = near2.sqrt();
                                            let rho = near - (2.0f64).powi(-30);
                                            let s6 = (law.sigma / rho).powi(6);
                                            let h = (((3.0 * q_max) / (rho * rho * rho))
                                                + (((24.0 * law.eps) * ((28.0 * (s6 * s6)) + (8.0 * s6))) / (rho * rho)))
                                                + (flj_c.abs() / rho);
                                            let lead = ((2.0 * delta) * g_pair) + ((14.0 * h) * (delta * delta));
                                            let bar = lead + (p47 * (a_pair + rec.a));
                                            let defect = (u - rec.u).abs();
                                            if self.rule5 == 3 && u.to_bits() != rec.u.to_bits() {
                                                self.mesh.ret_neq += 1;
                                            }
                                            rr.ret_n += 1;
                                            rr.ret_sum = rr.ret_sum + defect;
                                            rr.ret_max = rr.ret_max.max(defect);
                                            rr.u_in_max = rr.u_in_max.max(u);
                                            rr.near_min = rr.near_min.min(near);
                                            rr.t_max = rr.t_max.max(t);
                                            rr.delta_max = rr.delta_max.max(delta);
                                            rr.b_ret = rr.b_ret + lead;
                                            if defect > bar {
                                                rr.over_bar += 1;
                                            }
                                            if (0..3).any(|c| shift[c].to_bits() != rec.shift[c].to_bits()) {
                                                rr.shift_moved += 1;
                                            }
                                            if delta > (2.0f64).powi(-31) {
                                                rr.delta_over += 1;
                                            }
                                        }
                                        None => {
                                            rr.unmatched += 1;
                                            if u.abs() > (2.0f64).powi(-50) + (p47 * a_pair) {
                                                rr.unmatched_over += 1;
                                            }
                                        }
                                    }
                                }
                            }
                            PairKind::Live => {
                                self.fine5 += 1;
                            }
                            _ => {}
                        }
                    }
                }
            }
        }
        let top = self.deg5[..n].iter().copied().max().unwrap_or(0);
        self.maxdeg5 = self.maxdeg5.max(top);
        // the walls: a spring on each molecule's centre of mass (its type's masses, the first product then the
        // rest in site order, over the row's mass_total)
        let kw = law.k_wall;
        let mut pushed = false;
        for m in 0..n {
            let ns = self.nsites(m);
            let mt = self.mtot(m);
            let mut zs = self.mass(m, 0) * self.r5[3 * m][2];
            for k in 1..ns {
                zs = zs + (self.mass(m, k) * self.r5[3 * m + k][2]);
            }
            let z = zs / mt;
            let push = if z < self.floor5 {
                self.epot5 = self.epot5 + ((0.5 * kw) * ((self.floor5 - z) * (self.floor5 - z)));
                kw * (self.floor5 - z)
            } else if z > self.ceil5 {
                self.epot5 = self.epot5 + ((0.5 * kw) * ((z - self.ceil5) * (z - self.ceil5)));
                -(kw * (z - self.ceil5))
            } else {
                0.0
            };
            let push = weights.map_or(push, |w| push * w.wn);
            if push != 0.0 {
                pushed = true;
                for k in 0..ns {
                    self.f5[3 * m + k][2] = self.f5[3 * m + k][2] + ((push * self.mass(m, k)) / mt);
                }
            }
        }
        if pushed {
            self.report.wall_passes += 1;
        }
        // law 5's sheets (`seat5.rs`, 9), a part of the far pairs' force
        let wf = weights.map(|w| w.wf);
        if law.joined.pull.is_some() && self.scene5 == bench::SCENE_COLUMN && wf != Some(0.0) {
            let (e, size) = self.sheets(wf);
            self.epot5 = self.epot5 + e;
            asum_step = asum_step + size;
        }
        // law 6 (`whole5.rs`, 11) and law 7 (`fine5.rs`, 7): the rest of the force
        if self.whole.form.is_some() {
            let (wn, wf) = (weights.map_or(1.0, |w| w.wn), weights.map_or(1.0, |w| w.wf));
            let (e, size) = if self.fine.law.is_some() { self.fine_pass(wn, wf) } else { self.whole_pass(wn, wf) };
            self.epot5 = self.epot5 + e;
            asum_step = asum_step + size;
        }
        // kind 8: the term over the pairs kept; what the In and the Out pairs change of it is the ledger's
        let mut third_moved = None;
        if let Some(t) = law.third.as_deref().filter(|_| has_third) {
            // S5o: the term's own forces on cleared sites, `0 - (g unit)`, so that a weight takes them alone. The
            // bits are those of `F5 - ((g unit) w3)`, for no word of F5 is -0
            let before = weights.map(|w| (w.w3, std::mem::replace(&mut self.f5, vec![[0.0; 3]; 3 * N_CAP])));
            let r = self.third_run(t, &mut kept);
            self.epot5 = self.epot5 + r.e;
            let mut size = r.size;
            if let Some((w3, f)) = before {
                let own = std::mem::replace(&mut self.f5, f);
                for s in 0..3 * n {
                    for c in 0..3 {
                        self.f5[s][c] = self.f5[s][c] + (own[s][c] * w3);
                    }
                }
                size = r.size * w3;
            }
            asum_step = asum_step + size;
            third_moved = Some(r.moved);
        }
        self.sum.work = kept;
        // S5o: a pass that leaves a part out leaves the potential as it stood
        // (law 6 has no third part: its near and its far one are the whole)
        let six = self.whole.form.is_some();
        if weights.is_some_and(|w| !(w.whole() || (six && w.wn != 0.0 && w.wf != 0.0))) {
            self.epot5 = stands;
        }
        if track && self.rule5 >= 2 {
            for m in 0..n {
                if self.mol[m].coarse == 0 {
                    let d = self.centre_reach(m);
                    self.mesh.reach_fine = self.mesh.reach_fine.max(d);
                }
            }
            self.mesh.reach_passes += 1;
        }
        if framed {
            let moved = match third_moved {
                Some(x) => (pe_in - pe_out) + x,
                None => pe_in - pe_out,
            };
            self.work5 = self.work5 + moved;
            if nio > 0 {
                self.post(3, moved, nio as f64);
                if track {
                    self.rr.b_3 = self.rr.b_3 + (((64 + nio) as f64) * row_a);
                }
            }
            for m in 0..n {
                self.mol[m].cprev = self.mol[m].coarse;
            }
        }
        asum_step
    }

    /// The larger of `|dx|` and `|dy|` of molecule `m`'s oxygen from the frame's centre, by the minimum image
    /// (the referee's reach, Amendment 21 item 8).
    fn centre_reach(&self, m: usize) -> f64 {
        let l = self.side5;
        let o = self.r5[3 * m];
        let mut dx = o[0] - self.fc[0];
        dx = dx - (l * (dx / l).round());
        let mut dy = o[1] - self.fc[1];
        dy = dy - (l * (dy / l).round());
        dx.abs().max(dy.abs())
    }

    /// `$m_ekin = Σ_s ((0.5·mass[k])·dot(v_s, v_s))/ACCEL` from 0.0, molecule then site ascending, a molecule's
    /// sites those below its `nsites`.
    fn ekin(&self) -> f64 {
        let mut e = 0.0f64;
        for m in 0..self.n5 {
            for k in 0..self.nsites(m) {
                let v = self.v5[3 * m + k];
                e = e + (((0.5 * self.mass(m, k)) * dot(v, v)) / ACCEL);
            }
        }
        e
    }

    /// `$m_ekmean` (Amendment 1 item 3): the record's kinetic closure (`tests/tip3p.rs:15`) on VB5 and V5.
    fn ekmean(&mut self) -> f64 {
        let mut e = 0.0f64;
        let mut nonzero = false;
        for m in 0..self.n5 {
            for k in 0..self.nsites(m) {
                let s = 3 * m + k;
                let (vb, v) = (self.vb5[s], self.v5[s]);
                let hx = (vb[0] + v[0]) / 2.0;
                let hy = (vb[1] + v[1]) / 2.0;
                let hz = (vb[2] + v[2]) / 2.0;
                let sx = hx * hx;
                let sy = hy * hy;
                let sz = hz * hz;
                let term = ((0.5 * self.mass(m, k)) * ((sx + sy) + sz)) / ACCEL;
                nonzero |= term != 0.0;
                e = e + term;
            }
        }
        // the record's closure sums from -0.0 (Iterator::sum), this one from 0.0: they differ only if every term
        // is zero (SPEC line 10)
        assert!(nonzero || self.n5 == 0, "ekmean5: every term zero at step {}", self.steps5);
        self.report.ekmean_sums += 1;
        e
    }

    /// The degrees of freedom: the i32 sum over the molecules of `3·nsites - ncons` (Amendment 13 item 3).
    fn dof(&self) -> i32 {
        let mut d = 0i32;
        for m in 0..self.n5 {
            d += 3 * (self.nsites(m) as i32) - (self.ncons(m) as i32);
        }
        d
    }

    /// `$m_temp = (2.0·ekin) / ((K_B·6.0)·(f64(dof)/6.0))`; with six a molecule `f64(dof)/6.0` is `f64(n)`.
    fn temp(&self) -> f64 {
        (2.0 * self.ekin()) / ((K_B * 6.0) * ((self.dof() as f64) / 6.0))
    }

    /// `P = Σ_s (mass[k]·v_s)` from 0.0, molecule then site ascending, per axis.
    fn momentum(&self) -> [f64; 3] {
        let mut p = [0.0f64; 3];
        for m in 0..self.n5 {
            for k in 0..self.nsites(m) {
                let mk = self.mass(m, k);
                for c in 0..3 {
                    p[c] = p[c] + (mk * self.v5[3 * m + k][c]);
                }
            }
        }
        p
    }

    /// The drift and SHAKE of a step (SPEC section 3, step 3) over `dt` ps: `p = old + v dt`, SHAKE,
    /// `v = (p - old) / dt`. Returns `bsum` with this drift's terms added.
    fn drift(&mut self, dt: f64, ruled: bool, bsum: f64) -> f64 {
        let n = self.n5;
        let mut bsum_step = bsum;
        // a molecule's sites are those below its nsites; under rules 1 and 2 a coarse molecule has no SHAKE and no
        // velocity rewrite
        for m in 0..n {
            let ns = self.nsites(m);
            if ruled && self.mol[m].coarse != 0 {
                if self.rule5 == 1 {
                    for k in 0..ns {
                        for c in 0..3 {
                            self.r5[3 * m + k][c] = self.r5[3 * m + k][c] + (self.v5[3 * m + k][c] * dt);
                        }
                    }
                }
                continue;
            }
            let old = [self.r5[3 * m], self.r5[3 * m + 1], self.r5[3 * m + 2]];
            let mut p = old;
            for k in 0..ns {
                for c in 0..3 {
                    p[k][c] = p[k][c] + (self.v5[3 * m + k][c] * dt);
                }
            }
            let (cons, mass) = self.shake_row(m);
            shake(&mut p, &old, &cons, &mass, &mut self.report);
            for k in 0..ns {
                for c in 0..3 {
                    self.v5[3 * m + k][c] = (p[k][c] - old[k][c]) / dt;
                }
                self.r5[3 * m + k] = p[k];
                bsum_step = bsum_step + (mass[k] * ((p[k][0].abs() + p[k][1].abs()) + p[k][2].abs()));
            }
        }
        bsum_step
    }

    /// `$m_step(dt)` (`tip3p.rs:397`, SPEC section 3, with the frame).
    fn step(&mut self, dt: f64) {
        let n = self.n5;
        // rules 1 and 2 under a frame (Amendment 18 item 2): the hand-over is in step 4
        let ruled = self.framed5 != 0 && self.rule5 != 0;
        // S5o: whether this step leaves a common look
        let common = self.leaves_look();
        // 1.
        if self.framed5 != 0 && !ruled {
            self.refresh();
        }
        for s in 0..3 * n {
            self.vb5[s] = self.v5[s];
        }
        self.kb5 = self.ekin();
        // rule 3's rest (Amendment 21 item 8): the sites coarse before the step, by bits
        let rest: Vec<(usize, [f64; 3], [f64; 3])> = if ruled && self.rule5 == 3 {
            (0..n)
                .filter(|&m| self.mol[m].coarse != 0)
                .flat_map(|m| (0..self.nsites(m)).map(move |k| 3 * m + k))
                .map(|s| (s, self.r5[s], self.v5[s]))
                .collect()
        } else {
            Vec::new()
        };
        // 2. the kick: fine molecules site by site; a coarse element as one object; under rule 2 the coarse set
        // as one object, kicked and moved before the pass; under rule 3 the coarse set is the ground, which takes
        // the impulse and does not move (Amendment 21 item 4)
        if ruled && self.rule5 >= 2 {
            self.object(dt);
        }
        for m in 0..n {
            if self.mol[m].coarse != 0 && ruled && self.rule5 >= 2 {
                continue;
            }
            if self.mol[m].coarse == 0 {
                for k in 0..self.nsites(m) {
                    let s = 3 * m + k;
                    let a = ACCEL / self.mass(m, k);
                    for c in 0..3 {
                        self.v5[s][c] = self.v5[s][c] + ((self.f5[s][c] * a) * dt);
                    }
                }
            } else {
                let g = self.mol[m].grp;
                assert!(g >= 0, "a coarse molecule outside an element");
                let members: Vec<usize> = (0..n).filter(|&q| self.mol[q].grp == g).collect();
                if members[0] != m {
                    continue;
                }
                let mut f = [0.0f64; 3];
                let mut mt_c = 0.0f64;
                for &q in &members {
                    for k in 0..self.nsites(q) {
                        let s = 3 * q + k;
                        for c in 0..3 {
                            f[c] = f[c] + (self.f5[s][c] + 0.0);
                        }
                        mt_c = mt_c + self.mass(q, k);
                    }
                }
                let a = ACCEL / mt_c;
                let dv = [(f[0] * a) * dt, (f[1] * a) * dt, (f[2] * a) * dt];
                for &q in &members {
                    for k in 0..self.nsites(q) {
                        let s = 3 * q + k;
                        for c in 0..3 {
                            self.v5[s][c] = self.v5[s][c] + dv[c];
                        }
                    }
                }
            }
        }
        // 3. the drift and SHAKE; where the spread's baths draw noise (S5g's fourth edition) the move goes in two
        // halves, and the baths stand between them
        let mid = self.g_mid();
        let h = if mid { 0.5 * dt } else { dt };
        let mut bsum_step = self.drift(h, ruled, 0.0);
        if mid {
            self.g_bath(dt);
            bsum_step = self.drift(h, ruled, bsum_step);
        }
        // 4.
        self.steps5 += 1;
        if ruled {
            // the hand-over, between the drift and the force pass
            self.ekin5 = self.ekin();
            let kpre = self.ekin5;
            let before = self.trans5;
            self.refresh();
            self.kb5 = self.kb5 + (self.ekin5 - kpre);
            if self.trans5 != before {
                self.rr.b_k = self.rr.b_k + ((4096.0 * (kpre + self.ekin5)) + (2.0 * self.epot5.abs()));
            }
        }
        let asum_step = self.beat_pass();
        self.asum5 = self.asum5 + (dt * asum_step);
        self.ekin5 = self.ekin();
        self.ekmean5 = self.ekmean();
        self.reads_level(common);
        self.etest5 = self.epot5 + self.ekmean5;
        self.elf5 = self.epot5 + (0.5 * (self.kb5 + self.ekin5));
        self.bsum5 = self.bsum5 + (bsum_step / h);
        let w = ((self.elf5 - self.work5) - self.l0_5).abs();
        self.wander5 = fmax(self.wander5, w, &mut self.report);
        // 5. the bath, where the four with noise have not run in the middle of the move
        if self.bath_on5 != 0 && !mid && !self.g_bath(dt) {
            let t = fmax(self.temp(), 1.0, &mut self.report);
            let arg = 1.0 + ((dt / self.bath_tau) * ((self.bath_t0 / t) - 1.0));
            let lambda = fmax(arg, 0.0, &mut self.report).sqrt();
            for m in 0..n {
                for k in 0..self.nsites(m) {
                    for c in 0..3 {
                        self.v5[3 * m + k][c] = self.v5[3 * m + k][c] * lambda;
                    }
                }
            }
            self.ekin5 = self.ekin();
        }
        // 6. momentum
        let p = self.momentum();
        let q = [p[0] - self.p0[0], p[1] - self.p0[1], p[2] - self.p0[2]];
        let qn = (((q[0] * q[0]) + (q[1] * q[1])) + (q[2] * q[2])).sqrt();
        self.mom_peak5 = fmax(self.mom_peak5, qn, &mut self.report);
        for &(s, r, v) in &rest {
            if self.mol[s / 3].coarse != 0 && (0..3).any(|c| self.r5[s][c].to_bits() != r[c].to_bits() || self.v5[s][c].to_bits() != v[c].to_bits()) {
                self.mesh.rest_moved += 1;
            }
        }
    }

    /// Rule 2's object (Amendment 18 item 2): the coarse set kicked by its summed force over its summed mass, then
    /// every coarse site moved by one `Vo·dt`. Rule 3's ground (Amendment 21 item 4): the same sum of forces,
    /// its impulse `F·dt` added to `jg5`, and no coarse site written. Nothing when no molecule is coarse.
    fn object(&mut self, dt: f64) {
        let n = self.n5;
        if (0..n).all(|m| self.mol[m].coarse == 0) {
            return;
        }
        let mut f = [0.0f64; 3];
        let mut mt = 0.0f64;
        for m in 0..n {
            if self.mol[m].coarse == 0 {
                continue;
            }
            for k in 0..self.nsites(m) {
                let s = 3 * m + k;
                for c in 0..3 {
                    f[c] = f[c] + (self.f5[s][c] + 0.0);
                }
                mt = mt + self.mass(m, k);
            }
        }
        if self.rule5 == 3 {
            for c in 0..3 {
                self.jg5[c] = self.jg5[c] + (f[c] * dt);
            }
            return;
        }
        // the referee's far mass (Amendment 21 item 8): 0.0 but in L0's read
        let mt = mt + self.mfar;
        let a = ACCEL / mt;
        let dv = [(f[0] * a) * dt, (f[1] * a) * dt, (f[2] * a) * dt];
        let mut p = [0.0f64; 3];
        for m in 0..n {
            if self.mol[m].coarse == 0 {
                continue;
            }
            for k in 0..self.nsites(m) {
                let s = 3 * m + k;
                let mk = self.mass(m, k);
                for c in 0..3 {
                    self.v5[s][c] = self.v5[s][c] + dv[c];
                    p[c] = p[c] + (mk * self.v5[s][c]);
                }
            }
        }
        for c in 0..3 {
            self.vfar[c] = self.vfar[c] + dv[c];
            p[c] = p[c] + (self.mfar * self.vfar[c]);
        }
        let d = [(p[0] / mt) * dt, (p[1] / mt) * dt, (p[2] / mt) * dt];
        for m in 0..n {
            if self.mol[m].coarse == 0 {
                continue;
            }
            for k in 0..self.nsites(m) {
                for c in 0..3 {
                    self.r5[3 * m + k][c] = self.r5[3 * m + k][c] + d[c];
                }
            }
        }
    }

    /// `m_run(dt, tau, n)`: `bath_on5 <- 1`, `bath_t0 <- 300.0`, `bath_tau <- tau`; `n` steps; no close, no marks.
    pub fn m_run(&mut self, dt: f64, tau: f64, n: i32) {
        self.bath_on5 = 1;
        self.bath_t0 = 300.0;
        self.bath_tau = tau;
        if self.n5 == 0 {
            return;
        }
        for _ in 0..n {
            self.step(dt);
        }
    }

    /// `m_advance(n)`: `n` steps of `$m_DT` with the current bath setting; no close, no marks.
    pub fn m_advance(&mut self, n: i32) {
        if self.n5 == 0 {
            return;
        }
        for _ in 0..n {
            self.step(self.dt5);
        }
    }

    /// `m_frame(nf)`: `nf` times `FSUB5` steps and a close, then the marks; returns `mark_count5`.
    pub fn m_frame(&mut self, nf: i32) -> i32 {
        if self.n5 == 0 {
            return 0;
        }
        for _ in 0..nf {
            for _ in 0..self.frame_steps() {
                self.step(self.dt5);
            }
            self.close();
        }
        self.marks();
        self.mark_count5
    }

    /// `m_swap_top` (`export_water_slab.rs:22-30`): the molecule whose hydrogen stands highest put first, that
    /// hydrogen first in it; R5 and V5 swapped, F5 not.
    pub fn m_swap_top(&mut self) {
        let n = self.n5;
        if n == 0 {
            return;
        }
        let mut top = (0usize, 1usize);
        for m in 0..n {
            for h in [1usize, 2] {
                // max_by with total_cmp keeps the later of equals (Amendment 1 item 8: >=)
                if self.r5[3 * m + h][2].total_cmp(&self.r5[3 * top.0 + top.1][2]) != std::cmp::Ordering::Less {
                    top = (m, h);
                }
            }
        }
        let zt = self.r5[3 * top.0 + top.1][2];
        let ties = (0..n).flat_map(|m| [3 * m + 1, 3 * m + 2]).filter(|&s| self.r5[s][2].total_cmp(&zt) == std::cmp::Ordering::Equal).count();
        assert_eq!(ties, 1, "a tie at the highest hydrogen in m_swap_top (SPEC line 147)");
        if top.1 == 2 {
            self.r5.swap(3 * top.0 + 1, 3 * top.0 + 2);
            self.v5.swap(3 * top.0 + 1, 3 * top.0 + 2);
        }
        for k in 0..3 {
            self.r5.swap(k, 3 * top.0 + k);
            self.v5.swap(k, 3 * top.0 + k);
        }
    }

    /// `m_rigid(m)` (`tip3p.rs:198`): writes ROW5 (the nine site coordinates, `cv`, `omega`) and returns it.
    pub fn m_rigid(&mut self, m: usize) -> [f64; 15] {
        assert!(m < self.n5);
        let ns = self.nsites(m);
        let mt = self.mtot(m);
        let s = [self.r5[3 * m], self.r5[3 * m + 1], self.r5[3 * m + 2]];
        let v = [self.v5[3 * m], self.v5[3 * m + 1], self.v5[3 * m + 2]];
        let (mut c, mut cv) = ([0.0f64; 3], [0.0f64; 3]);
        for k in 0..ns {
            for d in 0..3 {
                c[d] = c[d] + ((self.mass(m, k) * s[k][d]) / mt);
                cv[d] = cv[d] + ((self.mass(m, k) * v[k][d]) / mt);
            }
        }
        // a type of fewer than three sites has a singular inertia tensor: om = +0.0, nothing solved (Amendment 13
        // item 3)
        let mut om = [0.0f64; 3];
        if ns == 3 {
            let mut l = [0.0f64; 3];
            let mut ii = [[0.0f64; 3]; 3];
            for k in 0..3 {
                let (dd, u) = (sub(s[k], c), sub(v[k], cv));
                let x = [(dd[1] * u[2]) - (dd[2] * u[1]), (dd[2] * u[0]) - (dd[0] * u[2]), (dd[0] * u[1]) - (dd[1] * u[0])];
                let mk = self.mass(m, k);
                for a in 0..3 {
                    l[a] = l[a] + (mk * x[a]);
                    for b in 0..3 {
                        ii[a][b] = ii[a][b] + (mk * ((if a == b { dot(dd, dd) } else { 0.0 }) - (dd[a] * dd[b])));
                    }
                }
            }
            om = solve3(ii, l);
        }
        let mut row = [0.0f64; 15];
        for k in 0..3 {
            row[3 * k..3 * k + 3].copy_from_slice(&s[k]);
        }
        row[9..12].copy_from_slice(&cv);
        row[12..15].copy_from_slice(&om);
        self.row5 = row;
        row
    }

    // ---------------------------------------------------------- the allocator (SPEC section 10 item 4)

    fn cand_dist(&self, i: usize) -> f64 {
        get_f64(&self.cand, CAND_ROW * i + 8)
    }

    fn cand_work(&self, i: usize) -> i64 {
        get_u64(&self.cand, CAND_ROW * i + 16) as i64
    }

    fn cand_read(&self, i: usize) -> i64 {
        get_u64(&self.cand, CAND_ROW * i + 24) as i64
    }

    /// The total order of `m_alloc`: candidate `a` before candidate `b` (`a != b`). Kind 0 (Ring): `dist`
    /// ascending, then index. Kind 1 (Bits): `read_a·work_b > read_b·work_a`, else `dist`, else index.
    fn cand_before(&self, kind: i32, a: usize, b: usize) -> bool {
        if kind != 0 {
            let (l, r) = (self.cand_read(a) * self.cand_work(b), self.cand_read(b) * self.cand_work(a));
            if l != r {
                return l > r;
            }
        }
        let (da, db) = (self.cand_dist(a), self.cand_dist(b));
        if da != db {
            return da < db;
        }
        a < b
    }

    /// `m_alloc(kind, budget) -> i32`: the candidates into CAND5, their order into ORDER5, the selection into
    /// `take` and every member's `afine`; returns the composites taken.
    pub fn m_alloc(&mut self, kind: i32, budget: i64) -> i32 {
        let n = self.n5;
        let l = self.side5;
        // candidates: every composite by its lowest member, ascending
        let mut nc = 0usize;
        for m in 0..n {
            let members = self.composite(m);
            if members[0] != m {
                continue;
            }
            // the centre of mass as the marks form it (SPEC section 7): about the first member's site 0
            let rf = self.r5[3 * m];
            let mut sx = [0.0f64; 3];
            let mut mt_c = 0.0f64;
            let mut work = 0i64;
            for &q in &members {
                let ns = self.nsites(q);
                for k in 0..ns {
                    let rs = self.r5[3 * q + k];
                    let mk = self.mass(q, k);
                    let mut d = sub(rs, rf);
                    d[0] = d[0] - (l * mround(d[0] / l, &mut self.report));
                    d[1] = d[1] - (l * mround(d[1] / l, &mut self.report));
                    for c in 0..3 {
                        sx[c] = sx[c] + (mk * d[c]);
                    }
                    mt_c = mt_c + mk;
                }
                work += ns as i64;
            }
            let cm = [sx[0] / mt_c, sx[1] / mt_c, sx[2] / mt_c];
            let com = [rf[0] + cm[0], rf[1] + cm[1], rf[2] + cm[2]];
            let mut dd = sub(com, self.fc);
            dd[0] = dd[0] - (l * mround(dd[0] / l, &mut self.report));
            dd[1] = dd[1] - (l * mround(dd[1] / l, &mut self.report));
            let dist = (((dd[0] * dd[0]) + (dd[1] * dd[1])) + (dd[2] * dd[2])).sqrt();
            let o = CAND_ROW * nc;
            put_i32(&mut self.cand, o, m as i32);
            put_i32(&mut self.cand, o + 4, members.len() as i32);
            put_f64(&mut self.cand, o + 8, dist);
            put_u64(&mut self.cand, o + 16, work as u64);
            put_u64(&mut self.cand, o + 24, 1);
            put_i32(&mut self.cand, o + 32, 0);
            nc += 1;
        }
        // the order: selection sort over the total order
        let mut order: Vec<usize> = (0..nc).collect();
        for i in 0..nc {
            let mut best = i;
            for j in i + 1..nc {
                if self.cand_before(kind, order[j], order[best]) {
                    best = j;
                }
            }
            order.swap(i, best);
        }
        for (i, &ci) in order.iter().enumerate() {
            put_i32(&mut self.order, 4 * i, ci as i32);
        }
        // the spend: Ring stops at the first composite that does not fit, Bits passes over it
        let mut left = budget;
        let mut taken = 0i32;
        for &ci in &order {
            let work = self.cand_work(ci);
            if work <= left {
                left -= work;
                put_i32(&mut self.cand, CAND_ROW * ci + 32, 1);
                taken += 1;
            } else if kind == 0 {
                break;
            }
        }
        // every member's afine <- its composite's take
        for ci in 0..nc {
            let first = get_i32(&self.cand, CAND_ROW * ci) as usize;
            let take = get_i32(&self.cand, CAND_ROW * ci + 32);
            for q in self.composite(first) {
                self.mol[q].afine = take;
            }
        }
        taken
    }

    // ---------------------------------------------------------- marks (SPEC section 7)

    fn or_declared(buf: &mut [u8]) {
        let n = buf.len();
        buf[n - 2] |= 4;
    }

    fn marks(&mut self) {
        self.mark_count5 = 0;
        let n = self.n5;
        let l = self.side5;
        let mut buf: Vec<u8> = Vec::with_capacity(4 * n * MARK_BYTES);
        let mut count = 0usize;
        // every fine molecule's sites (those below its nsites), untagged
        for m in 0..n {
            if self.mol[m].coarse != 0 {
                continue;
            }
            for k in 0..self.nsites(m) {
                let p = self.r5[3 * m + k];
                let v = self.v5[3 * m + k];
                let px = p[0] - (l * mround(p[0] / l, &mut self.report));
                let py = p[1] - (l * mround(p[1] / l, &mut self.report));
                let rr = if k == 0 { 0.5f32 } else { 0.3f32 };
                let mut inst = Instance::new(Kind::Sphere, [px as f32, py as f32, p[2] as f32], [rr, rr, rr]);
                inst.aux = [v[0] as f32, v[1] as f32, v[2] as f32];
                inst.rgba = if k == 0 { [204, 58, 50, 255] } else { [236, 236, 232, 255] };
                inst.tag = 0;
                inst.pack_as(&mut buf, false);
                Self::or_declared(&mut buf);
                count += 1;
            }
        }
        // one tagged mark per composite, by its lowest member
        for m in 0..n {
            let members = self.composite(m);
            if members[0] != m {
                continue;
            }
            let rf = self.r5[3 * m];
            let mut sx = [0.0f64; 3];
            let mut mt_c = 0.0f64;
            let mut ds: Vec<(f64, [f64; 3])> = Vec::with_capacity(3 * members.len());
            for &q in &members {
                for k in 0..self.nsites(q) {
                    let rs = self.r5[3 * q + k];
                    let mk = self.mass(q, k);
                    let mut d = sub(rs, rf);
                    d[0] = d[0] - (l * mround(d[0] / l, &mut self.report));
                    d[1] = d[1] - (l * mround(d[1] / l, &mut self.report));
                    for c in 0..3 {
                        sx[c] = sx[c] + (mk * d[c]);
                    }
                    mt_c = mt_c + mk;
                    ds.push((mk, d));
                }
            }
            let cm = [sx[0] / mt_c, sx[1] / mt_c, sx[2] / mt_c];
            let com = [rf[0] + cm[0], rf[1] + cm[1], rf[2] + cm[2]];
            let mut rg2 = 0.0f64;
            for &(mk, d) in &ds {
                let dd = sub(d, cm);
                rg2 = rg2 + (mk * (((dd[0] * dd[0]) + (dd[1] * dd[1])) + (dd[2] * dd[2])));
            }
            let rg = (rg2 / mt_c).sqrt();
            let px = com[0] - (l * mround(com[0] / l, &mut self.report));
            let py = com[1] - (l * mround(com[1] / l, &mut self.report));
            let coarse = self.mol[m].coarse != 0;
            let mut inst = Instance::new(Kind::Sphere, [px as f32, py as f32, com[2] as f32], [rg as f32, rg as f32, rg as f32]);
            inst.aux = [members.len() as f32, 0.0, 0.0];
            inst.rgba = [255, 255, 255, 255];
            inst.tag = 1 + m as u32;
            inst.pin = true;
            inst.pack_as(&mut buf, coarse);
            Self::or_declared(&mut buf);
            count += 1;
        }
        assert!(count <= 4 * self.n_max, "{count} marks");
        self.marks = buf;
        self.mark_count5 = count as i32;
    }

    // ---------------------------------------------------------- exports (SPEC section 6)

    /// `m_temp`: 0.0 before a scene (Amendment 1 item 7).
    pub fn m_temp(&self) -> f64 {
        if self.n5 == 0 {
            0.0
        } else {
            self.temp()
        }
    }
    /// `m_e_kin`: the live `$m_ekin` (Amendment 1 item 7).
    pub fn m_e_kin(&self) -> f64 {
        self.ekin()
    }
    pub fn m_e_pot(&self) -> f64 {
        self.epot5
    }
    /// `m_energy = elf5`.
    pub fn m_energy(&self) -> f64 {
        self.elf5
    }
    /// `m_e_test = etest5`.
    pub fn m_e_test(&self) -> f64 {
        self.etest5
    }
    pub fn m_work(&self) -> f64 {
        self.work5
    }
    pub fn m_wander(&self) -> f64 {
        self.wander5
    }
    pub fn m_mom_peak(&self) -> f64 {
        self.mom_peak5
    }
    /// `(((6.0 + f64(maxdeg5))·2^-52)·ACCEL)·asum5 + ((2.0·2^-52)·bsum5)`.
    pub fn m_mom_bound(&self) -> f64 {
        let eps = f64::EPSILON;
        ((((6.0 + (self.maxdeg5 as f64)) * eps) * ACCEL) * self.asum5) + ((2.0 * eps) * self.bsum5)
    }
    pub fn m_side(&self) -> f64 {
        self.side5
    }
    pub fn m_fhalf(&self) -> f64 {
        self.fhalf
    }
    pub fn m_n(&self) -> i32 {
        self.n5 as i32
    }
    pub fn m_live(&self) -> i32 {
        self.live5
    }
    pub fn m_refusals(&self) -> i32 {
        self.refusals5
    }
    pub fn m_init_refusals(&self) -> i32 {
        self.init_refusals5
    }
    pub fn m_across(&self) -> i32 {
        self.across5
    }
    pub fn m_maxdeg(&self) -> i32 {
        self.maxdeg5
    }
    pub fn m_steps(&self) -> i64 {
        self.steps5
    }
    pub fn m_fine(&self) -> i64 {
        self.fine5
    }
    pub fn m_skip(&self) -> i64 {
        self.skip5
    }
    pub fn m_transitions(&self) -> i64 {
        self.trans5
    }
    pub fn m_closes(&self) -> i64 {
        self.closes5
    }
    pub fn m_cell(&self, m: usize) -> i32 {
        self.mol[m].cell
    }
    pub fn m_grp(&self, m: usize) -> i32 {
        self.mol[m].grp
    }
    pub fn m_coarse(&self, m: usize) -> i32 {
        self.mol[m].coarse
    }
    /// FNV-1a over R5 `[0, 72·n)` then V5 `[0, 72·n)`.
    pub fn m_state_digest(&self) -> u64 {
        let mut b = Vec::with_capacity(144 * self.n5);
        for s in 0..3 * self.n5 {
            for c in 0..3 {
                b.extend_from_slice(&self.r5[s][c].to_le_bytes());
            }
        }
        for s in 0..3 * self.n5 {
            for c in 0..3 {
                b.extend_from_slice(&self.v5[s][c].to_le_bytes());
            }
        }
        fnv_bytes(&b)
    }
    /// FNV-1a over MARKS5 `[0, mark_count5·52)`.
    pub fn m_marks_digest(&self) -> u64 {
        fnv_bytes(&self.marks)
    }

    // ---------------------------------------------------------- readers for the gates and the test

    /// Header 888, 688, 692 and 728 (`ext5`, `framed5`, `mode5`, `bath_on5`).
    pub fn ext5(&self) -> f64 {
        self.ext5
    }
    pub fn framed5(&self) -> i32 {
        self.framed5
    }
    pub fn mode5(&self) -> i32 {
        self.mode5
    }
    pub fn bath_on5(&self) -> i32 {
        self.bath_on5
    }
    /// The frame's centre (`fcx, fcy, fcz`), which `m_set_focus` also writes.
    pub fn fc(&self) -> [f64; 3] {
        self.fc
    }
    /// MTYPE5's entry for molecule `m`, and what its row holds.
    pub fn m_type(&self, m: usize) -> i32 {
        self.mtype[m]
    }
    pub fn nsites_of(&self, m: usize) -> usize {
        self.nsites(m)
    }
    pub fn ncons_of(&self, m: usize) -> usize {
        self.ncons(m)
    }
    pub fn mass_of(&self, m: usize, k: usize) -> f64 {
        self.mass(m, k)
    }
    pub fn mtot_of(&self, m: usize) -> f64 {
        self.mtot(m)
    }
    pub fn con_of(&self, m: usize, c: usize) -> (usize, usize, f64) {
        self.con(m, c)
    }
    /// MOLTYPE5's 672 bytes as they stand.
    pub fn moltype(&self) -> &[u8] {
        &self.moltype
    }
    /// The byte the gate reads at MOL5 `+ 32·m + 24` (`afine`) and at `+ 32·m` (`coarse`), `m = 0..144`.
    pub fn afine_bytes(&self) -> Vec<u8> {
        self.mol[..self.n_max].iter().map(|x| (x.afine & 0xff) as u8).collect()
    }
    pub fn coarse_bytes(&self) -> Vec<u8> {
        self.mol[..self.n_max].iter().map(|x| (x.coarse & 0xff) as u8).collect()
    }
    pub fn m_afine(&self, m: usize) -> i32 {
        self.mol[m].afine
    }
    /// The composites now: the candidates `m_alloc` would list.
    pub fn ncand(&self) -> usize {
        (0..self.n5).filter(|&m| self.composite(m)[0] == m).count()
    }
    /// CAND5 (`N_MAX` rows of 48 bytes) and ORDER5 (`N_MAX` i32) as they stand.
    pub fn cand_bytes(&self) -> &[u8] {
        &self.cand[..self.n_max * CAND_ROW]
    }
    pub fn order_bytes(&self) -> &[u8] {
        &self.order[..self.n_max * 4]
    }
    /// Candidate `i` of the last `m_alloc`: `(first, g, dist, work, read, take)`.
    pub fn cand(&self, i: usize) -> (i32, i32, f64, i64, i64, i32) {
        let o = CAND_ROW * i;
        (get_i32(&self.cand, o), get_i32(&self.cand, o + 4), self.cand_dist(i), self.cand_work(i), self.cand_read(i), get_i32(&self.cand, o + 32))
    }
    /// The members of molecule `m`'s composite, ascending.
    pub fn members_of(&self, m: usize) -> Vec<usize> {
        self.composite(m)
    }

    /// FNV-1a over F5 `[0, 72·n)` (Amendment 2 item 4).
    pub fn f5_digest(&self) -> u64 {
        let mut b = Vec::with_capacity(72 * self.n5);
        for s in 0..3 * self.n5 {
            for c in 0..3 {
                b.extend_from_slice(&self.f5[s][c].to_le_bytes());
            }
        }
        fnv_bytes(&b)
    }
    /// The sites' positions, velocities and forces `[0, 3n)`.
    pub fn r5(&self) -> &[[f64; 3]] {
        &self.r5[..3 * self.n5]
    }
    pub fn v5(&self) -> &[[f64; 3]] {
        &self.v5[..3 * self.n5]
    }
    pub fn f5(&self) -> &[[f64; 3]] {
        &self.f5[..3 * self.n5]
    }
    /// Header bytes 656 and 664 (`floor5`, `ceil5`), 896 and 904 (`asum5`, `bsum5`).
    pub fn floor5(&self) -> f64 {
        self.floor5
    }
    pub fn ceil5(&self) -> f64 {
        self.ceil5
    }
    pub fn asum5(&self) -> f64 {
        self.asum5
    }
    pub fn bsum5(&self) -> f64 {
        self.bsum5
    }
    /// Header byte 824.
    pub fn mark_count(&self) -> i32 {
        self.mark_count5
    }
    pub fn marks_bytes(&self) -> &[u8] {
        &self.marks
    }
    pub fn ledger_count(&self) -> i32 {
        self.ledger.len() as i32
    }
    /// 32 bytes a row: `t` i64, `tier` i32, `dir` i32, `quantity` f64, `price` f64 (`SPEC.md` section 3).
    pub fn ledger_bytes(&self) -> Vec<u8> {
        let mut out = Vec::with_capacity(self.ledger.len() * 32);
        for r in &self.ledger {
            out.extend_from_slice(&r.t.to_le_bytes());
            out.extend_from_slice(&r.tier.to_le_bytes());
            out.extend_from_slice(&r.dir.to_le_bytes());
            out.extend_from_slice(&r.quantity.to_le_bytes());
            out.extend_from_slice(&r.price.to_le_bytes());
        }
        out
    }
    /// `(t, tier, dir, quantity, price)` of ledger row `k`.
    pub fn ledger_row(&self, k: usize) -> (i64, i32, i32, f64, f64) {
        let r = self.ledger[k];
        (r.t, r.tier, r.dir, r.quantity, r.price)
    }
    pub fn report(&self) -> &Report {
        &self.report
    }
    /// The shadow neighbour list's pairs `(i, j)`, `i < j` ascending, as `WaterMd::pair_list()` orders its own.
    pub fn shadow_pairs(&self) -> Vec<(u32, u32)> {
        let n = self.n5;
        let mut out = Vec::new();
        for i in 0..n {
            for j in i + 1..n {
                if self.inlist[i * N_CAP + j] {
                    out.push((i as u32, j as u32));
                }
            }
        }
        out
    }
    /// `z` momentum: `Σ_s mass[k]·v_z` from 0.0, molecule then site ascending.
    pub fn pz(&self) -> f64 {
        self.momentum()[2]
    }
}

// ------------------------------------------------------------------ the scripts (SPEC section 9, Amendment 2 item 6)

/// After each `m_run(dt, tau, 1000)` of `quench5`.
#[derive(Clone, Debug)]
pub struct Chunk {
    pub steps: i64,
    pub state: u64,
    pub ekin: f64,
    pub epot: f64,
    pub temp: f64,
}

pub fn chunk(m: &Mirror) -> Chunk {
    Chunk { steps: m.m_steps(), state: m.m_state_digest(), ekin: m.m_e_kin(), epot: m.m_e_pot(), temp: m.m_temp() }
}

/// `quench5`.
#[derive(Clone, Debug)]
pub struct Quench5 {
    pub init_ret: i32,
    pub f5_init: u64,
    pub chunks: Vec<Chunk>,
    /// `m_rigid(m)`'s 15 f64 for `m = 0..144`, after `m_swap_top`.
    pub rigid: Vec<f64>,
    pub temp: f64,
    pub side: f64,
    pub floor: f64,
    pub ceil: f64,
    pub state: u64,
    pub f5: u64,
    pub report: Report,
}

/// `quench5`'s end, read after `m_swap_top`: the rigid rows, `m_temp`, `m_side`, floor and ceiling.
pub fn quench5_end(m: &mut Mirror, init_ret: i32, f5_init: u64, chunks: Vec<Chunk>) -> Quench5 {
    let mut rigid = Vec::with_capacity(15 * N_MAX);
    for i in 0..m.n5 {
        rigid.extend_from_slice(&m.m_rigid(i));
    }
    Quench5 {
        init_ret,
        f5_init,
        chunks,
        rigid,
        temp: m.m_temp(),
        side: m.m_side(),
        floor: m.floor5(),
        ceil: m.ceil5(),
        state: m.m_state_digest(),
        f5: m.f5_digest(),
        report: m.report().clone(),
    }
}

/// `quench5`: `m_boot`; `m_init(0, fnv0)`; `m_run(dt, tau, 1000)` 6, 5 and 8 times; `m_swap_top`; the end.
pub fn run_quench5(t: &Table5) -> Quench5 {
    let mut m = Mirror::new(t);
    m.m_boot();
    let init_ret = m.m_init(0, t.fnv0());
    let f5_init = m.f5_digest();
    let mut chunks = Vec::with_capacity(19);
    for &(dt, tau, count) in &QUENCH_STAGES {
        for _ in 0..count {
            m.m_run(dt, tau, 1000);
            chunks.push(chunk(&m));
        }
    }
    m.m_swap_top();
    quench5_end(&mut m, init_ret, f5_init, chunks)
}

/// After one step of `slab5` or `rows5`.
#[derive(Clone, Copy, Debug)]
pub struct StepRec {
    pub ekin: f64,
    pub epot: f64,
    pub etest: f64,
    pub elf: f64,
}

/// `slab5(0)`, `slab5(1)` or `rows5`.
#[derive(Clone, Debug)]
pub struct Slab5 {
    pub init_ret: i32,
    pub f5_init: u64,
    pub steps: Vec<StepRec>,
    pub states: Vec<u64>,
    pub wander: f64,
    pub mom_peak: f64,
    pub mom_bound: f64,
    pub f5: u64,
    pub ledger_count: i32,
    pub report: Report,
    /// The two O-H distances of every molecule at the end (the gate's, from R5; reported).
    pub oh_peak: f64,
}

fn slab_run(m: &mut Mirror, init_ret: i32, f5_init: u64, nsteps: usize, every: usize) -> Slab5 {
    let mut steps = Vec::with_capacity(nsteps);
    let mut states = Vec::new();
    for k in 1..=nsteps {
        m.m_advance(1);
        steps.push(StepRec { ekin: m.m_e_kin(), epot: m.m_e_pot(), etest: m.m_e_test(), elf: m.m_energy() });
        if k % every == 0 {
            states.push(m.m_state_digest());
        }
    }
    let mut oh_peak = 0.0f64;
    for i in 0..m.n5 {
        for h in 1..3 {
            let d = sub(m.r5[3 * i], m.r5[3 * i + h]);
            oh_peak = oh_peak.max((dot(d, d).sqrt() - OH).abs());
        }
    }
    Slab5 {
        init_ret,
        f5_init,
        steps,
        states,
        wander: m.m_wander(),
        mom_peak: m.m_mom_peak(),
        mom_bound: m.m_mom_bound(),
        f5: m.f5_digest(),
        ledger_count: m.ledger_count(),
        report: m.report().clone(),
        oh_peak,
    }
}

/// `slab5(0)` (the record's NVE test: `m_boot`; `m_init(1, fnv1)`; `m_set_bath(0, 300.0, 0.5)`; 2500 ×
/// `m_advance(1)`) and `slab5(1)` (the bath test: `m_init(1, fnv1)`; 2000 × `m_advance(1)`); the state digest
/// every 50 steps.
pub fn run_slab5(t: &Table5, which: u32) -> Slab5 {
    let mut m = Mirror::new(t);
    if which == 0 {
        m.m_boot();
        let r = m.m_init(1, t.fnv1());
        let f = m.f5_digest();
        m.m_set_bath(0, 300.0, 0.5);
        slab_run(&mut m, r, f, 2500, 50)
    } else {
        let r = m.m_init(1, t.fnv1());
        let f = m.f5_digest();
        slab_run(&mut m, r, f, 2000, 50)
    }
}

/// `rows5`: the rewritten rows written at CONST5 `+64`, `m_init(1, fnv1)`, 64 × `m_advance(1)` with the bath the
/// row gives; the state digest after every step.
pub fn run_rows5(t: &Table5, rows: &[u8]) -> Slab5 {
    assert_eq!(rows.len(), ROWS_BYTES);
    let mut m = Mirror::new(t);
    m.write_const5(SPECIES5_OFF, rows);
    let r = m.m_init(1, t.fnv1());
    let f = m.f5_digest();
    slab_run(&mut m, r, f, 64, 1)
}

/// After one `m_frame(1)` of `framed5`.
#[derive(Clone, Debug)]
pub struct FrameRec {
    pub ret: i32,
    pub state: u64,
    pub ekin: f64,
    pub epot: f64,
    pub work: f64,
    pub elf: f64,
    pub wander: f64,
    pub fine: i64,
    pub skip: i64,
    pub transitions: i64,
    pub refusals: i32,
    pub across: i32,
    pub live: i32,
    pub maxdeg: i32,
    pub marks: u64,
    pub count: i32,
}

pub fn frame_rec(m: &Mirror, ret: i32) -> FrameRec {
    FrameRec {
        ret,
        state: m.m_state_digest(),
        ekin: m.m_e_kin(),
        epot: m.m_e_pot(),
        work: m.m_work(),
        elf: m.m_energy(),
        wander: m.m_wander(),
        fine: m.m_fine(),
        skip: m.m_skip(),
        transitions: m.m_transitions(),
        refusals: m.m_refusals(),
        across: m.m_across(),
        live: m.m_live(),
        maxdeg: m.m_maxdeg(),
        marks: m.m_marks_digest(),
        count: m.mark_count(),
    }
}

/// `framed5`.
#[derive(Clone, Debug)]
pub struct Framed5 {
    pub init_ret: [i32; 2],
    pub f5_init: [u64; 2],
    pub cz: f64,
    /// `[0, 16)` the unframed run, `[16, 32)` the framed run.
    pub frames: Vec<FrameRec>,
    pub ledger_count: i32,
    pub ledger: Vec<u8>,
    pub asum: f64,
    pub bsum: f64,
    pub f5: u64,
    pub report: Report,
}

/// `framed5`: `m_init(1, fnv1)`; `m_set_bath(0, 300.0, 0.5)`; 16 × `m_frame(1)`; `m_init(1, fnv1)`;
/// `m_set_frame(0.5·side, 0.5·side, cz, 0.25·side)`, `cz` the 144 oxygen `z` summed from 0.0 ascending and divided
/// by 144.0; 16 × `m_frame(1)`.
pub fn run_framed5(t: &Table5) -> Framed5 {
    let mut m = Mirror::new(t);
    let i0 = m.m_init(1, t.fnv1());
    let f0 = m.f5_digest();
    m.m_set_bath(0, 300.0, 0.5);
    let mut frames = Vec::with_capacity(32);
    for _ in 0..16 {
        let r = m.m_frame(1);
        frames.push(frame_rec(&m, r));
    }
    let i1 = m.m_init(1, t.fnv1());
    let f1 = m.f5_digest();
    let side = m.m_side();
    let mut cz = 0.0f64;
    for i in 0..m.n5 {
        cz = cz + m.r5[3 * i][2];
    }
    cz = cz / 144.0;
    m.m_set_frame(0.5 * side, 0.5 * side, cz, 0.25 * side);
    for _ in 0..16 {
        let r = m.m_frame(1);
        frames.push(frame_rec(&m, r));
    }
    // the report is the Mirror's own and runs on across the second init
    let rep = m.report().clone();
    Framed5 {
        init_ret: [i0, i1],
        f5_init: [f0, f1],
        cz,
        frames,
        ledger_count: m.ledger_count(),
        ledger: m.ledger_bytes(),
        asum: m.asum5(),
        bsum: m.bsum5(),
        f5: m.f5_digest(),
        report: rep,
    }
}

/// After one step of `wall5`.
#[derive(Clone, Copy, Debug)]
pub struct WallStep {
    pub state: u64,
    pub epot: f64,
    pub ekin: f64,
    pub pz: f64,
    /// The two oxygens' `z` velocities (the gate's reading of M11; reported).
    pub vz: [f64; 2],
}

/// `wall5` or `wall5b`.
#[derive(Clone, Debug)]
pub struct Wall5 {
    pub init_ret: i32,
    pub f5_init: u64,
    pub epot0: f64,
    pub steps: Vec<WallStep>,
    pub f5: u64,
    /// The two molecules' centres of mass after `m_init` (SPEC section 3's wall expression on R5).
    pub zc: [f64; 2],
    pub floor: f64,
    pub ceil: f64,
    pub report: Report,
}

/// `wall5` (`rows = None`, the default table) and `wall5b` (`rows5`'s rewritten table written first):
/// `m_boot`; `m_init(3, 0)`; `m_set_bath(0, 300.0, 0.5)`; 8 × `m_advance(1)`.
pub fn run_wall5(t: &Table5, rows: Option<&[u8]>) -> Wall5 {
    let mut m = Mirror::new(t);
    if let Some(r) = rows {
        assert_eq!(r.len(), ROWS_BYTES);
        m.write_const5(SPECIES5_OFF, r);
    }
    m.m_boot();
    let init_ret = m.m_init(3, 0);
    let f5_init = m.f5_digest();
    let epot0 = m.m_e_pot();
    let mt = mass_total();
    let mut zc = [0.0f64; 2];
    for (i, z) in zc.iter_mut().enumerate().take(m.n5) {
        *z = (((MASS[0] * m.r5[3 * i][2]) + (MASS[1] * m.r5[3 * i + 1][2])) + (MASS[2] * m.r5[3 * i + 2][2])) / mt;
    }
    m.m_set_bath(0, 300.0, 0.5);
    let mut steps = Vec::with_capacity(8);
    for _ in 0..8 {
        m.m_advance(1);
        steps.push(WallStep {
            state: m.m_state_digest(),
            epot: m.m_e_pot(),
            ekin: m.m_e_kin(),
            pz: m.pz(),
            vz: [m.v5[0][2], m.v5[3][2]],
        });
    }
    Wall5 { init_ret, f5_init, epot0, steps, f5: m.f5_digest(), zc, floor: m.floor5(), ceil: m.ceil5(), report: m.report().clone() }
}

/// After each call of `fence5` that returns.
#[derive(Clone, Debug)]
pub struct FenceRec {
    pub ret: i32,
    pub n: i32,
    pub live: i32,
    pub init_refusals: i32,
    pub refusals: i32,
    pub across: i32,
    pub fine: i64,
    pub skip: i64,
    pub transitions: i64,
    pub ledger_count: i32,
    pub state: u64,
    pub marks: u64,
    pub count: i32,
    pub f5: u64,
}

pub fn fence_rec(m: &Mirror, ret: i32) -> FenceRec {
    FenceRec {
        ret,
        n: m.m_n(),
        live: m.m_live(),
        init_refusals: m.m_init_refusals(),
        refusals: m.m_refusals(),
        across: m.m_across(),
        fine: m.m_fine(),
        skip: m.m_skip(),
        transitions: m.m_transitions(),
        ledger_count: m.ledger_count(),
        state: m.m_state_digest(),
        marks: m.m_marks_digest(),
        count: m.mark_count(),
        f5: m.f5_digest(),
    }
}

/// `fence5`.
#[derive(Clone, Debug)]
pub struct Fence5 {
    pub recs: Vec<FenceRec>,
    pub ledger: Vec<u8>,
    pub f5: u64,
    pub report: Report,
}

/// `fence5`: `m_boot`; `m_init(4, 0)`; `m_init(1, fnv1 ^ 1)`; `m_init(2, 0)`; then six frames under four boxes.
pub fn run_fence5(t: &Table5) -> Fence5 {
    let mut m = Mirror::new(t);
    let mut recs = Vec::with_capacity(9);
    m.m_boot();
    for (scene, fnv) in [(4, 0u64), (1, t.fnv1() ^ 1), (2, 0)] {
        let r = m.m_init(scene, fnv);
        recs.push(fence_rec(&m, r));
    }
    m.m_set_frame(7.2, 9.0, 0.0, 0.2);
    let r = m.m_frame(1);
    recs.push(fence_rec(&m, r));
    m.m_set_frame(7.2, 9.0, 0.0, 1.9);
    let r = m.m_frame(2);
    recs.push(fence_rec(&m, r));
    let r = m.m_frame(1);
    recs.push(fence_rec(&m, r));
    m.m_set_frame(7.2, 18.3, 0.0, 1.0);
    let r = m.m_frame(1);
    recs.push(fence_rec(&m, r));
    m.m_set_frame(7.2, 9.0, 0.0, 1.9);
    let r = m.m_frame(1);
    recs.push(fence_rec(&m, r));
    m.m_set_frame(0.0, 0.0, 0.0, f64::INFINITY);
    let r = m.m_frame(1);
    recs.push(fence_rec(&m, r));
    Fence5 { recs, ledger: m.ledger_bytes(), f5: m.f5_digest(), report: m.report().clone() }
}

/// Gate M2's calls: `(ret, init_refusals)` after each.
#[derive(Clone, Debug)]
pub struct M2 {
    pub scenes: Vec<(i32, i32)>,
    pub tables: Vec<(i32, i32)>,
}

/// `m2.scenes`: one fresh instance, `m_boot`, then `m_init(2, 1)`, `m_init(3, 1)`, `m_init(0, fnv0)`,
/// `m_init(1, fnv1)`, `m_init(2, 0)`, `m_init(3, 0)`. `m2.tables`: per table a fresh instance, the 640 bytes
/// written at CONST5 `+64`, `m_boot`, `m_init(1, fnv1)`.
pub fn run_m2(t: &Table5, tables: &[Vec<u8>]) -> M2 {
    let mut m = Mirror::new(t);
    m.m_boot();
    let mut scenes = Vec::with_capacity(6);
    for (s, f) in [(2, 1u64), (3, 1), (0, t.fnv0()), (1, t.fnv1()), (2, 0), (3, 0)] {
        let r = m.m_init(s, f);
        scenes.push((r, m.m_init_refusals()));
    }
    let mut out = Vec::with_capacity(tables.len());
    for tb in tables {
        let mut m = Mirror::new(t);
        m.write_const5(SPECIES5_OFF, tb);
        m.m_boot();
        let r = m.m_init(1, t.fnv1());
        out.push((r, m.m_init_refusals()));
    }
    M2 { scenes, tables: out }
}
