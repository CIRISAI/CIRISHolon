//! The ladder's wasm boundary: plain `extern "C"`, the same pattern as holon-draw-atoms.
//!
//! A host sets its band once (`hl_band`), then each frame: `hl_advance(dt)`, `hl_view(...)`
//! which builds the passes and returns how many, then for each pass its matrix, weight and
//! batches. The caption (the rung's name, status, source and scale bar) is drawn by the
//! engine as a screen panel in the LAST pass, through the host's text provider (the `env`
//! import `host_text`, as the atoms page has it).
use crate::story::{self, Readout};
use crate::{Ladder, Pass};
use holon_draw::ladder::Band;
use holon_draw_atoms::HostText;
use std::cell::RefCell;

struct State {
    ladder: Ladder,
    nav: crate::nav::Geometry,
    passes: Vec<Pass>,
    vp: Vec<[f32; 16]>,
    text: HostText,
    caption_key: String,
    /// Which parts of the overlay pass are drawn: the caption, the navigation control.
    overlay: (bool, bool),
    /// The story: the fine print open, where the control's slider is, the last view's zoom and
    /// width, and the numbers and sentences the last view showed (what the page may ask of them).
    fine: bool,
    geo: story::Geometry,
    last: (f64, f64),
    readouts: Vec<Readout>,
    sentences: Vec<String>,
    /// The words the scenes drew ON their pictures in the last view (`Scene::overlay` labels).
    picture_labels: Vec<String>,
}

thread_local! {
    static S: RefCell<Option<State>> = const { RefCell::new(None) };
}

fn with<R>(none: R, f: impl FnOnce(&mut State) -> R) -> R {
    S.with(|s| s.borrow_mut().as_mut().map(f).unwrap_or(none))
}

/// Install the verified six-pulse local exchange sequence for the encounter drawing.
#[no_mangle]
pub extern "C" fn hl_contact_sequence(a: f64, b: f64, c: f64, d: f64, e: f64, f: f64) -> u32 {
    crate::scenes::frame::encounter::attach_exchange([a, b, c, d, e, f]) as u32
}

/// Set the host's band and switch (`clamp` 1 = ON: the host's band only). Builds the ladder.
#[no_mangle]
pub extern "C" fn hl_band(z_lo: f64, z_hi: f64, clamp: u32) {
    let band = Band { z_lo, z_hi, clamp: clamp != 0 };
    S.with(|s| {
        let mut s = s.borrow_mut();
        match s.as_mut() {
            Some(st) => {
                st.ladder.band = band;
                let (scenes, pan, host, inset, inset_right) = (std::mem::take(&mut st.ladder.scenes), st.ladder.pan, st.ladder.host, st.ladder.inset, st.ladder.inset_right);
                st.ladder = Ladder::new(scenes, band);
                st.ladder.pan = pan;
                st.ladder.host = host;
                st.ladder.inset = inset;
                st.ladder.inset_right = inset_right;
            }
            None => *s = Some(State { ladder: Ladder::standard(band), nav: Default::default(), passes: Vec::new(), vp: Vec::new(), text: HostText::new(1.0), caption_key: String::new(), overlay: (true, true), fine: false, geo: Default::default(), last: (0.0, 1000.0), readouts: Vec::new(), sentences: Vec::new(), picture_labels: Vec::new() }),
        }
    })
}

/// A host that draws its own band on this canvas says what its own weight is this frame
/// (`w` in 0..=1: 1 in its band, falling to 0 past either edge by its own rule). The ladder then
/// draws at `1 - w` and computes no fade of its own; and with `far_eye` not 0 the rungs coarser
/// than the band are seen orthographically at the band's edge (`crate::Host`). A `w` that is
/// not a number, or negative, removes the host: the ladder fades by its own rule again.
/// Call after `hl_band`.
#[no_mangle]
pub extern "C" fn hl_host_weight_override(w: f64, far_eye: u32) {
    with((), |s| s.ladder.host = if w.is_finite() && w >= 0.0 { Some(crate::Host { weight: w.min(1.0), far_eye: far_eye != 0 }) } else { None })
}

/// Where the host draws its sun: the latitude and east longitude, in degrees, of the point on
/// the Earth with the sun overhead. The Earth rung then lights the Earth from there instead of
/// from the almanac, so its day and night lie where the host's do. Not-a-number removes it.
#[no_mangle]
pub extern "C" fn hl_sun(lat_deg: f64, lon_deg: f64) {
    crate::scenes::cosmos::set_host_sun(if lat_deg.is_finite() && lon_deg.is_finite() { Some((lat_deg, lon_deg)) } else { None })
}

/// Which parts of the engine's overlay are drawn: the caption (the rung's name, status, source
/// and scale bar) and the navigation control. Both by default; a host with its own controls
/// turns the second off.
#[no_mangle]
pub extern "C" fn hl_overlay(caption: u32, nav: u32) {
    with((), |s| s.overlay = (caption != 0, nav != 0))
}

/// Device pixels at the bottom of the window that the host's own card covers (the story's dock).
/// The engine then draws the point looked at in the middle of what is left above it, fits a
/// scene that fits itself to that, and stands the navigation control above it.
#[no_mangle]
pub extern "C" fn hl_inset(bottom_px: f64) {
    with((), |s| s.ladder.inset = if bottom_px.is_finite() { bottom_px.max(0.0) } else { 0.0 })
}

