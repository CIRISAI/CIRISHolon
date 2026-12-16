//! Scene 19: a single-beat local relational encounter.
//!
//! Layer 1: integer walk geometry and explicit-state diagram marks.
//! Layer 2: display clock, easing, controls, viewport fit and labels.
//!
//! The closed torus represents cyclic beat order. It is not the
//! spatial trajectory of CubeWalk.pos, whose endpoint is [6,6,6]
//! in half-cells.
//!
//! The return paths and neighbouring polar link are illustrations.
//! No physical return-algebra gate is evaluated by this renderer.

use super::beat::{
    push_ring, AMBER, BONE, PHASE_RGB, SAGE, VARIANT_GLOW, VARIANT_METAL,
};
use super::grid::braid_substeps;

use crate::scenes::micro::{faded, tile};
use crate::story::{self, Chip, Control, Readout};
use crate::view::View;
use crate::{Label, Overlay, Scene};

use holon_draw::ladder::Status;
use holon_draw::{Instance, Kind, Tile, PARAM_FLOOR};

use std::f64::consts::{PI, TAU};

/// The story scene number this rung tells (`story::SCENES`).
pub const SCENE: u8 = 19;

pub const ENCOUNTER_LO: f64 = super::SHARED_TOP;
pub const ENCOUNTER_HI: f64 = super::ENCOUNTER_TOP;
pub const ENCOUNTER_UNIT: i32 = -35;
pub const ENCOUNTER_HOME: f64 = -35.55;

pub const PAIR_A: [usize; 6] = [1, 4, 6, 9, 11, 14];
pub const PAIR_B: [usize; 6] = [2, 3, 7, 8, 12, 13];

pub const HOPS: usize = 15;
pub const CONTACTS: usize = 6;
pub const CONTACT_TURN: f64 = PI / 24.0;

// The two eigenvalues of the opposite-spin block differ by one. The common
// phase cancels, so the exact exchange probability after n hits is sin²(nθ/2).
thread_local! {
    static EXCHANGE: std::cell::Cell<Option<[f64; CONTACTS]>> = const { std::cell::Cell::new(None) };
}

pub fn attach_exchange(values: [f64; CONTACTS]) -> bool {
    let valid = values.iter().enumerate().all(|(i, &p)| {
        let expected = (0.5 * CONTACT_TURN * (i + 1) as f64).sin().powi(2);
        (p - expected).abs() < 1e-13
    });
    EXCHANGE.set(valid.then_some(values));
    valid
}

const PHASE_SECONDS: f64 = 4.0;
/// One complete four-phase automatic presentation cycle on rails.
pub const ENCOUNTER_RUN_S: f64 = 4.0 * PHASE_SECONDS;

const SEGMENTS: usize = 150;

const SOLID_TILE: u64 = 0x5200_1400;
const THIN_TILE: u64 = 0x5200_1401;

type P = [f64; 3];
type Rgb = [u8; 3];

const ZERO: P = [0.0; 3];

/// The drawing is a magnified state-space diagram.
/// No physical scale is inferred from this magnification.
const DIAGRAM_MAG: f64 = 36.0;

// ---------------------------------------------------------------------
// 1. Exact walk, word, and contact geometry.
// ---------------------------------------------------------------------

#[derive(Clone, Copy, Debug, Default, PartialEq, Eq)]
pub enum Pair {
    #[default]
    A,
    B,
}

impl Pair {
    pub const fn schedule(self) -> &'static [usize; CONTACTS] {
        match self {
            Self::A => &PAIR_A,
            Self::B => &PAIR_B,
        }
    }

    pub const fn label(self) -> &'static str {
        match self {
            Self::A => "meet on the edges",
            Self::B => "meet on the faces",
        }
    }

    pub const fn odd(self) -> usize {
        match self {
            Self::A => 1,
            Self::B => 2,
        }
    }

    pub fn contains(self, hop: usize) -> bool {
        self.schedule().contains(&hop)
    }

    pub fn pulses(self, completed: usize) -> usize {
        self.schedule()
            .iter()
            .filter(|&&h| h <= completed.min(HOPS))
            .count()
    }

    pub fn turn(self, completed: usize) -> f64 {
        self.pulses(completed) as f64 * CONTACT_TURN
    }
}

/// One of the sixteen even-parity five-bit words (`Tower.sixteen`, `Whole.charge_sq`).
///
/// Three colour bits `(b0, b1, b2)` with sum `k in 0..=3` and two weak bits `(b3, b4)`
/// with even total parity give `Q = (b0 + b1 + b2) / 3 - b4`, stored as `q6 = 6 Q`
/// so `sum Q^2 = 16/3` exactly.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub struct Word16 {
    pub bits: [u8; 5],
    pub q6: i8,
    pub k: u8,
}

/// All sixteen even-parity five-bit words in canonical order.
pub fn sixteen_words() -> [Word16; 16] {
    let mut out = [Word16 { bits: [0; 5], q6: 0, k: 0 }; 16];
    let mut idx = 0usize;
    for mask in 0u8..32 {
        if mask.count_ones() % 2 == 0 {
            let bits = [
                mask & 1,
                (mask >> 1) & 1,
                (mask >> 2) & 1,
                (mask >> 3) & 1,
                (mask >> 4) & 1,
            ];
            let k = bits[0] + bits[1] + bits[2];
            let q6 = 2 * k as i8 - 6 * bits[4] as i8;
            out[idx] = Word16 { bits, q6, k };
            idx += 1;
        }
    }
    out
}

fn word_colour(w: &Word16) -> Rgb {
    match w.k {
        0 | 3 => BONE,
        1 => {
            if w.bits[0] == 1 {
                PHASE_RGB[0]
            } else if w.bits[1] == 1 {
                PHASE_RGB[1]
            } else {
                PHASE_RGB[2]
            }
        }
        _ => {
            if w.bits[0] == 0 {
                PHASE_RGB[0]
            } else if w.bits[1] == 0 {
                PHASE_RGB[1]
            } else {
                PHASE_RGB[2]
            }
        }
    }
}

