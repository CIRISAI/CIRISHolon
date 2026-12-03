//! Stage 1 of the story of the frame: the two ends and the zoom between them.
//!
//! Every number the page shows comes from `holon_closure::frame` through the ladder's readouts;
//! these tests hold the ladder's numbers against the frame module's own, called directly.

use holon_closure::frame::{self, Universe};
use holon_draw::ladder::{visible, Band, Z_MAX, Z_MIN};
use holon_draw_ladder::scenes::frame::{decade_levels, Gap, Grid, CELL_TAG, GAP_RUN_S, GAP_UNIT, GRID_UNIT, WALL_TAG};
use holon_draw_ladder::scenes::horizon::{Horizon, EDGE_TAG, ENGINE_TAG, FINAL_TAG};
use holon_draw_ladder::story;
use holon_draw_ladder::{Ladder, Scene};

const H0: f64 = 67.4;
const OL: f64 = 0.685;

fn uni() -> Universe {
    Universe::new(H0, OL).unwrap()
}
fn standard() -> Ladder {
    Ladder::standard(Band { z_lo: 0.0, z_hi: 0.0, clamp: false })
}
fn close(a: f64, b: f64, rel: f64, what: &str) {
    assert!(((a - b) / b).abs() <= rel, "{what}: got {a:e}, want {b:e}");
}

// ---- the range and the zoom ----

#[test]
fn the_ladder_now_reaches_down_to_one_planck_cell() {
    // the cell is 1.6e-35 m: a thousand pixels across about three of them
    assert_eq!(Z_MIN, -38.0);
    let l = standard();
    assert_eq!(l.rungs[0].z_lo, Z_MIN);
    assert_eq!(l.rungs[0].name, "one cell, one frame");
    assert_eq!(l.rungs.last().unwrap().z_hi, Z_MAX);
    // at the bottom of the range a view a thousand pixels across is a cell and a half or less
    let across = frame::cells(10f64.powf(Z_MIN) * 1000.0).unwrap();
    assert!(across < 1.0, "{across}");
}

#[test]
fn rungs_tile_the_range_to_the_new_end_with_a_cut_where_the_count_meets_the_record() {
    let l = standard();
    for w in l.rungs.windows(2) {
        assert!((w[0].z_hi - w[1].z_lo).abs() < 1e-12, "a gap or an overlap between {} and {}", w[0].name, w[1].name);
    }
    // the counted gap ends at the first computed rung, by a CUT: nothing is between them to fade
    let gap = l.rungs.iter().position(|r| r.name == "the counted gap").expect("the counted gap is a rung");
    let first_computed = l.rungs[gap + 1].z_lo;
    assert!(l.cuts.iter().any(|&c| (c - first_computed).abs() < 1e-12), "cuts {:?}, boundary {first_computed}", l.cuts);
    // and the horizon is the top rung
    assert_eq!(l.rungs.last().unwrap().name, "the horizon");
    assert_eq!(l.rungs.last().unwrap().z_lo, 23.3);
}

#[test]
fn the_zoom_is_continuous_from_one_cell_to_the_horizon() {
    let mut l = standard();
    let mut z = Z_MIN + 0.3;
    let mut last: Option<(f64, f64)> = None;
    while z < Z_MAX - 0.3 {
        let p = l.passes(z, 0.4, 0.5, 1000.0, 800.0, 1.0, 0.0);
        assert!(!p.is_empty(), "nothing is drawn at z = {z:.2}");
        let sum: f64 = p.iter().filter(|x| !x.under).map(|x| x.weight).sum();
        assert!((sum - 1.0).abs() < 1e-9, "weights sum to {sum} at z = {z:.2}");
        // the count of cells across the view moves by exactly the step, in decades: no jump
        let r = l.readouts(z, 1000.0);
        let cells = r[0].value;
        if let Some((pz, pc)) = last {
            let dec = (cells.log10() - pc.log10()) / (z - pz);
            assert!((dec - 1.0).abs() < 1e-9, "the count of cells is not a smooth power of the zoom at z = {z:.2}: {dec}");
        }
        last = Some((z, cells));
        z += 0.1;
    }
}

