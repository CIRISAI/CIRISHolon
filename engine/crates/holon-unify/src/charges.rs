//! Charges from the conserved count: the anomaly sums of a set of left-handed Weyl fields, in exact
//! integers. A set whose four sums vanish keeps its count at every read.
//!
//! Hypercharge is carried as `y6 = 6 Y`, an integer for every Standard Model field.

/// One left-handed Weyl multiplet: colour dimension, weak dimension, and `6 Y`.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct Weyl {
    pub colour: i64,
    pub weak: i64,
    pub y6: i64,
}

/// One Standard Model generation, written as left-handed fields: `Q, u^c, d^c, L, e^c`.
pub const GENERATION: [Weyl; 5] = [
    Weyl { colour: 3, weak: 2, y6: 1 },
    Weyl { colour: 3, weak: 1, y6: -4 },
    Weyl { colour: 3, weak: 1, y6: 2 },
    Weyl { colour: 1, weak: 2, y6: -3 },
    Weyl { colour: 1, weak: 1, y6: 6 },
];

/// The four sums, each times the power of 6 that clears its denominator:
/// `[U(1)^3 x 216, gravity-U(1) x 6, SU(2)^2 U(1) x 6, SU(3)^2 U(1) x 6]`.
pub fn anomaly_sums(fields: &[Weyl]) -> [i64; 4] {
    let mut s = [0i64; 4];
    for f in fields {
        let n = f.colour * f.weak;
        s[0] += n * f.y6 * f.y6 * f.y6;
        s[1] += n * f.y6;
        if f.weak == 2 {
            s[2] += f.colour * f.y6;
        }
        if f.colour == 3 {
            s[3] += f.weak * f.y6;
        }
    }
    s
}

/// True when every sum vanishes.
pub fn count_is_conserved(fields: &[Weyl]) -> bool {
    anomaly_sums(fields) == [0; 4]
}

// ================================================================================================
// CHARGES1: the six conditions, the exhaustive search, the SU(5) and SO(10) embeddings.
// Everything below is appended; the items above are unchanged. Exact integers throughout.
// ================================================================================================

use std::collections::HashMap;
use std::hash::{BuildHasherDefault, Hasher};

/// The colour representation of a left-handed multiplet. The sign matters for SU(3)^3 only.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash)]
pub enum Colour {
    Singlet,
    Triplet,
    AntiTriplet,
}

impl Colour {
    pub fn dim(self) -> i64 {
        if self == Colour::Singlet { 1 } else { 3 }
    }
    /// The SU(3)^3 anomaly coefficient of one multiplet: 0, +1 for a 3, -1 for a 3bar.
    pub fn sign(self) -> i64 {
        match self {
            Colour::Singlet => 0,
            Colour::Triplet => 1,
            Colour::AntiTriplet => -1,
        }
    }
    pub fn conjugate(self) -> Colour {
        match self {
            Colour::Singlet => Colour::Singlet,
            Colour::Triplet => Colour::AntiTriplet,
            Colour::AntiTriplet => Colour::Triplet,
        }
    }
}

/// A left-handed Weyl multiplet with the colour sign carried: `weak` in {1, 2}, `y6 = 6 Y`.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash)]
pub struct Field {
    pub colour: Colour,
    pub weak: i64,
    pub y6: i64,
}

impl Field {
    /// Weyl states in the multiplet.
    pub fn states(&self) -> i64 {
        self.colour.dim() * self.weak
    }
    /// The conjugate multiplet (the doublet is its own conjugate in SU(2)).
    pub fn conjugate(&self) -> Field {
        Field { colour: self.colour.conjugate(), weak: self.weak, y6: -self.y6 }
    }
    pub fn is_self_conjugate(&self) -> bool {
        *self == self.conjugate()
    }
}

/// Total Weyl states of a set.
pub fn states(fields: &[Field]) -> i64 {
    fields.iter().map(Field::states).sum()
}