/// CubeWalk.pos: forward component, in integer half-cells.
///
/// A frame rotates the axes and executes a,b,c,b,a
/// with lengths 1,1,2,1,1.
pub fn cube_pos(hops: usize) -> [i32; 3] {
    let mut p = [0i32; 3];

    for j in 0..hops.min(HOPS) {
        let frame = (j / 5) as u64;
        let (axis, full) = braid_substeps(frame)[j % 5];
        p[axis] += if full { 2 } else { 1 };
    }

    p
}

/// 0 = corner, 1 = edge middle, 2 = face middle,
/// 3 = body centre.
pub fn odd_count(p: [i32; 3]) -> usize {
    p.iter().filter(|&&x| x.rem_euclid(2) == 1).count()
}

pub fn cell_planck() -> f64 {
    holon_closure::cell_length::cell_in_planck_lengths()
}

pub fn step_planck() -> f64 {
    3.0 * cell_planck()
}

pub fn diagonal_planck() -> f64 {
    3.0_f64.sqrt() * step_planck()
}

pub fn record_overlap(pulses: usize) -> f64 {
    let n = pulses.min(CONTACTS);

    if n == CONTACTS {
        // Exact endpoint supplied by kept_six_twelfths.
        0.0
    } else {
        (2.0 * n as f64 * CONTACT_TURN).cos()
    }
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum EncounterPhase {
    Separate,
    Encounter,
    Closed,
    Scale,
}

impl EncounterPhase {
    pub const fn label(self) -> &'static str {
        match self {
            Self::Separate => "Two paths",
            Self::Encounter => "Meeting",
            Self::Closed => "Shared history",
            Self::Scale => "One larger whole",
        }
    }
}

/// All inputs of the pure marks function.
/// Hop position is measured in hops, not seconds.
#[derive(Clone, Copy, Debug)]
pub struct EncounterState {
    pub phase: EncounterPhase,
    pub pair: Pair,
    pub hop: f64,
    pub join: f64,
    pub orbit: f64,
    pub nesting: f64,
    pub old_ring: bool,
}

impl Default for EncounterState {
    fn default() -> Self {
        Self {
            phase: EncounterPhase::Separate,
            pair: Pair::A,
            hop: 0.0,
            join: 0.0,
            orbit: 0.0,
            nesting: 0.0,
            old_ring: false,
        }
    }
}

impl EncounterState {
    pub fn completed(&self) -> usize {
        self.hop.clamp(0.0, HOPS as f64).floor() as usize
    }

    pub fn pulses(&self) -> usize {
        match self.phase {
            EncounterPhase::Separate => 0,
            EncounterPhase::Encounter => {
                self.pair.pulses(self.completed())
            }
            EncounterPhase::Closed | EncounterPhase::Scale => CONTACTS,
        }
    }

    pub fn turn(&self) -> f64 {
        self.pulses() as f64 * CONTACT_TURN
    }

    pub fn overlap(&self) -> f64 {
        record_overlap(self.pulses())
    }
}

// ---------------------------------------------------------------------
// 2. Diagram geometry. No wall clock or viewport.
// ---------------------------------------------------------------------

fn add(a: P, b: P) -> P {
    [a[0] + b[0], a[1] + b[1], a[2] + b[2]]
}

fn mul(a: P, k: f64) -> P {
    [a[0] * k, a[1] * k, a[2] * k]
}

fn mix(a: P, b: P, u: f64) -> P {
    add(mul(a, 1.0 - u), mul(b, u))
}

fn p32(p: P) -> [f32; 3] {
    [p[0] as f32, p[1] as f32, p[2] as f32]
}

fn rgba(c: Rgb, a: u8) -> [u8; 4] {
    [c[0], c[1], c[2], a]
}

fn sphere(
    out: &mut Vec<Instance>,
    p: P,
    radius: f64,
    c: Rgb,
    alpha: u8,
) {
    let mut m = Instance::new(
        Kind::Sphere,
        p32(p),
        [radius as f32, 0.0, 0.0],
    )
    .colour(rgba(c, alpha));

    m.variant = VARIANT_GLOW;
    out.push(m);
}

fn rod(
    out: &mut Vec<Instance>,
    a: P,
    b: P,
    radius: f64,
    c: Rgb,
    alpha: u8,
    variant: u8,
) {
    if p32(a) == p32(b) {
        return;
    }

    let mut m = Instance::new(
        Kind::Rod,
        p32(a),
        [radius as f32, 0.0, 0.0],
    )
    .colour(rgba(c, alpha));

    m.aux = p32(b);
    m.variant = variant;
    out.push(m);
}

fn line(
    out: &mut Vec<Instance>,
    a: P,
    b: P,
    width: f64,
    c: Rgb,
    alpha: u8,
) {
    if p32(a) == p32(b) {
        return;
    }

    let mut m = Instance::new(
        Kind::Line,
        p32(a),
        [width as f32, 0.0, 0.0],
    )
    .colour(rgba(c, alpha));

    m.aux = p32(b);
    out.push(m);
}

/// Reflected separation profile.
///
/// Within a frame u is measured from 0 to 5 hops.
/// The zero sets are exactly {1,4} and {2,3}.
///
/// The explicit endpoint branch prevents floating-point
/// trigonometric residue from separating a contact.
fn separation(pair: Pair, h: f64) -> f64 {
    let u = h.rem_euclid(5.0);

    let a = match pair {
        Pair::A => 1.0,
        Pair::B => 2.0,
    };

    if u == a || u == 5.0 - a {
        return 0.0;
    }

    let threshold = (TAU * a / 5.0).cos();
    let v = (TAU * u / 5.0).cos() - threshold;

    if v >= 0.0 {
        v / (1.0 - threshold)
    } else {
        v / (1.0 + threshold)
    }
}

/// A three-lobed closed beat diagram.
///
/// `sign` distinguishes the two constituent backbones.
/// The join parameter controls centre separation only.
#[derive(Clone, Copy, Debug)]
struct Loop {
    center: P,
    radius: f64,
    height: f64,
    sign: f64,
    pair: Pair,
}

impl Loop {
    fn backbone(self, h: f64) -> P {
        let h = h.rem_euclid(HOPS as f64);
        let a = TAU * h / HOPS as f64;

        let r = self.radius * (1.0 - 0.145 * (3.0 * a).cos());

        add(
            self.center,
            [
                r * a.cos(),
                r * a.sin(),
                self.sign * self.height * separation(self.pair, h),
            ],
        )
    }

