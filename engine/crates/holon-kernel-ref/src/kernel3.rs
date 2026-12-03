//! The S1 kernel's referee (`engine/kernel/SPEC_S1.md` sections 2 to 4): the fine law is
//! `holon_closure::walk3::Walk3`, the coarse law is `V` from `walk3::v_limit(64)`, the marks are
//! packed by `holon_draw::Instance::pack_as`. Every export of the kernel has a method here.

use holon_closure::walk3::{v_limit, vp_limit, Walk3};
use holon_draw::{Instance, Kind};
use std::sync::OnceLock;

pub const FRAMES: u64 = 13;
pub const MARK_BYTES: usize = 52;
pub const LEDGER_ROWS: usize = 256;
const WORK_FINE: i32 = 262144;
const CELLS_BYTES: usize = 8_388_608;

static V: OnceLock<f64> = OnceLock::new();

/// `V` on axis 0 at order 64: the bits the kernel carries as `$V3_BITS`.
pub fn v3() -> f64 {
    *V.get_or_init(|| v_limit(64)[0])
}

static VP: OnceLock<f64> = OnceLock::new();

/// `VP` on axis 0 at `N = 192`: the bits the kernel carries as `$V3P_BITS` (SPEC_S1P section 2).
pub fn v3p() -> f64 {
    *VP.get_or_init(|| vp_limit(192)[0])
}

fn fnv(mut h: u64, bytes: &[u8]) -> u64 {
    for &b in bytes {
        h = (h ^ b as u64).wrapping_mul(0x0000_0100_0000_01b3);
    }
    h
}

const FNV0: u64 = 0xcbf2_9ce4_8422_2325;

#[derive(Clone, Copy)]
struct Row {
    t: i64,
    tier: i32,
    dir: i32,
    quantity: f64,
    price: f64,
}

pub struct Kernel3 {
    cpp: f64,
    state: i32,
    t: u64,
    bank_t: u64,
    budget_marks: i32,
    budget_work: i32,
    /// The fine walk. While `state = 1` it stays at `bank_t`: it IS the bank (the kernel's CELLS are zero).
    walk: Walk3,
    /// `cycle3`: the coarse law and the walk run the cycled beat.
    cycle: bool,
    ledger: Vec<Row>,
    marks: Vec<u8>,
    mark_count: i32,
}

impl Kernel3 {
    pub fn new() -> Kernel3 {
        let mut k = Kernel3 {
            cpp: 1.0,
            state: 0,
            t: 0,
            bank_t: 0,
            budget_marks: 65536,
            budget_work: WORK_FINE,
            walk: Walk3::new(),
            cycle: false,
            ledger: Vec::new(),
            marks: Vec::new(),
            mark_count: 0,
        };
        k.init();
        k
    }

    /// `w3_init`.
    pub fn init(&mut self) {
        self.walk = Walk3::new();
        self.cycle = false;
        self.t = 0;
        self.state = 0;
        self.bank_t = 0;
        self.cpp = 1.0;
        self.mark_count = 0;
        self.marks.clear();
        self.ledger.clear();
        self.budget_marks = 65536;
        self.budget_work = WORK_FINE;
    }

    /// `w3_cycle`: accepted only at `t = 0` while fine and for `on` 0 or 1; returns 1 if accepted.
    pub fn cycle(&mut self, on: i32) -> i32 {
        if self.t == 0 && self.state == 0 && (on == 0 || on == 1) {
            self.cycle = on == 1;
            self.walk.cycle = self.cycle;
            1
        } else {
            0
        }
    }

    pub fn set_view(&mut self, cpp: f64) {
        self.cpp = cpp;
    }

    pub fn set_budget(&mut self, marks: i32, work: i32) {
        self.budget_marks = marks;
        self.budget_work = work;
    }

    fn allocate(&self) -> i32 {
        if self.cpp <= 1.0 && self.budget_work >= WORK_FINE {
            1
        } else {
            0
        }
    }

    fn post(&mut self, dir: i32, quantity: f64) {
        if self.ledger.len() >= LEDGER_ROWS {
            return;
        }
        self.ledger.push(Row { t: self.t as i64, tier: 1, dir, quantity, price: self.cpp });
    }

