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
