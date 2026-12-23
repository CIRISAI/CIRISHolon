//! Scene 20, a read takes two: a thing and its reader, told on the mesh between a read along one
//! line (18) and what mass is (4).
//!
//! THE READ (`lean/CIRISHolon/ReadWidth.lean`). The thing meets a reader bit in `|0>` through a turn
//! `theta` about `A (x) sigma_x`, `A^2 = 1`. On the value `a = +1` or `-1` of `A` the reader is left at
//! `record theta a = (cos theta, -i a sin theta)`; the two records overlap by `cos 2 theta`
//! (`record_overlap`), and the bit is written whole exactly when that overlap is zero (`one_bit_iff`),
//! a quarter turn (`quarter_turn`). A NEEDLE is the reader's spin on one value,
//! `(0, -a sin 2 theta, cos 2 theta)`: both stand straight up, blank, before any read.
//!
//! THE BEAT (`lean/CIRISHolon/ReadStack.lean`). One reader KEPT across the beat is turned further by
//! each frame's read (`turn_step`): three reads of `pi / 12` are one read of `pi / 4` (`kept_stack`,
//! `kept_three_thirds`). Each needle stands 30, 60, then 90 degrees from blank, the two in opposite
//! senses, and at the beat's end they point opposite ways; the overlap reads 1, 0.866, 0.5, 0. A
//! FRESH reader each frame opens to 30 degrees and stops; the overlaps multiply (`fresh_two`):
//! 0.866, 0.75, then `3 sqrt 3 / 8 = 0.6495`, never 0 (`fresh_three_thirds`). The paper states
//! these as `papers/one_walk/one_walk.tex` Definition 1.8, Proposition 1.9, Definition 1.10 and
//! Theorem 2.6.
//!
//! THE THING. A word at a corner of the zone with two pi's, `k = (pi, pi, 0)` per cell. There every
//! frame is `+1` (`conformance/unify/lorentz3c_runs/geometry/NODES.md`; `WordCost.two_frames_return`),
//! so the thing is given back at each frame's end and the reads made there stack on one kept
//! reader. A plane wave `e^{i q.x} u` leaves a hop of `n` half-cells along axis `a` as
//! `e^{i q.x} exp(-i n q_a sigma_a) u`, `q = k / 2` per half-cell: the thing's steps turn its spin,
//! and only its steps; only reads turn the reader. Its spin starts along `+x` and the read is
//! along `z`, so the two values weigh a half each and both needles are drawn alike.
//!
//! THE THING'S OWN SPIN is `Tr(rho sigma)` of the thing alone, its readers let go: its two branches
//! joined by the overlap of what the readers hold on them. Its length is that overlap, so on the
//! kept pair it is gone at the beat's end: the bit is in neither the thing nor its reader, but in
//! how the two line up.
//!
//! Nothing here is a kernel's. The scene steps the thing's spinor hop by hop, each hop's turn a unit
//! quaternion, and turns each value's reader at each frame's end (`ReadStack.turnBy`); it draws those
//! states with holon-draw's records (spheres, rods and lines). The tests below and
//! `tests/story_takes_two.rs` hold the states to the closed forms.
use std::cell::Cell;
use std::f64::consts::{FRAC_PI_2, PI};

use super::kwalk::beat_start;
use super::meet::label_at;
use crate::story::{self, Readout};
use crate::view::View;
use crate::{Label, Overlay};
use holon_draw::{Instance, Kind, Tile, PARAMS_NEUTRAL, PARAM_DIM, PARAM_FLOOR};

/// The story scene this part of the mesh tells (`story::SCENES`).
pub const SCENE: u8 = 20;
/// The scene's home on the zoom: between a read along one line (`mesh::LINE_HOME`) and what mass is
/// (`mesh::MASS_HOME`), in the mesh's band.
pub const HOME: f64 = -37.725;
/// The pose: the picture faced square on, from a little above.
pub const POSE: (f64, f64) = (-FRAC_PI_2, 0.12);

// ---------------------------------------------------------------------------------------
// 1. the read, the reader and the thing: exact
// ---------------------------------------------------------------------------------------

/// A spinor `[re0, im0, re1, im1]`.
pub type Spinor = [f64; 4];
/// A turn as a unit quaternion `(w, x, y, z)`: the matrix `w - i (x sigma_x + y sigma_y + z sigma_z)`.
pub type Turn = [f64; 4];

/// One frame's read: a third of the quarter turn (`ReadStack.kept_three_thirds`).
pub const READ_TURN: f64 = PI / 12.0;
/// The read's blank: the reader bit in `|0>`.
pub const BLANK: Spinor = [1.0, 0.0, 0.0, 0.0];
/// The two values the read finds, `a = +1` (up along `z`) and `a = -1` (down).
pub const VALUES: [f64; 2] = [1.0, -1.0];

/// `ReadWidth.record`: the reader on the value `a` after a read of turn `theta`.
pub fn record(theta: f64, a: f64) -> Spinor {
    [theta.cos(), 0.0, 0.0, -a * theta.sin()]
}

/// `ReadStack.turnBy`: one further read of turn `theta` on the reader `v`, on the value `a`:
/// `(cos theta v0 - i a sin theta v1, -i a sin theta v0 + cos theta v1)`.
pub fn turn_by(theta: f64, a: f64, v: Spinor) -> Spinor {
    let (c, s) = (theta.cos(), a * theta.sin());
    [c * v[0] + s * v[3], c * v[1] - s * v[2], c * v[2] + s * v[1], c * v[3] - s * v[0]]
}

/// `ReadWidth.overlap`: `<u | v> = sum conj(u_i) v_i`, as `[re, im]`.
pub fn overlap(u: Spinor, v: Spinor) -> [f64; 2] {
    [u[0] * v[0] + u[1] * v[1] + u[2] * v[2] + u[3] * v[3], u[0] * v[1] - u[1] * v[0] + u[2] * v[3] - u[3] * v[2]]
}