    fn strand(self, h: f64, phase: usize) -> P {
        let h = h.rem_euclid(HOPS as f64);
        let a = TAU * h / HOPS as f64;

        // Four full twists in a beat:
        // +1/3 turn modulo one at each frame boundary.
        let twist = 4.0 * a
            - 0.28 * (3.0 * a).sin()
            + phase as f64 * TAU / 3.0
            + if self.sign < 0.0 { PI } else { 0.0 };

        // Collapse the strand bundle at a scheduled encounter.
        // Both walkers then share the exact same contact point.
        let z = separation(self.pair, h);
        let neck = (z.abs() * 4.0).min(1.0);
        let tube = self.radius * 0.105 * neck;

        let radial = tube * twist.cos();
        let vertical = tube * twist.sin();

        add(
            self.backbone(h),
            [
                radial * a.cos(),
                radial * a.sin(),
                vertical,
            ],
        )
    }
}

/// Six signed turn axes, with edges only between different axes (CubeWalk.lean).
pub(super) fn turn_shell(out: &mut Vec<Instance>, center: P, radius: f64, width: f64, c: Rgb, alpha: u8) {
    let vertex = |i: usize| {
        let mut p = center;
        p[i / 2] += if i % 2 == 0 { radius } else { -radius };
        p
    };
    for i in 0..6 {
        for j in i+1..6 {
            if i / 2 != j / 2 {
                line(out, vertex(i), vertex(j), width, c, alpha);
            }
        }
    }
}

/// A compact version of the encounter braid for the later views. The moving
/// bead carries the beat order; the shell is a diagram, not a spatial bound.
pub(super) fn braid_glyph(out: &mut Vec<Instance>, center: P, radius: f64, time: f64, alpha: u8) {
    let path = Loop { center, radius: 0.73 * radius, height: 0.28 * radius, sign: 1.0, pair: Pair::A };
    let hop = (time / PHASE_SECONDS).rem_euclid(1.0) * HOPS as f64;
    turn_shell(out, center, radius, 0.018 * radius, SAGE, alpha / 2);
    for (phase, colour) in PHASE_RGB.into_iter().enumerate() {
        let mut start = path.strand(0.0, phase);
        for i in 1..=60 {
            let end = path.strand(i as f64 / 4.0, phase);
            rod(out, start, end, 0.026 * radius, colour, alpha, VARIANT_GLOW);
            start = end;
        }
        sphere(out, path.strand(hop, phase), radius * 0.075, BONE, alpha);
    }
    for h in PAIR_A {
        let pulse = (1.0 - (hop - h as f64).abs() / 0.7).max(0.0);
        sphere(out, path.backbone(h as f64), radius * (0.05 + 0.05 * pulse), AMBER, alpha);
    }
}

/// Apply the visual vocabulary after the kernel/referee comparison. A dense
/// cloud retains every site's position, colour, opacity and tag. Only the
/// whole gets a full braid, never hundreds of strands per individual site.
pub(crate) fn pattern_marks(marks: &mut Vec<Instance>, time: f64, whole: bool) {
    let mut reach = 0.0_f64;
    let mut spacing = 0.0_f64;
    for m in marks.iter_mut().filter(|m| m.kind == Kind::Box) {
        let side = m.size[0];
        reach = reach.max(m.pos.map(f64::from).into_iter().map(f64::abs).fold(0.0, f64::max));
        spacing = spacing.max(side as f64);
        m.kind = Kind::Sphere;
        m.size = [side * 0.43, 0.0, 0.0];
        m.variant = VARIANT_GLOW;
    }
    if whole && spacing > 0.0 {
        let radius = (reach * 1.55 + spacing).max(4.0 * spacing);
        braid_glyph(marks, ZERO, radius, time, 150);
    }
}

fn loops(state: &EncounterState) -> [Loop; 2] {
    let joined = state.join.clamp(0.0, 1.0);

    let (center, radius, height, distance) = match state.phase {
        EncounterPhase::Separate => (ZERO, 0.54, 0.16, 0.84),

        EncounterPhase::Encounter => (
            ZERO,
            0.54 + 0.18 * joined,
            0.16 + 0.09 * joined,
            0.84 * (1.0 - joined),
        ),

        EncounterPhase::Closed => {
            // Make room for the neighbour without snapping the joined braid sideways.
            let u = ease(state.orbit / (0.25 * TAU));
            ([-0.42 * u, 0.0, 0.08 * u], 0.72 - 0.20 * u, 0.25 - 0.10 * u, 0.0)
        }

        EncounterPhase::Scale => {
            let u = state.nesting.clamp(0.0, 1.0);

            (
                [-0.42 * (1.0 - u), 0.0, 0.08 * (1.0 - u)],
                0.52 - 0.35 * u,
                0.15 - 0.095 * u,
                0.0,
            )
        }
    };

    [
        Loop {
            center: add(center, [-distance, 0.0, 0.0]),
            radius,
            height,
            sign: 1.0,
            pair: state.pair,
        },
        Loop {
            center: add(center, [distance, 0.0, 0.0]),
            radius,
            height,
            sign: -1.0,
            pair: state.pair,
        },
    ]
}

#[derive(Default)]
pub struct EncounterMarks {
    pub solid: Vec<Instance>,
    pub thin: Vec<Instance>,
}

fn draw_loop(
    out: &mut EncounterMarks,
    lp: Loop,
    state: &EncounterState,
    segments: usize,
    details: bool,
) {
    let radius = 0.027 * lp.radius;

    for (phase, &c) in PHASE_RGB.iter().enumerate() {
        for j in 0..segments {
            let h0 = HOPS as f64 * j as f64 / segments as f64;
            let h1 = HOPS as f64 * (j + 1) as f64 / segments as f64;

            rod(
                &mut out.solid,
                lp.strand(h0, phase),
                lp.strand(h1, phase),
                radius,
                c,
                if lp.sign > 0.0 { 240 } else { 200 },
                if lp.sign > 0.0 {
                    VARIANT_GLOW
                } else {
                    VARIANT_METAL
                },
            );
        }
    }

    if !details {
        return;
    }

    for h in 1..=HOPS {
        let frame = (h - 1) / 5;
        let index = (h - 1) % 5;
        let (axis, _) = braid_substeps(frame as u64)[index];

        let boundary = h % 5 == 0;
        let hit = state.pair.contains(h);
        let joined = state.join >= 1.0;

        // One mark per shared contact is added by draw_contacts.
        if hit && joined && state.phase != EncounterPhase::Separate {
            continue;
        }

        sphere(
            &mut out.solid,
            lp.backbone(h as f64),
            lp.radius * if boundary { 0.067 } else { 0.039 },
            if boundary { BONE } else { PHASE_RGB[axis] },
            if boundary { 235 } else { 175 },
        );
    }

    sphere(
        &mut out.solid,
        lp.backbone(state.hop),
        lp.radius * 0.079,
        BONE,
        255,
    );
}

