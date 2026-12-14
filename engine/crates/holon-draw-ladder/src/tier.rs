//! The kernels the ladder's kernel scenes are drawn from, as those scenes use them: a run of a
//! kernel, the calls a scene makes on it, and the bytes it draws.
//!
//! There are eight SLOTS. Slots 0 and 4 are the kernel's tier LADDER (`engine/kernel/SPEC_LADDER.md`,
//! `kernel_ladder.wasm`), kept on the bus for a scene that runs it; slot 4 is a second track.
//! Slot 5 is the tier COPIES (`engine/kernel/SPEC_COPIES.md`, `kernel_copies.wasm`): the three
//! copies of scene 14, each a thing and its mirror, and the read at the beat's two ends, in one
//! module. Slots 1 to 3 are three instances of the base kernel's 3D walk on the cycled beat (tier
//! S1P, `engine/kernel/SPEC_S1P.md`, `kernel.wasm`), kept on the bus for a scene that runs S1P itself.
//! Slot 6 is the tier LANDSCAPE (`engine/kernel/SPEC_LANDSCAPE.md`, `kernel_landscape.wasm`): the
//! carrier's gap over a face of the zone as the read's strength rises, scene 17. Slot 7 is the tier
//! LINE (`engine/kernel/SPEC_LINE.md`, `kernel_line.wasm`), a fork of COPIES with the read about one
//! line: scene 3, what a read does.
//!
//! A scene does not compute its picture. It chooses which exports to call and when; the kernel
//! writes the marks. Natively (the tests, `rungs_dump`) every call goes to the kernel's Rust
//! referee (`holon_kernel_ref::ladder::Ladder` for slots 0 and 4, `holon_kernel_ref::kernel3::Kernel3`
//! for slots 1 to 3, `holon_kernel_ref::copies::Copies` for slot 5,
//! `holon_kernel_ref::landscape::Landscape` for slot 6, `holon_kernel_ref::line::Line` for slot 7, each
//! compiled into this crate
//! from its one source). On the page the same
//! calls go to the real kernels:
//!
//! 1. in `hl_advance` the scene in view makes its calls on its referees, and each call is also
//!    written to the BUS, a small buffer of `f64` words ([`bus_words`]), [`WORDS`] a call: the
//!    slot, the call's code, its arguments;
//! 2. the page reads the bus (`hl_tier_calls`, `hl_tier_calls_ptr`), makes the same calls on the
//!    kernel in each slot, and copies each slot's mark bytes and its digest back
//!    (`hl_tier_marks_buf`, `hl_tier_attach`);
//! 3. in `hl_view` the scene compares each slot's digest and bytes with its referee's. Equal: it
//!    draws the kernel's bytes, and says so. Not equal, or no kernel on the page: it draws its
//!    referee's.
//!
//! Only the scene in view writes to the bus. A scene that comes into view, or a page whose
//! kernels have just loaded (`hl_tier_reset`), starts its runs afresh, so the kernel and the
//! referee start from the same state: every fresh run begins with the calls that set every field
//! the marks read. The slots a scene in view owns are [`slots_owned`]: the page instantiates the
//! three base kernels (32 MB each) only while slots 1 to 3 are owned, the tier COPIES (30 MB)
//! only while slot 5 is, and the tier LINE (30 MB) only while slot 7 is, and lets them go after.
use std::cell::RefCell;

pub use crate::copies::Copies;
pub use crate::kernel3::Kernel3;
pub use crate::ladder::Ladder as Referee;
pub use crate::landscape::Landscape;
pub use crate::line::Line;

/// How many slots there are: the tier LADDER, the three base kernels, a second tier LADDER (scene
/// 4's two tracks, light and matter, side by side), the tier COPIES, the tier LANDSCAPE, and the tier
/// LINE.
pub const SLOTS: usize = 8;

/// The slot of the tier COPIES.
pub const COPIES_SLOT: u32 = 5;