fn cmul(a: [f64; 2], b: [f64; 2]) -> [f64; 2] {
    [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]]
}

fn conj(a: [f64; 2]) -> [f64; 2] {
    [a[0], -a[1]]
}

/// Which way a spinor's spin points: its unit vector `(x, y, z)`.
pub fn spin_of(v: Spinor) -> [f64; 3] {
    let [ar, ai, br, bi] = v;
    let n = ar * ar + ai * ai + br * br + bi * bi;
    [2.0 * (ar * br + ai * bi) / n, 2.0 * (ar * bi - ai * br) / n, (ar * ar + ai * ai - br * br - bi * bi) / n]
}

/// The needle for the value `a` after a read of turn `theta`: the spin of `record theta a`,
/// `(0, -a sin 2 theta, cos 2 theta)`.
pub fn needle(theta: f64, a: f64) -> [f64; 3] {
    spin_of(record(theta, a))
}

/// `StraightLine.frame`: frame `r`'s five hops, the axes turned `r` places, of 1, 1, 2, 1 and 1
/// half-cells (`CubeWalk`'s fifteen steps, five a frame).
pub const ORDER: [[usize; 5]; 3] = [[0, 1, 2, 1, 0], [1, 2, 0, 2, 1], [2, 0, 1, 0, 2]];
pub const SIZE: [f64; 5] = [1.0, 1.0, 2.0, 1.0, 1.0];
/// The thing's wave number per cell: a corner of the zone with two pi's.
pub const K: [f64; 3] = [PI, PI, 0.0];

/// `exp(-i th sigma_a)` as a turn.
pub fn turn_q(a: usize, th: f64) -> Turn {
    let mut q = [th.cos(), 0.0, 0.0, 0.0];
    q[1 + a] = th.sin();
    q
}

/// `p q`: `q` first, then `p` (the matrices' product).
pub fn qmul(p: Turn, q: Turn) -> Turn {
    [
        p[0] * q[0] - p[1] * q[1] - p[2] * q[2] - p[3] * q[3],
        p[0] * q[1] + p[1] * q[0] + p[2] * q[3] - p[3] * q[2],
        p[0] * q[2] - p[1] * q[3] + p[2] * q[0] + p[3] * q[1],
        p[0] * q[3] + p[1] * q[2] - p[2] * q[1] + p[3] * q[0],
    ]
}

/// The spinor `U u` for the turn `U`.
pub fn act(q: Turn, u: Spinor) -> Spinor {
    let [w, x, y, z] = q;
    let [ar, ai, br, bi] = u;
    [w * ar + z * ai + x * bi - y * br, w * ai - z * ar - x * br - y * bi, x * ai + y * ar + w * br - z * bi, -x * ar + y * ai + w * bi + z * br]
}

/// What a hop of `n` half-cells along axis `a` does to the plane wave at [`K`]:
/// `exp(-i n q_a sigma_a)`, `q = K / 2` per half-cell.
pub fn hop(a: usize, n: f64) -> Turn {
    turn_q(a, n * 0.5 * K[a])
}

/// The thing's turn `tau` hop-units into frame `r` (`tau` from 0 to 6, a hop of `n` half-cells taking
/// `n` units): every whole hop, then the part of the one it is in.
pub fn turn_at(r: usize, tau: f64) -> Turn {
    let mut q = [1.0, 0.0, 0.0, 0.0];
    let mut left = tau.clamp(0.0, 6.0);
    for i in 0..5 {
        let take = left.min(SIZE[i]);
        if take <= 0.0 {
            break;
        }
        q = qmul(hop(ORDER[r % 3][i], take), q);
        left -= take;
    }
    q
}

/// The whole of frame `r` at [`K`]: `+1`, so the thing is given back at the frame's end.
pub fn frame_turn(r: usize) -> Turn {
    turn_at(r, 6.0)
}

/// The thing at the beat's start: its spin along `+x`, a half on each value of the read.
pub const THING: Spinor = [std::f64::consts::FRAC_1_SQRT_2, 0.0, std::f64::consts::FRAC_1_SQRT_2, 0.0];

/// The weight of the value `a` in the thing: `|<a | thing>|^2`.
pub fn weight(a: f64) -> f64 {
    let c = if a > 0.0 { [THING[0], THING[1]] } else { [THING[2], THING[3]] };
    c[0] * c[0] + c[1] * c[1]
}

/// The thing's own spin, `Tr(rho sigma)` with its readers let go: its two branches `U |a>`, weighed
/// by `<a | thing>` and joined by `g = <R_- | R_+>`, the overlap of what the readers hold on the
/// two values.
pub fn thing_spin(u: Turn, g: [f64; 2]) -> [f64; 3] {
    let c = [[THING[0], THING[1]], [THING[2], THING[3]]];
    let psi = [act(u, [1.0, 0.0, 0.0, 0.0]), act(u, [0.0, 0.0, 1.0, 0.0])];
    // <R_b | R_a> for the branches a, b: 1 on the same branch, g from - to +, its conjugate back
    let gab = |a: usize, b: usize| if a == b { [1.0, 0.0] } else if a == 0 { g } else { conj(g) };
    let sig = [
        |v: Spinor| [v[2], v[3], v[0], v[1]],
        |v: Spinor| [v[3], -v[2], -v[1], v[0]],
        |v: Spinor| [v[0], v[1], -v[2], -v[3]],
    ];
    let mut n = [0.0; 3];
    for (k, s) in sig.iter().enumerate() {
        for a in 0..2 {
            for b in 0..2 {
                let coef = cmul(cmul(c[a], conj(c[b])), gab(a, b));
                n[k] += cmul(coef, overlap(psi[b], s(psi[a])))[0];
            }
        }
    }
    n
}

// ---------------------------------------------------------------------------------------
// 2. the beat on the scene's clock
// ---------------------------------------------------------------------------------------

