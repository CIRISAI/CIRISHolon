//! The rungs below the record. The opening, in the cell's own band and in the order told: the walk
//! on the mesh (`mesh`, scenes 1, 3, 18 and 4, tier COPIES, and scene 20, a read takes two, drawn by
//! `takes_two` with no kernel), why light keeps one speed (`onespeed`,
//! scene 17, tier LANDSCAPE), three copies (`copies3`, scene 14) and one read, shared (`kwalk`, scene
//! 15). Then the first frame (`first`, scene 13) and its shake (`shake`, scene 16), told last; the
//! counted gap (scene 2); something not nothing (5) and the three-phase beat (6). The strips of
//! `meet` and `mass2` and the cloud of `grid` are off the story since 2026-12-14.
mod baryo;
mod beat;
pub mod copies3;
pub mod encounter;
pub mod first;
mod grid;
pub mod kscene;
pub mod kwalk;
pub mod mass2;
pub mod mesh;
pub mod onespeed;
pub mod shake;
pub mod meet;
pub mod takes_two;

pub use baryo::{Baryo, BARYO_HI, BARYO_LO, BARYO_UNIT};
pub use beat::{Beat, BEAT_HI, BEAT_LO, BEAT_UNIT};
pub use copies3::Copies3;
pub use encounter::{Encounter, ENCOUNTER_HI, ENCOUNTER_HOME, ENCOUNTER_LO, ENCOUNTER_RUN_S, ENCOUNTER_UNIT, TOGGLE_PAIR, TOGGLE_RING};
pub use first::{First, FIRST_HI, FIRST_LO, FIRST_UNIT};
pub use grid::{
    braid_place, braid_pt, braid_substeps, cell_units, decade_levels, ring_levels, scene1_marks, scene2_from, scene2_marks, Densities, Gap, Grid, Place, Scene1Params, Scene2Params, Sections, CELL_TAG, GAP_RUN_S, GAP_UNIT, GRID_UNIT, RATE_HI, RUN_FRAMES, WALL_TAG, WORLD_LINE_TAG,
};
pub use kwalk::{Kindof, Walk, COPIES_HI, COPIES_LO, COPIES_UNIT, MASS_HI, MASS_LO, MASS_UNIT, SHARED_HI, SHARED_LO, SHARED_UNIT, TOP_ENGINE_GEV, TOP_MEASURED_GEV};
pub use meet::{Meet, C2, MEET_HI, MEET_LO, MEET_UNIT, PARTNER, THING};

use crate::Scene;

/// Where one read, shared (scene 15) ends and the local relational encounter (scene 19) begins.
pub const SHARED_TOP: f64 = -35.65;
/// The top of scene 1's span, where the first frame's rung (scene 13) begins, in `z`.
pub const GRID_TOP: f64 = -35.45;
/// Where the local relational encounter (scene 19) ends and the first frame (scene 13) begins.
pub const ENCOUNTER_TOP: f64 = GRID_TOP;
/// Where the first frame's rung ends and the first frame's shake (scene 16) begins.
pub const FIRST_TOP: f64 = -33.9;
/// Where the first frame's shake ends and the counted gap (scene 2) begins: 0.4 decades taken
/// from the start of the gap, whose journey keeps 11.1 decades.
pub const SHAKE_TOP: f64 = -33.5;
/// Where the counted gap ends and the first rung of hadrons begins (scene 5, `-19.5 .. -18.8`).
/// The cell's own band below the first frame holds the opening, in the order told: the mesh
/// (scenes 1, 3 and 4, `-38 .. -37.25`), why light keeps one speed (scene 17, `-37.25 .. -36.9`),
/// three copies (scene 14, `-36.9 .. -36.2`) and one read, shared (scene 15, `-36.2 .. -35.45`);
/// then the first frame (13) and its shake (16), told last; then the counted gap (2).
pub const GAP_TOP: f64 = -19.5;
/// The zoom each kernel scene is held at.
pub const COPIES_HOME: f64 = copies3::Z_CLOSE;
pub const SHARED_HOME: f64 = -36.15;
/// The strips' homes, off the story (`meet.rs`, `mass2.rs`).
pub const MEET_HOME: f64 = -21.9;
pub const MASS_HOME: f64 = -21.45;

/// The story's rungs: the mesh (scenes 1, 3, 18, 20, 4), the land (17), three copies (14), one read
/// shared (15), when two patterns meet (19), the first frame (13) and its shake (16), the counted
/// gap (2), something not nothing (5), and the three-phase beat (6).
pub fn story() -> Vec<Box<dyn Scene>> {
    let first = First::new();
    let shake = shake::Shake::new();
    let gap = Gap::new();
    let mesh = mesh::Mesh::new();
    let onespeed = onespeed::OneSpeed::new();
    let copies = Copies3::new();
    let shared = Walk::shared();
    let encounter = Encounter::new();
    let baryo = Baryo::new();
    let beat = Beat::new();
    vec![Box::new(mesh), Box::new(onespeed), Box::new(copies), Box::new(shared), Box::new(encounter), Box::new(first), Box::new(shake), Box::new(gap), Box::new(baryo), Box::new(beat)]
}
