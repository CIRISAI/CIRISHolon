//! Stage 1 of the story of the frame: the two ends and the zoom between them.
//!
//! Every number the page shows comes from `holon_closure::frame` through the ladder's readouts;
//! these tests hold the ladder's numbers against the frame module's own, called directly.

use holon_closure::frame::{self, Universe};
use holon_draw::ladder::{visible, Band, Z_MAX, Z_MIN};
use holon_draw_ladder::scenes::frame::{ring_levels, scene1_marks, Scene1Params, Gap, Grid, CELL_TAG, GAP_RUN_S, GAP_UNIT, GRID_UNIT, RUN_FRAMES, WALL_TAG, WORLD_LINE_TAG};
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
    assert_eq!(l.rungs[0].name, "the walk on the mesh");
    assert_eq!(l.rungs.last().unwrap().z_hi, Z_MAX);
    // at the bottom of the range a view a thousand pixels across is less than one cell (at the cell's own length)
    let across = holon_closure::cell_length::in_cells(frame::cells(10f64.powf(Z_MIN) * 1000.0).unwrap());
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
            let cells = got.iter().find(|x| x.engine_fn == "cell_length::in_cells(frame::cells)").unwrap_or_else(|| panic!("{} (rung {i}) has no count of cells", r.name));
            let frames = got.iter().find(|x| x.engine_fn == "cell_length::in_frames(frame::frames)").unwrap_or_else(|| panic!("{} has no count of frames", r.name));
            assert_eq!(cells.value, holon_closure::cell_length::in_cells(frame::cells(metres).unwrap()), "{} cells at width {width}", r.name);
            assert_eq!(frames.value, holon_closure::cell_length::in_frames(frame::frames(metres / frame::C_M_S).unwrap()), "{} frames at width {width}", r.name);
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
    // the order told: the opening on the mesh and the land (space and time 1, what a read does 3, what
    // mass is 4, why light keeps one speed 17, three copies 14, one read shared 15), the gap (2),
    // something not nothing (5), the three-phase beat (6), atoms and molecules (9), the tiers between
    // (10), the record (11), the smallest and the biggest (12), and last the first frame (13) and its
    // shake (16)
    assert_eq!(seen, [1, 3, 18, 4, 17, 14, 15, 19, 2, 5, 6, 9, 10, 11, 12, 13, 16]);
    // and the zoom's order is the order told, but for exactly one step: the jump back down to the
    // cell after scene 12, to the first frame (ruled 2026-12-14)
    let homes: Vec<f64> = (0..l.story_len()).map(|i| l.story_home(i).1).collect();
    let down: Vec<usize> = (1..homes.len()).filter(|&k| homes[k] <= homes[k - 1]).collect();
    let jump = seen.iter().position(|&n| n == 13).unwrap();
    assert_eq!(down, vec![jump], "homes out of the told order but at the closing jump: {homes:?}");
    assert!(homes[jump..].windows(2).all(|w| w[0] < w[1]) && homes[jump] < homes[0] + 4.0, "the jump lands back at the cell: {homes:?}");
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

// ---- scenes 1 and 2: the walk in 3D ----

fn find<'a>(tiles: &'a [holon_draw::Tile], tag: u32) -> &'a holon_draw::Instance {
    tiles.iter().flat_map(|t| t.marks.iter()).find(|m| m.tag == tag).unwrap_or_else(|| panic!("no mark tagged {tag:#x}"))
}

