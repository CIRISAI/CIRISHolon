//! The referee of the reasoning tier's process (`engine/kernel/briefs/REASON.md`, part 4.2, R1 to R7).
//!
//! A chart of `k` numbers stepped by affine maps. In mode 0 the chart is three groups of `g`, a frame is
//! five maps, and at a frame's close the groups turn one place; three frames are a beat, fifteen
//! sub-steps. In mode 1 the maps are `P` free ones used in turn, with no turn. Every sum is in the order
//! written in the brief, one operation at a time, no fused multiply-add. The kernel's fragment
//! `src_rsn/9f_reason5.wat` returns these bits after every call.

/// The widest chart.
pub const KMAX: usize = 32;
/// The most maps.
pub const PMAX: usize = 32;

/// The process's whole state: R1's regions, in the kernel's order.
#[derive(Clone)]
pub struct Reason {
    pub law: i32,
    pub k: i32,
    pub p: i32,
    pub why: i32,
    pub t: i64,
    pub mode: i32,
    pub g: i32,
    pub n: i32,
    pub s: i32,
    pub refusals: i32,
    pub c: [f64; KMAX],
    pub c0: [f64; KMAX],
    /// `b[j][i]`, the offset for map `j`.
    pub b: Vec<[f64; KMAX]>,
    /// `e[v][i]`, the row byte `v` adds.
    pub e: Vec<[f64; KMAX]>,
    /// `a[j][i][m]`, the rate for map `j`.
    pub a: Vec<[[f64; KMAX]; KMAX]>,
    /// `w[v][m]`, the read-out.
    pub w: Vec<[f64; KMAX]>,
    pub w0: Vec<f64>,
    pub lg: Vec<f64>,
}

impl Default for Reason {
    fn default() -> Self {
        Self::new()
    }
}

impl Reason {
    /// The module as instantiated: every region zero, no law.
    pub fn new() -> Self {
        Reason {
            law: 0,
            k: 0,
            p: 0,
            why: 0,
            t: 0,
            mode: 0,
            g: 0,
            n: 0,
            s: 0,
            refusals: 0,
            c: [0.0; KMAX],
            c0: [0.0; KMAX],
            b: vec![[0.0; KMAX]; PMAX],
            e: vec![[0.0; KMAX]; 256],
            a: vec![[[0.0; KMAX]; KMAX]; PMAX],
            w: vec![[0.0; KMAX]; 256],
            w0: vec![0.0; 256],
            lg: vec![0.0; 256],
        }
    }

    fn refuse(&mut self, code: i32) {
        self.why = code;
        self.refusals = self.refusals.wrapping_add(1);
    }

    /// R2. Returns 1, or 0 on a refusal (codes 8, 2, 4 by the first that applies).
    pub fn r_law(&mut self, mode: i32, k: i32, p: i32, n: i32) -> i32 {
        if mode != 0 && mode != 1 {
            self.refuse(8);
            return 0;
        }
        let shape = (1..=KMAX as i32).contains(&k)
            && (1..=PMAX as i32).contains(&p)
            && (n == 1 || n == 5 || n == 15)
            && (mode == 1 || (p == 5 && k % 3 == 0));
        if !shape {
            self.refuse(2);
            return 0;
        }
        let (ku, pu) = (k as usize, p as usize);
        let mut fin = true;
        for i in 0..ku {
            fin &= self.c0[i].is_finite();
        }
        for j in 0..pu {
            for i in 0..ku {
                fin &= self.b[j][i].is_finite();
                for m in 0..ku {
                    fin &= self.a[j][i][m].is_finite();
                }
            }
        }
        for v in 0..256 {
            fin &= self.w0[v].is_finite();
            for i in 0..ku {
                fin &= self.e[v][i].is_finite();
                fin &= self.w[v][i].is_finite();
            }
        }
        if !fin {
            self.refuse(4);
            return 0;
        }
        self.mode = mode;
        self.k = k;
        self.p = p;
        self.n = n;
        self.g = if mode == 0 { k / 3 } else { 0 };
        self.law = 1;
        self.c = self.c0;
        self.t = 0;
        self.s = 0;
        1
    }