#[test]
fn every_rung_counts_cells_and_frames_as_the_frame_module_does() {
    let mut l = standard();
    let rungs = l.rungs.clone();
    assert!(rungs.len() >= 14, "{} rungs", rungs.len());
    for (i, r) in rungs.iter().enumerate() {
        if r.z_hi <= r.z_lo {
            continue;
        }
        let z = 0.5 * (r.z_lo + r.z_hi);
        for width in [390.0, 1000.0, 2560.0] {
            let got = l.readouts(z, width);
            let metres = 10f64.powf(z) * width;
            assert_eq!(got.len(), got.iter().filter(|x| !x.engine_fn.is_empty() && !x.label.is_empty()).count(), "{}: every readout names its engine function", r.name);
            let cells = got.iter().find(|x| x.engine_fn == "frame::cells").unwrap_or_else(|| panic!("{} (rung {i}) has no count of cells", r.name));
            let frames = got.iter().find(|x| x.engine_fn == "frame::frames").unwrap_or_else(|| panic!("{} has no count of frames", r.name));
            assert_eq!(cells.value, frame::cells(metres).unwrap(), "{} cells at width {width}", r.name);
            assert_eq!(frames.value, frame::frames(metres / frame::C_M_S).unwrap(), "{} frames at width {width}", r.name);
        }
    }
}

#[test]
fn every_scene_has_a_sentence_a_standing_and_named_readouts() {
    let mut l = standard();
    // each story scene the ladder tells is named by number at its home zoom
    let mut seen: Vec<u8> = Vec::new();
    for i in 0..l.story_len() {
        let (n, z) = l.story_home(i);
        assert_eq!(l.story_at(z), Some(n), "scene {n} is not the story at its own home zoom {z}");
        let sc = story::scene(n);
        assert!(sc.built && !sc.sentences.is_empty(), "scene {n}");
        // a scene that owns its picture wears its own chips; the rungs of 9 and 10 say their own status or none
        assert_eq!(sc.chips.is_empty(), [9, 10].contains(&n), "scene {n}");
        for s in sc.sentences {
            assert!(s.split_whitespace().count() <= 15, "{s}");
        }
        seen.push(n);
    }
    // stage 1 tells these: one cell (1), the gap (2), the three-phase beat (6), atoms and molecules (9), the tiers between (10), the record (11), the smallest and the biggest (12)
    assert_eq!(seen, [1, 2, 6, 9, 10, 11, 12]);
    for r in l.rungs.clone() {
        let z = 0.5 * (r.z_lo + r.z_hi);
        let got = l.readouts(z, 1000.0);
        assert!(got.len() >= 2, "{}", r.name);
        assert!(got.iter().all(|x| !x.engine_fn.is_empty() && x.value.is_finite()), "{}", r.name);
        // and says what it stands on, in plain words, with the exact status the rung already had
        assert!(!l.chips_at(z).is_empty() || r.name == "the counted gap", "{} has no chip", r.name);
    }
}

#[test]
fn a_rung_whose_chip_was_a_status_keeps_it_in_plain_words() {
    use holon_draw::ladder::Status::*;
    for (s, want) in [
        (Simulated, "the engine measured this"),
        (Measured, "the engine measured this"),
        (Declared, "given, not worked out"),
        (Catalogue, "what other people measured"),
        (Wager, "a bet"),
        (Illustration, "a drawing, not worked out"),
    ] {
        assert_eq!(story::Chip::from_status(s).label(), want);
    }
}

// ---- scenes 1 and 3: the grid ----

fn find<'a>(tiles: &'a [holon_draw::Tile], tag: u32) -> &'a holon_draw::Instance {
    tiles.iter().flat_map(|t| t.marks.iter()).find(|m| m.tag == tag).unwrap_or_else(|| panic!("no mark tagged {tag:#x}"))
}

