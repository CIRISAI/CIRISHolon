//! Are two stabilizer decompositions of `|H⟩^{⊗m}` the same decomposition up to the symmetries
//! of the target? An exact test, on the engine's own stabilizer type ([`crate::stabrank::Stab`]).
//!
//! # The group, and its order
//!
//! Two decompositions `|H⟩^{⊗n} = Σ c_i |s_i⟩` are EQUIVALENT when one maps to the other by a
//! symmetry of the target acting on the terms: a permutation of the copies, the single-qubit
//! Clifford stabiliser of `|H⟩` on each copy, complex conjugation, and (free) reordering and
//! rephasing of terms (a term is a RAY: [`Stab`] is canonical per ray, and the six terms are
//! linearly independent, so the term set fixes the coefficients).
//!
//! * `|H⟩ = cos(π/8)|0⟩ + sin(π/8)|1⟩` is the Bloch vector `(1,0,1)/√2`. The 24 single-qubit
//!   Cliffords (mod phase) are the 24 rotations of the octahedral group; those fixing that axis
//!   are exactly `{I, H}` — order **2** ([`clifford_stabiliser_of_h`] enumerates the closure of
//!   `⟨H, S⟩` as integer Bloch matrices and filters; no float).
//! * Complex conjugation fixes `|H⟩` (it is real). It acts on one qubit as `y → −y` on the Bloch
//!   sphere, so it is global (an antiunitary on one tensor factor is not an operator on the
//!   product); it commutes with permutations and with `H` and maps a stabilizer ray to one.
//! * Group: `S_n ⋉ (ℤ₂)^n × ℤ₂(conj)`, order `n!·2^n·2` — **92 160** at `n = 6`
//!   ([`group_order`]). The unitary part is the prereg's `S_n × H^{⊗subset}` of
//!   [`crate::stabrank::symmetry_group`]; the antiunitary doubling is added here.
//!
//! # The decision
//!
//! Cheap exact invariants first ([`invariants`]): the multiset of `|⟨s_i|s_j⟩|²` (Gram moduli), the multiset of `|c_i|²`, all as exact integers. (The multiset of term dimensions is NOT one: a Hadamard on a copy changes a
//! term's dimension, so it cannot separate classes; it is reported only.) If they
//! differ the answer is NOT EQUIVALENT with no search. If they agree, [`find_equivalence`]
//! searches the whole group (bound: 92 160 elements; for each, one image of one term, looked
//! up in the other set, and a full check on a hit) and returns an element that is then verified
//! to carry one set onto the other, or `None`. The search is exhaustive, so `None` is a proof.

use crate::affine::cyc_is_zero;
use crate::ledger::Cyc;
use crate::stabrank::{cyc_sqrt2, exact_solve, target_cyc, Gi, Rng, Stab, Witness, ABSENT};
use std::collections::HashSet;

/// `(perm, hmask, conj)`: conjugate if `conj`, Hadamards on `hmask`, then permute (old qubit `c`
/// goes to `perm[c]`) — the order of [`Stab::act`].
#[derive(Clone, Debug, PartialEq, Eq)]
pub struct GroupElt {
    pub perm: Vec<u8>,
    pub hmask: u32,
    pub conj: bool,
}

/// A decomposition on record: its terms, and the coefficients exactly as the source file wrote
/// them (strings), when it had any.
#[derive(Clone, Debug)]
pub struct Decomp {
    pub label: String,
    pub terms: Vec<Stab>,
    pub file_coeffs: Option<Vec<String>>,
}

impl Decomp {
    pub fn from_terms(label: &str, terms: Vec<Stab>) -> Decomp {
        Decomp { label: label.to_string(), terms, file_coeffs: None }
    }
}

pub fn group_order(n: usize) -> usize {
    (1..=n).product::<usize>() * (1usize << n) * 2
}

// ------------------------------------------------------------- the single-qubit stabiliser ----

type M3 = [[i8; 3]; 3];

fn mm(a: &M3, b: &M3) -> M3 {
    let mut o = [[0i8; 3]; 3];
    for i in 0..3 {
        for j in 0..3 {
            o[i][j] = (0..3).map(|k| a[i][k] * b[k][j]).sum();
        }
    }
    o
}