/// Slot `s` holds the tier COPIES.
pub fn is_copies(slot: u32) -> bool {
    slot == COPIES_SLOT
}

/// The slot of the tier LANDSCAPE.
pub const LANDSCAPE_SLOT: u32 = 6;

/// Slot `s` holds the tier LANDSCAPE.
pub fn is_landscape(slot: u32) -> bool {
    slot == LANDSCAPE_SLOT
}

/// The slot of the tier LINE.
pub const LINE_SLOT: u32 = 7;

/// Slot `s` holds the tier LINE.
pub fn is_line(slot: u32) -> bool {
    slot == LINE_SLOT
}

/// Slot `s` holds a tier LADDER (0 and 4), not a base kernel (1 to 3).
pub fn is_ladder(slot: u32) -> bool {
    slot == 0 || slot == 4
}

/// One call on a kernel, with its arguments as its contract names them (SPEC_LADDER section 7;
/// SPEC_S1 and SPEC_S1P for the `W3` calls, which go to slots 1 to 3).
#[derive(Clone, Copy, Debug, PartialEq)]
pub enum Call {
    WalkInit { hop: i32, period: i32, cls: i32, n: i32, order: i32, start: i32, a: f64 },
    MeetInit { t: [f64; 3], p: [f64; 3] },
    MeetSet { c2: f64, s2: f64, ct: f64, st: f64, cp: f64, sp: f64, pump: f64, kept: i32 },
    SetLanes(f64),
    SetCls(i32),
    SetA(f64),
    Frame(i32),
    /// The marks written again: `ld_marks` on the tier LADDER, `w3_frame(0)` on a base kernel.
    Marks,
    Style(i32, f64),
    Paint(i32, u32),
    StyleReset,
    SetBudget(i32),
    /// `w3_init`, `w3_cycle(on)`, `w3_frame(n)`, `w3_set_budget(marks, work)`.
    W3Init,
    W3Cycle(i32),
    W3Frame(i32),
    W3SetBudget(i32, i32),
    /// `cp_init(start)`, `cp_set_read(c, u)`, `cp_frame(k)`, `cp_back(k)` (SPEC_COPIES section 8),
    /// which go to slot 5; there `Marks`, `Style`, `Paint`, `StyleReset` and `SetBudget` are
    /// `cp_marks`, `cp_style`, `cp_paint`, `cp_style_reset` and `cp_set_budget`.
    CpInit(i32),
    CpSetRead(i32, f64),
    CpFrame(i32),
    CpBack(i32),
    /// `ls_table()`, `ls_set_lambda(lam)`, `ls_frame()` (SPEC_LANDSCAPE section 9), which go to slot
    /// 6; there `Marks`, `Style`, `Paint` and `StyleReset` are `ls_marks`, `ls_style`, `ls_paint`
    /// and `ls_style_reset`.
    LsTable,
    LsSetLambda(f64),
    LsFrame,
    /// `cp_init(4)`, `ln_now(c, u, a)`, `ln_clear(c)` (SPEC_LINE section 2), which go to slot 7; there
    /// the `Cp` calls, `Marks`, `Style`, `Paint`, `StyleReset` and `SetBudget` are COPIES' exports.
    LnInit4,
    LnNow(i32, f64, i32),
    LnClear(i32),
}

/// Words a call takes on the bus: its slot, its code, then up to eight arguments, each an `f64`
/// (an `i32` and a `u32` are exact in one).
pub const WORDS: usize = 10;

