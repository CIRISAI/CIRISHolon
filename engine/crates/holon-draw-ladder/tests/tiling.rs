//! Every rung fills the view: a walk of the whole ladder that measures, from the marks each frame
//! hands the backend, how much of the viewport a rung covers.
//!
//! `z` is walked from the bottom of the ladder to the top in steps of a tenth of a decade, on the
//! page's 960 by 600 and on a phone's 390 by 844, at the yaw and pitch the story uses at that
//! `z` (the home of the story scene told there, else the page's 0.8 and 0.42); and once more in
//! steps of half a decade at the pose the page OPENS with (scene 1's home, which a zoom keeps),
//! the pose a filmstrip of the page is taken at.
//!
//! # What is measured
//!
//! The viewport is sampled every [`STEP`] pixels. Each world batch of each pass is unpacked (the
//! 52-byte records the backend draws) and every mark whose drawn opacity is at least [`VISIBLE`]
//! is projected with the pass's own camera.
//!
//! * **ink**: the share of sample cells any mark touches. A `z` with no ink is an EMPTY view.
//! * **cover**: the share of samples that lie under a mark (a sheet counts).
//! * **tiled**: the share of samples that have what a CONTINUOUS MEDIUM owes them. A medium has a
//!   spacing (or a ladder of spacings, each a gathering of the finer one). At a sample, the cell
//!   of spacing `a` that lies there on the medium's plane is a parallelogram on screen; the OWED
//!   spacing is the finest whose cell is at least [`RESOLVE_PX`] pixels across its SHORTER way
//!   (a cell finer than that may be drawn as a smooth sheet: the scenes' own rule is that a
//!   feature under about a pixel is not drawn, and what marks a cell is a fraction of the cell:
//!   an oxygen is a third of water's spacing, a joint a fiftieth of a slab). The sample is tiled
//!   when an ELEMENT, a mark no larger than one and a half owed cells (a line no wider than one),
//!   is drawn within one owed cell's longer side of it; and, for a medium that has a sheet, when
//!   it is covered too. Where no spacing is owed, a medium with a sheet owes cover alone.
//!
//! # The bars, set before any scene was changed
//!
//! * no `z` anywhere has an empty view;
//! * on every `z` at which a continuous-medium rung carries most weight, tiled is at least
//!   [`BAR`];
//! * the drop's own claim, that something of known size is always in view, holds: at least
//!   [`Medium::things`] balls between 3 pixels and the viewport's shorter side across.
//!
//! Which rungs are continuous media, and their spacings, are [`media`], as data. The others (the
//! counted gap, the chain, the atom's cloud, the solar system, the stars, the galaxies, the
//! horizon) are sparse or are single bodies by nature and owe only a view that is not empty.
use holon_draw::ladder::{Band, REF_PX, Z_MAX, Z_MIN};
use holon_draw::{Camera, Kind, PARAM_DIM, PARAM_FLOOR, VARIANT_ORIENT};
use holon_draw_ladder::{story, Ladder};

/// The least share of a continuous medium's samples that must be tiled.
const BAR: f64 = 0.90;
/// A cell this many pixels across its shorter way owes its element.
const RESOLVE_PX: f64 = 6.0;
/// The samples' spacing, pixels.
const STEP: f64 = 12.0;
/// A mark drawn under this opacity (its own alpha times its tile's, cross-fade included) is not counted.
const VISIBLE: f64 = 0.1;
const VIEWPORTS: [(f64, f64); 2] = [(960.0, 600.0), (390.0, 844.0)];
/// The page's pose for a link to a `z`, and the pose it opens with.
const PAGE_POSE: (f64, f64) = (0.8, 0.42);
const OPEN_POSE: (f64, f64) = (-std::f64::consts::FRAC_PI_2, 1.2);

/// The plane a medium lies in, in its rung's own frame.
#[derive(Clone, Copy, PartialEq)]
enum Plane {
    /// The plane z = 0 through the rung's origin (the paving, a water surface, the grid's sheet).
    Level,
    /// The plane through the origin that faces the eye (the sea under the view, seen from above).
    Facing,
}

