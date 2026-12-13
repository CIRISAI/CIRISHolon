//! The caption and the navigation control share the screen without covering each other, and the
//! one-cell-one-frame scene moves for as long as it is looked at.

use holon_draw::ui::FakeText;
use holon_draw::{Instance, Kind, Tile};
use holon_draw_ladder::nav;
use holon_draw_ladder::scenes::frame::Grid;
use holon_draw_ladder::story::{self, View};
use holon_draw_ladder::{Ladder, Scene};

fn standard() -> Ladder {
    Ladder::standard(holon_draw::ladder::Band { z_lo: 0.0, z_hi: 0.0, clamp: false })
}

/// The panel behind a tile's marks: the first quad, as left, top, right, bottom.
fn panel(t: &Tile) -> [f32; 4] {
    let m = t.marks.iter().find(|m| m.kind == Kind::Quad).unwrap();
    [m.pos[0] - 0.5 * m.size[0], m.pos[1] - 0.5 * m.size[1], m.pos[0] + 0.5 * m.size[0], m.pos[1] + 0.5 * m.size[1]]
}

fn overlap(a: [f32; 4], b: [f32; 4]) -> bool {
    a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3]
}

fn caption_and_nav(z: f64, fine: bool, w: f32, h: f32, dpr: f32) -> ([f32; 4], [f32; 4]) {
    let l = standard();
    let (name, status, source, scale, px) = l.caption(z, h as f64).expect("a caption");
    let readouts = l.readouts(z, w as f64);
    let chips = l.chips_at(z);
    let control = l.control_at(z);
    let scene = l.story_at(z).map(story::scene);
    let v = View { name, status, phase: "", source, z, story: scene, chips: &chips, readouts: &readouts, control: control.as_ref(), fine_open: fine, scale: (scale.as_str(), px), switch_line: None };
    let mut t = FakeText { dpr, placed: 0 };
    let (cap, _) = story::tile(&mut t, &v, w, h, dpr);
    // everything the caption draws stays inside its own panel
    let p = panel(&cap);
    for m in cap.marks.iter().filter(|_| !fine) {
        assert!(m.pos[0] + 0.5 * m.size[0] <= p[2] + 1.0 && m.pos[0] - 0.5 * m.size[0] >= p[0] - 1.0, "a mark of the caption at z = {z} runs outside it: {:?} {:?}", m.pos, m.size);
    }
    let (navt, _) = nav::build(&mut t, w, h, dpr, z, 0.0, 0.4, false);
    (panel(&cap), panel(&navt[0]))
}

#[test]
fn the_caption_stops_short_of_the_navigation_control_on_a_phone() {
    let l = standard();
    let (w, h, dpr) = (412.0f32 * 2.625, 915.0f32 * 2.625, 2.625f32);
    for i in 0..l.story_len() {
        let (n, z) = l.story_home(i);
        for fine in [false, true] {
            let (c, v) = caption_and_nav(z, fine, w, h, dpr);
            assert!(!overlap(c, v), "scene {n} fine={fine}: caption {c:?} meets the control {v:?}");
            assert!(c[0] >= 0.0 && c[2] <= v[0], "scene {n}: caption {c:?} keeps left of the control {v:?}");
        }
    }
}

#[test]
fn the_desktop_layout_keeps_its_caption_width_and_does_not_overlap() {
    let l = standard();
    for (w, h, dpr) in [(1200.0f32, 800.0f32, 1.0f32), (2485.0, 1567.0, 1.8)] {
        for i in 0..l.story_len() {
            let (n, z) = l.story_home(i);
            let (c, v) = caption_and_nav(z, false, w, h, dpr);
            assert!(!overlap(c, v), "scene {n} at {w}x{h}");
            assert!(((c[2] - c[0]) - (380.0 * dpr).round()).abs() <= 1.5, "scene {n}: caption width {} at {w}x{h}", c[2] - c[0]);
        }
    }
}

fn signature(tiles: &[Tile]) -> Vec<[u32; 8]> {
    let bits = |m: &Instance| [m.pos[0].to_bits(), m.pos[1].to_bits(), m.aux[0].to_bits(), m.aux[1].to_bits(), m.size[0].to_bits(), m.size[1].to_bits(), u32::from_le_bytes(m.rgba), m.kind as u32];
    let mut v: Vec<[u32; 8]> = tiles.iter().flat_map(|t| t.marks.iter().map(bits)).collect();
    v.sort_unstable();
    v
}

#[test]
fn the_grid_scene_is_never_periodic_static() {
    // a fraction of a frame apart, and a whole number of frames apart, the marks differ: the
    // cloud, reach and braid glide between engine frames, and the engine's frames carry the count across them
    let z = story::scene(1).home.0;
    let mut g = Grid::new();
    let mut seen: Vec<Vec<[u32; 8]>> = Vec::new();
    for _ in 0..60 {
        // a quarter of an engine frame at the scene's own rate of two a second
        g.advance(0.125);
        seen.push(signature(&g.tiles(z, 0.0, 1.0)));
    }
    for (i, a) in seen.iter().enumerate() {
        for (j, b) in seen.iter().enumerate().skip(i + 1) {
            assert_ne!(a, b, "the picture at step {i} repeats at step {j}");
        }
    }
}

