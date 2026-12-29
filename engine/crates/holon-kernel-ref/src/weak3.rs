//! The referee of the nucleus's weak side (`engine/kernel/briefs/WEAK.md`): which words of a nucleon the weak force
//! turns, with which hand, what a turned nucleon is, and how fast the neutron falls. A word is `closed3::Word`. Its
//! filled places are the axes along which its corner's momentum is `π`. The read beside a corner carries the beat's
//! rate from hop to hop, by the rule for the rate of a product; B2 lays the beat out once for each hop. A state of
//! three words is the list of the arrangements it holds. The masses, the u and the radii are `nucleus3`'s.
//!
//! The kernel equals this file by bits at every record. Each order and each word of state that the brief leaves open
//! is fixed here.
//!
//! **The f64 orders.** Products and quotients go from left to right. A square is `x·x` and a cube `(x·x)·x`, formed
//! before it is used. A constant is the f64 nearest to the brief's decimal, and `π` and `ln 2` are the f64 nearest to
//! them. `m_e` is `u_mev/1822.888486`.
//!
//! 1. The neutron: `q_mev = (m_n − m_H)·u_mev`, `end = (q_mev/m_e) + 1`.
//! 2. A mirror: `e² = α·ħc`; `R = √(5/3)·radius_fm`, the root taken of the f64 quotient;
//!    `q_mev = (((1.2·(Z' − 1))·e²)/R) − ((m_n − m_H)·u_mev)`; `end = (q_mev/m_e) − 1`.
//! 3. A point of the sum: `P = √((end·end) − 1)`, `h = P/2000`, `p = i·h`, `E = √(1 + (p·p))`, `d = end − E`,
//!    `x = (((((−way·2)·π)·α)·Z)·E)/p`.
//! 4. Its term, with `w` 4 or 2: an electron's is `(((w·(p·p))·(d·d))·x)/(1 − e^(−x))`, a positron's is
//!    `((((w·(p·p))·(d·d))·(−x))·e^(x))/(1 − e^(x))`. The terms are added from `i = 1` up, and `f = sum·(h/3)`.
//! 5. The exponential: `t = y/1024` and `s = 1`; for `k` from 12 down to 1, `s = 1 + ((t·s)/k)`; then `s = s·s` ten
//!    times.
//! 6. The rate: `g = G_F·((m_e/1000)·(m_e/1000))`, `rate = (((g·g)·m_e)/((2·((π·π)·π))·ħ))·f`. The neutron's is
//!    that times `(F² + 3G²)/N²`, one quotient of two whole numbers. `life = 1/rate` and `ft = (ln 2·life)·f` take
//!    the rate with that factor in it.
//!
//! **The words of state.**
//!
//! 7. `read`, `beat`, `hand` and `weak` are those of the last corner that a taken call read. `w_read`, `w_act`,
//!    `w_turn`, `w_set`, `w_hands` and `w_neutron` lay them. A turn reads the word's own corner first, and the
//!    complementary corner after it where the first is not weak. `h(14)·h(0)` reads from left to right, so the
//!    corner of word 0 stands after `w_hands`. A refused `w_act` leaves the four as they stood.
//! 8. `w_neutron` does not write `row`. The last mirror's stays.
//! 9. A refused `w_turn` returns −1. In the script `sets` the word `i` runs inside the set `z`.

use std::array::from_fn;
use std::collections::BTreeMap;
use std::f64::consts::{LN_2, PI};

use crate::closed3::{closes, neutron, proton, Word};
use crate::nucleus3::{fnv_bytes, rows, Row, M_N, U_MEV};