/// A rung whose scene is a continuous medium.
struct Medium {
    rung: &'static str,
    /// Its spacings in metres, finest first; empty for a medium that is smooth at every scale
    /// its rung shows.
    levels: Vec<f64>,
    plane: Plane,
    /// Whether the medium is drawn as a sheet where its cells are not resolved.
    sheet: bool,
    /// The rung is a medium while it carries most weight and `z` is under this.
    z_top: f64,
    /// How many things of known size must be in view (the drop's claim).
    things: usize,
}

/// THE CONTINUOUS-MEDIUM RUNGS.
fn media() -> Vec<Medium> {
    // one second of arc along a meridian of a sphere of the Earth's mean radius, metres
    let arcsec = 6.371e6 * std::f64::consts::PI / 180.0 / 3600.0;
    vec![
        // the grid of cells: one cell is the Planck length; drawn as lines on a dark ground, no sheet
        Medium { rung: "one cell, one frame", levels: vec![1.616_255e-35], plane: Plane::Level, sheet: false, z_top: f64::INFINITY, things: 0 },
        // liquid water: one molecule per (1 / 0.0334)^(1/3) = 3.105 Angstrom
        Medium { rung: "liquid water, molecule by molecule", levels: vec![(1.0f64 / 0.0334).cbrt() * 1e-10], plane: Plane::Level, sheet: true, z_top: f64::INFINITY, things: 0 },
        // the drop's surface is smooth from the molecules up: a sheet, and things of known size on it
        Medium { rung: "a drop of water", levels: vec![], plane: Plane::Level, sheet: true, z_top: f64::INFINITY, things: 2 },
        // the ground: 40 cm slabs (and turf in the same squares), gathered four by four at each coarser level
        Medium { rung: "the ground underfoot", levels: (0..14).map(|l| 0.4 * 4f64.powi(l)).collect(), plane: Plane::Level, sheet: true, z_top: f64::INFINITY, things: 0 },
        // the sea, where the Earth is wider than the view (below z = 2.9 the view is under a
        // thousand kilometres and the surface is a plane to 2%): parallels a second, ten seconds,
        // a minute (a nautical mile), ten minutes, a degree and ten degrees apart
        Medium { rung: "the Earth and the Moon", levels: vec![arcsec, 10.0 * arcsec, 60.0 * arcsec, 600.0 * arcsec, 3600.0 * arcsec, 36000.0 * arcsec], plane: Plane::Facing, sheet: true, z_top: 2.9, things: 0 },
    ]
}

// ---------------------------------------------------------------------------------------
// a frame's marks
// ---------------------------------------------------------------------------------------

/// One visible world mark of one pass.
struct Mark {
    pass: usize,
    kind: Kind,
    p: [f64; 3],
    size: [f64; 3],
    /// The record's aux as it is (a box's axis), and as a world point (a line's far end).
    aux: [f64; 3],
    end: [f64; 3],
    angle: f64,
    variant: u8,
    /// The tile's least half width for a line, pixels.
    floor_px: f64,
    /// Metres to this pass's unit.
    unit_m: f64,
}

impl Mark {
    /// The radius of a sphere about `p` that holds the mark, in its pass's unit (the core's
    /// `Instance::bound` for the kinds a world tile holds, a line by its length).
    fn bound(&self) -> f64 {
        let s = self.size;
        match self.kind {
            Kind::Disc | Kind::Sphere | Kind::Glyph => s[0].abs(),
            Kind::Line | Kind::Rod | Kind::Arc => norm(sub(self.end, self.p)).max(s[0].abs()),
            _ => 0.5 * norm(s),
        }
    }
    fn is_line(&self) -> bool {
        matches!(self.kind, Kind::Line | Kind::Rod | Kind::Arc)
    }
    /// A line's half width in its unit.
    fn half_width(&self) -> f64 {
        if self.kind == Kind::Rod {
            self.size[0].abs()
        } else {
            0.5 * self.size[0].abs()
        }
    }
}

