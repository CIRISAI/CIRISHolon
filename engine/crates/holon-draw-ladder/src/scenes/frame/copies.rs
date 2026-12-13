//! Scenes 14 (three copies) and 15 (one read, shared): the walk at a hop of three cells, drawn
//! from the marks the kernel's tier LADDER writes (`engine/kernel/SPEC_LADDER.md`).
use crate::story::{self, Chip};
use crate::Scene;
use holon_draw::ladder::Status;
use holon_draw::Tile;

/// Scene 14's span, from what mass is to one read shared.
pub const COPIES_LO: f64 = super::mass::MASS_HI; // -20.9
pub const COPIES_HI: f64 = -20.2;
/// Scene 15's span, up to why there is something and not nothing.
pub const SHARED_LO: f64 = COPIES_HI; // -20.2
pub const SHARED_HI: f64 = -19.5;
/// `log10` of each scene's unit in metres: one unit is one cell of the picture.
pub const COPIES_UNIT: i32 = -20;
pub const SHARED_UNIT: i32 = -19;

/// Story scene 14.
#[derive(Default)]
pub struct Copies;

/// Story scene 15.
#[derive(Default)]
pub struct Shared;

impl Scene for Copies {
    fn name(&self) -> &'static str {
        "three copies"
    }
    fn unit(&self) -> i32 {
        COPIES_UNIT
    }
    fn status(&self) -> Status {
        Status::Simulated
    }
    fn source(&self) -> &'static str {
        "The walk at a hop of three cells on the kernel's tier LADDER (engine/kernel/SPEC_LADDER.md section 3): each class of cells carries an exact copy of the walk (ForcedThree.lean), and the read on one class gives that copy alone its turns."
    }
    fn span(&self) -> (f64, f64) {
        (COPIES_LO, COPIES_HI)
    }
    fn cut_below(&self) -> bool {
        true
    }
    fn cut_above(&self) -> bool {
        true
    }
    fn story(&self) -> &'static [u8] {
        &[14]
    }
    fn chips(&self, _z: f64) -> Vec<Chip> {
        story::scene(14).chips.to_vec()
    }
    fn tiles(&mut self, _z: f64, _clock: f64, _alpha: f64) -> Vec<Tile> {
        Vec::new()
    }
}

impl Scene for Shared {
    fn name(&self) -> &'static str {
        "one read, shared"
    }
    fn unit(&self) -> i32 {
        SHARED_UNIT
    }
    fn status(&self) -> Status {
        Status::Simulated
    }
    fn source(&self) -> &'static str {
        "A thing spread over the three classes crosses the read on one class on the kernel's tier LADDER (engine/kernel/SPEC_LADDER.md section 3): a third of it is caught and turns (ThirdShare.lean); the top quark's mass from that third is THIRD-JOIN-1's banked run."
    }
    fn span(&self) -> (f64, f64) {
        (SHARED_LO, SHARED_HI)
    }
    fn cut_below(&self) -> bool {
        true
    }
    fn cut_above(&self) -> bool {
        true
    }
    fn story(&self) -> &'static [u8] {
        &[15]
    }
    fn chips(&self, _z: f64) -> Vec<Chip> {
        story::scene(15).chips.to_vec()
    }
    fn tiles(&mut self, _z: f64, _clock: f64, _alpha: f64) -> Vec<Tile> {
        Vec::new()
    }
}