/// Seconds into the hold before the first frame: a look at the two pairs, blank.
pub const BEAT_FROM: f64 = 1.2;
/// The beat ends this far into the share of the sentence that says so (the third).
const END_SENTENCE: usize = 2;
const END_PART: f64 = 0.8;
/// The share of a frame its five hops take on the clock; its read takes the rest.
pub const HOPS_SHARE: f64 = 0.7;

/// Where the beat is.
#[derive(Clone, Copy, Debug, PartialEq)]
pub enum Phase {
    /// Before the first frame: every reader blank.
    Start,
    /// Frame `f` (0, 1, 2), `tau` hop-units (0 to 6) into its five hops.
    Hops { f: usize, tau: f64 },
    /// Frame `f`'s read, `s` of the way (0 to 1).
    Read { f: usize, s: f64 },
    /// The beat is over: three reads made.
    End,
}

/// When the beat starts and ends on the scene's clock, seconds.
pub fn beat_span() -> (f64, f64) {
    let (a, b) = (beat_start(SCENE, END_SENTENCE), beat_start(SCENE, END_SENTENCE + 1));
    (BEAT_FROM, a + END_PART * (b - a))
}

/// The beat at `t` seconds on the scene's clock.
pub fn phase_at(t: f64) -> Phase {
    let (t0, t1) = beat_span();
    if t < t0 {
        return Phase::Start;
    }
    if t >= t1 {
        return Phase::End;
    }
    let x = 3.0 * (t - t0) / (t1 - t0);
    let f = (x.floor() as usize).min(2);
    let u = x - f as f64;
    if u < HOPS_SHARE {
        Phase::Hops { f, tau: 6.0 * u / HOPS_SHARE }
    } else {
        Phase::Read { f, s: ((u - HOPS_SHARE) / (1.0 - HOPS_SHARE)).min(1.0) }
    }
}

fn ease(u: f64) -> f64 {
    let u = u.clamp(0.0, 1.0);
    u * u * (3.0 - 2.0 * u)
}

/// The two pairs at one moment: the thing's turn in its frame, and what each read has made of the
/// readers, read by read.
#[derive(Clone, Copy, Debug, PartialEq)]
pub struct State {
    pub phase: Phase,
    /// The thing's turn so far in the frame it is in (`+1` between frames).
    pub turn: Turn,
    /// The reads each reader has had: whole reads, and the part of the one being made.
    pub kept_reads: (usize, f64),
    pub fresh_reads: [f64; 3],
}

impl State {
    pub fn at(phase: Phase) -> State {
        let (turn, done, part) = match phase {
            Phase::Start => ([1.0, 0.0, 0.0, 0.0], 0, 0.0),
            Phase::Hops { f, tau } => (turn_at(f, tau), f, 0.0),
            Phase::Read { f, s } => (frame_turn(f), f, ease(s)),
            Phase::End => (frame_turn(2), 3, 0.0),
        };
        let mut fresh = [0.0; 3];
        for (k, x) in fresh.iter_mut().enumerate() {
            *x = if k < done { 1.0 } else if k == done { part } else { 0.0 };
        }
        State { phase, turn, kept_reads: (done, part), fresh_reads: fresh }
    }

    /// The state `t` seconds into the scene.
    pub fn at_time(t: f64) -> State {
        State::at(phase_at(t))
    }

    /// The kept reader on each value: blank, then turned by every read so far (`turn_by`).
    pub fn kept_records(&self) -> [Spinor; 2] {
        VALUES.map(|a| {
            let mut v = BLANK;
            for _ in 0..self.kept_reads.0 {
                v = turn_by(READ_TURN, a, v);
            }
            turn_by(self.kept_reads.1 * READ_TURN, a, v)
        })
    }

    /// Fresh reader `k` on each value: blank until its frame's read, then turned by that read alone.
    pub fn fresh_records(&self, k: usize) -> [Spinor; 2] {
        VALUES.map(|a| turn_by(self.fresh_reads[k] * READ_TURN, a, BLANK))
    }

    /// The kept reader's turn so far, `theta`.
    pub fn kept_theta(&self) -> f64 {
        (self.kept_reads.0 as f64 + self.kept_reads.1) * READ_TURN
    }

    /// `<R_- | R_+>` on the kept reader.
    fn kept_g(&self) -> [f64; 2] {
        let [p, m] = self.kept_records();
        overlap(m, p)
    }

    /// `<R_- | R_+>` on the fresh readers together: the product of each one's (`fresh_two`).
    fn fresh_g(&self) -> [f64; 2] {
        (0..3).fold([1.0, 0.0], |g, k| {
            let [p, m] = self.fresh_records(k);
            cmul(g, overlap(m, p))
        })
    }

    /// The overlap of the kept reader's two records (`record_overlap`): `cos 2 theta`.
    pub fn kept_overlap(&self) -> f64 {
        let [p, m] = self.kept_records();
        overlap(p, m)[0]
    }

    /// The overlap of the fresh readers' joint records: the product of theirs (`fresh_two`).
    pub fn fresh_overlap(&self) -> f64 {
        (0..3).fold([1.0, 0.0], |g, k| {
            let [p, m] = self.fresh_records(k);
            cmul(g, overlap(p, m))
        })[0]
    }

    /// The thing's own spin on the kept pair and on the fresh pair.
    pub fn thing_kept(&self) -> [f64; 3] {
        thing_spin(self.turn, self.kept_g())
    }
    pub fn thing_fresh(&self) -> [f64; 3] {
        thing_spin(self.turn, self.fresh_g())
    }

    /// Each needle's angle from blank, degrees: the angle of the reader's spin from `+z`.
    pub fn kept_angle(&self) -> f64 {
        needle_angle(spin_of(self.kept_records()[0]))
    }
    pub fn fresh_angle(&self, k: usize) -> f64 {
        needle_angle(spin_of(self.fresh_records(k)[0]))
    }

    /// The frame the beat is in, 1 to 3 (0 before it, 3 after).
    pub fn frame(&self) -> usize {
        match self.phase {
            Phase::Start => 0,
            Phase::Hops { f, .. } | Phase::Read { f, .. } => f + 1,
            Phase::End => 3,
        }
    }