const fn fld(colour: Colour, weak: i64, y6: i64) -> Field {
    Field { colour, weak, y6 }
}

/// One Standard Model generation as `Field`s: `Q, u^c, d^c, L, e^c`.
pub const STANDARD_MODEL: [Field; 5] = [
    fld(Colour::Triplet, 2, 1),
    fld(Colour::AntiTriplet, 1, -4),
    fld(Colour::AntiTriplet, 1, 2),
    fld(Colour::Singlet, 2, -3),
    fld(Colour::Singlet, 1, 6),
];

/// The six conditions, each as an exact integer (hypercharge as `6 Y`, so U(1)^3 is times 216).
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct Conditions {
    pub u1_cubed: i64,
    pub gravity: i64,
    pub su2_su2_u1: i64,
    pub su3_su3_u1: i64,
    pub su3_cubed: i64,
    /// Number of SU(2) doublets, counting the colour dimension; the Witten condition needs it even.
    pub doublets: i64,
}

/// Which of the two conditions that the built module does not check are enforced.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct Switches {
    pub su3_cubed: bool,
    pub witten: bool,
}

impl Switches {
    pub const ALL: Switches = Switches { su3_cubed: true, witten: true };
}

impl Conditions {
    pub fn as_array(&self) -> [i64; 6] {
        [self.u1_cubed, self.gravity, self.su2_su2_u1, self.su3_su3_u1, self.su3_cubed, self.doublets]
    }
    /// True when the four built sums vanish and the enforced extra conditions hold.
    pub fn vanishes(&self, sw: Switches) -> bool {
        self.u1_cubed == 0
            && self.gravity == 0
            && self.su2_su2_u1 == 0
            && self.su3_su3_u1 == 0
            && (!sw.su3_cubed || self.su3_cubed == 0)
            && (!sw.witten || self.doublets % 2 == 0)
    }
}

fn contribution(f: &Field) -> [i64; 6] {
    let n = f.states();
    let (c, w, y) = (f.colour, f.weak, f.y6);
    [
        n * y * y * y,
        n * y,
        if w == 2 { c.dim() * y } else { 0 },
        if c != Colour::Singlet { w * y } else { 0 },
        c.sign() * w,
        if w == 2 { c.dim() } else { 0 },
    ]
}

/// The six conditions of a set of fields.
pub fn conditions(fields: &[Field]) -> Conditions {
    let mut s = [0i64; 6];
    for f in fields {
        let c = contribution(f);
        for k in 0..6 {
            s[k] += c[k];
        }
    }
    Conditions { u1_cubed: s[0], gravity: s[1], su2_su2_u1: s[2], su3_su3_u1: s[3], su3_cubed: s[4], doublets: s[5] }
}

/// Chiral: no field together with its conjugate; a self-conjugate field at most once; the neutral
/// singlet `(1, 1, 0)` only when `neutral_singlet` (the right-handed neutrino), and then once.
pub fn is_chiral(fields: &[Field], neutral_singlet: bool) -> bool {
    let neutral = Field { colour: Colour::Singlet, weak: 1, y6: 0 };
    for (i, a) in fields.iter().enumerate() {
        if *a == neutral && !neutral_singlet {
            return false;
        }
        for b in &fields[i + 1..] {
            if *b == a.conjugate() {
                return false; // includes a self-conjugate field repeated
            }
        }
    }
    true
}

/// Full content: a colour triplet or anti-triplet, a weak doublet, and a field with `y6 != 0`.
pub fn is_full_content(fields: &[Field]) -> bool {
    fields.iter().any(|f| f.colour != Colour::Singlet)
        && fields.iter().any(|f| f.weak == 2)
        && fields.iter().any(|f| f.y6 != 0)
}

/// A field charged under all three factors: a colour triplet or anti-triplet, a doublet, `y6 != 0`.
pub fn has_all_three(fields: &[Field]) -> bool {
    fields.iter().any(|f| f.colour != Colour::Singlet && f.weak == 2 && f.y6 != 0)
}