/// The horizon's circles as the camera projects them: the box their dashes fill on the screen.
fn circle_box(l: &mut Ladder, n: u8, w: f64, h: f64, dpr: f64) -> [f64; 4] {
    use holon_draw_ladder::scenes::horizon::{ENGINE_TAG, FINAL_TAG};
    let i = (0..l.story_len()).find(|&i| l.story_home(i).0 == n).unwrap();
    let z = l.story_home(i).1;
    let home = story::scene(n).home;
    let pass = l.passes(z, home.1, home.2, w, h, dpr, 0.0).into_iter().find(|p| l.rungs[p.rung].name == "the horizon").expect("the horizon is drawn");
    // the scene's marks as the ladder asked for them: through the same view, inset and all
    let unit = l.rungs[pass.rung].unit;
    let mut view = holon_draw_ladder::view::View::new(pass.camera.focus, home.1, home.2, w, h, 10f64.powf(z - unit as f64), dpr, 1.0);
    view.inset_bottom = l.inset;
    view.inset_right = l.inset_right;
    let tiles = l.scenes[pass.rung].tiles_in(z, 0.0, 1.0, &view);
    let mut b = [f64::MAX, f64::MAX, f64::MIN, f64::MIN];
    for t in &tiles {
        for m in t.marks.iter().filter(|m| m.tag == FINAL_TAG || m.tag == ENGINE_TAG) {
            for end in [m.pos, m.aux] {
                let s = pass.camera.project([0, 1, 2].map(|k| t.origin[k] + end[k] as f64)).expect("in front of the eye");
                b = [b[0].min(s[0]), b[1].min(s[1]), b[2].max(s[0]), b[3].max(s[1])];
            }
        }
    }
    b
}

/// The story's dock on a 412 by 915 phone at 2.625: the bottom 250 CSS pixels at the most.
const PHONE: (f64, f64, f64) = (412.0 * 2.625, 915.0 * 2.625, 2.625);
const PHONE_DOCK: f64 = 250.0 * 2.625;

/// The horizon's words and timeline as the engine lays them out in a window (`Scene::overlay`),
/// with the widths a fake text provider gives: each label's box, by its text.
fn horizon_words(l: &mut Ladder, n: u8, w: f64, h: f64, dpr: f64) -> (Vec<(String, [f64; 4])>, [f64; 4]) {
    let i = (0..l.story_len()).find(|&i| l.story_home(i).0 == n).unwrap();
    let z = l.story_home(i).1;
    let home = story::scene(n).home;
    let mut t = FakeText { dpr: dpr as f32, placed: 0 };
    let mut ui = holon_draw::ui::Ui::new(&mut t, dpr as f32);
    let mut out = Vec::new();
    let mut marks = [f64::MAX, f64::MAX, f64::MIN, f64::MIN];
    for (_, o) in l.overlays(z, home.1, home.2, w, h, dpr) {
        for lab in &o.labels {
            let tw = ui.measure(&lab.text, lab.style) as f64;
            let x = lab.x as f64 - if lab.align == 0 { 0.5 * tw } else if lab.align > 0 { tw } else { 0.0 };
            out.push((lab.text.clone(), [x, lab.y as f64, x + tw, lab.y as f64 + ui.line(lab.style) as f64]));
        }
        // the timeline's marks: the ones on or about the bar (the bracket between the rings is not)
        let bar_y = o.marks.iter().map(|m| m.pos[1]).fold(f32::MIN, f32::max);
        for m in o.marks.iter().filter(|m| (m.pos[1] - bar_y).abs() < 40.0 * dpr as f32) {
            for p in [m.pos, if m.kind == Kind::Line { m.aux } else { m.pos }] {
                marks = [marks[0].min(p[0] as f64), marks[1].min(p[1] as f64), marks[2].max(p[0] as f64), marks[3].max(p[1] as f64)];
            }
        }
    }
    (out, marks)
}

fn meets(a: [f64; 4], b: [f64; 4]) -> bool {
    a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3]
}

