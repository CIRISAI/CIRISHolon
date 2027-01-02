//! The referee of the crew's walk (`engine/kernel/briefs/CREW.md`, part 4): one to six walkers as one state, moved by
//! the two operations of `kernel_walkers_simd.wasm` that the host calls, `nw_shift` and `nw_collide`.
//!
//! - [`Memory`] holds the bytes from `0xa00000` on, at the addresses the kernel uses. [`Memory::nw_shift`] and
//!   [`Memory::nw_collide`] are `src_contact_simd/walkers.wat`'s on plain doubles: each f64x2 instruction is the f64 one
//!   on each lane, in the text's order, so a zero has the kernel's sign.
//! - [`Law`], [`law_of_words`], [`matrix`] and [`rule_blocks`] are the arithmetic of the tables and their bytes.
//! - [`Crew`] is what comes in. [`Crew::lay`] lays it in a memory and gives a [`Run`], which lists the calls of a beat,
//!   out and back, and plays them.
//! - [`scripts`] are S1 to S9, [`pins`] their digests and [`rule_digest`] the digest of the rule.
//!
//! Part 4 is read as follows where its words leave a choice:
//!
//! 1. **The angle on the way back.** Part 4 gives the last walker on relative places the angle `-K_a w` and names no
//!    way. With `inv = 1` the kernel exchanges the two sources and leaves the phase, so the call that undoes a hop has
//!    the angle `+K_a w`. That is the angle here, because a beat back returns the start.
//! 2. **The passes on the way back** run in the order of the way out, first to second, and so do a field's runs.
//! 3. **An operation** is one call of the kernel, so a field's calls have pins of their own.
//! 4. **A sign changed** turns the sign of a zero too, so a mirror's entry has the imaginary part `-0` for `0`.
//! 5. **The digest of the rule** takes the numbers of electrons one after another, each with its `N + 1` lists of marks.

use crate::goldworm::sha256;
use std::f64::consts::PI;
use std::ops::Range;

/// A complex number, real then imaginary.
pub type Z = [f64; 2];

// ------------------------------------------------------- the kernel's arithmetic (src_relational_simd/00_memory_simd.wat)

#[inline(always)]
fn add(a: Z, b: Z) -> Z {
    [a[0] + b[0], a[1] + b[1]]
}

#[inline(always)]
fn sub(a: Z, b: Z) -> Z {
    [a[0] - b[0], a[1] - b[1]]
}

#[inline(always)]
fn neg(a: Z) -> Z {
    [-a[0], -a[1]]
}

/// `$half`.
#[inline(always)]
fn half(a: Z) -> Z {
    [a[0] * 0.5, a[1] * 0.5]
}

/// `$times_i`: the lanes exchanged, then times `(-1, 1)`.
#[inline(always)]
fn times_i(a: Z) -> Z {
    [a[1] * -1.0, a[0] * 1.0]
}

/// `$conj`.
#[inline(always)]
fn conj(a: Z) -> Z {
    [a[0] * 1.0, a[1] * -1.0]
}

/// `$cmul`, which is part 4's product of `a` and then `b`.
#[inline(always)]
fn cmul(a: Z, b: Z) -> Z {
    let t = times_i(a);
    [a[0] * b[0] + t[0] * b[1], a[1] * b[0] + t[1] * b[1]]
}

/// `$cis`: the cosine and the sine of `x`.
pub fn cis(x: f64) -> Z {
    let n = (x * 0.63661977236758134308).round_ties_even();
    let r = (x - n * 1.57079632673412561417) - n * 6.07710050650619224932e-11;
    let q = n as i32 & 3;
    let u = r * r;
    let (mut c, mut s) = (1.0, 1.0);
    for k in (1..=12).rev() {
        let d = f64::from(k << 1);
        c = 1.0 - (u * c) / (d * (d - 1.0));
        s = 1.0 - (u * s) / (d * (d + 1.0));
    }
    let mut v = [c, r * s];
    if q & 1 != 0 {
        v = times_i(v);
    }
    if q & 2 != 0 {
        v = neg(v);
    }
    v
}

// ------------------------------------------------------- the memory and the two operations (src_contact_simd/walkers.wat)

/// The two counters the workers wait on, where [`Memory`] begins.
pub const COUNTERS: u32 = 0xa00000;
/// The first worker's scratch.
pub const SCRATCH: u32 = 0xa01000;
/// The tables.
pub const TABLES: u32 = 0xa04000;

