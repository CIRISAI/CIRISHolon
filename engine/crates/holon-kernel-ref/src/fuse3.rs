//! The referee of the books of a fusion (`engine/kernel/briefs/FUSE.md`). A side of a reaction is a list of closed sets,
//! of the electrons that its atoms hold and of free words. Its four books are counted word by word: a set by closing, a
//! beat bit by the word's weak isospin and hypercharge in the forced generation (`lean/CIRISHolon/Forced.lean`,
//! `forced_is_generation`), a place by its colour. Its charge is the sum of its words' charges by `closed3`'s route.
//! The kernel uses closed forms on what S3c's nucleus gives; the two are one, bit for bit.

use crate::closed3::{closes, nucleus, Closed3, Word, ELECTRON};
use crate::nucleus3::{fnv_bytes, rows, U_MEV};

/// The most atoms or free words that a call lays.
pub const N_MAX: i32 = 4096;
/// The most words that a call leaves on a side.
pub const WORDS_MAX: i64 = 1 << 24;
/// The free neutrino's word, the lepton pair's upper member.
pub const NEUTRINO: i32 = 8;

/// `(4 T3, 12 Y)` of the sixteen words in `Forced.lean`'s order (`stateAt`), the generation that `forced_is_generation`
/// counts.
pub const GENERATION: [(i32, i32); 16] = [
    (-2, -6), (0, -8), (0, -8), (-2, 2), (0, -8), (-2, 2), (-2, 2), (0, 0),
    (2, -6), (0, 4), (0, 4), (2, 2), (0, 4), (2, 2), (2, 2), (0, 12),
];

/// A word's colour places: a quark's are the two colours that it does not have, any other word's are counted.
pub fn places_of(w: &Word) -> i32 {
    match w.colour() {
        Some(c) => (0..3).filter(|&x| x != c).count() as i32,
        None => w.places.iter().filter(|p| **p).count() as i32,
    }
}

/// A word's beat bit from its weak isospin and its hypercharge: `isospin4` is the beat's sign less the second weak
/// bit's, and `hyper12` less twice the places' signs is three times their sum (`StraightLine.lean`).
pub fn beat_of(w: &Word) -> i32 {
    let (isospin4, hyper12) = GENERATION[w.number() as usize];
    let signs = 2 * places_of(w) - 3;
    let twice = isospin4 + (hyper12 - 2 * signs) / 3;
    assert!(twice == 2 || twice == -2);
    (twice + 2) / 4
}

/// The four books of a side, and its charge in sixths.
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq)]
pub struct Books {
    pub sets: i32,
    pub words: i32,
    pub beats: i32,
    pub places: i32,
    pub charge6: i32,
}

impl Books {
    /// The first of the four that differs, 1 to 4, or 0.
    pub fn first_apart(&self, o: &Books) -> i32 {
        let (a, b) = ([self.sets, self.words, self.beats, self.places], [o.sets, o.words, o.beats, o.places]);
        (0..4).find(|&i| a[i] != b[i]).map_or(0, |i| i as i32 + 1)
    }
}

/// One side of a reaction.
#[derive(Clone, Debug, Default)]
pub struct Side {
    /// The closed sets of its atoms.
    pub sets: Vec<[Word; 3]>,
    /// The electrons that its atoms hold.
    pub bound: Vec<Word>,
    /// The words laid free.
    pub free: Vec<Word>,
    /// Each atom's row of S3, if it has one.
    pub atoms: Vec<Option<usize>>,
    /// What the declared masses leave over the count, u, in the calls' order.
    pub over: f64,
}

impl Side {
    pub fn words(&self) -> impl Iterator<Item = &Word> {
        self.sets.iter().flatten().chain(&self.bound).chain(&self.free)
    }
    pub fn books(&self) -> Books {
        let mut b = Books { sets: self.sets.iter().filter(|s| closes(&s[..])).count() as i32, ..Books::default() };
        for w in self.words() {
            b.words += 1;
            b.beats += beat_of(w);
            b.places += places_of(w);
            b.charge6 += w.charge6();
        }
        b
    }
    pub fn neutrinos(&self) -> i32 {
        self.free.iter().filter(|w| w.number() == NEUTRINO).count() as i32
    }
    pub fn without_row(&self) -> i32 {
        self.atoms.iter().filter(|r| r.is_none()).count() as i32
    }
}

