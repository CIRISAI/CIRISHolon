//! The view a scene is drawn through, and the cells of a medium that the view shows.
//!
//! A scene that is a CONTINUOUS MEDIUM (a grid of cells, liquid water, paving, the sea) has no
//! edge of its own: it repeats at its true spacing over whatever the camera sees. A scene cannot
//! do that from `z` alone, because how far the picture reaches depends on the window and on
//! where the eye stands. [`View`] is that: the eye, the screen's axes and the window, in the
//! rung's own unit, exactly as `holon_draw::ladder::rung_camera` (and the hosted camera) put
//! them. From it a scene asks which cells of a lattice are on screen and resolved
//! ([`cells`], [`levels`]) and draws those, and no others.
//!
//! # The rule of detail
//!
//! A cell is drawn where it is at least a few pixels across its SHORTER way on screen (a cell on
//! the ground seen at a low angle is a thin sliver: its shorter way is what a pixel has to
//! resolve). Finer than that the medium is a smooth sheet of its mean colour, which is what an
//! eye sees. Thresholds are in the EYE's pixels: device pixels times the window's pixel ratio.
//! Every request carries a budget of marks; a window too large for it is given a coarser
//! threshold, never an unbounded batch.
use holon_draw::ladder::REF_PX;

type V3 = [f64; 3];