/// The zoom a host may reach under its switch.
#[no_mangle]
pub extern "C" fn hl_clamp_z(z: f64) -> f64 {
    with(z, |s| s.ladder.band.clamp_z(z))
}

/// The host's own weight at `z` (1 inside its band; fading beyond it when the switch is off;
/// what the host said, if it said: `hl_host_weight_override`).
#[no_mangle]
pub extern "C" fn hl_host_weight(z: f64) -> f64 {
    with(1.0, |s| s.ladder.host_share(z))
}

#[no_mangle]
pub extern "C" fn hl_advance(dt: f64) {
    with((), |s| s.ladder.advance(dt))
}

/// The number of rungs, and each rung's name, span and status as text (for a host's own
/// legend); `hl_rung_text(i)` returns the length of a UTF-8 string at `hl_text_ptr()`.
#[no_mangle]
pub extern "C" fn hl_rungs() -> u32 {
    with(0, |s| s.ladder.rungs.len() as u32)
}

thread_local! {
    static OUT: RefCell<String> = const { RefCell::new(String::new()) };
    static SWITCH_LINE: RefCell<Option<String>> = const { RefCell::new(None) };
}

/// A line the host wants under the caption (its zoom and switch state), as UTF-8 at `ptr`;
/// `len` 0 removes it. The host owns the words.
#[no_mangle]
pub extern "C" fn hl_caption_line(ptr: *const u8, len: u32) {
    let line = if len == 0 || ptr.is_null() {
        None
    } else {
        // SAFETY: the host wrote `len` bytes of UTF-8 at `ptr` in this module's memory.
        let b = unsafe { std::slice::from_raw_parts(ptr, len as usize) };
        std::str::from_utf8(b).ok().map(str::to_string)
    };
    SWITCH_LINE.with(|l| *l.borrow_mut() = line);
}

/// Scratch memory for the host to write a string into.
#[no_mangle]
pub extern "C" fn hl_scratch(len: u32) -> *mut u8 {
    SCRATCH.with(|s| {
        let mut s = s.borrow_mut();
        s.clear();
        s.resize(len as usize, 0);
        s.as_mut_ptr()
    })
}

thread_local! {
    static SCRATCH: RefCell<Vec<u8>> = const { RefCell::new(Vec::new()) };
}

#[no_mangle]
pub extern "C" fn hl_rung_text(i: u32) -> u32 {
    let t = with(String::new(), |s| {
        let (Some(r), Some(sc)) = (s.ladder.rungs.get(i as usize), s.ladder.scenes.get(i as usize)) else { return String::new() };
        format!("{}\t{:.2}\t{:.2}\t{}\t{}", r.name, r.z_lo, r.z_hi, r.status.label(), sc.source())
    });
    OUT.with(|o| {
        *o.borrow_mut() = t;
        o.borrow().len() as u32
    })
}

#[no_mangle]
pub extern "C" fn hl_rung_phase(i: u32) -> u32 {
    with(0, |s| s.ladder.scenes.get(i as usize).map_or(0, |sc| sc.phase().code()))
}

#[no_mangle]
pub extern "C" fn hl_text_ptr() -> *const u8 {
    OUT.with(|o| o.borrow().as_ptr())
}