impl Call {
    /// The call as its code (1 to 26, in the order of [`Call`]) and its arguments.
    fn code_args(&self) -> (f64, Vec<f64>) {
        match *self {
            Call::WalkInit { hop, period, cls, n, order, start, a } => (1.0, vec![hop as f64, period as f64, cls as f64, n as f64, order as f64, start as f64, a]),
            Call::MeetInit { t, p } => (2.0, vec![t[0], t[1], t[2], p[0], p[1], p[2]]),
            Call::MeetSet { c2, s2, ct, st, cp, sp, pump, kept } => (3.0, vec![c2, s2, ct, st, cp, sp, pump, kept as f64]),
            Call::SetLanes(v) => (4.0, vec![v]),
            Call::SetCls(c) => (5.0, vec![c as f64]),
            Call::SetA(a) => (6.0, vec![a]),
            Call::Frame(k) => (7.0, vec![k as f64]),
            Call::Marks => (8.0, vec![]),
            Call::Style(s, v) => (9.0, vec![s as f64, v]),
            Call::Paint(s, rgba) => (10.0, vec![s as f64, rgba as f64]),
            Call::StyleReset => (11.0, vec![]),
            Call::SetBudget(m) => (12.0, vec![m as f64]),
            Call::W3Init => (13.0, vec![]),
            Call::W3Cycle(on) => (14.0, vec![on as f64]),
            Call::W3Frame(n) => (15.0, vec![n as f64]),
            Call::W3SetBudget(m, w) => (16.0, vec![m as f64, w as f64]),
            Call::CpInit(s) => (17.0, vec![s as f64]),
            Call::CpSetRead(c, u) => (18.0, vec![c as f64, u]),
            Call::CpFrame(k) => (19.0, vec![k as f64]),
            Call::CpBack(k) => (20.0, vec![k as f64]),
            Call::LsTable => (21.0, vec![]),
            Call::LsSetLambda(l) => (22.0, vec![l]),
            Call::LsFrame => (23.0, vec![]),
            Call::LnInit4 => (24.0, vec![]),
            Call::LnNow(c, u, a) => (25.0, vec![c as f64, u, a as f64]),
            Call::LnClear(c) => (26.0, vec![c as f64]),
        }
    }

    /// The call on slot `slot` as [`WORDS`] words.
    pub fn words(&self, slot: u32) -> [f64; WORDS] {
        let mut w = [0.0; WORDS];
        let (code, args) = self.code_args();
        w[0] = slot as f64;
        w[1] = code;
        w[2..2 + args.len()].copy_from_slice(&args);
        w
    }

    /// The slot and the call these words are, if they are one.
    pub fn from_words(w: &[f64]) -> Option<(u32, Call)> {
        if w.len() < WORDS {
            return None;
        }
        let i = |k: usize| w[k + 1] as i32;
        let a = |k: usize| w[k + 1];
        let call = match w[1] as i32 {
            1 => Call::WalkInit { hop: i(1), period: i(2), cls: i(3), n: i(4), order: i(5), start: i(6), a: a(7) },
            2 => Call::MeetInit { t: [a(1), a(2), a(3)], p: [a(4), a(5), a(6)] },
            3 => Call::MeetSet { c2: a(1), s2: a(2), ct: a(3), st: a(4), cp: a(5), sp: a(6), pump: a(7), kept: i(8) },
            4 => Call::SetLanes(a(1)),
            5 => Call::SetCls(i(1)),
            6 => Call::SetA(a(1)),
            7 => Call::Frame(i(1)),
            8 => Call::Marks,
            9 => Call::Style(i(1), a(2)),
            10 => Call::Paint(i(1), a(2) as u32),
            11 => Call::StyleReset,
            12 => Call::SetBudget(i(1)),
            13 => Call::W3Init,
            14 => Call::W3Cycle(i(1)),
            15 => Call::W3Frame(i(1)),
            16 => Call::W3SetBudget(i(1), i(2)),
            17 => Call::CpInit(i(1)),
            18 => Call::CpSetRead(i(1), a(2)),
            19 => Call::CpFrame(i(1)),
            20 => Call::CpBack(i(1)),
            21 => Call::LsTable,
            22 => Call::LsSetLambda(a(1)),
            23 => Call::LsFrame,
            24 => Call::LnInit4,
            25 => Call::LnNow(i(1), a(2), i(3)),
            26 => Call::LnClear(i(1)),
            _ => return None,
        };
        let slot = w[0] as i64;
        if !(0..SLOTS as i64).contains(&slot) {
            return None;
        }
        Some((slot as u32, call))
    }
}