/// No proper non-empty sub-multiset satisfies all six conditions on its own.
pub fn is_indecomposable(fields: &[Field]) -> bool {
    let n = fields.len();
    assert!(n <= 20, "indecomposability is checked by subset enumeration");
    let contrib: Vec<[i64; 6]> = fields.iter().map(contribution).collect();
    for mask in 1u32..((1u32 << n) - 1) {
        let mut s = [0i64; 6];
        for k in 0..n {
            if mask >> k & 1 == 1 {
                for j in 0..6 {
                    s[j] += contrib[k][j];
                }
            }
        }
        if s[..5] == [0; 5] && s[5] % 2 == 0 {
            return false;
        }
    }
    true
}

/// The images of a set under `Y -> -Y` and `3 <-> 3bar` (four sets counting the set itself), each
/// sorted, without repeats.
pub fn orbit(fields: &[Field]) -> Vec<Vec<Field>> {
    let mut out: Vec<Vec<Field>> = Vec::new();
    for flip_y in [false, true] {
        for swap_c in [false, true] {
            let mut v: Vec<Field> = fields
                .iter()
                .map(|f| Field {
                    colour: if swap_c { f.colour.conjugate() } else { f.colour },
                    weak: f.weak,
                    y6: if flip_y { -f.y6 } else { f.y6 },
                })
                .collect();
            v.sort();
            if !out.contains(&v) {
                out.push(v);
            }
        }
    }
    out
}

// ------------------------------------------------------------------------------ the search

/// The search space: `|y6| <= max_y6`, at most `max_states` Weyl states, which of the two new
/// conditions to enforce (the four built sums are always enforced), and whether the neutral
/// singlet `(1, 1, 0)` is in the alphabet (once).
#[derive(Debug, Clone, Copy)]
pub struct Search {
    pub max_y6: i64,
    pub max_states: i64,
    pub neutral_singlet: bool,
    pub enforce: Switches,
}

/// Counts of chiral solutions by total Weyl states (index = states), under the three readings of the
/// stake, plus the R2 sets and every R1 set of at most 8 states.
#[derive(Debug, Clone)]
pub struct Census {
    pub r1: Vec<u64>,
    pub r2: Vec<u64>,
    pub r3: Vec<u64>,
    /// R4 (post-run reading): R2 plus a field charged under all three factors.
    pub r4: Vec<u64>,
    pub r4_sets: Vec<Vec<Field>>,
    pub r2_sets: Vec<Vec<Field>>,
    pub r1_sets_small: Vec<Vec<Field>>,
    /// Depth-first nodes visited on the colourless side (the work done).
    pub nodes: u64,
}

#[derive(Default)]
struct Fx(u64);
impl Hasher for Fx {
    fn finish(&self) -> u64 {
        self.0 ^ (self.0 >> 29)
    }
    fn write(&mut self, bytes: &[u8]) {
        for &b in bytes {
            self.0 = (self.0.rotate_left(5) ^ b as u64).wrapping_mul(0x517c_c1b7_2722_0a95);
        }
    }
    fn write_u64(&mut self, i: u64) {
        self.0 = (self.0.rotate_left(5) ^ i).wrapping_mul(0x517c_c1b7_2722_0a95);
    }
}
type Fast<V> = HashMap<u64, V, BuildHasherDefault<Fx>>;

fn pack(a: i64, b: i64, c: i64, parity: i64) -> u64 {
    const OFF: i64 = 1 << 16;
    debug_assert!(a.abs() < OFF && b.abs() < OFF && c.abs() < OFF);
    (((a + OFF) as u64) << 36) | (((b + OFF) as u64) << 19) | (((c + OFF) as u64) << 2) | parity as u64
}