    /// How far a read is: 0 to 1 while one is made, else 0.
    pub fn reading(&self) -> f64 {
        match self.phase {
            Phase::Read { s, .. } => s,
            _ => 0.0,
        }
    }
}

/// The angle of a spin from `+z`, degrees.
pub fn needle_angle(n: [f64; 3]) -> f64 {
    n[2].clamp(-1.0, 1.0).acos().to_degrees()
}

// ---------------------------------------------------------------------------------------
// 3. the picture: where it stands, and its marks
// ---------------------------------------------------------------------------------------

/// The diagram's parts, in units of the diagram, about each pair's middle.
const THING_DX: f64 = -0.55;
const THING_R: f64 = 0.075;
/// The spin stick's length at full spin, and the faint circle it sweeps.
const STICK: f64 = 0.30;
/// The read's line through the thing, up and down, and its two ends: clear of the circle the spin
/// sweeps, so the words beside them are too.
const LINE_HALF: f64 = 0.40;
const END_R: f64 = 0.034;
/// The row of the frame's five hops under the thing.
const ROW_Y: f64 = -0.55;
const ROW_UNIT: f64 = 0.06;
/// The kept reader's dial, and its needles' length.
const KEPT_DX: f64 = 0.33;
const KEPT_R: f64 = 0.38;
/// The fresh readers' three dials.
const FRESH_DX: [f64; 3] = [0.0, 0.40, 0.80];
const FRESH_R: f64 = 0.16;
/// A needle's length, of its dial's radius; a dial's ticks stand outside its needles' tips.
const NEEDLE: f64 = 0.80;
/// A pair's reach about its middle: left, right (kept, fresh), bottom, top.
const PAIR_LEFT: f64 = THING_DX - STICK - 0.03;
const PAIR_RIGHT: [f64; 2] = [KEPT_DX + KEPT_R + 0.03, FRESH_DX[2] + FRESH_R + 0.03];
const PAIR_BOTTOM: f64 = ROW_Y - 0.04;
const PAIR_TOP: f64 = LINE_HALF + END_R + 0.04;
/// Words stand this far, in the diagram's units, below the part they name.
const UNDER: f64 = 0.10;
/// Between the two pairs, room for the first pair's names.
const GAP_WIDE: f64 = 0.36;
const GAP_TALL: f64 = 0.50;

const THING_RGB: [u8; 3] = [224, 122, 95];
const STICK_RGB: [u8; 3] = [238, 182, 167];
const UP_RGB: [u8; 3] = [212, 154, 54];
const DOWN_RGB: [u8; 3] = [106, 155, 204];
const BONE: [u8; 3] = [237, 233, 223];

/// The home pose's screen axes in the world: right, up, and toward the eye. The picture is drawn in
/// the plane of the first two, square to the eye at home.
fn axes() -> ([f64; 3], [f64; 3], [f64; 3]) {
    let (yaw, pitch) = POSE;
    let (cp, sp, cy, sy) = (pitch.cos(), pitch.sin(), yaw.cos(), yaw.sin());
    ([-sy, cy, 0.0], [-sp * cy, -sp * sy, cp], [cp * cy, cp * sy, sp])
}

/// Where the picture stands: world units a unit of the diagram spans, the world point of the
/// diagram's middle along the screen's right and up, and whether the two pairs stand side by side.
#[derive(Clone, Copy, Debug, PartialEq)]
pub struct Layout {
    pub s: f64,
    pub mid: [f64; 2],
    pub wide: bool,
}

impl Layout {
    /// The picture fitted, at the scene's home, into a window `width` by `height` device pixels at
    /// `dpr`, less its insets: clear of the band at the top where the sentence stands, the two pairs
    /// side by side or one above the other, whichever draws them larger. A zoom away from home
    /// makes the picture larger or smaller, as the ladder's zoom does everywhere.
    pub fn fit(width: f64, height: f64, dpr: f64, inset_right: f64, inset_bottom: f64) -> Layout {
        let px = 10f64.powf(HOME - super::mesh::MESH_UNIT as f64);
        let (w, h) = ((width - inset_right).max(1.0), (height - inset_bottom).max(1.0));
        let d = dpr.max(0.1);
        let (x0, x1) = (0.04 * w, 0.96 * w);
        let y1 = h - 30.0 * d;
        let wide_box = [PAIR_RIGHT[0] - PAIR_LEFT + GAP_WIDE + PAIR_RIGHT[1] - PAIR_LEFT, PAIR_TOP - PAIR_BOTTOM];
        let tall_box = [PAIR_RIGHT[1] - PAIR_LEFT, 2.0 * (PAIR_TOP - PAIR_BOTTOM) + GAP_TALL];
        // the scale that fits a box, and where its middle stands: a third of the height it does not
        // fill above it, two thirds below, so the sentence above it sits near the top
        let fit = |b: [f64; 2], room: f64| {
            let y0 = (crate::SAY_TOP as f64 + room) * d;
            let k = 0.94 * ((x1 - x0) / b[0]).min((y1 - y0).max(1.0) / b[1]);
            let spare = ((y1 - y0) - k * b[1]).max(0.0);
            (k, y0 + spare / 3.0 + 0.5 * k * b[1])
        };
        let (kw, yw) = fit(wide_box, 84.0);
        let (kt, yt) = fit(tall_box, 118.0);
        let (wide, k, yc) = if kw >= kt { (true, kw, yw) } else { (false, kt, yt) };
        Layout { s: k * px, mid: [(0.5 * (x0 + x1) - 0.5 * w) * px, -(yc - 0.5 * h) * px], wide }
    }

    /// The layout for a view: its window and insets.
    pub fn for_view(view: &View) -> Layout {
        Layout::fit(view.width, view.height, view.dpr, view.inset_right, view.inset_bottom)
    }

