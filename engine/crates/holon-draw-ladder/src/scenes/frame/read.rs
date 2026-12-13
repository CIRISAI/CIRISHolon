//! Scene 3: what a read does, run live on the engine's own held state.
//!
//! The state is `holon_closure::held_reads::Held`, the instrument of
//! `conformance/omega/RENT_CUT1_RESULTS.md`, at the record's row
//! `rent_run(HalfOffset16, One(Place(0.0)), None, 0.01, 0.01, 0.0)`: 4,096 patterns (modes), each
//! a flavour vector; every beat each is read about one axis (strength `exp(-HREAD)`), turns by the
//! engine's own angle for its momentum, and is pumped back toward the axis by `a = 0.01`. Held, the
//! state settles at `rho = 0.113704892949` and the pump pays 7.873 % of it a beat; with the pump cut
//! it falls to half at beat 41. The scene starts from the settled state (the record's 4,000 held
//! beats, run once, lazily) and steps every pattern a beat at a time with `Held::beat`.
//!
//! The picture, in flavour space about the ball: the ball is how much of the thing there is, which
//! no read changes (`Read.lean`, `count_kept`); the rod is the line the read looks along; the motes
//! are the tips of a spread of the patterns' flavour vectors, each with a thin line to its foot on
//! the rod (what lies across); the bright arrow along the rod is the share the state holds; the
//! marked mote on the rod never turns (the origin mode `k = 0` of the lattice with corners, run in
//! its own one-mode `Held`; `Read.lean` `read_axis`, `conformance/unify/WORD_COST_RESULTS.md`).
//! Between two beats a mote is drawn through the engine's own sub-steps of the beat just run: the
//! read (`held_reads::read_matrix`, its strength split by `Read.lean` `read_read`), the turn
//! (`held_reads::turn_matrix`, the mode's angle from `gvec` and `cum`), then the pump; at the end
//! of the interval it is the engine's state to 1e-12 (`tests/story_read.rs`).
//!
//! On rails the scene cycles through three phases on its own clock: held, let go, held again.

use std::cell::OnceCell;

use super::beat::{push_ring, AMBER, BONE, PHASE_RGB, SAGE, VARIANT_GLOW, VARIANT_METAL};
use crate::scenes::micro::{faded, tile};
use crate::story::{self, Chip, Control, Readout};
use crate::view::View;
use crate::{Label, Overlay, Scene};
use holon_closure::held_reads::{chi_axis, cum, dot3, gvec, mode_m, mv, read_matrix, turn_matrix, Held, Lattice, Place, Pump, Reads, DELTA, HREAD};
use holon_draw::ladder::Status;
use holon_draw::{Instance, Kind, Tile, PARAM_FLOOR};

/// The rung's span: from the counted gap's top to scene 4 (what mass is).
pub const READ_LO: f64 = super::GAP_TOP; // -22.3
pub const READ_HI: f64 = -21.6;
/// `log10` of the scene's unit in metres (`1e-18 m`), matched to `READ_LO..READ_HI`.
pub const READ_UNIT: i32 = -18;

/// The record's lattice, read place and pump strength (RENT-CUT-1's row).
pub const LATTICE: Lattice = Lattice::HalfOffset16;
pub const PLACE: f64 = 0.0;
pub const PUMP_A: f64 = 0.01;
/// The record's held beats before the state is read as settled (`rent_run_groups`).
pub const SETTLE_BEATS: usize = 4000;

/// Beats a second on the scene's clock.
pub const BEATS_PER_S: f64 = 4.0;
/// The three phases on rails, in beats: held, let go, held again. The cycle then starts again from the settled state.
pub const HELD_BEATS: u64 = 20;
pub const LET_GO_BEATS: u64 = 52;
pub const AGAIN_BEATS: u64 = 48;
pub const CYCLE_BEATS: u64 = HELD_BEATS + LET_GO_BEATS + AGAIN_BEATS;

/// How many patterns are drawn, and the stride through the 4,096 that picks them.
pub const DRAWN: usize = 96;
const STRIDE: usize = 43;

/// The picture's sizes, in the scene's unit: flavour vectors are drawn at `FLAVOUR_R` times their length.
const FLAVOUR_R: f64 = 0.34;
const ROD_HALF: f64 = 0.40;
const BALL_R: f32 = 0.016;
/// The arrow's length when the state holds all of its settled share.
const ARROW_L: f64 = 0.22;