    /// R3.
    pub fn r_reset(&mut self) -> i32 {
        if self.law != 1 {
            self.refuse(1);
            return 0;
        }
        self.c = self.c0;
        self.t = 0;
        self.s = 0;
        1
    }

    /// R4. Returns `t`, or -1 on a refusal (codes 1, 3, 5, 6).
    pub fn r_step(&mut self, v: i32) -> i64 {
        if self.law != 1 {
            self.refuse(1);
            return -1;
        }
        if !(0..=255).contains(&v) {
            self.refuse(3);
            return -1;
        }
        if self.t == 1i64 << 62 {
            self.refuse(5);
            return -1;
        }
        let (k, g) = (self.k as usize, self.g as usize);
        let (c_was, s_was) = (self.c, self.s);
        for q in 0..self.n {
            let j = if self.mode == 0 { (self.s % 5) as usize } else { (self.s % self.p) as usize };
            let mut x = [0.0f64; KMAX];
            let mut fin = true;
            for i in 0..k {
                let mut acc = self.b[j][i];
                if q == 0 {
                    acc += self.e[v as usize][i];
                }
                for m in 0..k {
                    acc += self.a[j][i][m] * self.c[m];
                }
                fin &= acc.is_finite();
                x[i] = acc;
            }
            if !fin {
                self.c = c_was;
                self.s = s_was;
                self.refuse(6);
                return -1;
            }
            if self.mode == 0 && j == 4 {
                for i in 0..g {
                    self.c[g + i] = x[i];
                    self.c[2 * g + i] = x[g + i];
                    self.c[i] = x[2 * g + i];
                }
            } else {
                self.c[..k].copy_from_slice(&x[..k]);
            }
            self.s = (self.s + 1) % if self.mode == 0 { 15 } else { self.p };
        }
        self.t += 1;
        self.t
    }

    /// R5.
    pub fn r_set(&mut self, i: i32, x: f64) -> i32 {
        if self.law != 1 {
            self.refuse(1);
            return 0;
        }
        if !(0..self.k).contains(&i) || !x.is_finite() {
            self.refuse(7);
            return 0;
        }
        self.c[i as usize] = x;
        1
    }

    /// R6. Returns 256, or 0 on a refusal (codes 1, 9): a sum that is not finite leaves `lg` as it was.
    pub fn r_logits(&mut self) -> i32 {
        if self.law != 1 {
            self.refuse(1);
            return 0;
        }
        let k = self.k as usize;
        let mut x = [0.0f64; 256];
        let mut fin = true;
        for v in 0..256 {
            let mut acc = self.w0[v];
            for m in 0..k {
                acc += self.w[v][m] * self.c[m];
            }
            fin &= acc.is_finite();
            x[v] = acc;
        }
        if !fin {
            self.refuse(9);
            return 0;
        }
        self.lg.copy_from_slice(&x);
        256
    }

    /// R7: FNV-1a 64 over `t` (8 bytes), `s` (4) and `c[0 .. k - 1]` (8 each), little-endian.
    pub fn r_digest(&self) -> i64 {
        let mut h: u64 = 0xcbf2_9ce4_8422_2325;
        let mut eat = |bytes: &[u8]| {
            for &x in bytes {
                h ^= x as u64;
                h = h.wrapping_mul(0x0000_0100_0000_01b3);
            }
        };
        eat(&self.t.to_le_bytes());
        eat(&self.s.to_le_bytes());
        for i in 0..self.k.max(0) as usize {
            eat(&self.c[i].to_bits().to_le_bytes());
        }
        h as i64
    }

    /// R7: the last refusal's code, 0 with none.
    pub fn r_why(&self) -> i32 {
        self.why
    }