/// The single-qubit Cliffords (as integer Bloch rotations, mod phase) that fix the Bloch axis of
/// `|H⟩`, `(1,0,1)`. The closure of `⟨H, S⟩` has 24 elements; the answer is `{I, H}`.
pub fn clifford_stabiliser_of_h() -> Vec<[[i8; 3]; 3]> {
    let id: M3 = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
    let h: M3 = [[0, 0, 1], [0, -1, 0], [1, 0, 0]]; // (x,y,z) -> (z,-y,x)
    let s: M3 = [[0, -1, 0], [1, 0, 0], [0, 0, 1]]; // (x,y,z) -> (-y,x,z)
    let mut all = vec![id];
    let mut i = 0;
    while i < all.len() {
        for g in [&h, &s] {
            let p = mm(g, &all[i]);
            if !all.contains(&p) {
                all.push(p);
            }
        }
        i += 1;
    }
    assert_eq!(all.len(), 24, "the Clifford group mod phase has 24 elements");
    all.into_iter()
        .filter(|m| (0..3).all(|r| m[r][0] + m[r][2] == [1, 0, 1][r]))
        .collect()
}

// -------------------------------------------------------------------------- the action ----

/// Complex conjugation of a ray (phase exponents negate).
pub fn conj(s: &Stab) -> Stab {
    let ph: Vec<u8> = s.phases().iter().map(|&e| if e == ABSENT { ABSENT } else { (4 - e) & 3 }).collect();
    Stab::from_phases(s.n as usize, &ph).expect("the conjugate of a stabilizer state is one")
}

/// The phase gate `S = diag(1, i)` on qubit `q` (NOT a symmetry of `|H⟩`; used to build a
/// decomposition of a different state).
pub fn s_gate(s: &Stab, q: usize) -> Stab {
    let ph: Vec<u8> = s
        .phases()
        .iter()
        .enumerate()
        .map(|(x, &e)| if e == ABSENT { ABSENT } else { (e + ((x >> q) & 1) as u8) & 3 })
        .collect();
    Stab::from_phases(s.n as usize, &ph).expect("S maps stabilizer states to stabilizer states")
}

/// A different stabilizer state of the same dimension: `l_0 → l_0 + 1`.
pub fn alter_term(s: &Stab) -> Stab {
    let mut t = s.clone();
    t.l[0] = (t.l[0] + 1) & 3;
    Stab::from_phases(s.n as usize, &t.phases()).expect("still a stabilizer state")
}

pub fn act(s: &Stab, g: &GroupElt) -> Stab {
    let c = if g.conj { conj(s) } else { s.clone() };
    let h = if g.hmask == 0 { c } else { c.hadamard(g.hmask) };
    h.permute(&g.perm)
}

pub fn sorted(terms: &[Stab]) -> Vec<Stab> {
    let mut v = terms.to_vec();
    v.sort();
    v
}

/// The image of a term set, sorted (a set of rays, so order is immaterial).
pub fn apply_to_set(terms: &[Stab], g: &GroupElt) -> Vec<Stab> {
    sorted(&terms.iter().map(|s| act(s, g)).collect::<Vec<_>>())
}

pub fn random_element(n: usize, rng: &mut Rng) -> GroupElt {
    let mut perm: Vec<u8> = (0..n as u8).collect();
    for i in (1..n).rev() {
        perm.swap(i, rng.below(i + 1));
    }
    GroupElt { perm, hmask: rng.below(1 << n) as u32, conj: rng.next() & 1 == 1 }
}

fn all_perms(n: usize) -> Vec<Vec<u8>> {
    fn rec(p: &mut Vec<u8>, i: usize, out: &mut Vec<Vec<u8>>) {
        if i == p.len() {
            out.push(p.clone());
            return;
        }
        for j in i..p.len() {
            p.swap(i, j);
            rec(p, i + 1, out);
            p.swap(i, j);
        }
    }
    let mut out = Vec::new();
    rec(&mut (0..n as u8).collect(), 0, &mut out);
    out
}

/// The exhaustive decision. `Some(g)` with `g·a = b` as sets of rays (verified), or `None`:
/// no element of the full group (order [`group_order`]) carries `a` onto `b`.
pub fn find_equivalence(a: &[Stab], b: &[Stab]) -> Option<GroupElt> {
    if a.len() != b.len() || a.is_empty() {
        return None;
    }
    let n = a[0].n as usize;
    let bset: HashSet<&Stab> = b.iter().collect();
    let target = sorted(b);
    let perms = all_perms(n);
    for cj in [false, true] {
        let c0 = if cj { conj(&a[0]) } else { a[0].clone() };
        for h in 0..(1u32 << n) {
            let ha = if h == 0 { c0.clone() } else { c0.hadamard(h) };
            for p in &perms {
                if bset.contains(&ha.permute(p)) {
                    let g = GroupElt { perm: p.clone(), hmask: h, conj: cj };
                    if apply_to_set(a, &g) == target {
                        return Some(g);
                    }
                }
            }
        }
    }
    None
}