#[test]
fn grid_light_moves_one_cell_per_frame() {
    let cell = frame::PLANCK_LENGTH_M / 10f64.powi(GRID_UNIT); // one cell in the scene's unit
    let mut g = Grid::new();
    let z = -36.0;
    let mut prev = find(&g.tiles(z, 0.0, 1.0), CELL_TAG).pos[1] as f64;
    assert_eq!(prev, 0.0, "before the first frame the starting cell is the present row");
    for k in 1..=40u64 {
        g.step_frames(1);
        assert_eq!(g.wall_cell(), k);
        let t = g.tiles(z, 0.0, 1.0);
        let front = find(&t, WALL_TAG).pos[0] as f64;
        close(front, k as f64 * cell, 1e-5, "the front of the light is exactly k cells out after k frames");
        let start = find(&t, CELL_TAG).pos[1] as f64;
        close(start, -(k as f64) * cell, 1e-5, "the starting cell is k rows back");
        close(prev - start, cell, 1e-4, "one row in one frame, never two");
        prev = start;
        assert!(g.walk().reach() <= k as i64 + 1, "the computed amplitude is never past the light (the engine is one frame ahead of the picture)");
    }
    // a long display frame still advances the engine by exactly one frame
    let before = g.wall_cell();
    g.advance(100.0);
    assert_eq!(g.wall_cell(), before + 1);
    g.advance(0.0);
    assert_eq!(g.wall_cell(), before + 1, "no time passed, no frame");
}

#[test]
fn grid_cells_are_drawn_at_the_densities_the_walk_computed() {
    let mut g = Grid::new();
    g.step_frames(25);
    let cell = frame::PLANCK_LENGTH_M / 10f64.powi(GRID_UNIT);
    let t = g.tiles(-36.0, 0.0, 1.0);
    // the present row, at y = 0: every drawn quad sits on a cell and its alpha rises with the density
    let row: Vec<_> = t[0].marks.iter().filter(|m| m.kind == holon_draw::Kind::Quad && m.pos[1] == 0.0 && m.tag == 0 && (m.size[0] as f64) < cell).collect();
    assert!(row.len() > 10, "{} cells lit in the present row", row.len());
    // the present row is the frame before the one arriving: the walk's second newest row
    let half = holon_closure::walk::HALF_WIDTH as i64;
    let now = g.walk().row(1).expect("the frame on the screen");
    let mut by_j: Vec<(i64, u8)> = row.iter().map(|m| ((m.pos[0] as f64 / cell).round() as i64, m.rgba[3])).collect();
    by_j.sort();
    let at = |j: i64| now[(j + half) as usize];
    let peak = (-25i64..=25).map(|j| at(j)[0] + at(j)[1]).fold(0.0, f32::max);
    for (j, a) in by_j {
        let d = at(j);
        let v = ((d[0] + d[1]) / peak).sqrt();
        let want = if d[0] + d[1] > 0.0 { 55.0 + 200.0 * v } else { 18.0 };
        assert!((a as f32 - want).abs() < 2.0, "cell {j}: alpha {a}, density says {want}");
    }
}

#[test]
fn grid_picture_changes_every_half_second_of_a_long_hold() {
    use std::collections::HashSet;
    let mut g = Grid::new();
    let z = story::scene(1).home.0;
    let mut seen = HashSet::new();
    let mut last = Vec::new();
    for step in 0..40 {
        // twenty seconds, half a second at a time, in display frames of a sixtieth
        for _ in 0..30 {
            g.advance(1.0 / 60.0);
        }
        let sig: Vec<u32> = g.tiles(z, 0.0, 1.0)[0].marks.iter().flat_map(|m| [m.pos[0].to_bits(), m.pos[1].to_bits(), u32::from_le_bytes(m.rgba)]).collect();
        assert_ne!(sig, last, "no change in the half second ending at step {step}");
        assert!(seen.insert(sig.clone()), "step {step} repeats an earlier picture");
        last = sig;
    }
}

