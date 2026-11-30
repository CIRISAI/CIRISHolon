//! REFEREE of S. Bevins, "A three-eighths upper bound on the stabilizer-rank exponent of
//! face-center magic states", arXiv:2610.17500 (v1, 12 Oct 2026, CC BY 4.0).
//!
//! The mathematics is Bevins's and is credited as his. This module rebuilds his witnesses from
//! the paper's own text (the dictionary of Eq. 5, the identities of Eqs. 7 and 8, the symmetry
//! `S` of Eqs. 9-10, the gluing of Eqs. 11-13, Table 1, the substitution `E` of Eq. 16) and
//! checks them, and the one public machine-form witness (stabrank's
//! `qubit_T-m10-upper-15.json`), with EXACT arithmetic. No floating point enters a verdict.
//!
//! # The ring
//!
//! Every amplitude and coefficient lives in the cyclotomic field `Q(ζ₂₄)` (degree 8), held by
//! [`Q24`] as an integer coefficient vector over the power basis `1, ζ, …, ζ⁷`
//! (`Φ₂₄ = x⁸ − x⁴ + 1`) with one common denominator, always in lowest terms (so equality of
//! values is equality of representations). Why `ζ₂₄` and not `ζ₁₂`: the paper's own data
//! (`f = (1+√3, 1+i)`, `z = (1+i√3)/2 = ζ₆`, the dictionary of Gaussian integers, `κ`) all
//! live in `ℤ[ζ₁₂]`, but stabrank's JSON states its coefficients against NORMALISED stabilizer
//! states, whose `1/√(2^k)` brings `√2` (and `√6 = √2·√3`) in. `ℚ(ζ₂₄) = ℚ(i, √2, √3)` holds
//! all of it. Integer overflow is a refusal (checked arithmetic), never a wrap.
//!
//! # The convention
//!
//! Qubit `c` is bit `c` of the amplitude index. The word `w₁w₂…w_k` is the ordered tensor
//! product `L(w₁) ⊗ … ⊗ L(w_k)`, letter `p` on qubits `(2p, 2p+1)`, the pair vector indexed
//! `j = 2·q_{2p} + q_{2p+1}` (first qubit most significant, the paper's order). The targets are
//! permutation-symmetric product states, so they depend on the index only through its
//! popcount, which is why no qubit relabelling can change a verdict.
//!
//! # What is and is not checked
//!
//! The finite identities at the stated `m`. The induction for all `j` is the paper's proof
//! (Eq. 18); this module checks it only at the `j` the caller runs.

#![allow(clippy::should_implement_trait, clippy::needless_range_loop, clippy::type_complexity)]

use crate::stabrank::{Gi, Stab};
use std::collections::{BTreeMap, HashSet};
use std::sync::OnceLock;

type V8 = [i128; 8];

#[inline]
fn ckm(a: i128, b: i128) -> i128 {
    a.checked_mul(b).expect("bevins: ring coefficient overflow (refusal, not a wrap)")
}
#[inline]
fn cka(a: i128, b: i128) -> i128 {
    a.checked_add(b).expect("bevins: ring coefficient overflow (refusal, not a wrap)")
}
fn gcd(a: i128, b: i128) -> i128 {
    let (mut a, mut b) = (a.abs(), b.abs());
    while b != 0 {
        let t = a % b;
        a = b;
        b = t;
    }
    a
}

/// `x^n mod Φ₂₄` for `n = 0..=24` (`x^24 = 1`, which a test asserts).
fn xpow() -> &'static [V8; 25] {
    static T: OnceLock<[V8; 25]> = OnceLock::new();
    T.get_or_init(|| {
        let mut t = [[0i128; 8]; 25];
        t[0][0] = 1;
        for n in 0..24 {
            let old = t[n];
            let mut new = [0i128; 8];
            for j in 0..7 {
                new[j + 1] = old[j];
            }
            let top = old[7];
            new[4] += top; // x^8 = x^4 - 1
            new[0] -= top;
            t[n + 1] = new;
        }
        t
    })
}

fn mul_raw(a: &V8, b: &V8) -> V8 {
    let mut t = [0i128; 15];
    for i in 0..8 {
        if a[i] == 0 {
            continue;
        }
        for j in 0..8 {
            t[i + j] = cka(t[i + j], ckm(a[i], b[j]));
        }
    }
    for n in (8..15).rev() {
        let c = t[n];
        t[n] = 0;
        t[n - 4] = cka(t[n - 4], c);
        t[n - 8] = cka(t[n - 8], -c);
    }
    let mut r = [0i128; 8];
    r.copy_from_slice(&t[..8]);
    r
}

/// An element of `ℚ(ζ₂₄)`: `Σ c[j] ζ^j / d`, lowest terms, `d > 0`.
#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash)]
pub struct Q24 {
    pub c: [i128; 8],
    pub d: i128,
}

/// The basis `1, √2, √3, √6` expansions of `ζ^j` (`j < 8`): `(re, im)` numerators over 4.
const ZETA_TABLE: [([i128; 4], [i128; 4]); 8] = [
    ([4, 0, 0, 0], [0, 0, 0, 0]),
    ([0, 1, 0, 1], [0, -1, 0, 1]),
    ([0, 0, 2, 0], [2, 0, 0, 0]),
    ([0, 2, 0, 0], [0, 2, 0, 0]),
    ([2, 0, 0, 0], [0, 0, 2, 0]),
    ([0, -1, 0, 1], [0, 1, 0, 1]),
    ([0, 0, 0, 0], [4, 0, 0, 0]),
    ([0, 1, 0, -1], [0, 1, 0, 1]),
];