/// Build the passes for `z` (log10 metres per device pixel, already clamped by the host).
/// Returns how many there are.
#[no_mangle]
#[allow(clippy::too_many_arguments)]
pub extern "C" fn hl_view(z: f64, yaw: f64, pitch: f64, width: f64, height: f64, dpr: f64, clock: f64) -> u32 {
    with(0, |s| {
        // with the story's card at the foot (`hl_inset`) and the navigation control drawn, the
        // scene keeps clear of the control too: it stands in the middle of what both leave
        s.ladder.inset_right = if s.overlay.1 && s.ladder.inset > 0.0 { crate::nav::reserved_width(dpr as f32) as f64 } else { 0.0 };
        s.passes = s.ladder.passes(z, yaw, pitch, width, height, dpr, clock);
        if s.text.dpr != dpr as f32 {
            s.text = HostText::new(dpr as f32);
        }
        // the OVERLAY pass, always last and always present: the caption and the navigation
        // control, drawn by the engine as screen tiles (so they show where no rung is drawn)
        let mut tiles = Vec::new();
        // on a host's canvas the overlay fades with the ladder's share, and is not drawn at none
        let share = 1.0 - s.ladder.host_share(z);
        let hosted = s.ladder.host.is_some();
        // what this view says, for the tile and for the page to ask about
        s.last = (z, width);
        s.readouts = s.ladder.readouts(z, width);
        let scene = s.ladder.story_at(z).map(story::scene);
        s.sentences = story::view_sentences(scene, &s.readouts);
        if let Some(cap) = s.ladder.caption(z, height).filter(|_| s.overlay.0 && (!hosted || share > 0.0)) {
            let phase_lbl = s.ladder.phase_at(z).map_or("", |p| p.label());
            let chips = s.ladder.chips_at(z);
            let control = s.ladder.control_at(z);
            let switch_line = SWITCH_LINE.with(|l| l.borrow().clone());
            s.caption_key = format!("{}|{}|{}|{}|{}", cap.0, cap.3, phase_lbl, dpr, s.fine);
            let view = story::View { name: cap.0, status: cap.1, phase: phase_lbl, source: cap.2, z, story: scene, chips: &chips, readouts: &s.readouts, control: control.as_ref(), fine_open: s.fine, scale: (cap.3.as_str(), cap.4), switch_line: switch_line.as_deref() };
            let (mut t, geo) = story::tile(&mut s.text, &view, width as f32, height as f32, dpr as f32);
            s.geo = geo;
            if hosted {
                t.params[holon_draw::PARAM_DIM + 3] = share as f32;
            }
            tiles.push(t);
        }
        // what the scenes draw ON their pictures (labels beside their rings, the timeline): part
        // of the picture, so drawn whatever the caption and the control are set to
        s.picture_labels.clear();
        let (pic, forced) = s.ladder.picture_overlays_forced(&mut s.text, z, yaw, pitch, width, height, dpr);
        // a label that had to lie on the picture is backed, as the sentence is: near-opaque dark
        let all: Vec<crate::Label> = pic.iter().flat_map(|(_, o)| o.labels.iter().cloned()).collect();
        let mut backings: Vec<holon_draw::Instance> = crate::label_backings(&all, &forced, &mut s.text, width, height, dpr)
            .into_iter()
            .map(|b| {
                let mut q = holon_draw::Instance::new(holon_draw::Kind::Quad, [b[0] + 0.5 * b[2], b[1] + 0.5 * b[3], 0.0], [b[2], b[3], 0.0]).colour([11, 15, 14, 235]);
                q.aux[0] = 8.0 * dpr as f32;
                q
            })
            .collect();
        for (k, (weight, o)) in pic.into_iter().enumerate() {
            s.picture_labels.extend(o.labels.iter().map(|l| l.text.clone()));
            let mut ui = holon_draw::ui::Ui::new(&mut s.text, dpr as f32);
            // the backings go under the first overlay's words
            ui.marks = std::mem::take(&mut backings);
            ui.marks.extend(o.marks);
            for l in &o.labels {
                let r = crate::label_rect(l, &mut *ui.text, width, height, dpr);
                ui.run(&l.text, l.style, l.colour, r[0], r[1]);
            }
            let mut params = holon_draw::PARAMS_NEUTRAL;
            params[holon_draw::PARAM_DIM + 3] = (weight * share) as f32;
            tiles.push(holon_draw::Tile { id: 9990 + k as u64, origin: [0.0; 3], version: 1, layer: 240, screen: true, params, marks: std::mem::take(&mut ui.marks) });
        }
        // the ring round the thing the sentence names (`Scene::spotlight`)
        let mut ring = s.ladder.spotlight_marks(z, yaw, pitch, width, height, dpr, clock);
        ring.extend(s.ladder.outline_marks(&mut s.text, z, yaw, pitch, width, height, dpr, clock));
        if !ring.is_empty() {
            let mut params = holon_draw::PARAMS_NEUTRAL;
            params[holon_draw::PARAM_DIM + 3] = share as f32;
            tiles.push(holon_draw::Tile { id: 9988, origin: [0.0; 3], version: 1, layer: 239, screen: true, params, marks: ring });
        }
        // the story's sentence, in the picture beside what it names (`hl_story_say`)
        let (say, on_picture) = s.ladder.say_layout(&mut s.text, z, yaw, pitch, width, height, dpr);
        if !say.is_empty() {
            s.picture_labels.extend(say.iter().map(|l| l.text.clone()));
            let mut ui = holon_draw::ui::Ui::new(&mut s.text, dpr as f32);
            // a soft dark pill behind the sentence, so it reads over any picture (after CEWP's pill);
            // near-opaque where no clear band was found and the sentence stands on the picture
            let rects: Vec<[f32; 4]> = say.iter().map(|l| crate::label_rect(l, &mut *ui.text, width, height, dpr)).collect();
            let (d, a) = (dpr as f32, say[0].colour[3] as f32 / 255.0);
            let x0 = rects.iter().map(|r| r[0]).fold(f32::MAX, f32::min) - 14.0 * d;
            let x1 = rects.iter().map(|r| r[0] + r[2]).fold(f32::MIN, f32::max) + 14.0 * d;
            let y0 = rects.iter().map(|r| r[1]).fold(f32::MAX, f32::min) - 8.0 * d;
            let y1 = rects.iter().map(|r| r[1] + r[3]).fold(f32::MIN, f32::max) + 8.0 * d;
            let mut pill = holon_draw::Instance::new(holon_draw::Kind::Quad, [0.5 * (x0 + x1), 0.5 * (y0 + y1), 0.0], [x1 - x0, y1 - y0, 0.0]).colour([11, 15, 14, ((if on_picture { 245.0 } else { 175.0 }) * a) as u8]);
            pill.aux[0] = 14.0 * d;
            ui.marks.push(pill);
            for (l, r) in say.iter().zip(&rects) {
                ui.run(&l.text, l.style, l.colour, r[0], r[1]);
            }
            let mut params = holon_draw::PARAMS_NEUTRAL;
            params[holon_draw::PARAM_DIM + 3] = share as f32;
            tiles.push(holon_draw::Tile { id: 9989, origin: [0.0; 3], version: 1, layer: 241, screen: true, params, marks: std::mem::take(&mut ui.marks) });
        }
        if s.overlay.1 {
            // the control stands above whatever the host's own card covers
            let free = (height - s.ladder.inset).max(0.25 * height);
            let (nav, g) = crate::nav::build(&mut s.text, width as f32, free as f32, dpr as f32, z, yaw, pitch, s.ladder.band.clamp);
            s.nav = g;
            tiles.extend(nav);
        }
        let cam = holon_draw::Camera::map([0.0; 3], 1.0, width, height);
        if let Ok(frame) = (holon_draw::Scene { tiles, modal: None }).frame(&cam, 1, &holon_draw::Ring, u64::MAX) {
            s.passes.push(Pass { rung: usize::MAX, weight: 1.0, camera: cam, frame, under: false });
        }
        s.vp = s.passes.iter().map(|p| p.camera.relative()).collect();
        s.passes.len() as u32
    })
}