    /// With no view: a desk's window, 1280 by 800.
    pub fn standard() -> Layout {
        Layout::fit(1280.0, 800.0, 1.0, 0.0, 0.0)
    }

    /// The middle of each pair in the diagram: kept, then fresh.
    pub fn pairs(&self) -> [[f64; 2]; 2] {
        let cy = 0.5 * (PAIR_TOP + PAIR_BOTTOM);
        if self.wide {
            // the kept pair's right edge a gap from the fresh pair's left, the two centred
            let width = PAIR_RIGHT[0] - PAIR_LEFT + GAP_WIDE + PAIR_RIGHT[1] - PAIR_LEFT;
            let kx = -0.5 * width - PAIR_LEFT;
            [[kx, -cy], [kx + PAIR_RIGHT[0] + GAP_WIDE - PAIR_LEFT, -cy]]
        } else {
            let dx = -0.5 * (PAIR_RIGHT[1] + PAIR_LEFT);
            let dy = 0.5 * (PAIR_TOP - PAIR_BOTTOM + GAP_TALL);
            [[dx, dy - cy], [dx, -dy - cy]]
        }
    }

    /// The world point of a diagram point; `out` along the line to the eye.
    pub fn world(&self, p: [f64; 2], out: f64) -> [f64; 3] {
        let (r, u, e) = axes();
        let (x, y) = (self.mid[0] + self.s * p[0], self.mid[1] + self.s * p[1]);
        let o = self.s * out;
        [x * r[0] + y * u[0] + o * e[0], x * r[1] + y * u[1] + o * e[1], x * r[2] + y * u[2] + o * e[2]]
    }

    /// A spin `(x, y, z)` as a step in the world: `x` to the right, `z` up, `y` toward the eye.
    fn spin_world(&self, from: [f64; 2], n: [f64; 3], len: f64) -> [f64; 3] {
        let (r, u, e) = axes();
        let p = self.world(from, 0.0);
        let k = self.s * len;
        [0, 1, 2].map(|i| p[i] + k * (n[0] * r[i] + n[2] * u[i] + n[1] * e[i]))
    }
}

fn p32(p: [f64; 3]) -> [f32; 3] {
    [p[0] as f32, p[1] as f32, p[2] as f32]
}

fn rgba(c: [u8; 3], a: f64) -> [u8; 4] {
    [c[0], c[1], c[2], (255.0 * a.clamp(0.0, 1.0)) as u8]
}

fn mix(a: [u8; 3], b: [u8; 3], u: f64) -> [u8; 3] {
    let u = u.clamp(0.0, 1.0);
    [0, 1, 2].map(|i| (a[i] as f64 + (b[i] as f64 - a[i] as f64) * u).round() as u8)
}

/// The marks, in two lists: the lit ones (spheres, rods) and the thin ones (lines).
#[derive(Default)]
pub struct Marks {
    pub solid: Vec<Instance>,
    pub thin: Vec<Instance>,
}

impl Marks {
    fn sphere(&mut self, p: [f64; 3], r: f64, c: [u8; 4]) {
        self.solid.push(Instance::new(Kind::Sphere, p32(p), [r as f32, 0.0, 0.0]).colour(c));
    }
    fn rod(&mut self, a: [f64; 3], b: [f64; 3], r: f64, c: [u8; 4]) {
        if p32(a) == p32(b) {
            return;
        }
        let mut m = Instance::new(Kind::Rod, p32(a), [r as f32, 0.0, 0.0]).colour(c);
        m.aux = p32(b);
        self.solid.push(m);
    }
    fn line(&mut self, a: [f64; 3], b: [f64; 3], w: f64, c: [u8; 4]) {
        if p32(a) == p32(b) {
            return;
        }
        let mut m = Instance::new(Kind::Line, p32(a), [w as f32, 0.0, 0.0]).colour(c);
        m.aux = p32(b);
        self.thin.push(m);
    }
}

/// A dial: its ring, its ticks where a needle stops after each read (`ticks` of them a side), and
/// its hub; `glow` from 0 to 1 while a read is made on it, `lit` how bright the ring stands.
fn dial(out: &mut Marks, lay: &Layout, c: [f64; 2], r: f64, ticks: usize, lit: f64, glow: f64) {
    let s = lay.s;
    let ring = mix(BONE, UP_RGB, glow);
    let a = (0.34 + 0.24 * lit + 0.42 * glow).min(1.0);
    let n = 56;
    for k in 0..n {
        let (a0, a1) = (std::f64::consts::TAU * k as f64 / n as f64, std::f64::consts::TAU * (k + 1) as f64 / n as f64);
        out.line(lay.world([c[0] + r * a0.cos(), c[1] + r * a0.sin()], 0.0), lay.world([c[0] + r * a1.cos(), c[1] + r * a1.sin()], 0.0), 0.012 * s, rgba(ring, a));
    }
    // blank, straight up; then a tick each side for each read
    for j in 0..=ticks {
        for side in [-1.0, 1.0] {
            if j == 0 && side > 0.0 {
                continue;
            }
            let ang = side * (j as f64) * 30f64.to_radians();
            let (dx, dy) = (ang.sin(), ang.cos());
            let (r0, r1) = if j == 0 { (0.86 * r, 1.14 * r) } else { (0.90 * r, 1.07 * r) };
            out.line(lay.world([c[0] + r0 * dx, c[1] + r0 * dy], 0.0), lay.world([c[0] + r1 * dx, c[1] + r1 * dy], 0.0), if j == 0 { 0.016 * s } else { 0.010 * s }, rgba(BONE, if j == 0 { 0.85 } else { 0.5 } * (0.5 + 0.5 * lit)));
        }
    }
    out.sphere(lay.world(c, 0.0), 0.11 * r * s, rgba(BONE, 0.6 + 0.4 * lit));
}