fn sub(a: [f64; 3], b: [f64; 3]) -> [f64; 3] {
    [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
}
fn add(a: [f64; 3], b: [f64; 3]) -> [f64; 3] {
    [a[0] + b[0], a[1] + b[1], a[2] + b[2]]
}
fn mul(a: [f64; 3], k: f64) -> [f64; 3] {
    [a[0] * k, a[1] * k, a[2] * k]
}
fn dot(a: [f64; 3], b: [f64; 3]) -> f64 {
    a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
}
fn cross(a: [f64; 3], b: [f64; 3]) -> [f64; 3] {
    [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
}
fn norm(a: [f64; 3]) -> f64 {
    dot(a, a).sqrt()
}

/// Unpack every visible world mark of a pass.
fn unpack(out: &mut Vec<Mark>, pass: usize, cam: &Camera, frame: &holon_draw::Frame, unit: i32) {
    for b in frame.batches.iter().filter(|b| !b.screen) {
        let tile_alpha = b.params[PARAM_DIM + 3] as f64;
        let floor_px = b.params[PARAM_FLOOR] as f64;
        let off = [cam.focus[0] + b.offset[0] as f64, cam.focus[1] + b.offset[1] as f64, cam.focus[2] + b.offset[2] as f64];
        for i in 0..b.count as usize {
            let r = &b.bytes[52 * i..52 * i + 52];
            let f = |k: usize| f32::from_le_bytes([r[4 * k], r[4 * k + 1], r[4 * k + 2], r[4 * k + 3]]) as f64;
            if r[43] as f64 / 255.0 * tile_alpha < VISIBLE {
                continue;
            }
            let aux = [f(6), f(7), f(8)];
            out.push(Mark { pass, kind: b.kind, p: add(off, [f(0), f(1), f(2)]), size: [f(3), f(4), f(5)], aux, end: add(off, aux), angle: f(9), variant: r[51], floor_px, unit_m: 10f64.powi(unit) });
        }
    }
}

// ---------------------------------------------------------------------------------------
// projection
// ---------------------------------------------------------------------------------------

/// Clip-space x, y and w of a world point.
fn clip(cam: &Camera, p: [f64; 3]) -> [f64; 3] {
    let m = &cam.m;
    let row = |r: usize| m[4 * r] * p[0] + m[4 * r + 1] * p[1] + m[4 * r + 2] * p[2] + m[4 * r + 3];
    [row(0), row(1), row(3)]
}

fn to_px(cam: &Camera, c: [f64; 3]) -> [f64; 2] {
    [(c[0] / c[2] + 1.0) * 0.5 * cam.width, (1.0 - c[1] / c[2]) * 0.5 * cam.height]
}

/// The camera's near plane as a clip-space w (the cameras here put it at a fiftieth of the eye's
/// distance from the focus).
fn near_w(cam: &Camera) -> f64 {
    0.02 * clip(cam, cam.focus)[2]
}

/// A world polygon on screen, cut at the near plane.
fn polygon(cam: &Camera, pts: &[[f64; 3]]) -> Vec<[f64; 2]> {
    let wn = near_w(cam);
    let c: Vec<[f64; 3]> = pts.iter().map(|p| clip(cam, *p)).collect();
    let mut out = Vec::with_capacity(c.len() + 2);
    for k in 0..c.len() {
        let (a, b) = (c[k], c[(k + 1) % c.len()]);
        if a[2] >= wn {
            out.push(to_px(cam, a));
        }
        if (a[2] >= wn) != (b[2] >= wn) {
            let t = (wn - a[2]) / (b[2] - a[2]);
            out.push(to_px(cam, [a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1]), wn]));
        }
    }
    out
}

/// A world segment on screen, cut at the near plane.
fn segment(cam: &Camera, a: [f64; 3], b: [f64; 3]) -> Option<([f64; 2], [f64; 2])> {
    let wn = near_w(cam);
    let (mut ca, mut cb) = (clip(cam, a), clip(cam, b));
    if ca[2] < wn && cb[2] < wn {
        return None;
    }
    let cut = |p: [f64; 3], q: [f64; 3]| {
        let t = (wn - p[2]) / (q[2] - p[2]);
        [p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1]), wn]
    };
    if ca[2] < wn {
        ca = cut(ca, cb);
    } else if cb[2] < wn {
        cb = cut(cb, ca);
    }
    Some((to_px(cam, ca), to_px(cam, cb)))
}

fn inside(poly: &[[f64; 2]], x: f64, y: f64) -> bool {
    let mut odd = false;
    let n = poly.len();
    for k in 0..n {
        let (a, b) = (poly[k], poly[(k + 1) % n]);
        if (a[1] > y) != (b[1] > y) && x < a[0] + (y - a[1]) / (b[1] - a[1]) * (b[0] - a[0]) {
            odd = !odd;
        }
    }
    odd
}