fn add(a: V3, b: V3) -> V3 {
    [a[0] + b[0], a[1] + b[1], a[2] + b[2]]
}
fn sub(a: V3, b: V3) -> V3 {
    [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
}
fn mul(a: V3, k: f64) -> V3 {
    [a[0] * k, a[1] * k, a[2] * k]
}
fn dot(a: V3, b: V3) -> f64 {
    a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
}
fn cross(a: V3, b: V3) -> V3 {
    [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
}

/// The view one rung is drawn through, in that rung's unit.
#[derive(Clone, Copy, Debug, PartialEq)]
pub struct View {
    /// The point looked at (the ladder's pan).
    pub focus: V3,
    pub yaw: f64,
    pub pitch: f64,
    /// The window, device pixels.
    pub width: f64,
    pub height: f64,
    /// The rung's units one device pixel spans at the focus.
    pub px: f64,
    /// Device pixels to the eye's pixel (a CSS pixel).
    pub dpr: f64,
    /// Where the eye stands, and how far from the focus.
    pub eye: V3,
    pub dist: f64,
    /// The world directions of the screen's right and up, and of the line of sight.
    pub right: V3,
    pub up: V3,
    pub forward: V3,
    /// A host draws its own band on this canvas: a rung beside the band keeps to its own span and
    /// meets the host's picture at the band's edge as the host has it.
    pub hosted: bool,
    /// Device pixels at the bottom of the window covered by a host's own card (`Ladder::inset`);
    /// the ladder has already put the focus at the middle of what is left.
    pub inset_bottom: f64,
    /// Device pixels at the right of the window covered by a control (`Ladder::inset_right`).
    pub inset_right: f64,
    /// The story on rails is told now (`Ladder::say`): the sentence is in the picture, so a
    /// scene's caption that says the same is left out.
    pub rails: bool,
}

impl View {
    /// The view of an orbit about `focus` at `yaw` and `pitch` in which a device pixel spans
    /// `px` units at the focus, with the eye `far` times the usual distance (1, except under a
    /// far-eyed host): the camera of `holon_draw::ladder::rung_camera` and of
    /// [`crate::hosted_camera`].
    #[allow(clippy::too_many_arguments)]
    pub fn new(focus: V3, yaw: f64, pitch: f64, width: f64, height: f64, px: f64, dpr: f64, far: f64) -> View {
        let dist = far * 0.5 * px * REF_PX / std::f64::consts::FRAC_PI_8.tan();
        let (cp, sp, cy, sy) = (pitch.cos(), pitch.sin(), yaw.cos(), yaw.sin());
        let e = [cp * cy, cp * sy, sp];
        View {
            focus,
            yaw,
            pitch,
            width,
            height,
            px,
            dpr: if dpr.is_finite() && dpr > 0.0 { dpr } else { 1.0 },
            eye: add(focus, mul(e, dist)),
            dist,
            right: [-sy, cy, 0.0],
            up: [-sp * cy, -sp * sy, cp],
            forward: mul(e, -1.0),
            hosted: false,
            inset_bottom: 0.0,
            inset_right: 0.0,
            rails: false,
        }
    }

    /// The view a scene takes when it is asked for its tiles with no view ([`crate::Scene::tiles`]):
    /// a window a thousand pixels square about the scene's origin at the given pose.
    pub fn posed(z: f64, unit: i32, yaw: f64, pitch: f64) -> View {
        View::new([0.0; 3], yaw, pitch, REF_PX, REF_PX, 10f64.powf(z - unit as f64), 1.0, 1.0)
    }

    /// [`View::posed`] at the page's own pose for a link to a `z`: yaw 0.8, pitch 0.42.
    pub fn standard(z: f64, unit: i32) -> View {
        View::posed(z, unit, 0.8, 0.42)
    }

    /// `n` of the eye's pixels, in device pixels.
    pub fn eye_px(&self, n: f64) -> f64 {
        n * self.dpr
    }

    /// The unit vector from the focus toward the eye.
    pub fn toward_eye(&self) -> V3 {
        mul(self.forward, -1.0)
    }

    /// A world point in device pixels from the window's top left; `None` behind the eye.
    pub fn project(&self, p: V3) -> Option<[f64; 2]> {
        let d = sub(p, self.eye);
        let depth = dot(d, self.forward);
        if depth <= 1e-9 * self.dist {
            return None;
        }
        let k = self.dist / (depth * self.px);
        Some([0.5 * self.width + dot(d, self.right) * k, 0.5 * self.height - dot(d, self.up) * k])
    }

    /// The direction from the eye through a pixel (not a unit vector).
    pub fn ray(&self, x: f64, y: f64) -> V3 {
        let q = add(self.focus, add(mul(self.right, (x - 0.5 * self.width) * self.px), mul(self.up, -(y - 0.5 * self.height) * self.px)));
        sub(q, self.eye)
    }

    /// The parallelogram a cell of side `a` at `p`, with sides along `e1` and `e2`, is on screen:
    /// its SHORTER width (its area over its longer side) and its longer side, in device pixels.
    pub fn cell_px(&self, p: V3, a: f64, e1: V3, e2: V3) -> Option<(f64, f64)> {
        let (p0, p1, p2) = (self.project(p)?, self.project(add(p, mul(e1, a)))?, self.project(add(p, mul(e2, a)))?);
        let (v1, v2) = ([p1[0] - p0[0], p1[1] - p0[1]], [p2[0] - p0[0], p2[1] - p0[1]]);
        let long = v1[0].hypot(v1[1]).max(v2[0].hypot(v2[1]));
        if !(long > 0.0) {
            return None;
        }
        Some(((v1[0] * v2[1] - v1[1] * v2[0]).abs() / long, long))
    }

    /// How far along the plane `z = h` from the eye's foot a cell of side `a` can lie and still be
    /// `min_px` across its shorter way: beyond this no cell of that side is resolved. (A cell's
    /// shorter width is at most `sqrt 2` times its side times the sine of the angle its ray makes
    /// with the plane, at the scale of its depth; a flat picture stretches what is off its middle
    /// by one over the cosine of the angle off, twice over at most. A tenth is added.)
    pub fn reach(&self, h: f64, a: f64, min_px: f64) -> f64 {
        let height = (self.eye[2] - h).abs();
        // the least cosine between the line of sight and a ray of the window
        let half = 0.5 * self.width.hypot(self.height) * self.px;
        let cos_min = self.dist / self.dist.hypot(half);
        let range2 = 1.1 * std::f64::consts::SQRT_2 * a * self.dist * height / (self.px * min_px.max(1e-9) * cos_min * cos_min);
        (range2 - height * height).max(0.0).sqrt()
    }

    /// The part of the plane `z = h` the window shows, grown `margin_px` pixels beyond its edge
    /// and cut to within `reach` of the eye's foot.
    pub fn region(&self, h: f64, margin_px: f64, reach: f64) -> Region {
        let (ex, ey) = (self.eye[0], self.eye[1]);
        let mut poly = vec![[ex - reach, ey - reach], [ex + reach, ey - reach], [ex + reach, ey + reach], [ex - reach, ey + reach]];
        let mut planes: Vec<[f64; 3]> = vec![[1.0, 0.0, reach - ex], [-1.0, 0.0, reach + ex], [0.0, 1.0, reach - ey], [0.0, -1.0, reach + ey]];
        // a plane through the eye with normal n meets the level plane in a*x + b*y + c >= 0
        let mut cut = |n: V3, back: f64| {
            let p = [n[0], n[1], n[2] * h - dot(n, self.eye) - back];
            planes.push(p);
            let side = |q: [f64; 2]| p[0] * q[0] + p[1] * q[1] + p[2];
            let mut out = Vec::with_capacity(poly.len() + 1);
            for k in 0..poly.len() {
                let (a, b) = (poly[k], poly[(k + 1) % poly.len()]);
                let (sa, sb) = (side(a), side(b));
                if sa >= 0.0 {
                    out.push(a);
                }
                if (sa >= 0.0) != (sb >= 0.0) {
                    let t = sa / (sa - sb);
                    out.push([a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])]);
                }
            }
            poly = out;
        };
        let (w, hgt, m) = (self.width, self.height, margin_px);
        let corners = [self.ray(-m, -m), self.ray(w + m, -m), self.ray(w + m, hgt + m), self.ray(-m, hgt + m)];
        let centre = sub(self.focus, self.eye);
        for k in 0..4 {
            let mut n = cross(corners[k], corners[(k + 1) % 4]);
            if dot(n, centre) < 0.0 {
                n = mul(n, -1.0);
            }
            cut(n, 0.0);
        }
        // in front of the eye, past the camera's near plane
        cut(self.forward, 0.02 * self.dist);
        let (mut lo, mut hi) = ([f64::INFINITY; 2], [f64::NEG_INFINITY; 2]);
        for p in &poly {
            for k in 0..2 {
                lo[k] = lo[k].min(p[k]);
                hi[k] = hi[k].max(p[k]);
            }
        }
        // the point of it nearest the eye's foot: the foot itself when the eye is over it
        let mut near = [ex, ey];
        if poly.len() >= 3 && !planes.iter().all(|p| p[0] * ex + p[1] * ey + p[2] >= 0.0) {
            let mut best = f64::INFINITY;
            for k in 0..poly.len() {
                let (a, b) = (poly[k], poly[(k + 1) % poly.len()]);
                let d = [b[0] - a[0], b[1] - a[1]];
                let t = (((ex - a[0]) * d[0] + (ey - a[1]) * d[1]) / (d[0] * d[0] + d[1] * d[1]).max(1e-300)).clamp(0.0, 1.0);
                let q = [a[0] + t * d[0], a[1] + t * d[1]];
                let l = (q[0] - ex).hypot(q[1] - ey);
                if l < best {
                    best = l;
                    near = q;
                }
            }
        }
        Region { h, planes, lo, hi, empty: poly.len() < 3, poly, near }
    }
}