/// A referee: the tier LADDER's, a base kernel's 3D walk, the tier COPIES, the tier LANDSCAPE, or the
/// tier LINE.
pub enum Ref {
    Ladder(Box<Referee>),
    Walk3(Box<Kernel3>),
    Copies(Box<Copies>),
    Landscape(Box<Landscape>),
    Line(Box<Line>),
}

impl Ref {
    /// A fresh referee for slot `slot`.
    pub fn for_slot(slot: u32) -> Ref {
        if is_ladder(slot) {
            Ref::Ladder(Box::new(Referee::new()))
        } else if is_copies(slot) {
            Ref::Copies(Box::new(Copies::new()))
        } else if is_landscape(slot) {
            Ref::Landscape(Box::new(Landscape::new()))
        } else if is_line(slot) {
            Ref::Line(Box::new(Line::new()))
        } else {
            Ref::Walk3(Box::new(Kernel3::new()))
        }
    }

    /// Make a call on it. A call of the other kernel's kind is refused (it would be a fault in
    /// the scene's script): it changes nothing.
    pub fn apply(&mut self, c: &Call) {
        match self {
            Ref::Ladder(r) => match *c {
                Call::WalkInit { hop, period, cls, n, order, start, a } => r.ld_walk_init(hop, period, cls, n, order, start, a),
                Call::MeetInit { t, p } => r.ld_meet_init(t[0], t[1], t[2], p[0], p[1], p[2]),
                Call::MeetSet { c2, s2, ct, st, cp, sp, pump, kept } => r.ld_meet_set(c2, s2, ct, st, cp, sp, pump, kept),
                Call::SetLanes(v) => r.ld_set_lanes(v),
                Call::SetCls(k) => r.ld_set_cls(k),
                Call::SetA(a) => r.ld_set_a(a),
                Call::Frame(k) => {
                    r.ld_frame(k);
                }
                Call::Marks => {
                    r.ld_marks();
                }
                Call::Style(s, v) => r.ld_style(s, v),
                Call::Paint(s, rgba) => r.ld_paint(s, rgba as i32),
                Call::StyleReset => r.ld_style_reset(),
                Call::SetBudget(m) => r.ld_set_budget(m),
                _ => {}
            },
            Ref::Walk3(k) => match *c {
                Call::W3Init => k.init(),
                Call::W3Cycle(on) => {
                    k.cycle(on);
                }
                Call::W3Frame(n) => {
                    k.frame(n);
                }
                Call::Marks => {
                    k.frame(0);
                }
                Call::W3SetBudget(m, w) => k.set_budget(m, w),
                _ => {}
            },
            Ref::Copies(k) => match *c {
                Call::CpInit(s) => k.cp_init(s),
                Call::CpSetRead(cls, u) => {
                    k.cp_set_read(cls, u);
                }
                Call::CpFrame(n) => {
                    k.cp_frame(n);
                }
                Call::CpBack(n) => {
                    k.cp_back(n);
                }
                Call::Marks => {
                    k.cp_marks();
                }
                Call::Style(s, v) => k.cp_style(s, v),
                Call::Paint(s, rgba) => k.cp_paint(s, rgba as i32),
                Call::StyleReset => k.cp_style_reset(),
                Call::SetBudget(m) => k.cp_set_budget(m),
                _ => {}
            },
            Ref::Landscape(k) => match *c {
                Call::LsTable => k.ls_table(),
                Call::LsSetLambda(l) => k.ls_set_lambda(l),
                Call::LsFrame => k.ls_frame(),
                Call::Marks => {
                    k.ls_marks();
                }
                Call::Style(s, v) => k.ls_style(s, v),
                Call::Paint(s, rgba) => k.ls_paint(s, rgba as i32),
                Call::StyleReset => k.ls_style_reset(),
                _ => {}
            },
            Ref::Line(k) => match *c {
                Call::CpInit(s) => k.cp_init(s),
                Call::LnInit4 => k.cp_init(4),
                Call::CpSetRead(cls, u) => {
                    k.cp_set_read(cls, u);
                }
                Call::CpFrame(n) => {
                    k.cp_frame(n);
                }
                Call::CpBack(n) => {
                    k.cp_back(n);
                }
                Call::LnNow(cls, u, a) => {
                    k.ln_now(cls, u, a);
                }
                Call::LnClear(cls) => {
                    k.ln_clear(cls);
                }
                Call::Marks => {
                    k.cp_marks();
                }
                Call::Style(s, v) => k.cp_style(s, v),
                Call::Paint(s, rgba) => k.cp_paint(s, rgba as i32),
                Call::StyleReset => k.cp_style_reset(),
                Call::SetBudget(m) => k.cp_set_budget(m),
                _ => {}
            },
        }
    }