/// The faces of a mark that is a flat or a boxed shape, as world polygons.
fn faces(m: &Mark) -> Vec<Vec<[f64; 3]>> {
    let (sa, ca) = m.angle.sin_cos();
    let (mut ex, mut ey, mut ez) = ([ca, sa, 0.0], [-sa, ca, 0.0], [0.0, 0.0, 1.0]);
    if matches!(m.kind, Kind::Box | Kind::Prism) && m.variant & VARIANT_ORIENT != 0 && norm(m.aux) > 0.0 {
        ez = mul(m.aux, 1.0 / norm(m.aux));
        // local x starts from world x laid in the plane across the axis (world y when the axis is along x)
        let mut x0 = sub([1.0, 0.0, 0.0], mul(ez, ez[0]));
        if norm(x0) < 1e-9 {
            x0 = sub([0.0, 1.0, 0.0], mul(ez, ez[1]));
        }
        let x0 = mul(x0, 1.0 / norm(x0));
        let y0 = cross(ez, x0);
        ex = add(mul(x0, ca), mul(y0, sa));
        ey = add(mul(y0, ca), mul(x0, -sa));
    }
    let at = |a: f64, b: f64, c: f64| add(m.p, add(mul(ex, a * 0.5 * m.size[0]), add(mul(ey, b * 0.5 * m.size[1]), mul(ez, c * m.size[2]))));
    match m.kind {
        Kind::Quad | Kind::Patch => vec![vec![at(-1.0, -1.0, 0.0), at(1.0, -1.0, 0.0), at(1.0, 1.0, 0.0), at(-1.0, 1.0, 0.0)]],
        Kind::Disc => {
            let r = m.size[0].abs();
            vec![(0..16).map(|k| {
                let t = std::f64::consts::TAU * k as f64 / 16.0;
                add(m.p, [r * t.cos(), r * t.sin(), 0.0])
            }).collect()]
        }
        Kind::Box | Kind::Prism => {
            let c = |k: usize| at(if k & 1 == 0 { -1.0 } else { 1.0 }, if k & 2 == 0 { -1.0 } else { 1.0 }, if k & 4 == 0 { 0.0 } else { 1.0 });
            [[0, 1, 3, 2], [4, 5, 7, 6], [0, 1, 5, 4], [2, 3, 7, 6], [0, 2, 6, 4], [1, 3, 7, 5]].iter().map(|f| f.iter().map(|&k| c(k)).collect()).collect()
        }
        _ => Vec::new(),
    }
}

// ---------------------------------------------------------------------------------------
// the sample grid
// ---------------------------------------------------------------------------------------

struct Grid {
    nx: usize,
    ny: usize,
    on: Vec<bool>,
}

