//! The referee for the hand-written WebAssembly kernel (`engine/kernel/SPEC.md`).
//!
//! [`Kernel`] re-states SPEC sections 3 to 7 in Rust: the fine law is `holon_closure::walk::Walk`,
//! the coarse law is [`coarse`], the marks are packed by the real `holon_draw::Instance::pack_as`.
//! Every export of the kernel has a method here that must return the same bits.

// S4 reads the record's curve file through holon-render's JSON loader, which is not built for wasm32;
// the compiled comparison (holon-kernel-cmp, K8) needs S0 only.
#[cfg(not(target_arch = "wasm32"))]
pub mod atom4;
#[cfg(not(target_arch = "wasm32"))]
pub mod water5;
// S5b's scripts on water5's Mirror (kernel/SPEC_S5.md section 10, Amendment 13).
#[cfg(not(target_arch = "wasm32"))]
pub mod water5b;
// S5r's scripts on water5's Mirror (kernel/SPEC_S5.md Amendment 18).
#[cfg(not(target_arch = "wasm32"))]
pub mod water5r;
// S5m's scripts on water5's Mirror (kernel/SPEC_S5.md Amendments 21 and 22).
#[cfg(not(target_arch = "wasm32"))]
pub mod water5m;
// S5w's scripts on water5's Mirror (kernel/SPEC_S5.md Amendments 26 and 27).
#[cfg(not(target_arch = "wasm32"))]
pub mod water5w;
// S5t's scripts on the referee's coarse clock, water5::clock (kernel/briefs/CLOCK.md, B11 and B12).
#[cfg(not(target_arch = "wasm32"))]
pub mod water5t;
// S5p's scripts on the referee's reader of the phases, water5::phase (kernel/briefs/PHASES.md, B12 and B13).
#[cfg(not(target_arch = "wasm32"))]
pub mod water5p;
// S5f's scripts on the referee's flow, water5::flow (kernel/briefs/FLOW.md, B13 and B14).
#[cfg(not(target_arch = "wasm32"))]
pub mod water5f;
// S5k's scripts on the referee's bench, water5::bench (kernel/briefs/BENCH.md, B11).
#[cfg(not(target_arch = "wasm32"))]
pub mod water5k;
// S5q's scripts on the referee's price, water5::price (kernel/briefs/PRICE.md, B10).
#[cfg(not(target_arch = "wasm32"))]
pub mod water5q;
// S5l's scripts on the law of the window's molecule, water5::law (kernel/briefs/LAW.md, B11 and B12).
#[cfg(not(target_arch = "wasm32"))]
pub mod water5l;
// S5x's scripts on the crossing of a pair of molecules, water5::cross (kernel/briefs/CROSSING.md, B9).
#[cfg(not(target_arch = "wasm32"))]
pub mod water5x;
// S5y's scripts on the function of a hydrogen's contact, water5::poly5 (kernel/briefs/GROWN.md, B8).
#[cfg(not(target_arch = "wasm32"))]
pub mod water5y;
// S5n's scripts on the count of the walk's own motions, water5::count5 (kernel/briefs/COUNT.md, B9).
#[cfg(not(target_arch = "wasm32"))]
pub mod water5n;
// S5c's scripts on the count with the walk's step right, water5::count5c (kernel/briefs/STEP.md, B7).
#[cfg(not(target_arch = "wasm32"))]
pub mod water5c;
// S5i's ring of copies, its script and its pins (kernel/briefs/RING.md, B11).
#[cfg(not(target_arch = "wasm32"))]
pub mod ring5i;
// S5v's scripts on the book of the push and on the flow's six numbers, water5::press and water5::flow
// (kernel/briefs/SHEET.md, B4).
#[cfg(not(target_arch = "wasm32"))]
pub mod water5v;
// S5h's scripts on the beat of the flow, water5::beat5 (kernel/briefs/CELLS.md, B9).
#[cfg(not(target_arch = "wasm32"))]
pub mod water5h;
// S6a's scripts on the beat with the tow, water5::beat5 (kernel/briefs/TOW.md, T4).
#[cfg(not(target_arch = "wasm32"))]
pub mod water6a;
// S5z's scripts on what a third water adds, water5::sum5 (kernel/briefs/THIRD.md, B8).
#[cfg(not(target_arch = "wasm32"))]
pub mod water5z;
// S5o's scripts on the looks and the clocks they pick, water5::look5 (kernel/briefs/LOOKS.md, B8).
#[cfg(not(target_arch = "wasm32"))]
pub mod water5o;
// S5j's scripts on law 5, water5::seat5 (kernel/briefs/JOINED.md, B9).
#[cfg(not(target_arch = "wasm32"))]
pub mod water5j;
/// The exact solve of a molecule's electrons (`kernel/briefs/EXACT.md`); it uses atom4's exponential, so the same cfg.
#[cfg(not(target_arch = "wasm32"))]
pub mod exact4;
// S4p (kernel/briefs/PAIR.md): two molecules solved together, on S4e's integrals.
#[cfg(not(target_arch = "wasm32"))]
pub mod pair4;
/// One, two and three molecules in a wide space by coupled cluster (`kernel/briefs/WIDE.md`): the calls, the
/// integrals, the mean field and the turn in `wide4`, the amplitudes and the triples in `amps4`.
#[cfg(not(target_arch = "wasm32"))]
pub mod wide4;
#[cfg(not(target_arch = "wasm32"))]
pub mod amps4;
#[cfg(not(target_arch = "wasm32"))]
pub mod arms4;
// S4l (kernel/briefs/LIMIT.md): the limit of a pair and the third in the three's functions, by squares.
#[cfg(not(target_arch = "wasm32"))]
pub mod lim4;
// S4n (kernel/briefs/NATURAL.md): the empty orbitals that second order fills, and the square of integrals over them.
#[cfg(not(target_arch = "wasm32"))]
pub mod nat4;
// S4t (kernel/briefs/THIRD.md): three molecules solved together, on S4e's integrals.
#[cfg(not(target_arch = "wasm32"))]
pub mod triple4;
// BARRINGTON-4 and -5 amendment 1: the twins' transcendentals (uses atom4 and loop1).
#[cfg(not(target_arch = "wasm32"))]
pub mod bk_trig;
// BARRINGTON-4 and -5 amendment 1: the twins (BARRINGTON4_AMEND1.md, BARRINGTON5_AMEND1.md).
#[cfg(not(target_arch = "wasm32"))]
pub mod barrington4k;
#[cfg(not(target_arch = "wasm32"))]
pub mod barrington5k;
// CELL uses L1 (loop1) and CELL's read-on fragment uses CELL, so both are under L1's cfg.
/// The CELL tier's referee (`kernel/SPEC_CELL.md`): the entropy of a cut of a walk's filled band.
#[cfg(not(target_arch = "wasm32"))]
pub mod cell;
#[cfg(not(target_arch = "wasm32"))]
pub mod cell_on;
// L2 (kernel/SPEC_L2.md) uses atom4's exponential and L1's sine and cosine; the HAND-5 electron fork uses it too
// (kernel/SPEC_HAND5_ELECTRON.md).
#[cfg(not(target_arch = "wasm32"))]
pub mod beat2;
pub mod coarse;
// COPIES (kernel/SPEC_COPIES.md): three copies as lanes, the read at the beat's two ends.
pub mod copies;
// LINE (kernel/SPEC_LINE.md): the read about one line, a fork of COPIES.
pub mod line;
// LANDSCAPE (kernel/SPEC_LANDSCAPE.md): the carrier's gap over a face of the zone, as the read's strength rises.
pub mod landscape;
pub mod partner_loop;
#[cfg(not(target_arch = "wasm32"))]
pub mod acuity;
// D1 (kernel/SPEC_D1.md) drives the ladder's real scene 1 object (`holon-draw-ladder`), so it is not built for wasm32 (nothing there needs it).
#[cfg(not(target_arch = "wasm32"))]
pub mod d1;
pub mod draw;
// SPEC_B2X: tier X2's referee (uses loop1 and exact3).
#[cfg(not(target_arch = "wasm32"))]
pub mod x2;
pub mod exact;
pub mod exact3;
pub mod goldworm;
pub mod kernel3;
// LADDER (kernel/SPEC_LADDER.md): the walk on copies and the meeting.
pub mod ladder;
// The crew's walk (kernel/briefs/CREW.md, part 4): one to six walkers as one state, its tables and its pins.
pub mod crew;
pub mod links2;
// L1 (kernel/SPEC_L1.md) uses atom4's exponential, so it is under the same cfg.
#[cfg(not(target_arch = "wasm32"))]
pub mod loop1;
// PS (kernel/SPEC_PARTNER_SPEED.md) uses L1 (loop1), L2's trig (beat2), the HAND-5 electron fork (h5e) and HAND-5's
// 4 by 4 algebra (hand5), so it is under the same cfg.
#[cfg(not(target_arch = "wasm32"))]
pub mod ps;
// PARTNER-SPEED-1 line L (kernel/SPEC_PARTNER_SPEED_L.md): the selectron point, bit referee of tier PSL. It uses
// beat2, hand1, hand5 and loop1, which are native-only, so it is under the same cfg.
#[cfg(not(target_arch = "wasm32"))]
pub mod psl;
// HAND-1 (kernel/SPEC_HAND1.md): static polarisation integrand bit referee.
#[cfg(not(target_arch = "wasm32"))]
pub mod hand1;
// HAND-5 (kernel/SPEC_HAND5.md) with HAND-8's form word uses HAND-1's routines and L1's sincos, so it is under the same cfg.
#[cfg(not(target_arch = "wasm32"))]
pub mod hand5;
pub mod kept9;
// HAND-5 electron (kernel/SPEC_HAND5_ELECTRON.md) uses L2's point set and trig, L1's sincos and HAND-5's 4 by 4 algebra.
#[cfg(not(target_arch = "wasm32"))]
pub mod h5e;
// Lane L (kernel/SPEC_OPENL.md): the open line, uses loop1 and atom4.
#[cfg(not(target_arch = "wasm32"))]
pub mod openl;
pub mod mass8;
pub mod nucleus3;
/// The nucleus from the hadron's closed sets (`kernel/briefs/NUCLEUS.md`).
pub mod closed3;
/// The books of a fusion, kept in the walk's words (`engine/kernel/briefs/FUSE.md`): S3f's referee.
pub mod fuse3;
pub mod read1r;
// S1X part M (kernel/SPEC_S1X.md): the mode lane referee; its kernel mode reads L1 sincos (loop1), so the same cfg.
#[cfg(not(target_arch = "wasm32"))]
pub mod walkx;
// S1X amendment 2 (lane R): the block lane referee.
#[cfg(not(target_arch = "wasm32"))]
pub mod walkr;
// SPEC_TS: the two-sector tier referee (platform and kernel modes); its kernel mode reads atom4's exponential, so the same cfg.
#[cfg(not(target_arch = "wasm32"))]
pub mod two_sector;
#[cfg(not(target_arch = "wasm32"))]
pub mod two_sector_scripts;
// SPEC_S1X amendment 8 (lane W): the baryo walk's lane, its referee in two modes and its scripts.
#[cfg(not(target_arch = "wasm32"))]
pub mod walkw;
#[cfg(not(target_arch = "wasm32"))]
pub mod walkw_scripts;
// SPEC_S1X amendment 8, amendment 6 (lane W2, DL2-WASH-1): the fork's referee in two modes.
#[cfg(not(target_arch = "wasm32"))]
pub mod walkw_dl2;
// SPEC_S1X amendment 8, amendment 5 (lane W3, TF3-WALK-1): the fork's referee in two modes and the tail.
#[cfg(not(target_arch = "wasm32"))]
pub mod walkw_tf3;
// S1X amendment 7 (lanes C and D, RIPPLES-1 and RIPPLES-2): the two modes of the referee in holon-unify.
#[cfg(not(target_arch = "wasm32"))]
pub mod walkc;
// WC (kernel/SPEC_WC.md) uses L1's sincos and S4's exp in kernel mode, so it is under the same cfg.
#[cfg(not(target_arch = "wasm32"))]
pub mod words;
#[cfg(not(target_arch = "wasm32"))]
pub mod words_pins;
#[cfg(not(target_arch = "wasm32"))]
pub mod words_pins_a1;
// WC amendments 2 and 3 (kernel/SPEC_WC_AMEND2.md, SPEC_WC_AMEND3.md) read WC's words and pins, so they are under the same cfg.
#[cfg(not(target_arch = "wasm32"))]
pub mod words_pins_a2;
#[cfg(not(target_arch = "wasm32"))]
pub mod words_pins_a3;
// WATER-WALK-1 (conformance/water_observatory/WATER_WALK1_PREREG.md, section 8): the walk's frames read as a lattice
// Boltzmann fluid. water_walk is the real-space referee of tier W0 (kernel/src/w0_waterwalk.wat, bit for bit);
// water_walk_fourier is gate G2's independent derivation (places from the hops, the momentum-space map, QR). Both are
// std only.
pub mod water_walk;
pub mod water_walk_fourier;

