//! The kernel's tier LADDER (`engine/kernel/SPEC_LADDER.md`), as the four scenes that draw from it
//! use it: a run of the tier, the calls a scene makes on it, and the bytes it draws.
//!
//! A scene does not compute its picture. It chooses which of the tier's exports to call and
//! when; the tier writes the marks. Natively (the tests, `rungs_dump`) every call goes to the
//! tier's Rust referee, `holon_kernel_ref::ladder`. On the page the same calls go to the real
//! kernel, `kernel_ladder.wasm`:
//!
//! 1. in `hl_advance` the scene in view makes its calls on its referee, and each call is also
//!    written to the BUS, a small buffer of `f64` words ([`bus_words`]), nine words a call;
//! 2. the page reads the bus (`hl_tier_calls`, `hl_tier_calls_ptr`), makes the same calls on the
//!    kernel, and copies the kernel's mark bytes and its `ld_digest` back (`hl_tier_marks_buf`,
//!    `hl_tier_attach`);
//! 3. in `hl_view` the scene compares the kernel's digest with its referee's. Equal: it draws the
//!    kernel's bytes, and says so. Not equal, or no kernel on the page: it draws its referee's.
//!
//! Only the scene in view writes to the bus. A scene that comes into view, or a page whose kernel
//! has just loaded (`hl_tier_reset`), starts its run afresh, so the kernel and the referee start
//! from the same state: every fresh run begins with the calls that set every field the marks
//! read (the style, the paint, the budget, the scene's init and settings).
use std::cell::RefCell;

pub use crate::ladder::Ladder as Referee;

/// One call on the tier, with its arguments as the contract names them (section 7).
#[derive(Clone, Copy, Debug, PartialEq)]
pub enum Call {
    WalkInit { hop: i32, period: i32, cls: i32, n: i32, order: i32, start: i32, a: f64 },
    MeetInit { t: [f64; 3], p: [f64; 3] },
    MeetSet { c2: f64, s2: f64, ct: f64, st: f64, cp: f64, sp: f64, pump: f64, kept: i32 },
    SetLanes(f64),
    SetCls(i32),
    SetA(f64),
    Frame(i32),
    Marks,
    Style(i32, f64),
    Paint(i32, u32),
    StyleReset,
    SetBudget(i32),
}

/// Words a call takes on the bus: its code, then up to eight arguments, each an `f64` (an `i32`
/// and a `u32` are exact in one).
pub const WORDS: usize = 9;

impl Call {
    /// The call as nine words: the code (1 to 12, in the order of [`Call`]) and its arguments.
    pub fn words(&self) -> [f64; WORDS] {
        let mut w = [0.0; WORDS];
        let mut put = |code: f64, args: &[f64]| {
            w[0] = code;
            w[1..1 + args.len()].copy_from_slice(args);
        };
        match *self {
            Call::WalkInit { hop, period, cls, n, order, start, a } => put(1.0, &[hop as f64, period as f64, cls as f64, n as f64, order as f64, start as f64, a]),
            Call::MeetInit { t, p } => put(2.0, &[t[0], t[1], t[2], p[0], p[1], p[2]]),
            Call::MeetSet { c2, s2, ct, st, cp, sp, pump, kept } => put(3.0, &[c2, s2, ct, st, cp, sp, pump, kept as f64]),
            Call::SetLanes(v) => put(4.0, &[v]),
            Call::SetCls(c) => put(5.0, &[c as f64]),
            Call::SetA(a) => put(6.0, &[a]),
            Call::Frame(k) => put(7.0, &[k as f64]),
            Call::Marks => put(8.0, &[]),
            Call::Style(s, v) => put(9.0, &[s as f64, v]),
            Call::Paint(s, rgba) => put(10.0, &[s as f64, rgba as f64]),
            Call::StyleReset => put(11.0, &[]),
            Call::SetBudget(m) => put(12.0, &[m as f64]),
        }
        w
    }

    /// The call these nine words are, if they are one.
    pub fn from_words(w: &[f64]) -> Option<Call> {
        let i = |k: usize| w[k] as i32;
        Some(match w.first().copied()? as i32 {
            1 => Call::WalkInit { hop: i(1), period: i(2), cls: i(3), n: i(4), order: i(5), start: i(6), a: w[7] },
            2 => Call::MeetInit { t: [w[1], w[2], w[3]], p: [w[4], w[5], w[6]] },
            3 => Call::MeetSet { c2: w[1], s2: w[2], ct: w[3], st: w[4], cp: w[5], sp: w[6], pump: w[7], kept: i(8) },
            4 => Call::SetLanes(w[1]),
            5 => Call::SetCls(i(1)),
            6 => Call::SetA(w[1]),
            7 => Call::Frame(i(1)),
            8 => Call::Marks,
            9 => Call::Style(i(1), w[2]),
            10 => Call::Paint(i(1), w[2] as u32),
            11 => Call::StyleReset,
            12 => Call::SetBudget(i(1)),
            _ => return None,
        })
    }

    /// Make the call on the referee.
    pub fn apply(&self, r: &mut Referee) {
        match *self {
            Call::WalkInit { hop, period, cls, n, order, start, a } => r.ld_walk_init(hop, period, cls, n, order, start, a),
            Call::MeetInit { t, p } => r.ld_meet_init(t[0], t[1], t[2], p[0], p[1], p[2]),
            Call::MeetSet { c2, s2, ct, st, cp, sp, pump, kept } => r.ld_meet_set(c2, s2, ct, st, cp, sp, pump, kept),
            Call::SetLanes(v) => r.ld_set_lanes(v),
            Call::SetCls(c) => r.ld_set_cls(c),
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
        }
    }
}