#[test]
fn the_horizon_its_words_and_its_timeline_fit_above_the_dock_and_keep_clear_of_each_other() {
    for (w, h, dpr, dock, right) in [(PHONE.0, PHONE.1, PHONE.2, PHONE_DOCK, 0.0), (1280.0, 800.0, 1.0, 170.0, 0.0), (PHONE.0, PHONE.1, PHONE.2, 110.0 * 2.625, nav::reserved_width(2.625) as f64)] {
        for n in [11u8, 12] {
            let mut l = standard();
            l.inset = dock;
            l.inset_right = right;
            l.advance(1.0 / 60.0); // the frame before the scene is on screen: its clock then starts at the start
            let b = circle_box(&mut l, n, w, h, dpr);
            let (labels, bar) = horizon_words(&mut l, n, w, h, dpr);
            let free = [0.0, 0.0, w - right, h - dock];
            assert!(b[0] >= 0.0 && b[2] <= free[2] && b[1] >= 0.0 && b[3] <= free[3], "{w}x{h} scene {n}: circles {b:?} outside the free window {free:?}");
            assert!(b[2] - b[0] > 0.5 * (w - right).min(h - dock - 170.0 * dpr), "{w}x{h} scene {n}: the circles are {} px wide", b[2] - b[0]);
            assert!((0.5 * (b[0] + b[2]) - 0.5 * free[2]).abs() < 4.0, "{w}x{h} scene {n}: centred across");
            // the timeline lies under the circles, inside the window
            assert!(bar[1] > b[3] && bar[3] <= free[3] && bar[0] >= 0.0 && bar[2] <= free[2], "{w}x{h} scene {n}: timeline {bar:?} under circles {b:?}");
            let names: Vec<&str> = labels.iter().map(|x| x.0.as_str()).collect();
            let want: &[&str] = if n == 11 { &["the edge we can see", "the biggest it will ever get", "now · 13.8 billion years", "start", "far ahead"] } else { &["the edge we can see", "measured in the sky", "worked out by the engine", "right on target", "now · 13.8 billion years", "start", "far ahead"] };
            assert_eq!(names, want, "{w}x{h} scene {n}");
            for (k, (name, r)) in labels.iter().enumerate() {
                assert!(r[0] >= 0.0 && r[2] <= free[2] && r[1] >= 0.0 && r[3] <= free[3], "{w}x{h} scene {n}: {name:?} at {r:?} outside {free:?}");
                for (other, q) in &labels[k + 1..] {
                    assert!(!meets(*r, *q), "{w}x{h} scene {n}: {name:?} {r:?} runs into {other:?} {q:?}");
                }
            }
        }
    }
}

/// The walk of scene 1 after its whole hold: where its present row and its first cell are drawn.
#[test]
fn the_walk_of_scene_one_stays_above_the_dock_through_its_hold() {
    use holon_draw_ladder::scenes::frame::{CELL_TAG, WALL_TAG};
    for (w, h, dpr, dock) in [(1280.0, 800.0, 1.0, 170.0), (PHONE.0, PHONE.1, PHONE.2, PHONE_DOCK)] {
        let mut l = standard();
        l.inset = dock;
        let home = story::scene(1).home;
        let hold = l.story_hold(0);
        let mut t = 0.0;
        while t <= hold {
            l.advance(1.0 / 60.0);
            let pass = l.passes(home.0, home.1, home.2, w, h, dpr, t).into_iter().next().expect("scene 1 is drawn");
            let unit = l.rungs[pass.rung].unit;
            let mut view = holon_draw_ladder::view::View::new(pass.camera.focus, home.1, home.2, w, h, 10f64.powf(home.0 - unit as f64), dpr, 1.0);
            view.inset_bottom = dock;
            for tile in l.scenes[pass.rung].tiles_in(home.0, t, 1.0, &view) {
                for m in tile.marks.iter().filter(|m| m.tag == CELL_TAG || m.tag == WALL_TAG) {
                    let s = pass.camera.project([0, 1, 2].map(|k| tile.origin[k] + m.pos[k] as f64)).expect("in front of the eye");
                    assert!(s[1] >= 0.0 && s[1] <= h - dock, "{w}x{h} at {t:.1} s: a mark of the walk at y = {} is off the window above the dock ({})", s[1], h - dock);
                }
            }
            t += 1.0 / 60.0;
        }
    }
}

#[test]
fn the_navigation_control_stands_above_the_dock_on_a_phone() {
    // as `abi::hl_view` builds it: in the window the dock leaves
    let (w, h, dpr) = PHONE;
    let mut t = FakeText { dpr: dpr as f32, placed: 0 };
    for dock in [PHONE_DOCK, 96.0 * 2.625, 0.0] {
        let (tiles, g) = nav::build(&mut t, w as f32, (h - dock) as f32, dpr as f32, -12.7, 0.8, 0.42, false);
        assert_eq!(panel(&tiles[0]), [g.panel[0] - 1.0, g.panel[1] - 1.0, g.panel[2] + 1.0, g.panel[3] + 1.0], "the geometry's panel is the drawn one, inside its rim");
        assert!(g.panel[3] as f64 <= h - dock && g.panel[1] >= 0.0, "dock {dock}: the control {:?} runs under the dock at {}", g.panel, h - dock);
        for m in tiles.iter().flat_map(|t| t.marks.iter()) {
            assert!((m.pos[1] + 0.5 * m.size[1]) as f64 <= h - dock + 1.0, "dock {dock}: a mark of the control at y = {} is under the dock", m.pos[1]);
        }
    }
}