fn draw_contacts(
    out: &mut EncounterMarks,
    state: &EncounterState,
    lp: Loop,
) {
    if state.phase == EncounterPhase::Separate || state.join < 1.0 {
        return;
    }

    let n = state.pulses();

    for (i, &h) in state.pair.schedule().iter().enumerate() {
        let p = lp.backbone(h as f64);
        let visited = i < n;

        let hot = state.phase == EncounterPhase::Encounter
            && visited
            && (state.hop - h as f64) < 0.65;

        // The growing amber marks encode the exchange amplitude at each hit.
        let gain = EXCHANGE.get().filter(|_| visited).map_or(0.0, |p| p[i].sqrt());
        sphere(
            &mut out.solid,
            p,
            lp.radius * (if hot { 0.108 } else { 0.068 } + 0.12 * gain),
            if hot {
                BONE
            } else if visited {
                AMBER
            } else {
                SAGE
            },
            if visited { 250 } else { 100 },
        );

        // A local event halo, never an imposed external plane.
        if hot {
            push_ring(
                &mut out.thin,
                p32(p),
                (lp.radius * 0.19) as f32,
                (lp.radius * 0.012) as f32,
                rgba(AMBER, 235),
                24,
            );
        }
    }
}

/// The actual integer forward path, placed beside the torus
/// during the encounter. The three cubes are consecutive cells.
fn walk_point(h: usize) -> P {
    let p = cube_pos(h);

    [
        -1.34 + 0.075 * p[0] as f64,
        -0.22 + 0.075 * p[1] as f64,
        -0.22 + 0.075 * p[2] as f64,
    ]
}

fn draw_walk_inset(
    out: &mut EncounterMarks,
    state: &EncounterState,
) {
    // Mark the 3 frame-start vertices of the 15-hop zigzag (no cubes).
    for frame in 0..=3 {
        let p = walk_point(frame * 5);
        sphere(
            &mut out.solid,
            p,
            0.022,
            BONE,
            190,
        );
    }

    for h in 1..=HOPS {
        let p = walk_point(h);
        let (axis, _) = braid_substeps(((h - 1) / 5) as u64)[(h - 1) % 5];

        line(
            &mut out.thin,
            walk_point(h - 1),
            p,
            0.006,
            PHASE_RGB[axis],
            225,
        );

        if state.pair.contains(h) {
            let visited = h <= state.completed();

            sphere(
                &mut out.solid,
                p,
                0.019,
                if visited { AMBER } else { SAGE },
                if visited { 255 } else { 125 },
            );
        }
    }
}

fn word_position(center: P, index: usize, q6: i8, orbit: f64) -> P {
    let a = TAU * index as f64 / 16.0 + orbit;
    let r = 0.91;

    add(
        center,
        [
            r * a.cos(),
            r * a.sin(),
            0.035 * q6 as f64,
        ],
    )
}

fn draw_words(
    out: &mut EncounterMarks,
    center: P,
    orbit: f64,
) {
    let words = sixteen_words();

    for (i, w) in words.iter().enumerate() {
        let p = word_position(center, i, w.q6, orbit);
        let active = i == 15;
        let c = word_colour(w);

        sphere(
            &mut out.solid,
            p,
            if active { 0.048 } else { 0.028 },
            if active { BONE } else { c },
            if active { 255 } else { 215 },
        );

        if active {
            let a = TAU * i as f64 / 16.0 + orbit;

            let rim = add(
                center,
                [0.60 * a.cos(), 0.60 * a.sin(), 0.0],
            );

            line(&mut out.thin, rim, p, 0.004, AMBER, 175);
        }
    }
}

fn copy_nodes(center: P) -> [P; 3] {
    [
        add(center, [-0.35, 0.0, -0.48]),
        add(center, [0.0, 0.0, -0.48]),
        add(center, [0.35, 0.0, -0.48]),
    ]
}

/// Three copies are established.
/// The dashed transfer paths are the staked gate.
fn draw_returns(
    out: &mut EncounterMarks,
    center: P,
    orbit: f64,
) {
    let nodes = copy_nodes(center);

    for &p in &nodes {
        sphere(&mut out.solid, p, 0.043, SAGE, 240);
    }

    for m in 0..2 {
        let a = nodes[m];
        let b = nodes[m + 1];

        for direction in [-1.0, 1.0] {
            let point = |u: f64| {
                let mut p = mix(a, b, u);
                p[2] += direction * 0.068 * (PI * u).sin();
                p
            };

            for j in (0..16).step_by(2) {
                line(
                    &mut out.thin,
                    point(j as f64 / 16.0),
                    point((j + 1) as f64 / 16.0),
                    0.004,
                    SAGE,
                    155,
                );
            }

            // A moving guide identifies the candidate path.
            // It is not a measured transfer probability.
            let u = (orbit / TAU + m as f64 * 0.5).rem_euclid(1.0);

            let u = if direction > 0.0 { u } else { 1.0 - u };

            sphere(
                &mut out.solid,
                point(u),
                0.016,
                SAGE,
                170,
            );
        }
    }
}

const NEIGHBOUR: P = [1.10, 0.0, 0.08];