    /// FNV-1a 64 over the 256 logits last read, for the pins.
    pub fn lg_digest(&self) -> u64 {
        let mut h: u64 = 0xcbf2_9ce4_8422_2325;
        for v in 0..256 {
            for &x in &self.lg[v].to_bits().to_le_bytes() {
                h ^= x as u64;
                h = h.wrapping_mul(0x0000_0100_0000_01b3);
            }
        }
        h
    }
}

/// SplitMix64, the scripts' only source of numbers.
pub struct Mix(pub u64);

impl Mix {
    pub fn next(&mut self) -> u64 {
        self.0 = self.0.wrapping_add(0x9e37_79b9_7f4a_7c15);
        let mut z = self.0;
        z = (z ^ (z >> 30)).wrapping_mul(0xbf58_476d_1ce4_e5b9);
        z = (z ^ (z >> 27)).wrapping_mul(0x94d0_49bb_1331_11eb);
        z ^ (z >> 31)
    }
    /// A number in [-1, 1) with 53 bits.
    pub fn unit(&mut self) -> f64 {
        ((self.next() >> 11) as f64) * (1.0 / 9_007_199_254_740_992.0) * 2.0 - 1.0
    }
}

/// A script's tables: every used entry drawn in R1's order (`c0`, `b`, `E`, `A`, `W`, `w0`), the rate
/// scaled by `gain / k`: at gain 1 a long script stays finite.
pub fn fill(r: &mut Reason, seed: u64, k: usize, maps: usize, gain: f64) {
    let mut m = Mix(seed);
    for i in 0..k {
        r.c0[i] = m.unit();
    }
    for j in 0..maps {
        for i in 0..k {
            r.b[j][i] = m.unit();
        }
    }
    for v in 0..256 {
        for i in 0..k {
            r.e[v][i] = m.unit();
        }
    }
    let sc = gain / k as f64;
    for j in 0..maps {
        for i in 0..k {
            for q in 0..k {
                r.a[j][i][q] = m.unit() * sc;
            }
        }
    }
    for v in 0..256 {
        for i in 0..k {
            r.w[v][i] = m.unit();
        }
    }
    for v in 0..256 {
        r.w0[v] = m.unit();
    }
}

/// One call of a script.
#[derive(Clone, Copy, Debug, PartialEq)]
pub enum Op {
    Law(i32, i32, i32, i32),
    Reset,
    Step(i32),
    Set(i32, f64),
    Logits,
}

/// What a call leaves: its return, `why`, `refusals`, the digest, and the logits' digest.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub struct Row {
    pub ret: i64,
    pub why: i32,
    pub refusals: i32,
    pub digest: u64,
    pub lg: u64,
}

pub fn apply(r: &mut Reason, op: Op) -> Row {
    let ret = match op {
        Op::Law(mode, k, p, n) => r.r_law(mode, k, p, n) as i64,
        Op::Reset => r.r_reset() as i64,
        Op::Step(v) => r.r_step(v),
        Op::Set(i, x) => r.r_set(i, x) as i64,
        Op::Logits => r.r_logits() as i64,
    };
    Row { ret, why: r.why, refusals: r.refusals, digest: r.r_digest() as u64, lg: r.lg_digest() }
}

/// A named script: its tables' seed, their shape, and its calls.
pub struct Script {
    pub name: &'static str,
    pub seed: u64,
    pub k: usize,
    pub maps: usize,
    /// The rate's scale: 1.0, and 100.0 in the script that overflows a step.
    pub gain: f64,
    pub ops: Vec<Op>,
}

fn bytes(seed: u64, count: usize) -> Vec<i32> {
    let mut m = Mix(seed);
    (0..count).map(|_| (m.next() >> 56) as i32).collect()
}