#[test]
fn grid_light_moves_one_cell_per_frame() {
    let cell = frame::PLANCK_LENGTH_M / 10f64.powi(GRID_UNIT); // one cell in the scene's unit
    let mut g = Grid::new();
    let z = -36.0;
    assert_eq!(g.wall_cell(), 0);
    assert_eq!(find(&g.tiles(z, 0.0, 1.0), CELL_TAG).pos, [0.0; 3], "the starting cell is at the middle of the cloud");
    for k in 1..=(RUN_FRAMES - 2) {
        g.step_frames(1);
        assert_eq!(g.wall_cell(), k);
        assert_eq!(g.walk().frames(), k + 1, "the engine is one frame ahead of the picture");
        let t = g.tiles(z, 0.0, 1.0);
        let front = find(&t, WALL_TAG);
        close(front.pos[0] as f64, k as f64 * cell, 1e-5, "the front of the light is exactly k cells out after k frames");
        assert_eq!((front.pos[1], front.pos[2]), (front.pos[0], front.pos[0]), "and as far in every direction");
        // nothing the certified marks show is past the light
        let w = g.walk();
        let lim = (w.frames() as f64 * cell * 1.0001) as f32;
        let marks = scene1_marks(&w, &Scene1Params::new(0.02));
        for m in marks.iter().take_while(|m| m.kind == holon_draw::Kind::Sphere) {
            assert!(m.pos.iter().all(|p| p.abs() <= lim), "a mote at {:?} is past {} cells", m.pos, w.frames());
        }
        assert!(g.walk().reach() as u64 <= 2 * (k + 1), "the computed amplitude is never past one cell per frame");
        assert!((g.walk().norm() - 1.0).abs() < 1e-9, "the walk's total stays one: {}", g.walk().norm());
    }
    // a long display frame still advances the engine by exactly one frame
    let before = g.wall_cell();
    g.advance(100.0);
    assert_eq!(g.wall_cell(), before + 1);
    g.advance(0.0);
    assert_eq!(g.wall_cell(), before + 1, "no time passed, no frame");
}

#[test]
fn grid_run_ends_before_light_meets_its_far_side_and_begins_again() {
    let mut g = Grid::new();
    g.step_frames(RUN_FRAMES - 1);
    assert_eq!((g.run(), g.walk().frames()), (0, RUN_FRAMES));
    assert!(g.walk().reach() < 32, "light has not reached the far side of the 64 half-cells: {}", g.walk().reach());
    g.step_frames(1);
    assert_eq!((g.run(), g.wall_cell()), (1, 0), "the walk starts again from the one cell");
    assert!((g.walk().norm() - 1.0).abs() < 1e-9);
}

