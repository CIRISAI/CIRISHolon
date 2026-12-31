//! The stuffs of the page (`engine/kernel/briefs/STUFF.md`, §4): a row a stuff, in the order of `stuff::`. A weight is
//! over water's, a heat in J/kg/K, a temperature in K, a heat of melting, boiling or burning in J/kg. Oak, cork and
//! rubber char and do not melt: their melting point stands above every heat a parcel is laid at.
use crate::state::*;

/// No melting in reach.
const NEVER: f32 = 50_000.;
pub const STUFFS: [(&str, [f32; 16]); 10] = [
    //            weight  solid   liquid  gas     melts     boils    melting     boiling     kindles burning  pace  keeps strong fast  bounce grip
    ("nickel",  [8.9,   541.,   620.,   400.,   1728.,    3186.,   297_800.,   6_310_000., 0.,     0.,      0.,   0.,   4e6,   60.,  0.50,  0.40]),
    ("gold",    [19.3,  142.,   149.,   100.,   1337.33,  3129.,   63_700.,    1_645_000., 0.,     0.,      0.,   0.,   2e6,   60.,  0.30,  0.40]),
    ("iron",    [7.87,  620.,   824.,   450.,   1811.,    3134.,   247_300.,   6_090_000., 0.,     0.,      0.,   0.,   6e6,   60.,  0.60,  0.40]),
    ("granite", [2.65,  790.,   1400.,  1000.,  1533.,    3500.,   400_000.,   6_000_000., 0.,     0.,      0.,   0.,   4e5,   30.,  0.83,  0.60]),
    ("glass",   [2.5,   840.,   1300.,  1000.,  1273.,    2500.,   100_000.,   6_000_000., 0.,     0.,      0.,   0.,   6e4,   20.,  0.66,  0.40]),
    ("oak",     [0.705, 1630.,  1630.,  1630.,  NEVER,    60_000., 100_000.,   1_000_000., 573.,   18.0e6,  0.25, 0.03, 3e5,   30.,  0.60,  0.50]),
    ("cork",    [0.2,   1500.,  1500.,  1500.,  NEVER,    60_000., 100_000.,   1_000_000., 573.,   26.0e6,  0.35, 0.03, 1e5,   30.,  0.55,  0.60]),
    ("rubber",  [0.92,  1880.,  1880.,  1880.,  NEVER,    60_000., 100_000.,   1_000_000., 623.,   44.0e6,  0.15, 0.03, 1e7,   60.,  0.85,  0.90]),
    ("foam",    [0.05,  1470.,  2000.,  1500.,  513.,     700.,    100_000.,   900_000.,   623.,   40.0e6,  0.50, 0.03, 2e4,   20.,  0.50,  0.50]),
    ("plastic", [0.95,  1700.,  2300.,  1700.,  403.,     720.,    200_000.,   800_000.,   613.,   43.0e6,  0.30, 0.03, 2e5,   30.,  0.45,  0.30]),
];
/// The number of a stuff by its name; water is 0.
pub fn stuff_of(name: &str) -> usize { STUFFS.iter().position(|s| s.0 == name).map_or(0, |k| k + 1) }

impl Splash {
    /// The page's world: heat counted in sixteenths so that a metal's gas has room, parcels laid up to 6,000 K, an open
    /// cell that glows, pieces that break on pieces, no parcel hotter than it is laid, and the ten stuffs. Called once, before a parcel is laid.
    pub fn stuffs(&mut self) {
        self.set_law(law::HEATU, 16.); self.set_law(law::HOT, 6000.); self.set_law(law::FLARE, 8e-9); self.set_law(law::BOTH, 1.); self.set_law(law::CEIL, 1.);
        for (s, (_, row)) in STUFFS.iter().enumerate() { self.st[s + 1] = *row; } self.line();
    }
}