/// The scene's settings. `Default` is the record's; each other field is a plant a gate must convict.
#[derive(Clone, Copy, Debug)]
pub struct ReadParams {
    /// The read's strength `h` (the read keeps `exp(-h)` of what lies across).
    pub h: f64,
    /// The pump's strength.
    pub a: f64,
    /// The read axis turned away from the drawn line by this angle (radians, about flavour y).
    pub tilt: f64,
    /// The drawn read multiplies the part along the line by this (1: it keeps it).
    pub along: f64,
    /// The pump stays on when the scene lets go.
    pub pump_in_cut: bool,
    /// Added to the count of beats since the cut (0: the count is the engine's).
    pub count_off: i64,
}

impl Default for ReadParams {
    fn default() -> Self {
        ReadParams { h: HREAD, a: PUMP_A, tilt: 0.0, along: 1.0, pump_in_cut: false, count_off: 0 }
    }
}

/// The phase of the scene.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Phase {
    Held,
    LetGo,
    HeldAgain,
}

/// The settled state and the numbers read from it once.
#[derive(Clone)]
struct Settled {
    held: Held,
    still: Held,
    /// `rho` of the settled state.
    rho: f64,
    /// The rent of one more held beat, as a share of `rho`.
    rent_frac: f64,
}

/// Story scene 3.
pub struct Read {
    p: ReadParams,
    /// The axis the read looks along (the record's `chi_axis`, turned by the plant's tilt).
    n: [f64; 3],
    /// The line the picture draws: the record's axis.
    line: [f64; 3],
    /// The drawn patterns' mode indices and the angle each turns by in a beat.
    drawn: Vec<usize>,
    turn: Vec<f64>,
    settled: OnceCell<Settled>,
    /// The live state (`None` until the scene first steps: the settled state stands for it).
    live: Option<Live>,
    /// The scene's clock, seconds.
    elapsed: f64,
    /// The reader's choice (pump on or off); `None` on rails.
    manual: Option<bool>,
}

#[derive(Clone)]
struct Live {
    held: Held,
    still: Held,
    /// Beats run since the clock started.
    beat: u64,
    /// The drawn patterns (and the still one, last) at the start of the latest beat.
    prev: Vec<[f64; 3]>,
    /// Whether the pump was on in the latest beat, and what it paid (as a share of `rho`).
    pumped: bool,
    paid: f64,
    /// The beat the pump was last cut at (for "let go k beats ago").
    cut_at: Option<u64>,
}

impl Read {
    pub fn new() -> Self {
        Self::with(ReadParams::default())
    }

    pub fn with(p: ReadParams) -> Self {
        let line = chi_axis();
        let n = if p.tilt == 0.0 { line } else { mv(&turn_matrix(p.tilt, std::f64::consts::FRAC_PI_2), line) };
        let l = LATTICE.l();
        let drawn: Vec<usize> = (0..DRAWN).map(|j| (j * STRIDE + 7) % LATTICE.n_modes()).collect();
        // the angle the engine turns each drawn mode by in one beat: the whole beat after the read at place 0
        let turn: Vec<f64> = drawn
            .iter()
            .map(|&i| {
                let g = gvec(LATTICE.k_of(mode_m(i, l)));
                DELTA * (cum(&g, 15.0) - cum(&g, PLACE))
            })
            .collect();
        Read { p, n, line, drawn, turn, settled: OnceCell::new(), live: None, elapsed: 0.0, manual: None }
    }

    fn new_held(&self, lat: Lattice) -> Held {
        let mut w = Held::new(lat, DELTA, self.p.h, Reads::One(Place(PLACE)), None);
        if self.p.tilt != 0.0 {
            w.n = self.n;
        }
        w
    }

    fn settled(&self) -> &Settled {
        self.settled.get_or_init(|| {
            let mut held = self.new_held(LATTICE);
            // the one mode with no momentum: it does not turn
            let mut still = self.new_held(Lattice::Small { l: 1, half: false });
            let pump = Pump::Linear(self.p.a);
            for _ in 0..SETTLE_BEATS {
                held.beat(pump);
                still.beat(pump);
            }
            let rho = held.rho();
            let mut probe = held.clone();
            let rent = probe.beat(pump);
            Settled { held, still, rho, rent_frac: rent / probe.rho() }
        })
    }

    /// The settled `rho` (the record's 0.113704892949).
    pub fn settled_rho(&self) -> f64 {
        self.settled().rho
    }
    /// The settled rent, a share of `rho` a beat (the record's 7.873 %).
    pub fn settled_rent(&self) -> f64 {
        self.settled().rent_frac
    }

    /// The phase at beat `b` on rails, or the reader's choice.
    pub fn phase_at(&self, b: u64) -> Phase {
        if let Some(on) = self.manual {
            return if on { Phase::Held } else { Phase::LetGo };
        }
        let c = b % CYCLE_BEATS;
        if c < HELD_BEATS {
            Phase::Held
        } else if c < HELD_BEATS + LET_GO_BEATS {
            Phase::LetGo
        } else {
            Phase::HeldAgain
        }
    }