    /// The bytes of its marks.
    pub fn marks_bytes(&self) -> &[u8] {
        match self {
            Ref::Ladder(r) => r.marks_bytes(),
            Ref::Walk3(k) => k.marks_bytes(),
            Ref::Copies(k) => k.marks_bytes(),
            Ref::Landscape(k) => k.marks_bytes(),
            Ref::Line(k) => k.marks_bytes(),
        }
    }

    /// The digest the kernel gives for the same state: `ld_digest` (marks then OUT),
    /// `w3_marks_digest`, `cp_digest` (marks, BLOCKS, LOG, OUT), or `ls_digest` (marks, then the
    /// header's first 48 bytes).
    pub fn digest(&self) -> u64 {
        match self {
            Ref::Ladder(r) => r.ld_digest() as u64,
            Ref::Walk3(k) => k.marks_digest(),
            Ref::Copies(k) => k.cp_digest() as u64,
            Ref::Landscape(k) => k.ls_digest() as u64,
            Ref::Line(k) => k.cp_digest() as u64,
        }
    }

    /// The cells digest the page hands back with the bytes: `w3_cells_digest` for a base kernel,
    /// `cp_cells_digest(0, 0)` (copy 0's thing) for the tiers COPIES and LINE, 0 for the tiers LADDER and
    /// LANDSCAPE.
    pub fn cells_digest(&self) -> u64 {
        match self {
            Ref::Ladder(_) | Ref::Landscape(_) => 0,
            Ref::Walk3(k) => k.cells_digest(),
            Ref::Copies(k) => k.cp_cells_digest(0, 0) as u64,
            Ref::Line(k) => k.cp_cells_digest(0, 0) as u64,
        }
    }

    pub fn line(&self) -> Option<&Line> {
        match self {
            Ref::Line(k) => Some(k),
            _ => None,
        }
    }

    pub fn copies(&self) -> Option<&Copies> {
        match self {
            Ref::Copies(k) => Some(k),
            _ => None,
        }
    }

    pub fn landscape(&self) -> Option<&Landscape> {
        match self {
            Ref::Landscape(k) => Some(k),
            _ => None,
        }
    }

    pub fn ladder(&self) -> Option<&Referee> {
        match self {
            Ref::Ladder(r) => Some(r),
            _ => None,
        }
    }

    pub fn walk3(&self) -> Option<&Kernel3> {
        match self {
            Ref::Walk3(k) => Some(k),
            _ => None,
        }
    }
}

/// Where the bytes a scene draws came from.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Source {
    /// The kernel's own bytes: its digest and every byte are the referee's.
    Kernel,
    /// The referee's bytes: no kernel on the page.
    Referee,
    /// The referee's bytes: the kernel's digest or bytes are not the referee's.
    Differs,
}