impl Q24 {
    pub fn new(c: [i128; 8], d: i128) -> Q24 {
        assert!(d != 0, "Q24: zero denominator");
        if c.iter().all(|&x| x == 0) {
            return Q24 { c: [0; 8], d: 1 };
        }
        let mut g = d.abs();
        for &x in &c {
            g = gcd(g, x);
        }
        let s = if d < 0 { -1 } else { 1 };
        let mut c2 = c;
        for x in c2.iter_mut() {
            *x = *x / g * s;
        }
        Q24 { c: c2, d: d.abs() / g }
    }
    pub fn zero() -> Q24 {
        Q24 { c: [0; 8], d: 1 }
    }
    pub fn one() -> Q24 {
        Q24::int(1)
    }
    pub fn int(n: i128) -> Q24 {
        let mut c = [0; 8];
        c[0] = n;
        Q24::new(c, 1)
    }
    pub fn ratio(n: i128, d: i128) -> Q24 {
        let mut c = [0; 8];
        c[0] = n;
        Q24::new(c, d)
    }
    /// `ζ₂₄^j`.
    pub fn zeta(j: i64) -> Q24 {
        Q24::new(xpow()[j.rem_euclid(24) as usize], 1)
    }
    pub fn i() -> Q24 {
        Q24::zeta(6)
    }
    /// `z = (1 + i√3)/2 = ζ₆ = ζ₂₄⁴`.
    pub fn z() -> Q24 {
        Q24::zeta(4)
    }
    pub fn sqrt2() -> Q24 {
        Q24::zeta(3).add(&Q24::zeta(-3))
    }
    pub fn sqrt3() -> Q24 {
        Q24::zeta(2).add(&Q24::zeta(-2))
    }
    pub fn sqrt6() -> Q24 {
        Q24::sqrt2().mul(&Q24::sqrt3())
    }
    /// `a + b·z` with integers `a, b`.
    pub fn zc(a: i128, b: i128) -> Q24 {
        Q24::int(a).add(&Q24::int(b).mul(&Q24::z()))
    }
    pub fn from_gi(g: Gi) -> Q24 {
        Q24::int(g.re).add(&Q24::int(g.im).mul(&Q24::i()))
    }
    pub fn is_zero(&self) -> bool {
        self.c.iter().all(|&x| x == 0)
    }
    pub fn neg(&self) -> Q24 {
        let mut c = self.c;
        for x in c.iter_mut() {
            *x = -*x;
        }
        Q24 { c, d: self.d }
    }
    pub fn add(&self, o: &Q24) -> Q24 {
        let g = gcd(self.d, o.d);
        let l = ckm(self.d / g, o.d);
        let (fa, fb) = (l / self.d, l / o.d);
        let mut c = [0; 8];
        for j in 0..8 {
            c[j] = cka(ckm(self.c[j], fa), ckm(o.c[j], fb));
        }
        Q24::new(c, l)
    }
    pub fn sub(&self, o: &Q24) -> Q24 {
        self.add(&o.neg())
    }
    pub fn mul(&self, o: &Q24) -> Q24 {
        Q24::new(mul_raw(&self.c, &o.c), ckm(self.d, o.d))
    }
    pub fn pow(&self, e: u32) -> Q24 {
        let mut r = Q24::one();
        for _ in 0..e {
            r = r.mul(self);
        }
        r
    }
    /// Complex conjugation `ζ → ζ^{-1}`.
    pub fn conj(&self) -> Q24 {
        self.galois(23)
    }
    /// The Galois automorphism `ζ → ζ^k`, `k` coprime to 24.
    pub fn galois(&self, k: usize) -> Q24 {
        assert!(gcd(k as i128, 24) == 1);
        let mut c = [0i128; 8];
        for j in 0..8 {
            if self.c[j] == 0 {
                continue;
            }
            let p = &xpow()[(j * k) % 24];
            for t in 0..8 {
                c[t] = cka(c[t], ckm(self.c[j], p[t]));
            }
        }
        Q24::new(c, self.d)
    }
    /// The field norm to `ℚ` (product over the eight embeddings), a rational returned as a `Q24`.
    pub fn norm(&self) -> Q24 {
        let mut r = Q24::one();
        for &k in &[1usize, 5, 7, 11, 13, 17, 19, 23] {
            r = r.mul(&self.galois(k));
        }
        debug_assert!(r.c[1..].iter().all(|&x| x == 0));
        r
    }
    /// Exact inverse (`None` for zero): the product of the other seven conjugates over the norm.
    pub fn inv(&self) -> Option<Q24> {
        if self.is_zero() {
            return None;
        }
        let mut r = Q24::one();
        for &k in &[5usize, 7, 11, 13, 17, 19, 23] {
            r = r.mul(&self.galois(k));
        }
        let n = self.mul(&r); // rational
        debug_assert!(n.c[1..].iter().all(|&x| x == 0));
        let nr = Q24::ratio(n.d, n.c[0]); // 1 / (c0/d)
        Some(r.mul(&nr))
    }
    pub fn div(&self, o: &Q24) -> Option<Q24> {
        o.inv().map(|i| self.mul(&i))
    }
    /// `self · i^e`.
    pub fn mul_i_pow(&self, e: u8) -> Q24 {
        Q24::new(mul_raw(&self.c, &xpow()[6 * (e as usize & 3)]), self.d)
    }
    /// The integer vector `c·(D/d)` when `d | D`.
    pub fn scaled(&self, big_d: i128) -> Option<V8> {
        if big_d % self.d != 0 {
            return None;
        }
        let f = big_d / self.d;
        let mut c = self.c;
        for x in c.iter_mut() {
            *x = ckm(*x, f);
        }
        Some(c)
    }

    /// The exact value as a sympy-readable string over `1, √2, √3, √6` and `I`.
    pub fn to_sympy(&self) -> String {
        let mut re = [0i128; 4];
        let mut im = [0i128; 4];
        for j in 0..8 {
            for b in 0..4 {
                re[b] = cka(re[b], ckm(self.c[j], ZETA_TABLE[j].0[b]));
                im[b] = cka(im[b], ckm(self.c[j], ZETA_TABLE[j].1[b]));
            }
        }
        let den = ckm(4, self.d);
        let names = ["", "sqrt(2)", "sqrt(3)", "sqrt(6)"];
        let sum = |v: &[i128; 4]| -> Option<String> {
            let mut s = String::new();
            for b in 0..4 {
                if v[b] == 0 {
                    continue;
                }
                let g = gcd(v[b], den);
                let (p, q) = (v[b] / g, den / g);
                let neg = p < 0;
                let ap = p.abs();
                let mut t = String::new();
                if b == 0 {
                    t.push_str(&ap.to_string());
                } else if ap == 1 {
                    t.push_str(names[b]);
                } else {
                    t.push_str(&format!("{}*{}", ap, names[b]));
                }
                if q != 1 {
                    t.push_str(&format!("/{}", q));
                }
                if s.is_empty() {
                    if neg {
                        s.push('-');
                    }
                } else {
                    s.push_str(if neg { " - " } else { " + " });
                }
                s.push_str(&t);
            }
            if s.is_empty() {
                None
            } else {
                Some(s)
            }
        };
        match (sum(&re), sum(&im)) {
            (None, None) => "0".to_string(),
            (Some(r), None) => r,
            (None, Some(i)) => format!("I*({})", i),
            (Some(r), Some(i)) => format!("{} + I*({})", r, i),
        }
    }