    fn pump_on(&self, ph: Phase) -> bool {
        ph != Phase::LetGo || self.p.pump_in_cut
    }

    fn fresh_live(&self) -> Live {
        let s = self.settled();
        let mut prev: Vec<[f64; 3]> = self.drawn.iter().map(|&i| s.held.f[i]).collect();
        prev.push(s.still.f[0]);
        Live { held: s.held.clone(), still: s.still.clone(), beat: 0, prev, pumped: true, paid: s.rent_frac, cut_at: None }
    }

    /// Runs one beat of every pattern (the phase of the beat about to run decides the pump).
    pub fn step_beat(&mut self) {
        if self.live.is_none() {
            self.live = Some(self.fresh_live());
        }
        let b = self.live.as_ref().map_or(0, |l| l.beat);
        // on rails each cycle starts again from the settled state
        if self.manual.is_none() && b > 0 && b % CYCLE_BEATS == 0 {
            let mut f = self.fresh_live();
            f.beat = b;
            self.live = Some(f);
        }
        let on = self.pump_on(self.phase_at(b));
        let pump = if on { Pump::Linear(self.p.a) } else { Pump::Off };
        let drawn = self.drawn.clone();
        let l = self.live.as_mut().expect("live");
        l.prev.clear();
        l.prev.extend(drawn.iter().map(|&i| l.held.f[i]));
        l.prev.push(l.still.f[0]);
        let rent = l.held.beat(pump);
        l.still.beat(pump);
        l.paid = if l.held.rho() != 0.0 { rent / l.held.rho() } else { 0.0 };
        if !on && l.pumped {
            l.cut_at = Some(b);
        }
        l.pumped = on;
        l.beat = b + 1;
    }

    /// Beats run so far.
    pub fn beats(&self) -> u64 {
        self.live.as_ref().map_or(0, |l| l.beat)
    }
    /// The live `rho`.
    pub fn rho(&self) -> f64 {
        self.live.as_ref().map_or_else(|| self.settled().rho, |l| l.held.rho())
    }
    /// The share of the settled state the live state holds.
    pub fn share(&self) -> f64 {
        self.rho() / self.settled().rho
    }
    /// What the pump paid in the latest beat, as a share of `rho` (0 when it was off).
    pub fn paid(&self) -> f64 {
        self.live.as_ref().map_or_else(|| self.settled().rent_frac, |l| if l.pumped { l.paid } else { 0.0 })
    }
    /// Beats since the pump was last cut, while it is off.
    pub fn since_cut(&self) -> Option<u64> {
        self.live.as_ref().filter(|l| !l.pumped).and_then(|l| l.cut_at.map(|c| (l.beat - c).saturating_add_signed(self.p.count_off)))
    }
    /// The phase of the latest beat run.
    pub fn phase(&self) -> Phase {
        self.phase_at(self.beats().saturating_sub(1))
    }
    /// The axis the read looks along, and the line drawn.
    pub fn axis(&self) -> [f64; 3] {
        self.n
    }
    pub fn line(&self) -> [f64; 3] {
        self.line
    }
    /// The drawn patterns' mode indices.
    pub fn drawn(&self) -> &[usize] {
        &self.drawn
    }
    /// The engine's state of the drawn patterns now, and of the one that never turns (last).
    pub fn drawn_state(&self) -> Vec<[f64; 3]> {
        let (h, s) = match &self.live {
            Some(l) => (&l.held, &l.still),
            None => (&self.settled().held, &self.settled().still),
        };
        let mut v: Vec<[f64; 3]> = self.drawn.iter().map(|&i| h.f[i]).collect();
        v.push(s.f[0]);
        v
    }

    /// The drawn read of strength `exp(-h s)` (`s` in 0..1 of the read; `read_read` composes the parts).
    pub fn read_step(&self, f: [f64; 3], s: f64) -> [f64; 3] {
        let e = (-self.p.h * s).exp();
        let mut r = mv(&read_matrix(self.n, e), f);
        if self.p.along != 1.0 {
            let d = dot3(self.n, r);
            for q in 0..3 {
                r[q] += (self.p.along - 1.0) * d * self.n[q];
            }
        }
        r
    }

