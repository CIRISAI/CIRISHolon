//! The two rungs below the record: scene 1, one cell and one frame, and scene 2, the counted gap.
//!
//! The grid is the frame's own (`holon_closure::frame`: a cell is the Planck length, a frame the
//! Planck time, light moves one cell per frame). The engine runs its own walk on the grid (`holon_closure::walk`);
//! the look is a DIAGRAM of that computed walk, flat marks in their exact colour, and the scene says so.
mod grid;

pub use grid::{decade_levels, Gap, Grid, CELL_TAG, GAP_RUN_S, GAP_UNIT, GRID_UNIT, WALL_TAG, WORLD_LINE_TAG};

use crate::Scene;

/// The span of scene 1 and where scene 2 begins, in `z`.
pub const GRID_TOP: f64 = -34.5;
/// Where the counted gap ends and the first computed rung's cut begins. Scene 2 (the first
/// horizon, stage 4) will take `-34.5 .. -31` out of the gap.
pub const GAP_TOP: f64 = -19.5;

/// Scenes 1 and 2: the gap draws the walk of the grid below it, still running.
pub fn story() -> Vec<Box<dyn Scene>> {
    let grid = Grid::new();
    let gap = Gap::above(&grid);
    vec![Box::new(grid), Box::new(gap)]
}