/// Fermi's constant, GeV⁻². Declared.
pub const G_F: f64 = 1.1663788e-5;
/// Light's coupling. Declared.
pub const ALPHA: f64 = 7.2973525693e-3;
/// Planck's constant over `2π`, MeV s.
pub const HBAR: f64 = 6.582119569e-22;
/// The same times light's speed, MeV fm.
pub const HBAR_C: f64 = 197.3269804;
/// Electron masses in a u. Declared.
pub const ELECTRONS_IN_U: f64 = 1822.888486;
/// The steps of the sum over the momentum.
pub const STEPS: i32 = 2000;
/// The bytes of `$WEAK`.
pub const BYTES: usize = 192;

/// The beat's fifteen hops in the order they are taken, each an axis and a weight.
pub const HOPS: [(usize, i32); 15] = [
    (0, 1), (1, 1), (2, 2), (1, 1), (0, 1),
    (1, 1), (2, 1), (0, 2), (2, 1), (1, 1),
    (2, 1), (0, 1), (1, 2), (0, 1), (2, 1),
];

/// A turn of the walker's two-part state, or a rate of one: a quaternion of whole numbers, the number and its parts.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
struct Turn {
    number: i32,
    part: [i32; 3],
}

fn meet(u: [i32; 3], v: [i32; 3]) -> i32 {
    u[0] * v[0] + u[1] * v[1] + u[2] * v[2]
}

impl Turn {
    const NOTHING: Turn = Turn { number: 0, part: [0; 3] };

    /// `q` quarter turns about an axis.
    fn quarters(axis: usize, q: i32) -> Turn {
        let (number, side) = [(1, 0), (0, 1), (-1, 0), (0, -1)][(q & 3) as usize];
        Turn { number, part: from_fn(|a| if a == axis { side } else { 0 }) }
    }
    /// This one taken after `first`: the product.
    fn after(self, first: Turn) -> Turn {
        let (a, u, b, v) = (self.number, self.part, first.number, first.part);
        let across = |k: usize| u[(k + 1) % 3] * v[(k + 2) % 3] - u[(k + 2) % 3] * v[(k + 1) % 3];
        Turn { number: a * b - meet(u, v), part: from_fn(|k| a * v[k] + b * u[k] + across(k)) }
    }
    /// The turn the other way round.
    fn back(self) -> Turn {
        Turn { number: self.number, part: self.part.map(|p| -p) }
    }
    /// This one and `m` of another added.
    fn plus(self, m: i32, o: Turn) -> Turn {
        Turn { number: self.number + m * o.number, part: from_fn(|k| self.part[k] + m * o.part[k]) }
    }
}

/// What stands beside a corner (B2): the reader's whole number, the beat's own sign, the hand, and 1 where the weak
/// force acts. All four are 0 before the first read.
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq)]
pub struct Corner {
    pub read: i32,
    pub beat: i32,
    pub hand: i32,
    pub weak: i32,
}

/// The read beside the corner that a word's places name. B2 adds `J_x·r` over the axes, so the beat's three rates go
/// along here as their sum. A hop's own rate is its weight times the hop a quarter turn on. After every hop the
/// reader adds colour's axis (1, 1, 1), carried back through the beat so far.
pub fn corner(w: Word) -> Corner {
    const COLOUR: Turn = Turn { number: 0, part: [1; 3] };
    let mut beat = Turn::quarters(0, 0);
    let (mut rate, mut reader) = (Turn::NOTHING, Turn::NOTHING);
    for (axis, weight) in HOPS {
        let q = weight * i32::from(w.places[axis]);
        let hop = Turn::quarters(axis, q);
        rate = hop.after(rate).plus(weight, Turn::quarters(axis, q + 1).after(beat));
        beat = hop.after(beat);
        reader = reader.plus(1, beat.back().after(COLOUR).after(beat));
    }
    assert!(beat.number.abs() == 1 && beat.part == [0; 3], "the beat at a corner is 1 or −1");
    let twice = meet(rate.part, reader.part);
    assert_eq!(twice % 2, 0, "the read is whole");
    let read = twice / 2;
    Corner {
        read,
        beat: beat.number,
        hand: if read > 0 { 1 } else { -1 },
        weak: i32::from(read * beat.number > 0),
    }
}