/// A convex part of a level plane: where every one of its half-planes holds, and its box.
#[derive(Clone, Debug)]
pub struct Region {
    pub h: f64,
    planes: Vec<[f64; 3]>,
    pub lo: [f64; 2],
    pub hi: [f64; 2],
    pub empty: bool,
    /// Its corners, in order.
    poly: Vec<[f64; 2]>,
    /// The point of it nearest the eye's foot: where what lies in it is drawn largest.
    pub near: [f64; 2],
}

impl Region {
    /// Whether the point, or anything within `slack` of it, is in the region.
    pub fn holds(&self, x: f64, y: f64, slack: f64) -> bool {
        !self.empty && self.planes.iter().all(|p| p[0] * x + p[1] * y + p[2] >= -slack * p[0].hypot(p[1]))
    }
    /// The stretch of x the region covers anywhere between the two heights `y0 <= y1`.
    pub fn across(&self, y0: f64, y1: f64) -> Option<(f64, f64)> {
        let (mut lo, mut hi) = (f64::INFINITY, f64::NEG_INFINITY);
        for k in 0..self.poly.len() {
            let (a, b) = (self.poly[k], self.poly[(k + 1) % self.poly.len()]);
            // the part of this edge within the band
            let (ya, yb) = (a[1].clamp(y0, y1), b[1].clamp(y0, y1));
            if (a[1] < y0 && b[1] < y0) || (a[1] > y1 && b[1] > y1) {
                continue;
            }
            for y in [ya, yb] {
                let x = if (b[1] - a[1]).abs() < 1e-300 { a[0] } else { a[0] + (y - a[1]) / (b[1] - a[1]) * (b[0] - a[0]) };
                lo = lo.min(x);
                hi = hi.max(x);
            }
            if (b[1] - a[1]).abs() < 1e-300 {
                lo = lo.min(b[0]);
                hi = hi.max(b[0]);
            }
        }
        (lo <= hi).then_some((lo, hi))
    }
}