#[test]
fn grid_cloud_marks_are_the_walks_densities_and_a_pure_function() {
    use holon_closure::walk3::{Walk3, N};
    use holon_draw::Kind;
    let mut w = Walk3::new();
    w.cycle = true;
    for _ in 0..10 {
        w.step();
    }
    let cell = frame::PLANCK_LENGTH_M / 10f64.powi(GRID_UNIT);
    let half = (0.5 * cell) as f32;
    let p = Scene1Params::new(0.02);
    let marks = scene1_marks(&w, &p);
    assert_eq!(marks, scene1_marks(&w, &p), "the same walk and parameters give the same marks");
    // the density at every site, as the engine sums it
    let rho: Vec<f64> = (0..N).map(|i| { let a = w.cell(i); ((a[0] * a[0] + a[1] * a[1]) + a[2] * a[2]) + a[3] * a[3] }).collect();
    let peak = rho.iter().cloned().fold(0.0, f64::max);
    let mut want: Vec<([i32; 3], u8)> = (0..N)
        .filter(|&i| rho[i] > 0.0 && rho[i] / peak >= 0.02)
        .map(|i| ([(i & 63) as i32 - 32, ((i >> 6) & 63) as i32 - 32, (i >> 12) as i32 - 32], (90.0 + 165.0 * (rho[i] / peak).sqrt()) as u8))
        .collect();
    want.truncate(1400); // the cloud stops at its budget, in site-index order
    let got: Vec<([i32; 3], u8)> = marks.iter().take_while(|m| m.kind == Kind::Sphere).map(|m| ([0, 1, 2].map(|k| (m.pos[k] / half).round() as i32), m.rgba[3])).collect();
    assert!(got.len() > 10, "{} motes lit", got.len());
    assert_eq!(got, want, "every site above the cull is a mote, in site-index order, at the engine's density");
    // after the cloud: the reach (box, path, eight corners), 216 rods, five beads, the holon last
    let rest = &marks[got.len()..];
    assert_eq!(rest.len(), 10 + 216 + 5 + 1);
    assert_eq!(rest[0].kind, Kind::Box);
    assert_eq!(rest[1].tag, WORLD_LINE_TAG);
    assert_eq!(rest[9].tag, WALL_TAG);
    assert!(rest[10..226].iter().all(|m| m.kind == Kind::Rod) && rest[226..231].iter().all(|m| m.kind == Kind::Sphere));
    assert_eq!(rest[231].tag, CELL_TAG);
    assert_eq!(marks.iter().filter(|m| m.kind == Kind::Line).count(), 1, "no lattice line");
    // the cap: everything before the holon stops at cap - 1, the holon is always written
    let small = scene1_marks(&w, &Scene1Params { cap: 50, ..p });
    assert_eq!(small.len(), 50);
    assert_eq!(small[49].tag, CELL_TAG);
    assert_eq!(&small[..49], &marks[..49]);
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
        // the walk begins again after fifteen frames: within a run no picture repeats
        assert!(seen.insert((g.run(), sig.clone())), "step {step} repeats an earlier picture of its run");
        last = sig;
    }
    assert!(g.run() >= 1, "twenty seconds is more than one run");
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
fn the_limit_is_drawn_at_one_cell_per_frame() {
    use holon_draw::Kind;
    let mut g = Grid::new();
    g.step_frames(12);
    let t = g.tiles(-36.0, 0.0, 1.0);
    // the light's path runs from the starting cell to the face of the box: twelve cells for twelve frames
    let line = find(&t, holon_draw_ladder::scenes::frame::WORLD_LINE_TAG);
    let cell = frame::PLANCK_LENGTH_M / 10f64.powi(GRID_UNIT);
    let d: Vec<f64> = (0..3).map(|k| (line.aux[k] - line.pos[k]) as f64).collect();
    close(d[0], 12.0 * cell, 1e-5, "twelve cells out");
    assert_eq!((d[1], d[2]), (0.0, 0.0));
    // and the box itself is twelve cells out each way from the middle
    let shell = t.iter().flat_map(|t| t.marks.iter()).find(|m| m.kind == Kind::Box && m.tag == 0).expect("the box of the reach");
    close(shell.size[0] as f64, 24.0 * cell, 1e-5, "twenty-four cells across");
}

#[test]
fn the_braid_returns_every_strand_home_after_three_engine_frames_and_the_centre_is_z_x_y() {
    use holon_draw_ladder::scenes::frame::{braid_place, braid_substeps, Place};
    let mut g = Grid::new();
    g.step_frames(0); // the walk is built and takes its first frame when the scene is first wanted
    let outer_in = [0usize, 1, 2]; // x, y, z in frames 1, 2, 3
    let middle_in = [1usize, 2, 0];
    let centre_in = [2usize, 0, 1]; // z, x, y
    for _ in 0..7 {
        // the braid's frame is the engine's own counter: the frame just taken
        let f = g.walk().frames() - 1;
        assert_eq!(f, g.wall_cell());
        let place = |d: usize| braid_place(d, f);
        let at = |p: Place| (0..3).find(|&d| place(d) == p).unwrap();
        assert_eq!((at(Place::Outer), at(Place::Middle), at(Place::Centre)), (outer_in[(f % 3) as usize], middle_in[(f % 3) as usize], centre_in[(f % 3) as usize]), "frame {}", f + 1);
        for d in 0..3 {
            assert_eq!(braid_place(d, f + 3), place(d), "strand {d} is home after three frames");
        }
        // the five beads: half, half, full, half, half; the full step is the centre's
        let beads = braid_substeps(f);
        assert_eq!(beads.map(|b| b.1), [false, false, true, false, false]);
        assert_eq!(beads[2].0, at(Place::Centre));
        assert_eq!((beads[0].0, beads[4].0, beads[1].0, beads[3].0), (at(Place::Outer), at(Place::Outer), at(Place::Middle), at(Place::Middle)));
        g.step_frames(1);
    }
    // frames 1, 2, 3 of a beat: the centre is z, x, y
    assert_eq!([0u64, 1, 2].map(|f| (0..3).find(|&d| braid_place(d, f) == Place::Centre).unwrap()), [2, 0, 1]);
    // each frame exactly one strand, the one that was outer, takes the centre
    for f in 0..6u64 {
        let moved: Vec<usize> = (0..3).filter(|&d| braid_place(d, f) == Place::Outer && braid_place(d, f + 1) == Place::Centre).collect();
        assert_eq!(moved.len(), 1, "frame {f}: one strand passes across the other two");
    }
}