impl Source {
    pub fn code(self) -> u32 {
        match self {
            Source::Kernel => 1,
            Source::Referee => 0,
            Source::Differs => 2,
        }
    }
    /// What the scene's live line says about it, in plain words.
    pub fn words(self) -> &'static str {
        match self {
            Source::Kernel => "drawn by the kernel, bit for bit",
            Source::Referee => "drawn by the referee",
            Source::Differs => "drawn by the referee, the kernel differs",
        }
    }
    /// Of several runs drawn together: the kernel's only if every one is.
    pub fn all(s: &[Source]) -> Source {
        if s.iter().any(|x| *x == Source::Differs) {
            Source::Differs
        } else if s.iter().all(|x| *x == Source::Kernel) {
            Source::Kernel
        } else {
            Source::Referee
        }
    }
}

/// What the page handed back for one slot: whose calls they were, the bytes, the digest, and for
/// a base kernel its cells digest (`w3_cells_digest`).
#[derive(Clone)]
struct Attached {
    owner: u32,
    bytes: Vec<u8>,
    digest: u64,
    cells: u64,
}

struct Bus {
    /// The calls of this tick, [`WORDS`] words each.
    words: Vec<f64>,
    /// The run that owns each slot.
    owner: [u32; SLOTS],
    /// What the page copied back for each slot after making the calls on its kernel.
    attached: [Option<Attached>; SLOTS],
    /// Where the page writes a slot's bytes before `hl_tier_attach`.
    buf: Vec<u8>,
    /// Bumped by `hl_tier_reset`: every run starts afresh.
    generation: u64,
    /// The slots claimed this tick.
    claimed: u32,
}

thread_local! {
    static BUS: RefCell<Bus> = const { RefCell::new(Bus { words: Vec::new(), owner: [0; SLOTS], attached: [None, None, None, None, None, None, None, None], buf: Vec::new(), generation: 0, claimed: 0 }) };
}

/// A new tick: the last tick's calls are dropped (`Ladder::advance` calls this first). The owners
/// stay until another run claims a slot.
pub fn tick() {
    BUS.with(|b| {
        let mut b = b.borrow_mut();
        b.words.clear();
        b.claimed = 0;
    })
}

/// The slots claimed in the last tick, one bit each (bit `s` for slot `s`): the page keeps a
/// kernel instantiated in a slot only while it is owned.
pub fn slots_owned() -> u32 {
    BUS.with(|b| b.borrow().claimed)
}

/// The calls of this tick, [`WORDS`] words each.
pub fn bus_words() -> Vec<f64> {
    BUS.with(|b| b.borrow().words.clone())
}

/// A pointer to the calls of this tick and how many there are (the page reads them in place).
pub fn bus_ptr() -> (*const f64, usize) {
    BUS.with(|b| {
        let b = b.borrow();
        (b.words.as_ptr(), b.words.len() / WORDS)
    })
}

/// Room for `len` bytes of a kernel's marks, for the page to write into.
pub fn marks_buf(len: usize) -> *mut u8 {
    BUS.with(|b| {
        let mut b = b.borrow_mut();
        b.buf.clear();
        b.buf.resize(len, 0);
        b.buf.as_mut_ptr()
    })
}

/// The page made this tick's calls on the kernel in `slot` and wrote its first `len` bytes of
/// marks to [`marks_buf`]; `digest` is its digest after them, `cells` its cells digest (0 for the
/// tier LADDER).
pub fn attach(slot: usize, len: usize, digest: u64, cells: u64) {
    BUS.with(|b| {
        let mut b = b.borrow_mut();
        if slot >= SLOTS {
            return;
        }
        let mut bytes = std::mem::take(&mut b.buf);
        bytes.truncate(len);
        let owner = b.owner[slot];
        b.attached[slot] = Some(Attached { owner, bytes, digest, cells });
    })
}

