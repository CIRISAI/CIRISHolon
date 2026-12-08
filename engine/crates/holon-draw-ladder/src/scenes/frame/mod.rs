//! The rungs below the record: scene 1 (one cell and one frame, the walk in 3D with its braid), scene 2 (the counted gap, the same picture from afar),
//! scene 3 (what a read does: the engine's held state, run live), and scene 6 (the 3D three-phase braided thread emerging from the vacuum).
mod beat;
mod grid;
mod read;

pub use read::{Phase, Read, ReadParams, AGAIN_BEATS, BEATS_PER_S, CYCLE_BEATS, DRAWN, HELD_BEATS, LET_GO_BEATS, READ_HI, READ_LO, READ_UNIT};
pub use beat::{Beat, BEAT_HI, BEAT_LO, BEAT_UNIT};
pub use grid::{
    braid_place, braid_substeps, cell_units, decade_levels, ring_levels, scene1_marks, scene2_from, scene2_marks, Densities, Gap, Grid, Place, Scene1Params, Scene2Params, Sections, CELL_TAG, GAP_RUN_S, GAP_UNIT, GRID_UNIT, RATE_HI, RUN_FRAMES, WALL_TAG, WORLD_LINE_TAG,
};

use crate::Scene;

/// The span of scene 1 and where scene 2 begins, in `z`.
pub const GRID_TOP: f64 = -34.5;
/// Where the counted gap ends and the read's rung begins (`-19.5 .. -18.8`), below the 3D three-phase braid (`-18.8 .. -18.0`).
pub const GAP_TOP: f64 = -19.5;

/// Scenes 1, 2, 3 (what a read does) and 6 (the 3D vacuum-to-braid beat).
pub fn story() -> Vec<Box<dyn Scene>> {
    let grid = Grid::new();
    let gap = Gap::above(&grid);
    let read = Read::new();
    let beat = Beat::new();
    vec![Box::new(grid), Box::new(gap), Box::new(read), Box::new(beat)]
}