/// One cell of a lattice on a level plane.
#[derive(Clone, Copy, Debug, PartialEq)]
pub struct Cell {
    pub i: i64,
    pub j: i64,
    /// Its centre.
    pub x: f64,
    pub y: f64,
    /// Its shorter width and its longer side on screen, device pixels.
    pub short: f64,
    pub long: f64,
}

/// No cell is drawn farther along its plane from the eye's foot than this many pixels' worth of
/// the focus's scale: beyond it a medium is its sheet. (At the page's pitch of 0.42 the top of a
/// phone's window, 844 pixels high, is 6000 such pixels out; the camera's far plane is at 24,000.)
pub const FAR_PX: f64 = 6500.0;

/// The cells of a lattice that a view shows.
#[derive(Clone, Debug, Default)]
pub struct Shown {
    pub cells: Vec<Cell>,
    /// Every cell of the lattice that the view shows was resolved: nothing coarser is needed
    /// under these.
    pub whole: bool,
}

/// The cells of the square lattice of side `a` from `origin` on the plane `z = h` that the view
/// shows (any part of them, to `margin_px` beyond the window's edge, and no farther than
/// [`FAR_PX`]) and that are at least `min_px` across their shorter way on screen where they are
/// nearest the eye, of those `keep` lets through (by index: a medium that fills only part of its
/// plane says which part). `None` when there are more than `limit`: the caller asks again for less.
#[allow(clippy::too_many_arguments)]
pub fn cells(view: &View, h: f64, origin: [f64; 2], a: f64, min_px: f64, margin_px: f64, limit: usize, keep: &dyn Fn(i64, i64) -> bool) -> Option<Shown> {
    let mut out = Shown { cells: Vec::with_capacity(256), whole: false };
    if !(a > 0.0 && a.is_finite() && min_px > 0.0) {
        return Some(out);
    }
    let resolved = view.reach(h, a, min_px);
    let far = FAR_PX * view.px;
    if !(resolved > 0.0 && resolved.is_finite()) {
        return Some(out);
    }
    let r = view.region(h, margin_px, resolved.min(far));
    if r.empty {
        return Some(out);
    }
    // a cell is measured where it is nearest the region's nearest point (where it is drawn
    // largest), from there along its two sides. Most cells tried are too fine, and are turned
    // away first by a bound that costs a tenth of the measure: a cell's shorter width is at most
    // sqrt 2 times its side, at the scale of its depth, times the sine of its ray's angle with
    // the plane, stretched by one over the cosine of its angle off the middle: in all,
    // sqrt 2 * (a / px) * dist * height / depth^2.
    let height = (view.eye[2] - h).abs();
    let bound = 1.5 * a * view.dist * height / view.px;
    let measure = |x0: f64, y0: f64| -> Option<(f64, f64)> {
        let p = [r.near[0].clamp(x0, x0 + a), r.near[1].clamp(y0, y0 + a), h];
        let d = sub(p, view.eye);
        let depth = dot(d, view.forward);
        if depth > 0.0 && bound < min_px * depth * depth {
            return Some((0.0, 0.0));
        }
        view.cell_px(p, a, [1.0, 0.0, 0.0], [0.0, 1.0, 0.0]).or_else(|| view.cell_px([x0 + 0.5 * a, y0 + 0.5 * a, h], a, [1.0, 0.0, 0.0], [0.0, 1.0, 0.0]))
    };
    let index = |v: f64, o: f64| ((v - o) / a).floor() as i64;
    let (j0, j1) = (index(r.lo[1], origin[1]), index(r.hi[1], origin[1]));
    if (j1 - j0) as f64 > 8.0 * limit.max(4096) as f64 {
        return None;
    }
    // every cell the region touches was either resolved or kept out: none was too fine
    let mut whole = resolved >= far;
    let mut tried = 0usize;
    for j in j0..=j1 {
        let y0 = origin[1] + j as f64 * a;
        let Some((x_lo, x_hi)) = r.across(y0, y0 + a) else { continue };
        let (i0, i1) = (index(x_lo, origin[0]), index(x_hi, origin[0]));
        tried += (i1 - i0 + 1).max(0) as usize;
        if tried > 8 * limit.max(4096) {
            return None;
        }
        for i in i0..=i1 {
            if !keep(i, j) {
                continue;
            }
            let x0 = origin[0] + i as f64 * a;
            let Some((short, long)) = measure(x0, y0) else {
                whole = false;
                continue;
            };
            if short < min_px {
                whole = false;
                continue;
            }
            if out.cells.len() >= limit {
                return None;
            }
            out.cells.push(Cell { i, j, x: x0 + 0.5 * a, y: y0 + 0.5 * a, short, long });
        }
    }
    out.whole = whole;
    Some(out)
}