/// The word with its beat turned: what the weak force does.
fn act(w: Word) -> Word {
    Word { beat: !w.beat, ..w }
}

/// The antiparticle of a word: all four bits turned, so its corner is the complementary one.
fn anti(w: Word) -> Word {
    Word { places: w.places.map(|p| !p), beat: !w.beat }
}

/// The weak corner of a word, and whether it is the word's own. Where it is not, it is the antiparticle's.
fn weak_corner(w: Word) -> (Corner, bool) {
    let own = corner(w);
    if own.weak == 1 {
        return (own, true);
    }
    let other = corner(anti(w));
    assert_eq!(other.weak, 1, "one of two complementary corners is weak");
    (other, false)
}

/// The word with the half that stands at its weak corner turned (B3), and that corner.
pub fn turn(w: Word) -> (Word, Corner) {
    let (seen, own) = weak_corner(w);
    (if own { act(w) } else { anti(act(anti(w))) }, seen)
}

/// The hand of the half that turns (B6), and its corner. A half that stands as the antiparticle counts the other way.
pub fn half_hand(w: Word) -> (i32, Corner) {
    let (seen, own) = weak_corner(w);
    (if own { seen.hand } else { -seen.hand }, seen)
}

/// The set that stands after a turn (B4): its words by number, its charge in sixths, the charge that left, and its
/// kind, 1 a proton, 0 a neutron and −1 neither.
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq)]
pub struct Set {
    pub words: [i32; 3],
    pub q6: i32,
    pub gone6: i32,
    pub kind: i32,
}

/// The proton's set (`z` 1) or the neutron's (`z` 0) with its word `i` turned, and the corner that turned it.
pub fn turned_set(z: i32, i: usize) -> (Set, Corner) {
    let before = if z == 1 { proton() } else { neutron() };
    let mut after = before;
    let (word, seen) = turn(before[i]);
    after[i] = word;
    assert!(closes(&after), "a turn keeps the colour, so the set closes");
    let charge = |set: [Word; 3]| set.iter().map(Word::charge6).sum::<i32>();
    let q6 = charge(after);
    let kind = match after.iter().filter(|w| w.beat).count() {
        2 => 1,
        1 => 0,
        _ => -1,
    };
    (Set { words: after.map(|w| w.number()), q6, gone6: charge(before) - q6, kind }, seen)
}

/// A word of a nucleon as the strengths see it: its kind, 0 an up and 1 a down, and its spin, 0 up and 1 down.
pub type One = (usize, usize);
/// A state of three words: the whole number at each arrangement that it holds.
pub type State = BTreeMap<[One; 3], i32>;

/// The state of a nucleon of spin up whose odd word is of kind `odd` (B5). The odd word stands at each place in turn
/// with its spin up. The other two differ in kind and in spin, and change sign when either is exchanged.
pub fn nucleon(odd: usize) -> State {
    const PAIRS: [(usize, usize, i32); 2] = [(0, 1, 1), (1, 0, -1)];
    let mut state = State::new();
    for t in 0..3 {
        let (a, b) = [(1, 2), (0, 2), (0, 1)][t];
        for (ka, kb, c) in PAIRS {
            for (sa, sb, d) in PAIRS {
                let mut term = [(odd, 0); 3];
                term[a] = (ka, sa);
                term[b] = (kb, sb);
                *state.entry(term).or_insert(0) += c * d;
            }
        }
    }
    state
}

/// 1 for a word of spin up and −1 for one of spin down.
fn sign(spin: usize) -> i32 {
    [1, -1][spin]
}

fn norm(s: &State) -> i32 {
    s.values().map(|v| v * v).sum()
}

/// The top of a nucleon's moment, over `3N`: each word's charge in thirds times the sign of its spin.
fn moment(s: &State) -> i32 {
    let word = |&(kind, spin): &One| [2, -1][kind] * sign(spin);
    s.iter().map(|(ones, v)| v * v * ones.iter().map(word).sum::<i32>()).sum()
}