/// The kernel's 128 bytes at `$FUSE3` as the referee holds them, and S3c's set beside them.
#[derive(Clone, Debug, Default)]
pub struct Fuse3 {
    pub side: [Side; 2],
    pub energy_u: f64,
    pub energy_mev: f64,
    pub closed: bool,
    pub refusals: i32,
    pub why: i32,
    pub set3: Closed3,
}

/// Every reading at once.
#[derive(Clone, Copy, Debug)]
pub struct View {
    pub books: [Books; 2],
    pub nuclei: [i32; 2],
    pub electrons: [i32; 2],
    pub apart: i32,
    pub neutrinos: i32,
    pub digest: u64,
}

impl Fuse3 {
    pub fn init(&mut self) {
        let set3 = self.set3.clone();
        *self = Fuse3 { set3, ..Fuse3::default() };
    }
    pub fn begin(&mut self) {
        let (refusals, why, set3) = (self.refusals, self.why, self.set3.clone());
        *self = Fuse3 { refusals, why, set3, ..Fuse3::default() };
    }
    fn refuse(&mut self, code: i32) -> i32 {
        self.refusals += 1;
        self.why = code;
        0
    }
    pub fn atom(&mut self, s: i32, z: i32, a: i32, n: i32) -> i32 {
        if self.closed {
            return self.refuse(6);
        }
        if s != 0 && s != 1 {
            return self.refuse(1);
        }
        let Some(sets) = nucleus(z, a) else { return self.refuse(2) };
        let held = self.side[s as usize].words().count() as i64;
        let electrons = vec![ELECTRON; z as usize];
        let one = (sets.iter().flatten().count() + electrons.len()) as i64;
        if !(1..=N_MAX).contains(&n) || held + n as i64 * one > WORDS_MAX {
            return self.refuse(4);
        }
        assert_eq!(self.set3.nucleus(z, a), 1);
        let side = &mut self.side[s as usize];
        for _ in 0..n {
            side.sets.extend_from_slice(&sets);
            side.bound.extend_from_slice(&electrons);
            side.atoms.push(self.set3.row);
        }
        if self.set3.row.is_some() {
            side.over += n as f64 * self.set3.over;
        }
        1
    }
    pub fn lepton(&mut self, s: i32, w: i32, n: i32) -> i32 {
        if self.closed {
            return self.refuse(6);
        }
        if s != 0 && s != 1 {
            return self.refuse(1);
        }
        // a word stands free with none of its places or with all three
        let Some(word) = Word::at(w).filter(|x| x.places == [x.places[0]; 3]) else { return self.refuse(3) };
        let held = self.side[s as usize].words().count() as i64;
        if !(1..=N_MAX).contains(&n) || held + n as i64 > WORDS_MAX {
            return self.refuse(4);
        }
        self.side[s as usize].free.extend((0..n).map(|_| word));
        1
    }
    pub fn close(&mut self) -> i32 {
        if self.closed {
            return self.refuse(6);
        }
        let b = [self.side[0].books(), self.side[1].books()];
        if b[0].words == 0 || b[1].words == 0 {
            return self.refuse(7);
        }
        let apart = b[0].first_apart(&b[1]);
        if apart != 0 {
            return self.refuse(50 + apart);
        }
        if self.side.iter().any(|s| s.without_row() != 0) {
            return self.refuse(8);
        }
        self.energy_u = self.side[0].over - self.side[1].over;
        self.energy_mev = self.energy_u * U_MEV;
        self.closed = true;
        1
    }
    /// The 128 bytes, from the books counted once.
    fn bytes(&self, b: &[Books; 2]) -> Vec<u8> {
        let mut out = Vec::with_capacity(128);
        for (s, k) in self.side.iter().zip(b) {
            for v in [k.sets, k.words, k.beats, k.places, s.atoms.len() as i32, s.bound.len() as i32, s.neutrinos(), s.without_row()] {
                out.extend_from_slice(&v.to_le_bytes());
            }
        }
        for v in [self.side[0].over, self.side[1].over, self.energy_u, self.energy_mev] {
            out.extend_from_slice(&v.to_le_bytes());
        }
        for v in [self.closed as i32, self.refusals, self.why] {
            out.extend_from_slice(&v.to_le_bytes());
        }
        out.resize(128, 0);
        out
    }
    pub fn view(&self) -> View {
        let books = [self.side[0].books(), self.side[1].books()];
        View {
            books,
            nuclei: [0, 1].map(|s| self.side[s].atoms.len() as i32),
            electrons: [0, 1].map(|s| self.side[s].bound.len() as i32),
            apart: books[0].first_apart(&books[1]),
            neutrinos: self.side[1].neutrinos() - self.side[0].neutrinos(),
            digest: fnv_bytes(&self.bytes(&books)),
        }
    }
}