    /// Pattern `j` of the drawn ones (`DRAWN` is the one that never turns), `u` of the way through
    /// the latest beat (0 its start, 1 its end): the read, the turn, then the pump.
    pub fn mote_at(&self, j: usize, u: f64) -> [f64; 3] {
        let f0 = match &self.live {
            Some(l) => l.prev[j],
            None => self.drawn_state()[j],
        };
        if self.live.is_none() {
            return f0;
        }
        let theta = if j < DRAWN { self.turn[j] } else { 0.0 };
        let pumped = self.live.as_ref().map_or(true, |l| l.pumped);
        let a = if pumped { self.p.a } else { 0.0 };
        let (r1, r2) = (0.30, 0.85);
        if u < r1 {
            return self.read_step(f0, u / r1);
        }
        let fr = self.read_step(f0, 1.0);
        let s = ((u - r1) / (r2 - r1)).min(1.0);
        let ft = mv(&turn_matrix(theta * s, 0.0), fr);
        if u < r2 {
            return ft;
        }
        let s = ((u - r2) / (1.0 - r2)).min(1.0);
        let mut f = ft;
        for q in 0..3 {
            f[q] += a * s * (self.n[q] - ft[q]);
        }
        f
    }

    /// How far the picture is through the latest beat run: beat `b` is run when the clock reaches
    /// `b / BEATS_PER_S`, and is drawn through its sub-steps until the next one is run.
    fn beat_fraction(&self) -> f64 {
        let b = self.beats() as f64;
        if b == 0.0 {
            return 1.0;
        }
        (self.elapsed * BEATS_PER_S - b).clamp(0.0, 1.0)
    }

    /// The live line: the beat, the phase and the share, all read from the one state after its latest beat.
    pub fn line_text(&self) -> String {
        let b = self.beats();
        let pct = |x: f64| format!("{:.0}%", 100.0 * x);
        match (self.phase(), self.since_cut()) {
            (_, Some(k)) => format!("Beat {b} · let go {k} beat{} ago · {} is left, nothing is paid", if k == 1 { "" } else { "s" }, pct(self.share())),
            (Phase::HeldAgain, None) => format!("Beat {b} · held again · {} held · {:.1}% paid this beat", pct(self.share()), 100.0 * self.paid()),
            _ => format!("Beat {b} · held · {} held · {:.1}% paid this beat", pct(self.share()), 100.0 * self.paid()),
        }
    }

    fn at(&self, v: [f64; 3], r: f64) -> [f32; 3] {
        [(r * v[0]) as f32, (r * v[1]) as f32, (r * v[2]) as f32]
    }

    /// The picture's scale in a window: 1 where the whole drawn rod (and the words at its ends)
    /// fits the free part of the window about the origin, less where it does not (a phone).
    /// The picture is of flavour vectors, which have no size in metres, so this moves no number.
    pub fn fit(&self, view: &View) -> f64 {
        let d = view.dpr;
        let Some(o) = view.project([0.0; 3]) else { return 1.0 };
        let (mut dx, mut dy) = (0.0f64, 0.0f64);
        for sx in [-1.0, 1.0] {
            for sy in [-1.0, 1.0] {
                for sz in [-1.0, 1.0] {
                    if let Some(p) = view.project([sx * FLAVOUR_R, sy * FLAVOUR_R, sz * FLAVOUR_R]) {
                        dx = dx.max((p[0] - o[0]).abs());
                        dy = dy.max((p[1] - o[1]).abs());
                    }
                }
            }
            let e = self.at(self.line, sx * ROD_HALF);
            if let Some(p) = view.project([e[0] as f64, e[1] as f64, e[2] as f64]) {
                dx = dx.max((p[0] - o[0]).abs());
                dy = dy.max((p[1] - o[1]).abs());
            }
        }
        let half_w = 0.5 * (view.width - view.inset_right) - 16.0 * d;
        let half_h = 0.5 * (view.height - view.inset_bottom) - 34.0 * d;
        let k = (half_w / dx.max(1e-9)).min(half_h / dy.max(1e-9));
        k.clamp(0.05, 2.0)
    }

    /// Every mark of the picture at the scene's clock and scale `k`: a pure function of the state, the clock and the scale.
    pub fn marks_at(&self, k: f64) -> (Vec<Instance>, Vec<Instance>) {
        let (mut a, mut b) = self.marks();
        let k = k as f32;
        for m in a.iter_mut().chain(b.iter_mut()) {
            for q in 0..3 {
                m.pos[q] *= k;
                m.aux[q] *= k;
            }
            m.size[0] *= k;
        }
        (a, b)
    }