/// The same as the page does, in Rust: attach what a second run of the calls wrote (a test's
/// stand-in for the kernel).
pub fn attach_bytes(slot: usize, bytes: &[u8], digest: u64, cells: u64) {
    BUS.with(|b| {
        let mut b = b.borrow_mut();
        let owner = b.owner[slot];
        b.attached[slot] = Some(Attached { owner, bytes: bytes.to_vec(), digest, cells });
    })
}

/// The page's kernels were (re)loaded: every run starts afresh at its next tick.
pub fn reset() {
    BUS.with(|b| {
        let mut b = b.borrow_mut();
        b.generation += 1;
        b.attached = [None, None, None, None, None, None, None, None];
    })
}

fn generation() -> u64 {
    BUS.with(|b| b.borrow().generation)
}

/// One run of a kernel in one slot.
pub struct Run {
    /// Which run this is, so attached bytes reach the run that made the calls.
    id: u32,
    slot: u32,
    /// The referee: made when the run starts, let go when the scene leaves the view (a base
    /// kernel's walk holds 8 MB).
    referee: Option<Ref>,
    /// The bus generation this run started in.
    generation: u64,
    /// The run puts its calls on the bus (its scene is in view).
    pub live: bool,
    /// Calls made since the run started (for its tests: a second referee given these is this run).
    pub log: Vec<Call>,
    /// The referee's cells digest, kept with the frame it was taken at (it reads 8 MB).
    cells: RefCell<Option<(u64, u64)>>,
    /// The tier LINE's OUT just after each `ln_clear` and `ln_now` of this run, in order: the read's
    /// before and after, which the travel that follows moves on from (SPEC_LINE section 4).
    pub snaps: Vec<(Call, Vec<f64>)>,
}

impl Run {
    pub fn new(id: u32, slot: u32) -> Run {
        // the tier LADDER's referee is 256 KB and is made at once; a base kernel's (8 MB) and the
        // tier COPIES' (30 MB) when the run starts
        let referee = if is_ladder(slot) { Some(Ref::for_slot(slot)) } else { None };
        Run { id, slot, referee, generation: generation(), live: false, log: Vec::new(), cells: RefCell::new(None), snaps: Vec::new() }
    }

    pub fn slot(&self) -> u32 {
        self.slot
    }

    /// Start afresh: a new referee, and the run's opening calls on it (and on the bus).
    pub fn restart(&mut self, opening: &[Call]) {
        self.referee = Some(Ref::for_slot(self.slot));
        self.generation = generation();
        self.log.clear();
        self.snaps.clear();
        *self.cells.borrow_mut() = None;
        for c in opening {
            self.call(*c);
        }
    }

    /// Let the referee go (its scene left the view); the next start makes a new one.
    pub fn release(&mut self) {
        if !is_ladder(self.slot) {
            self.referee = None;
        }
        *self.cells.borrow_mut() = None;
    }

    /// The bus was reset since this run started: the run must start afresh.
    pub fn stale(&self) -> bool {
        self.generation != generation()
    }

    /// This run's scene is in view: its slot is its own this tick, calls or none.
    pub fn claim(&mut self) {
        self.live = true;
        let (id, s) = (self.id, self.slot as usize);
        BUS.with(|b| {
            let mut b = b.borrow_mut();
            b.claimed |= 1 << s;
            if b.owner[s] != id {
                // a slot has one owner: drop the calls another run left in it this tick
                let words = std::mem::take(&mut b.words);
                b.words = words.chunks_exact(WORDS).filter(|w| w[0] as usize != s).flatten().copied().collect();
                b.owner[s] = id;
                b.attached[s] = None;
            }
        });
    }