/// The strengths of a nucleon's turn (B5): the top without a spin read, the top with one, the state's norm, and the
/// tops of the proton's moment and the neutron's.
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq)]
pub struct Strengths {
    pub f: i32,
    pub g: i32,
    pub n: i32,
    pub mu_p: i32,
    pub mu_n: i32,
}

/// The neutron with each of its downs in turn made an up, met with the proton.
pub fn strengths() -> Strengths {
    let (p, n) = (nucleon(0), nucleon(1));
    let mut s = Strengths { f: 0, g: 0, n: norm(&p), mu_p: moment(&p), mu_n: moment(&n) };
    for (ones, v) in &n {
        for i in (0..3).filter(|&i| ones[i].0 == 1) {
            let mut turned = *ones;
            turned[i].0 = 0;
            let met = v * p.get(&turned).copied().unwrap_or(0);
            s.f += met;
            s.g += met * sign(ones[i].1);
        }
    }
    s
}

/// How the electron and the antineutrino leave (B6): `same`, 1 where the quark's hand is the electron's and −1 where
/// it is the other, then the tops of `a`, `A` and `B` over their one bottom `D`.
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq)]
pub struct Hands {
    pub same: i32,
    pub tops: [i32; 3],
    pub bottom: i32,
}

/// The up quark's word 14 against the electron's word 0, and the last corner read.
pub fn hands(s: &Strengths) -> (Hands, Corner) {
    let word = |i: i32| Word::at(i).expect("one of the sixteen");
    let (quark, _) = half_hand(word(14));
    let (electron, seen) = half_hand(word(0));
    let same = quark * electron;
    assert!(s.f % 6 == 0 && s.g % 6 == 0, "both strengths are whole sixes");
    let (f, g) = (s.f / 6, -same * s.g / 6);
    let tops = [f * f - g * g, -2 * g * (g + f), 2 * g * (g - f)];
    (Hands { same, tops, bottom: f * f + 3 * g * g }, seen)
}

/// The electron's mass, MeV.
pub fn electron_mev() -> f64 {
    U_MEV / ELECTRONS_IN_U
}

/// What the neutron weighs over hydrogen-1, MeV.
fn neutron_over_hydrogen() -> f64 {
    (M_N - rows()[0].mass_u) * U_MEV
}

/// The exponential at a `y` of 0 or under (B7). It is 0 under −700.
pub fn exp(y: f64) -> f64 {
    if y < -700.0 {
        return 0.0;
    }
    let t = y / 1024.0;
    let mut s = 1.0;
    for k in (1..=12).rev() {
        s = 1.0 + t * s / f64::from(k);
    }
    for _ in 0..10 {
        s = s * s;
    }
    s
}

/// The sum `f` (B7) over the momentum that the electron or the positron takes, with light's pull of the charge `z`
/// that is left. `end` is its most energy with its mass, in its mass. `way` is −1 for an electron and 1 for a
/// positron. Both ends of the sum are 0.
pub fn sum_f(end: f64, z: i32, way: i32) -> f64 {
    let top = (end * end - 1.0).sqrt();
    let h = top / f64::from(STEPS);
    let mut sum = 0.0;
    for i in 1..STEPS {
        let p = f64::from(i) * h;
        let e = (1.0 + p * p).sqrt();
        let d = end - e;
        let x = f64::from(-way) * 2.0 * PI * ALPHA * f64::from(z) * e / p;
        let w = if i % 2 == 1 { 4.0 } else { 2.0 };
        let open = w * (p * p) * (d * d);
        sum += if way < 0 { open * x / (1.0 - exp(-x)) } else { open * -x * exp(x) / (1.0 - exp(x)) };
    }
    sum * (h / 3.0)
}

