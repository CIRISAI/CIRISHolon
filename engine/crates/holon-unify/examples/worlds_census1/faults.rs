//! The thirty plants of the stake: each is a switch in the instrument (`Faults`), installed by `plants`, and each names the checks that must convict it.

use holon_unify::lorentz3::CutPlants;

#[derive(Clone, Copy, Default, Debug)]
pub struct Faults {
    /// plants 1-5, 10, 14, 22, 23: the constructor
    pub cut: CutPlants,
    /// 6: the empty mask emitted twice
    pub enum_dup: bool,
    /// 7: offsets counted `3m` per cut
    pub enum_raw: bool,
    /// 8: `shares` returns `p / 3m`
    pub thirds_linear: bool,
    /// 9: `v` not divided by `N`
    pub speed_per_beat: bool,
    /// 11: `X_1` raised by `2e-7`
    pub axis_bias: bool,
    /// 12: E1 returns zeros
    pub e1_blind: bool,
    /// 13: `w_o` without the factor 3
    pub w_raw: bool,
    /// 15: P's own `PV` enters `T*_P`
    pub remainder_leak: bool,
    /// 16, 17, 28: the overlap measure
    pub overlap_signed: bool,
    pub overlap_all: bool,
    pub z_as_axis: bool,
    /// 18: `Rv` without the mirrored links
    pub rev_no_mirror: bool,
    /// 19: P's places embedded one place off
    pub refine_off_by_one: bool,
    /// 20: a constant non-excluded column injected into the record
    pub column_plant: bool,
    /// 21: `w_o` taken from another cut with the same `m`
    pub w_from_wrong_cut: bool,
    /// 24: kind R W4a measured from the base list's place 0
    pub rel_from_base_zero: bool,
    /// 25: W4b read at the base words
    pub w4b_base_words: bool,
    /// 26: the frame count computed from `m`
    pub w3a_from_m: bool,
    /// 27: W5 bar 1.5 (with the speeds it would hide, 25% too large)
    pub speed_cap_loose: bool,
    /// 29: Scan B divides by the rest's spread
    pub scan_div0: bool,
    /// 30: the scans run on the excluded columns
    pub scan_inputs: bool,
}

pub struct PlantRow {
    pub n: usize,
    pub name: &'static str,
    /// the checks (gate tags) that must FAIL for the plant to be caught
    pub convicted_by: &'static [&'static str],
    pub set: fn(&mut Faults),
}

pub const PLANTS: [PlantRow; 30] = [
    PlantRow { n: 1, name: "cut_noop", convicted_by: &["G-LIST", "G-V"], set: |f| f.cut.cut_noop = true },
    PlantRow { n: 2, name: "cut_weight", convicted_by: &["G-U"], set: |f| f.cut.cut_weight = true },
    PlantRow { n: 3, name: "offset_noop", convicted_by: &["G-OFF"], set: |f| f.cut.offset_noop = true },
    PlantRow { n: 4, name: "C_with_R_slots", convicted_by: &["G-SLOTS"], set: |f| f.cut.c_with_r_slots = true },
    PlantRow { n: 5, name: "offset_plus1", convicted_by: &["G-OFF"], set: |f| f.cut.offset_plus1 = true },
    PlantRow { n: 6, name: "enum_dup", convicted_by: &["G-COUNT"], set: |f| f.enum_dup = true },
    PlantRow { n: 7, name: "enum_raw", convicted_by: &["G-COUNT"], set: |f| f.enum_raw = true },
    PlantRow { n: 8, name: "thirds_linear", convicted_by: &["G-SHARE"], set: |f| f.thirds_linear = true },
    PlantRow { n: 9, name: "speed_per_beat", convicted_by: &["G-SPEED", "G-SPEED-ALL"], set: |f| f.speed_per_beat = true },
    PlantRow { n: 10, name: "noncov_cut", convicted_by: &["G-OFF"], set: |f| f.cut.noncov_cut = true },
    PlantRow { n: 11, name: "axis_bias", convicted_by: &["G-Part1"], set: |f| f.axis_bias = true },
    PlantRow { n: 12, name: "e1_blind", convicted_by: &["G-b2"], set: |f| f.e1_blind = true },
    PlantRow { n: 13, name: "w_raw", convicted_by: &["G-W"], set: |f| f.w_raw = true },
    PlantRow { n: 14, name: "slots_four", convicted_by: &["G-SLOTS", "G-W3"], set: |f| f.cut.slots_four = true },
    PlantRow { n: 15, name: "remainder_leak", convicted_by: &["G-REM"], set: |f| f.remainder_leak = true },
    PlantRow { n: 16, name: "overlap_signed", convicted_by: &["G-OVERLAP"], set: |f| f.overlap_signed = true },
    PlantRow { n: 17, name: "overlap_all", convicted_by: &["G-OVERLAP"], set: |f| f.overlap_all = true },
    PlantRow { n: 18, name: "rev_no_mirror", convicted_by: &["G-REV"], set: |f| f.rev_no_mirror = true },
    PlantRow { n: 19, name: "refine_off_by_one", convicted_by: &["G-REFINE"], set: |f| f.refine_off_by_one = true },
    PlantRow { n: 20, name: "column_plant", convicted_by: &["G-SCAN"], set: |f| f.column_plant = true },
    PlantRow { n: 21, name: "w_from_wrong_cut", convicted_by: &["G-W"], set: |f| f.w_from_wrong_cut = true },
    PlantRow { n: 22, name: "R_slots_follow", convicted_by: &["G-SLOTS"], set: |f| f.cut.r_slots_follow = true },
    PlantRow { n: 23, name: "R_end_slot", convicted_by: &["G-WRAP"], set: |f| f.cut.r_end_slot = true },
    PlantRow { n: 24, name: "rel_from_base_zero", convicted_by: &["G-REL"], set: |f| f.rel_from_base_zero = true },
    PlantRow { n: 25, name: "w4b_base_words", convicted_by: &["G-HELD-OFF"], set: |f| f.w4b_base_words = true },
    PlantRow { n: 26, name: "w3a_from_m", convicted_by: &["G-W3"], set: |f| f.w3a_from_m = true },
    PlantRow { n: 27, name: "speed_cap_loose", convicted_by: &["G-SPEED-ALL"], set: |f| f.speed_cap_loose = true },
    PlantRow { n: 28, name: "z_as_axis", convicted_by: &["G-Z", "G-OVERLAP"], set: |f| f.z_as_axis = true },
    PlantRow { n: 29, name: "scan_div0", convicted_by: &["G-SCAN"], set: |f| f.scan_div0 = true },
    PlantRow { n: 30, name: "scan_inputs", convicted_by: &["G-SCAN"], set: |f| f.scan_inputs = true },
];

pub fn faults_named(name: &str) -> Option<(Faults, &'static PlantRow)> {
    PLANTS.iter().find(|p| p.name == name || p.n.to_string() == name).map(|p| {
        let mut f = Faults::default();
        (p.set)(&mut f);
        (f, p)
    })
}