/// The arguments of `nw_shift`, by the names of part 4, in the kernel's order.
#[derive(Clone, Copy, Debug, PartialEq)]
pub struct Shift {
    pub src: u32,
    pub dst: u32,
    pub first: u32,
    pub last: u32,
    pub stride: u32,
    pub side: u32,
    pub axis: u32,
    pub lo: u32,
    pub hi: u32,
    pub inv: u32,
    pub bytes: u32,
    pub spin: u32,
    pub relative: u32,
    pub angle: f64,
}

/// The arguments of `nw_collide`, by the names of part 4, in the kernel's order.
#[derive(Clone, Copy, Debug, PartialEq)]
pub struct Collide {
    pub src: u32,
    pub first: u32,
    pub last: u32,
    pub bytes: u32,
    pub groups: u32,
    pub index: u32,
    pub scratch: u32,
}

/// One call of the kernel.
#[derive(Clone, Copy, Debug, PartialEq)]
pub enum Call {
    Shift(Shift),
    Collide(Collide),
}

/// The kernel's memory from [`COUNTERS`] on. An address is the kernel's own, and 32-bit sums go round as its do.
pub struct Memory(Vec<u8>);

impl Memory {
    fn slot(a: u32) -> usize {
        (a - COUNTERS) as usize
    }

    /// The bytes of a range of addresses.
    pub fn bytes(&self, at: &Range<usize>) -> &[u8] {
        &self.0[at.start - COUNTERS as usize..at.end - COUNTERS as usize]
    }

    #[inline(always)]
    pub fn word(&self, a: u32) -> u32 {
        u32::from_le_bytes(self.0[Self::slot(a)..][..4].try_into().unwrap())
    }

    pub fn set_word(&mut self, a: u32, w: u32) {
        self.0[Self::slot(a)..][..4].copy_from_slice(&w.to_le_bytes());
    }

    #[inline(always)]
    pub fn load(&self, a: u32) -> Z {
        let b: [u8; 16] = self.0[Self::slot(a)..][..16].try_into().unwrap();
        let [x, y] = [&b[..8], &b[8..]].map(|half| f64::from_le_bytes(half.try_into().unwrap()));
        [x, y]
    }

    #[inline(always)]
    pub fn store(&mut self, a: u32, v: Z) {
        let b = &mut self.0[Self::slot(a)..][..16];
        b[..8].copy_from_slice(&v[0].to_le_bytes());
        b[8..].copy_from_slice(&v[1].to_le_bytes());
    }

    /// `$pair_spin` (`contact.wat`, line 53): one walker's spin at the place `out`, from its two sources `p` and `m`.
    #[allow(clippy::too_many_arguments)]
    #[inline(always)]
    fn pair_spin(&mut self, p: u32, m: u32, out: u32, d: u32, a: u32, fp: Z, fm: Z) {
        let mut u = self.load(p);
        let mut v = self.load(m.wrapping_add(d));
        if a == 2 {
            self.store(out, cmul(u, fp));
            self.store(out.wrapping_add(d), cmul(v, fm));
            return;
        }
        let mut b = self.load(p.wrapping_add(d));
        let c = self.load(m);
        if a != 0 {
            b = neg(times_i(b));
            v = neg(times_i(v));
        }
        u = cmul(half(add(u, b)), fp);
        v = cmul(half(sub(c, v)), fm);
        self.store(out, add(u, v));
        b = sub(u, v);
        if a != 0 {
            b = times_i(b);
        }
        self.store(out.wrapping_add(d), b);
    }