impl Grid {
    fn new(w: f64, h: f64) -> Grid {
        let (nx, ny) = ((w / STEP).ceil() as usize, (h / STEP).ceil() as usize);
        Grid { nx, ny, on: vec![false; nx * ny] }
    }
    fn share(&self) -> f64 {
        self.on.iter().filter(|v| **v).count() as f64 / self.on.len() as f64
    }
    /// The range of cells whose sample points lie in [lo, hi] along one axis.
    fn span(n: usize, lo: f64, hi: f64) -> std::ops::Range<usize> {
        let a = ((lo / STEP - 0.5).ceil().max(0.0)) as usize;
        let b = ((hi / STEP - 0.5).floor() + 1.0).clamp(0.0, n as f64) as usize;
        a.min(n)..b
    }
    /// The range of cells a stretch [lo, hi] of pixels touches along one axis.
    fn touch(n: usize, lo: f64, hi: f64) -> std::ops::Range<usize> {
        let a = (lo / STEP).floor().max(0.0) as usize;
        let b = ((hi / STEP).floor() + 1.0).clamp(0.0, n as f64) as usize;
        a.min(n)..b
    }
    /// Mark every cell whose SAMPLE POINT lies under the mark.
    fn cover(&mut self, cam: &Camera, m: &Mark) {
        let (nx, ny) = (self.nx, self.ny);
        let sample = |i: usize, j: usize| ((i as f64 + 0.5) * STEP, (j as f64 + 0.5) * STEP);
        if m.is_line() {
            let Some((a, b)) = segment(cam, m.p, m.end) else { return };
            let mid = mul(add(m.p, m.end), 0.5);
            let hw = (0.5 * cam.pixels(mid, m.half_width())).max(m.floor_px);
            let d = [b[0] - a[0], b[1] - a[1]];
            let l2 = (d[0] * d[0] + d[1] * d[1]).max(1e-12);
            for j in Grid::span(ny, a[1].min(b[1]) - hw, a[1].max(b[1]) + hw) {
                for i in Grid::span(nx, a[0].min(b[0]) - hw, a[0].max(b[0]) + hw) {
                    let (x, y) = sample(i, j);
                    let t = (((x - a[0]) * d[0] + (y - a[1]) * d[1]) / l2).clamp(0.0, 1.0);
                    let (qx, qy) = (a[0] + t * d[0] - x, a[1] + t * d[1] - y);
                    if qx * qx + qy * qy <= hw * hw {
                        self.on[j * nx + i] = true;
                    }
                }
            }
            return;
        }
        let Some(c) = cam.project(m.p) else {
            // a sheet whose middle is behind the eye may still reach the view
            if !matches!(m.kind, Kind::Sphere | Kind::Glyph) {
                self.cover_faces(cam, m);
            }
            return;
        };
        let r = 0.5 * cam.pixels(m.p, m.bound());
        if matches!(m.kind, Kind::Sphere | Kind::Glyph) || r < 0.5 * STEP {
            // a ball is its outline's circle; a flat mark smaller than a sample cell is taken as one
            for j in Grid::span(ny, c[1] - r, c[1] + r) {
                for i in Grid::span(nx, c[0] - r, c[0] + r) {
                    let (x, y) = sample(i, j);
                    if (x - c[0]) * (x - c[0]) + (y - c[1]) * (y - c[1]) <= r * r {
                        self.on[j * nx + i] = true;
                    }
                }
            }
            return;
        }
        self.cover_faces(cam, m);
    }
    fn cover_faces(&mut self, cam: &Camera, m: &Mark) {
        let (nx, ny) = (self.nx, self.ny);
        for f in faces(m) {
            let poly = polygon(cam, &f);
            if poly.len() < 3 {
                continue;
            }
            let (mut x0, mut x1, mut y0, mut y1) = (f64::INFINITY, f64::NEG_INFINITY, f64::INFINITY, f64::NEG_INFINITY);
            for p in &poly {
                x0 = x0.min(p[0]);
                x1 = x1.max(p[0]);
                y0 = y0.min(p[1]);
                y1 = y1.max(p[1]);
            }
            for j in Grid::span(ny, y0, y1) {
                for i in Grid::span(nx, x0, x1) {
                    if !self.on[j * nx + i] && inside(&poly, (i as f64 + 0.5) * STEP, (j as f64 + 0.5) * STEP) {
                        self.on[j * nx + i] = true;
                    }
                }
            }
        }
    }
    /// Mark every cell the mark TOUCHES (a line by its run, anything else by its outline's box).
    fn touch_mark(&mut self, cam: &Camera, m: &Mark) {
        let (nx, ny) = (self.nx, self.ny);
        if m.is_line() {
            let Some((a, b)) = segment(cam, m.p, m.end) else { return };
            // cut the run to the viewport's box (grown a cell), then walk it half a cell at a time
            let (w, h) = (cam.width + STEP, cam.height + STEP);
            let d = [b[0] - a[0], b[1] - a[1]];
            let (mut t0, mut t1) = (0.0f64, 1.0f64);
            for (p, q, lo, hi) in [(a[0], d[0], -STEP, w), (a[1], d[1], -STEP, h)] {
                if q.abs() < 1e-12 {
                    if p < lo || p > hi {
                        return;
                    }
                } else {
                    let (u, v) = ((lo - p) / q, (hi - p) / q);
                    t0 = t0.max(u.min(v));
                    t1 = t1.min(u.max(v));
                }
            }
            if t0 > t1 {
                return;
            }
            let len = ((t1 - t0) * (d[0] * d[0] + d[1] * d[1]).sqrt()).max(0.0);
            let n = ((len / (0.5 * STEP)).ceil() as usize).clamp(1, 20_000);
            for k in 0..=n {
                let t = t0 + (t1 - t0) * k as f64 / n as f64;
                let (x, y) = (a[0] + t * d[0], a[1] + t * d[1]);
                if x >= 0.0 && y >= 0.0 && x < cam.width && y < cam.height {
                    self.on[((y / STEP) as usize).min(ny - 1) * nx + ((x / STEP) as usize).min(nx - 1)] = true;
                }
            }
            return;
        }
        let Some(c) = cam.project(m.p) else { return };
        let r = 0.5 * cam.pixels(m.p, m.bound());
        if r < 0.5 {
            return; // under a pixel across: not a thing a reader sees
        }
        for j in Grid::touch(ny, c[1] - r, c[1] + r) {
            for i in Grid::touch(nx, c[0] - r, c[0] + r) {
                self.on[j * nx + i] = true;
            }
        }
    }
    /// A table of sums, for "is any cell on within this window".
    fn sums(&self) -> Vec<u32> {
        let (nx, ny) = (self.nx, self.ny);
        let mut s = vec![0u32; (nx + 1) * (ny + 1)];
        for j in 0..ny {
            for i in 0..nx {
                s[(j + 1) * (nx + 1) + i + 1] = self.on[j * nx + i] as u32 + s[j * (nx + 1) + i + 1] + s[(j + 1) * (nx + 1) + i] - s[j * (nx + 1) + i];
            }
        }
        s
    }
}