/// The two needles of a dial at `c`: one for each value, each as thick as its value's weight.
/// Side by side where they coincide, so both show.
fn needles(out: &mut Marks, lay: &Layout, c: [f64; 2], len: f64, records: [Spinor; 2], fade: f64) {
    let s = lay.s;
    for (k, a) in VALUES.iter().enumerate() {
        let n = spin_of(records[k]);
        // the reader's spin, in the dial's plane: its y to the right, its z up
        let dir = [n[1], n[2]];
        let side = [dir[1], -dir[0]];
        let radius = 0.11 * len * weight(*a);
        let off = radius * if *a > 0.0 { -1.0 } else { 1.0 };
        let from = [c[0] + off * side[0], c[1] + off * side[1]];
        let to = [from[0] + len * dir[0], from[1] + len * dir[1]];
        let col = rgba(if *a > 0.0 { UP_RGB } else { DOWN_RGB }, fade);
        out.rod(lay.world(from, 0.01 * k as f64), lay.world(to, 0.01 * k as f64), radius * s, col);
        out.sphere(lay.world(to, 0.01 * k as f64), 1.5 * radius * s, col);
    }
}

/// One thing at `c`: its sphere, the faint circle its spin sweeps, its spin stick as long as the
/// thing's own spin, the read's line through it with the two values at its ends, and the row of
/// its frame's five hops under it.
fn thing(out: &mut Marks, lay: &Layout, c: [f64; 2], spin: [f64; 3], st: &State) {
    let s = lay.s;
    out.sphere(lay.world(c, 0.0), THING_R * s, rgba(THING_RGB, 1.0));
    let n = 48;
    for k in 0..n {
        let (a0, a1) = (std::f64::consts::TAU * k as f64 / n as f64, std::f64::consts::TAU * (k + 1) as f64 / n as f64);
        out.line(lay.world([c[0] + STICK * a0.cos(), c[1] + STICK * a0.sin()], 0.0), lay.world([c[0] + STICK * a1.cos(), c[1] + STICK * a1.sin()], 0.0), 0.008 * s, rgba(STICK_RGB, 0.28));
    }
    let len = (spin[0] * spin[0] + spin[1] * spin[1] + spin[2] * spin[2]).sqrt();
    if len > 1e-3 {
        let unit = spin.map(|x| x / len);
        let tip = lay.spin_world(c, unit, STICK * len);
        out.rod(lay.world(c, 0.0), tip, 0.022 * s, rgba(STICK_RGB, 1.0));
        out.sphere(tip, 0.034 * s, rgba(STICK_RGB, 1.0));
    }
    // the read's line: up and down along z, the two values it can find
    out.line(lay.world([c[0], c[1] - LINE_HALF], -0.02), lay.world([c[0], c[1] + LINE_HALF], -0.02), 0.009 * s, rgba(BONE, 0.42));
    out.sphere(lay.world([c[0], c[1] + LINE_HALF], 0.0), END_R * s, rgba(UP_RGB, 1.0));
    out.sphere(lay.world([c[0], c[1] - LINE_HALF], 0.0), END_R * s, rgba(DOWN_RGB, 1.0));
    // the frame's five hops, 1, 1, 2, 1 and 1 half-cells: the one being made bright
    let (now, done) = match st.phase {
        Phase::Hops { tau, .. } => (tau, true),
        Phase::Read { .. } => (6.0, true),
        _ => (-1.0, false),
    };
    let x0 = c[0] - 3.0 * ROW_UNIT;
    let mut at = 0.0;
    for &n in SIZE.iter() {
        let (a, b) = (x0 + ROW_UNIT * at + 0.012, x0 + ROW_UNIT * (at + n) - 0.012);
        let on = done && now >= at && now < at + n;
        let past = done && now >= at + n;
        // the hop being made in the stick's own colour: it is what turns the stick
        let col = if on { rgba(STICK_RGB, 1.0) } else if past { rgba(BONE, 0.62) } else { rgba(BONE, 0.24) };
        out.rod(lay.world([a, c[1] + ROW_Y], 0.0), lay.world([b, c[1] + ROW_Y], 0.0), 0.014 * s, col);
        at += n;
    }
}

/// Every mark of the two pairs at the state `st`, laid out by `lay`.
pub fn marks(lay: &Layout, st: &State) -> Marks {
    let mut out = Marks::default();
    let [kept, fresh] = lay.pairs();
    let s = lay.s;
    let reading = st.reading();
    let glow = (PI * reading).sin().max(0.0);
    // the kept pair: the thing, the line that joins it to its one reader, the reader
    thing(&mut out, lay, [kept[0] + THING_DX, kept[1]], st.thing_kept(), st);
    let kc = [kept[0] + KEPT_DX, kept[1]];
    // the line that joins a thing to its reader starts at the circle its spin sweeps, so it is never
    // taken for the spin itself
    out.line(lay.world([kept[0] + THING_DX + STICK, kept[1]], -0.03), lay.world([kc[0] - KEPT_R, kc[1]], -0.03), 0.008 * s, rgba(mix(BONE, UP_RGB, glow), 0.30 + 0.55 * glow));
    dial(&mut out, lay, kc, KEPT_R, 3, 1.0, glow);
    needles(&mut out, lay, kc, NEEDLE * KEPT_R, st.kept_records(), 1.0);
    // the fresh pair: the same thing, and a new reader each frame, each lit as its read is made
    let fx = fresh[0] + THING_DX;
    thing(&mut out, lay, [fx, fresh[1]], st.thing_fresh(), st);
    let first = [fresh[0] + FRESH_DX[0], fresh[1]];
    out.line(lay.world([fx + STICK, fresh[1]], -0.03), lay.world([first[0] - FRESH_R, first[1]], -0.03), 0.008 * s, rgba(BONE, 0.30));
    for k in 0..3 {
        let c = [fresh[0] + FRESH_DX[k], fresh[1]];
        let now = st.frame() == k + 1 && matches!(st.phase, Phase::Read { .. });
        let used = st.fresh_reads[k] > 0.0;
        dial(&mut out, lay, c, FRESH_R, 1, if used { 1.0 } else { 0.0 }, if now { glow } else { 0.0 });
        needles(&mut out, lay, c, NEEDLE * FRESH_R, st.fresh_records(k), if used { 1.0 } else { 0.45 });
    }
    out
}

