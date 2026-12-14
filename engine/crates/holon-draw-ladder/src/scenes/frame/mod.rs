//! The rungs below the record: scene 1 (one cell and one frame, the walk in 3D with its braid), scene 2 (the counted gap, the same picture from afar),
//! scenes 3, 4, 14 and 15 (what a read does, what mass is, three copies, one read shared: drawn from
//! the marks the kernel's tier LADDER writes, `kscene`, `meet`, `kwalk`), scene 6 (the 3D three-phase braided thread emerging from the vacuum),
//! and scene 13 (the first frame: the object's ladder of blocks, run live), told between scenes 1 and 2.
mod baryo;
mod beat;
pub mod copies3;
pub mod first;
mod grid;
pub mod kscene;
pub mod kwalk;
pub mod mass2;
pub mod onespeed;
pub mod shake;
pub mod meet;

pub use baryo::{Baryo, BARYO_HI, BARYO_LO, BARYO_UNIT};
pub use beat::{Beat, BEAT_HI, BEAT_LO, BEAT_UNIT};
pub use copies3::Copies3;
pub use first::{First, FIRST_HI, FIRST_LO, FIRST_UNIT};
pub use grid::{
    braid_place, braid_substeps, cell_units, decade_levels, ring_levels, scene1_marks, scene2_from, scene2_marks, Densities, Gap, Grid, Place, Scene1Params, Scene2Params, Sections, CELL_TAG, GAP_RUN_S, GAP_UNIT, GRID_UNIT, RATE_HI, RUN_FRAMES, WALL_TAG, WORLD_LINE_TAG,
};
pub use kwalk::{Kindof, Walk, COPIES_HI, COPIES_LO, COPIES_UNIT, MASS_HI, MASS_LO, MASS_UNIT, SHARED_HI, SHARED_LO, SHARED_UNIT, TOP_ENGINE_GEV, TOP_MEASURED_GEV};
pub use meet::{Meet, C2, MEET_HI, MEET_LO, MEET_UNIT, PARTNER, THING};

use crate::Scene;

/// The top of scene 1's span, where the first frame's rung (scene 13) begins, in `z`.
pub const GRID_TOP: f64 = -35.45;
/// Where the first frame's rung ends and the first frame's shake (scene 16) begins.
pub const FIRST_TOP: f64 = -33.9;
/// Where the first frame's shake ends and the counted gap (scene 2) begins: 0.4 decades taken
/// from the start of the gap, whose journey keeps 11.1 decades.
pub const SHAKE_TOP: f64 = -33.5;
/// Where the counted gap ends and the read's rung begins (`-22.3 .. -21.6`), followed by
/// scene 4 (`-21.6 .. -21.25`), scene 17 (`-21.25 .. -20.9`), scene 14 (`-20.9 .. -20.2`), scene 15 (`-20.2 .. -19.5`), scene 5
/// (`-19.5 .. -18.8`), and scene 6 (`-18.8 .. -18.0`): the zoom's order is the order told.
pub const GAP_TOP: f64 = -22.3;
/// The zoom each of the four kernel scenes is held at: its picture's cells at a size a phone shows.
pub const MEET_HOME: f64 = -21.9;
pub const MASS_HOME: f64 = -21.45;
pub const COPIES_HOME: f64 = copies3::Z_CLOSE;
pub const SHARED_HOME: f64 = -20.15;

/// Scenes 1, 13 (the first frame), 2, 3 (what a read does), 4 (what mass is), 17 (why light keeps one speed), 14 (three copies), 15 (one read, shared), 5 (something not nothing), and 6 (36-well beat).
pub fn story() -> Vec<Box<dyn Scene>> {
    let grid = Grid::new();
    let first = First::new();
    let shake = shake::Shake::new();
    let gap = Gap::above(&grid);
    let read = Meet::new();
    let mass = mass2::Mass2::new();
    let onespeed = onespeed::OneSpeed::new();
    let copies = Copies3::new();
    let shared = Walk::shared();
    let baryo = Baryo::new();
    let beat = Beat::new();
    vec![Box::new(grid), Box::new(first), Box::new(shake), Box::new(gap), Box::new(read), Box::new(mass), Box::new(onespeed), Box::new(copies), Box::new(shared), Box::new(baryo), Box::new(beat)]
}