// ---------------------------------------------------------------------------------------
// the walk
// ---------------------------------------------------------------------------------------

/// What one view measured.
struct Row {
    z: f64,
    view: (f64, f64),
    pose: (f64, f64),
    /// Taken at the pose the page opens with.
    open: bool,
    /// The rung that carries most weight.
    rung: &'static str,
    ink: f64,
    cover: f64,
    /// `None` where the rung is not a continuous medium.
    tiled: Option<f64>,
    /// `None` where the rung makes no claim of things in view.
    things: Option<(usize, usize)>,
}

fn measure(l: &mut Ladder, media: &[Medium], z: f64, pose: (f64, f64), view: (f64, f64), open: bool) -> Row {
    let (w, h) = view;
    let passes = l.passes(z, pose.0, pose.1, w, h, 1.0, 1.7e9);
    let mut marks = Vec::new();
    for (k, p) in passes.iter().enumerate() {
        unpack(&mut marks, k, &p.camera, &p.frame, l.rungs[p.rung].unit);
    }
    let (mut ink, mut cover) = (Grid::new(w, h), Grid::new(w, h));
    for m in &marks {
        let cam = &passes[m.pass].camera;
        ink.touch_mark(cam, m);
        cover.cover(cam, m);
    }
    let top = l.dominant(z);
    let rung = top.map_or("(none)", |i| l.rungs[i].name);
    let mut row = Row { z, view, pose, open, rung, ink: ink.share().max(cover.share()), cover: cover.share(), tiled: None, things: None };
    let Some(med) = media.iter().find(|m| m.rung == rung && z < m.z_top) else { return row };
    let Some(pass) = passes.iter().find(|p| Some(p.rung) == top) else { return row };
    let cam = &pass.camera;
    let unit = l.rungs[pass.rung].unit;

    // the drop's claim: balls of known size in view
    if med.things > 0 {
        let n = marks.iter().filter(|m| m.kind == Kind::Sphere).filter(|m| {
            let c = &passes[m.pass].camera;
            let d = c.pixels(m.p, m.size[0].abs());
            c.project(m.p).is_some_and(|q| q[0] >= 0.0 && q[0] <= w && q[1] >= 0.0 && q[1] <= h) && d >= 3.0 && d <= w.min(h)
        }).count();
        row.things = Some((n, med.things));
    }

    // the eye and the screen's axes, as `holon_draw::ladder::rung_camera` puts them about the origin
    let mpp = 10f64.powf(z - unit as f64);
    let dist = 0.5 * mpp * REF_PX / std::f64::consts::FRAC_PI_8.tan();
    let (cp, sp, cy, sy) = (pose.1.cos(), pose.1.sin(), pose.0.cos(), pose.0.sin());
    let eye = [dist * cp * cy, dist * cp * sy, dist * sp];
    let (right, up) = ([-sy, cy, 0.0], [-sp * cy, -sp * sy, cp]);
    let (e1, e2) = if med.plane == Plane::Level { ([1.0, 0.0, 0.0], [0.0, 1.0, 0.0]) } else { (right, up) };
    // the point of the medium's plane under a pixel
    let under = |x: f64, y: f64| -> Option<[f64; 3]> {
        let q = add(mul(right, (x - 0.5 * w) * mpp), mul(up, -(y - 0.5 * h) * mpp));
        if med.plane == Plane::Facing {
            return Some(q);
        }
        let d = sub(q, eye);
        let t = -eye[2] / d[2];
        (t.is_finite() && t > 0.0).then(|| add(eye, mul(d, t)))
    };
    // the ray model is the camera's: the plane's point under the middle sample projects back to it
    let (mx, my) = ((0.5 * w / STEP).floor() * STEP + 0.5 * STEP, (0.5 * h / STEP).floor() * STEP + 0.5 * STEP);
    let back = under(mx, my).and_then(|p| cam.project(p)).expect("the middle of the view meets the medium's plane");
    assert!((back[0] - mx).abs() < 1e-3 && (back[1] - my).abs() < 1e-3, "z = {z}: the ray model misses the camera: {back:?} for ({mx}, {my})");

    // one grid of elements per spacing, built when a sample first owes it
    let mut elements: Vec<Option<(Grid, Vec<u32>)>> = med.levels.iter().map(|_| None).collect();
    let (nx, ny) = (cover.nx, cover.ny);
    let (mut good, mut all) = (0usize, 0usize);
    for j in 0..ny {
        for i in 0..nx {
            let (x, y) = ((i as f64 + 0.5) * STEP, (j as f64 + 0.5) * STEP);
            if x >= w || y >= h {
                continue;
            }
            all += 1;
            let covered = cover.on[j * nx + i];
            let Some(p) = under(x, y) else { continue };
            let Some(p0) = cam.project(p) else { continue };
            // the finest spacing whose cell is resolved here, and that cell's longer side
            let mut owed = None;
            for (k, a) in med.levels.iter().enumerate() {
                let a = a / 10f64.powi(unit);
                let (Some(p1), Some(p2)) = (cam.project(add(p, mul(e1, a))), cam.project(add(p, mul(e2, a)))) else { continue };
                let (v1, v2) = ([p1[0] - p0[0], p1[1] - p0[1]], [p2[0] - p0[0], p2[1] - p0[1]]);
                let long = v1[0].hypot(v1[1]).max(v2[0].hypot(v2[1]));
                let short = (v1[0] * v2[1] - v1[1] * v2[0]).abs() / long.max(1e-12);
                if short >= RESOLVE_PX {
                    owed = Some((k, long));
                    break;
                }
            }
            let ok = match owed {
                None => med.sheet && covered || !med.sheet,
                Some((k, long)) => {
                    let a_m = med.levels[k];
                    let (g, s) = elements[k].get_or_insert_with(|| {
                        let mut g = Grid::new(w, h);
                        for m in &marks {
                            let fits = if m.is_line() { 2.0 * m.half_width() * m.unit_m <= a_m } else { m.bound() * m.unit_m <= 1.5 * a_m };
                            if fits {
                                g.touch_mark(&passes[m.pass].camera, m);
                            }
                        }
                        let s = g.sums();
                        (g, s)
                    });
                    let r = (long.max(RESOLVE_PX) / STEP).ceil() as usize;
                    let (i0, i1, j0, j1) = (i.saturating_sub(r), (i + r + 1).min(g.nx), j.saturating_sub(r), (j + r + 1).min(g.ny));
                    let at = |a: usize, b: usize| s[b * (g.nx + 1) + a] as i64;
                    let near = at(i1, j1) - at(i0, j1) - at(i1, j0) + at(i0, j0) > 0;
                    near && (covered || !med.sheet)
                }
            };
            good += ok as usize;
        }
    }
    row.tiled = Some(good as f64 / all.max(1) as f64);
    row
}