fn alphabet(cfg: &Search) -> Vec<Field> {
    let mut v = Vec::new();
    for colour in [Colour::Singlet, Colour::Triplet, Colour::AntiTriplet] {
        for weak in [1i64, 2] {
            for y6 in -cfg.max_y6..=cfg.max_y6 {
                let f = Field { colour, weak, y6 };
                if colour == Colour::Singlet && weak == 1 && y6 == 0 && !cfg.neutral_singlet {
                    continue;
                }
                v.push(f);
            }
        }
    }
    v.sort_by_key(|f| (f.states(), *f)); // by size, so a depth-first loop can stop early
    v
}

/// Depth-first over multisets of `types` in canonical (non-decreasing index) order, chirality
/// enforced as fields are added. `visit(chosen, sums, states)` is called at every node, the empty
/// set included.
fn enumerate(
    types: &[Field],
    max_states: i64,
    visit: &mut dyn FnMut(&[usize], &[i64; 6], i64),
) {
    let contrib: Vec<[i64; 6]> = types.iter().map(contribution).collect();
    let size: Vec<i64> = types.iter().map(Field::states).collect();
    let conj: Vec<usize> = types
        .iter()
        .map(|t| types.iter().position(|u| *u == t.conjugate()).unwrap_or(usize::MAX))
        .collect();
    let mut counts = vec![0u8; types.len()];
    let mut stack: Vec<usize> = Vec::new();
    #[allow(clippy::too_many_arguments)]
    fn rec(
        start: usize,
        left: i64,
        used: i64,
        sums: [i64; 6],
        contrib: &[[i64; 6]],
        size: &[i64],
        conj: &[usize],
        counts: &mut [u8],
        stack: &mut Vec<usize>,
        visit: &mut dyn FnMut(&[usize], &[i64; 6], i64),
    ) {
        visit(stack, &sums, used);
        for i in start..size.len() {
            if size[i] > left {
                break;
            }
            let c = conj[i];
            if c == i {
                if counts[i] > 0 {
                    continue;
                }
            } else if c != usize::MAX && counts[c] > 0 {
                continue;
            }
            let mut s = sums;
            for k in 0..6 {
                s[k] += contrib[i][k];
            }
            counts[i] += 1;
            stack.push(i);
            rec(i, left - size[i], used + size[i], s, contrib, size, conj, counts, stack, visit);
            stack.pop();
            counts[i] -= 1;
        }
    }
    rec(0, max_states, 0, [0; 6], &contrib, &size, &conj, &mut counts, &mut stack, visit);
}

/// Call `emit(fields)` once for every chiral set of at most `max_states` states satisfying the
/// enforced conditions (the empty set excluded). Coloured parts are enumerated first and indexed by
/// the vector they must cancel; colourless parts look their partner up.
pub fn for_each_solution(cfg: &Search, emit: &mut dyn FnMut(&[Field])) -> u64 {
    assert!(cfg.max_y6 <= 12 && cfg.max_states <= 24, "key packing bound");
    let all = alphabet(cfg);
    let coloured: Vec<Field> = all.iter().copied().filter(|f| f.colour != Colour::Singlet).collect();
    let colourless: Vec<Field> = all.iter().copied().filter(|f| f.colour == Colour::Singlet).collect();
    let witten = cfg.enforce.witten;

    // coloured parts that satisfy the two coloured conditions by themselves
    let mut parts: Vec<(Vec<usize>, i64)> = Vec::new();
    let mut index: Fast<Vec<u32>> = Fast::default();
    enumerate(&coloured, cfg.max_states, &mut |chosen, s, used| {
        if s[3] == 0 && (!cfg.enforce.su3_cubed || s[4] == 0) {
            let key = pack(s[0], s[1], s[2], if witten { s[5] & 1 } else { 0 });
            index.entry(key).or_default().push(parts.len() as u32);
            parts.push((chosen.to_vec(), used));
        }
    });

    let mut nodes = 0u64;
    let mut buf: Vec<Field> = Vec::new();
    enumerate(&colourless, cfg.max_states, &mut |chosen, s, used| {
        nodes += 1;
        let key = pack(-s[0], -s[1], -s[2], if witten { s[5] & 1 } else { 0 });
        if let Some(list) = index.get(&key) {
            for &pi in list {
                let (cs, cused) = &parts[pi as usize];
                if cused + used > cfg.max_states || (cs.is_empty() && chosen.is_empty()) {
                    continue;
                }
                buf.clear();
                buf.extend(cs.iter().map(|&i| coloured[i]));
                buf.extend(chosen.iter().map(|&i| colourless[i]));
                emit(&buf);
            }
        }
    });
    nodes
}