/// Where the bytes a scene draws came from.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Source {
    /// The kernel's own bytes: its digest is the referee's.
    Kernel,
    /// The referee's bytes: no kernel on the page.
    Referee,
    /// The referee's bytes: the kernel's digest is not the referee's.
    Differs,
}

impl Source {
    /// What the scene's live line says about it, in plain words.
    pub fn code(self) -> u32 {
        match self {
            Source::Kernel => 1,
            Source::Referee => 0,
            Source::Differs => 2,
        }
    }
    pub fn words(self) -> &'static str {
        match self {
            Source::Kernel => "drawn by the kernel, bit for bit",
            Source::Referee => "drawn by the referee",
            Source::Differs => "drawn by the referee, the kernel differs",
        }
    }
}

struct Bus {
    /// The calls of this tick, nine words each.
    words: Vec<f64>,
    /// The scene that made them.
    owner: u32,
    /// What the page copied back after making them on the kernel: the owner, the bytes and the digest.
    attached: Option<(u32, Vec<u8>, u64)>,
    /// Where the page writes the kernel's bytes before `hl_tier_attach`.
    buf: Vec<u8>,
    /// Bumped by `hl_tier_reset`: every run starts afresh.
    generation: u64,
}

thread_local! {
    static BUS: RefCell<Bus> = const { RefCell::new(Bus { words: Vec::new(), owner: 0, attached: None, buf: Vec::new(), generation: 0 }) };
}

/// A new tick: the last tick's calls are dropped (`Ladder::advance` calls this first). The owner
/// stays until another scene claims the bus.
pub fn tick() {
    BUS.with(|b| b.borrow_mut().words.clear())
}

/// The calls of this tick, nine words each.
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

/// Room for `len` bytes of the kernel's marks, for the page to write into.
pub fn marks_buf(len: usize) -> *mut u8 {
    BUS.with(|b| {
        let mut b = b.borrow_mut();
        b.buf.clear();
        b.buf.resize(len, 0);
        b.buf.as_mut_ptr()
    })
}

/// The page made this tick's calls on the kernel and wrote its first `len` bytes of marks to
/// [`marks_buf`]; `digest` is the kernel's `ld_digest` after them.
pub fn attach(len: usize, digest: u64) {
    BUS.with(|b| {
        let mut b = b.borrow_mut();
        let mut bytes = std::mem::take(&mut b.buf);
        bytes.truncate(len);
        let owner = b.owner;
        b.attached = Some((owner, bytes, digest));
    })
}

/// The same as the page does, in Rust: attach what a second run of the calls wrote (a test's stand-in for the kernel).
pub fn attach_bytes(bytes: &[u8], digest: u64) {
    BUS.with(|b| {
        let mut b = b.borrow_mut();
        let owner = b.owner;
        b.attached = Some((owner, bytes.to_vec(), digest));
    })
}

/// The page's kernel was (re)loaded: every run starts afresh at its next tick.
pub fn reset() {
    BUS.with(|b| {
        let mut b = b.borrow_mut();
        b.generation += 1;
        b.attached = None;
    })
}

fn generation() -> u64 {
    BUS.with(|b| b.borrow().generation)
}

/// One scene's run of the tier.
pub struct Run {
    /// Which scene this is (its story number), so attached bytes reach the scene that asked.
    id: u32,
    referee: Referee,
    /// The bus generation this run started in.
    generation: u64,
    /// The run issues its calls to the bus (it is the scene in view).
    pub live: bool,
    /// Calls made since the run started (for its tests: a second referee given these is this run).
    pub log: Vec<Call>,
}

impl Run {
    pub fn new(id: u32) -> Run {
        Run { id, referee: Referee::new(), generation: generation(), live: false, log: Vec::new() }
    }

    /// Start afresh: a new referee, and the run's opening calls on it (and on the bus).
    pub fn restart(&mut self, opening: &[Call]) {
        self.referee = Referee::new();
        self.generation = generation();
        self.log.clear();
        for c in opening {
            self.call(*c);
        }
    }

    /// The bus was reset since this run started: the run must start afresh.
    pub fn stale(&self) -> bool {
        self.generation != generation()
    }

    /// This run is the scene in view: the bus is its own this tick, calls or none.
    pub fn claim(&mut self) {
        self.live = true;
        let id = self.id;
        BUS.with(|b| {
            let mut b = b.borrow_mut();
            if b.owner != id {
                b.words.clear();
                b.owner = id;
                b.attached = None;
            }
        });
    }

    /// Make a call on the referee, and put it on the bus if this run is live.
    pub fn call(&mut self, c: Call) {
        c.apply(&mut self.referee);
        self.log.push(c);
        if self.live {
            let id = self.id;
            BUS.with(|b| {
                let mut b = b.borrow_mut();
                if b.owner != id {
                    // a tick has one owner: the scene in view
                    b.words.clear();
                    b.owner = id;
                    b.attached = None;
                }
                b.words.extend_from_slice(&c.words());
            });
        }
    }

    /// The referee, for the reads that change nothing (`ld_out`, the totals, `ld_share`).
    pub fn tier(&self) -> &Referee {
        &self.referee
    }

    /// The bytes to draw, and where they came from.
    pub fn marks(&self) -> (Vec<u8>, Source) {
        let own = self.referee.marks_bytes().to_vec();
        let digest = self.referee.ld_digest() as u64;
        BUS.with(|b| match &b.borrow().attached {
            Some((owner, bytes, d)) if *owner == self.id && self.live => {
                // the digest the kernel gave is the referee's, and so is every byte it sent
                if *d == digest && *bytes == own {
                    (bytes.clone(), Source::Kernel)
                } else {
                    (own, Source::Differs)
                }
            }
            _ => (own, Source::Referee),
        })
    }

    /// Where the bytes drawn now come from.
    pub fn source(&self) -> Source {
        self.marks().1
    }
}