/// The pinned scripts (`pinsrsn.json`): the beat at each `n`, free maps at periods 1, 5, 15 and 7, the
/// widest chart, a frame's hand-over, and every refusal.
pub fn scripts() -> Vec<Script> {
    let mut out = Vec::new();
    let run = |law: Op, seed: u64, count: usize| {
        let mut ops = vec![law];
        for (q, v) in bytes(seed, count).into_iter().enumerate() {
            ops.push(Op::Step(v));
            if q % 7 == 6 {
                ops.push(Op::Logits);
            }
        }
        ops.push(Op::Logits);
        ops
    };
    out.push(Script { name: "beat_n1", seed: 1, k: 12, maps: 5, gain: 1.0, ops: run(Op::Law(0, 12, 5, 1), 101, 64) });
    out.push(Script { name: "beat_n5", seed: 2, k: 12, maps: 5, gain: 1.0, ops: run(Op::Law(0, 12, 5, 5), 102, 48) });
    out.push(Script { name: "beat_n15", seed: 3, k: 12, maps: 5, gain: 1.0, ops: run(Op::Law(0, 12, 5, 15), 103, 32) });
    out.push(Script { name: "beat_k30", seed: 4, k: 30, maps: 5, gain: 1.0, ops: run(Op::Law(0, 30, 5, 1), 104, 48) });
    out.push(Script { name: "beat_k3", seed: 5, k: 3, maps: 5, gain: 1.0, ops: run(Op::Law(0, 3, 5, 1), 105, 48) });
    out.push(Script { name: "free_p1", seed: 6, k: 8, maps: 1, gain: 1.0, ops: run(Op::Law(1, 8, 1, 1), 106, 48) });
    out.push(Script { name: "free_p5", seed: 7, k: 8, maps: 5, gain: 1.0, ops: run(Op::Law(1, 8, 5, 1), 107, 48) });
    out.push(Script { name: "free_p15", seed: 8, k: 12, maps: 15, gain: 1.0, ops: run(Op::Law(1, 12, 15, 1), 108, 48) });
    out.push(Script { name: "free_p7_n5", seed: 9, k: 5, maps: 7, gain: 1.0, ops: run(Op::Law(1, 5, 7, 5), 109, 48) });
    out.push(Script { name: "free_k32_p32", seed: 10, k: 32, maps: 32, gain: 1.0, ops: run(Op::Law(1, 32, 32, 15), 110, 24) });
    {
        let mut ops = vec![Op::Law(0, 12, 5, 1)];
        let mut m = Mix(211);
        for (q, v) in bytes(111, 60).into_iter().enumerate() {
            ops.push(Op::Step(v));
            if q % 5 == 4 {
                for i in 0..12 {
                    ops.push(Op::Set(i, m.unit()));
                }
                ops.push(Op::Logits);
            }
            if q == 29 {
                ops.push(Op::Reset);
            }
        }
        out.push(Script { name: "frame_handover", seed: 11, k: 12, maps: 5, gain: 1.0, ops });
    }
    out.push(Script {
        name: "refusals",
        seed: 12,
        k: 12,
        maps: 5,
        gain: 100.0,
        ops: vec![
            Op::Reset,
            Op::Step(1),
            Op::Set(0, 1.0),
            Op::Logits,
            Op::Law(2, 12, 5, 1),
            Op::Law(-1, 12, 5, 1),
            Op::Law(0, 0, 5, 1),
            Op::Law(0, 33, 5, 1),
            Op::Law(0, 12, 0, 1),
            Op::Law(1, 12, 33, 1),
            Op::Law(0, 12, 5, 2),
            Op::Law(0, 12, 4, 1),
            Op::Law(0, 11, 5, 1),
            Op::Law(0, 12, 5, 1),
            Op::Step(-1),
            Op::Step(256),
            Op::Step(7),
            Op::Set(-1, 0.5),
            Op::Set(12, 0.5),
            Op::Set(3, f64::NAN),
            Op::Set(3, f64::INFINITY),
            Op::Set(3, 0.5),
            Op::Step(9),
            Op::Logits,
            Op::Set(0, 1.0e308),
            Op::Set(1, 1.0e308),
            Op::Step(9),
            Op::Step(9),
            Op::Reset,
            Op::Step(9),
            Op::Logits,
            Op::Set(0, 1.7e308),
            Op::Set(1, 1.7e308),
            Op::Set(2, 1.7e308),
            Op::Logits,
            Op::Reset,
            Op::Logits,
        ],
    });
    out
}