#[test]
fn grid_cell_px_matches_frame_cells() {
    let g_unit = GRID_UNIT;
    let mut g = Grid::new();
    for z in [-37.5, -37.0, -36.0, -35.0, -34.7] {
        let t = g.tiles(z, 0.0, 1.0);
        let cell_mark = find(&t, CELL_TAG);
        // the drawn cell's width in pixels is the metres it spans over the metres a pixel spans
        let px = cell_mark.size[0] as f64 * 10f64.powi(g_unit) / 10f64.powf(z);
        close(px, 1.0 / frame::cells(10f64.powf(z)).unwrap(), 1e-5, &format!("the drawn cell's width in pixels at z = {z}"));
    }
}

#[test]
fn the_cone_edge_is_drawn_at_one_cell_per_frame() {
    let mut g = Grid::new();
    g.step_frames(12);
    let t = g.tiles(-36.0, 0.0, 1.0);
    // the right edge of the cone runs from the starting cell at frame zero to the front now:
    // twelve cells across for twelve frames up
    let line = find(&t, holon_draw_ladder::scenes::frame::WORLD_LINE_TAG);
    let cell = frame::PLANCK_LENGTH_M / 10f64.powi(GRID_UNIT);
    let (dx, dy) = ((line.aux[0] - line.pos[0]) as f64, (line.aux[1] - line.pos[1]) as f64);
    close(dx.abs(), 12.0 * cell, 1e-5, "twelve cells across");
    close(dy.abs(), 12.0 * cell, 1e-5, "twelve frames up, each one cell tall");
}

#[test]
fn the_counted_gap_is_a_zoom_whose_count_of_cells_climbs() {
    let mut l = standard();
    let i = (0..l.story_len()).find(|&i| l.story_home(i).0 == 2).expect("scene 2 is told");
    let hold = l.story_hold(i);
    assert_eq!(hold, GAP_RUN_S, "the gap is held for as long as its journey takes");
    let (z0, z1, _) = l.story_travel(i).expect("scene 2 is a journey");
    assert_eq!(z0, holon_draw_ladder::scenes::frame::GRID_TOP, "it starts where scene 1 hands over");
    assert!(z1 - z0 > 14.0 && z1 < holon_draw_ladder::scenes::frame::GAP_TOP, "and ends short of the first computed rung: {z0} to {z1}");
    assert_eq!((l.story_zoom(i, 0.0), l.story_zoom(i, hold), l.story_zoom(i, 2.0 * hold)), (z0, z1, z1));
    let home = story::scene(2).home;
    let mut last: Option<(f64, f64, String)> = None;
    let mut t = 0.25;
    while t <= hold {
        let z = l.story_zoom(i, t);
        assert_eq!(l.story_at(z), Some(2), "the gap is the story all the way: z = {z}");
        let cells = frame::cells(10f64.powf(z) * 1000.0).unwrap();
        let line = l.story_status(z, 1000.0);
        assert_eq!(line, format!("Cells across this view: {}", story::plain_number(cells)));
        if let Some((pz, pc, pl)) = &last {
            assert!(z > *pz, "the zoom moves: {pz} then {z}");
            assert!(cells > *pc, "the count climbs: {pc} then {cells}");
            assert_ne!(&line, pl, "the line changes every quarter second: {line}");
        }
        // and the view is never empty on the way
        let drawn: usize = l.passes(z, home.1, home.2, 1081.0, 2402.0, 2.625, 0.0).iter().map(|p| p.frame.batches.len()).sum();
        assert!(drawn > 0, "nothing drawn at z = {z}");
        last = Some((z, cells, line));
        t += 0.25;
    }
    // every other scene told is held at its home
    for j in (0..l.story_len()).filter(|&j| j != i) {
        assert_eq!((l.story_travel(j), l.story_zoom(j, 3.0)), (None, l.story_home(j).1));
    }
}