use holon_closure::walk::Walk;
use holon_draw::{Instance, Kind};

/// Lattice cells.
pub const WIDTH: usize = 601;
/// Frames the kernel never steps past.
pub const HALF: u64 = 300;
/// Bytes of one packed `Instance`.
pub const MARK_BYTES: usize = 52;
/// Rows the ledger holds.
pub const LEDGER_ROWS: usize = 256;

#[derive(Clone, Copy)]
struct Row {
    t: i64,
    tier: i32,
    dir: i32,
    quantity: f64,
    price: f64,
}

/// The whole state of the kernel.
pub struct Kernel {
    a: f64,
    b: f64,
    cpp: f64,
    view_w: i32,
    state: i32,
    t: u64,
    bank_t: u64,
    budget_marks: i32,
    budget_work: i32,
    /// The fine walk. While `state = 1` it stays at `bank_t`: it IS the bank.
    walk: Walk,
    ledger: Vec<Row>,
    marks: Vec<u8>,
    mark_count: i32,
}

impl Kernel {
    pub fn new(a: f64) -> Kernel {
        let mut k = Kernel {
            a: 0.0,
            b: 0.0,
            cpp: 1.0,
            view_w: 601,
            state: 0,
            t: 0,
            bank_t: 0,
            budget_marks: 1024,
            budget_work: 601,
            walk: Walk::new(0.0, 0),
            ledger: Vec::new(),
            marks: Vec::new(),
            mark_count: 0,
        };
        k.init(a);
        k
    }