/// The story on rails says its sentence in the picture: the `i`th scene told, `t` seconds into
/// its hold. A `t` that is not a number, or below zero, stops it (off the rails, or at the end).
#[no_mangle]
pub extern "C" fn hl_story_say(i: u32, t: f64) {
    with((), |s| s.ladder.say = if t.is_finite() && t >= 0.0 { Some((i as usize, t)) } else { None })
}

/// The WORLD passes only: the first statement of [`hl_view`] (`Ladder::passes`), with no caption, no overlay tile, no labels and no navigation control, so no
/// screen tile exists. Returns how many passes there are. It is the shipped wasm's side of the kernel tier D1's bridge (`engine/kernel/SPEC_D1.md` section 9, DB1):
/// read its passes with [`hl_pass_digest`] and the `hl_batch_*` exports. The view's `vp` matrices are kept in step so the `hl_pass_*` readers stay valid.
#[no_mangle]
#[allow(clippy::too_many_arguments)]
pub extern "C" fn hl_view_world(z: f64, yaw: f64, pitch: f64, width: f64, height: f64, dpr: f64, clock: f64) -> u32 {
    with(0, |s| {
        s.passes = s.ladder.passes(z, yaw, pitch, width, height, dpr, clock);
        s.vp = s.passes.iter().map(|p| p.camera.relative()).collect();
        s.passes.len() as u32
    })
}

/// The SPEC_A1 camera block (0x180 bytes, `engine/kernel/SPEC_A1.md` section 1) for pass 0 of the last [`hl_view_world`] call, written to
/// `out_ptr` with `enable = 1`, `cull = 0`, `eps_px` the Rust scene's own (1.0) and the tile table of the pass's world batches. The same
/// function writes the referee's block (`acu::pass_block`). Returns the number of bytes written, 0 if there is no pass 0 (or `out_ptr` is null).
#[no_mangle]
pub extern "C" fn hl_acucam(out_ptr: *mut u8) -> u32 {
    if out_ptr.is_null() {
        return 0;
    }
    with(0, |s| match s.passes.first() {
        Some(p) => {
            let b = crate::acu::pass_block(&p.camera, &p.frame.batches, 0);
            // SAFETY: the host passed an address in this module's memory with room for 0x180 bytes.
            unsafe { std::ptr::copy_nonoverlapping(b.as_ptr(), out_ptr, b.len()) };
            b.len() as u32
        }
        None => 0,
    })
}

/// `Frame::digest` of pass `p`'s frame: FNV-1a 64 over each batch's tile id, kind, count and bytes, in order (DRAW_ABI R5). Panics on a pass that does not exist, as the
/// `hl_batch_*` readers do.
#[no_mangle]
pub extern "C" fn hl_pass_digest(p: u32) -> u64 {
    with(0, |s| s.passes.get(p as usize).map_or_else(|| panic!("no such pass"), |x| x.frame.digest()))
}

/// The three f64 of scene 1's `braid_pt(dir, q, u)` (in cells), written little-endian to `out_ptr` (no alignment needed; a null pointer writes nothing).
#[no_mangle]
pub extern "C" fn hl_braid_pt(dir: u32, q: u32, u: f64, out_ptr: *mut f64) {
    if out_ptr.is_null() {
        return;
    }
    let p = crate::scenes::frame::braid_pt(dir as usize, q as u64, u);
    for (k, v) in p.iter().enumerate() {
        // SAFETY: the host passed an address in this module's memory with room for three f64.
        unsafe { out_ptr.add(k).write_unaligned(*v) };
    }
}

/// The control under a pixel (a `nav::` handle), or 0. The last pass is the overlay.
#[no_mangle]
pub extern "C" fn hl_pick(x: f64, y: f64) -> u32 {
    with(0, |s| s.passes.last().and_then(|p| p.frame.pick(x, y)).unwrap_or(0))
}

/// The navigation control's continuous parts, for dragging: `which` 0..2 the compass ring's
/// centre x, y and radius; 3..5 the slider's x, top and bottom; 6..9 the whole control's left,
/// top, right and bottom (device pixels).
#[no_mangle]
pub extern "C" fn hl_nav(which: u32) -> f32 {
    with(0.0, |s| {
        let g = s.nav;
        match which {
            0..=2 => g.ring[which as usize],
            3..=5 => g.slider[which as usize - 3],
            6..=9 => g.panel[which as usize - 6],
            _ => 0.0,
        }
    })
}

/// The zoom a y on the slider stands for.
#[no_mangle]
pub extern "C" fn hl_nav_z(y: f64) -> f64 {
    with(0.0, |s| s.nav.z_at(y as f32))
}

/// The view's pan in metres along the screen's right and up; `hl_pan_by` adds to it.
#[no_mangle]
pub extern "C" fn hl_pan_by(dx_m: f64, dy_m: f64) {
    with((), |s| {
        s.ladder.pan[0] += dx_m;
        s.ladder.pan[1] += dy_m;
    })
}