fn draw_neighbour(
    out: &mut EncounterMarks,
    state: &EncounterState,
    center: P,
) {
    for sign in [-1.0, 1.0] {
        let lp = Loop {
            center: NEIGHBOUR,
            radius: 0.245,
            height: 0.073,
            sign,
            pair: state.pair,
        };

        draw_loop(out, lp, state, 60, false);
    }

    let a = add(center, [0.58, 0.0, 0.0]);
    let b = add(NEIGHBOUR, [-0.28, 0.0, 0.0]);

    let point = |u: f64| -> P {
        let a0 = TAU * 2.0 * u;
        let radius = 0.047 * (PI * u).sin();

        add(
            mix(a, b, u),
            [
                0.0,
                radius * a0.cos(),
                radius * a0.sin(),
            ],
        )
    };

    for j in 0..32 {
        line(
            &mut out.thin,
            point(j as f64 / 32.0),
            point((j + 1) as f64 / 32.0),
            0.007,
            SAGE,
            220,
        );
    }

    let u = (state.orbit / TAU).rem_euclid(1.0);

    sphere(&mut out.solid, point(u), 0.023, BONE, 230);
}

fn draw_blocks(out: &mut EncounterMarks, nesting: f64) {
    let u = nesting.clamp(0.0, 1.0);
    let side = 0.47;
    let alpha = (115.0 * u) as u8;

    if alpha == 0 {
        return;
    }

    for z in -1..=1 {
        for y in -1..=1 {
            for x in -1..=1 {
                let p = [
                    x as f64 * side,
                    y as f64 * side,
                    z as f64 * side,
                ];

                let core = x == 0 && y == 0 && z == 0;

                // Render each of the 27 nested holons as a luminous node (no cubes),
                // joined to the central core by faint relational filaments.
                sphere(
                    &mut out.thin,
                    p,
                    if core { 0.085 } else { 0.055 },
                    if core { AMBER } else { SAGE },
                    if core {
                        (235.0 * u) as u8
                    } else {
                        (185.0 * u) as u8
                    },
                );

                if !core {
                    line(
                        &mut out.thin,
                        ZERO,
                        p,
                        0.005,
                        SAGE,
                        (55.0 * u) as u8,
                    );
                }
            }
        }
    }

    turn_shell(&mut out.thin, ZERO, 1.5 * side, 0.007, BONE, (175.0 * u) as u8);
}

/// Explicitly non-fundamental comparison geometry.
fn draw_old_ring(out: &mut EncounterMarks, center: P) {
    let center = add(center, [0.0, 0.0, 0.33]);

    push_ring(
        &mut out.thin,
        p32(center),
        0.63,
        0.006,
        rgba(BONE, 145),
        48,
    );

    rod(
        &mut out.solid,
        add(center, [-0.63, 0.0, 0.0]),
        add(center, [-1.04, 0.0, 0.0]),
        0.015,
        BONE,
        155,
        VARIANT_METAL,
    );
}

/// Pure marks: the explicit state determines every emitted mark.
///
/// The integer schedule is separate from the illustrative embedding.
pub fn encounter_marks(state: &EncounterState) -> EncounterMarks {
    let mut out = EncounterMarks {
        solid: Vec::with_capacity(1400),
        thin: Vec::with_capacity(220),
    };

    let pair = loops(state);

    for lp in pair {
        draw_loop(&mut out, lp, state, SEGMENTS, true);
    }

    draw_contacts(&mut out, state, pair[0]);

    match state.phase {
        EncounterPhase::Separate => {}

        EncounterPhase::Encounter => {
            draw_walk_inset(&mut out, state);
        }

        EncounterPhase::Closed => {
            draw_words(&mut out, pair[0].center, state.orbit);
            draw_returns(&mut out, pair[0].center, state.orbit);
            draw_neighbour(&mut out, state, pair[0].center);
        }

        EncounterPhase::Scale => {
            draw_blocks(&mut out, state.nesting);
        }
    }

    if state.old_ring {
        draw_old_ring(&mut out, pair[0].center);
    }

    out
}

// ---------------------------------------------------------------------
// 3. Display/animation layer.
// ---------------------------------------------------------------------

fn ease(u: f64) -> f64 {
    let u = u.clamp(0.0, 1.0);
    u * u * (3.0 - 2.0 * u)
}

/// Control slot values for the primary phase selection.
const PHASE_STOPS: [(&str, f64); 5] = [
    ("Auto", 0.0),
    ("Apart", 1.0),
    ("Meet", 2.0),
    ("Whole", 3.0),
    ("Scale", 4.0),
];

/// Dedicated commands sent by the two supplemental story buttons.
/// They lie outside the phase slider's numerical domain.
pub const TOGGLE_PAIR: f64 = 10.0;
pub const TOGGLE_RING: f64 = 11.0;

#[derive(Default)]
pub struct Encounter {
    elapsed: f64,
    selection: u8,
    pair: Pair,
    old_ring: bool,
}

impl Encounter {
    pub fn new() -> Self {
        Self::default()
    }

    pub fn selected_pair(&self) -> Pair {
        self.pair
    }

    pub fn comparing_old_ring(&self) -> bool {
        self.old_ring
    }

    pub fn toggle_pair(&mut self) {
        self.pair = match self.pair {
            Pair::A => Pair::B,
            Pair::B => Pair::A,
        };
    }

    pub fn toggle_ring(&mut self) {
        self.old_ring = !self.old_ring;
    }

    pub fn state(&self) -> EncounterState {
        let cycle = self.elapsed / PHASE_SECONDS;
        let auto = self.selection == 0;

        let index = if auto {
            (cycle.floor() as usize) % 4
        } else {
            self.selection.saturating_sub(1) as usize
        };

        let phase = match index {
            0 => EncounterPhase::Separate,
            1 => EncounterPhase::Encounter,
            2 => EncounterPhase::Closed,
            _ => EncounterPhase::Scale,
        };

        let u = cycle.fract();

        // In the encounter phase the approach happens before
        // the beat starts. No scheduled contact is counted
        // while the two centres are still apart.
        let join = match phase {
            EncounterPhase::Separate => 0.0,
            EncounterPhase::Encounter => ease(u / 0.12),
            _ => 1.0,
        };

        let beat_u = match phase {
            EncounterPhase::Encounter => ((u - 0.12) / 0.80).clamp(0.0, 1.0),
            _ => u,
        };

        let nesting = if phase == EncounterPhase::Scale {
            ease(u / 0.55)
        } else {
            0.0
        };

        EncounterState {
            phase,
            pair: self.pair,
            hop: HOPS as f64 * beat_u,
            join,
            orbit: TAU * u,
            nesting,
            old_ring: self.old_ring,
        }
    }

