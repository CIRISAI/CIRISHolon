//! STABFID-6B (`conformance/rank/STABFID6B_PREREG.md`, G1, G2): exact stabilizer-alignment test
//! over all stabilizer projectors of rank `2^m < 2^n` for `Z[i]` targets, and the isotropic
//! subspace machinery enumeration B of G2 is built on.
//!
//! STUB: the signatures the failing tests of `tests/stabfid6b.rs` are written against.
#![allow(unused_variables)]

/// A Gaussian-integer amplitude `(re, im)`.
pub type Zi = (i64, i64);

pub fn sp(n: usize, v1: u32, v2: u32) -> u32 {
    todo!()
}
pub fn mul_sign(n: usize, v1: u32, v2: u32) -> u8 {
    todo!()
}
pub fn rref(basis: &[u32]) -> Vec<u32> {
    todo!()
}
pub fn isotropic_subspaces(n: usize, r: usize) -> Vec<Vec<u32>> {
    todo!()
}
pub fn projector_counts(n: usize) -> Vec<(usize, usize, usize)> {
    todo!()
}
pub fn pauli_expectations(psi: &[Zi], n: usize) -> Vec<i128> {
    todo!()
}

#[derive(Clone, Debug)]
pub struct Alignment {
    pub n: usize,
    pub norm: i128,
    pub nmax: Vec<i128>,
    pub count: Vec<usize>,
}

impl Alignment {
    pub fn f0(&self) -> (u128, u128) {
        todo!()
    }
    pub fn f_le_f0(&self, m: usize) -> bool {
        todo!()
    }
    pub fn f0_at_least(&self, num: u128, den: u128) -> bool {
        todo!()
    }
    pub fn lemma11_holds(&self) -> bool {
        todo!()
    }
    pub fn violated_ms(&self) -> Vec<usize> {
        todo!()
    }
    pub fn aligned(&self) -> bool {
        todo!()
    }
}

pub struct Projectors {
    pub n: usize,
    pub subs: Vec<Vec<Vec<u32>>>,
    pub elems: Vec<Vec<Vec<(u32, u8)>>>,
}

impl Projectors {
    pub fn new(n: usize) -> Projectors {
        todo!()
    }
    pub fn total(&self) -> usize {
        todo!()
    }
    pub fn alignment(&self, psi: &[Zi]) -> Alignment {
        todo!()
    }
}