#[no_mangle]
pub extern "C" fn hl_pan_reset() {
    with((), |s| s.ladder.pan = [0.0; 2])
}


fn pass<R>(p: u32, none: R, f: impl FnOnce(&Pass, &[f32; 16]) -> R) -> R {
    with(none, |s| match (s.passes.get(p as usize), s.vp.get(p as usize)) {
        (Some(x), Some(v)) => f(x, v),
        _ => panic!("no such pass"),
    })
}

#[no_mangle]
pub extern "C" fn hl_pass_weight(p: u32) -> f64 {
    pass(p, 0.0, |x, _| x.weight)
}
#[no_mangle]
pub extern "C" fn hl_pass_vp(p: u32) -> *const f32 {
    with(std::ptr::null(), |s| s.vp.get(p as usize).map_or(std::ptr::null(), |v| v.as_ptr()))
}
#[no_mangle]
pub extern "C" fn hl_pass_batches(p: u32) -> u32 {
    with(0, |s| s.passes.get(p as usize).map_or(0, |x| x.frame.batches.len() as u32))
}
fn batch<R>(p: u32, i: u32, none: R, f: impl FnOnce(&holon_draw::Batch) -> R) -> R {
    with(none, |s| s.passes.get(p as usize).and_then(|x| x.frame.batches.get(i as usize)).map(f).unwrap_or_else(|| panic!("no such batch")))
}
#[no_mangle]
pub extern "C" fn hl_batch_kind(p: u32, i: u32) -> u32 {
    batch(p, i, 0, |b| b.kind as u32)
}
#[no_mangle]
pub extern "C" fn hl_batch_count(p: u32, i: u32) -> u32 {
    batch(p, i, 0, |b| b.count)
}
#[no_mangle]
pub extern "C" fn hl_batch_ptr(p: u32, i: u32) -> *const u8 {
    batch(p, i, std::ptr::null(), |b| b.bytes.as_ptr())
}
#[no_mangle]
pub extern "C" fn hl_batch_screen(p: u32, i: u32) -> u32 {
    batch(p, i, 0, |b| b.screen as u32)
}
/// 1 if the batch's tile was drawn coarse (a backend may use its cheaper meshes).
#[no_mangle]
pub extern "C" fn hl_batch_coarse(p: u32, i: u32) -> u32 {
    batch(p, i, 0, |b| b.coarse as u32)
}
#[no_mangle]
pub extern "C" fn hl_batch_offset(p: u32, i: u32, axis: u32) -> f32 {
    batch(p, i, 0.0, |b| b.offset.get(axis as usize).copied().unwrap_or(0.0))
}
#[no_mangle]
pub extern "C" fn hl_batch_params(p: u32, i: u32) -> *const f32 {
    batch(p, i, std::ptr::null(), |b| b.params.as_ptr())
}
/// After the host's atlas was emptied: forget the caption's placements.
#[no_mangle]
pub extern "C" fn hl_text_stale() {
    with((), |s| s.text.forget())
}

// ---------------------------------------------------------------------------------------
// the story of the frame (stage 1)
//
// Every number the page shows is asked of the engine here; the page formats nothing. The
// `hl_frame_*` exports are a SECOND path to the frame module (the scenes call it directly), so
// the smoke check can compare what is on screen against a call that does not go through a scene.
// A string comes back as its length, its bytes at `hl_text_ptr()`, as `hl_rung_text` does.
// ---------------------------------------------------------------------------------------

/// Put `s` where `hl_text_ptr` points and return its length.
fn put(s: String) -> u32 {
    OUT.with(|o| {
        *o.borrow_mut() = s;
        o.borrow().len() as u32
    })
}

fn universe() -> holon_closure::frame::Universe {
    holon_closure::frame::Universe::new(crate::scenes::horizon::H0_KM_S_MPC, crate::scenes::horizon::OMEGA_LAMBDA).expect("the registry's inputs are in domain")
}

/// How many scenes of the story the ladder tells.
#[no_mangle]
pub extern "C" fn hl_story_len() -> u32 {
    with(0, |s| s.ladder.story_len() as u32)
}

/// The number (1 to 17) of the `i`th scene told, in the order told.
#[no_mangle]
pub extern "C" fn hl_story_scene(i: u32) -> u32 {
    with(0, |s| s.ladder.story_home(i as usize).0 as u32)
}

/// The `i`th scene told: its name, as the visitor reads it (length; text at `hl_text_ptr`).
#[no_mangle]
pub extern "C" fn hl_story_name(i: u32) -> u32 {
    let n = with(0u8, |s| s.ladder.story_home(i as usize).0);
    put(if n == 0 { String::new() } else { story::scene(n).name.to_string() })
}

/// Where the `i`th scene told is best seen: `which` 0 the zoom, 1 the yaw, 2 the pitch.
#[no_mangle]
pub extern "C" fn hl_story_home(i: u32, which: u32) -> f64 {
    with(f64::NAN, |s| {
        let (n, z) = s.ladder.story_home(i as usize);
        let h = story::scene(n).home;
        match which {
            0 => z,
            1 => h.1,
            2 => h.2,
            _ => f64::NAN,
        }
    })
}

/// How long the story on rails holds the `i`th scene told, in seconds: its reading time.
#[no_mangle]
pub extern "C" fn hl_story_hold(i: u32) -> f64 {
    with(22.0, |s| s.ladder.story_hold(i as usize))
}