    /// `nw_shift`: one walker's hop along one axis, from the state at `src` to the state at `dst`.
    pub fn nw_shift(&mut self, a: &Shift) {
        let phase = if a.angle != 0.0 { cis(a.angle) } else { [1.0, 0.0] };
        let back = a.stride.wrapping_mul(a.lo).wrapping_mul(a.bytes);
        let ahead = a.stride.wrapping_mul(a.hi).wrapping_mul(a.bytes);
        let period = a.stride.wrapping_mul(a.side).wrapping_mul(a.bytes);
        for i in a.first..a.last {
            let out = i.wrapping_mul(a.bytes);
            let (mut p, mut m);
            if a.relative != 0 {
                // the last walker's hop moves every relative place the other way
                p = a.src.wrapping_add(out);
                m = p;
                let mut s = a.stride;
                for _ in 1..a.relative {
                    let coord = (i / s) % a.side;
                    let k = s.wrapping_mul(a.bytes);
                    let over = if coord.wrapping_add(a.lo) >= a.side { a.side } else { 0 };
                    let under = if coord < a.hi { a.side } else { 0 };
                    p = p.wrapping_add(k.wrapping_mul(a.lo.wrapping_sub(over)));
                    m = m.wrapping_sub(k.wrapping_mul(a.hi.wrapping_sub(under)));
                    s = s.wrapping_mul(a.side.wrapping_mul(a.side.wrapping_mul(a.side)));
                }
            } else {
                let coord = (i / a.stride) % a.side;
                p = a.src.wrapping_add(out.wrapping_sub(back));
                m = a.src.wrapping_add(out.wrapping_add(ahead));
                if coord < a.lo {
                    p = p.wrapping_add(period);
                }
                if coord.wrapping_add(a.hi) >= a.side {
                    m = m.wrapping_sub(period);
                }
            }
            if a.inv != 0 {
                std::mem::swap(&mut p, &mut m);
            }
            let to = a.dst.wrapping_add(out);
            let mut k = 0;
            loop {
                let (p, m, to) = (p.wrapping_add(k), m.wrapping_add(k), to.wrapping_add(k));
                self.pair_spin(p, m, to, a.spin, a.axis, phase, conj(phase));
                k += 16;
                k += k & a.spin;
                if k >= a.bytes {
                    break;
                }
            }
        }
    }

    /// `nw_collide`: at each place, each set its group word names is turned by its record, the lowest byte first.
    pub fn nw_collide(&mut self, a: &Collide) {
        for i in a.first..a.last {
            let mut set = self.word(a.groups.wrapping_add(i << 2));
            let base = a.src.wrapping_add(i.wrapping_mul(a.bytes));
            while set != 0 {
                let mut p = self.word(a.index.wrapping_add((set & 255) << 2));
                let row = self.word(p);
                p = p.wrapping_add(16);
                let mut k = 0;
                loop {
                    let mut sum = [0.0, 0.0];
                    let end = p.wrapping_add(row);
                    loop {
                        let amplitude = self.load(base.wrapping_add(self.word(p)));
                        sum = add(sum, cmul(amplitude, self.load(p.wrapping_add(16))));
                        p = p.wrapping_add(32);
                        if p >= end {
                            break;
                        }
                    }
                    self.store(a.scratch.wrapping_add(k), sum);
                    k += 16;
                    if k >= a.bytes {
                        break;
                    }
                }
                while k != 0 {
                    k -= 16;
                    let v = self.load(a.scratch.wrapping_add(k));
                    self.store(base.wrapping_add(k), v);
                }
                set >>= 8;
            }
        }
    }
}

// ------------------------------------------------------- the words and their law

/// The beat's fifteen hops, an axis and a weight, five a frame.
#[rustfmt::skip]
pub const HOPS: [(usize, u32); 15] = [
    (0, 1), (1, 1), (2, 2), (1, 1), (0, 1),
    (1, 1), (2, 1), (0, 2), (2, 1), (1, 1),
    (2, 1), (0, 1), (1, 2), (0, 1), (2, 1),
];

/// The cosine of a read.
pub const C: f64 = 0.9986295347545738;
/// The sine of a read.
pub const S: f64 = 0.052335956242943835;
/// The double nearest to `1/√3`.
pub const R: f64 = 0.5773502691896257;

/// A word's five bits: the steps of frames 0, 1 and 2, the beat, and the second weak bit.
pub type Word = [u8; 5];
pub const ELECTRON: Word = [0, 0, 0, 0, 1];
pub const NEUTRINO: Word = [0, 0, 0, 1, 0];

pub fn up(colour: usize) -> Word {
    let mut w = [1, 1, 1, 1, 0];
    w[colour] = 0;
    w
}

pub fn down(colour: usize) -> Word {
    let mut w = [1, 1, 1, 0, 1];
    w[colour] = 0;
    w
}

/// A word with every bit turned over.
pub fn anti(w: Word) -> Word {
    w.map(|b| 1 - b)
}

/// How a word is read in a frame: `1`, `0` or `-1`.
pub fn read_in(w: Word, frame: usize) -> i32 {
    let count = |b: u8| if b == 1 { 1 } else { -1 };
    (count(w[3]) + count(w[frame])) / 2
}

/// A turn, a cosine and a sine, for each walker's read and for each pair's meeting. The pairs of walkers `k < l` come in
/// order of `k` and then of `l`.
#[derive(Clone, Debug, PartialEq)]
pub struct Law {
    pub reads: Vec<Z>,
    pub meets: Vec<Z>,
}