/// Partition decompositions into classes (indices), by [`find_equivalence`].
pub fn partition(ds: &[Decomp]) -> Vec<Vec<usize>> {
    let mut classes: Vec<Vec<usize>> = Vec::new();
    'next: for i in 0..ds.len() {
        for c in classes.iter_mut() {
            if find_equivalence(&ds[c[0]].terms, &ds[i].terms).is_some() {
                c.push(i);
                continue 'next;
            }
        }
        classes.push(vec![i]);
    }
    classes
}

// ------------------------------------------------------------------------ invariants ----

#[derive(Clone, Debug, PartialEq, Eq)]
pub struct Invariants {
    /// sorted term dimensions. NOT invariant under the group (a Hadamard changes a term's
    /// dimension); reported only. Compare [`Invariants::group_invariant`].
    pub dims: Vec<u8>,
    /// sorted `|⟨s_i|s_j⟩|²` (normalised states), each as `(odd-reduced numerator, power of 2
    /// in the denominator)`, `i < j`
    pub gram: Vec<(i128, u32)>,
    /// sorted `|c_i|²` up to the common factor `cos^12(π/8)`, as the reduced triple
    /// `(P·2^k, Q·2^k, den²)` for `|α|² = P + Q√2` (empty if the terms do not span `|H⟩^{⊗n}`)
    pub coeffs: Vec<(i128, i128, i128)>,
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

impl Invariants {
    /// The part that is constant on an equivalence class: Gram moduli and coefficient moduli.
    pub fn group_invariant(&self) -> (&Vec<(i128, u32)>, &Vec<(i128, i128, i128)>) {
        (&self.gram, &self.coeffs)
    }
}

pub fn invariants(d: &Decomp) -> Invariants {
    let t = &d.terms;
    let mut dims: Vec<u8> = t.iter().map(|s| s.k).collect();
    dims.sort();
    let vs: Vec<Vec<Gi>> = t.iter().map(|s| s.gi_vec()).collect();
    let mut gram = Vec::new();
    for i in 0..t.len() {
        for j in i + 1..t.len() {
            let mut ip = Gi::ZERO;
            for x in 0..vs[i].len() {
                ip = ip.add(vs[i][x].conj().mul(vs[j][x]));
            }
            let mut num = ip.norm();
            let mut sh = (t[i].k + t[j].k) as u32;
            while sh > 0 && num != 0 && num % 2 == 0 {
                num /= 2;
                sh -= 1;
            }
            if num == 0 {
                sh = 0;
            }
            gram.push((num, sh));
        }
    }
    gram.sort();
    let mut coeffs = Vec::new();
    if let Some(w) = exact_solve(t) {
        for (j, s) in t.iter().enumerate() {
            let (a, b) = (w.alpha_a[j], w.alpha_b[j]);
            let p = a.norm() + 2 * b.norm();
            let q = 2 * a.mul(b.conj()).re;
            let sc = 1i128 << s.k;
            let (p, q, dd) = (p * sc, q * sc, w.den * w.den);
            let g = gcd(gcd(p, q), dd).max(1);
            coeffs.push((p / g, q / g, dd / g));
        }
        coeffs.sort();
    }
    Invariants { dims, gram, coeffs }
}

/// `|c_j|` for the normalised terms, in `|H⟩^{⊗n} = Σ c_j |ŝ_j⟩`, floats for display only.
pub fn coeff_moduli(d: &Decomp) -> Vec<f64> {
    let w = match exact_solve(&d.terms) {
        Some(w) => w,
        None => return vec![],
    };
    let cos6 = (std::f64::consts::PI / 8.0).cos().powi(d.terms[0].n as i32);
    let mut v: Vec<f64> = d
        .terms
        .iter()
        .enumerate()
        .map(|(j, s)| {
            let (a, b) = (w.alpha_a[j], w.alpha_b[j]);
            let p = (a.norm() + 2 * b.norm()) as f64;
            let q = (2 * a.mul(b.conj()).re) as f64;
            cos6 * (p + q * 2f64.sqrt()).max(0.0).sqrt() * 2f64.powf(s.k as f64 / 2.0) / w.den as f64
        })
        .collect();
    v.sort_by(|a, b| b.partial_cmp(a).unwrap());
    v
}

// ------------------------------------------------------------------- exact verification ----

/// Do the terms sum to `|H⟩^{⊗6}` (any `n`) exactly? Solve for the coefficients over `ℤ[i]`
/// (`exact_solve`, which needs independent terms) and re-accept in the ledger ring `Cyc`.
pub fn check_sums_to_h6(d: &Decomp) -> Result<Witness, String> {
    let w = exact_solve(&d.terms).ok_or("terms are dependent or |H>^n is not in their span")?;
    if w.accept_cyc() {
        Ok(w)
    } else {
        Err("Cyc acceptance failed".into())
    }
}

/// A value of `ℚ(ζ₈)`: `num / den`, `den > 0`.
#[derive(Clone, Copy)]
struct Val {
    num: Cyc,
    den: i128,
}

fn ci(n: i128) -> Cyc {
    Cyc { c: [n, 0, 0, 0], m: 0 }
}

impl Val {
    fn int(n: i128) -> Val {
        Val { num: ci(n), den: 1 }
    }
    fn add(self, o: Val) -> Val {
        Val { num: self.num.mul(ci(o.den)).add(o.num.mul(ci(self.den))), den: self.den * o.den }
    }
    fn mul(self, o: Val) -> Val {
        Val { num: self.num.mul(o.num), den: self.den * o.den }
    }
    fn neg(self) -> Val {
        Val { num: self.num.mul(ci(-1)), den: self.den }
    }
}

struct P<'a> {
    s: &'a [u8],
    i: usize,
}