/// The diagram point of each named part: the kept thing, its up and down ends, the kept dial, the
/// fresh thing, the fresh dials' middle one.
fn places(lay: &Layout) -> [[f64; 2]; 6] {
    let [k, f] = lay.pairs();
    [[k[0] + THING_DX, k[1]], [k[0] + THING_DX, k[1] + LINE_HALF], [k[0] + THING_DX, k[1] - LINE_HALF], [k[0] + KEPT_DX, k[1]], [f[0] + THING_DX, f[1]], [f[0] + FRESH_DX[1], f[1]]]
}

/// A point `dy` below `p` in the diagram.
fn below(p: [f64; 2], dy: f64) -> [f64; 2] {
    [p[0], p[1] - dy]
}

// ---------------------------------------------------------------------------------------
// 4. the scene's part of the mesh: its clock, tiles, words and numbers
// ---------------------------------------------------------------------------------------

/// Scene 20 as the mesh tells it: its clock, the rail's time, and what it draws.
#[derive(Default)]
pub struct TakesTwo {
    /// The scene's clock, seconds: the rail's time on rails, its own off them, wrapping at its hold.
    pub t: f64,
    /// The story's time on rails, as `zoom_at` last said it.
    pub rail: Cell<Option<f64>>,
}

impl TakesTwo {
    pub fn new() -> TakesTwo {
        TakesTwo::default()
    }

    /// The story on rails begins the scene: its clock at zero.
    pub fn begin(&mut self) {
        self.t = 0.0;
        self.rail.set(None);
    }

    /// One tick: the rail's time if the story gives one, else the scene's own clock, wrapping at
    /// its hold so the beat runs again.
    pub fn advance(&mut self, dt: f64) {
        let dt = if dt.is_finite() { dt.clamp(0.0, 0.1) } else { 0.0 };
        self.t = match self.rail.take() {
            Some(r) if r.is_finite() => r.max(0.0),
            _ => {
                let t = self.t + dt;
                if t >= story::reading_hold(SCENE) {
                    0.0
                } else {
                    t
                }
            }
        };
    }

    pub fn state(&self) -> State {
        State::at_time(self.t)
    }

    /// The sentence on the card at the scene's clock.
    pub fn beat(&self) -> usize {
        story::beat_at(SCENE, self.t, story::reading_hold(SCENE))
    }

    /// The tiles, laid out for `view` (or a desk's window with none), faded by `alpha`.
    pub fn tiles(&self, view: Option<&View>, alpha: f64) -> Vec<Tile> {
        let lay = view.map_or_else(Layout::standard, Layout::for_view);
        let m = marks(&lay, &self.state());
        let tile = |id: u64, layer: u8, marks: Vec<Instance>| {
            let mut params = PARAMS_NEUTRAL;
            params[PARAM_DIM + 3] = alpha.clamp(0.0, 1.0) as f32;
            params[PARAM_FLOOR] = 0.6;
            Tile { id, origin: [0.0; 3], version: 1, layer, screen: false, params, marks }
        };
        vec![tile(0x5300_2000, 1, m.solid), tile(0x5300_2001, 2, m.thin)]
    }

    /// The live line: the frame, what it is doing, each reader's needles and overlap.
    pub fn line_text(&self) -> String {
        let st = self.state();
        let head = match st.phase {
            Phase::Start => "start of the beat".to_string(),
            Phase::Hops { f, .. } => format!("frame {} · steps", f + 1),
            Phase::Read { f, .. } => format!("frame {} · read", f + 1),
            Phase::End => "end of the beat".to_string(),
        };
        format!("{head} · kept: needles {:.0}° each, overlap {:.4} · fresh: overlap {:.4}", st.kept_angle(), st.kept_overlap().abs(), st.fresh_overlap())
    }

    /// The scene's numbers, after the view's count of cells and frames.
    pub fn readouts(&self) -> Vec<Readout> {
        let st = self.state();
        let spin = st.thing_kept();
        let fresh_spin = st.thing_fresh();
        let len = |n: [f64; 3]| (n[0] * n[0] + n[1] * n[1] + n[2] * n[2]).sqrt();
        vec![
            Readout { label: "the frame the beat is in", value: st.frame() as f64, unit: "of 3", engine_fn: "takes_two::State::frame" },
            Readout { label: "the kept reader: each needle from blank", value: st.kept_angle(), unit: "degrees", engine_fn: "takes_two::State::kept_angle (ReadStack.turn_step)" },
            Readout { label: "the kept reader: overlap of its two records", value: st.kept_overlap(), unit: "", engine_fn: "takes_two::State::kept_overlap (ReadWidth.record_overlap)" },
            Readout { label: "the fresh readers: overlap of their joint records", value: st.fresh_overlap(), unit: "", engine_fn: "takes_two::State::fresh_overlap (ReadStack.fresh_two)" },
            Readout { label: "the kept pair's thing: its own spin", value: len(spin), unit: "of one", engine_fn: "takes_two::thing_spin" },
            Readout { label: "the fresh pair's thing: its own spin", value: len(fresh_spin), unit: "of one", engine_fn: "takes_two::thing_spin" },
        ]
    }