#[test]
fn the_gaps_lines_are_the_grid_in_powers_of_ten_and_the_walk_below_shrinks_to_a_point() {
    let mut g = Grid::new();
    g.step_frames(40);
    let mut gap = Gap::above(&g);
    assert_eq!(gap.frames(), 40, "the gap draws the walk of scene 1");
    let cell = frame::PLANCK_LENGTH_M / 10f64.powi(GAP_UNIT);
    let mut widths = Vec::new();
    for z in [-34.4, -33.0, -30.0, -25.0, -20.0] {
        let mpp = 10f64.powf(z - GAP_UNIT as f64);
        let levels = decade_levels(z);
        assert!(!levels.is_empty(), "no lattice at z = {z}");
        for (e, w) in &levels {
            let px = cell * 10f64.powi(*e) / mpp;
            assert!((14.0..=30000.0).contains(&px) && *w > 0.0 && *w <= 1.0, "z = {z}: squares of 10^{e} cells are {px} px wide");
        }
        let t = gap.tiles(z, 0.0, 1.0);
        let lines: Vec<_> = t[0].marks.iter().filter(|m| m.kind == holon_draw::Kind::Line && m.tag == 0 && m.pos[0] == m.aux[0] && m.pos[0] != 0.0).collect();
        assert!(lines.len() >= 4, "z = {z}: {} upright lines", lines.len());
        for m in &lines {
            // an upright line stands on the edge of a cell whose number is a whole power of ten
            let cells = (m.pos[0] as f64 - 0.5 * cell) / cell;
            let ok = levels.iter().any(|(e, _)| {
                let k = cells / 10f64.powi(*e);
                (k - k.round()).abs() < 1e-3
            });
            assert!(ok, "z = {z}: a line at {cells} cells is on no power of ten");
        }
        // the front of the walk's light: forty cells out, and how wide that is on the screen
        let front = find(&t, WALL_TAG).pos[0] as f64;
        close(front, 40.0 * cell, 1e-5, "the light is forty cells out");
        widths.push(2.0 * front / mpp);
    }
    assert!(widths[0] > 20.0 && widths.windows(2).all(|w| w[1] < w[0]) && *widths.last().unwrap() < 1e-10, "the walk shrinks to a point as the view pulls back: {widths:?}");
    // it is still running under the gap
    g.step_frames(5);
    assert_eq!(gap.frames(), 45);
    let before = gap.frames();
    for _ in 0..60 {
        g.advance(1.0 / 60.0);
    }
    assert!(gap.frames() > before);
}

// ---- scenes 11 and 12: the horizon ----

/// The horizon's disc and the dashed circle of its final size, as drawn: their radii.
fn radii(h: &mut Horizon) -> (f64, f64) {
    let t = h.tiles(23.7, 0.0, 1.0);
    let edge = find(&t, EDGE_TAG);
    let disc = (edge.pos[0] as f64).hypot(edge.pos[1] as f64);
    let dash = find(&t, FINAL_TAG);
    (disc, (dash.pos[0] as f64).hypot(dash.pos[1] as f64))
}

#[test]
fn horizon_filled_area_is_the_written_fraction() {
    let u = uni();
    let mut h = Horizon::new();
    h.tiles(23.7, 0.0, 1.0); // on screen: the clock is started
    for f in [0.10, 0.30, 0.50, 0.70, 0.8276, 0.95, 0.99] {
        let n = f * u.n_final();
        h.set_control(frame::age_frames(n, u.n_final()).unwrap());
        let (disc, last) = radii(&mut h);
        let want = frame::record_written_fraction(n, u.n_final()).unwrap();
        // the filled disc's share of the dashed circle's area
        let area = (disc / last).powi(2);
        assert!((area - want).abs() <= 1e-5, "n/N = {f}: filled share {area}, want {want}");
        // and it is the SQUARE of the horizon's share of its final size, not the share itself
        assert!((area - f).abs() > 0.009, "n/N = {f}");
        assert!(disc < last, "the horizon is inside its final size");
    }
}