/// A call of a script: its name, its arguments.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Call {
    Begin,
    Atom(i32, i32, i32, i32),
    Lepton(i32, i32, i32),
    Close,
}

/// What stands on one side of a reaction as it is written: atoms `(z, a, n)` and then free words `(w, n)`.
pub type Written = (Vec<(i32, i32, i32)>, Vec<(i32, i32)>);

/// A reaction from `f_begin` to `f_close`, what goes in first.
pub fn reaction(sides: [&Written; 2]) -> Vec<Call> {
    let mut c = vec![Call::Begin];
    for (s, (atoms, words)) in sides.iter().enumerate() {
        c.extend(atoms.iter().map(|&(z, a, n)| Call::Atom(s as i32, z, a, n)));
        c.extend(words.iter().map(|&(w, n)| Call::Lepton(s as i32, w, n)));
    }
    c.push(Call::Close);
    c
}

fn w(atoms: &[(i32, i32, i32)], words: &[(i32, i32)]) -> Written {
    (atoms.to_vec(), words.to_vec())
}

/// The ten reactions of the brief's first table and the two that follow them in `more`: name, in, out.
pub fn reactions() -> Vec<(&'static str, Written, Written)> {
    let (h, he, c) = ((1, 1, 1), (2, 4, 1), (6, 12, 1));
    vec![
        ("4 hydrogen-1 -> helium-4 + 2 neutrinos", w(&[(1, 1, 4)], &[]), w(&[he], &[(8, 2)])),
        ("4 hydrogen-1 + carbon-12 -> helium-4 + carbon-12 + 2 neutrinos", w(&[(1, 1, 4), c], &[]), w(&[he, c], &[(8, 2)])),
        ("3 helium-4 -> carbon-12", w(&[(2, 4, 3)], &[]), w(&[c], &[])),
        ("carbon-12 + helium-4 -> oxygen-16", w(&[c, he], &[]), w(&[(8, 16, 1)], &[])),
        ("lithium-7 + hydrogen-1 -> 2 helium-4", w(&[(3, 7, 1), h], &[]), w(&[(2, 4, 2)], &[])),
        ("boron-11 + hydrogen-1 -> 3 helium-4", w(&[(5, 11, 1), h], &[]), w(&[(2, 4, 3)], &[])),
        ("oxygen-16 + helium-4 -> neon-20", w(&[(8, 16, 1), he], &[]), w(&[(10, 20, 1)], &[])),
        ("2 carbon-12 -> neon-20 + helium-4", w(&[(6, 12, 2)], &[]), w(&[(10, 20, 1), he], &[])),
        ("fluorine-19 + hydrogen-1 -> oxygen-16 + helium-4", w(&[(9, 19, 1), h], &[]), w(&[(8, 16, 1), he], &[])),
        ("lithium-7 + helium-4 -> boron-11", w(&[(3, 7, 1), he], &[]), w(&[(5, 11, 1)], &[])),
        ("helium-4 + 2 neutrinos -> 4 hydrogen-1", w(&[he], &[(8, 2)]), w(&[(1, 1, 4)], &[])),
        ("helium-4 -> helium-4", w(&[he], &[]), w(&[he], &[])),
    ]
}