    /// The words on the picture, beside the parts they name.
    pub fn overlay(&self, view: &View) -> Overlay {
        let lay = Layout::for_view(view);
        let st = self.state();
        let [kt, up, down, kd, ft, fd] = places(&lay);
        let mut labels: Vec<Label> = Vec::new();
        let mut put = |p: [f64; 2], text: &str, dx: f32, dy: f32, c: [u8; 3]| {
            if let Some(l) = label_at(view, lay.world(p, 0.0), [0.0; 3], text, dx, dy, c) {
                labels.push(l);
            }
        };
        // the scale of a diagram unit on the screen, CSS pixels, to stand words just off the parts;
        // each word is anchored at the edge of the part it names, so it stands beside it
        let unit = (lay.s / view.px.max(1e-12) / view.dpr) as f32;
        let gap = UNDER as f32 * unit;
        put(below(kt, -ROW_Y), "a thing", 0.0, 0.6 * gap, THING_RGB);
        put(up, "up", 0.06 * unit + 14.0, -9.0, UP_RGB);
        put(down, "down", 0.06 * unit + 20.0, -9.0, DOWN_RGB);
        // the overlaps under the readers: their numbers exploring freely; on rails, where the picture
        // carries no number, only the words at the beat's end, centred as they are drawn
        let end = matches!(st.phase, Phase::End);
        let kb = below(kd, KEPT_R);
        put(kb, "one reader, kept all beat", 0.0, gap, BONE);
        let ko = st.kept_overlap().abs();
        match (end, view.rails) {
            (true, true) => put(kb, "one whole bit", 0.0, gap + 21.0, UP_RGB),
            (true, false) => put(kb, &format!("one whole bit · overlap {ko:.4}"), 0.0, gap + 21.0, UP_RGB),
            (false, false) => put(kb, &format!("overlap {ko:.4}"), 0.0, gap + 21.0, BONE),
            (false, true) => {}
        }
        put(below(ft, -ROW_Y), "the same thing", 0.0, 0.6 * gap, THING_RGB);
        let fb = below(fd, FRESH_R);
        put(fb, "a new reader each frame", 0.0, gap, BONE);
        let fo = st.fresh_overlap();
        match (end, view.rails) {
            (true, true) => put(fb, "never a whole bit", 0.0, gap + 21.0, DOWN_RGB),
            (true, false) => put(fb, &format!("never a whole bit · overlap {fo:.4}"), 0.0, gap + 21.0, DOWN_RGB),
            (false, false) => put(fb, &format!("overlap {fo:.4}"), 0.0, gap + 21.0, BONE),
            (false, true) => {}
        }
        Overlay { marks: Vec::new(), labels }
    }

    /// Where the sentence on show stands: centred above the whole picture, its block's top as many
    /// lines above the picture's top as the sentence takes in the window's column (counted at a
    /// generous width a letter, so a block never reaches down onto the parts that stand above a ring).
    pub fn say_at(&self, view: &View, beat: usize) -> Option<[f32; 2]> {
        let sentence = story::scene(SCENE).sentences.get(beat)?;
        let lay = Layout::for_view(view);
        let [k, f] = lay.pairs();
        let [_, top] = view.project(lay.world([0.0, k[1].max(f[1]) + PAIR_TOP], 0.0))?;
        let d = view.dpr;
        let story_px = holon_draw::ui::STYLE_PX[holon_draw::ui::STORY as usize] as f64;
        let column = (crate::SAY_WIDE as f64 * d).min(0.88 * view.width);
        let lines = (sentence.len() as f64 * 0.6 * story_px * d / column).ceil().max(1.0);
        let line_h = (story_px * 1.32 * d).ceil();
        let y = (top - lines * line_h - 22.0 * d).max(crate::SAY_TOP as f64 * d);
        Some([(0.5 * view.width) as f32, y as f32])
    }

    /// The part the sentence on show names, as a ring on the screen: the kept thing, its reader,
    /// its reader again as the needles reach opposite ways, a new reader, and the kept thing whose
    /// own spin is gone. The last sentence names no one part, how the two line up: no ring. Each
    /// ring stays inside the words that stand by its part.
    pub fn spotlight(&self, view: &View, beat: usize) -> Option<[f32; 3]> {
        let lay = Layout::for_view(view);
        let [kt, _, _, kd, _, fd] = places(&lay);
        let (c, r) = match beat {
            0 | 4 => (kt, STICK + 0.04),
            1 | 2 => (kd, KEPT_R + 0.06),
            3 => (fd, FRESH_R + 0.06),
            _ => return None,
        };
        let [x, y] = view.project(lay.world(c, 0.0))?;
        let [x1, y1] = view.project(lay.world([c[0] + r, c[1]], 0.0))?;
        Some([x as f32, y as f32, ((x1 - x).hypot(y1 - y)) as f32])
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn close(a: f64, b: f64, tol: f64, what: &str) {
        assert!((a - b).abs() <= tol, "{what}: got {a}, want {b}");
    }

    #[test]
    fn the_needle_is_the_records_spin_and_the_overlap_is_cos_two_theta() {
        for k in 0..=12 {
            let th = k as f64 * PI / 24.0;
            for a in VALUES {
                let n = needle(th, a);
                close(n[0], 0.0, 1e-15, "x");
                close(n[1], -a * (2.0 * th).sin(), 1e-15, "y");
                close(n[2], (2.0 * th).cos(), 1e-15, "z");
            }
            let o = overlap(record(th, 1.0), record(th, -1.0));
            close(o[0], (2.0 * th).cos(), 1e-15, "record_overlap");
            close(o[1], 0.0, 1e-15, "record_overlap, imaginary");
        }
    }

    #[test]
    fn a_further_read_turns_the_kept_reader_further() {
        // ReadStack.turn_step: turnBy theta a (record theta' a) = record (theta + theta') a
        for (th, th2) in [(0.1, 0.3), (READ_TURN, 2.0 * READ_TURN), (0.7, -0.2)] {
            for a in VALUES {
                let got = turn_by(th, a, record(th2, a));
                let want = record(th + th2, a);
                for i in 0..4 {
                    close(got[i], want[i], 1e-15, "turn_step");
                }
            }
        }
    }

    #[test]
    fn every_frame_gives_the_corner_back() {
        for r in 0..3 {
            let q = frame_turn(r);
            close(q[0], 1.0, 1e-12, "w");
            for x in &q[1..] {
                close(*x, 0.0, 1e-12, "the frame's vector part");
            }
        }
    }
}