/// The census of a search: counts by size under R1 (any chiral solution), R2 (full content) and R3
/// (R2 and indecomposable).
pub fn census(cfg: &Search) -> Census {
    let n = cfg.max_states as usize + 1;
    let mut c = Census {
        r1: vec![0; n],
        r2: vec![0; n],
        r3: vec![0; n],
        r4: vec![0; n],
        r4_sets: Vec::new(),
        r2_sets: Vec::new(),
        r1_sets_small: Vec::new(),
        nodes: 0,
    };
    c.nodes = for_each_solution(cfg, &mut |set| {
        let st = states(set) as usize;
        c.r1[st] += 1;
        let mut sorted = set.to_vec();
        sorted.sort();
        if st <= 8 {
            c.r1_sets_small.push(sorted.clone());
        }
        if is_full_content(set) {
            c.r2[st] += 1;
            if is_indecomposable(set) {
                c.r3[st] += 1;
            }
            if has_all_three(set) {
                c.r4[st] += 1;
                c.r4_sets.push(sorted.clone());
            }
            c.r2_sets.push(sorted);
        }
    });
    c
}

// ------------------------------------------------------------------------ SU(5) and SO(10)

fn colour_of_q(fields: &[Field]) -> Option<Colour> {
    fields.iter().find(|f| f.colour != Colour::Singlet && f.weak == 2).map(|f| f.colour)
}

/// Split a five-field set into `5bar = (d^c, L)` and `10 = (Q, u^c, e^c)` of SU(5) with the
/// traceless hypercharge: for `d^c` at `y_d`, `L = -3 y_d / 2`, `u^c = -2 y_d`, `Q = y_d / 2`,
/// `e^c = 3 y_d`. Returns `(5bar, 10)`, or `None` when the set is not that.
pub fn su5_split(fields: &[Field]) -> Option<(Vec<Field>, Vec<Field>)> {
    if fields.len() != 5 {
        return None;
    }
    let cq = colour_of_q(fields)?;
    let cd = cq.conjugate();
    for d in fields.iter().filter(|f| f.colour == cd && f.weak == 1) {
        let yd = d.y6;
        if yd % 2 != 0 {
            continue;
        }
        let want = [
            Field { colour: cd, weak: 1, y6: yd },                 // d^c
            Field { colour: Colour::Singlet, weak: 2, y6: -3 * yd / 2 }, // L
            Field { colour: cd, weak: 1, y6: -2 * yd },            // u^c
            Field { colour: cq, weak: 2, y6: yd / 2 },             // Q
            Field { colour: Colour::Singlet, weak: 1, y6: 3 * yd }, // e^c
        ];
        let mut a = fields.to_vec();
        a.sort();
        let mut b = want.to_vec();
        b.sort();
        if a == b {
            return Some((vec![want[0], want[1]], vec![want[3], want[2], want[4]]));
        }
    }
    None
}

/// The 16 of SO(10) under the Standard Model: a generation (embedded in SU(5) as above) plus a
/// neutral singlet.
pub fn so10_sixteen_split(fields: &[Field]) -> Option<()> {
    if fields.len() != 6 {
        return None;
    }
    let neutral = Field { colour: Colour::Singlet, weak: 1, y6: 0 };
    let pos = fields.iter().position(|f| *f == neutral)?;
    let mut rest = fields.to_vec();
    rest.remove(pos);
    su5_split(&rest).map(|_| ())
}