impl<'a> P<'a> {
    fn ws(&mut self) {
        while self.i < self.s.len() && self.s[self.i] == b' ' {
            self.i += 1;
        }
    }
    fn eat(&mut self, t: &str) -> bool {
        self.ws();
        if self.s[self.i..].starts_with(t.as_bytes()) {
            self.i += t.len();
            true
        } else {
            false
        }
    }
    fn expr(&mut self) -> Result<Val, String> {
        let mut v = self.term()?;
        loop {
            if self.eat("+") {
                v = v.add(self.term()?);
            } else if self.eat("-") {
                v = v.add(self.term()?.neg());
            } else {
                return Ok(v);
            }
        }
    }
    fn term(&mut self) -> Result<Val, String> {
        let mut v = self.unary()?;
        loop {
            if self.eat("*") {
                v = v.mul(self.unary()?);
            } else if self.eat("/") {
                let d = self.unary()?;
                if d.den != 1 || d.num.c[1..].iter().any(|&x| x != 0) || d.num.m != 0 || d.num.c[0] <= 0 {
                    return Err("division by a non-positive integer only".into());
                }
                v = Val { num: v.num, den: v.den * d.num.c[0] };
            } else {
                return Ok(v);
            }
        }
    }
    fn unary(&mut self) -> Result<Val, String> {
        if self.eat("-") {
            return Ok(self.unary()?.neg());
        }
        self.atom()
    }
    fn rational_exp(&mut self) -> Result<(i128, i128), String> {
        let paren = self.eat("(");
        let p = self.int()?;
        let q = if self.eat("/") { self.int()? } else { 1 };
        if paren && !self.eat(")") {
            return Err("exponent paren".into());
        }
        Ok((p, q))
    }
    fn int(&mut self) -> Result<i128, String> {
        self.ws();
        let st = self.i;
        while self.i < self.s.len() && self.s[self.i].is_ascii_digit() {
            self.i += 1;
        }
        std::str::from_utf8(&self.s[st..self.i]).unwrap().parse().map_err(|_| format!("integer expected at {st}"))
    }
    fn atom(&mut self) -> Result<Val, String> {
        self.ws();
        if self.eat("(") {
            let v = self.expr()?;
            if !self.eat(")") {
                return Err("missing )".into());
            }
            return Ok(v);
        }
        if self.eat("sqrt(2)") {
            return Ok(Val { num: cyc_sqrt2(), den: 1 });
        }
        if self.eat("I") {
            return Ok(Val { num: Gi::new(0, 1).to_cyc(), den: 1 });
        }
        if self.eat("cos(pi/8)") {
            if !self.eat("**") {
                return Err("bare cos(pi/8) is not in the ring".into());
            }
            let (p, q) = self.rational_exp()?;
            if q != 1 || p % 2 != 0 {
                return Err("cos(pi/8) needs an even integer power".into());
            }
            // cos² = (2 + √2)/4
            let base = Val { num: ci(2).add(cyc_sqrt2()), den: 4 };
            let mut v = Val::int(1);
            for _ in 0..p / 2 {
                v = v.mul(base);
            }
            return Ok(v);
        }
        let n = self.int()?;
        if self.eat("**") {
            let (p, q) = self.rational_exp()?;
            if n != 2 || !(q == 1 || q == 2) || p < 0 {
                return Err("only 2**(p/q), q in {1,2}".into());
            }
            let mut v = Val::int(1);
            let whole = if q == 1 { p } else { p / 2 };
            for _ in 0..whole {
                v = v.mul(Val::int(2));
            }
            if q == 2 && p % 2 == 1 {
                v = v.mul(Val { num: cyc_sqrt2(), den: 1 });
            }
            return Ok(v);
        }
        Ok(Val::int(n))
    }
}