#[test]
fn the_counted_gap_is_a_zoom_whose_count_of_cells_climbs() {
    let mut l = standard();
    let i = (0..l.story_len()).find(|&i| l.story_home(i).0 == 2).expect("scene 2 is told");
    let hold = l.story_hold(i);
    assert_eq!(hold, GAP_RUN_S, "the gap is held for as long as its journey takes");
    let (z0, z1, _) = l.story_travel(i).expect("scene 2 is a journey");
    assert_eq!(z0, holon_draw_ladder::scenes::frame::SHAKE_TOP, "it starts where the first frame's shake hands over");
    // 11.5 decades since the told order put scenes 3, 4, 14 and 15 below the gap's top (-22.3):
    // the new spans force it, so the bar is 11 (ruled 2026-12-13)
    assert!(z1 - z0 > 11.0 && z1 < holon_draw_ladder::scenes::frame::GAP_TOP, "and ends short of the first computed rung: {z0} to {z1}");
    assert_eq!((l.story_zoom(i, 0.0), l.story_zoom(i, hold), l.story_zoom(i, 2.0 * hold)), (z0, z1, z1));
    let home = story::scene(2).home;
    let mut last: Option<(f64, f64, String)> = None;
    let mut t = 0.25;
    while t <= hold {
        let z = l.story_zoom(i, t);
        assert_eq!(l.story_at(z), Some(2), "the gap is the story all the way: z = {z}");
        let cells = holon_closure::cell_length::in_cells(frame::cells(10f64.powf(z) * 1000.0).unwrap());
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
    // every other scene told is held at its home, but the first frame (13), a journey of its own
    // (tests/story_first.rs), the three copies (14), whose zoom fits the 3D walk as it grows, and
    // the first frame's shake (16), which pulls back as space grows
    // (tests/story_kernel.rs)
    for j in (0..l.story_len()).filter(|&j| j != i && ![13, 14, 16].contains(&l.story_home(j).0)) {
        assert_eq!((l.story_travel(j), l.story_zoom(j, 3.0)), (None, l.story_home(j).1));
    }
}

#[test]
fn the_gaps_shells_count_cells_in_powers_of_ten_and_the_walk_below_shrinks_to_a_thread() {
    use holon_draw::Kind;
    let mut g = Grid::new();
    g.step_frames(12);
    let mut gap = Gap::above(&g);
    assert_eq!(gap.frames(), 12, "the gap draws the walk of scene 1");
    let cell = frame::PLANCK_LENGTH_M / 10f64.powi(GAP_UNIT);
    let sage = |m: &&holon_draw::Instance| m.rgba[..3] == [190, 228, 208];
    let mut widths = Vec::new();
    for z in [-34.4, -33.0, -30.0, -25.0, -20.0] {
        let mpp = 10f64.powf(z - GAP_UNIT as f64);
        let levels = ring_levels(z);
        assert!(!levels.is_empty(), "no shell at z = {z}");
        for (cells, w) in &levels {
            let px = cell * *cells / mpp;
            assert!((14.0..=30000.0).contains(&px) && *w > 0.0 && *w <= 1.0, "z = {z}: rings of {cells} cells are {px} px wide");
        }
        let t = gap.tiles(z, 0.0, 1.0);
        // a dot at each of the eight corners of each shell's cube, on a power of ten cells
        let dots: Vec<_> = t[0].marks.iter().filter(|m| m.kind == Kind::Sphere).filter(sage).collect();
        assert_eq!(dots.len(), 8 * levels.len(), "z = {z}: eight corners to a shell");
        for m in &dots {
            assert!(m.pos[0].abs() == m.pos[1].abs() && m.pos[1].abs() == m.pos[2].abs());
            let n = m.pos[0].abs() as f64 / cell;
            assert!(levels.iter().any(|(c, _)| (c - n).abs() < 1e-3 * c), "z = {z}: a corner at {n} cells is on no ring");
        }
        // 3D cubic lattice shells: 12 glowing outer cube edges (rods) + 3 centre axes (sage lines) per visible level
        let vis = levels.iter().filter(|(c, _)| cell * *c / mpp < 4000.0).count();
        let edges = t[0].marks.iter().filter(|m| m.kind == Kind::Rod).filter(sage).count();
        assert_eq!(edges, 12 * vis, "z = {z}: 12 outer cube edges per visible 3D grid shell");
        let axes = t[1].marks.iter().filter(|m| m.kind == Kind::Line).filter(sage).count();
        assert_eq!(axes, 3 * vis, "z = {z}: 3 centre axes per visible 3D grid shell");
        assert!(t.iter().flat_map(|t| t.marks.iter()).all(|m| m.kind != Kind::Quad), "no flat grid");
        // the front of the walk's light: twelve cells out, and how wide that is on the screen
        let front = find(&t, WALL_TAG).pos[0] as f64;
        close(front, 13.0 * cell, 1e-5, "the light is as many cells out as the walk has frames");
        widths.push(2.0 * front / mpp);
    }
    assert!(widths[0] > 5.0 && widths.windows(2).all(|w| w[1] < w[0]) && *widths.last().unwrap() < 1e-10, "the walk shrinks to a point as the view pulls back: {widths:?}");
    // it is still running under the gap
    g.step_frames(1);
    assert_eq!(gap.frames(), 13);
    let before = gap.frames();
    for _ in 0..40 {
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
    let age = r.iter().find(|x| x.engine_fn == "cell_length::in_frames(frame::age_frames)").unwrap();
    close(age.value, holon_closure::cell_length::in_frames(now), 1e-12, "the age at now, in frames at the cell's own length");
    h.set_control(c.stops[2].1);
    assert_eq!(h.control().unwrap().value, c.stops[2].1);
}

#[test]
fn horizon_numbers_are_the_registrys() {
    let mut h = Horizon::new();
    let r = h.readouts(23.7, 1000.0);
    let get = |f: &str| r.iter().find(|x| x.engine_fn == f).unwrap_or_else(|| panic!("no readout from {f}")).value;
    close(get("cell_length::in_cells(frame::final_horizon_cells)"), 9.242892e60, 1e-6, "N in cells");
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
    assert_eq!(big.engine_fn, "cell_length::in_cells(frame::final_horizon_cells)");
    close(big.value, 9.242892e60, 1e-6, "N in cells");
    // the link, from TABLE_ROWS2_RESULTS.md (tan beta 52.0, closing on 1.00 at 51.9): 1.010e61 cells, 0.985 times measured
    let walk = by("the biggest, from the walk");
    assert_eq!(walk.engine_fn, "cell_length::in_cells(frame::final_horizon_from_epoch)");
    close(walk.value, 9.100e60, 3e-3, "the walk's final horizon in cells");
    let ratio = walk.value / big.value;
    assert!(ratio > 0.5 && ratio < 2.0, "inside the staked factor of two: {ratio}");
    close(ratio, 0.985, 3e-3, "the ratio to the measured horizon");
    close(by("the joining constant").value, 3.336e65, 1e-3, "N times n-star");
    close(by("the lightest neutrino").value, 2.2404, 2e-3, "the lightest neutrino in meV");
    close(by("the horizon now").value, 7.649854e60, 1e-6, "n in cells");
    close(by("the age now").value, 7.274900e60, 1e-6, "age in frames at the cell's own length");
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
    g.step_frames(10);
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