    /// The available story API has one slider.
    /// Supplemental tagged buttons dispatch two additional
    /// commands through set_control.
    pub fn controls(&self) -> [Control; 3] {
        [
            Control {
                label: "Which part of the meeting",
                lo: 0.0,
                hi: 4.0,
                value: self.selection as f64,
                log: false,
                stops: PHASE_STOPS.to_vec(),
                button: false,
            },
            Control {
                label: match self.pair {
                    Pair::A => "Edge middles",
                    Pair::B => "Face middles",
                },
                lo: 0.0,
                hi: 1.0,
                value: if self.pair == Pair::B { 1.0 } else { 0.0 },
                log: false,
                stops: vec![
                    ("PAIR_A: Edge Middles (1,4)", 0.0),
                    ("PAIR_B: Face Middles (2,3)", 1.0),
                ],
                button: true,
            },
            Control {
                label: if self.old_ring {
                    "Old external ring"
                } else {
                    "Relational encounter"
                },
                lo: 0.0,
                hi: 1.0,
                value: if self.old_ring { 1.0 } else { 0.0 },
                log: false,
                stops: vec![
                    ("Relational Encounter", 0.0),
                    ("Old External Ring", 1.0),
                ],
                button: true,
            },
        ]
    }

    pub fn marks(&self) -> EncounterMarks {
        encounter_marks(&self.state())
    }

    pub fn marks_at(&self, k: f64) -> EncounterMarks {
        let mut marks = self.marks();
        let scale = k as f32;

        for m in marks.solid.iter_mut().chain(marks.thin.iter_mut()) {
            for axis in 0..3 {
                m.pos[axis] *= scale;
                m.aux[axis] *= scale;
            }

            if m.kind == Kind::Box {
                for size in &mut m.size {
                    *size *= scale;
                }
            } else {
                m.size[0] *= scale;
            }
        }

        marks
    }

    fn output(&self, alpha: f64, k: f64) -> Vec<Tile> {
        let marks = self.marks_at(k);

        let mut a = faded(tile(SOLID_TILE, 0, marks.solid), alpha);
        let mut b = faded(tile(THIN_TILE, 1, marks.thin), alpha);

        a.params[PARAM_FLOOR] = 0.6;
        b.params[PARAM_FLOOR] = 0.6;

        vec![a, b]
    }

    pub fn line_text(&self) -> String {
        let s = self.state();
        let n = s.pulses();

        let signal = match EXCHANGE.get() {
            Some(p) => {
                let probability = if n == 0 { 0.0 } else { p[n - 1] };
                format!("SIMD · exchange {:.2}%", 100.0 * probability)
            }
            None => "geometry only".to_owned(),
        };

        format!(
            "{} · {} · {}/6 contacts · {}",
            s.phase.label(),
            if s.pair == Pair::A { "edges" } else { "faces" },
            n,
            signal,
        )
    }
}

