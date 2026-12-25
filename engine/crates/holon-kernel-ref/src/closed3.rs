//! The referee of the nucleus from the hadron's closed sets (`engine/kernel/briefs/NUCLEUS.md`). A word is three
//! colour places and a beat; its charge is the weak isospin plus the hypercharge of the five-bit word whose last bit
//! the walk forces (`lean/CIRISHolon/Forced.lean`, `wordOf`, `forcedBit`; `StraightLine.lean`, `isospin4`,
//! `hyper12`), where the kernel uses the closed form `6 b + 2 |n| - 6` (`forced_charge`). A set is three words and
//! closes when its empty places are the three places. A nucleus is a list of sets. S3's rows are `nucleus3::rows`.

use std::collections::BTreeSet;

use crate::nucleus3::{fnv_bytes, rows, Row, U_MEV};

/// The most nucleons a call builds.
pub const A_MAX: i32 = 512;

/// A word of the walk: which of its three colour places are filled, and its beat bit.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub struct Word {
    pub places: [bool; 3],
    pub beat: bool,
}

fn sg(b: bool) -> i32 {
    if b { 1 } else { -1 }
}

impl Word {
    /// State `i` of the sixteen, in `Forced.lean`'s order (`stateAt`); `None` outside them.
    pub fn at(i: i32) -> Option<Word> {
        (0..16).contains(&i).then(|| Word { places: [i & 1 != 0, i & 2 != 0, i & 4 != 0], beat: i & 8 != 0 })
    }
    /// The word's number in that order.
    pub fn number(&self) -> i32 {
        (0..16).find(|&i| Word::at(i) == Some(*self)).expect("one of the sixteen")
    }
    /// Six times the charge, as `T3 + Y` of the five-bit word: `12 Q = 3 isospin4 + hyper12`.
    pub fn charge6(&self) -> i32 {
        let odd = self.places.iter().filter(|p| **p).count() % 2 == 1;
        let w2 = !(self.beat ^ odd);
        let steps: i32 = self.places.iter().map(|p| sg(*p)).sum();
        let isospin4 = sg(self.beat) - sg(w2);
        let hyper12 = 3 * sg(self.beat) + 3 * sg(w2) + 2 * steps;
        let twelve = 3 * isospin4 + hyper12;
        assert_eq!(twelve % 2, 0);
        twelve / 2
    }
    /// A quark's colour: its one empty place. `None` for a word that is not a quark's.
    pub fn colour(&self) -> Option<usize> {
        let empty: Vec<usize> = (0..3).filter(|&c| !self.places[c]).collect();
        (empty.len() == 1).then(|| empty[0])
    }
}

/// The up word of a colour and the down word of a colour (`Forced.lean`, `up`, `down`).
pub fn up(c: usize) -> Word {
    Word { places: [c != 0, c != 1, c != 2], beat: true }
}
pub fn down(c: usize) -> Word {
    Word { places: [c != 0, c != 1, c != 2], beat: false }
}
/// The electron: no place filled, no beat.
pub const ELECTRON: Word = Word { places: [false; 3], beat: false };

/// Three words close when each is a quark's and the three colours are three.
pub fn closes(set: &[Word]) -> bool {
    let colours: BTreeSet<usize> = set.iter().filter_map(Word::colour).collect();
    set.len() == 3 && colours.len() == 3
}

/// The proton's set and the neutron's, as `Forced.lean`'s `squared_charge` lists them.
pub fn proton() -> [Word; 3] {
    [up(0), up(1), down(2)]
}
pub fn neutron() -> [Word; 3] {
    [up(0), down(1), down(2)]
}

/// The nucleus as its sets, or nothing outside the call's range.
pub fn nucleus(z: i32, a: i32) -> Option<Vec<[Word; 3]>> {
    if !(1..=A_MAX).contains(&a) || !(0..=a).contains(&z) {
        return None;
    }
    let sets: Vec<[Word; 3]> = (0..a).map(|i| if i < z { proton() } else { neutron() }).collect();
    sets.iter().all(|s| closes(s)).then_some(sets)
}

/// The count of a nucleus: its words over the proton's three (`WordCost.lean`, `count_when_no_share`).
pub fn count(z: i32, a: i32) -> Option<i32> {
    nucleus(z, a).map(|s| (3 * s.len() / proton().len()) as i32)
}