    /// SPEC 4: `init(a)`.
    pub fn init(&mut self, a: f64) {
        let a = a.max(0.0).min(1.0);
        self.a = a;
        self.b = (1.0 - a * a).sqrt();
        self.walk = Walk::new(a, 0);
        self.t = 0;
        self.state = 0;
        self.bank_t = 0;
        self.mark_count = 0;
        self.marks.clear();
        self.ledger.clear();
        self.cpp = 1.0;
        self.view_w = 601;
        self.budget_marks = 1024;
        self.budget_work = 601;
    }

    pub fn set_view(&mut self, cpp: f64, w: i32) {
        self.cpp = cpp;
        self.view_w = w;
    }

    pub fn set_budget(&mut self, marks: i32, work: i32) {
        self.budget_marks = marks;
        self.budget_work = work;
    }

    /// SPEC 6: 1 (fine) if `cpp <= 1.0` and `budget_work >= 601`, else 0.
    fn allocate(&self) -> i32 {
        if self.cpp <= 1.0 && self.budget_work >= 601 {
            1
        } else {
            0
        }
    }

    fn ledger_post(&mut self, dir: i32, quantity: f64) {
        if self.ledger.len() >= LEDGER_ROWS {
            return;
        }
        self.ledger.push(Row { t: self.t as i64, tier: 0, dir, quantity, price: self.cpp });
    }