    /// Every mark of the picture at the scene's clock, at scale 1.
    pub fn marks(&self) -> (Vec<Instance>, Vec<Instance>) {
        let u = self.beat_fraction();
        let ln = self.line;
        let mut solid: Vec<Instance> = Vec::with_capacity(DRAWN + 140);
        let mut thin: Vec<Instance> = Vec::with_capacity(DRAWN + 260);
        let fading = self.live.as_ref().is_some_and(|l| !l.pumped);
        let share = self.share().clamp(0.0, 1.5);
        let rgb = if fading { PHASE_RGB[2] } else { SAGE };

        // Orthonormal basis (e1, e2, ln) aligned with the read axis `ln`.
        let up = if ln[2].abs() < 0.9 { [0.0, 0.0, 1.0] } else { [1.0, 0.0, 0.0] };
        let cross = |a: [f64; 3], b: [f64; 3]| -> [f64; 3] {
            [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
        };
        let norm = |a: [f64; 3]| -> [f64; 3] {
            let l = dot3(a, a).sqrt().max(1e-12);
            [a[0] / l, a[1] / l, a[2] / l]
        };
        let e1 = norm(cross(up, ln));
        let e2 = norm(cross(ln, e1));
        let pt = |z_ax: f64, rad: f64, ang: f64| -> [f32; 3] {
            let (sn, cs) = ang.sin_cos();
            let v = [
                z_ax * ln[0] + rad * (cs * e1[0] + sn * e2[0]),
                z_ax * ln[1] + rad * (cs * e1[1] + sn * e2[1]),
                z_ax * ln[2] + rad * (cs * e1[2] + sn * e2[2]),
            ];
            [v[0] as f32, v[1] as f32, v[2] as f32]
        };

        // 1. Subtle outer flavour-sphere boundary rings (reference sphere of radius FLAVOUR_R).
        let ref_col = [138, 178, 214, 34];
        const REF_SEG: usize = 36;
        for k in 0..REF_SEG {
            let a0 = k as f64 * std::f64::consts::TAU / REF_SEG as f64;
            let a1 = (k + 1) as f64 * std::f64::consts::TAU / REF_SEG as f64;
            let mut eq = Instance::new(Kind::Line, pt(0.0, FLAVOUR_R, a0), [0.0010, 0.0, 0.0]).colour(ref_col);
            eq.aux = pt(0.0, FLAVOUR_R, a1);
            thin.push(eq);
        }

        // 2. Faceted 3D trapezohedral surface cage aligned with the read axis:
        //    two staggered octagonal rings at ±z_mid plus poles at ±FLAVOUR_R form 16 crisp
        //    trapezoidal / kite-like facets whose transverse waist contracts live as the read
        //    squeezes off-axis weight toward the line.
        const SIDES: usize = 8;
        let read_squeeze = if u < 0.30 { 1.0 - 0.14 * (u / 0.30) } else { 0.86 + 0.14 * ((u - 0.30) / 0.70) };
        let waist = FLAVOUR_R * (0.26 + 0.66 * share.clamp(0.0, 1.0)) * read_squeeze;
        let cap_r = waist * 0.44;
        let z_mid = FLAVOUR_R * 0.36;
        let z_cap = FLAVOUR_R * 0.78;
        let pole_hi = self.at(ln, FLAVOUR_R);
        let pole_lo = self.at(ln, -FLAVOUR_R);
        let half_step = std::f64::consts::PI / SIDES as f64;
        let rib_col = [rgb[0], rgb[1], rgb[2], if fading { 85 } else { 115 }];
        let ring_col = [rgb[0], rgb[1], rgb[2], if fading { 62 } else { 90 }];
        let diag_col = [BONE[0], BONE[1], BONE[2], 42];
        for k in 0..SIDES {
            let a0 = k as f64 * std::f64::consts::TAU / SIDES as f64;
            let a1 = (k + 1) as f64 * std::f64::consts::TAU / SIDES as f64;
            let b0 = a0 + half_step;
            let b1 = a1 + half_step;

            let hi_cap0 = pt(z_cap, cap_r, a0);
            let hi_cap1 = pt(z_cap, cap_r, a1);
            let hi_mid0 = pt(z_mid, waist, a0);
            let hi_mid1 = pt(z_mid, waist, a1);
            let lo_mid0 = pt(-z_mid, waist, b0);
            let lo_mid1 = pt(-z_mid, waist, b1);
            let lo_cap0 = pt(-z_cap, cap_r, b0);
            let lo_cap1 = pt(-z_cap, cap_r, b1);

            // Trapezoidal facet rings (upper cap, upper waist, lower waist, lower cap)
            for (p, q) in [(hi_cap0, hi_cap1), (hi_mid0, hi_mid1), (lo_mid0, lo_mid1), (lo_cap0, lo_cap1)] {
                let mut l = Instance::new(Kind::Line, p, [0.0014, 0.0, 0.0]).colour(ring_col);
                l.aux = q;
                thin.push(l);
            }
            // Trapezoidal meridian ribs from poles through caps and staggered waist
            for (p, q) in [(pole_hi, hi_cap0), (hi_cap0, hi_mid0), (lo_mid0, lo_cap0), (lo_cap0, pole_lo)] {
                let mut r = Instance::new(Kind::Rod, p, [0.0016, 0.0, 0.0]).colour(rib_col);
                r.aux = q;
                r.variant = VARIANT_GLOW;
                solid.push(r);
            }
            // Staggered trapezohedron zigzag belt connecting upper and lower waist rings
            for (p, q) in [(hi_mid0, lo_mid0), (lo_mid0, hi_mid1)] {
                let mut r = Instance::new(Kind::Rod, p, [0.0018, 0.0, 0.0]).colour(rib_col);
                r.aux = q;
                r.variant = VARIANT_GLOW;
                solid.push(r);
            }
            // Subtle inner diagonal struts across each trapezoidal face
            let mut d1 = Instance::new(Kind::Line, hi_cap0, [0.0008, 0.0, 0.0]).colour(diag_col);
            d1.aux = hi_mid1;
            thin.push(d1);
            let mut d2 = Instance::new(Kind::Line, lo_mid0, [0.0008, 0.0, 0.0]).colour(diag_col);
            d2.aux = lo_cap1;
            thin.push(d2);
            // Vertex nodes on the waist rings
            let mut vh = Instance::new(Kind::Sphere, hi_mid0, [0.0042; 3]).colour([BONE[0], BONE[1], BONE[2], 140]);
            vh.variant = VARIANT_METAL;
            solid.push(vh);
            let mut vl = Instance::new(Kind::Sphere, lo_mid0, [0.0042; 3]).colour([BONE[0], BONE[1], BONE[2], 140]);
            vl.variant = VARIANT_METAL;
            solid.push(vl);
        }

        // 3. Scanning read-plane ring that pulses along the axis during the read sub-step (u < 0.30).
        if u < 0.30 {
            let sweep = u / 0.30;
            let flash = (1.0 - (2.0 * sweep - 1.0).abs()).max(0.0);
            let r_scan = waist * (1.05 - 0.35 * sweep);
            let z_scan = FLAVOUR_R * (0.65 - 1.30 * sweep);
            let scan_col = [AMBER[0], AMBER[1], AMBER[2], (190.0 * flash) as u8];
            for k in 0..24 {
                let a0 = k as f64 * std::f64::consts::TAU / 24.0;
                let a1 = (k + 1) as f64 * std::f64::consts::TAU / 24.0;
                let mut seg = Instance::new(Kind::Rod, pt(z_scan, r_scan, a0), [0.0022, 0.0, 0.0]).colour(scan_col);
                seg.aux = pt(z_scan, r_scan, a1);
                seg.variant = VARIANT_GLOW;
                solid.push(seg);
            }
        }

        // 4. The ball: how much of the thing there is (no read changes it) — layered glass core.
        let mut ball = Instance::new(Kind::Sphere, [0.0; 3], [BALL_R, 0.0, 0.0]).colour([BONE[0], BONE[1], BONE[2], 195]);
        ball.variant = VARIANT_METAL;
        solid.push(ball);
        let mut halo = Instance::new(Kind::Sphere, [0.0; 3], [BALL_R * 1.75, 0.0, 0.0]).colour([BONE[0], BONE[1], BONE[2], 48]);
        halo.variant = VARIANT_GLOW;
        solid.push(halo);

        // 5. The rod: the line the read looks along, with glowing core and end-caps.
        let mut rod = Instance::new(Kind::Rod, self.at(ln, -ROD_HALF), [0.0038, 0.0, 0.0]).colour([BONE[0], BONE[1], BONE[2], 215]);
        rod.aux = self.at(ln, ROD_HALF);
        rod.variant = VARIANT_METAL;
        solid.push(rod);
        for end in [-ROD_HALF, ROD_HALF] {
            let mut cap = Instance::new(Kind::Sphere, self.at(ln, end), [0.0065; 3]).colour([BONE[0], BONE[1], BONE[2], 185]);
            cap.variant = VARIANT_GLOW;
            solid.push(cap);
        }

        // 6. The arrow: the share the state holds, along the line.
        let tip = self.at(ln, ARROW_L * share);
        let mut arrow = Instance::new(Kind::Rod, [0.0; 3], [0.0052, 0.0, 0.0]).colour([AMBER[0], AMBER[1], AMBER[2], 255]);
        arrow.aux = tip;
        arrow.variant = VARIANT_GLOW;
        solid.push(arrow);
        let mut head = Instance::new(Kind::Sphere, tip, [0.0105, 0.0, 0.0]).colour([AMBER[0], AMBER[1], AMBER[2], 255]);
        head.variant = VARIANT_GLOW;
        solid.push(head);

        // 7. The motes: the drawn patterns' flavour tips, and a thin line from each to its foot on the line.
        for j in 0..DRAWN {
            let f = self.mote_at(j, u);
            let p = self.at(f, FLAVOUR_R);
            let foot = self.at(ln, FLAVOUR_R * dot3(ln, f));
            let mut m = Instance::new(Kind::Sphere, p, [0.0062, 0.0, 0.0]).colour([rgb[0], rgb[1], rgb[2], 240]);
            m.variant = VARIANT_GLOW;
            solid.push(m);
            let mut across = Instance::new(Kind::Line, p, [0.0010, 0.0, 0.0]).colour([rgb[0], rgb[1], rgb[2], 95]);
            across.aux = foot;
            thin.push(across);
        }

        // 8. The one that never turns: on the line, marked with a ring.
        let still = self.at(self.mote_at(DRAWN, u), FLAVOUR_R);
        let mut s = Instance::new(Kind::Sphere, still, [0.013, 0.0, 0.0]).colour([PHASE_RGB[0][0], PHASE_RGB[0][1], PHASE_RGB[0][2], 255]);
        s.variant = VARIANT_GLOW;
        solid.push(s);
        push_ring(&mut thin, still, 0.026, 0.0032, [AMBER[0], AMBER[1], AMBER[2], 230], 24);
        (solid, thin)
    }
}

impl Default for Read {
    fn default() -> Self {
        Self::new()
    }
}

impl Scene for Read {
    fn name(&self) -> &'static str {
        "what a read does"
    }
    fn unit(&self) -> i32 {
        READ_UNIT
    }
    fn status(&self) -> Status {
        Status::Simulated
    }
    fn source(&self) -> &'static str {
        "The engine's own held state (holon_closure::held_reads::Held, RENT-CUT-1's row): 4,096 patterns read about one axis, turned and pumped each beat; held it settles at 0.113704892949 and pays 7.873 % a beat; cut, it falls to half at beat 41."
    }
    fn span(&self) -> (f64, f64) {
        (READ_LO, READ_HI)
    }
    fn cut_below(&self) -> bool {
        true
    }
    fn cut_above(&self) -> bool {
        true
    }
    fn advance(&mut self, dt: f64) {
        self.elapsed += dt.clamp(0.0, 0.1);
        let target = (self.elapsed * BEATS_PER_S).floor() as u64;
        while self.beats() < target {
            self.step_beat();
        }
    }
    fn begin(&mut self, _n: u8) {
        self.elapsed = 0.0;
        self.manual = None;
        self.live = None;
    }
    fn story(&self) -> &'static [u8] {
        &[3]
    }
    fn chips(&self, _z: f64) -> Vec<Chip> {
        story::scene(3).chips.to_vec()
    }
    fn readouts(&self, z: f64, width_px: f64) -> Vec<Readout> {
        let mut r = story::view_readouts(z, width_px);
        r.push(Readout { label: "the share still held", value: self.share(), unit: "of the held state", engine_fn: "held_reads::Held::rho" });
        r.push(Readout { label: "the share paid this beat", value: self.paid(), unit: "of the state", engine_fn: "held_reads::Held::beat" });
        r.push(Readout { label: "the held state", value: self.settled_rho(), unit: "", engine_fn: "held_reads::Held::rho" });
        r
    }
    fn control(&self) -> Option<Control> {
        let on = self.pump_on(self.phase()) as u8 as f64;
        Some(Control { label: story::scene(3).control.unwrap_or("Hold it or let it go"), lo: 0.0, hi: 1.0, value: on, log: false, stops: Vec::new(), button: true })
    }
    /// The button: at or above a half the pump is on, below it is off.
    fn set_control(&mut self, v: f64) {
        self.manual = Some(v >= 0.5);
    }
    fn action_line(&self, _z: f64, _width_px: f64) -> Option<String> {
        Some(self.line_text())
    }
    fn overlay(&self, _z: f64, view: &View) -> Overlay {
        let d = view.dpr as f32;
        let k = self.fit(view) as f32;
        let (w, h) = ((view.width - view.inset_right) as f32, (view.height - view.inset_bottom) as f32);
        let proj = |p: [f32; 3]| view.project([(k * p[0]) as f64, (k * p[1]) as f64, (k * p[2]) as f64]).map(|[x, y]| [x as f32, y as f32]);
        let Some([ox, _]) = proj([0.0; 3]) else { return Overlay::default() };
        // one style for every word on the picture: the heading's small capitals
        let style = holon_draw::ui::HEADING;
        let char_w = 0.72 * 11.0 * d;
        let line_h = 15.0 * d;
        let mut labels: Vec<Label> = Vec::new();
        let mut boxes: Vec<[f32; 4]> = Vec::new();
        // `side`: -1 the word ends left of its point, 1 it starts right of it, 0 it is placed by where the point lies
        let mut put = |p: [f32; 3], text: &str, side: i8, dy: f32, c: [u8; 3]| {
            let Some([x, y]) = proj(p) else { return };
            let tw = char_w * text.chars().count() as f32;
            // a word at the picture's edge runs inward
            let (x, align): (f32, i8) = match side {
                -1 => (x - 22.0 * d, 1),
                1 => (x + 14.0 * d, -1),
                _ => (x, if x > ox + 0.25 * tw { 1 } else if x < ox - 0.25 * tw { -1 } else { 0 }),
            };
            let left = |x: f32| match align {
                1 => x - tw,
                0 => x - 0.5 * tw,
                _ => x,
            };
            let mut lx = left(x).clamp(4.0 * d, (w - 4.0 * d - tw).max(4.0 * d));
            let mut ty = (y + dy * d).clamp(4.0 * d, h - line_h - 4.0 * d);
            // keep clear of the words already placed: step down, then up, a line at a time
            let meets = |b: [f32; 4], q: &[f32; 4]| b[0] < q[2] && q[0] < b[2] && b[1] < q[3] && q[1] < b[3];
            'try_: for step in [0.0f32, 1.0, -1.0, 2.0, -2.0, 3.0, -3.0] {
                let t = (ty + step * (line_h + 2.0 * d)).clamp(4.0 * d, h - line_h - 4.0 * d);
                let bx = [lx, t, lx + tw, t + line_h];
                if !boxes.iter().any(|q| meets(bx, q)) {
                    ty = t;
                    break 'try_;
                }
            }
            lx = lx.max(0.0);
            boxes.push([lx, ty, lx + tw, ty + line_h]);
            labels.push(Label { text: text.into(), x: lx, y: ty, align: -1, style, colour: [c[0], c[1], c[2], 235] });
        };
        let ln = self.line;
        let u = self.beat_fraction();
        let fading = self.live.as_ref().is_some_and(|l| !l.pumped);
        let still = self.at(self.mote_at(DRAWN, u), FLAVOUR_R);
        put(still, "on the line, never turns", 0, -30.0, AMBER);
        put([0.0; 3], "how much there is", 0, 16.0, BONE);
        put(self.at(ln, -ROD_HALF), "the line the read looks along", 0, 12.0, BONE);
        // the arrow's word sits beside its tip, on the side away from the cloud
        put(self.at(ln, ARROW_L * self.share().clamp(0.0, 1.5)), "held", -1, -7.0, AMBER);
        // over the cloud of motes: the tip the farthest from the line, so the word sits on the motes
        let far = (0..DRAWN).map(|j| self.mote_at(j, u)).max_by(|a, b| off(*a, ln).total_cmp(&off(*b, ln))).unwrap_or(ln);
        put(self.at(far, FLAVOUR_R), if fading { "fading" } else { "off the line" }, 0, -28.0, if fading { PHASE_RGB[2] } else { SAGE });
        Overlay { marks: Vec::new(), labels }
    }
    fn tiles_in(&mut self, _z: f64, _clock: f64, alpha: f64, view: &View) -> Vec<Tile> {
        let (solid, thin) = self.marks_at(self.fit(view));
        let mut t1 = faded(tile(611, 0, solid), alpha);
        t1.params[PARAM_FLOOR] = 0.6;
        let mut t2 = faded(tile(612, 1, thin), alpha);
        t2.params[PARAM_FLOOR] = 0.6;
        vec![t1, t2]
    }
    fn tiles(&mut self, _z: f64, _clock: f64, alpha: f64) -> Vec<Tile> {
        let (solid, thin) = self.marks();
        let mut t1 = faded(tile(611, 0, solid), alpha);
        t1.params[PARAM_FLOOR] = 0.6;
        let mut t2 = faded(tile(612, 1, thin), alpha);
        t2.params[PARAM_FLOOR] = 0.6;
        vec![t1, t2]
    }
}

/// How far `f` lies from the line through the origin along the unit vector `n`.
fn off(f: [f64; 3], n: [f64; 3]) -> f64 {
    let d = dot3(f, n);
    let c = [f[0] - d * n[0], f[1] - d * n[1], f[2] - d * n[2]];
    dot3(c, c).sqrt()
}