impl Law {
    /// The place in `meets` of the pair `k < l` of `walkers`, all counted from 0.
    pub fn pair(walkers: usize, k: usize, l: usize) -> usize {
        k * (2 * walkers - k - 1) / 2 + l - k - 1
    }

    fn same(&self, other: &Law) -> bool {
        let bits = |l: &Law| l.reads.iter().chain(&l.meets).flatten().map(|x| x.to_bits()).collect::<Vec<_>>();
        bits(self) == bits(other)
    }
}

/// The law of the words: three laws, one a frame.
pub fn law_of_words(words: &[Word]) -> Vec<Law> {
    let turn = |r: i32| if r == 0 { [1.0, 0.0] } else { [C, f64::from(r) * S] };
    (0..3)
        .map(|f| {
            let r: Vec<i32> = words.iter().map(|&w| read_in(w, f)).collect();
            let pairs = (0..r.len()).flat_map(|k| (k + 1..r.len()).map(move |l| (k, l)));
            Law { reads: r.iter().map(|&r| turn(r)).collect(), meets: pairs.map(|(k, l)| turn(r[k] * r[l])).collect() }
        })
        .collect()
}

// ------------------------------------------------------- the tables

/// The matrix of the walkers `set`, in rising order and the first the high bit, rows then columns.
pub fn matrix(law: &Law, marks: &[bool], set: &[usize]) -> Vec<Z> {
    let (n, d) = (set.len(), 1usize << set.len());
    // the half of the line for a sign
    let halves = [R, -R].map(|k| {
        [[[(1.0 + k) * 0.5, 0.0], [k * 0.5, -k * 0.5]], [[k * 0.5, k * 0.5], [(1.0 - k) * 0.5, 0.0]]]
    });
    let bit = |x: usize, t: usize| x >> (n - 1 - t) & 1;
    let mut out = vec![[0.0, 0.0]; d * d];
    for e in 0..d {
        let sign = |t: usize| if bit(e, t) == 0 { 1.0 } else { -1.0 };
        let mut z = [1.0, 0.0];
        for t in 0..n {
            let [c, s] = law.reads[set[t]];
            let m = if marks[set[t]] { -1.0 } else { 1.0 };
            z = cmul(z, [c, -m * sign(t) * s]);
        }
        for k in 0..n {
            for l in k + 1..n {
                let [c, s] = law.meets[Law::pair(marks.len(), set[k], set[l])];
                z = cmul(z, [c, -sign(k) * sign(l) * s]);
            }
        }
        for i in 0..d {
            for j in 0..d {
                let mut v = z;
                for t in 0..n {
                    v = cmul(v, halves[bit(e, t)][bit(i, t)][bit(j, t)]);
                }
                out[d * i + j] = add(out[d * i + j], v);
            }
        }
    }
    out
}

/// The bytes of an index: 256 words.
const INDEX: usize = 1024;

/// The bit of walker `k`, counted from 0, in a set's byte and in a lane.
fn bit_of(walkers: usize, k: usize) -> usize {
    1 << (walkers - 1 - k)
}

/// Adds the record of the walkers `set` with the matrix `m`, or with its mirror on the way back.
fn record(bytes: &mut Vec<u8>, walkers: usize, set: &[usize], m: &[Z], back: bool) {
    fn word(bytes: &mut Vec<u8>, w: usize) {
        bytes.extend_from_slice(&(w as u32).to_le_bytes());
        bytes.extend_from_slice(&[0; 12]);
    }
    let d = 1usize << set.len();
    // each walker's bit in a lane, and in a row or a column of the matrix
    let bits: Vec<(usize, usize)> = set.iter().enumerate().map(|(t, &k)| (bit_of(walkers, k), d >> (t + 1))).collect();
    word(bytes, 32 * d);
    for lane in 0..1usize << walkers {
        let i: usize = bits.iter().filter(|b| lane & b.0 != 0).map(|b| b.1).sum();
        for j in 0..d {
            let from = bits.iter().fold(lane, |x, b| if j & b.1 != 0 { x | b.0 } else { x & !b.0 });
            word(bytes, 16 * from);
            let [re, im] = if back { m[d * j + i] } else { m[d * i + j] };
            bytes.extend_from_slice(&re.to_le_bytes());
            bytes.extend_from_slice(&(if back { -im } else { im }).to_le_bytes());
        }
    }
}