fn eval(s: &str) -> Result<Val, String> {
    let mut p = P { s: s.as_bytes(), i: 0 };
    let v = p.expr()?;
    p.ws();
    if p.i != s.len() {
        return Err(format!("trailing input in coefficient {s:?}"));
    }
    Ok(v)
}

/// Check the coefficients the FILE wrote (not our own solve): `Σ c_j ŝ_j = |H⟩^{⊗n}` exactly in
/// `ℚ(ζ₈)`, under the convention (normalised or unnormalised terms) that makes it true. Returns
/// the convention's name.
pub fn check_file_coeffs(d: &Decomp) -> Result<&'static str, String> {
    let cs = d.file_coeffs.as_ref().ok_or("no coefficients in the file")?;
    let n = d.terms[0].n as usize;
    let vals: Vec<Val> = cs.iter().map(|c| eval(c)).collect::<Result<_, _>>()?;
    let v = target_cyc(n);
    // |H>^n = cos^n(π/8) v ; n even here
    let t = eval(&format!("cos(pi/8)**{n}"))?;
    let vs: Vec<Vec<Cyc>> = d.terms.iter().map(|s| s.cyc_vec()).collect();
    for (name, norm) in [("normalised terms", true), ("unnormalised terms", false)] {
        let cj: Vec<Val> = vals
            .iter()
            .zip(&d.terms)
            .map(|(c, s)| {
                if !norm {
                    return *c;
                }
                // · 2^{-k/2} = · √2^k / 2^k
                let mut x = *c;
                for _ in 0..s.k {
                    x = x.mul(Val { num: cyc_sqrt2(), den: 2 });
                }
                x
            })
            .collect();
        let mut ok = true;
        for x in 0..(1usize << n) {
            let mut acc = Val::int(0);
            for (j, c) in cj.iter().enumerate() {
                acc = acc.add(Val { num: c.num.mul(vs[j][x]), den: c.den });
            }
            let rhs = Val { num: t.num.mul(v[x]), den: t.den };
            let diff = acc.add(rhs.neg());
            if !cyc_is_zero(diff.num) {
                ok = false;
                break;
            }
        }
        if ok {
            return Ok(name);
        }
    }
    Err("neither normalisation reproduces |H>^n".into())
}

// ----------------------------------------------------------------------------- loaders ----

#[derive(Debug, Clone)]
enum J {
    Num(i64),
    Str(String),
    Arr(Vec<J>),
    Obj(Vec<(String, J)>),
    Other,
}

struct JP<'a> {
    s: &'a [u8],
    i: usize,
}