/// One level of a ladder of lattices: its number, its cells' side, and the cells in view.
#[derive(Clone, Debug)]
pub struct Level {
    pub level: u32,
    pub a: f64,
    pub cells: Vec<Cell>,
}

/// A medium whose cells gather `ratio` by `ratio` into the cells of the next level, from side
/// `a0` at level 0 up to level `top`: for each level, the cells in view that are at least
/// `min_px` across (see [`cells`]; `keep` is asked with the level too). Finest level first. A
/// level's cells are drawn UNDER the finer level's, so near the eye the fine cells show and far
/// from it, where they are not resolved, the coarse ones do. If the whole comes to more than
/// `budget` cells the threshold is raised (by 1.4 at a time) until it does not; the threshold
/// used is returned.
#[allow(clippy::too_many_arguments)]
pub fn levels(view: &View, h: f64, origin: [f64; 2], a0: f64, ratio: f64, top: u32, min_px: f64, margin_px: f64, budget: usize, keep: &dyn Fn(u32, i64, i64) -> bool) -> (Vec<Level>, f64) {
    let mut min_px = min_px;
    for _ in 0..8 {
        let mut out: Vec<Level> = Vec::new();
        let mut left = budget;
        let mut over = false;
        // nothing nearer than an eighth of the focus's distance is in a window: start a little finer than the focus resolves
        let first = ((min_px * view.px / (8.0 * a0)).ln() / ratio.ln()).floor().max(0.0) as u32;
        for level in first..=top.max(first) {
            let a = a0 * ratio.powi(level as i32);
            match cells(view, h, origin, a, min_px, margin_px, left, &|i, j| keep(level, i, j)) {
                None => {
                    over = true;
                    break;
                }
                Some(shown) => {
                    left -= shown.cells.len();
                    // a level every cell of which is resolved, as far as cells are drawn, hides all coarser ones
                    let last = shown.whole && !shown.cells.is_empty();
                    if !shown.cells.is_empty() {
                        out.push(Level { level, a, cells: shown.cells });
                    }
                    if last {
                        break;
                    }
                }
            }
        }
        if !over {
            return (out, min_px);
        }
        min_px *= 1.4;
    }
    (Vec::new(), min_px)
}

/// A number in [0, 1) for a cell of a level, the same on every machine (splitmix64 of the three).
pub fn cell_hash(seed: u64, level: u32, i: i64, j: i64) -> f64 {
    let mix = |mut z: u64| {
        z = (z ^ (z >> 30)).wrapping_mul(0xbf58_476d_1ce4_e5b9);
        z = (z ^ (z >> 27)).wrapping_mul(0x94d0_49bb_1331_11eb);
        z ^ (z >> 31)
    };
    let h = mix(mix(mix(seed ^ (level as u64).wrapping_mul(0x9e37_79b9_7f4a_7c15)) ^ (i as u64)).wrapping_add(0x9e37_79b9_7f4a_7c15) ^ (j as u64).rotate_left(32));
    (h >> 11) as f64 / (1u64 << 53) as f64
}

#[cfg(test)]
mod tests {
    use super::*;
    use holon_draw::ladder::{rung_camera, Rung, Status};

