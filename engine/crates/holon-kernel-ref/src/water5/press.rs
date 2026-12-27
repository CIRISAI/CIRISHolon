//! The book of the push along `z` (`engine/kernel/briefs/SHEET.md`, B2): the `v_*` functions on [`Mirror`].
//!
//! A child of `water5`, as `bench` is, so that it reads `Mirror`'s own fields as `src_s5v/9v_book5.wat` reads the
//! kernel's memory. `v_steps` calls `k_steps(1)` and then books five sums over the molecules. It writes no place, no
//! velocity and no force, so a run by `v_steps` leaves the walk's bits as `k_steps` leaves them.
//!
//! The theorem that the book stands on: with the bath, the zones and the hold off, `Σ M Z (V + (100 F/M) DT)` moves
//! in a step by `DT` times `Σ M V² + 100 Σ Z F`, `V` and `F` those that the step leaves. The walls' push times the
//! height is a sum of its own, so what is left of `Σ Z F` is the virial of the molecules' own forces.

use super::*;

/// The page's words that `v_digest` reads: the count, then the five sums.
pub const BOOK_WORDS: usize = 6;

/// The page's book: the steps booked, and the five sums.
#[derive(Clone, Debug, Default)]
pub struct Press {
    pub count: i64,
    /// `M V²/100`; `Z (F - w)`; `w` at the floor; `-w` at the ceiling; `Z w`. kJ/mol, and kJ/mol/Å for the two pushes.
    pub sums: [f64; 5],
}

impl Mirror {
    /// `v_reset()`: the count and the five sums are 0. The flow's six numbers stay.
    pub fn v_reset(&mut self) {
        self.press = Press::default();
    }

    /// `v_steps(n) -> i32`: `k_steps(1)` and the book, `n` times; -1 at the first step that `k_steps` refuses. With
    /// no molecule nothing is stepped and nothing booked.
    pub fn v_steps(&mut self, n: i32) -> i32 {
        for _ in 0..n {
            if self.k_steps(1) != 0 {
                return -1;
            }
            if self.n5 == 0 {
                return 0;
            }
            self.v_book();
        }
        0
    }

    /// `Σ_k mass[k] x_k / mass_total` over a molecule's sites, the sum from its first product, as the walls' pass
    /// forms a height.
    fn centre(&self, m: usize, x: &[[f64; 3]]) -> f64 {
        let mut s = self.mass(m, 0) * x[3 * m][2];
        for k in 1..self.nsites(m) {
            s = s + (self.mass(m, k) * x[3 * m + k][2]);
        }
        s / self.mtot(m)
    }

    /// The book after a step: the molecules in their order, five sums from 0.0, then each added to the page's.
    fn v_book(&mut self) {
        let kw = self.row_of(WALL).p[0];
        let (lo, hi) = (self.floor5, self.ceil5);
        let mid = 0.5 * (lo + hi);
        let mut s = [0.0f64; 5];
        for m in 0..self.n5 {
            let z = self.centre(m, &self.r5);
            let v = self.centre(m, &self.v5);
            let mut f = self.f5[3 * m][2];
            for k in 1..self.nsites(m) {
                f = f + self.f5[3 * m + k][2];
            }
            let up = z - mid;
            let mut w = 0.0f64;
            if z < lo {
                w = kw * (lo - z);
                s[2] = s[2] + w;
                s[4] = s[4] + (up * w);
            } else if z > hi {
                w = -(kw * (z - hi));
                s[3] = s[3] - w;
                s[4] = s[4] + (up * w);
            }
            s[0] = s[0] + (((self.mtot(m) * v) * v) / ACCEL);
            s[1] = s[1] + (up * (f - w));
        }
        for (sum, x) in self.press.sums.iter_mut().zip(s) {
            *sum = *sum + x;
        }
        self.press.count += 1;
    }

    /// `v_sum(i) -> f64`: sum `i`, 0.0 past the five.
    pub fn v_sum(&self, i: i32) -> f64 {
        usize::try_from(i).ok().and_then(|i| self.press.sums.get(i).copied()).unwrap_or(0.0)
    }

    pub fn v_count(&self) -> i64 {
        self.press.count
    }

    /// `v_digest() -> i64`: FNV-1a 64 over the count and the five sums, 48 bytes.
    pub fn v_digest(&self) -> u64 {
        let mut b = self.press.count.to_le_bytes().to_vec();
        self.press.sums.iter().for_each(|x| b.extend_from_slice(&x.to_le_bytes()));
        debug_assert_eq!(b.len(), 8 * BOOK_WORDS);
        fnv_bytes(&b)
    }

    // ---------------------------------------------------------- the scripts' write, and the test's own readings

    /// The gate's write of the header's `floor5` and `ceil5`.
    pub fn write_walls(&mut self, floor: f64, ceil: f64) {
        self.floor5 = floor;
        self.ceil5 = ceil;
    }

    /// `Σ Z (F - w)` at the state as it stands, as the book forms it, and the sum over the pairs of molecules of
    /// `(Z_i - Z_j) F_ij`, each pair's force read from a pass over that pair alone with the walls out of its reach.
    /// The third number is the sum of the pairs' sizes. The referee's own (V0; no kernel byte).
    pub fn two_virials(&self) -> [f64; 3] {
        let mut all = self.clone();
        all.press = Press::default();
        all.v_book();
        let mut two = self.clone();
        (two.n5, two.floor5, two.ceil5) = (2, -1.0e6, 1.0e6);
        two.framed5 = 0;
        let (reach, l) = (self.r_mol(), self.side5);
        let (mut sum, mut size) = (0.0f64, 0.0f64);
        for i in 0..self.n5 {
            for j in i + 1..self.n5 {
                let d = sub(self.r5[3 * i], self.r5[3 * j]);
                let d = [d[0] - l * (d[0] / l).round(), d[1] - l * (d[1] / l).round(), d[2]];
                if dot(d, d) >= reach * reach {
                    continue;
                }
                for (to, from) in [(0, i), (1, j)] {
                    two.mtype[to] = self.mtype[from];
                    for k in 0..3 {
                        two.r5[3 * to + k] = self.r5[3 * from + k];
                    }
                }
                two.inlist[1] = true;
                two.forces();
                let push: f64 = (0..self.nsites(i)).map(|k| two.f5[k][2]).sum();
                let x = (self.centre(i, &self.r5) - self.centre(j, &self.r5)) * push;
                sum += x;
                size += x.abs();
            }
        }
        [all.press.sums[1], sum, size]
    }
}