    fn coarsen(&mut self) {
        let q = self.walk.norm();
        // the walk is not stepped while coarse: it is the bank; the kernel's CELLS read zero
        self.bank_t = self.t;
        self.state = 1;
        self.post(1, q);
    }

    fn refine(&mut self) {
        let target = self.t;
        while self.walk.frames() < target {
            self.walk.step();
        }
        self.t = self.walk.frames();
        self.state = 0;
        let q = self.walk.norm();
        self.post(2, q);
    }

    /// `w3_frame(n)`: returns `mark_count3`.
    pub fn frame(&mut self, n: i32) -> u32 {
        if self.state == 0 && self.allocate() == 0 {
            self.coarsen();
        } else if self.state == 1 && self.allocate() == 1 {
            self.refine();
        }
        let room = (FRAMES as i64 - self.t as i64).max(0);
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

    pub fn state(&self) -> i32 {
        self.state
    }

    pub fn norm(&self) -> f64 {
        if self.state == 0 {
            self.walk.norm()
        } else {
            1.0
        }
    }

    pub fn m2(&self, axis: usize) -> f64 {
        if self.state == 0 {
            self.walk.m2(axis)
        } else {
            (4.0 * if self.cycle { v3p() } else { v3() }) * ((self.t as f64) * (self.t as f64))
        }
    }

    pub fn reach(&self) -> i32 {
        if self.state == 0 {
            self.walk.reach()
        } else {
            2 * self.t as i32
        }
    }

    /// FNV-1a over the 8 388 608 bytes of CELLS3 (all zero while coarse).
    pub fn cells_digest(&self) -> u64 {
        if self.state == 0 {
            fnv(FNV0, &self.walk.cells_bytes())
        } else {
            fnv(FNV0, &vec![0u8; CELLS_BYTES])
        }
    }

    pub fn marks_bytes(&self) -> &[u8] {
        &self.marks
    }

    pub fn marks_digest(&self) -> u64 {
        fnv(FNV0, &self.marks)
    }

    pub fn mark_count(&self) -> u32 {
        self.mark_count as u32
    }

    pub fn ledger_count(&self) -> usize {
        self.ledger.len()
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

    fn alpha(rho: f64) -> u8 {
        let s = rho.sqrt();
        let m = if s < 1.0 { s } else { 1.0 };
        (m * 255.0) as u32 as u8
    }

    fn write_marks(&mut self) {
        self.marks.clear();
        self.mark_count = 0;
        let cap = self.budget_marks - 1;
        if self.state == 0 {
            for i in 0..(64usize * 64 * 64) {
                if self.mark_count >= cap {
                    break;
                }
                let c = self.walk.cell(i);
                let rho = ((c[0] * c[0] + c[1] * c[1]) + c[2] * c[2]) + c[3] * c[3];
                if rho != 0.0 {
                    let x = (i & 63) as i32 - 32;
                    let y = ((i >> 6) & 63) as i32 - 32;
                    let z = ((i >> 12) & 63) as i32 - 32;
                    let mut m = Instance::new(Kind::Box, [x as f32, y as f32, z as f32], [1.0, 1.0, 1.0]);
                    m.aux = [rho as f32, 0.0, 0.0];
                    m.rgba = [255, 255, 255, Self::alpha(rho)];
                    m.pack_as(&mut self.marks, false);
                    self.mark_count += 1;
                }
            }
        }
        // the holon, always, last
        let sz = [self.m2(0).sqrt() as f32, self.m2(1).sqrt() as f32, self.m2(2).sqrt() as f32];
        let mut h = Instance::new(Kind::Sphere, [0.0; 3], sz);
        h.aux = [self.reach() as f64 as f32, 0.0, 0.0];
        h.rgba = [255, 255, 255, 255];
        h.tag = 1;
        h.pin = true;
        h.pack_as(&mut self.marks, self.state == 1);
        self.mark_count += 1;
    }
}

impl Default for Kernel3 {
    fn default() -> Self {
        Self::new()
    }
}