/// The rate of a turn of strength 1 without its spin part, a second.
fn rate(f: f64) -> f64 {
    let m_e = electron_mev();
    let gev = m_e / 1000.0;
    let g = G_F * (gev * gev);
    g * g * m_e / (2.0 * (PI * PI * PI) * HBAR) * f
}

/// What a fall gives up and how fast it goes (B7).
#[derive(Clone, Copy, Debug, Default, PartialEq)]
pub struct Fall {
    /// The energy, MeV.
    pub q_mev: f64,
    /// The most energy of the electron or the positron with its mass, in its mass.
    pub end: f64,
    /// The sum over its momentum.
    pub f: f64,
    /// The rate, a second.
    pub rate: f64,
    /// The life, s.
    pub life: f64,
    /// `ln 2` times the life times the sum, s.
    pub ft: f64,
}

/// The neutron's fall, with the strengths of its turn.
pub fn neutron_fall(s: &Strengths) -> Fall {
    let q_mev = neutron_over_hydrogen();
    let end = q_mev / electron_mev() + 1.0;
    let f = sum_f(end, 1, -1);
    let rate = rate(f) * (f64::from(s.f * s.f + 3 * s.g * s.g) / f64::from(s.n * s.n));
    let life = 1.0 / rate;
    Fall { q_mev, end, f, rate, life, ft: LN_2 * life * f }
}

/// S3's row `k` where it has a mirror here: one neutron more than its protons, and more than one proton.
pub fn mirror_row(k: i32) -> Option<Row> {
    let row = usize::try_from(k).ok().and_then(|k| rows().get(k).copied())?;
    (row.a == 2 * row.z + 1 && row.z > 1).then_some(row)
}

/// The fall of a row's mirror to that row: the way, 1 with a positron and 0 by capture alone, and what it gives up. A
/// mirror's rate wants its spin, so its rate, its life and its `ft` are 0.
pub fn mirror_fall(row: &Row) -> (i32, Fall) {
    let z = row.z + 1;
    let m_e = electron_mev();
    let radius = (5.0f64 / 3.0).sqrt() * row.radius_fm;
    let light = ALPHA * HBAR_C;
    let q_mev = 1.2 * f64::from(z - 1) * light / radius - neutron_over_hydrogen();
    if q_mev <= 2.0 * m_e {
        return (0, Fall { q_mev, ..Fall::default() });
    }
    let end = q_mev / m_e - 1.0;
    (1, Fall { q_mev, end, f: sum_f(end, z - 1, 1), ..Fall::default() })
}

/// The kernel's 192 bytes at `$WEAK`, as the referee holds them.
#[derive(Clone, Debug, Default)]
pub struct Weak3 {
    pub corner: Corner,
    pub set: Set,
    pub strengths: Strengths,
    pub hands: Hands,
    pub row: i32,
    pub way: i32,
    pub refusals: i32,
    pub why: i32,
    pub fall: Fall,
}

impl Weak3 {
    pub fn init(&mut self) {
        *self = Weak3::default();
    }
    fn refuse(&mut self, code: i32, ret: i32) -> i32 {
        self.refusals += 1;
        self.why = code;
        ret
    }
    pub fn read(&mut self, w: i32) -> i32 {
        let Some(word) = Word::at(w) else { return self.refuse(1, -999) };
        self.corner = corner(word);
        self.corner.read
    }
    pub fn act(&mut self, w: i32) -> i32 {
        let Some(word) = Word::at(w) else { return self.refuse(1, -1) };
        let seen = corner(word);
        if seen.weak == 0 {
            return self.refuse(2, -1);
        }
        self.corner = seen;
        act(word).number()
    }
    pub fn turn(&mut self, w: i32) -> i32 {
        let Some(word) = Word::at(w) else { return self.refuse(1, -1) };
        let (turned, seen) = turn(word);
        self.corner = seen;
        turned.number()
    }
    pub fn set(&mut self, z: i32, i: i32) -> i32 {
        if !(0..=1).contains(&z) || !(0..=2).contains(&i) {
            return self.refuse(3, -1);
        }
        (self.set, self.corner) = turned_set(z, i as usize);
        i32::from(self.set.kind != -1)
    }
    pub fn strengths(&mut self) -> i32 {
        self.strengths = strengths();
        1
    }
    pub fn hands(&mut self) -> i32 {
        self.strengths();
        (self.hands, self.corner) = hands(&self.strengths);
        1
    }
    pub fn neutron(&mut self) -> i32 {
        self.hands();
        self.way = -1;
        self.fall = neutron_fall(&self.strengths);
        1
    }
    pub fn mirror(&mut self, k: i32) -> i32 {
        let Some(row) = mirror_row(k) else { return self.refuse(4, 0) };
        self.row = k;
        (self.way, self.fall) = mirror_fall(&row);
        1
    }