impl<'a> JP<'a> {
    fn ws(&mut self) {
        while self.i < self.s.len() && (self.s[self.i] as char).is_whitespace() {
            self.i += 1;
        }
    }
    fn val(&mut self) -> Result<J, String> {
        self.ws();
        match self.s.get(self.i).copied() {
            Some(b'{') => {
                self.i += 1;
                let mut o = Vec::new();
                loop {
                    self.ws();
                    if self.s[self.i] == b'}' {
                        self.i += 1;
                        return Ok(J::Obj(o));
                    }
                    let k = match self.val()? {
                        J::Str(k) => k,
                        _ => return Err("object key".into()),
                    };
                    self.ws();
                    if self.s[self.i] != b':' {
                        return Err("expected :".into());
                    }
                    self.i += 1;
                    o.push((k, self.val()?));
                    self.ws();
                    if self.s[self.i] == b',' {
                        self.i += 1;
                    }
                }
            }
            Some(b'[') => {
                self.i += 1;
                let mut a = Vec::new();
                loop {
                    self.ws();
                    if self.s[self.i] == b']' {
                        self.i += 1;
                        return Ok(J::Arr(a));
                    }
                    a.push(self.val()?);
                    self.ws();
                    if self.s[self.i] == b',' {
                        self.i += 1;
                    }
                }
            }
            Some(b'"') => {
                self.i += 1;
                let mut out = Vec::new();
                while self.s[self.i] != b'"' {
                    if self.s[self.i] == b'\\' {
                        self.i += 1;
                    }
                    out.push(self.s[self.i]);
                    self.i += 1;
                }
                self.i += 1;
                Ok(J::Str(String::from_utf8(out).map_err(|e| e.to_string())?))
            }
            Some(c) if c == b'-' || c.is_ascii_digit() => {
                let st = self.i;
                self.i += 1;
                while self.i < self.s.len() && (self.s[self.i].is_ascii_digit() || b".eE+-".contains(&self.s[self.i])) {
                    self.i += 1;
                }
                let t = std::str::from_utf8(&self.s[st..self.i]).unwrap();
                Ok(t.parse::<i64>().map(J::Num).unwrap_or(J::Other))
            }
            Some(_) => {
                while self.i < self.s.len() && self.s[self.i].is_ascii_alphabetic() {
                    self.i += 1;
                }
                Ok(J::Other)
            }
            None => Err("eof".into()),
        }
    }
}

fn get<'a>(j: &'a J, k: &str) -> Result<&'a J, String> {
    match j {
        J::Obj(o) => o.iter().find(|(kk, _)| kk == k).map(|(_, v)| v).ok_or(format!("missing {k}")),
        _ => Err(format!("not an object at {k}")),
    }
}

fn arr(j: &J) -> Result<&Vec<J>, String> {
    match j {
        J::Arr(a) => Ok(a),
        _ => Err("array expected".into()),
    }
}

fn bits(j: &J) -> Result<Vec<u8>, String> {
    arr(j)?
        .iter()
        .map(|x| match x {
            J::Num(n) => Ok(n.rem_euclid(4) as u8),
            _ => Err("number expected".to_string()),
        })
        .collect()
}

/// Read stabrank's submission format (`witness.terms[]` with `k, x0, W, Q, l`, and
/// `witness.coeffs`).
pub fn parse_json_witness(label: &str, text: &str) -> Result<Decomp, String> {
    let j = JP { s: text.as_bytes(), i: 0 }.val()?;
    let wit = get(&j, "witness")?;
    let m = match get(&j, "m")? {
        J::Num(n) => *n as usize,
        _ => return Err("m".into()),
    };
    let mut terms = Vec::new();
    for t in arr(get(wit, "terms")?)? {
        let x0 = bits(get(t, "x0")?)?;
        let w: Vec<Vec<u8>> = arr(get(t, "W")?)?.iter().map(bits).collect::<Result<_, _>>()?;
        let q: Vec<Vec<u8>> = arr(get(t, "Q")?)?.iter().map(bits).collect::<Result<_, _>>()?;
        let l = bits(get(t, "l")?)?;
        terms.push(Stab::from_stabrank(m, &x0, &w, &q, &l).ok_or("malformed term")?);
    }
    let file_coeffs = match get(wit, "coeffs") {
        Ok(c) => Some(
            arr(c)?
                .iter()
                .map(|x| match x {
                    J::Str(s) => Ok(s.clone()),
                    _ => Err("coefficient string expected".to_string()),
                })
                .collect::<Result<Vec<_>, _>>()?,
        ),
        Err(_) => None,
    };
    Ok(Decomp { label: label.to_string(), terms, file_coeffs })
}

/// Read a flat `dec` file (`classes6.txt`, `known/*.txt`): one [`Decomp`] per `dec` header.
pub fn parse_classes(prefix: &str, text: &str) -> Vec<Decomp> {
    crate::stabrank::parse_known(text)
        .into_iter()
        .map(|(_, _, src, terms)| Decomp { label: format!("{prefix}:{src}"), terms, file_coeffs: None })
        .collect()
}