// #TODO Holon: Drive the braid from the spatial two-walker return, including separation and
// overlap. Compare all 24 contact amplitudes with the full walk (M2).
impl Scene for Encounter {
    fn name(&self) -> &'static str {
        "when two patterns meet"
    }

    fn unit(&self) -> i32 {
        ENCOUNTER_UNIT
    }

    fn status(&self) -> Status {
        Status::Illustration
    }

    fn source(&self) -> &'static str {
        "PROVED: CubeWalk.frame_in_cell, beat_three_cells; \
         RelationalEndToEnd.six_pulse_geometry, interior_strata, \
         kept_six_twelfths, relational_closure_witness, \
         cyclic_minimal, polar_link_covariant. \
         DERIVED: cell and beat scale from ClosedGroup.lean. \
         The return diagram does not measure a particle speed. \
         The torus and transfer paths are diagrams."
    }

    fn span(&self) -> (f64, f64) {
        (ENCOUNTER_LO, ENCOUNTER_HI)
    }

    fn cut_below(&self) -> bool {
        true
    }

    fn cut_above(&self) -> bool {
        true
    }

    fn story(&self) -> &'static [u8] {
        &[SCENE]
    }

    fn chips(&self, _z: f64) -> Vec<Chip> {
        story::scene(SCENE).chips.to_vec()
    }

    fn begin(&mut self, _n: u8) {
        *self = Self::new();
    }

    fn advance(&mut self, dt: f64) {
        if dt.is_finite() && dt > 0.0 {
            self.elapsed =
                (self.elapsed + dt.min(0.1)).rem_euclid(ENCOUNTER_RUN_S);
        }
    }

    fn advance_guided(&mut self, _dt: f64, elapsed: f64) {
        // Camera travel and pauses must not consume any of the four opening phases.
        let progress = elapsed / story::reading_hold(SCENE);
        self.elapsed = progress.clamp(0.0, 1.0 - f64::EPSILON) * ENCOUNTER_RUN_S;
    }

    fn pose_at(&self, t: f64) -> Option<(f64, f64)> {
        // Turn off-axis as the outer points appear so the three layers separate.
        let (_, yaw, pitch) = story::scene(SCENE).home;
        let reveal = ease((t / story::reading_hold(SCENE) - 0.73) / 0.24);
        Some((yaw + 0.53 * reveal, pitch - 0.28 * reveal))
    }

    fn control(&self) -> Option<Control> {
        let [phase, _, _] = self.controls();
        Some(phase)
    }

    fn set_control(&mut self, v: f64) {
        if !v.is_finite() {
            return;
        }

        if v == TOGGLE_PAIR {
            self.toggle_pair();
            return;
        }

        if v == TOGGLE_RING {
            self.toggle_ring();
            return;
        }

        let selected = v.round().clamp(0.0, 4.0) as u8;

        if selected != self.selection {
            self.selection = selected;
            self.elapsed = 0.0;
        }
    }

    fn action_line(&self, _z: f64, _width_px: f64) -> Option<String> {
        Some(self.line_text())
    }

    fn readouts(&self, z: f64, width_px: f64) -> Vec<Readout> {
        let s = self.state();
        let mut r = story::view_readouts(z, width_px);

        r.extend([
            Readout {
                label: "cell edge",
                value: cell_planck(),
                unit: "l_P",
                engine_fn: "encounter::cell_planck",
            },
            Readout {
                label: "beat along one axis",
                value: step_planck(),
                unit: "l_P",
                engine_fn: "encounter::step_planck",
            },
            Readout {
                label: "beat body diagonal",
                value: diagonal_planck(),
                unit: "l_P",
                engine_fn: "encounter::diagonal_planck",
            },
            Readout {
                label: "completed hops",
                value: s.completed() as f64,
                unit: "of 15",
                engine_fn: "EncounterState::completed",
            },
            Readout {
                label: "contacts on the kept reader",
                value: s.pulses() as f64,
                unit: "of 6",
                engine_fn: "EncounterState::pulses",
            },
            Readout {
                label: "turn accumulated",
                value: s.turn(),
                unit: "rad",
                engine_fn: "EncounterState::turn",
            },
            Readout {
                label: "overlap of the two records",
                value: s.overlap(),
                unit: "",
                engine_fn: "encounter::record_overlap",
            },
        ]);

        r
    }

    fn overlay(&self, _z: f64, view: &View) -> Overlay {
        let state = self.state();
        let pair = loops(&state);
        let k = DIAGRAM_MAG;

        let d = view.dpr as f32;
        let w = (view.width - view.inset_right).max(1.0) as f32;
        let h = (view.height - view.inset_bottom).max(1.0) as f32;

        let mut labels = Vec::new();
        let mut occupied: Vec<[f32; 4]> = Vec::new();

        // Every label uses the same model-space transform as tiles_in.
        let mut put = |p: P, text: &str, dy: f32, c: Rgb, style: u8| {
            let Some([sx, sy]) = view.project(mul(p, k)) else {
                return;
            };

            let tw = text.chars().count() as f32
                * if style == 1 { 7.5 } else { 6.7 }
                * d;

            let lh = 15.0 * d;
            let pad = 6.0 * d;

            if tw + 2.0 * pad > w || lh + 2.0 * pad > h {
                return;
            }

            let left = (sx as f32 - 0.5 * tw)
                .clamp(pad, (w - tw - pad).max(pad));

            let top = (sy as f32 + dy * d)
                .clamp(pad, (h - lh - pad).max(pad));

            for offset in [
                0.0_f32, 1.0, -1.0, 2.0, -2.0, 3.0, -3.0, 4.0, -4.0,
            ] {
                let y = (top + offset * (lh + 3.0 * d))
                    .clamp(pad, (h - lh - pad).max(pad));

                let rect = [left, y, left + tw, y + lh];

                let overlaps = occupied.iter().any(|r| {
                    rect[0] < r[2]
                        && r[0] < rect[2]
                        && rect[1] < r[3]
                        && r[1] < rect[3]
                });

                if overlaps {
                    continue;
                }

                occupied.push(rect);

                labels.push(Label {
                    text: text.to_owned(),
                    x: left,
                    y,
                    align: -1,
                    style,
                    colour: rgba(c, 235),
                    at: Some([sx as f32, sy as f32]),
                });

                break;
            }
        };

        match state.phase {
            EncounterPhase::Separate => {
                put(pair[0].center, "first pattern", -76.0, BONE, 1);

                put(pair[1].center, "second pattern", -76.0, BONE, 1);

                put(
                    [0.0, 0.0, -0.58],
                    "3 frames · 15 hops · no contacts",
                    18.0,
                    SAGE,
                    0,
                );

                put(
                    [0.0, 0.0, -0.58],
                    "3.330 l_P per axis · 5.77 l_P diagonal",
                    37.0,
                    BONE,
                    0,
                );
            }

            EncounterPhase::Encounter => {
                let n = state.pulses();

                put([0.0, 0.0, 0.72], state.pair.label(), -24.0, SAGE, 1);

                let turn = if n == CONTACTS {
                    "6 x pi/24 = pi/4".to_owned()
                } else {
                    format!("{n} x pi/24")
                };

                put([0.0, 0.0, -0.67], &turn, 20.0, AMBER, 1);

                if n > 0 {
                    let hit = state.pair.schedule()[n - 1];

                    put(
                        pair[0].backbone(hit as f64),
                        &format!("local contact {n} of 6"),
                        -25.0,
                        AMBER,
                        1,
                    );
                }

                put(walk_point(8), "forward path", 24.0, BONE, 0);

                put(
                    [0.0, 0.0, -0.67],
                    "six turns make one mark",
                    40.0,
                    BONE,
                    0,
                );
            }

            EncounterPhase::Closed => {
                let center = pair[0].center;
                let nodes = copy_nodes(center);

                put(
                    add(center, [0.0, 0.0, 0.60]),
                    "what the two share",
                    -28.0,
                    BONE,
                    1,
                );

                let word = sixteen_words()[15];

                put(
                    word_position(center, 15, word.q6, state.orbit),
                    "16 even-parity words",
                    -24.0,
                    AMBER,
                    0,
                );

                put(nodes[1], "three copies", 22.0, SAGE, 1);

                put([0.50, 0.0, 0.08], "shared path", -24.0, SAGE, 1);

                put(NEIGHBOUR, "neighbour", 40.0, BONE, 0);
            }

            EncounterPhase::Scale => {
                put(
                    [0.0, 0.0, 0.85],
                    "27 smaller blocks · one parent",
                    -25.0,
                    BONE,
                    1,
                );

                put(ZERO, "one whole", 24.0, AMBER, 0);

            }
        }

        if state.old_ring {
            put(
                add(pair[0].center, [-0.83, 0.0, 0.33]),
                "old external ring · comparison",
                -25.0,
                BONE,
                0,
            );
        }

        Overlay {
            marks: Vec::new(),
            labels,
        }
    }

    fn tiles(
        &mut self,
        _z: f64,
        _clock: f64,
        alpha: f64,
    ) -> Vec<Tile> {
        self.output(alpha, DIAGRAM_MAG)
    }
}