#[test]
fn plant_a_linear_share_fails_the_filled_area_test() {
    // a disc whose AREA grew as n/N in place of (n/N)^2: the area test must catch it
    let u = uni();
    let f: f64 = 0.50;
    let want = frame::record_written_fraction(f * u.n_final(), u.n_final()).unwrap();
    let planted_radius = f.sqrt();
    assert!((planted_radius.powi(2) - want).abs() > 1e-5, "the linear curve would pass the area test");
}

#[test]
fn horizon_now_is_13_80_gyr() {
    let u = uni();
    let mut h = Horizon::new();
    let c = h.control().unwrap();
    // the slider's three stops, in order: the start, now, far ahead
    let names: Vec<&str> = c.stops.iter().map(|s| s.0).collect();
    assert_eq!(names, ["the start", "now", "far ahead"]);
    let now = c.stops.iter().find(|s| s.0 == "now").unwrap().1;
    assert_eq!(now, frame::age_frames(u.n(), u.n_final()).unwrap());
    assert_eq!(c.stops[0].1, 0.0);
    assert!(c.stops[2].1 > now);
    assert_eq!(c.value, now, "the horizon opens at now");
    close(Universe::frames_to_gyr(now), 13.80, 5e-3, "now, in billions of years");
    // and the readout beside it says so, from the engine
    let r = h.readouts(23.7, 1000.0);
    let age = r.iter().find(|x| x.engine_fn == "frame::age_frames").unwrap();
    close(age.value, now, 1e-12, "the age at now");
    h.set_control(c.stops[2].1);
    assert_eq!(h.control().unwrap().value, c.stops[2].1);
}

#[test]
fn horizon_numbers_are_the_registrys() {
    let mut h = Horizon::new();
    let r = h.readouts(23.7, 1000.0);
    let get = |f: &str| r.iter().find(|x| x.engine_fn == f).unwrap_or_else(|| panic!("no readout from {f}")).value;
    close(get("frame::final_horizon_cells"), 1.026028e61, 1e-6, "N");
    close(get("frame::dark_energy_fraction"), 0.685, 1e-3, "dark energy's share now");
    close(get("frame::record_capacity"), 3.307262e122, 1e-6, "the Record's capacity in nats");
    let s = uni().summary();
    close(get("Horizon::advance"), s.n_over_n_final, 1e-6, "n / N now");
    // the far end of the slider moves them: a literal in the scene would not
    h.set_control(h.control().unwrap().stops[2].1);
    let r2 = h.readouts(23.7, 1000.0);
    let share2 = r2.iter().find(|x| x.engine_fn == "frame::dark_energy_fraction").unwrap().value;
    assert!(share2 > 0.95, "far ahead the share is nearly all: {share2}");
    assert!((share2 - get("frame::dark_energy_fraction")).abs() > 0.2);
}