/// Adds two indices, out and back, and then for each entry its record out and its record back. An entry is its word of
/// the index, its walkers and its matrix. Gives the address of the index for the way out.
fn table(bytes: &mut Vec<u8>, walkers: usize, entries: impl Iterator<Item = (usize, Vec<usize>, Vec<Z>)>) -> u32 {
    let at = bytes.len();
    bytes.resize(at + 2 * INDEX, 0);
    for (word, set, m) in entries {
        for back in [false, true] {
            let here = TABLES + bytes.len() as u32;
            bytes[at + INDEX * usize::from(back) + 4 * word..][..4].copy_from_slice(&here.to_le_bytes());
            record(bytes, walkers, &set, &m, back);
        }
    }
    TABLES + at as u32
}

/// The rule's blocks as they stand from [`TABLES`] on, and the address of the block each of the fifteen hops takes.
pub fn rule_blocks(laws: &[Law], marks: &[Vec<bool>]) -> (Vec<u8>, Vec<u32>) {
    let mut bytes = Vec::new();
    let mut made: Vec<(&Law, &Vec<bool>, u32)> = Vec::new();
    let hops = (0..15).map(|h| {
        let (law, marks) = (&laws[h * laws.len() / 15], &marks[h * marks.len() / 15]);
        if let Some(block) = made.iter().find(|b| b.0.same(law) && b.1 == marks) {
            return block.2;
        }
        let n = marks.len();
        let sets = (1..1usize << n).map(|byte| {
            let set: Vec<usize> = (0..n).filter(|&k| byte & bit_of(n, k) != 0).collect();
            let m = matrix(law, marks, &set);
            (byte, set, m)
        });
        let at = table(&mut bytes, n, sets);
        made.push((law, marks, at));
        at
    });
    let hops = hops.collect();
    (bytes, hops)
}

// ------------------------------------------------------- the crew and its run

/// The places of one run of a field's tables.
const RUN: usize = 255;

/// What comes in.
#[derive(Clone, Debug)]
pub struct Crew {
    /// One law for the beat, three, one a frame, or fifteen, one a hop.
    pub laws: Vec<Law>,
    /// A mark for each walker: one list for the run, or fifteen, one a hop.
    pub marks: Vec<Vec<bool>>,
    /// The side of the box.
    pub box_side: usize,
    /// One parity class of the box is held, and its side is half the box's.
    pub class: bool,
    /// The places are taken from the last walker's, at this total momentum.
    pub momentum: Option<[f64; 3]>,
    /// For each hop, each walker and each new place a 2 by 2 matrix, rows then columns.
    pub field: Option<Vec<[Z; 4]>>,
}

/// Why a crew is not laid (part 4, "Refusals"). The kernel's digest is read by the pin writer.
#[derive(Clone, Copy, Debug, PartialEq)]
pub enum Refusal {
    Walkers,
    OddSide,
    FieldOnRelative,
    Count,
    Turn,
    Memory,
}

impl Crew {
    /// A crew of words under the law of the words, with one list of marks, on every place of a box.
    pub fn of(words: &[Word], marks: &[bool], box_side: usize) -> Crew {
        Crew { laws: law_of_words(words), marks: vec![marks.to_vec()], box_side, class: false, momentum: None, field: None }
    }

    /// The same crew on one parity class of its box.
    pub fn on_class(self) -> Crew {
        Crew { class: true, ..self }
    }

    /// The same crew on places taken from the last walker, at the total momentum `k`.
    pub fn relative(self, k: [f64; 3]) -> Crew {
        Crew { momentum: Some(k), ..self }
    }

    pub fn walkers(&self) -> usize {
        self.marks.first().map_or(0, Vec::len)
    }

    /// The side held.
    pub fn side(&self) -> usize {
        self.box_side >> usize::from(self.class)
    }

    fn refusal(&self) -> Option<Refusal> {
        let n = self.walkers();
        let whole = |t: &Z| (t[0] * t[0] + t[1] * t[1] - 1.0).abs() <= 1e-15;
        if !(1..=6).contains(&n) {
            Some(Refusal::Walkers)
        } else if self.class && self.box_side % 2 == 1 {
            Some(Refusal::OddSide)
        } else if self.field.is_some() && self.momentum.is_some() {
            Some(Refusal::FieldOnRelative)
        } else if ![1, 3, 15].contains(&self.laws.len()) || ![1, 15].contains(&self.marks.len()) {
            Some(Refusal::Count)
        } else if !self.laws.iter().all(|l| l.reads.iter().chain(&l.meets).all(whole)) {
            Some(Refusal::Turn)
        } else {
            None
        }
    }

