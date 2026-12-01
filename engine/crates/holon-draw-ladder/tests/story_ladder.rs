//! Stage 1 of the story of the frame: the two ends and the zoom between them.
//!
//! Every number the page shows comes from `holon_closure::frame` through the ladder's readouts;
//! these tests hold the ladder's numbers against the frame module's own, called directly.

use holon_closure::frame::{self, Universe};
use holon_draw::ladder::{visible, Band, Z_MAX, Z_MIN};
use holon_draw_ladder::scenes::frame::{Grid, CELL_TAG, GRID_UNIT, WALL_TAG};
use holon_draw_ladder::scenes::horizon::{Horizon, DARK_TAG, LINE_TAG, LIT_TAG, MARK_END_TAG, MARK_NOW_TAG, PATCHES};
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
        let sum: f64 = p.iter().map(|x| x.weight).sum();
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
        // a scene that owns its picture wears its own chips; the rungs of 7 and 9 and the gap say their own status or none
        assert_eq!(sc.chips.is_empty(), [2, 9, 10].contains(&n), "scene {n}");
        for s in sc.sentences {
            assert!(s.split_whitespace().count() <= 15, "{s}");
        }
        seen.push(n);
    }
    // stage 1 tells these: one cell (1), the gap (2), atoms and molecules (9), the tiers between (10), the record (11), the smallest and the biggest (12)
    assert_eq!(seen, [1, 2, 9, 10, 11, 12]);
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
        (Catalogue, "other people's measurements"),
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
fn grid_wall_moves_one_cell_per_frame() {
    let cell = frame::PLANCK_LENGTH_M / 10f64.powi(GRID_UNIT); // one cell in the scene's unit
    let mut g = Grid::new();
    let z = -36.0;
    let mut prev = find(&g.tiles(z, 0.0, 1.0), CELL_TAG).pos[0] as f64;
    assert_eq!(prev, 0.0, "before the first frame the starting cell is under the wall");
    for k in 1..=40u64 {
        g.step_frames(1);
        assert_eq!(g.wall_cell(), k);
        let t = g.tiles(z, 0.0, 1.0);
        let wall = find(&t, WALL_TAG).pos[0];
        assert_eq!(wall, 0.0, "the wall is the view's centre; the grid moves under it");
        let start = find(&t, CELL_TAG).pos[0] as f64;
        close(start, -(k as f64) * cell, 1e-5, "the starting cell after k frames is exactly k cells behind");
        close(prev - start, cell, 1e-4, "one cell in one frame, never two");
        prev = start;
    }
    // a long display frame still advances the engine by exactly one frame
    let before = g.wall_cell();
    g.advance(100.0);
    assert_eq!(g.wall_cell(), before + 1);
    g.advance(0.0);
    assert_eq!(g.wall_cell(), before + 1, "no time passed, no frame");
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
fn the_wall_is_drawn_stepping_in_its_world_line_at_one_cell_per_frame() {
    let mut g = Grid::new();
    g.step_frames(12);
    let t = g.tiles(-36.0, 0.0, 1.0);
    // the world line runs from the starting cell at the earliest frame to the wall now: twelve
    // cells across for twelve frames up
    let line = find(&t, holon_draw_ladder::scenes::frame::WORLD_LINE_TAG);
    let cell = frame::PLANCK_LENGTH_M / 10f64.powi(GRID_UNIT);
    let (dx, dy) = ((line.aux[0] - line.pos[0]) as f64, (line.aux[1] - line.pos[1]) as f64);
    close(dx.abs(), 12.0 * cell, 1e-5, "twelve cells across");
    close(dy.abs(), 12.0 * cell, 1e-5, "twelve frames up, each one cell tall");
}

// ---- scenes 10 and 11: the horizon ----

fn lit_share(h: &mut Horizon) -> (usize, usize) {
    let t = h.tiles(23.9, 0.0, 1.0);
    let m: Vec<_> = t.iter().flat_map(|t| t.marks.iter()).collect();
    (m.iter().filter(|x| x.tag == LIT_TAG).count(), m.iter().filter(|x| x.tag == DARK_TAG).count())
}

#[test]
fn horizon_lit_area_is_the_written_fraction() {
    let u = uni();
    let mut h = Horizon::new();
    assert!(PATCHES >= 1000);
    for f in [0.10, 0.30, 0.50, 0.70, 0.8276, 0.95, 0.99] {
        let n = f * u.n_final();
        h.set_control(frame::age_frames(n, u.n_final()).unwrap());
        let (lit, dark) = lit_share(&mut h);
        assert_eq!(lit + dark, PATCHES, "every patch is lit or dark");
        let want = frame::record_written_fraction(n, u.n_final()).unwrap();
        // equal patches of equal area: the lit area over the total is the lit count over the count
        assert!((lit as f64 / PATCHES as f64 - want).abs() <= 1.0 / PATCHES as f64, "n/N = {f}: lit {lit} of {PATCHES}, want share {want}");
        // and it is the SQUARE of the horizon's share of its final size, not the share itself
        assert!((lit as f64 / PATCHES as f64 - f).abs() > 0.01 || (f - f * f).abs() < 0.01, "n/N = {f}");
    }
}

#[test]
fn plant_a_linear_share_fails_the_lit_area_test() {
    // the same count of patches lit by n/N in place of (n/N)^2: the area test must catch it
    let u = uni();
    let f = 0.50;
    let want = frame::record_written_fraction(f * u.n_final(), u.n_final()).unwrap();
    let lit_linear = (f * PATCHES as f64).round() as usize;
    assert!((lit_linear as f64 / PATCHES as f64 - want).abs() > 1.0 / PATCHES as f64, "the linear curve would pass the area test");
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
    let r = h.readouts(23.9, 1000.0);
    let age = r.iter().find(|x| x.engine_fn == "frame::age_frames").unwrap();
    close(age.value, now, 1e-12, "the age at now");
    h.set_control(c.stops[2].1);
    assert_eq!(h.control().unwrap().value, c.stops[2].1);
}

#[test]
fn horizon_numbers_are_the_registrys() {
    let mut h = Horizon::new();
    let r = h.readouts(23.9, 1000.0);
    let get = |f: &str| r.iter().find(|x| x.engine_fn == f).unwrap_or_else(|| panic!("no readout from {f}")).value;
    close(get("frame::final_horizon_cells"), 1.026028e61, 1e-6, "N");
    close(get("frame::dark_energy_fraction"), 0.685, 1e-3, "dark energy's share now");
    close(get("frame::record_capacity"), 3.307262e122, 1e-6, "the Record's capacity in nats");
    let s = uni().summary();
    close(get("frame::horizon_fraction_at"), s.n_over_n_final, 1e-6, "n / N now");
    // the far end of the slider moves them: a literal in the scene would not
    h.set_control(h.control().unwrap().stops[2].1);
    let r2 = h.readouts(23.9, 1000.0);
    let share2 = r2.iter().find(|x| x.engine_fn == "frame::dark_energy_fraction").unwrap().value;
    assert!(share2 > 0.95, "far ahead the share is nearly all: {share2}");
    assert!((share2 - get("frame::dark_energy_fraction")).abs() > 0.2);
}

#[test]
fn the_two_ends_are_one_cell_and_the_final_horizon_on_one_line_of_decades() {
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
    // the line is drawn in decades: its length is the log of N, the mark for now at the log of n
    let (lo, now, hi) = Horizon::ends_in_decades();
    assert_eq!(lo, 0.0);
    close(hi, 61.0111, 1e-4, "log N");
    close(now, 60.929, 1e-4, "log n");
    let mut h = Horizon::new();
    let t = h.tiles(24.4, 0.0, 1.0);
    let m: Vec<_> = t.iter().flat_map(|t| t.marks.iter()).collect();
    let line = m.iter().find(|x| x.tag == LINE_TAG).expect("the line");
    close(line.size[0] as f64, hi * 0.22, 1e-5, "the line is log N decades long");
    let end = m.iter().find(|x| x.tag == MARK_END_TAG).unwrap().pos[0] as f64;
    let nowm = m.iter().find(|x| x.tag == MARK_NOW_TAG).unwrap().pos[0] as f64;
    close((end - nowm) / 0.22, hi - now, 1e-3, "the gap between now and the end, in decades");
}

#[test]
fn the_horizon_sphere_is_the_final_horizons_size_in_metres() {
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