/// The story scene the last view told: its number, or 0 where a rung only counts.
#[no_mangle]
pub extern "C" fn hl_story_at() -> u32 {
    with(0, |s| s.ladder.story_at(s.last.0).map_or(0, |n| n as u32))
}

/// Open (1) or close (0) the fine print.
#[no_mangle]
pub extern "C" fn hl_story_fine(open: u32) {
    with((), |s| s.fine = open != 0)
}

/// 1 if the fine print is open.
#[no_mangle]
pub extern "C" fn hl_story_fine_open() -> u32 {
    with(0, |s| s.fine as u32)
}

/// A story handle was picked. A chip toggles the fine print and the answer is NaN; the button
/// of scene 11 answers the zoom to fly to (one cell), for the host to ease to.
#[no_mangle]
pub extern "C" fn hl_story_act(tag: u32) -> f64 {
    with(f64::NAN, |s| {
        let z = s.last.0;
        if let Some(i) = s.ladder.dominant(z) {
            if crate::encounter_story_action(s.ladder.scenes[i].as_mut(), tag) {
                return f64::NAN;
            }
        }
        match tag {
            story::FINE => {
                s.fine = !s.fine;
                f64::NAN
            }
            story::BUTTON => story::scene(1).home.0,
            _ => f64::NAN,
        }
    })
}

/// The control's slider was dragged to device-pixel `x`: set it.
#[no_mangle]
pub extern "C" fn hl_story_slide(x: f64) {
    with((), |s| {
        let (z, g) = (s.last.0, s.geo);
        if let (Some(sl), Some(c)) = (g.slider, s.ladder.control_at(z)) {
            let f = ((x as f32 - sl[0]) / (sl[1] - sl[0]).max(1.0)).clamp(0.0, 1.0) as f64;
            s.ladder.set_control_at(z, c.value_at(f));
        }
    })
}

/// The slider track's left, right and y in device pixels as of the last view (`which` 0..2), or NaN.
#[no_mangle]
pub extern "C" fn hl_story_slider(which: u32) -> f64 {
    with(f64::NAN, |s| s.geo.slider.and_then(|g| g.get(which as usize).copied()).map_or(f64::NAN, |v| v as f64))
}

/// The control's label (length of the text), 0 if the view has none.
#[no_mangle]
pub extern "C" fn hl_control_label() -> u32 {
    let t = with(String::new(), |s| s.ladder.control_at(s.last.0).map(|c| c.label.to_string()).unwrap_or_default());
    put(t)
}

/// The control's value, or NaN.
#[no_mangle]
pub extern "C" fn hl_control_value() -> f64 {
    with(f64::NAN, |s| s.ladder.control_at(s.last.0).map_or(f64::NAN, |c| c.value))
}

/// The control's range end: 0 the low, 1 the high.
#[no_mangle]
pub extern "C" fn hl_control_range(which: u32) -> f64 {
    with(f64::NAN, |s| s.ladder.control_at(s.last.0).map_or(f64::NAN, |c| if which == 0 { c.lo } else { c.hi }))
}

/// Set the control of the rung the last view was on.
#[no_mangle]
pub extern "C" fn hl_control_set(v: f64) {
    with((), |s| {
        let z = s.last.0;
        s.ladder.set_control_at(z, v)
    })
}

/// How many numbers the last view carries.
#[no_mangle]
pub extern "C" fn hl_readouts() -> u32 {
    with(0, |s| s.readouts.len() as u32)
}

/// The `k`th number of the last view, as the engine has it.
#[no_mangle]
pub extern "C" fn hl_readout_value(k: u32) -> f64 {
    with(f64::NAN, |s| s.readouts.get(k as usize).map_or(f64::NAN, |r| r.value))
}

/// A string about the `k`th number: `which` 0 its label, 1 its unit, 2 the engine function it
/// came from, 3 the exact figure the fine print shows, 4 the same in plain words.
#[no_mangle]
pub extern "C" fn hl_readout_text(k: u32, which: u32) -> u32 {
    let t = with(String::new(), |s| {
        let Some(r) = s.readouts.get(k as usize) else { return String::new() };
        match which {
            0 => r.label.to_string(),
            1 => r.unit.to_string(),
            2 => r.engine_fn.to_string(),
            3 => story::exact(r.value),
            _ => story::plain_number(r.value),
        }
    });
    put(t)
}

/// How many sentences the last view shows the visitor.
#[no_mangle]
pub extern "C" fn hl_sentences() -> u32 {
    with(0, |s| s.sentences.len() as u32)
}

/// The `k`th sentence (length; text at `hl_text_ptr`).
#[no_mangle]
pub extern "C" fn hl_sentence(k: u32) -> u32 {
    let t = with(String::new(), |s| s.sentences.get(k as usize).cloned().unwrap_or_default());
    put(t)
}

/// How many labels the scenes drew ON their pictures in the last view: words the scene itself
/// anchored to its geometry (`Scene::overlay`), as opposed to the caption, chips and control.
#[no_mangle]
pub extern "C" fn hl_picture_labels() -> u32 {
    with(0, |s| s.picture_labels.len() as u32)
}

/// The `k`th picture label (length; text at `hl_text_ptr`).
#[no_mangle]
pub extern "C" fn hl_picture_label(k: u32) -> u32 {
    let t = with(String::new(), |s| s.picture_labels.get(k as usize).cloned().unwrap_or_default());
    put(t)
}