    /// The crew in a memory of its own: its tables, its groups and two states of zeros.
    pub fn lay(&self) -> Result<Run, Refusal> {
        if let Some(why) = self.refusal() {
            return Err(why);
        }
        let (n, side) = (self.walkers(), self.side());
        let (one, digits) = (side.pow(3), n - usize::from(self.momentum.is_some()));
        // the size of both states alone, before any table is made
        let size = (16u128 << n) * (one as u128).pow(digits as u32);
        if 2 * size > 1 << 32 {
            return Err(Refusal::Memory);
        }
        let (places, size) = (one.pow(digits as u32), size as usize);
        let (mut tables, rule) = rule_blocks(&self.laws, &self.marks);

        // the links' tables: for each hop, each walker and each run of places
        let runs = if self.field.is_some() { one.div_ceil(RUN) } else { 0 };
        let mut links = Vec::new();
        for (at, here) in self.field.iter().flat_map(|f| f.chunks(one)).enumerate() {
            for run in here.chunks(RUN) {
                let entries = run.iter().enumerate().map(|(s, m)| (1 + s, vec![at % n], m.to_vec()));
                links.push(table(&mut tables, n, entries));
            }
        }

        // the groups: the rule's passes, then each walker's runs
        let place = |i: usize, j: usize| if j < digits { i / one.pow(j as u32) % one } else { 0 };
        let passes = n.div_ceil(4);
        let mut groups: Vec<u32> = Vec::new();
        for pass in 0..passes {
            groups.extend((0..places).map(|i| {
                let mut sets: Vec<(usize, u32)> = Vec::new();
                for j in 0..n {
                    let bit = bit_of(n, j) as u32;
                    match sets.iter_mut().find(|set| set.0 == place(i, j)) {
                        Some(set) => set.1 |= bit,
                        None => sets.push((place(i, j), bit)),
                    }
                }
                sets.iter().skip(4 * pass).take(4).fold(0, |word, set| word << 8 | set.1)
            }));
        }
        for j in 0..n {
            for run in 0..runs {
                let word = |s: usize| if s / RUN == run { 1 + s - RUN * run } else { 0 };
                groups.extend((0..places).map(|i| word(place(i, j)) as u32));
            }
        }

        let round = |at: usize| at.next_multiple_of(64);
        let start = TABLES as usize;
        let tables_at = start..start + tables.len();
        let groups_at = round(tables_at.end)..round(tables_at.end) + 4 * groups.len();
        let state = round(groups_at.end);
        if (state + 2 * size) as u64 > 1 << 32 {
            return Err(Refusal::Memory);
        }
        let mut memory = Memory(vec![0; state + 2 * size - COUNTERS as usize]);
        memory.0[Memory::slot(TABLES)..][..tables.len()].copy_from_slice(&tables);
        for (i, &word) in groups.iter().enumerate() {
            memory.set_word((groups_at.start + 4 * i) as u32, word);
        }
        Ok(Run {
            memory,
            tables: tables_at,
            groups: groups_at,
            states: [state, state + size],
            size,
            now: 0,
            walkers: n,
            side,
            places,
            class: self.class,
            momentum: self.momentum,
            rule,
            links,
            passes,
            runs,
        })
    }
}

/// A crew laid in a memory. One of its two states holds the crew, and the two change names at each shift.
pub struct Run {
    pub memory: Memory,
    /// The addresses of the tables, from [`TABLES`] to the end of the last record.
    pub tables: Range<usize>,
    /// The addresses of the groups.
    pub groups: Range<usize>,
    states: [usize; 2],
    size: usize,
    now: usize,
    walkers: usize,
    side: usize,
    places: usize,
    class: bool,
    momentum: Option<[f64; 3]>,
    rule: Vec<u32>,
    links: Vec<u32>,
    passes: usize,
    runs: usize,
}

impl Run {
    /// The bytes of the state that holds the crew.
    pub fn state(&self) -> &[u8] {
        let at = self.states[self.now];
        self.memory.bytes(&(at..at + self.size))
    }

    /// The crew's amplitudes, in the order of part 4's index.
    pub fn amplitudes(&self) -> Vec<Z> {
        let at = self.states[self.now] as u32;
        (0..self.size as u32 / 16).map(|i| self.memory.load(at + 16 * i)).collect()
    }

    /// Writes the amplitudes that `of` gives for each index.
    pub fn set(&mut self, mut of: impl FnMut(usize) -> Z) {
        let at = self.states[self.now] as u32;
        for i in 0..self.size / 16 {
            self.memory.store(at + 16 * i as u32, of(i));
        }
    }