    /// Parse a sympy-style expression: integers, `I`, `sqrt(n)` for `n ∈ {1,2,3,6}`, `+ - * /`,
    /// parentheses; division only by a nonzero element (exact inverse).
    pub fn parse(s: &str) -> Result<Q24, String> {
        let b: Vec<u8> = s.bytes().filter(|c| !c.is_ascii_whitespace()).collect();
        let mut p = Pz { s: &b, i: 0 };
        let v = p.expr()?;
        if p.i != b.len() {
            return Err(format!("trailing input at {} in {:?}", p.i, s));
        }
        Ok(v)
    }
}

struct Pz<'a> {
    s: &'a [u8],
    i: usize,
}
impl<'a> Pz<'a> {
    fn peek(&self) -> Option<u8> {
        self.s.get(self.i).copied()
    }
    fn expr(&mut self) -> Result<Q24, String> {
        let mut v = self.term()?;
        while let Some(c) = self.peek() {
            if c == b'+' {
                self.i += 1;
                v = v.add(&self.term()?);
            } else if c == b'-' {
                self.i += 1;
                v = v.sub(&self.term()?);
            } else {
                break;
            }
        }
        Ok(v)
    }
    fn term(&mut self) -> Result<Q24, String> {
        let mut v = self.unary()?;
        while let Some(c) = self.peek() {
            if c == b'*' {
                if self.s.get(self.i + 1) == Some(&b'*') {
                    return Err("'**' not supported".into());
                }
                self.i += 1;
                v = v.mul(&self.unary()?);
            } else if c == b'/' {
                self.i += 1;
                let d = self.unary()?;
                v = v.div(&d).ok_or("division by zero")?;
            } else {
                break;
            }
        }
        Ok(v)
    }
    fn unary(&mut self) -> Result<Q24, String> {
        match self.peek() {
            Some(b'-') => {
                self.i += 1;
                Ok(self.unary()?.neg())
            }
            Some(b'+') => {
                self.i += 1;
                self.unary()
            }
            _ => self.atom(),
        }
    }
    fn atom(&mut self) -> Result<Q24, String> {
        match self.peek() {
            Some(b'(') => {
                self.i += 1;
                let v = self.expr()?;
                if self.peek() != Some(b')') {
                    return Err("missing ')'".into());
                }
                self.i += 1;
                Ok(v)
            }
            Some(c) if c.is_ascii_digit() => {
                let st = self.i;
                while self.peek().map_or(false, |c| c.is_ascii_digit()) {
                    self.i += 1;
                }
                let n: i128 = std::str::from_utf8(&self.s[st..self.i]).unwrap().parse().map_err(|e| format!("{e}"))?;
                Ok(Q24::int(n))
            }
            Some(b'I') => {
                self.i += 1;
                Ok(Q24::i())
            }
            Some(b's') => {
                if self.s[self.i..].starts_with(b"sqrt(") {
                    self.i += 5;
                    let st = self.i;
                    while self.peek().map_or(false, |c| c.is_ascii_digit()) {
                        self.i += 1;
                    }
                    let n: i128 = std::str::from_utf8(&self.s[st..self.i]).unwrap().parse().map_err(|e| format!("{e}"))?;
                    if self.peek() != Some(b')') {
                        return Err("sqrt argument must be a plain integer".into());
                    }
                    self.i += 1;
                    match n {
                        1 => Ok(Q24::one()),
                        2 => Ok(Q24::sqrt2()),
                        3 => Ok(Q24::sqrt3()),
                        6 => Ok(Q24::sqrt6()),
                        _ => Err(format!("sqrt({n}) is outside Q(zeta24)")),
                    }
                } else {
                    Err("unknown identifier".into())
                }
            }
            other => Err(format!("unexpected {:?} at {}", other.map(|c| c as char), self.i)),
        }
    }
}

// ============================================================ the paper's data ====

/// A word: letters `0 = a`, `1 = b`, `2 = c`.
pub type Word = Vec<u8>;

pub fn word(s: &str) -> Word {
    s.bytes()
        .map(|c| match c {
            b'a' => 0,
            b'b' => 1,
            b'c' => 2,
            _ => panic!("bad letter {}", c as char),
        })
        .collect()
}
pub fn word_str(w: &[u8]) -> String {
    w.iter().map(|&l| ['a', 'b', 'c'][l as usize]).collect()
}

/// An expansion `Σ coef · word` of `v^{⊗k}`, in listed order.
#[derive(Clone, Debug)]
pub struct WordSum {
    pub k: usize,
    pub terms: Vec<(Word, Q24)>,
}

impl WordSum {
    pub fn from_list(k: usize, items: &[(&str, Q24)]) -> WordSum {
        let terms: Vec<(Word, Q24)> = items.iter().map(|(w, c)| (word(w), *c)).collect();
        for (w, _) in &terms {
            assert_eq!(w.len(), k);
        }
        WordSum { k, terms }
    }
    pub fn get(&self, w: &[u8]) -> Option<Q24> {
        self.terms.iter().find(|(x, _)| x == w).map(|(_, c)| *c)
    }
}

/// Eq. (7): `v^{⊗2} = (1−z) aa − bb + z cc`.
pub fn paper_eq7() -> WordSum {
    WordSum::from_list(2, &[("aa", Q24::zc(1, -1)), ("bb", Q24::int(-1)), ("cc", Q24::z())])
}

/// Eq. (8): the fifteen-word identity for `v^{⊗5}`, as printed.
pub fn paper_eq8() -> WordSum {
    let z = Q24::z();
    let one = Q24::one();
    let omz = Q24::zc(1, -1);
    WordSum::from_list(
        5,
        &[
            ("aaaaa", Q24::zc(-1, -1)),
            ("bbbbb", Q24::zc(-1, 2)),
            ("ccccc", Q24::zc(-2, 1)),
            ("aabba", z),
            ("bbaaa", z),
            ("abbab", z.neg()),
            ("baabb", z.neg()),
            ("acaca", one),
            ("cacaa", one),
            ("accac", one),
            ("caacc", one),
            ("bbccc", omz),
            ("ccbbc", omz),
            ("bcbcb", omz),
            ("cbcbb", omz),
        ],
    )
}