/// Gather the views that `bad` faults (it gives the faulted number) into stretches of `z` on one rung.
fn stretches(faults: &mut Vec<String>, rows: &[&Row], what: &str, bad: &dyn Fn(&Row) -> Option<f64>) {
    let mut run: Option<(f64, f64, f64, &'static str)> = None;
    let mut close = |run: &mut Option<(f64, f64, f64, &'static str)>, r: &Row| {
        if let Some((a, b, worst, rung)) = run.take() {
            faults.push(format!("{what}: {rung}, z {a:+.1} to {b:+.1}, {}x{}{}, worst {worst:.3}", r.view.0, r.view.1, if r.open { ", the opening pose" } else { "" }));
        }
    };
    for r in rows {
        match bad(r) {
            Some(v) => {
                let now = run;
                match now {
                    Some((a, _, worst, rung)) if rung == r.rung => run = Some((a, r.z, worst.min(v), rung)),
                    _ => {
                        close(&mut run, r);
                        run = Some((r.z, r.z, v, r.rung));
                    }
                }
            }
            None => close(&mut run, r),
        }
    }
    if let Some(r) = rows.last() {
        close(&mut run, r);
    }
}

#[test]
fn every_rung_fills_the_view_at_every_zoom() {
    let media = media();
    let mut l = Ladder::standard(Band { z_lo: 0.0, z_hi: 0.0, clamp: false });
    // the grid's wall has stepped for a while, as it has on a page that has been open a few minutes
    for _ in 0..400 {
        l.advance(0.6);
    }
    let mut rows = Vec::new();
    // the story's pose at every z, a tenth of a decade at a time, on both viewports
    let steps = ((Z_MAX - Z_MIN) / 0.1).round() as usize;
    for k in 0..=steps {
        let z = (Z_MIN + 0.1 * k as f64).min(Z_MAX);
        let pose = l.story_at(z).map_or(PAGE_POSE, |n| (story::scene(n).home.1, story::scene(n).home.2));
        for view in VIEWPORTS {
            rows.push(measure(&mut l, &media, z, pose, view, false));
        }
    }
    // the pose the page opens with, half a decade at a time, on the page's viewport
    for k in 0..=((Z_MAX - Z_MIN) / 0.5) as usize {
        let z = Z_MIN + 0.5 * k as f64;
        rows.push(measure(&mut l, &media, z, OPEN_POSE, VIEWPORTS[0], true));
    }

    // the table, one line per view
    for r in &rows {
        println!(
            "z {:+6.1}  {:4}x{:<4} {} yaw {:+.2} pitch {:.2}  ink {:5.3}  cover {:5.3}  tiled {}  things {}  {}",
            r.z,
            r.view.0,
            r.view.1,
            if r.open { "open " } else { "story" },
            r.pose.0,
            r.pose.1,
            r.ink,
            r.cover,
            r.tiled.map_or("  -  ".to_string(), |t| format!("{t:5.3}")),
            r.things.map_or(" - ".to_string(), |(n, want)| format!("{n}/{want}")),
            r.rung
        );
    }

    // the faults, gathered into stretches of z
    let mut faults: Vec<String> = Vec::new();
    for view in VIEWPORTS {
        for open in [false, true] {
            let part: Vec<&Row> = rows.iter().filter(|r| r.view == view && r.open == open).collect();
            stretches(&mut faults, &part, "EMPTY VIEW", &|r| (r.ink <= 0.0).then_some(0.0));
            stretches(&mut faults, &part, "NOT TILED", &|r| r.tiled.filter(|t| *t < BAR));
            stretches(&mut faults, &part, "NOTHING OF KNOWN SIZE IN VIEW", &|r| r.things.filter(|(n, want)| n < want).map(|(n, _)| n as f64));
        }
    }

    // each medium's worst and mean
    for m in &media {
        for view in VIEWPORTS {
            let t: Vec<f64> = rows.iter().filter(|r| r.rung == m.rung && r.view == view).filter_map(|r| r.tiled).collect();
            if !t.is_empty() {
                println!("{:36} {:4}x{:<4} tiled: least {:.3}, mean {:.3}, under the bar at {} of {} views", m.rung, view.0, view.1, t.iter().cloned().fold(f64::INFINITY, f64::min), t.iter().sum::<f64>() / t.len() as f64, t.iter().filter(|v| **v < BAR).count(), t.len());
            }
        }
    }
    for f in &faults {
        println!("FAULT  {f}");
    }
    assert!(faults.is_empty(), "{} stretches of z do not fill the view:\n{}", faults.len(), faults.join("\n"));
}