/// The six rows of the brief's second table, and four hydrogens to a helium and two words 7.
pub fn refused() -> Vec<(&'static str, Written, Written)> {
    let (four, he) = (w(&[(1, 1, 4)], &[]), (2, 4, 1));
    vec![
        ("4 hydrogen-1 -> helium-4", four.clone(), w(&[he], &[])),
        ("4 hydrogen-1 -> helium-4 + 2 positrons + 2 neutrinos", four.clone(), w(&[he], &[(15, 2), (8, 2)])),
        ("4 hydrogen-1 -> helium-4 + 2 electrons", four.clone(), w(&[he], &[(0, 2)])),
        ("4 hydrogen-1 -> helium-4 + 2 positrons", four.clone(), w(&[he], &[(15, 2)])),
        ("hydrogen-1 -> 2 positrons + 2 electrons", w(&[(1, 1, 1)], &[]), w(&[], &[(15, 2), (0, 2)])),
        ("2 helium-4 -> carbon-12", w(&[(2, 4, 2)], &[]), w(&[(6, 12, 1)], &[])),
        ("4 hydrogen-1 -> helium-4 + 2 words 7", four, w(&[he], &[(7, 2)])),
    ]
}

/// The three of `norow`, whose books are equal through an atom that S3 does not declare.
pub fn rowless() -> Vec<(&'static str, Written, Written)> {
    vec![
        ("2 hydrogen-1 -> (1, 2) + neutrino", w(&[(1, 1, 2)], &[]), w(&[(1, 2, 1)], &[(8, 1)])),
        ("beryllium-9 + helium-4 -> carbon-12 + (0, 1)", w(&[(4, 9, 1), (2, 4, 1)], &[]), w(&[(6, 12, 1), (0, 1, 1)], &[])),
        ("2 (1, 2) -> helium-4", w(&[(1, 2, 2)], &[]), w(&[(2, 4, 1)], &[])),
    ]
}

/// The scripts of the brief's F4, each run from `c_init` and `f_init`.
pub fn scripts() -> Vec<(&'static str, Vec<Call>)> {
    let lay = |list: &[(&'static str, Written, Written)]| list.iter().flat_map(|(_, i, o)| reaction([i, o])).collect::<Vec<Call>>();
    let all = reactions();
    let table = rows();
    let mut pairs = Vec::with_capacity(2750);
    for (k, x) in table.iter().enumerate() {
        for y in &table[k..] {
            for to in &table {
                pairs.extend(reaction([&w(&[(x.z, x.a, 1), (y.z, y.a, 1)], &[]), &w(&[(to.z, to.a, 1)], &[])]));
            }
        }
    }
    let mut fence = lay(&refused());
    fence.extend([Call::Begin, Call::Atom(0, 1, 1, 1), Call::Close, Call::Begin, Call::Atom(1, 1, 1, 1), Call::Close]);
    fence.extend([Call::Begin, Call::Close, Call::Begin]);
    fence.extend([Call::Atom(2, 1, 1, 1), Call::Atom(-1, 1, 1, 1)]);
    fence.extend([(2, 1), (1, 513), (-1, 1), (1, 0)].map(|(z, a)| Call::Atom(0, z, a, 1)));
    fence.extend([0, -3, 4097].map(|n| Call::Atom(0, 1, 1, n)));
    fence.extend([Call::Atom(0, 512, 512, 4096); 3]);
    fence.extend([Call::Lepton(0, 0, 1), Call::Lepton(1, 0, 1)]);
    fence.push(Call::Begin);
    fence.extend([-1, 16, 14, 6, 1, 9].map(|x| Call::Lepton(0, x, 1)));
    fence.push(Call::Lepton(0, 8, 0));
    fence.extend(lay(&all[..1]));
    fence.extend([Call::Atom(0, 1, 1, 1), Call::Lepton(1, 8, 1), Call::Close]);
    fence.extend(lay(&all[..1]));
    vec![("sun", lay(&all[..4])), ("more", lay(&all[4..])), ("pairs", pairs), ("norow", lay(&rowless())), ("fence", fence)]
}

/// Run one call; `f_begin` returns nothing.
pub fn run(k: &mut Fuse3, c: Call) -> Option<i32> {
    match c {
        Call::Begin => {
            k.begin();
            None
        }
        Call::Atom(s, z, a, n) => Some(k.atom(s, z, a, n)),
        Call::Lepton(s, w, n) => Some(k.lepton(s, w, n)),
        Call::Close => Some(k.close()),
    }
}