/// Table 1 as printed: the twenty-four-word identity for `v^{⊗6}`, row by row
/// (a-word, b-word, c-word per row).
pub fn paper_table1() -> WordSum {
    let one = Q24::one();
    let m1 = Q24::int(-1);
    let z = Q24::z();
    let mz = z.neg();
    let omz = Q24::zc(1, -1);
    let opz = Q24::zc(1, 1);
    let t2z1 = Q24::zc(-1, 2); // 2z - 1
    let zm2 = Q24::zc(-2, 1); // z - 2
    let ma = Q24::zc(-1, -1); // -(1+z)
    WordSum::from_list(
        6,
        &[
            ("aaaaaa", ma),
            ("baabbc", mz),
            ("caacca", one),
            ("aaaabb", opz),
            ("babacb", mz),
            ("cacaac", one),
            ("aabbaa", z),
            ("bbaaaa", z),
            ("cbbcab", omz),
            ("aaccbb", m1),
            ("bbbbba", t2z1),
            ("cbcbba", omz),
            ("ababcb", mz),
            ("bbbbcb", t2z1),
            ("ccaabb", m1),
            ("abbabc", mz),
            ("bbcccc", omz),
            ("ccbbcc", omz),
            ("acacac", one),
            ("bcbcba", omz),
            ("ccccab", zm2),
            ("accaca", one),
            ("bccbab", omz),
            ("ccccca", zm2),
        ],
    )
}

/// Eq. (9): `τ(a) = b, τ(b) = −c, τ(c) = −a` as `(letter, sign)`.
pub fn tau(l: u8) -> (u8, i128) {
    match l {
        0 => (1, 1),
        1 => (2, -1),
        _ => (0, -1),
    }
}
/// `τ²`.
pub fn tau2(l: u8) -> (u8, i128) {
    let (m, s1) = tau(l);
    let (r, s2) = tau(m);
    (r, s1 * s2)
}
/// Eq. (10): `S = τ⊗τ⊗τ⊗τ⊗τ²` on a five-letter word with coefficient.
pub fn apply_s(w: &[u8], c: &Q24) -> (Word, Q24) {
    assert_eq!(w.len(), 5);
    let mut out = Vec::new();
    let mut sign = 1i128;
    for (p, &l) in w.iter().enumerate() {
        let (m, s) = if p < 4 { tau(l) } else { tau2(l) };
        out.push(m);
        sign *= s;
    }
    (out, c.mul(&Q24::int(sign)))
}

/// What the gluing found: every number the paper states about it, recomputed.
#[derive(Clone, Debug)]
pub struct Gluing {
    pub sum: WordSum,
    pub shared: Vec<Word>,
    pub alpha_eq_z_beta_on_shared: bool,
    pub table11_ok: bool,
    pub unmatched_alpha: usize,
    pub unmatched_beta: usize,
}

/// Appendix B's recipe: apply `S` to Eq. (8) to get `β`; append `a` to the nine unmatched words
/// of `α`; append `b` with an extra factor `z` to the nine unmatched words of `β`; append `c`
/// to the six matched words (coefficient `α_w`). Grouped output order: α-unmatched, β-unmatched,
/// shared.
pub fn glue(eq8: &WordSum) -> Gluing {
    let z = Q24::z();
    let alpha: BTreeMap<Word, Q24> = eq8.terms.iter().cloned().collect();
    let mut beta: BTreeMap<Word, Q24> = BTreeMap::new();
    for (w, c) in &eq8.terms {
        let (w2, c2) = apply_s(w, c);
        let prev = beta.insert(w2, c2);
        assert!(prev.is_none(), "S image collided");
    }
    let shared: Vec<Word> = alpha.keys().filter(|w| beta.contains_key(*w)).cloned().collect();
    let alpha_eq_z_beta = shared.iter().all(|w| alpha[w] == z.mul(&beta[w]));
    // Eq. (11)
    let t11: Vec<(&str, Q24, Q24)> = vec![
        ("abbab", z.neg(), Q24::int(-1)),
        ("baabb", z.neg(), Q24::int(-1)),
        ("acaca", Q24::one(), Q24::zc(1, -1)),
        ("cacaa", Q24::one(), Q24::zc(1, -1)),
        ("bbccc", Q24::zc(1, -1), z.neg()),
        ("ccbbc", Q24::zc(1, -1), z.neg()),
    ];
    let table11_ok = shared.len() == 6
        && t11.iter().all(|(w, a, b)| alpha.get(&word(w)) == Some(a) && beta.get(&word(w)) == Some(b));
    let mut terms: Vec<(Word, Q24)> = Vec::new();
    let mut ua = 0;
    let mut ub = 0;
    for (w, c) in &alpha {
        if !beta.contains_key(w) {
            let mut w6 = w.clone();
            w6.push(0);
            terms.push((w6, *c));
            ua += 1;
        }
    }
    for (w, c) in &beta {
        if !alpha.contains_key(w) {
            let mut w6 = w.clone();
            w6.push(1);
            terms.push((w6, z.mul(c)));
            ub += 1;
        }
    }
    for w in &shared {
        let mut w6 = w.clone();
        w6.push(2);
        terms.push((w6, alpha[w]));
    }
    Gluing { sum: WordSum { k: 6, terms }, shared, alpha_eq_z_beta_on_shared: alpha_eq_z_beta, table11_ok, unmatched_alpha: ua, unmatched_beta: ub }
}

/// Eq. (16): `E: V → V^{⊗5}`, from a six-letter identity grouped by first letter:
/// `E(a) = C, E(b) = (1−z)A, E(c) = −zB`. Each image is a list of five-letter words.
#[derive(Clone, Debug)]
pub struct Subst {
    pub image: [Vec<(Word, Q24)>; 3],
}

pub fn subst_from(v6: &WordSum) -> Subst {
    assert_eq!(v6.k, 6);
    let mut g: [Vec<(Word, Q24)>; 3] = [vec![], vec![], vec![]];
    for (w, c) in &v6.terms {
        g[w[0] as usize].push((w[1..].to_vec(), *c));
    }
    let omz = Q24::zc(1, -1);
    let mz = Q24::z().neg();
    let scale = |v: &Vec<(Word, Q24)>, f: &Q24| -> Vec<(Word, Q24)> { v.iter().map(|(w, c)| (w.clone(), c.mul(f))).collect() };
    let (a, b, c) = (&g[0], &g[1], &g[2]);
    Subst { image: [c.clone(), scale(a, &omz), scale(b, &mz)] }
}