/// The chips of the last view, as their words joined by a tab.
#[no_mangle]
pub extern "C" fn hl_chips() -> u32 {
    let t = with(String::new(), |s| {
        let scene = s.ladder.story_at(s.last.0).map(story::scene);
        let credit = scene.map_or("", |x| x.credit);
        s.ladder.chips_at(s.last.0).iter().map(|c| story::chip_text(*c, credit)).collect::<Vec<_>>().join("\t")
    });
    put(t)
}

/// A number in plain words (`story::plain_number`).
#[no_mangle]
pub extern "C" fn hl_plain_number(x: f64) -> u32 {
    put(story::plain_number(x))
}

/// A number as the fine print writes it (`story::exact`).
#[no_mangle]
pub extern "C" fn hl_exact(x: f64) -> u32 {
    put(story::exact(x))
}

/// `frame::cells`: metres to Planck lengths (the readouts divide by the cell's factor, `cell_length::in_cells`), NaN if refused.
#[no_mangle]
pub extern "C" fn hl_frame_cells(metres: f64) -> f64 {
    holon_closure::frame::cells(metres).unwrap_or(f64::NAN)
}

/// `frame::frames`: seconds to Planck times (the readouts divide by the cell's factor, `cell_length::in_frames`), NaN if refused.
#[no_mangle]
pub extern "C" fn hl_frame_frames(seconds: f64) -> f64 {
    holon_closure::frame::frames(seconds).unwrap_or(f64::NAN)
}

/// `frame::horizon_fraction_at`: the horizon as a fraction of its final size `t` frames from the
/// start, for the registry's universe.
#[no_mangle]
pub extern "C" fn hl_frame_fraction_at(t_frames: f64) -> f64 {
    holon_closure::frame::horizon_fraction_at(t_frames, universe().n_final()).unwrap_or(f64::NAN)
}

/// How many rows the registry's summary has.
#[no_mangle]
pub extern "C" fn hl_frame_summary_len() -> u32 {
    story::summary_rows(&universe().summary()).len() as u32
}

/// The `slot`th value of the registry's summary (`Summary::rows`, the order of `FRAME_SUMMARY.txt`).
#[no_mangle]
pub extern "C" fn hl_frame_summary(slot: u32) -> f64 {
    story::summary_rows(&universe().summary()).get(slot as usize).map_or(f64::NAN, |r| r.1)
}

/// A string of the `slot`th summary row: `which` 0 its name, 1 its exact figure, 2 its unit.
#[no_mangle]
pub extern "C" fn hl_frame_summary_text(slot: u32, which: u32) -> u32 {
    let rows = story::summary_rows(&universe().summary());
    let t = rows.get(slot as usize).map_or(String::new(), |r| match which {
        0 => r.0.to_string(),
        1 => story::exact(r.1),
        _ => r.2.to_string(),
    });
    put(t)
}

/// The two ends, from `frame`: 0 one cell across (`frame::cells` of the Planck length), 1 the
/// horizon now in cells, 2 the measured final horizon in cells, 3 the age now in frames, 4 the
/// final horizon the walk gives (`frame::final_horizon_from_epoch`), 5 the joining constant (Planck units).
/// Slots 1 to 4 are at the cell's own length, `4 sqrt(ln 2) / 3` Planck lengths (`cell_length`).
#[no_mangle]
pub extern "C" fn hl_frame_ends(slot: u32) -> f64 {
    use crate::scenes::horizon::{ELECTROWEAK_V_GEV as V, WALK_G_STAR as G, WALK_N_STAR as NS};
    use holon_closure::cell_length::{in_cells, in_frames};
    use holon_closure::frame::{age_frames, cells, final_horizon_from_epoch, joining_constant, PLANCK_LENGTH_M};
    let u = universe();
    match slot {
        0 => cells(PLANCK_LENGTH_M).unwrap_or(f64::NAN),
        1 => in_cells(u.n()),
        2 => in_cells(u.n_final()),
        3 => in_frames(age_frames(u.n(), u.n_final()).unwrap_or(f64::NAN)),
        4 => in_cells(final_horizon_from_epoch(NS, G, V).unwrap_or(f64::NAN)),
        5 => joining_constant(G, V).unwrap_or(f64::NAN),
        _ => f64::NAN,
    }
}

/// The sentence the story ends on, above the end panel's buttons (length; text at `hl_text_ptr`).
#[no_mangle]
pub extern "C" fn hl_end_sentence() -> u32 {
    put(story::END_SENTENCE.to_string())
}

/// The end panel's `k`th control label: 0 "Predictions", 1 "For scientists", 2 "Start again".
#[no_mangle]
pub extern "C" fn hl_end_label(k: u32) -> u32 {
    put(story::END_LABELS.get(k as usize).map_or(String::new(), |s| s.to_string()))
}

// ---------------------------------------------------------------------------------------
// the story's one card (the dock): the host draws it; every word on it is asked for here
// ---------------------------------------------------------------------------------------

/// The LIVE LINE of the last view: what the scene on screen is doing now, in plain words and
/// plain digits, made from its live state (`Scene::action_line`; where a rung has nothing of its
/// own to say, the count of cells across the view). Length; text at `hl_text_ptr`. A host asks
/// a few times a second and shows it when it changes.
#[no_mangle]
pub extern "C" fn hl_story_status() -> u32 {
    let t = with(String::new(), |s| s.ladder.story_status(s.last.0, s.last.1));
    put(t)
}