    /// The calls of a beat from the state that holds the crew now: for each of the fifteen hops its calls, in order.
    pub fn beat(&self, back: bool) -> Vec<Vec<Call>> {
        let n = self.walkers;
        let (mut now, mut turned) = (self.now, [0u32; 3]);
        let mut beat = Vec::with_capacity(15);
        for at in 0..15 {
            let h = if back { 14 - at } else { at };
            let (axis, weight) = HOPS[h];
            let (lo, hi) = match (self.class, weight) {
                (false, _) => (weight, weight),
                (true, 2) => (1, 1),
                (true, _) => (turned[axis], 1 - turned[axis]),
            };
            let mut calls = Vec::new();
            if back {
                self.rule_calls(&mut calls, h, now, back);
            }
            for turn in 0..n {
                let j = if back { n - 1 - turn } else { turn };
                if back {
                    self.link_calls(&mut calls, h, j, now, back);
                }
                let (mut stride, mut relative, mut angle) = (self.side.pow(3 * j as u32 + axis as u32), 0, 0.0);
                if let (Some(k), true) = (self.momentum, j == n - 1) {
                    (stride, relative) = (self.side.pow(axis as u32), n as u32);
                    // the kernel leaves the phase with `inv`, so the way back turns the angle over
                    angle = if back { k[axis] } else { -k[axis] } * f64::from(weight);
                }
                calls.push(Call::Shift(Shift {
                    src: self.states[now] as u32,
                    dst: self.states[now ^ 1] as u32,
                    first: 0,
                    last: self.places as u32,
                    stride: stride as u32,
                    side: self.side as u32,
                    axis: axis as u32,
                    lo,
                    hi,
                    inv: u32::from(back),
                    bytes: 16 << n,
                    spin: 16 * bit_of(n, j) as u32,
                    relative,
                    angle,
                }));
                now ^= 1;
                if !back {
                    self.link_calls(&mut calls, h, j, now, back);
                }
            }
            if !back {
                self.rule_calls(&mut calls, h, now, back);
            }
            if weight == 1 {
                turned[axis] ^= 1;
            }
            beat.push(calls);
        }
        beat
    }

    fn rule_calls(&self, calls: &mut Vec<Call>, h: usize, now: usize, back: bool) {
        calls.extend((0..self.passes).map(|pass| self.collide(now, pass, self.rule[h], back)));
    }

    fn link_calls(&self, calls: &mut Vec<Call>, h: usize, j: usize, now: usize, back: bool) {
        let (runs, groups) = (self.runs, self.passes + j * self.runs);
        let tables = (h * self.walkers + j) * runs;
        calls.extend((0..runs).map(|run| self.collide(now, groups + run, self.links[tables + run], back)));
    }

    /// The call with the `list`-th list of group words and the table at `index`.
    fn collide(&self, now: usize, list: usize, index: u32, back: bool) -> Call {
        Call::Collide(Collide {
            src: self.states[now] as u32,
            first: 0,
            last: self.places as u32,
            bytes: 16 << self.walkers,
            groups: (self.groups.start + 4 * self.places * list) as u32,
            index: index + if back { INDEX as u32 } else { 0 },
            scratch: SCRATCH,
        })
    }

    /// Plays one call. After a shift the other state holds the crew.
    pub fn play(&mut self, call: &Call) {
        match call {
            Call::Shift(a) => {
                self.memory.nw_shift(a);
                self.now ^= 1;
            }
            Call::Collide(a) => self.memory.nw_collide(a),
        }
    }
}

// ------------------------------------------------------- the scripts and their pins

/// The generator `x <- (1103515245 x + 12345) mod 2^31`, from its seed.
pub struct Steps(pub u64);

impl Steps {
    /// One step, and the number it reaches.
    pub fn step(&mut self) -> u64 {
        self.0 = (1103515245 * self.0 + 12345) % (1 << 31);
        self.0
    }

    /// One step, as a share of `2^31`.
    pub fn share(&mut self) -> f64 {
        self.step() as f64 / 2147483648.0
    }

    /// One double of a start.
    pub fn double(&mut self) -> f64 {
        self.share() - 0.5
    }

    /// One turn of a field.
    pub fn turn(&mut self) -> Z {
        let t = self.share();
        let n = 1.0 + t * t;
        [(1.0 - t * t) / n, (t + t) / n]
    }
}

/// The matrix of a link along `axis` that turns one half of its spin line by `plus` and the other by `minus`.
pub fn link(axis: usize, plus: Z, minus: Z) -> [Z; 4] {
    let (u, v) = (half(add(plus, minus)), half(sub(plus, minus)));
    match axis {
        0 => [u, v, v, u],
        1 => [u, [v[1], -v[0]], [-v[1], v[0]], u],
        _ => [plus, [0.0, 0.0], [0.0, 0.0], minus],
    }
}