/// Apply `E` to the first slot of every word; returns the new sum, the number of collisions
/// (two inputs producing one word) and of zero coefficients, both of which the paper says
/// are 0.
pub fn apply_e(e: &Subst, ws: &WordSum) -> (WordSum, usize, usize) {
    let mut out: Vec<(Word, Q24)> = Vec::new();
    let mut idx: BTreeMap<Word, usize> = BTreeMap::new();
    let mut collisions = 0;
    for (w, c) in &ws.terms {
        for (img, ic) in &e.image[w[0] as usize] {
            let mut nw = img.clone();
            nw.extend_from_slice(&w[1..]);
            let nc = c.mul(ic);
            if let Some(&p) = idx.get(&nw) {
                collisions += 1;
                out[p].1 = out[p].1.add(&nc);
            } else {
                idx.insert(nw.clone(), out.len());
                out.push((nw, nc));
            }
        }
    }
    let zeros = out.iter().filter(|(_, c)| c.is_zero()).count();
    (WordSum { k: ws.k + 4, terms: out }, collisions, zeros)
}

// ===================================================== coordinates in V = span(a,b) ====

/// Coordinates of a word sum in `V^{⊗k}` over the basis `a = 0, b = 1`, `c = a + b`; the first
/// letter is the most significant bit.
pub fn expand_ab(ws: &WordSum) -> Vec<Q24> {
    let k = ws.k;
    let mut out = vec![Q24::zero(); 1usize << k];
    for (w, c) in &ws.terms {
        let cpos: Vec<usize> = (0..k).filter(|&p| w[p] == 2).collect();
        for m in 0..(1usize << cpos.len()) {
            let mut idx = 0usize;
            for p in 0..k {
                let bit = match w[p] {
                    0 => 0,
                    1 => 1,
                    _ => {
                        let q = cpos.iter().position(|&x| x == p).unwrap();
                        (m >> q) & 1
                    }
                };
                idx = (idx << 1) | bit;
            }
            out[idx] = out[idx].add(c);
        }
    }
    out
}

/// `v^{⊗k}` in the same coordinates: entry `z^{popcount}` (`v = a + z b`).
pub fn v_pow_ab(k: usize) -> Vec<Q24> {
    let zp: Vec<Q24> = (0..=k as u32).map(|e| Q24::z().pow(e)).collect();
    (0..(1usize << k)).map(|x| zp[x.count_ones() as usize]).collect()
}

// ============================================================ the dictionary ====

/// Eq. (5): `L(a) = (i,i,i,−i)`, `L(b) = (1−i,0,0,1+i)`, `L(c) = (1,i,i,1)`, indexed `2q₀ + q₁`.
pub fn letter_vec(l: u8) -> [Gi; 4] {
    match l {
        0 => [Gi::new(0, 1), Gi::new(0, 1), Gi::new(0, 1), Gi::new(0, -1)],
        1 => [Gi::new(1, -1), Gi::ZERO, Gi::ZERO, Gi::new(1, 1)],
        _ => [Gi::new(1, 0), Gi::new(0, 1), Gi::new(0, 1), Gi::new(1, 0)],
    }
}

/// `L(w)` as a dense vector of length `2^{2k}` over `ℤ[i]` (qubit `c` = bit `c`).
pub fn word_dense(w: &[u8]) -> Vec<Gi> {
    let mut v = vec![Gi::ONE];
    for (p, &l) in w.iter().enumerate() {
        let lv = letter_vec(l);
        let mut nv = vec![Gi::ZERO; v.len() * 4];
        for (x, g) in v.iter().enumerate() {
            if g.is_zero() {
                continue;
            }
            for j in 0..4usize {
                let bits = ((j >> 1) & 1) | ((j & 1) << 1); // bit 2p = q0, bit 2p+1 = q1
                nv[x | (bits << (2 * p))] = g.mul(lv[j]);
            }
        }
        v = nv;
    }
    v
}

/// One amplitude of `L(w)` at index `x`, without building the vector.
pub fn word_amp(w: &[u8], x: u64) -> Gi {
    let mut r = Gi::ONE;
    for (p, &l) in w.iter().enumerate() {
        let q0 = (x >> (2 * p)) & 1;
        let q1 = (x >> (2 * p + 1)) & 1;
        let g = letter_vec(l)[(2 * q0 + q1) as usize];
        if g.is_zero() {
            return Gi::ZERO;
        }
        r = r.mul(g);
    }
    r
}

/// `κ = (1+√3)(1−i)` (Eq. 6).
pub fn kappa() -> Q24 {
    Q24::one().add(&Q24::sqrt3()).mul(&Q24::one().sub(&Q24::i()))
}
/// `N = 6 + 2√3 = ‖f‖²`, `f = (1+√3, 1+i)`.
pub fn norm_n() -> Q24 {
    Q24::int(6).add(&Q24::int(2).mul(&Q24::sqrt3()))
}

/// Eq. (6) and the injectivity of `L`, exactly: `f⊗f = κ L(v)` entry by entry, `u₂ = u₀ + u₁`,
/// and `u₀, u₁` linearly independent.
pub fn check_dictionary() -> Result<(), String> {
    let f = [Q24::one().add(&Q24::sqrt3()), Q24::one().add(&Q24::i())];
    let (u0, u1, u2) = (letter_vec(0), letter_vec(1), letter_vec(2));
    for j in 0..4 {
        if u0[j].add(u1[j]) != u2[j] {
            return Err(format!("u2 != u0 + u1 at {j}"));
        }
    }
    let z = Q24::z();
    for j in 0..4usize {
        let lv = Q24::from_gi(u0[j]).add(&z.mul(&Q24::from_gi(u1[j])));
        let ff = f[j >> 1].mul(&f[j & 1]);
        if ff != kappa().mul(&lv) {
            return Err(format!("f⊗f != κ L(v) at {j}"));
        }
    }
    // linear independence of u0, u1: some 2x2 minor is nonzero
    let mut indep = false;
    for p in 0..4 {
        for q in p + 1..4 {
            let m = u0[p].mul(u1[q]).sub(u0[q].mul(u1[p]));
            if !m.is_zero() {
                indep = true;
            }
        }
    }
    if !indep {
        return Err("u0, u1 dependent".into());
    }
    Ok(())
}

// ================================================================== targets ====

/// A permutation-symmetric product target: entry depends on `popcount(x)` only.
#[derive(Clone, Debug)]
pub struct Target {
    pub m: usize,
    pub by_pop: Vec<Q24>,
    pub name: &'static str,
}