/// The zoom the story on rails shows the `i`th scene told at, `t` seconds into its hold: its home,
/// or for a scene that is a journey (`Scene::travel`) the place along it.
#[no_mangle]
pub extern "C" fn hl_story_zoom(i: u32, t: f64) -> f64 {
    with(f64::NAN, |s| s.ladder.story_zoom(i as usize, t))
}

/// The pose the story on rails shows the `i`th scene told at, `t` seconds into its hold:
/// `which` 0 the yaw, 1 the pitch; NaN when the scene keeps its home pose.
#[no_mangle]
pub extern "C" fn hl_story_pose(i: u32, t: f64, which: u32) -> f64 {
    with(f64::NAN, |s| s.ladder.story_pose(i as usize, t).map_or(f64::NAN, |p| if which == 0 { p.0 } else { p.1 }))
}

/// The story on rails begins (or begins again) the `i`th scene told: its clock starts from the start.
#[no_mangle]
pub extern "C" fn hl_story_begin(i: u32) {
    with((), |s| s.ladder.story_begin(i as usize))
}

/// How many sentences the `i`th scene told has.
#[no_mangle]
pub extern "C" fn hl_story_sentences(i: u32) -> u32 {
    with(0, |s| story::scene(s.ladder.story_home(i as usize).0).sentences.len() as u32)
}

/// The `k`th sentence of the `i`th scene told (length; text at `hl_text_ptr`).
#[no_mangle]
pub extern "C" fn hl_story_sentence(i: u32, k: u32) -> u32 {
    let t = with(String::new(), |s| story::scene(s.ladder.story_home(i as usize).0).sentences.get(k as usize).map_or(String::new(), |x| x.to_string()));
    put(t)
}

/// Which sentence of the `i`th scene told is on the card `t` seconds into its hold: the
/// sentences are beats, shown one at a time (`Ladder::story_beat`).
#[no_mangle]
pub extern "C" fn hl_story_beat(i: u32, t: f64) -> u32 {
    with(0, |s| s.ladder.story_beat(i as usize, t) as u32)
}

/// The name of the rung the last view was on, with its first letter a capital, for the card of a
/// reader exploring freely (length; text at `hl_text_ptr`).
#[no_mangle]
pub extern "C" fn hl_rung_name() -> u32 {
    let t = with(String::new(), |s| {
        let name = s.ladder.dominant(s.last.0).map_or("", |i| s.ladder.scenes[i].name());
        let mut c = name.chars();
        c.next().map_or(String::new(), |f| f.to_uppercase().chain(c).collect())
    });
    put(t)
}

// ---------------------------------------------------------------------------------------
// the kernel's tier LADDER (`crate::tier`): the page relays the scene's calls to
// `kernel_ladder.wasm` and its bytes back; it computes nothing
// ---------------------------------------------------------------------------------------

/// How many kernel calls the scene in view made in the last `hl_advance` (ten `f64` words each at
/// `hl_tier_calls_ptr`: the slot (0 the tier LADDER, 1 to 3 a base kernel), the call's code, 1 to
/// 16 in `tier::Call`'s order, then its arguments).
#[no_mangle]
pub extern "C" fn hl_tier_calls() -> u32 {
    crate::tier::bus_ptr().1 as u32
}

/// Where the last `hl_advance`'s kernel calls are.
#[no_mangle]
pub extern "C" fn hl_tier_calls_ptr() -> *const f64 {
    crate::tier::bus_ptr().0
}

/// The slots the scene in view owns, one bit each (bits 0 and 4 the tier LADDER, bits 1 to 3 the
/// three base kernels, bit 5 the tier COPIES): the page instantiates a slot's kernel while its bit
/// is set and lets it go after.
#[no_mangle]
pub extern "C" fn hl_tier_slots() -> u32 {
    crate::tier::slots_owned()
}

/// Room for `len` bytes of a kernel's marks: the page writes them here, then calls `hl_tier_attach`.
#[no_mangle]
pub extern "C" fn hl_tier_marks_buf(len: u32) -> *mut u8 {
    crate::tier::marks_buf(len as usize)
}

/// The page made the last `hl_advance`'s calls on the kernel in `slot`, wrote its `len` bytes of
/// marks to `hl_tier_marks_buf`, and its digest is `digest` (`ld_digest`, `w3_marks_digest` or
/// `cp_digest`); `cells` is a base kernel's `w3_cells_digest` or the tier COPIES'
/// `cp_cells_digest(0, 0)` (0 for the tier LADDER). The scene draws those
/// bytes when the digest and every byte are its referee's.
#[no_mangle]
pub extern "C" fn hl_tier_attach(slot: u32, len: u32, digest: i64, cells: i64) {
    crate::tier::attach(slot as usize, len as usize, digest as u64, cells as u64)
}

/// The page's kernels were loaded (or loaded again): every kernel scene starts its runs afresh.
#[no_mangle]
pub extern "C" fn hl_tier_reset() {
    crate::tier::reset()
}

/// Where the bytes the scene on screen draws came from: 1 the kernel's own (its digest is the
/// referee's), 0 the referee's (no kernel attached), 2 the referee's (the kernel's digest
/// differs), 3 a scene not drawn from the kernel.
#[no_mangle]
pub extern "C" fn hl_tier_source() -> u32 {
    with(3, |s| s.ladder.tier_source(s.last.0).unwrap_or(3))
}