    #[test]
    fn a_view_projects_as_the_rung_camera_does() {
        let r = Rung { name: "", z_lo: -3.0, z_hi: 3.0, unit: -2, status: Status::Illustration };
        for (z, yaw, pitch, w, h, pan) in [(-1.3, 0.8, 0.42, 960.0, 600.0, [0.0; 3]), (0.4, -1.57, 1.2, 390.0, 844.0, [30.0, -12.0, 0.0]), (-2.0, 2.2, -0.3, 1440.0, 900.0, [1.0, 2.0, 3.0])] {
            let cam = rung_camera(&r, z, pan, yaw, pitch, std::f64::consts::FRAC_PI_4, w, h);
            let v = View::new(pan, yaw, pitch, w, h, 10f64.powf(z - r.unit as f64), 1.0, 1.0);
            for p in [[0.0, 0.0, 0.0], [40.0, -25.0, 3.0], [-300.0, 120.0, -8.0]] {
                let p = [p[0] * v.px, p[1] * v.px, p[2] * v.px];
                let (a, b) = (cam.project(p).unwrap(), v.project(p).unwrap());
                assert!((a[0] - b[0]).abs() < 1e-6 && (a[1] - b[1]).abs() < 1e-6, "{a:?} against {b:?}");
            }
            // the focus is the middle of the window, and a pixel there spans px units
            let c = v.project(pan).unwrap();
            assert!((c[0] - 0.5 * w).abs() < 1e-9 && (c[1] - 0.5 * h).abs() < 1e-9);
            let q = v.project(add(pan, mul(v.right, 10.0 * v.px))).unwrap();
            assert!((q[0] - c[0] - 10.0).abs() < 1e-9);
        }
    }

    #[test]
    fn the_cells_in_view_cover_the_window_and_are_all_resolved() {
        // a lattice of 40 on the plane z = 0, seen as the page sees the ground at 4 units a pixel
        let v = View::new([0.0; 3], 0.8, 0.42, 960.0, 600.0, 4.0, 1.0, 1.0);
        let c = cells(&v, 0.0, [0.0, 0.0], 40.0, 5.0, 24.0, 100_000, &|_, _| true).unwrap().cells;
        assert!(c.len() > 500 && c.len() < 20_000, "{}", c.len());
        assert!(c.iter().all(|c| c.short >= 5.0 && c.long >= c.short));
        // every pixel whose cell is resolved lies in a cell that was returned
        let mut missed = 0;
        for y in (0..600).step_by(20) {
            for x in (0..960).step_by(20) {
                let d = v.ray(x as f64, y as f64);
                let t = -v.eye[2] / d[2];
                let p = [v.eye[0] + t * d[0], v.eye[1] + t * d[1]];
                let (i, j) = ((p[0] / 40.0).floor() as i64, (p[1] / 40.0).floor() as i64);
                // measured at the pixel's own point of the plane: no larger than the cell's largest
                let short = v.cell_px([p[0], p[1], 0.0], 40.0, [1.0, 0.0, 0.0], [0.0, 1.0, 0.0]).unwrap().0;
                if short >= 5.5 && !c.iter().any(|c| c.i == i && c.j == j) {
                    missed += 1;
                }
            }
        }
        assert_eq!(missed, 0);
        // the ladder of levels: finer near, coarser far, within its budget, and the same twice
        let (l, used) = levels(&v, 0.0, [0.0, 0.0], 40.0, 4.0, 12, 5.0, 24.0, 24_000, &|_, _, _| true);
        assert!(l.len() >= 3 && used == 5.0, "{} levels at {used}", l.len());
        // the coarsest level drawn is no wider than the far reach asks: a few hundred pixels
        assert!(l.last().unwrap().a / v.px < FAR_PX, "{}", l.last().unwrap().a);
        assert!(l.windows(2).all(|w| w[0].level < w[1].level));
        assert!(l.iter().map(|l| l.cells.len()).sum::<usize>() <= 24_000);
        // a budget too small for the window raises the threshold
        let (l, used) = levels(&v, 0.0, [0.0, 0.0], 40.0, 4.0, 12, 5.0, 24.0, 300, &|_, _, _| true);
        assert!(used > 5.0 && l.iter().map(|l| l.cells.len()).sum::<usize>() <= 300);
        assert!(cell_hash(7, 1, -3, 4) == cell_hash(7, 1, -3, 4) && cell_hash(7, 1, -3, 4) != cell_hash(7, 1, 4, -3));
    }
}