    fn coarsen(&mut self) {
        let q = self.walk.norm();
        // the walk is not stepped while coarse, so it is already the bank
        self.bank_t = self.t;
        self.state = 1;
        self.ledger_post(1, q);
    }

    fn refine(&mut self) {
        let target = self.t;
        // the bank is the walk, at bank_t; replay to the target (never past frame 300)
        while self.walk.frames() < target {
            self.walk.step();
        }
        self.t = self.walk.frames();
        self.state = 0;
        let q = self.walk.norm();
        self.ledger_post(2, q);
    }

    /// SPEC 6: `frame(n)`; returns the mark count.
    pub fn frame(&mut self, n: i32) -> u32 {
        if self.state == 0 && self.allocate() == 0 {
            self.coarsen();
        } else if self.state == 1 && self.allocate() == 1 {
            self.refine();
        }
        let room = (HALF as i64 - self.t as i64).max(0);
        let n = (n as i64).min(room).max(0);
        if self.state == 0 {
            for _ in 0..n {
                self.walk.step();
            }
        }
        self.t += n as u64;
        self.write_marks();
        self.mark_count as u32
    }

    pub fn t(&self) -> u64 {
        self.t
    }

    pub fn norm(&self) -> f64 {
        if self.state == 0 {
            self.walk.norm()
        } else {
            1.0
        }
    }