    /// Make a call on the referee, and put it on the bus if this run is live.
    pub fn call(&mut self, c: Call) {
        if self.referee.is_none() {
            self.referee = Some(Ref::for_slot(self.slot));
        }
        if let Some(r) = self.referee.as_mut() {
            r.apply(&c);
            if let (Call::LnClear(_) | Call::LnNow(..), Some(l)) = (c, r.line()) {
                self.snaps.push((c, l.out_values().to_vec()));
            }
        }
        self.log.push(c);
        if self.live {
            self.claim();
            let slot = self.slot;
            BUS.with(|b| b.borrow_mut().words.extend_from_slice(&c.words(slot)));
        }
    }

    /// The referee (made fresh if the run has none).
    pub fn referee(&self) -> Option<&Ref> {
        self.referee.as_ref()
    }

    /// The tier LADDER's referee, for the reads that change nothing (`ld_out`, the totals,
    /// `ld_share`). A run of a base kernel has none: it panics, a fault of the scene.
    pub fn tier(&self) -> &Referee {
        self.referee.as_ref().and_then(|r| r.ladder()).expect("a run of the tier LADDER, started")
    }

    /// The base kernel's referee, for its reads (`t`, `norm`, `m2`, the cells digest).
    pub fn walk3(&self) -> Option<&Kernel3> {
        self.referee.as_ref().and_then(|r| r.walk3())
    }

    /// The tier COPIES' referee, for its reads (`cp_out`, `cp_t`, `cp_alike`, BLOCKS).
    pub fn copies(&self) -> Option<&Copies> {
        self.referee.as_ref().and_then(|r| r.copies())
    }

    /// The tier LINE's referee, for its reads (`cp_out`, `cp_t`, BLOCKS).
    pub fn line(&self) -> Option<&Line> {
        self.referee.as_ref().and_then(|r| r.line())
    }

    /// The tier LANDSCAPE's referee, for its reads (`ls_hmin`, `ls_nodeg`, `ls_h`).
    pub fn landscape(&self) -> Option<&Landscape> {
        self.referee.as_ref().and_then(|r| r.landscape())
    }

    fn attached(&self) -> Option<Attached> {
        BUS.with(|b| b.borrow().attached[self.slot as usize].clone()).filter(|a| a.owner == self.id && self.live)
    }

    /// The bytes to draw, and where they came from.
    pub fn marks(&self) -> (Vec<u8>, Source) {
        let Some(r) = self.referee.as_ref() else { return (Vec::new(), Source::Referee) };
        let own = r.marks_bytes().to_vec();
        match self.attached() {
            // the digest the kernel gave is the referee's, and so is every byte it sent
            Some(a) if a.digest == r.digest() && a.bytes == own => (a.bytes, Source::Kernel),
            Some(_) => (own, Source::Differs),
            None => (own, Source::Referee),
        }
    }

    /// Where the bytes drawn now come from.
    pub fn source(&self) -> Source {
        self.marks().1
    }

    /// A base kernel's cells digest: the kernel's when its bytes are drawn (it gave it), else the
    /// referee's (kept per frame: it reads 8 MB).
    pub fn cells_digest(&self) -> Option<u64> {
        if let Some(c) = self.copies() {
            if self.source() == Source::Kernel {
                if let Some(a) = self.attached() {
                    return Some(a.cells);
                }
            }
            return Some(c.cp_cells_digest(0, 0) as u64);
        }
        if let Some(c) = self.line() {
            if self.source() == Source::Kernel {
                if let Some(a) = self.attached() {
                    return Some(a.cells);
                }
            }
            return Some(c.cp_cells_digest(0, 0) as u64);
        }
        let k = self.walk3()?;
        if self.source() == Source::Kernel {
            if let Some(a) = self.attached() {
                return Some(a.cells);
            }
        }
        let t = k.t();
        if let Some((tt, d)) = *self.cells.borrow() {
            if tt == t {
                return Some(d);
            }
        }
        let d = k.cells_digest();
        *self.cells.borrow_mut() = Some((t, d));
        Some(d)
    }
}