// ---------------------------------------------------------------------
// 4. Tests.
// ---------------------------------------------------------------------

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn exact_forward_walk() {
        assert_eq!(cube_pos(0), [0, 0, 0]);
        assert_eq!(cube_pos(5), [2, 2, 2]);
        assert_eq!(cube_pos(10), [4, 4, 4]);
        assert_eq!(cube_pos(15), [6, 6, 6]);

        for frame in 0..3 {
            let start = cube_pos(5 * frame);
            let end = cube_pos(5 * frame + 5);

            let odd: Vec<_> = (0..=5)
                .map(|i| odd_count(cube_pos(5 * frame + i)))
                .collect();

            assert_eq!(odd, vec![0, 1, 2, 2, 1, 0]);

            for i in 0..=5 {
                let p = cube_pos(5 * frame + i);
                let q = cube_pos(5 * frame + 5 - i);

                for axis in 0..3 {
                    assert_eq!(
                        p[axis] + q[axis],
                        start[axis] + end[axis]
                    );
                }
            }
        }
    }

    #[test]
    fn exact_pair_coordinates() {
        let expected_a = [
            [1, 0, 0],
            [1, 2, 2],
            [2, 3, 2],
            [4, 3, 4],
            [4, 4, 5],
            [6, 6, 5],
        ];

        let expected_b = [
            [1, 1, 0],
            [1, 1, 2],
            [2, 3, 3],
            [4, 3, 3],
            [5, 4, 5],
            [5, 6, 5],
        ];

        assert_eq!(PAIR_A.map(cube_pos), expected_a);
        assert_eq!(PAIR_B.map(cube_pos), expected_b);

        for pair in [Pair::A, Pair::B] {
            let actual: Vec<_> = (1..=HOPS)
                .filter(|&h| odd_count(cube_pos(h)) == pair.odd())
                .collect();

            assert_eq!(actual.as_slice(), pair.schedule());
        }
    }

    #[test]
    fn exact_turn_budget() {
        for pair in [Pair::A, Pair::B] {
            assert_eq!(pair.pulses(0), 0);
            assert_eq!(pair.pulses(5), 2);
            assert_eq!(pair.pulses(10), 4);
            assert_eq!(pair.pulses(15), 6);

            assert!((pair.turn(5) - PI / 12.0).abs() < 1e-14);
            assert!((pair.turn(15) - PI / 4.0).abs() < 1e-14);

            assert_eq!(record_overlap(0), 1.0);
            assert_eq!(record_overlap(6), 0.0);
        }
    }

    #[test]
    fn exact_sixteen_words_charge_sq() {
        let words = sixteen_words();
        assert_eq!(words.len(), 16);
        for w in &words {
            let parity: u8 = w.bits.iter().sum();
            assert_eq!(parity % 2, 0);
        }
        // sum Q^2 = 16/3, with q6 = 6 Q => sum q6^2 = 36 * 16 / 3 = 192.
        let sum_q6_sq: i32 = words.iter().map(|w| (w.q6 as i32) * (w.q6 as i32)).sum();
        assert_eq!(sum_q6_sq, 192);
    }

    #[test]
    fn closed_diagram_and_exact_contacts() {
        for pair in [Pair::A, Pair::B] {
            let state = EncounterState {
                phase: EncounterPhase::Encounter,
                pair,
                join: 1.0,
                ..EncounterState::default()
            };

            let [a, b] = loops(&state);

            for lp in [a, b] {
                assert_eq!(lp.backbone(0.0), lp.backbone(15.0));

                for phase in 0..3 {
                    assert_eq!(
                        lp.strand(0.0, phase),
                        lp.strand(15.0, phase)
                    );
                }
            }

            for h in 1..=HOPS {
                let x = a.backbone(h as f64);
                let y = b.backbone(h as f64);

                assert_eq!(x == y, pair.contains(h));

                if pair.contains(h) {
                    for phase in 0..3 {
                        assert_eq!(a.strand(h as f64, phase), x);
                        assert_eq!(b.strand(h as f64, phase), x);
                    }
                }
            }
        }
    }

    #[test]
    fn every_phase_has_finite_marks() {
        for phase in [
            EncounterPhase::Separate,
            EncounterPhase::Encounter,
            EncounterPhase::Closed,
            EncounterPhase::Scale,
        ] {
            for pair in [Pair::A, Pair::B] {
                for old_ring in [false, true] {
                    for hop in [0.0, 1.0, 2.5, 7.0, 14.0, 15.0] {
                        let state = EncounterState {
                            phase,
                            pair,
                            old_ring,
                            hop,
                            join: if phase == EncounterPhase::Separate {
                                0.0
                            } else {
                                1.0
                            },
                            orbit: 1.25,
                            nesting: 1.0,
                        };

                        let marks = encounter_marks(&state);

                        assert!(!marks.solid.is_empty());

                        for m in marks.solid.iter().chain(&marks.thin) {
                            assert!(m.pos.iter().all(|x| x.is_finite()));
                            assert!(m.aux.iter().all(|x| x.is_finite()));
                            assert!(m.size.iter().all(|x| x.is_finite()));
                            assert!(m.size[0] > 0.0);
                        }
                    }
                }
            }
        }
    }

    #[test]
    fn spatial_nesting_is_twenty_seven_to_one() {
        let state = EncounterState {
            phase: EncounterPhase::Scale,
            join: 1.0,
            nesting: 1.0,
            ..EncounterState::default()
        };

        let marks = encounter_marks(&state);

        let children = marks
            .thin
            .iter()
            .filter(|m| {
                m.kind == Kind::Sphere
                    && ((m.size[0] - 0.055).abs() < 1e-6 || (m.size[0] - 0.085).abs() < 1e-6)
            })
            .count();

        assert_eq!(children, 27);
    }

    #[test]
    fn phase_and_comparison_controls_are_independent() {
        let mut scene = Encounter::new();

        scene.set_control(2.0);
        assert_eq!(scene.state().phase, EncounterPhase::Encounter);

        scene.set_control(TOGGLE_PAIR);
        assert_eq!(scene.selected_pair(), Pair::B);

        scene.set_control(TOGGLE_RING);
        assert!(scene.comparing_old_ring());

        scene.set_control(3.0);
        assert_eq!(scene.state().phase, EncounterPhase::Closed);
        assert_eq!(scene.selected_pair(), Pair::B);
        assert!(scene.comparing_old_ring());
    }
}