/// The kernel's 64 bytes at `$SET3`, as the referee holds them.
#[derive(Clone, Debug, Default)]
pub struct Closed3 {
    pub q6: i32,
    pub words: i32,
    pub leptons: i32,
    pub row: Option<usize>,
    pub refusals: i32,
    pub why: i32,
    pub over: f64,
    pub over_mev: f64,
}

impl Closed3 {
    pub fn init(&mut self) {
        *self = Closed3::default();
    }
    fn refuse(&mut self, code: i32, ret: i32) -> i32 {
        self.refusals += 1;
        self.why = code;
        ret
    }
    pub fn word(&mut self, w: i32) -> i32 {
        match Word::at(w) {
            Some(x) => x.charge6(),
            None => self.refuse(1, -99),
        }
    }
    pub fn close(&mut self, w: [i32; 3]) -> i32 {
        let set: Vec<Word> = w.iter().filter_map(|&i| Word::at(i)).collect();
        if !closes(&set) {
            return self.refuse(2, 0);
        }
        let (refusals, why) = (self.refusals, self.why);
        *self = Closed3 { q6: set.iter().map(Word::charge6).sum(), words: 3, refusals, why, ..Default::default() };
        1
    }
    pub fn nucleus(&mut self, z: i32, a: i32) -> i32 {
        let Some(sets) = nucleus(z, a) else { return self.refuse(3, 0) };
        self.q6 = sets.iter().flatten().map(Word::charge6).sum();
        self.words = sets.iter().flatten().count() as i32;
        // the electrons that bring the charge to nothing, taken one at a time
        let mut open = self.q6;
        self.leptons = 0;
        while open != 0 {
            open += ELECTRON.charge6();
            self.leptons += 1;
        }
        let table: Vec<Row> = rows();
        self.row = table.iter().position(|r| 6 * r.z == self.q6 && 3 * r.a == self.words);
        self.over = self.row.map_or(0.0, |k| table[k].mass_u - (self.words / 3) as f64);
        self.over_mev = if self.row.is_some() { self.over * U_MEV } else { 0.0 };
        1
    }
    pub fn mass(&self) -> f64 {
        self.words as f64 / 3.0
    }
    pub fn row_index(&self) -> i32 {
        self.row.map_or(-1, |k| k as i32)
    }
    pub fn bytes(&self) -> Vec<u8> {
        let mut b = vec![0u8; 64];
        for (o, v) in [(0, self.q6), (4, self.words), (8, self.leptons), (12, self.row_index() + 1), (16, self.refusals), (20, self.why)] {
            b[o..o + 4].copy_from_slice(&v.to_le_bytes());
        }
        b[32..40].copy_from_slice(&self.over.to_le_bytes());
        b[40..48].copy_from_slice(&self.over_mev.to_le_bytes());
        b
    }
    pub fn digest(&self) -> u64 {
        fnv_bytes(&self.bytes())
    }
}

/// A call of a script: its name, its arguments.
#[derive(Clone, Copy, Debug)]
pub enum Call {
    Word(i32),
    Close([i32; 3]),
    Nucleus(i32, i32),
}

/// The scripts of the brief's B7, each run from `c_init`.
pub fn scripts() -> Vec<(&'static str, Vec<Call>)> {
    let mut sets: Vec<Call> = Vec::with_capacity(4099);
    for i in 0..4096 {
        sets.push(Call::Close([i & 15, (i >> 4) & 15, i >> 8]));
    }
    sets.extend([Call::Close([16, 13, 3]), Call::Close([14, -1, 3]), Call::Close([14, 13, 19])]);
    vec![
        ("words", (-1..=16).map(Call::Word).collect()),
        ("sets", sets),
        ("ten", rows().iter().map(|r| Call::Nucleus(r.z, r.a)).collect()),
        ("more", [(0, 1), (1, 2), (2, 3), (8, 16), (8, 18), (92, 238), (512, 512)].map(|(z, a)| Call::Nucleus(z, a)).to_vec()),
        ("fence", [(0, 0), (-1, 1), (2, 1), (1, 513), (1, -4), (8, 16)].map(|(z, a)| Call::Nucleus(z, a)).to_vec()),
    ]
}

/// Run one call.
pub fn run(k: &mut Closed3, c: Call) -> i32 {
    match c {
        Call::Word(w) => k.word(w),
        Call::Close(w) => k.close(w),
        Call::Nucleus(z, a) => k.nucleus(z, a),
    }
}