    pub fn second_moment(&self) -> f64 {
        if self.state == 0 {
            self.walk.second_moment()
        } else {
            (1.0 - self.b) * ((self.t as f64) * (self.t as f64))
        }
    }

    pub fn reach(&self) -> i32 {
        if self.state == 0 {
            self.walk.reach() as i32
        } else {
            self.t as i32
        }
    }

    pub fn view_w(&self) -> i32 {
        self.view_w
    }

    pub fn state(&self) -> i32 {
        self.state
    }

    pub fn marks_bytes(&self) -> &[u8] {
        &self.marks
    }

    /// 32 bytes a row, little-endian: `t` i64, `tier` i32, `dir` i32, `quantity` f64, `price` f64.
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

    pub fn ledger_count(&self) -> usize {
        self.ledger.len()
    }

    /// SPEC 7: FNV-1a over the marks, then the ledger.
    pub fn digest(&self) -> u64 {
        let mut h: u64 = 0xcbf2_9ce4_8422_2325;
        for &byte in self.marks.iter().chain(self.ledger_bytes().iter()) {
            h = (h ^ byte as u64).wrapping_mul(0x0000_0100_0000_01b3);
        }
        h
    }

    /// Per cell: `r_re, r_im, l_re, l_im`.
    pub fn cells(&self) -> Vec<[f64; 4]> {
        (0..WIDTH).map(|i| self.walk.amplitudes(i)).collect()
    }

    fn alpha(d: f64) -> u8 {
        let m = if d < 1.0 { d } else { 1.0 };
        (m * 255.0) as u32 as u8
    }

    fn write_marks(&mut self) {
        self.marks.clear();
        self.mark_count = 0;
        let cap = self.budget_marks - 1;
        if self.state == 0 {
            for i in 0..WIDTH {
                if self.mark_count >= cap {
                    break;
                }
                let c = self.walk.amplitudes(i);
                let dr = c[0] * c[0] + c[1] * c[1];
                let dl = c[2] * c[2] + c[3] * c[3];
                let d = dr + dl;
                if d != 0.0 {
                    let mut m = Instance::new(Kind::Quad, [(i as i32 - 300) as f32, 0.0, 0.0], [1.0, 1.0, 0.0]);
                    m.aux = [dr as f32, dl as f32, 0.0];
                    m.rgba = [255, 255, 255, Self::alpha(d)];
                    m.pack_as(&mut self.marks, false);
                    self.mark_count += 1;
                }
            }
        } else {
            let n = (self.cpp as i32).max(1);
            let mut p: i32 = 0;
            while (p as i64) * (n as i64) <= 600 {
                if self.mark_count >= cap {
                    break;
                }
                let i0 = p * n;
                let i1 = (i0 + n - 1).min(600);
                let j0 = i0 - 300;
                let j1 = i1 - 300;
                let m = coarse::bin_mass(self.a, self.b, self.t, j0, j1);
                if m != 0.0 {
                    let mut ins = Instance::new(Kind::Quad, [((j0 + j1) as f64 * 0.5) as f32, 0.0, 0.0], [(j1 - j0 + 1) as f32, 1.0, 0.0]);
                    ins.aux = [m as f32, 0.0, 0.0];
                    ins.rgba = [255, 255, 255, Self::alpha(m)];
                    ins.pack_as(&mut self.marks, true);
                    self.mark_count += 1;
                }
                p += 1;
            }
        }
        // the holon, always, last
        let mut h = Instance::new(Kind::Disc, [0.0; 3], [self.reach() as f32, 0.0, 0.0]);
        h.aux = [self.second_moment() as f32, 0.0, 0.0];
        h.rgba = [255, 255, 255, 255];
        h.tag = 1;
        h.pin = true;
        h.pack_as(&mut self.marks, self.state == 1);
        self.mark_count += 1;
    }

    /// SPEC 7: 1 if `|x| <= f64(reach)`, else 0.
    pub fn pick(&self, x: f64) -> i32 {
        if x.abs() <= self.reach() as f64 {
            1
        } else {
            0
        }
    }
}