    /// The 24 whole numbers, in the order of B1's table.
    pub fn numbers(&self) -> [i32; 24] {
        let Corner { read, beat, hand, weak } = self.corner;
        let Set { words: [w0, w1, w2], q6, gone6, kind } = self.set;
        let Strengths { f, g, n, mu_p, mu_n } = self.strengths;
        let Hands { same, tops: [a, big_a, big_b], bottom } = self.hands;
        [
            read, beat, hand, weak, w0, w1, w2, q6, gone6, kind, f, g, n, mu_p, mu_n, same, a, big_a, big_b, bottom,
            self.row, self.way, self.refusals, self.why,
        ]
    }
    /// The six f64, in the order of B1's table.
    pub fn values(&self) -> [f64; 6] {
        let Fall { q_mev, end, f, rate, life, ft } = self.fall;
        [q_mev, end, f, rate, life, ft]
    }
    pub fn num(&self, i: i32) -> i32 {
        usize::try_from(i).ok().and_then(|i| self.numbers().get(i).copied()).unwrap_or(0)
    }
    pub fn val(&self, i: i32) -> f64 {
        usize::try_from(i).ok().and_then(|i| self.values().get(i).copied()).unwrap_or(0.0)
    }
    pub fn bytes(&self) -> Vec<u8> {
        let mut b: Vec<u8> = self.numbers().iter().flat_map(|v| v.to_le_bytes()).collect();
        b.extend(self.values().iter().flat_map(|v| v.to_le_bytes()));
        b.resize(BYTES, 0);
        b
    }
    pub fn digest(&self) -> u64 {
        fnv_bytes(&self.bytes())
    }
}

/// A call of a script: its name, its arguments.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Call {
    Read(i32),
    Act(i32),
    Turn(i32),
    Set(i32, i32),
    Strengths,
    Hands,
    Neutron,
    Mirror(i32),
}

/// The scripts of the brief's B10, each run from `w_init`.
pub fn scripts() -> Vec<(&'static str, Vec<Call>)> {
    let words = |call: fn(i32) -> Call| (-1..=16).map(call).collect::<Vec<Call>>();
    vec![
        ("corners", words(Call::Read)),
        ("act", words(Call::Act)),
        ("turn", words(Call::Turn)),
        ("sets", (-1..=2).flat_map(|z| (-1..=3).map(move |i| Call::Set(z, i))).collect()),
        ("count", vec![Call::Strengths, Call::Hands]),
        ("fall", vec![Call::Neutron]),
        ("mirrors", (-1..=10).map(Call::Mirror).chain([Call::Neutron]).collect()),
    ]
}

/// Run one call.
pub fn run(k: &mut Weak3, c: Call) -> i32 {
    match c {
        Call::Read(w) => k.read(w),
        Call::Act(w) => k.act(w),
        Call::Turn(w) => k.turn(w),
        Call::Set(z, i) => k.set(z, i),
        Call::Strengths => k.strengths(),
        Call::Hands => k.hands(),
        Call::Neutron => k.neutron(),
        Call::Mirror(row) => k.mirror(row),
    }
}
