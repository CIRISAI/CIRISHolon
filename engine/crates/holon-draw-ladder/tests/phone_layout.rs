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
    // lattice glides between frames and its tenth lines carry the count across frames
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

/// The horizon sphere's patches as the camera projects them: the box they fill on the screen.
fn sphere_box(l: &mut Ladder, n: u8, w: f64, h: f64, dpr: f64) -> [f64; 4] {
    use holon_draw_ladder::scenes::horizon::{DARK_TAG, LIT_TAG};
    use holon_draw_ladder::view::View;
    let i = (0..l.story_len()).find(|&i| l.story_home(i).0 == n).unwrap();
    let z = l.story_home(i).1;
    let home = story::scene(n).home;
    let pass = l.passes(z, home.1, home.2, w, h, dpr, 0.0).into_iter().find(|p| l.rungs[p.rung].name == "the horizon").expect("the horizon is drawn");
    let unit = l.rungs[pass.rung].unit;
    let view = View::new([0.0; 3], home.1, home.2, w, h, 10f64.powf(z - unit as f64), dpr, 1.0);
    let tiles = l.scenes[pass.rung].tiles_in(z, 0.0, 1.0, &view);
    let mut b = [f64::MAX, f64::MAX, f64::MIN, f64::MIN];
    for t in &tiles {
        for m in t.marks.iter().filter(|m| m.tag == LIT_TAG || m.tag == DARK_TAG) {
            let p = [0, 1, 2].map(|k| t.origin[k] + m.pos[k] as f64);
            let s = pass.camera.project(p).expect("in front of the eye");
            // a patch's own radius on the screen
            let rp = 0.5 * pass.camera.pixels(p, m.size[0] as f64);
            b = [b[0].min(s[0] - rp), b[1].min(s[1] - rp), b[2].max(s[0] + rp), b[3].max(s[1] + rp)];
        }
    }
    b
}

#[test]
fn the_horizon_sphere_fits_above_the_caption_on_a_phone() {
    let mut l = standard();
    let (w, h, dpr) = (412.0f32 * 2.625, 915.0f32 * 2.625, 2.625f32);
    for n in [11u8, 12] {
        let z = l.story_home((0..l.story_len()).find(|&i| l.story_home(i).0 == n).unwrap()).1;
        let (cap, _) = caption_and_nav(z, false, w, h, dpr);
        let b = sphere_box(&mut l, n, w as f64, h as f64, dpr as f64);
        assert!(b[0] >= 0.0 && b[2] <= w as f64, "scene {n}: sphere {b:?} inside the width {w}");
        assert!(b[1] >= 0.17 * h as f64, "scene {n}: sphere {b:?} sits under the story dock at the top");
        assert!(b[3] <= cap[1] as f64, "scene {n}: sphere {b:?} sits above the caption {cap:?}");
    }
}

#[test]
fn the_horizon_sphere_on_the_desktop_is_as_it_was() {
    let mut l = standard();
    let b = sphere_box(&mut l, 11, 1280.0, 800.0, 1.0);
    let c = [0.5 * (b[0] + b[2]), 0.5 * (b[1] + b[3])];
    assert!((c[0] - 640.0).abs() < 2.0 && (c[1] - 400.0).abs() < 2.0, "centred: {c:?}");
}