fn product_target(m: usize, q0: Q24, q1: Q24, scale: Q24, name: &'static str) -> Target {
    let by_pop = (0..=m).map(|p| q0.pow((m - p) as u32).mul(&q1.pow(p as u32)).mul(&scale)).collect();
    Target { m, by_pop, name }
}
/// `|T⟩^{⊗m}` normalised: `f^{⊗m} / N^{m/2}`, `f = (1+√3, 1+i)` (`m` even).
pub fn target_t(m: usize) -> Target {
    assert!(m % 2 == 0);
    let invn = norm_n().inv().unwrap().pow((m / 2) as u32);
    product_target(m, Q24::one().add(&Q24::sqrt3()), Q24::one().add(&Q24::i()), invn, "|T>^m normalised")
}
/// The H-type state, unnormalised `(1, √2−1)^{⊗m}` (`tan(π/8) = √2−1`): the plant's target.
pub fn target_h(m: usize) -> Target {
    product_target(m, Q24::one(), Q24::sqrt2().sub(&Q24::one()), Q24::one(), "H-type (1, sqrt2-1)^m")
}

// ============================================================ terms, and the run ====

/// A raw term as stabrank encodes it: `x0`, `W` rows, `Q` (upper triangle read incl. the
/// diagonal, mod 2), `l` (mod 4); lists indexed by qubit.
#[derive(Clone, Debug)]
pub struct RawTerm {
    pub n: usize,
    pub x0: Vec<u8>,
    pub w: Vec<Vec<u8>>,
    pub q: Vec<Vec<u8>>,
    pub l: Vec<u8>,
}

#[derive(Clone, Debug)]
pub enum State {
    Word(Word),
    Raw(RawTerm),
}

/// A term: `coef` multiplies the dense `ℤ[i]` vector of `state` (unit phases for a raw term,
/// `L(w)` for a word), so `Σ coef · dense(state)` is what is compared with the target.
#[derive(Clone, Debug)]
pub struct Term {
    pub coef: Q24,
    pub state: State,
}

pub fn dense_of(s: &State) -> Result<Vec<Gi>, String> {
    match s {
        State::Word(w) => Ok(word_dense(w)),
        State::Raw(r) => {
            let k = r.w.len();
            let mut v = vec![Gi::ZERO; 1usize << r.n];
            let pack = |bits: &[u8]| bits.iter().enumerate().fold(0u32, |a, (c, &b)| a | (((b & 1) as u32) << c));
            let x0 = pack(&r.x0);
            let wm: Vec<u32> = r.w.iter().map(|x| pack(x)).collect();
            for y in 0u32..(1u32 << k) {
                let mut x = x0;
                let mut e = 0u32;
                for i in 0..k {
                    if (y >> i) & 1 == 1 {
                        x ^= wm[i];
                        e += r.l.get(i).copied().unwrap_or(0) as u32;
                        for j in i..k {
                            if (y >> j) & 1 == 1 && r.q.get(i).and_then(|row| row.get(j)).copied().unwrap_or(0) & 1 == 1 {
                                e += 2;
                            }
                        }
                    }
                }
                if !v[x as usize].is_zero() {
                    return Err("W is not injective (two parameters hit one point)".into());
                }
                v[x as usize] = Gi::unit((e & 3) as u8);
            }
            Ok(v)
        }
    }
}

/// Dense accumulator over a fixed common denominator `d`: entry `x` is `v[x]/d` in the `ζ₂₄` basis.
pub struct Dense {
    pub d: i128,
    pub v: Vec<V8>,
}