#[test]
fn the_two_ends_are_one_cell_and_the_final_horizon_and_the_walks_circle_is_under_twice_the_skys() {
    let l = standard();
    let z = {
        let i = (0..l.story_len()).find(|&i| l.story_home(i).0 == 12).expect("scene 12 is told");
        l.story_home(i).1
    };
    assert_eq!(l.story_at(z), Some(12));
    let r = l.readouts(z, 1000.0);
    let by = |label: &str| r.iter().find(|x| x.label.starts_with(label)).unwrap_or_else(|| panic!("no readout {label}")).clone();
    let one = by("the smallest");
    assert_eq!((one.engine_fn, one.value, one.unit), ("frame::cells", 1.0, "cells"));
    let big = by("the biggest, measured");
    assert_eq!(big.engine_fn, "frame::final_horizon_cells");
    close(big.value, 1.026028e61, 1e-6, "N");
    // the link, as the walk measured it: the engine's final horizon is 1.979e61 cells, 1.93 times the measured
    let walk = by("the biggest, from the walk");
    assert_eq!(walk.engine_fn, "frame::final_horizon_from_epoch");
    close(walk.value, 1.979e61, 2e-3, "the walk's final horizon");
    let ratio = walk.value / big.value;
    assert!(ratio > 0.5 && ratio < 2.0, "inside the staked factor of two: {ratio}");
    close(ratio, 1.929, 2e-3, "the ratio to the measured horizon");
    close(by("the joining constant").value, 3.336e65, 1e-3, "N times n-star");
    close(by("the lightest neutrino").value, 2.2404, 2e-3, "the lightest neutrino in meV");
    close(by("the horizon now").value, 8.491895e60, 1e-6, "n");
    close(by("the age now").value, 8.075669e60, 1e-6, "age in frames");
    // the picture: two dashed circles about one centre, the walk's 1.93 times the measured
    let mut h = Horizon::new();
    let t = h.tiles(z, 0.0, 1.0);
    let r = |tag: u32| {
        let m = find(&t, tag);
        (m.pos[0] as f64).hypot(m.pos[1] as f64)
    };
    close(r(ENGINE_TAG) / r(FINAL_TAG), ratio, 1e-5, "the two circles' radii are in the engine's ratio");
    close(r(FINAL_TAG) * 1e26, h.final_radius_m(), 1e-5, "the white circle is N cells in radius, in metres");
}

#[test]
fn the_horizon_circle_is_the_final_horizons_size_in_metres() {
    let h = Horizon::new();
    let r_m = h.final_radius_m();
    close(r_m, uni().n_final() * frame::PLANCK_LENGTH_M, 1e-9, "N cells in metres");
    // and the cosmic web has handed over to it by the same edge
    let l = standard();
    let web = l.rungs.iter().find(|r| r.name == "the cosmic web").unwrap();
    assert_eq!(web.z_hi, 23.3);
    let hz = l.rungs.iter().find(|r| r.name == "the horizon").unwrap();
    assert_eq!(hz.z_lo, web.z_hi);
    let _ = visible(&l.rungs, 23.3);
}

#[test]
fn the_summary_rows_are_the_registrys_twenty_one_in_order() {
    let u = uni();
    let rows = story::summary_rows(&u.summary());
    let names: Vec<&str> = rows.iter().map(|r| r.0).collect();
    assert_eq!(names.len(), 21);
    assert_eq!(&names[..4], ["h0", "omega_lambda", "cell", "frame"]);
    assert_eq!(names[20], "dark_energy_density_planck");
    let get = |n: &str| rows.iter().find(|r| r.0 == n).unwrap().1;
    close(get("n_final"), 1.026028e61, 1e-6, "n_final row");
    close(get("record_written_fraction"), 0.685, 1e-3, "written fraction row");
    close(get("age_gyr"), 13.796, 1e-3, "age row");
}

#[test]
#[ignore = "timing: run with --release -- --ignored --nocapture"]
fn walk_scenes_frame_cost() {
    let mut g = Grid::new();
    let z = story::scene(1).home.0;
    g.step_frames(150);
    let mut gap = Gap::above(&g);
    let n = 200;
    let t0 = std::time::Instant::now();
    for _ in 0..n {
        g.advance(1.0 / 60.0);
        std::hint::black_box(g.tiles(z, 0.0, 1.0));
    }
    let a = t0.elapsed().as_secs_f64() * 1e3 / n as f64;
    let t0 = std::time::Instant::now();
    for _ in 0..n {
        std::hint::black_box(gap.tiles(-27.0, 0.0, 1.0));
    }
    let b = t0.elapsed().as_secs_f64() * 1e3 / n as f64;
    println!("scene 1: {a:.3} ms per drawn frame; scene 2: {b:.3} ms per drawn frame");
}