/// `3 (B - L)` on `(Q, u^c, d^c, L, e^c, N^c)` for the colour assignment `Q = 3`: `(1,-1,-1,-3,3,3)`.
pub const THREE_B_MINUS_L: [i64; 6] = [1, -1, -1, -3, 3, 3];

/// The member `t` of the integer line `Y + t (B - L)` on the 16, in the order
/// `(Q, u^c, d^c, L, e^c, N^c)`. `t = 0` is the Standard Model plus a neutral singlet.
pub fn so10_family(t: i64) -> [Field; 6] {
    let sm = [1i64, -4, 2, -3, 6, 0];
    let col = [Colour::Triplet, Colour::AntiTriplet, Colour::AntiTriplet, Colour::Singlet, Colour::Singlet, Colour::Singlet];
    let wk = [2i64, 1, 1, 2, 1, 1];
    let mut out = [Field { colour: Colour::Singlet, weak: 1, y6: 0 }; 6];
    for k in 0..6 {
        out[k] = Field { colour: col[k], weak: wk[k], y6: sm[k] + t * THREE_B_MINUS_L[k] };
    }
    out
}

/// If a set has the content of the 16 (one `(3,2)`, two `(3bar,1)`, one `(1,2)`, two `(1,1)`, or the
/// colour-swapped), return its `y6` in the order `(Q, u^c, d^c, L, e^c, N^c)` with the larger of each
/// exchangeable pair second; otherwise `None`.
pub fn sixteen_content(fields: &[Field]) -> Option<[i64; 6]> {
    if fields.len() != 6 {
        return None;
    }
    let cq = colour_of_q(fields)?;
    let pick = |c: Colour, w: i64| -> Vec<i64> {
        let mut v: Vec<i64> = fields.iter().filter(|f| f.colour == c && f.weak == w).map(|f| f.y6).collect();
        v.sort();
        v
    };
    let q = pick(cq, 2);
    let ud = pick(cq.conjugate(), 1);
    let l = pick(Colour::Singlet, 2);
    let en = pick(Colour::Singlet, 1);
    if q.len() == 1 && ud.len() == 2 && l.len() == 1 && en.len() == 2 {
        Some([q[0], ud[0], ud[1], l[0], en[0], en[1]])
    } else {
        None
    }
}

/// Whether a 16-content `y6` vector lies in the plane spanned by the Standard Model hypercharge
/// (with `N^c` at 0) and `B - L`, allowing the exchange of `u^c` with `d^c` and of `e^c` with `N^c`
/// (rank of the three vectors at most 2, by every 3 x 3 minor).
pub fn in_so10_plane(y: [i64; 6]) -> bool {
    let sm = [1i64, -4, 2, -3, 6, 0];
    let v = THREE_B_MINUS_L;
    for swap_ud in [false, true] {
        for swap_en in [false, true] {
            let mut z = y;
            if swap_ud {
                z.swap(1, 2);
            }
            if swap_en {
                z.swap(4, 5);
            }
            if rank_at_most_two(&z, &sm, &v) {
                return true;
            }
        }
    }
    false
}

fn rank_at_most_two(a: &[i64; 6], b: &[i64; 6], c: &[i64; 6]) -> bool {
    for i in 0..6 {
        for j in i + 1..6 {
            for k in j + 1..6 {
                let d = a[i] * (b[j] * c[k] - b[k] * c[j]) - a[j] * (b[i] * c[k] - b[k] * c[i])
                    + a[k] * (b[i] * c[j] - b[j] * c[i]);
                if d != 0 {
                    return false;
                }
            }
        }
    }
    true
}

/// Electric charge `Q = T3 + Y` of every state, in sixths: a doublet gives `y6 + 3` and `y6 - 3`,
/// a singlet `y6`; each multiplet once (colour multiplicity not repeated).
pub fn electric_sixths(fields: &[Field]) -> Vec<i64> {
    let mut v = Vec::new();
    for f in fields {
        if f.weak == 2 {
            v.push(f.y6 + 3);
            v.push(f.y6 - 3);
        } else {
            v.push(f.y6);
        }
    }
    v
}