impl Dense {
    pub fn new(n: usize, d: i128) -> Dense {
        Dense { d, v: vec![[0; 8]; 1usize << n] }
    }
    pub fn bytes(&self) -> usize {
        self.v.len() * 8 * 16
    }
    pub fn add_term(&mut self, coef: &Q24, g: &[Gi]) {
        let sc = coef.scaled(self.d).expect("common denominator must be a multiple");
        let ci = mul_raw(&sc, &xpow()[6]);
        for (x, gx) in g.iter().enumerate() {
            if gx.is_zero() {
                continue;
            }
            let a = &mut self.v[x];
            for t in 0..8 {
                a[t] = cka(a[t], cka(ckm(gx.re, sc[t]), ckm(gx.im, ci[t])));
            }
        }
    }
    pub fn at(&self, x: usize) -> Q24 {
        Q24::new(self.v[x], self.d)
    }
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Plant {
    None,
    /// one coefficient altered (`+1` on term 0)
    Coef,
    /// one phase in one term's quadratic form altered (`Q₀₁` flipped on the first term with `k ≥ 2`)
    Phase,
    /// one word (state) swapped for another term's (term 0 takes term 1's state)
    Word,
    /// the target replaced by the H-type state
    TargetH,
}

#[derive(Clone, Debug)]
pub struct Report {
    pub m: usize,
    pub terms: usize,
    pub nonzero: usize,
    pub stabilizer: usize,
    pub distinct: usize,
    pub equal: bool,
    /// when not equal: `Some(ratio)` if the sum is exactly proportional to the target, else `None`
    pub proportional: Option<Q24>,
    pub first_bad: Option<(usize, String, String)>,
    pub dense_bytes: usize,
}

fn lcm(a: i128, b: i128) -> i128 {
    ckm(a / gcd(a, b), b)
}

/// Expand every term, recognise it with the engine's own recogniser ([`Stab::recognize_gi`],
/// which demands an affine support, one common scalar times `i^e` entries, and exponents
/// `l·y + 2Q(y)`), accumulate `Σ coef · dense` exactly, and compare with the target entry by
/// entry. The plant, if any, is applied before the comparison.
pub fn run(terms_in: &[Term], target: &Target, plant: Plant) -> Report {
    let m = target.m;
    let mut terms: Vec<Term> = terms_in.to_vec();
    match plant {
        Plant::Coef => terms[0].coef = terms[0].coef.add(&Q24::one()),
        Plant::Word => {
            let s1 = terms[1].state.clone();
            terms[0].state = s1;
        }
        _ => {}
    }
    let target = if plant == Plant::TargetH { target_h(m) } else { target.clone() };
    let mut d = 1i128;
    for t in &terms {
        d = lcm(d, t.coef.d);
    }
    for t in &target.by_pop {
        d = lcm(d, t.d);
    }
    let mut acc = Dense::new(m, d);
    let mut seen: HashSet<Stab> = HashSet::new();
    let (mut nonzero, mut stabilizer) = (0, 0);
    let mut phase_done = plant != Plant::Phase;
    for t in &terms {
        let mut g = dense_of(&t.state).expect("term expands");
        let rec = Stab::recognize_gi(m, &g);
        if let Some(st) = &rec {
            if !phase_done && st.k >= 2 {
                // flip Q01 in the canonical form, keep the scalar at x0
                let c0 = g[st.x0 as usize];
                let mut st2 = st.clone();
                st2.q[0] ^= 1 << 1;
                g = st2.gi_vec().into_iter().map(|u| u.mul(c0)).collect();
                phase_done = true;
            }
        }
        if !t.coef.is_zero() && g.iter().any(|x| !x.is_zero()) {
            nonzero += 1;
        }
        if let Some(st) = rec {
            stabilizer += 1;
            seen.insert(st);
        }
        acc.add_term(&t.coef, &g);
    }
    let tscaled: Vec<V8> = target.by_pop.iter().map(|q| q.scaled(d).unwrap()).collect();
    let mut first_bad = None;
    for x in 0..acc.v.len() {
        let p = (x as u32).count_ones() as usize;
        if acc.v[x] != tscaled[p] {
            first_bad = Some((x, acc.at(x).to_sympy(), target.by_pop[p].to_sympy()));
            break;
        }
    }
    let equal = first_bad.is_none();
    let mut proportional = None;
    if !equal {
        // is there ANY constant r with acc = r · target ?  (exact cross test, first nonzero entry)
        if let Some(x0) = (0..acc.v.len()).find(|&x| acc.v[x].iter().any(|&c| c != 0)) {
            let t0 = &target.by_pop[(x0 as u32).count_ones() as usize];
            if let Some(r) = acc.at(x0).div(t0) {
                let ok = (0..acc.v.len()).all(|x| acc.at(x) == r.mul(&target.by_pop[(x as u32).count_ones() as usize]));
                if ok {
                    proportional = Some(r);
                }
            }
        }
    }
    Report {
        m,
        terms: terms.len(),
        nonzero,
        stabilizer,
        distinct: seen.len(),
        equal,
        proportional,
        first_bad,
        dense_bytes: acc.bytes(),
    }
}

/// Words with the paper's constant: `|T⟩^{⊗2k} = (κ/N)^k Σ_w c_w L(w)`.
pub fn terms_from_words(ws: &WordSum) -> Vec<Term> {
    let k = ws.k as u32;
    let kk = kappa().pow(k).mul(&norm_n().inv().unwrap().pow(k));
    ws.terms.iter().map(|(w, c)| Term { coef: c.mul(&kk), state: State::Word(w.clone()) }).collect()
}

/// The reduced exact check: `Σ c_w w = v^{⊗k}` in `V^{⊗k}` (`2^k` coordinates). With `L`
/// injective and `f⊗f = κL(v)` ([`check_dictionary`]) this is the same statement as the dense
/// one, which is the paper's own reduction. `Err(index)` names the first differing coordinate.
pub fn reduced_check(ws: &WordSum) -> Result<(), usize> {
    let a = expand_ab(ws);
    let b = v_pow_ab(ws.k);
    match (0..a.len()).find(|&i| a[i] != b[i]) {
        None => Ok(()),
        Some(i) => Err(i),
    }
}

/// Sampled DENSE amplitudes for an `m` too large to hold: `count` indices from a fixed
/// splitmix64 stream, each compared exactly with the target. Not a proof: a spot check.
pub fn sampled_check(terms: &[Term], target: &Target, count: usize, seed: u64) -> Result<usize, (u64, String)> {
    let n = 2 * match &terms[0].state {
        State::Word(w) => w.len(),
        _ => panic!("words only"),
    };
    let mut s = seed;
    let mut next = || {
        s = s.wrapping_add(0x9E3779B97F4A7C15);
        let mut z = s;
        z = (z ^ (z >> 30)).wrapping_mul(0xBF58476D1CE4E5B9);
        z = (z ^ (z >> 27)).wrapping_mul(0x94D049BB133111EB);
        z ^ (z >> 31)
    };
    let mask = (1u64 << n) - 1;
    for _ in 0..count {
        let x = next() & mask;
        let mut sum = Q24::zero();
        for t in terms {
            if let State::Word(w) = &t.state {
                let g = word_amp(w, x);
                if !g.is_zero() {
                    sum = sum.add(&t.coef.mul(&Q24::from_gi(g)));
                }
            }
        }
        let want = &target.by_pop[x.count_ones() as usize];
        if sum != *want {
            return Err((x, format!("{} vs {}", sum.to_sympy(), want.to_sympy())));
        }
    }
    Ok(count)
}

// ================================================================== JSON ====

#[derive(Clone, Debug)]
pub enum Json {
    Null,
    Bool(bool),
    Num(String),
    Str(String),
    Arr(Vec<Json>),
    Obj(Vec<(String, Json)>),
}

impl Json {
    pub fn parse(s: &str) -> Result<Json, String> {
        let b = s.as_bytes();
        let mut i = 0;
        let v = jv(b, &mut i)?;
        jws(b, &mut i);
        if i != b.len() {
            return Err("trailing JSON".into());
        }
        Ok(v)
    }
    pub fn get(&self, k: &str) -> Option<&Json> {
        match self {
            Json::Obj(o) => o.iter().find(|(a, _)| a == k).map(|(_, v)| v),
            _ => None,
        }
    }
    pub fn arr(&self) -> Option<&Vec<Json>> {
        match self {
            Json::Arr(a) => Some(a),
            _ => None,
        }
    }
    pub fn int(&self) -> Option<i64> {
        match self {
            Json::Num(s) => s.parse().ok(),
            _ => None,
        }
    }
    pub fn str(&self) -> Option<&str> {
        match self {
            Json::Str(s) => Some(s),
            _ => None,
        }
    }
}

fn jws(b: &[u8], i: &mut usize) {
    while *i < b.len() && b[*i].is_ascii_whitespace() {
        *i += 1;
    }
}
fn jv(b: &[u8], i: &mut usize) -> Result<Json, String> {
    jws(b, i);
    match b.get(*i) {
        None => Err("eof".into()),
        Some(b'{') => {
            *i += 1;
            let mut o = Vec::new();
            jws(b, i);
            if b.get(*i) == Some(&b'}') {
                *i += 1;
                return Ok(Json::Obj(o));
            }
            loop {
                jws(b, i);
                let k = match jv(b, i)? {
                    Json::Str(s) => s,
                    _ => return Err("object key".into()),
                };
                jws(b, i);
                if b.get(*i) != Some(&b':') {
                    return Err("expected ':'".into());
                }
                *i += 1;
                let v = jv(b, i)?;
                o.push((k, v));
                jws(b, i);
                match b.get(*i) {
                    Some(b',') => *i += 1,
                    Some(b'}') => {
                        *i += 1;
                        return Ok(Json::Obj(o));
                    }
                    _ => return Err("expected ',' or '}'".into()),
                }
            }
        }
        Some(b'[') => {
            *i += 1;
            let mut a = Vec::new();
            jws(b, i);
            if b.get(*i) == Some(&b']') {
                *i += 1;
                return Ok(Json::Arr(a));
            }
            loop {
                a.push(jv(b, i)?);
                jws(b, i);
                match b.get(*i) {
                    Some(b',') => *i += 1,
                    Some(b']') => {
                        *i += 1;
                        return Ok(Json::Arr(a));
                    }
                    _ => return Err("expected ',' or ']'".into()),
                }
            }
        }
        Some(b'"') => {
            *i += 1;
            let mut s = Vec::new();
            while *i < b.len() && b[*i] != b'"' {
                if b[*i] == b'\\' {
                    *i += 1;
                    match b.get(*i) {
                        Some(b'n') => s.push(b'\n'),
                        Some(b't') => s.push(b'\t'),
                        Some(&c) if c == b'"' || c == b'\\' || c == b'/' => s.push(c),
                        _ => return Err("unsupported escape".into()),
                    }
                } else {
                    s.push(b[*i]);
                }
                *i += 1;
            }
            *i += 1;
            Ok(Json::Str(String::from_utf8(s).map_err(|e| e.to_string())?))
        }
        Some(b't') if b[*i..].starts_with(b"true") => {
            *i += 4;
            Ok(Json::Bool(true))
        }
        Some(b'f') if b[*i..].starts_with(b"false") => {
            *i += 5;
            Ok(Json::Bool(false))
        }
        Some(b'n') if b[*i..].starts_with(b"null") => {
            *i += 4;
            Ok(Json::Null)
        }
        Some(_) => {
            let st = *i;
            while *i < b.len() && (b[*i] == b'-' || b[*i] == b'+' || b[*i] == b'.' || b[*i] == b'e' || b[*i] == b'E' || b[*i].is_ascii_digit()) {
                *i += 1;
            }
            if st == *i {
                return Err(format!("unexpected byte at {st}"));
            }
            Ok(Json::Num(String::from_utf8_lossy(&b[st..*i]).to_string()))
        }
    }
}

fn bits_of(j: &Json) -> Result<Vec<u8>, String> {
    j.arr().ok_or("array expected")?.iter().map(|x| x.int().map(|v| (v & 1) as u8).ok_or_else(|| "int expected".to_string())).collect()
}

/// Read a stabrank bound file's witness for the `qubit_T` orbit into terms: each coefficient
/// string is parsed exactly and multiplied by `(√2/2)^k` (the normalisation of a `k`-dimensional
/// flat state, `1/√(2^k)`), so `Σ coef · dense` is compared with the NORMALISED `|T⟩^{⊗m}`.
pub fn terms_from_witness_json(text: &str) -> Result<(usize, Vec<Term>), String> {
    let j = Json::parse(text)?;
    let m = j.get("m").and_then(|x| x.int()).ok_or("no m")? as usize;
    let w = j.get("witness").ok_or("no witness")?;
    let ts = w.get("terms").and_then(|x| x.arr()).ok_or("no terms")?;
    let cs = w.get("coeffs").and_then(|x| x.arr()).ok_or("no coeffs")?;
    if ts.len() != cs.len() {
        return Err("terms/coeffs length".into());
    }
    let half_sqrt2 = Q24::sqrt2().mul(&Q24::ratio(1, 2));
    let mut out = Vec::new();
    for (t, c) in ts.iter().zip(cs) {
        let x0 = bits_of(t.get("x0").ok_or("x0")?)?;
        let wr: Result<Vec<Vec<u8>>, String> = t.get("W").and_then(|x| x.arr()).ok_or("W")?.iter().map(bits_of).collect();
        let qr: Result<Vec<Vec<u8>>, String> = match t.get("Q") {
            Some(q) => q.arr().ok_or("Q")?.iter().map(bits_of).collect(),
            None => Ok(vec![]),
        };
        let l: Vec<u8> = match t.get("l") {
            Some(l) => l.arr().ok_or("l")?.iter().map(|x| (x.int().unwrap_or(0).rem_euclid(4)) as u8).collect(),
            None => vec![],
        };
        let k = t.get("k").and_then(|x| x.int()).ok_or("k")? as usize;
        let wr = wr?;
        if wr.len() != k {
            return Err("k != rows of W".into());
        }
        let coef = Q24::parse(c.str().ok_or("coeff string")?)?.mul(&half_sqrt2.pow(k as u32));
        out.push(Term { coef, state: State::Raw(RawTerm { n: x0.len(), x0, w: wr, q: qr?, l }) });
    }
    Ok((m, out))
}

/// Write terms (word states) as a stabrank bound file for `qubit_T`, in stabrank's schema:
/// each term recognised into the canonical flat-and-phase form, its scalar and the `√(2^k)`
/// normalisation folded into an exact coefficient string.
pub fn witness_json(terms: &[Term], m: usize, provenance: &str, notes: &str) -> String {
    let mut ts = Vec::new();
    let mut cs = Vec::new();
    for t in terms {
        let g = dense_of(&t.state).unwrap();
        let st = Stab::recognize_gi(m, &g).expect("term is a stabilizer state");
        let c0 = Q24::from_gi(g[st.x0 as usize]);
        let coef = t.coef.mul(&c0).mul(&Q24::sqrt2().pow(st.k as u32));
        ts.push(format!("      {}", st.to_stabrank_json()));
        cs.push(format!("      \"{}\"", coef.to_sympy()));
    }
    format!(
        "{{\n  \"schema_version\": \"0.1\",\n  \"orbit\": \"qubit_T\",\n  \"m\": {},\n  \"direction\": \"upper\",\n  \"rank\": {},\n  \"witness\": {{\n    \"terms\": [\n{}\n    ],\n    \"coeffs\": [\n{}\n    ]\n  }},\n  \"provenance\": {},\n  \"notes\": \"{}\"\n}}\n",
        m,
        terms.len(),
        ts.join(",\n"),
        cs.join(",\n"),
        provenance,
        notes.replace('"', "'")
    )
}