/// A script of part 4: a crew and the seed of its start.
pub struct Script {
    pub name: &'static str,
    pub crew: Crew,
    pub seed: u64,
}

/// S1 to S9.
pub fn scripts() -> Vec<Script> {
    let of = |words: &[Word], marks: &[u8], side| Crew::of(words, &marks.iter().map(|&m| m == 1).collect::<Vec<_>>(), side);
    let (electron, neutrino, positron) = (ELECTRON, NEUTRINO, anti(ELECTRON));

    let mut in_field = of(&[electron, positron], &[0, 1], 3);
    let mut turns = Steps(102);
    let field = HOPS.iter().flat_map(|&(axis, _)| [axis; 2 * 27]).map(|axis| {
        let plus = turns.turn();
        link(axis, plus, turns.turn())
    });
    in_field.field = Some(field.collect());

    let mut by_hop = of(&[electron, electron], &[0, 0], 3);
    by_hop.laws = (0..15).map(|h| by_hop.laws[h / 5].clone()).collect();
    by_hop.laws[7].reads[0] = [0.8, 0.6];
    by_hop.laws[7].meets[0] = [0.6, -0.8];
    let mut marks = Steps(109);
    by_hop.marks = (0..15).map(|_| (0..2).map(|_| marks.step() >= 1 << 30).collect()).collect();

    let k = [1.0, 2.0, 3.0].map(|n| 2.0 * PI * n / 6.0);
    let script = |name, crew, seed| Script { name, crew, seed };
    vec![
        script("S1", of(&[electron], &[1], 3), 11),
        script("S2", in_field, 12),
        script("S3", of(&[electron; 2], &[1, 1], 6).on_class(), 13),
        script("S4", of(&[up(0), up(1), down(2)], &[0, 1, 0], 3), 14),
        script("S5", of(&[electron, up(1), down(1)], &[1, 0, 1], 6).on_class().relative(k), 15),
        script("S6", of(&[electron, up(0), down(0), neutrino], &[0, 1, 1, 0], 2), 16),
        script("S7", of(&[positron, up(0), up(1), down(2), electron], &[0, 1, 0, 0, 1], 4).on_class(), 17),
        script("S8", six_words().on_class().relative([0.0; 3]), 18),
        script("S9", by_hop, 19),
    ]
}

/// The crew of six that ends the digest of the rule and plays S8, on a box of side 4.
fn six_words() -> Crew {
    let words = [up(0), up(1), down(2), ELECTRON, NEUTRINO, anti(ELECTRON)];
    Crew::of(&words, &[false, true, false, true, false, true], 4)
}

/// A script's digests: of its tables, its groups, its start, and its state after every operation, or for five and six
/// walkers after every hop, out and back.
pub struct Pins {
    pub name: &'static str,
    pub tables: String,
    pub groups: String,
    pub start: String,
    pub out: Vec<String>,
    pub back: Vec<String>,
}

/// Runs a script, one beat out and one back.
pub fn pins(script: &Script) -> Pins {
    let mut run = script.crew.lay().expect("a script is a crew that part 4 takes");
    let mut doubles = Steps(script.seed);
    run.set(|_| [doubles.double(), doubles.double()]);
    let (tables, groups) = (sha256(run.memory.bytes(&run.tables)), sha256(run.memory.bytes(&run.groups)));
    let start = sha256(run.state());
    let [out, back] = [false, true].map(|back| {
        let mut read = Vec::new();
        for hop in run.beat(back) {
            for call in &hop {
                run.play(call);
                if run.walkers < 5 {
                    read.push(sha256(run.state()));
                }
            }
            if run.walkers >= 5 {
                read.push(sha256(run.state()));
            }
        }
        read
    });
    Pins { name: script.name, tables, groups, start, out, back }
}

/// The digest of the rule: one over the blocks of each crew of part 4's list, each built as if alone.
pub fn rule_digest() -> String {
    let mut all = Vec::new();
    for n in 1..=6 {
        let laws = law_of_words(&vec![ELECTRON; n]);
        for marked in 0..=n {
            // no mark for 0, then the first walker's, the second's and on
            let marks = (1..=n).map(|k| k == marked).collect();
            all.extend(rule_blocks(&laws, &[marks]).0);
        }
    }
    let six = six_words();
    all.extend(rule_blocks(&six.laws, &six.marks).0);
    sha256(&all)
}
