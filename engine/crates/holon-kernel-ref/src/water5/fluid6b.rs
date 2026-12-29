//! The water of the pressed sheet (tier S6b): the liquid, ice VI and ice VII over the end of the present walks, the
//! lines where two phases balance, the places where three do, and the sheet's nodes and elements in the `HSHEET05`
//! format that S5p's `p_boot` reads (`engine/kernel/briefs/PHASES.md`, B3).
//!
//! The present water is `fluid5v`'s: steam, ice Ih, and the liquid up to the join, the pressure where the present
//! walks end. No number of water's stands here. The pressed phases' numbers come from readings of walks of the same
//! law (`examples/sheet6b.rs`).
//!
//! **Units.** K, Pa, kg/m³, J/kg, J/kg/K. The zero of energy is the molecules at rest, far from each other.
//!
//! **The arithmetic.** f64 add, sub, mul, div, sqrt and comparisons, and `fluid5v`'s own `ln` and `exp`, so the
//! sheet's bytes are the same on every machine. The file stands on the standard library and on `fluid5v`.
//!
//! | name | function |
//! |---|---|
//! | the liquid over the join, `v` | `v5(p, T) − v_j(T)·(C2(T)·y² + C3(T)·y³)`, `y = ln(1 + (p − p_j)/P0)` |
//! | its `g` | `g5(p, T) − v_j(T)·∫ (C2(T)·y² + C3(T)·y³) dp` |
//! | `C2`, `C3` | polynomials in `T0/T − 1.2`, `C2` of degree 0 to 2 and `C3` of degree 0 or 1, or 0 |
//! | ice VI, ice VII, `v` | `V·(1 + k'·x/K)^(−1/k')`, `V = v0·(1 + a1·θ + a2·θ²)`, `K = k0 + k1·θ` |
//! | their `g` | `h0 + c0·θ + c1·θ²/2 − T·(s0 + (c0 − c1·T_r)·ln(T/T_r) + c1·θ) + ∫ v dp` |
//!
//! `v5` and `g5` are the present function's at its own density under `p`, and `v_j` is its volume at the join. The
//! integrals of the liquid are closed, by `∫ e^y·y^k dy`. An ice counts `θ = T − T_r` and `x = p − p_r` from its own
//! middle ([`MIDDLE`]). The entropy is `−∂g/∂T`, the energy `g + T·s − p·v`.
//!
//! **The liquid's base** is the present function's own isotherm, carried on over the join. `y²`, `y³` and their
//! slopes are 0 at the join, so the volume, its slope, the entropy and the energy pass it with no step. The volume at
//! the join bends with the temperature near the critical point. A base that stands on that volume alone carries the
//! bend to the top, and the heat falls under 0 there. The present isotherm loses the bend as the pressure grows.
//!
//! **Where its density is looked for.** From the join's density upwards, along the branch that rises there. Newton's
//! steps find the one density of the branch that holds the pressure. [`Pressed::rises`] shows at every tenth kelvin
//! how far the isotherm rises and its least slope, and a water whose liquid is asked past a fall is refused.
//!
//! **The sheet.** A row holds its phases in the order of rising pressure by the least `g`: steam, ice Ih, the liquid,
//! ice VI, ice VII, any of the last four missing. An event is a temperature where that order changes. Every event is
//! a row, and the slot that opens or closes there is one node on it.
//!
//! **The cold rows.** The sheet may begin under the present one's coldest row, 200 K. No walk of the liquid or of
//! ices VI and VII stands under 200 K, and the functions are carried on there. No face of the cube's page goes under
//! 205 K. The rows are there so that a read of cold spray stays on the sheet.
use super::fluid5v::{exp, join, ln, pow, root, solve, unfolded, Element, Iso, Laying, Sheet, Water, MOST, NEAR};
use std::collections::HashMap;
use std::rc::Rc;

type Res<T> = Result<T, String>;

/// The pressure that `y` counts in, Pa. Over the sheet `y` runs from 0 to 2.
pub const P0: f64 = 1e9;
/// The middle of `T0/T` over the liquid's rows: `C2` and `C3` count from it.
pub const MID: f64 = 1.2;
/// The pressure that the present function's isotherms are followed to, Pa: over every top that a sheet has.
pub const SEEN: f64 = 8e9;
/// The places that the functions of ice VI and ice VII stand about, K and Pa: the middles of what the walks read.
pub const MIDDLE: [(f64, f64); 2] = [(300.0, 1.5e9), (440.0, 4.5e9)];
/// What an ice's stiffness gains with the pressure where its rows do not say: near what molecular crystals gain.
pub const GAIN: f64 = 5.0;
/// The gains that a crystal has. Rows whose fit leaves them do not give the gain, and it is held.
const GAINS: [f64; 2] = [2.0, 10.0];
/// Two forms whose errors on the rows left out are this near are one as good as the other, and the one of fewer
/// numbers is taken.
const EVEN: f64 = 1.05;
/// The bars on an element's middle: the temperature's, K, the pressure's share, and the least pressure's, Pa.
pub const BAR_T: f64 = 0.24;
pub const BAR_P: f64 = 0.005;
pub const BAR_LOW: f64 = 2e5;

// ------------------------------------------------------------------------------------------- the phases

/// The phases in the order of rising pressure on a row.
#[derive(Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Debug)]
pub enum Phase {
    Steam,
    Ih,
    Liquid,
    Vi,
    Vii,
}
/// The two ices that stand under pressure alone, in the order of [`Pressed::ices`].
pub const ICES: [Phase; 2] = [Phase::Vi, Phase::Vii];

impl Phase {
    /// The reader's number of the phase.
    pub fn code(self) -> i8 {
        match self {
            Phase::Steam => 0,
            Phase::Liquid => 1,
            Phase::Ih => 2,
            Phase::Vi => 4,
            Phase::Vii => 5,
        }
    }
    pub fn name(self) -> &'static str {
        match self {
            Phase::Steam => "steam",
            Phase::Ih => "ice Ih",
            Phase::Liquid => "the liquid",
            Phase::Vi => "ice VI",
            Phase::Vii => "ice VII",
        }
    }
    /// The phase's place among the two ices.
    fn ice(self) -> Option<usize> {
        ICES.iter().position(|&x| x == self)
    }
}

/// A phase at a pressure and a temperature: volume, entropy, energy and Gibbs energy.
#[derive(Clone, Copy, Debug)]
pub struct State {
    pub v: f64,
    pub s: f64,
    pub u: f64,
    pub g: f64,
}

/// An ice under pressure: the numbers of its function about its middle `(t, p)`.
#[derive(Clone, Copy, Debug)]
pub struct Dense {
    pub t: f64,
    pub p: f64,
    pub v0: f64,
    pub a1: f64,
    pub a2: f64,
    pub k0: f64,
    pub k1: f64,
    /// `k'`, the stiffness's gain with the pressure.
    pub gain: f64,
    pub h0: f64,
    pub c0: f64,
    pub c1: f64,
    pub s0: f64,
}

impl Dense {
    /// The state; none where the function holds no volume, far under the ice's middle or where its stiffness is not
    /// over 0.
    pub fn state(&self, p: f64, t: f64) -> Option<State> {
        let (d, x) = (t - self.t, p - self.p);
        let (grown, k) = (1.0 + self.a1 * d + self.a2 * d * d, self.k0 + self.k1 * d);
        let z = 1.0 + self.gain * x / k;
        if !(grown > 0.0 && k > 0.0 && z > 1e-9) {
            return None;
        }
        let (whole, l) = (self.v0 * grown, ln(z));
        let v = whole * exp(-l / self.gain);
        // `∫ v dp`, and its slope with the temperature
        let push = whole * k / (self.gain - 1.0) * (exp(l * (self.gain - 1.0) / self.gain) - 1.0);
        let turn = ((self.a1 + 2.0 * self.a2 * d) / grown + self.k1 / k) * push - v * x * self.k1 / k;
        let warm = (self.c0 - self.c1 * self.t) * ln(t / self.t) + self.c1 * d;
        let s = self.s0 + warm - turn;
        let g = self.h0 + self.c0 * d + 0.5 * self.c1 * d * d - t * (self.s0 + warm) + push;
        Some(State { v, s, u: g + t * s - p * v, g })
    }
}

/// The liquid over the join: `C2` and `C3` by the powers of `T0/T − 1.2`. An empty one is 0.
#[derive(Clone, Debug, Default)]
pub struct Over {
    pub c: [Vec<f64>; 2],
}

/// The whole water: the present one, the join, the sheet's top, the liquid over the join, ice VI and ice VII.
pub struct Pressed {
    pub water: Rc<Water>,
    pub join: f64,
    pub top: f64,
    pub over: Over,
    pub ices: [Option<Dense>; 2],
}

/// The liquid at the join on one row: its density and stiffness, and `v_j·C2` and `v_j·C3` with their slopes with the
/// temperature.
struct Edge {
    rho: f64,
    k: f64,
    a: [f64; 2],
    da: [f64; 2],
}
/// The water at one temperature.
pub struct At<'a> {
    w: &'a Pressed,
    pub t: f64,
    iso: Iso,
    edge: Option<Edge>,
}

/// `∫ e^y·y^k dy` from 0 to `y`, `k` 2 and 3.
fn moments(y: f64) -> [f64; 2] {
    let e = exp(y);
    [((y - 2.0) * y + 2.0) * e - 2.0, (((y - 3.0) * y + 6.0) * y - 6.0) * e + 6.0]
}

/// The dense fluid's density at a pressure, by Newton's steps from the density `first`. `sure` is one on its branch:
/// a step that leaves the branch is cut in half until it stands on it again. None where the branch ends first.
fn dense(iso: &Iso, p: f64, sure: f64, first: f64) -> Option<f64> {
    let (mut r, mut stood) = (first, sure);
    for _ in 0..80 {
        let s = iso.slope(r) * iso.rt;
        if !(s > 0.0) {
            r = 0.5 * (r + stood);
            continue;
        }
        stood = r;
        let d = ((p - iso.p(r)) / s).clamp(-0.1 * r, 0.1 * r);
        r += d;
        if d.abs() <= 1e-12 * r {
            return Some(r);
        }
    }
    None
}

/// The present function's isotherm over the join on a row: its least slope `dp/dρ` up to [`SEEN`], Pa·m³/kg, the
/// density there, and the pressure that it rises to with no fall, 0 where the liquid does not reach the join.
#[derive(Clone, Copy, Debug)]
pub struct Rise {
    pub t: f64,
    pub slope: f64,
    pub rho: f64,
    pub to: f64,
}

impl Pressed {
    pub fn at(&self, t: f64) -> At<'_> {
        let (w, iso) = (&self.water, self.water.fluid.at(t));
        let edge = w.liquid(self.join, t).ok().filter(|&r| t >= w.tc || w.liquid_end(t).is_ok_and(|e| r > e));
        let edge = edge.map(|rho| {
            let (q, v, tau) = (iso.slopes(rho), 1.0 / rho, w.fluid.t0 / t - MID);
            // `C` and its slope with the temperature; `v` grows by its expansion
            let sum = |c: &[f64]| c.iter().rev().fold(0.0, |y, c| y * tau + c);
            let by = -w.fluid.t0 / (t * t);
            let slope = |c: &[f64]| by * (1..c.len()).rev().fold(0.0, |y, j| y * tau + j as f64 * c[j]);
            let a = [0, 1].map(|i| v * sum(&self.over.c[i]));
            let da = [0, 1].map(|i| q.expansion * a[i] + v * slope(&self.over.c[i]));
            Edge { rho, k: q.stiffness, a, da }
        });
        At { w: self, t, iso, edge }
    }
    /// The present function's isotherms over the join at every tenth kelvin, by densities 5 kg/m³ apart.
    pub fn rises(&self, tmin: f64, tmax: f64) -> Vec<Rise> {
        let n = ((tmax - tmin) / 10.0).ceil() as usize;
        let row = |i: usize| {
            let at = self.at(tmin + (tmax - tmin) * i as f64 / n as f64);
            let mut out = Rise { t: at.t, slope: f64::NAN, rho: f64::NAN, to: 0.0 };
            let Some(mut r) = at.edge.as_ref().map(|e| e.rho) else { return out };
            while out.to < SEEN {
                let slope = at.iso.rt * at.iso.slope(r);
                if !(slope >= out.slope) {
                    (out.slope, out.rho) = (slope, r);
                }
                if !(slope > 0.0) {
                    break;
                }
                out.to = at.iso.p(r);
                r += 5.0;
            }
            out
        };
        (0..=n).map(row).collect()
    }
}

/// The present function at a density.
fn own(iso: &Iso, rho: f64) -> State {
    let (u, g, pv) = (iso.u(rho), iso.g(rho), iso.p(rho) / rho);
    State { v: 1.0 / rho, s: (u + pv - g) / iso.t, u, g }
}
/// An ice's line with steam is sought this far under the present one, in `ln p`: a mole's 20 RT is over 30 kJ.
const THINNEST: f64 = 20.0;
/// The gain of the stiffness that a density over the join is first sought with. The steps after it end on the
/// function's own density.
const FIRST: f64 = 6.0;

impl At<'_> {
    /// A phase's state at a pressure; none where its function holds no such phase. Ice Ih's form loses its volume at
    /// its own stiffness, so it stands to the present sheet's top and no further.
    pub fn state(&self, x: Phase, p: f64) -> Option<State> {
        let (w, t) = (&self.w.water, self.t);
        match x {
            Phase::Steam if t >= w.tc => {
                dense(&self.iso, p, w.rc, w.rc).filter(|&r| r <= w.rc).map(|r| own(&self.iso, r))
            }
            Phase::Steam => w.steam(p, t).ok().map(|r| own(&self.iso, r)),
            Phase::Ih if p > w.pmax => None,
            Phase::Ih => {
                let (v, u, g) = (w.ice.volume(p, t), w.ice.u(p, t), w.ice.g(p, t));
                Some(State { v, s: (u + p * v - g) / t, u, g })
            }
            Phase::Liquid if p <= self.w.join => {
                let from = self.edge.as_ref()?.rho;
                let r = dense(&self.iso, p, from, from)?;
                (t < w.tc || r >= w.rc * (1.0 - 1e-9)).then(|| own(&self.iso, r))
            }
            Phase::Liquid => self.over(p),
            Phase::Vi => self.w.ices[0]?.state(p, t),
            Phase::Vii => self.w.ices[1]?.state(p, t),
        }
    }
    /// The liquid by its function over the join. Its base stands at the present function's own density under `p`,
    /// which is looked for over the join's.
    pub fn over(&self, p: f64) -> Option<State> {
        let (e, t, x) = (self.edge.as_ref()?, self.t, p - self.w.join);
        let from = e.rho * exp(ln(1.0 + FIRST * x / e.k) / FIRST);
        let q = own(&self.iso, dense(&self.iso, p, e.rho, from)?);
        let y = ln(1.0 + x / P0);
        let [i2, i3] = moments(y);
        let v = q.v - (e.a[0] + e.a[1] * y) * y * y;
        let g = q.g - P0 * (e.a[0] * i2 + e.a[1] * i3);
        let s = q.s + P0 * (e.da[0] * i2 + e.da[1] * i3);
        (v > 0.0).then(|| State { v, s, u: g + t * s - p * v, g })
    }
    /// The dense phase that stands best at a pressure.
    pub fn best(&self, p: f64) -> Option<(Phase, f64)> {
        let g = |x: Phase| self.state(x, p).map(|q| (x, q.g));
        let all = [Phase::Ih, Phase::Liquid, Phase::Vi, Phase::Vii].into_iter().filter_map(g);
        all.min_by(|a, b| a.1.total_cmp(&b.1))
    }
    /// The pressure and the state where a phase holds a volume, sought from a pressure near it.
    fn at_volume(&self, x: Phase, v: f64, near: f64) -> Option<(f64, State)> {
        let r = 1.0 / v;
        if x == Phase::Steam || x == Phase::Liquid && r <= self.edge.as_ref()?.rho {
            return Some((self.iso.p(r), own(&self.iso, r)));
        }
        let mut p = near;
        for _ in 0..60 {
            let (q, h) = (self.state(x, p)?, 1e-5 * (p + P0));
            let d = (v - q.v) * h / (q.v - self.state(x, p - h)?.v);
            p += d;
            if d.abs() <= 1e-9 * p.abs() {
                return self.state(x, p).map(|q| (p, q));
            }
        }
        None
    }
    /// The pressure where two phases balance, sought from one near it: their `g` part by the difference of the
    /// volumes.
    pub fn balance(&self, a: Phase, b: Phase, near: f64) -> Res<f64> {
        if a == Phase::Steam {
            // beside ice Ih and the liquid steam holds the present line; another ice stands under that line
            let from = self.w.water.dense_from(self.t)?;
            if b.ice().is_none() {
                return Ok(from);
            }
            let f = |l: f64| {
                let g = |x: Phase| self.state(x, exp(l)).map(|q| q.g / self.iso.rt);
                g(a).zip(g(b)).map(|(x, y)| x - y).ok_or(format!("at {} K steam ends beside {}", self.t, b.name()))
            };
            return root("an ice's line with steam", f, ln(from) - THINNEST, ln(from)).map(exp);
        }
        let mut p = near;
        for _ in 0..60 {
            let (Some(x), Some(y)) = (self.state(a, p), self.state(b, p)) else { break };
            let d = ((y.g - x.g) / (x.v - y.v)).clamp(-0.3 * p, 0.3 * p);
            p += d;
            if d.abs() <= 1e-9 * p {
                return Ok(p);
            }
        }
        Err(format!("at {} K {} and {} have no balance near {near} Pa", self.t, a.name(), b.name()))
    }
    /// How far a place `(v, u)` that the sheet reads as this row's temperature and the pressure `p` is from the
    /// phase's own function: K and Pa. `other` is the water on a row near this one.
    fn off(&self, other: &At, x: Phase, [v, u, p]: [f64; 3]) -> Option<[f64; 2]> {
        let (a, b) = (self.at_volume(x, v, p)?, other.at_volume(x, v, p)?);
        self.parted(other.t, (a.0, a.1.u), (b.0, b.1.u), u, p)
    }
    /// The same between two phases at their balance, by the lever's rule.
    fn off_line(&self, other: &At, [a, b]: [Phase; 2], [v, u, p]: [f64; 3]) -> Option<[f64; 2]> {
        let mix = |at: &At| {
            let p = at.balance(a, b, p).ok()?;
            let (x, y) = (at.state(a, p)?, at.state(b, p)?);
            let share = (v - y.v) / (x.v - y.v);
            Some((p, share * x.u + (1.0 - share) * y.u))
        };
        self.parted(other.t, mix(self)?, mix(other)?, u, p)
    }
    /// The step in the temperature that `u` asks for at one volume, and what is left of the pressure after it, from
    /// the pressures and the energies of two rows.
    fn parted(&self, t: f64, a: (f64, f64), b: (f64, f64), u: f64, p: f64) -> Option<[f64; 2]> {
        let d = (u - a.1) * (self.t - t) / (a.1 - b.1);
        Some([d.abs(), (p - a.0 - (a.0 - b.0) / (self.t - t) * d).abs()]).filter(|x| x[0].is_finite())
    }
}
/// The bar on a pressure.
fn bar(p: f64) -> f64 {
    (BAR_P * p).max(BAR_LOW)
}

// ------------------------------------------------------------------------------------------- the fit

/// A reading of a phase under pressure: K, Pa, kg/m³ and, for an ice, J/kg, each value with its error.
#[derive(Clone, Debug)]
pub struct Row {
    pub t: f64,
    pub p: f64,
    pub rho: [f64; 2],
    pub e: Option<[f64; 2]>,
}
/// A place where two phases balance. `dg` is `g` of `a` less `g` of `b`, J/kg, with its error. A balance read as a
/// temperature holds none, and the temperature's error stands for it.
#[derive(Clone, Debug)]
pub struct Tie {
    pub a: Phase,
    pub b: Phase,
    pub t: [f64; 2],
    pub p: f64,
    pub dg: Option<[f64; 2]>,
}
/// All that the walks under pressure read, the two pressures that the pressed part stands between, and the coldest
/// row that its sheet may begin at. With none named that is the present sheet's.
#[derive(Clone, Debug)]
pub struct Walks {
    pub join: f64,
    pub top: f64,
    pub cold: Option<f64>,
    pub liquid: Vec<Row>,
    pub ices: [Vec<Row>; 2],
    pub ties: Vec<Tie>,
}
/// The least errors that a reading weighs by: a density's share, and J/kg for an energy and for a tie. A file's last
/// figure is no nearer.
const LEAST: f64 = 1e-6;
const LEAST_E: f64 = 1.0;

/// A form of the liquid over the join, its error on the rows left out one at a time in the rows' errors, and why it
/// is turned away, empty where it is not.
#[derive(Clone, Debug)]
pub struct Tried {
    pub over: Over,
    pub left_out: f64,
    pub turned: String,
}
impl Tried {
    /// How many numbers the form has.
    pub fn many(&self) -> usize {
        self.over.c[0].len() + self.over.c[1].len()
    }
}
/// Every form of the liquid, the least error of the rows left out first: `C2` of 0 to 3 numbers with `C3` of 0 to 2.
/// The one of no numbers is the present function alone. A form of as many numbers as rows is no form.
pub fn forms(w: &mut Pressed, rows: &[Row]) -> Res<Vec<Tried>> {
    let mut out = vec![];
    w.over = Over::default();
    // each row's `T0/T − 1.2`, `y`, the volume at the join and what the base leaves of the reading, over its error
    let due = rows.iter().filter(|r| r.p > w.join).map(|r| {
        let (at, rho) = (w.at(r.t), r.rho[0]);
        let by = r.rho[1].max(LEAST * rho) / (rho * rho);
        let y = ln(1.0 + (r.p - w.join) / P0);
        Some((w.water.fluid.t0 / r.t - MID, y, 1.0 / at.edge.as_ref()?.rho / by, (at.over(r.p)?.v - 1.0 / rho) / by))
    });
    let due = due.collect::<Option<Vec<_>>>().ok_or("the liquid has no state at one of its rows")?;
    for n in (0..4).flat_map(|a| (0..3).map(move |b| [a, b])) {
        if n[0] + n[1] >= due.len().max(1) {
            continue;
        }
        let line = |&(tau, y, v, d): &(f64, f64, f64, f64)| {
            let c = |k: usize, power: usize| (0..n[k]).map(move |j| v * pow(tau, j) * pow(y, power));
            c(0, 2).chain(c(1, 3)).chain([d]).collect::<Vec<f64>>()
        };
        let (x, left_out) = if due.is_empty() {
            (vec![], f64::NAN)
        } else {
            solve(due.iter().map(line).collect(), vec![], 0.0)
        };
        let c = [x[..n[0]].to_vec(), x[n[0]..].to_vec()];
        out.push(Tried { over: Over { c }, left_out, turned: String::new() });
    }
    out.sort_by(|a, b| a.left_out.total_cmp(&b.left_out));
    Ok(out)
}

/// The numbers of an ice's fit: `h0`, `ln v0`, `a1`, `k0`, `c0`, `a2`, `k1`, `k'` and `c1`.
type Nine = [f64; 9];
/// The names of those that few rows do not give, each by its place in [`Nine`]. The five before them are always
/// fitted.
const HELD: [(usize, &str); 4] = [(5, "a2"), (6, "k1"), (7, "k'"), (8, "c1")];
/// An ice's function, the numbers among the four that its rows give, the error of the rows left out one at a time in
/// the readings' errors, and the error of `h0`.
#[derive(Clone, Debug)]
pub struct Fitted {
    pub ice: Dense,
    pub free: Vec<&'static str>,
    pub left_out: f64,
    pub dh: f64,
}
fn dense_of(q: &Nine, (t, p): (f64, f64)) -> Dense {
    let [h0, l, a1, k0, c0, a2, k1, gain, c1] = *q;
    Dense { t, p, v0: exp(l), a1, a2, k0, k1, gain, h0, c0, c1, s0: 0.0 }
}
/// What an ice's function misses a row by, each reading over its error: the volume, and the energy where it is read.
fn miss(q: &Nine, r: &Row, mid: (f64, f64)) -> Option<[f64; 2]> {
    let s = dense_of(q, mid).state(r.p, r.t).filter(|_| q[7] > 1.0)?;
    let volume = ln(s.v * r.rho[0]) / (r.rho[1] / r.rho[0]).max(LEAST);
    Some([volume, r.e.map_or(0.0, |e| (s.u - e[0]) / e[1].max(LEAST_E))])
}
/// The two rows of the least squares that a reading of an ice makes: the slopes of [`miss`] with the free numbers, by
/// a small step each way, and what is due.
fn lines(q: &Nine, r: &Row, mid: (f64, f64), free: &[usize]) -> Option<[Vec<f64>; 2]> {
    let (m, k0) = (miss(q, r, mid)?, q[3]);
    let steps = [1.0, 1e-6, 1e-6, 1e-5 * k0, 1e-2, 1e-8, 1e-7 * k0, 1e-4, 1e-4];
    let slope = |k: &usize| {
        let at = |h: f64| {
            let mut n = *q;
            n[*k] += h;
            miss(&n, r, mid)
        };
        let (a, b) = (at(-steps[*k])?, at(steps[*k])?);
        Some([0, 1].map(|i| (b[i] - a[i]) / (2.0 * steps[*k])))
    };
    let s: Vec<[f64; 2]> = free.iter().map(slope).collect::<Option<_>>()?;
    Some([0, 1].map(|i| s.iter().map(|s| s[i]).chain([-m[i]]).collect()))
}
/// All the rows of the least squares at the numbers `q`.
fn table(rows: &[&Row], mid: (f64, f64), free: &[usize], q: &Nine) -> Option<Vec<Vec<f64>>> {
    Some(rows.iter().map(|r| lines(q, r, mid, free)).collect::<Option<Vec<_>>>()?.into_iter().flatten().collect())
}
/// The least squares over the numbers that are free, by steps of the function's own slopes, each cut in half until it
/// lowers the sum. The volumes and the energies stand in one sum: an energy under pressure holds `T·∂v/∂T` over the
/// whole of `x`, and gives the growth ten times better than the volumes do.
fn squares(rows: &[&Row], mid: (f64, f64), free: &[usize], mut q: Nine) -> Option<Nine> {
    let one = |q: &Nine, r: &Row| miss(q, r, mid).map(|m| m[0] * m[0] + m[1] * m[1]);
    let size = |q: &Nine| rows.iter().map(|r| one(q, r)).sum::<Option<f64>>();
    let mut now = size(&q)?;
    for _ in 0..60 {
        let step = solve(table(rows, mid, free, &q)?, vec![], 0.0).0;
        let cut = |share: f64| {
            let mut n = q;
            free.iter().zip(&step).for_each(|(&k, s)| n[k] += share * s);
            size(&n).filter(|&y| y < now).map(|y| (n, y))
        };
        let Some((next, y)) = (0..30).map(|k| 1.0 / pow(2.0, k)).find_map(cut) else { break };
        let last = now - y <= 1e-10 * now;
        (q, now) = (next, y);
        if last {
            break;
        }
    }
    Some(q)
}
/// The error of the first number of a fit whose rows each stand over their own error.
fn first_error(rows: &[Vec<f64>]) -> f64 {
    let n = rows[0].len() - 1;
    let moved = |i: usize| {
        let one = |(k, r): (usize, &Vec<f64>)| r[..n].iter().copied().chain([(k == i) as u8 as f64]).collect();
        solve(rows.iter().enumerate().map(one).collect(), vec![], 0.0).0[0]
    };
    (0..rows.len()).map(moved).map(|x| x * x).sum::<f64>().sqrt()
}
/// The forms in the order that they are asked in: of those within [`EVEN`] of the least error the one of the fewest
/// numbers, and so on with the rest. One with no error on rows left out stands last.
fn ranked<T>(mut all: Vec<T>, of: impl Fn(&T) -> (f64, usize)) -> Vec<T> {
    let mut out = vec![];
    while !all.is_empty() {
        let bar = EVEN * all.iter().map(|x| of(x).0).fold(f64::INFINITY, f64::min);
        let near = (0..all.len()).filter(|&k| of(&all[k]).0 <= bar);
        let k = near.min_by(|&a, &b| {
            let (a, b) = (of(&all[a]), of(&all[b]));
            a.1.cmp(&b.1).then(a.0.total_cmp(&b.0))
        });
        out.push(all.remove(k.unwrap_or(0)));
    }
    out
}
/// Every form of an ice's function, by [`ranked`]. The rows give `v0`, `a1`, `k0`, `h0` and `c0` always. `a2`, `k1`
/// and `c1` are 0 and `k'` is [`GAIN`] in the forms that hold them.
pub fn fit_ice(x: Phase, rows: &[Row]) -> Res<Vec<Fitted>> {
    let mid = MIDDLE[x.ice().ok_or("no ice under pressure")?];
    let two = |f: fn(&Row) -> f64, of: &[&Row]| of.iter().any(|r| f(r) != f(of[0]));
    let all: Vec<&Row> = rows.iter().collect();
    let warm: Vec<&Row> = rows.iter().filter(|r| r.e.is_some()).collect();
    if all.len() < 3 || !two(|r| r.t, &all) || !two(|r| r.p, &all) {
        return Err(format!("{}'s volume needs three rows, at two temperatures and at two pressures", x.name()));
    }
    if warm.len() < 2 || !two(|r| r.t, &warm) {
        return Err(format!("{}'s heat needs two energies at two temperatures", x.name()));
    }
    // the first numbers: `ln v` by a line in the temperature and in the pressure
    let line = |r: &&Row| {
        let w = (r.rho[1] / r.rho[0]).max(LEAST);
        vec![1.0 / w, (r.t - mid.0) / w, (mid.1 - r.p) / w, -ln(r.rho[0]) / w]
    };
    let first = solve(all.iter().map(line).collect(), vec![], 0.0).0;
    if !(first[2] > 0.0) {
        return Err(format!("{}'s rows grow with the pressure", x.name()));
    }
    let first = [0.0, first[0], first[1], 1.0 / first[2], 0.0, 0.0, 0.0, GAIN, 0.0];
    let (read, mut out) = (all.len() + warm.len(), vec![]);
    for set in 0..16usize {
        let more: Vec<_> = HELD.iter().enumerate().filter(|(k, _)| set >> k & 1 == 1).map(|(_, x)| *x).collect();
        let free: Vec<usize> = (0..5).chain(more.iter().map(|x| x.0)).collect();
        // a row left out takes two readings with it
        let spare = free.len() + 2 <= read;
        if free.len() > read || set > 0 && !spare {
            continue;
        }
        let Some(q) = squares(&all, mid, &free, first).filter(|q| q[7] >= GAINS[0] && q[7] <= GAINS[1]) else {
            continue;
        };
        let left = |i: usize| {
            let rest: Vec<&Row> = all.iter().enumerate().filter(|x| x.0 != i).map(|x| *x.1).collect();
            miss(&squares(&rest, mid, &free, q)?, all[i], mid).map(|m| m[0] * m[0] + m[1] * m[1])
        };
        let missed = if spare { (0..all.len()).map(left).sum::<Option<f64>>() } else { None };
        let left_out = missed.map_or(f64::NAN, |x| (x / read as f64).sqrt());
        let Some(rows) = table(&all, mid, &free, &q) else { continue };
        let free = more.iter().map(|x| x.1).collect();
        out.push(Fitted { ice: dense_of(&q, mid), free, left_out, dh: first_error(&rows) });
    }
    if out.is_empty() {
        return Err(format!("no form goes through the rows of {}", x.name()));
    }
    Ok(ranked(out, |x| (x.left_out, x.free.len())))
}

/// A refusal of a phase's form, by the phase.
type Turned = (Phase, String);
impl Pressed {
    /// Forms `s0` of each ice, and a shift of its `h0` held by that number's own error, from the ties by least
    /// squares.
    fn tie(&mut self, dh: [f64; 2], ties: &[Tie]) -> Result<(), Turned> {
        // each ice hangs on a phase of the present water, by a tie of its own or by the other ice's
        let mut held = [false; 2];
        for _ in 0..2 {
            for q in ties {
                let on = |x: Phase| x.ice().is_none_or(|k| held[k]);
                let (a, b) = (on(q.a), on(q.b));
                q.a.ice().into_iter().for_each(|k| held[k] |= b);
                q.b.ice().into_iter().for_each(|k| held[k] |= a);
            }
        }
        if let Some(k) = (0..2).find(|&k| self.ices[k].is_some() && !held[k]) {
            return Err((ICES[k], format!("{} has no tie to a phase that stands", ICES[k].name())));
        }
        self.ices.iter_mut().flatten().for_each(|x| x.s0 = 0.0);
        let mine: Vec<usize> = (0..2).filter(|&k| self.ices[k].is_some()).collect();
        if mine.is_empty() {
            return Ok(());
        }
        let mut rows = vec![];
        for q in ties {
            let (t, at) = (q.t[0], self.at(q.t[0]));
            let find = |x: Phase| {
                let why = || (x, format!("{} has no place at its tie, {t} K and {} Pa", x.name(), q.p));
                at.state(x, q.p).ok_or_else(why)
            };
            let (a, b) = (find(q.a)?, find(q.b)?);
            let heat = (a.g + t * a.s) - (b.g + t * b.s);
            let by = q.dg.map_or((heat / t).abs() * q.t[1], |d| d[1]).max(LEAST_E);
            // `g` loses `T s0` and gains the shift
            let one = |k: usize| {
                let on = |x: Phase| if x == ICES[k] { 1.0 } else { 0.0 };
                let side = on(q.a) - on(q.b);
                [-t * side, side]
            };
            let due = q.dg.map_or(0.0, |d| d[0]) - (a.g - b.g);
            rows.push(mine.iter().flat_map(|&k| one(k)).chain([due]).map(|x| x / by).collect::<Vec<f64>>());
        }
        let n = 2 * mine.len();
        let shift = |i: usize| (0..=n).map(|j| if j == 2 * i + 1 { 1.0 / dh[mine[i]] } else { 0.0 }).collect();
        let x = solve(rows, (0..mine.len()).map(shift).collect(), 0.0).0;
        for (i, &k) in mine.iter().enumerate() {
            let ice = self.ices[k].as_mut().unwrap();
            ice.s0 = x[2 * i];
            ice.h0 += x[2 * i + 1];
        }
        Ok(())
    }
    /// Whether the water stands on some rows ([`Pressed::rises`]) from the join to the top: every phase where it is
    /// the stable one, and the liquid within [`RIM`] of that too, loses volume as the pressure grows, and holds both
    /// heats over 0. The liquid's base rises with the density as far as it is asked. No phase comes back over one of
    /// a higher pressure: a form whose liquid does, far colder than its rows, lays no sheet. No ice comes back over
    /// the liquid as the water warms: a form whose ice does, far hotter than its rows, holds more entropy than the
    /// liquid there.
    pub fn sound(&self, rows: &[Rise]) -> Result<(), Turned> {
        let last = ln(1.0 + (self.top - self.join) / P0);
        let mut colder = [Phase::Steam; SOUND + 1];
        for &Rise { t, to, .. } in rows {
            let [at, less, more] = [t, t - 0.5, t + 0.5].map(|t| self.at(t));
            let warm = self.at((t + RIM).min(rows[rows.len() - 1].t));
            let mut under = Phase::Steam;
            for (j, before) in colder.iter_mut().enumerate() {
                let p = self.join + P0 * (exp(last * j as f64 / SOUND as f64) - 1.0);
                let Some((x, _)) = at.best(p) else {
                    return Err((Phase::Liquid, format!("at {t} K and {p} Pa no dense phase has a state")));
                };
                if x < under {
                    // ice Ih has one form, so the phase under it is the one that gives way
                    let why = format!("at {t} K and {p:.4e} Pa {} comes back over {}", x.name(), under.name());
                    return Err((if x == Phase::Ih { under } else { x }, why));
                }
                under = x;
                if *before == Phase::Liquid && x != Phase::Liquid {
                    let why = format!("at {t} K and {p:.4e} Pa {} comes back as the liquid warms", x.name());
                    return Err((x, why));
                }
                *before = x;
                let near = x != Phase::Liquid && warm.best(p).is_some_and(|b| b.0 == Phase::Liquid);
                for x in [Some(x), near.then_some(Phase::Liquid)].into_iter().flatten() {
                    if x == Phase::Liquid && p > to {
                        let why = format!("the present function's isotherm rises to {to:.4e} Pa");
                        return Err((x, format!("at {t} K the liquid is asked at {p:.4e} Pa, and {why}")));
                    }
                    let h = 1e-4 * (p + P0);
                    let places = [less.state(x, p), more.state(x, p), at.state(x, p - h), at.state(x, p + h)];
                    let slopes = || {
                        let [a, b, c, d] = places;
                        let (a, b, by_p) = (a?, b?, (d?.v - c?.v) / (2.0 * h));
                        let (cp, by_t) = (t * (b.s - a.s), b.v - a.v);
                        Some((by_p, cp, cp + t * by_t * by_t / by_p))
                    };
                    match slopes() {
                        Some((by_p, cp, cv)) if by_p < 0.0 && cp > 0.0 && cv > 0.0 => {}
                        Some((by_p, cp, cv)) => {
                            let what = format!("its heats are {cp:.0} and {cv:.0} J/kg/K, its stretch {by_p:.1e}");
                            return Err((x, format!("at {t} K and {p:.4e} Pa {} is unsound: {what}", x.name())));
                        }
                        None => return Err((x, format!("at {t} K and {p:.4e} Pa {} has no state", x.name()))),
                    }
                }
            }
        }
        // a return too thin for these steps is found by the row's own. The forms of an ice are turned away for it
        // before the liquid's
        let x = (0..2).find(|&k| self.ices[k].is_some()).map_or(Phase::Liquid, |k| ICES[k]);
        rows.iter().try_for_each(|q| self.row(q.t).map(|_| ()).map_err(|why| (x, why)))
    }
}
/// The liquid is held sound this many kelvin beyond where it is the stable phase: a flow undercools it so far.
const RIM: f64 = 50.0;
/// The steps of `y` that the soundness is asked at on a row, the same on every row.
const SOUND: usize = 24;

/// A water that stands: its functions, every form of the liquid and the one that is taken, the fits of the two ices,
/// and the present function's isotherms over the join ([`Pressed::rises`]).
pub struct Stood {
    pub water: Pressed,
    pub forms: Vec<Tried>,
    pub taken: usize,
    pub ices: [Option<Fitted>; 2],
    pub rises: Vec<Rise>,
}
/// The whole fit. The liquid's form is the one whose error on the rows left out is the least, of those that are
/// sound, and of the sound ones within [`EVEN`] of it the one of the fewest numbers. An ice's is the first that is
/// sound beside it. With `every` the liquid's other forms are asked too, and each says why it is turned away.
pub fn press(water: &Rc<Water>, walks: &Walks, [tmin, tmax]: [f64; 2], every: bool) -> Res<Stood> {
    let water = water.clone();
    let mut w = Pressed { water, join: walks.join, top: walks.top, over: Over::default(), ices: [None, None] };
    if !(walks.join < walks.top && walks.join <= w.water.pmax && walks.top <= SEEN) {
        let why = "is not under the top and inside the present water, or the top is over 8 GPa";
        return Err(format!("the join, {} Pa, {why}", walks.join));
    }
    let rises = w.rises(tmin, tmax);
    let mut forms = forms(&mut w, &walks.liquid)?;
    let mut ices = [vec![], vec![]];
    for k in (0..2).filter(|&k| !walks.ices[k].is_empty()) {
        ices[k] = fit_ice(ICES[k], &walks.ices[k])?;
    }
    // sets one form of the liquid, and beside it the first form of each ice that is sound
    let mut stand = |form: &mut Tried| -> Option<[usize; 2]> {
        let mut on = [0; 2];
        loop {
            w.over = form.over.clone();
            let its = [0, 1].map(|k| ices[k].get(on[k]));
            w.ices = its.map(|x| x.map(|x: &Fitted| x.ice));
            let one = w.tie(its.map(|x| x.map_or(1.0, |x| x.dh)), &walks.ties).and_then(|_| w.sound(&rises));
            let Err((x, why)) = one else { return Some(on) };
            let last = x.ice().is_none_or(|k| {
                on[k] += 1;
                on[k] >= ices[k].len()
            });
            if last {
                form.turned = why;
                return None;
            }
        }
    };
    let Some(first) = (0..forms.len()).find(|&k| stand(&mut forms[k]).is_some()) else {
        return Err(format!("no form of the liquid is sound; of the best one, {}", forms[0].turned));
    };
    let bar = EVEN * forms[first].left_out;
    let mut even: Vec<usize> = (first + 1..forms.len()).filter(|&k| forms[k].left_out <= bar).collect();
    even.retain(|&k| forms[k].many() < forms[first].many());
    even.sort_by_key(|&k| (forms[k].many(), k));
    let taken = even.into_iter().find(|&k| stand(&mut forms[k]).is_some()).unwrap_or(first);
    if every {
        (first + 1..forms.len()).for_each(|k| {
            stand(&mut forms[k]);
        });
    }
    // the one that is taken stands last
    let on = stand(&mut forms[taken]).ok_or("the form that is taken does not stand twice")?;
    let ices = [0, 1].map(|k| ices[k].get(on[k]).map(|x| Fitted { ice: w.ices[k].unwrap(), ..x.clone() }));
    Ok(Stood { water: w, forms, taken, ices, rises })
}

// ------------------------------------------------------------------------------------------- the rows

/// The steps of a row's pressures, equal in `ln p`, on which its phases are found.
const GRID: usize = 400;

/// Where the order of the phases changes. Between `a` and `c` the phase `b` stands on one side of the temperature
/// alone, and at it the three balance at `p`. With no `c` the line of `a` and `b` leaves by the top there.
#[derive(Clone, Copy, Debug)]
pub struct Event {
    pub t: f64,
    pub p: f64,
    pub a: Phase,
    pub b: Phase,
    pub c: Option<Phase>,
}
/// A row: its temperature, and its phases in the order of rising pressure, each with the two pressures that it stands
/// between. Steam holds its line's twice.
#[derive(Clone, Debug)]
pub struct Rung {
    pub t: f64,
    pub slots: Vec<(Phase, f64, f64)>,
}

impl Pressed {
    /// The phases on a row in the order of rising pressure, each with the pressure where it starts.
    pub fn row(&self, t: f64) -> Res<Vec<(Phase, f64)>> {
        let (at, mut from) = (self.at(t), self.water.dense_from(t)?);
        let mut first = if t < self.water.ice.tm { Phase::Ih } else { Phase::Liquid };
        // an ice that stands better than the present water beside its steam has a line of its own there
        if let Some((x, _)) = at.best(from).filter(|x| t < self.water.tc && x.0.ice().is_some()) {
            (first, from) = (x, at.balance(Phase::Steam, x, from)?);
        }
        let mut out = vec![(Phase::Steam, 0.0), (first, from)];
        let (step, mut lo) = (ln(self.top / from) / GRID as f64, from);
        for i in 1..=GRID {
            let hi = if i == GRID { self.top } else { from * exp(step * i as f64) };
            let now = out[out.len() - 1].0;
            let next = at.best(hi).ok_or(format!("at {t} K and {hi} Pa no dense phase has a state"))?.0;
            if next != now {
                self.cross(&at, (lo, now), (hi, next), &mut out)?;
            }
            lo = hi;
        }
        if let Some(k) = (1..out.len()).find(|&k| out[k].0 <= out[k - 1].0) {
            let ((x, _), (y, p)) = (out[k - 1], out[k]);
            let what = if out[..k].iter().any(|z| z.0 == y) { "comes back" } else { "stands" };
            let what = format!("{} {what} over {}", y.name(), x.name());
            return Err(format!("at {t} K {what} at {p:.4e} Pa: no sheet is laid for that"));
        }
        Ok(out)
    }
    /// The places between two pressures where one phase gives way to the next. A phase that stands better than both
    /// where the two balance lies between them.
    fn cross(&self, at: &At, a: (f64, Phase), b: (f64, Phase), out: &mut Vec<(Phase, f64)>) -> Res<()> {
        let rt = self.water.fluid.rg * at.t;
        // `g` of the first less `g` of the second, over RT; a phase that has no state stands worst
        let less = |p: f64| match (at.state(a.1, p), at.state(b.1, p)) {
            (Some(x), Some(y)) => Ok((x.g - y.g) / rt),
            (None, Some(_)) => Ok(1.0),
            _ => Ok(-1.0),
        };
        let p = root("a line on a row", less, a.0, b.0)?;
        let g = at.state(a.1, p).map_or(f64::INFINITY, |x| x.g - 1e-11 * rt);
        if let Some((c, _)) = at.best(p).filter(|c| c.0 != a.1 && c.0 != b.1 && c.1 < g) {
            self.cross(at, a, (p, c), out)?;
            return self.cross(at, (p, c), b, out);
        }
        if !(less(p)?.abs() < 1e-6) {
            return Err(format!("at {} K {} ends at {p} Pa beside no phase that balances it", at.t, a.1.name()));
        }
        out.push((b.1, p));
        Ok(())
    }
    /// The events between the coldest and the hottest of some rows.
    pub fn events(&self, rows: &[f64]) -> Res<Vec<Event>> {
        let mut out = vec![];
        let seen: Vec<_> = rows.iter().map(|&t| self.row(t).map(|r| (t, r))).collect::<Res<_>>()?;
        for q in seen.windows(2) {
            self.between(&q[0], &q[1], &mut out)?;
        }
        Ok(out)
    }
    /// The events between two rows: the rows are parted until two neighbours differ by one phase.
    fn between(&self, a: &(f64, Vec<(Phase, f64)>), b: &(f64, Vec<(Phase, f64)>), out: &mut Vec<Event>) -> Res<()> {
        let same = |x: &[(Phase, f64)], y: &[(Phase, f64)]| x.iter().map(|q| q.0).eq(y.iter().map(|q| q.0));
        if same(&a.1, &b.1) {
            return Ok(());
        }
        let (long, short) = if a.1.len() > b.1.len() { (&a.1, &b.1) } else { (&b.1, &a.1) };
        let k = (0..long.len()).find(|&k| k >= short.len() || long[k].0 != short[k].0).unwrap();
        if long.len() == short.len() + 1 && same(&long[k + 1..], &short[k..]) {
            out.push(self.event([a.0, b.0], long[k - 1].0, long[k].0, short.get(k).copied())?);
            return Ok(());
        }
        let t = 0.5 * (a.0 + b.0);
        if b.0 - a.0 < 1e-6 * a.0 {
            return Err(format!("at {t} K two lines end at one temperature"));
        }
        let middle = (t, self.row(t)?);
        self.between(a, &middle, out)?;
        self.between(&middle, b, out)
    }
    /// The event between two temperatures at which `b` opens or closes over `a`, under `c` or at the top.
    fn event(&self, [lo, hi]: [f64; 2], a: Phase, b: Phase, c: Option<(Phase, f64)>) -> Res<Event> {
        if (a, b, c.map(|x| x.0)) == (Phase::Steam, Phase::Ih, Some(Phase::Liquid)) {
            return Ok(Event { t: self.water.ice.tm, p: self.water.pt, a, b, c: Some(Phase::Liquid) });
        }
        // two phases balance at the place, and the third joins them at the event. Beside steam the two are steam and
        // the present water's own phase: their line stands on both sides, and an ice's stands under it on one side
        let own = a == Phase::Steam && b.ice().is_none();
        let place = |at: &At| match c {
            None => Ok(self.top),
            Some(_) if own => self.water.dense_from(at.t),
            Some((c, near)) => at.balance(a, c, near),
        };
        let pair = c.filter(|_| own).map_or([a, b], |c| [b, c.0]);
        let f = |t: f64| {
            let at = self.at(t);
            let p = place(&at)?;
            let [x, y] = pair.map(|x| at.state(x, p).map(|q| q.g));
            Ok(x.zip(y).map_or(1.0, |(x, y)| (y - x) / (self.water.fluid.rg * t)))
        };
        let t = root(&format!("where {} ends", b.name()), f, lo, hi)?;
        let at = self.at(t);
        let p = place(&at)?;
        // over the line's turn the phase under it is the denser one
        let v = |x: Phase| at.state(x, p).map(|q| q.v);
        if c.is_none() && !v(a).zip(v(b)).is_some_and(|(a, b)| a > b) {
            let line = format!("the line of {} and {}", a.name(), b.name());
            return Err(format!("{line} turns under the top near {t} K: no sheet is laid for that"));
        }
        Ok(Event { t, p, a, b, c: c.map(|x| x.0) })
    }
    /// The events between some rows, and those rows with one for each event, as a sheet holds them. A row within a
    /// hair of an event gives way to the event's. The middles between the rows are looked at too, so a slot that
    /// opens and closes between two rows is found there.
    pub fn rungs(&self, rows: &[f64]) -> Res<(Vec<Event>, Vec<Rung>)> {
        let middles = rows.windows(2).flat_map(|q| [q[0], 0.5 * (q[0] + q[1])]);
        let mut events = self.events(&middles.chain(rows.last().copied()).collect::<Vec<_>>())?;
        events.sort_by(|a, b| a.t.total_cmp(&b.t));
        let clear = |t: &f64| events.iter().all(|e| e.t == *t || (e.t - t).abs() > HAIR);
        let mut all: Vec<f64> = rows.iter().copied().filter(clear).chain(events.iter().map(|e| e.t)).collect();
        all.sort_by(f64::total_cmp);
        all.dedup();
        let rungs = all.iter().map(|&t| self.rung(t, &events)).collect::<Res<_>>()?;
        Ok((events, rungs))
    }
    /// A row as the sheet holds it. On an event's row the slot that opens or closes has one pressure. Ice Ih's line
    /// under the join is the present water's own.
    fn rung(&self, t: f64, events: &[Event]) -> Res<Rung> {
        let mut row = self.row(t)?;
        if let Some(e) = events.iter().find(|e| e.t == t) {
            let k = 1 + row.iter().position(|x| x.0 == e.a).ok_or(format!("{} is not on its row", e.a.name()))?;
            if row.get(k).is_none_or(|x| x.0 != e.b) {
                row.insert(k, (e.b, e.p));
            }
            row[k].1 = e.p;
            if let Some(c) = e.c {
                let next = row.get_mut(k + 1).filter(|x| x.0 == c);
                next.ok_or(format!("{} is not on its row", c.name()))?.1 = e.p;
            }
        } else if let Some(k) = row.iter().position(|x| x.0 == Phase::Liquid && x.1 <= self.join) {
            if row[k - 1].0 == Phase::Ih {
                let p = row[k].1;
                let near = |q: &f64| (q / p - 1.0).abs() < 1e-6;
                row[k].1 = self.water.melts(t)?.into_iter().find(near).unwrap_or(p);
            }
        }
        let end = |k: usize| row.get(k + 1).map_or(self.top, |x| x.1);
        let slot = |k: usize| (row[k].0, if k == 0 { end(0) } else { row[k].1 }, end(k));
        Ok(Rung { t, slots: (0..row.len()).map(slot).collect() })
    }
}

// ------------------------------------------------------------------------------------------- the sheet

/// The share of the bar on an element's middle that its own row takes, by the steps of its columns. The rest is left
/// to the step between the rows.
const SHARE: f64 = 0.6;
/// Two rows stand no nearer than this, K. A present row nearer to an event gives way to the event's, and no row for a
/// middle is laid closer. A side of an element is off its row's own curve by up to [`SHARE`] of the bar, 0.144 K, and
/// two rows nearer than that may cross.
const HAIR: f64 = 0.3;
/// How often a band whose middles pass the bar is parted by a row: 3.35 K go to 0.42.
const ROUNDS: usize = 3;
/// How far the present rows may be laid apart for a sheet that the reader holds, in the present steps.
const WIDEST: f64 = 2.0;

/// The columns of a sheet: steam's densities to the critical one, the liquid's from it, and the steps of pressure in
/// the slots of ice Ih, ice VI and ice VII.
#[derive(Clone, Debug)]
pub struct Columns {
    pub thin: Vec<f64>,
    pub thick: Vec<f64>,
    pub ices: [usize; 3],
}
/// A laid sheet.
pub struct Laid {
    pub sheet: Sheet,
    pub events: Vec<Event>,
    pub rungs: Vec<Rung>,
    pub columns: Columns,
    /// The rows that stand between the present ones for the bar on a middle alone.
    pub parted: Vec<f64>,
    /// The farthest middles: K and its element, and the pressure's share of its bar and its element.
    pub worst: [(f64, usize); 2],
}

/// Lays the sheet on the present sheet's rows, `o` the present laying, and on rows of its cold step under them, down
/// to `cold`. When the nodes or the elements pass what the reader holds, the rows are laid a tenth further apart, up
/// to [`WIDEST`] of their steps.
pub fn lay(w: &Pressed, o: Laying, rows: &[f64], cold: f64) -> Res<Laid> {
    let (mut wide, mut rows) = (o, rows.to_vec());
    loop {
        let under = rows[0] - cold;
        let n = (under / wide.steps[0]).ceil();
        let colder = (0..n as usize).map(|k| cold + under * k as f64 / n);
        let s = lay_on(w, wide, &colder.chain(rows.iter().copied()).collect::<Vec<_>>())?;
        if s.sheet.nodes.len() <= MOST && s.sheet.elements.len() <= MOST {
            return Ok(s);
        }
        wide.steps = wide.steps.map(|x| 1.1 * x);
        if wide.steps[0] > WIDEST * o.steps[0] {
            let what = format!("over {MOST} nodes or elements");
            return Err(format!("with its rows {WIDEST} times as far apart the sheet still takes {what}"));
        }
        rows = super::fluid5v::lay(&w.water, wide)?.rows;
    }
}

fn lay_on(w: &Pressed, o: Laying, rows: &[f64]) -> Res<Laid> {
    let (events, mut rungs) = w.rungs(rows)?;
    let columns = w.columns(o, &rungs)?;
    let mut parted = vec![];
    for round in 0..=ROUNDS {
        let (sheet, bands) = lay_once(w, &columns, &rungs)?;
        let (worst, mut far) = w.middles(&sheet, &rungs, &bands)?;
        far.retain(|&k| rungs[k + 1].t - rungs[k].t >= 2.0 * HAIR);
        if far.is_empty() || round == ROUNDS || sheet.nodes.len() > MOST {
            return Ok(Laid { sheet, events, rungs, columns, parted, worst });
        }
        for &k in far.iter().rev() {
            let t = 0.5 * (rungs[k].t + rungs[k + 1].t);
            rungs.insert(k + 1, w.rung(t, &events)?);
            parted.push(t);
        }
    }
    unreachable!()
}

impl Pressed {
    /// The columns: under the join the present laying's densities, thinner ones for the rows under its coldest, and
    /// one past the densest liquid there; over the join as far apart as the bar lets them on every row; an ice's
    /// steps as many as the bar wants on its widest slot.
    fn columns(&self, o: Laying, rungs: &[Rung]) -> Res<Columns> {
        let w = &self.water;
        let least = |t: f64| Ok::<f64, String>(0.1 * w.steam(w.dense_from(t)?, t)?);
        let (first, cold) = (least(o.tmin)?, least(rungs[0].t)?);
        let mut thin = vec![if first < o.thin { first } else { o.thin }];
        while thin[0] > cold {
            thin.insert(0, thin[0] / o.ratio);
        }
        loop {
            let r = thin[thin.len() - 1];
            let next = r + (r * (o.ratio - 1.0)).min(o.root * r.sqrt()).min(o.step);
            if next + 0.5 * o.step >= w.rc {
                break;
            }
            thin.push(next);
        }
        thin.push(w.rc);
        // each row, the water a kelvin warmer, and the liquid's two ends
        let mut wet = vec![];
        for r in rungs {
            if let Some(&(x, lo, hi)) = r.slots.iter().find(|s| s.0 == Phase::Liquid && s.1 < s.2) {
                let at = self.at(r.t);
                let end = |p: f64| at.state(x, p).map(|q| 1.0 / q.v).ok_or(format!("no liquid at {} K, {p} Pa", r.t));
                let ends = [if r.t < w.tc { end(lo)? } else { w.rc }, end(hi)?];
                wet.push((self.at(r.t + 1.0), ends, at));
            }
        }
        let most = |f: &dyn Fn(&(At, [f64; 2], At)) -> f64| wet.iter().map(f).fold(w.rc, f64::max);
        let joined = most(&|(_, ends, at)| at.edge.as_ref().map_or(0.0, |e| e.rho).min(ends[1]));
        let densest = most(&|(_, ends, _)| ends[1]);
        let mut thick = vec![w.rc];
        while thick[thick.len() - 1] < joined {
            thick.push(w.rc + o.step * thick.len() as f64);
        }
        thick.push(w.rc + o.step * thick.len() as f64);
        let mut step = o.step;
        while thick[thick.len() - 1] < densest {
            let r = thick[thick.len() - 1];
            step *= 1.3;
            let holds = |step: f64| {
                wet.iter().all(|(up, ends, at)| {
                    let (a, b) = (r.max(ends[0]), (r + step).min(ends[1]));
                    let place = |r: f64| at.at_volume(Phase::Liquid, 1.0 / r, at.iso.p(r).clamp(self.join, self.top));
                    a >= b || at.chord(up, Phase::Liquid, place(a), place(b)).is_some_and(|x| x <= SHARE)
                })
            };
            while step > o.step && !holds(step) {
                step *= 0.95;
            }
            thick.push(r + step);
        }
        thick.push(thick[thick.len() - 1] + step);
        let mut ices = [o.ice, 1, 1];
        for (n, x) in ices.iter_mut().zip([Phase::Ih, Phase::Vi, Phase::Vii]) {
            for r in rungs {
                let Some(&(_, lo, hi)) = r.slots.iter().find(|s| s.0 == x && s.1 < s.2) else { continue };
                let (at, up) = (self.at(r.t), self.at(r.t + 1.0));
                let holds = |n: usize| {
                    (0..n).all(|k| {
                        let p = |k: usize| lo + (hi - lo) * k as f64 / n as f64;
                        let end = |k: usize| at.state(x, p(k)).map(|q| (p(k), q));
                        at.chord(&up, x, end(k), end(k + 1)).is_some_and(|x| x <= SHARE)
                    })
                };
                while !holds(*n) {
                    *n += 1;
                    if *n > 200 {
                        return Err(format!("{}'s slot at {} K takes over 200 columns", x.name(), r.t));
                    }
                }
            }
        }
        Ok(Columns { thin, thick, ices })
    }
}
impl At<'_> {
    /// How far the middle between two places of a phase on this row is from the function, in its bars. `up` is the
    /// water on a warmer row.
    fn chord(&self, up: &At, x: Phase, a: Option<(f64, State)>, b: Option<(f64, State)>) -> Option<f64> {
        let ((p, a), (q, b)) = (a?, b?);
        let p = 0.5 * (p + q);
        let [t, d] = self.off(up, x, [0.5 * (a.v + b.v), 0.5 * (a.u + b.u), p])?;
        Some((t / BAR_T).max(d / bar(p)))
    }
}

struct Layer<'a> {
    w: &'a Pressed,
    o: &'a Columns,
    nodes: Vec<[f64; 4]>,
    place: HashMap<(u64, u64), i32>,
}
impl Layer<'_> {
    fn node(&mut self, v: f64, u: f64, t: f64, p: f64) -> i32 {
        let next = self.nodes.len() as i32;
        let at = *self.place.entry((v.to_bits(), u.to_bits())).or_insert(next);
        if at == next {
            self.nodes.push([v, u, t, p]);
        }
        at
    }
    /// A node of the present fluid; on a line it holds the line's own pressure.
    fn fluid(&mut self, at: &At, rho: f64, p: Option<f64>) -> i32 {
        self.node(1.0 / rho, at.iso.u(rho), at.t, p.unwrap_or(at.iso.p(rho)))
    }
    /// A slot's nodes on a row, between two pressures.
    fn chain(&mut self, at: &At, (x, lo, hi): (Phase, f64, f64)) -> Res<Vec<i32>> {
        let (w, t, join) = (&self.w.water, at.t, self.w.join);
        let cold = t < w.tc;
        let none = |p: f64| format!("at {t} K and {p} Pa {} has no state", x.name());
        let mut out = vec![];
        if x == Phase::Steam {
            let end = if cold { w.steam(lo, t)? } else { w.rc };
            for r in self.o.thin.clone() {
                out.push(if r < end * (1.0 - NEAR) {
                    self.fluid(at, r, None)
                } else {
                    self.fluid(at, end, cold.then_some(lo))
                });
            }
        } else if x == Phase::Liquid {
            // an end over the join is the pressed function's
            let end = |p: f64| {
                if p <= join {
                    w.liquid(p, t).map(|r| (r, None))
                } else {
                    at.over(p).map(|q| (1.0 / q.v, Some(q))).ok_or_else(|| none(p))
                }
            };
            let mut a = end(lo)?;
            if !cold && lo <= join {
                a.0 = a.0.max(w.rc);
            }
            let b = if hi <= lo { a } else { end(hi)? };
            let from = (cold || a.0 > w.rc).then_some(lo);
            let edge = at.edge.as_ref().ok_or_else(|| none(join))?.rho;
            let n = self.o.thick.len();
            for (i, r) in self.o.thick.clone().into_iter().enumerate() {
                let (rho, over, p) = if b.0 <= a.0 || i == 0 || r <= a.0 * (1.0 + NEAR) && i + 1 < n {
                    (a.0, a.1, from)
                } else if i + 1 == n || r >= b.0 * (1.0 - NEAR) {
                    (b.0, b.1, Some(hi))
                } else if r <= edge {
                    (r, None, None)
                } else {
                    let near = at.iso.p(r).clamp(join, self.w.top);
                    let (p, q) = at.at_volume(x, 1.0 / r, near).ok_or_else(|| none(near))?;
                    (r, Some(q), Some(p))
                };
                out.push(match (over, p) {
                    (Some(q), Some(p)) => self.node(1.0 / rho, q.u, t, p),
                    _ => self.fluid(at, rho, p),
                });
            }
        } else {
            let n = self.o.ices[if x == Phase::Ih { 0 } else { 1 + x.ice().unwrap() }];
            for i in 0..=n {
                let p = if hi <= lo {
                    lo
                } else if i == n {
                    hi
                } else {
                    lo + (hi - lo) * (i as f64 / n as f64)
                };
                let q = at.state(x, p).ok_or_else(|| none(p))?;
                out.push(self.node(q.v, q.u, t, p));
            }
        }
        Ok(out)
    }
}

/// The nodes and the elements between the rows, and the band that each element stands in.
fn lay_once(w: &Pressed, o: &Columns, rungs: &[Rung]) -> Res<(Sheet, Vec<usize>)> {
    let mut l = Layer { w, o, nodes: vec![], place: HashMap::new() };
    let mut chains: Vec<Vec<(Phase, Vec<i32>)>> = vec![];
    for r in rungs {
        let at = w.at(r.t);
        chains.push(r.slots.iter().map(|&s| Ok((s.0, l.chain(&at, s)?))).collect::<Res<_>>()?);
    }
    let (mut elements, mut bands): (Vec<Element>, Vec<usize>) = (vec![], vec![]);
    let mut put = |band: usize, n: [i32; 4], kind: u8, phase: [i8; 3]| {
        elements.push(Element { n, kind, phase, near: [-1; 4] });
        bands.push(band);
    };
    for j in 0..rungs.len() - 1 {
        // the phases of the band stand on both its rows, and a phase of one row alone has no width there
        let (lo, hi) = (&rungs[j], &rungs[j + 1]);
        let middle: Vec<Phase> = w.row(0.5 * (lo.t + hi.t))?.into_iter().map(|x| x.0).collect();
        for r in [lo, hi] {
            let kept = |x: &&Phase| r.slots.iter().any(|s| s.0 == **x);
            let bare = r.slots.iter().any(|s| s.1 < s.2 && !middle.contains(&s.0));
            if bare || middle.iter().filter(kept).count() != middle.len() {
                return Err(format!("between {} and {} K the phases change, and no row stands there", lo.t, hi.t));
            }
        }
        let find = |k: usize, x: Phase| &chains[k].iter().find(|c| c.0 == x).unwrap().1;
        for (k, &x) in middle.iter().enumerate() {
            let (a, b) = (find(j, x), find(j + 1, x));
            for i in 0..a.len() - 1 {
                if a[i] != a[i + 1] || b[i] != b[i + 1] {
                    put(j, [a[i], b[i], b[i + 1], a[i + 1]], 0, [x.code(), -1, -1]);
                }
            }
            if let Some(&y) = middle.get(k + 1) {
                let q = [a[a.len() - 1], b[b.len() - 1], find(j + 1, y)[0], find(j, y)[0]];
                if q[0] != q[3] || q[1] != q[2] {
                    put(j, q, 1, [x.code(), y.code(), -1]);
                }
            }
        }
        // the triangle of three phases on the band's lower row, in the order of falling volume
        for (i, s) in lo.slots.iter().enumerate().filter(|(i, s)| *i > 0 && s.1 == s.2 && *i + 1 < lo.slots.len()) {
            let [x, y, z] = [lo.slots[i - 1].0, s.0, lo.slots[i + 1].0];
            let corners = [*find(j, x).last().unwrap(), find(j, y)[0], find(j, z)[0], -1];
            put(j, corners, 2, [x.code(), y.code(), z.code()]);
        }
    }
    let rows = rungs.iter().map(|r| r.t).collect();
    let mut s = Sheet { nodes: l.nodes, elements, rows, melt_top: None, melt_turn: None };
    join(&mut s)?;
    unfolded(&s)?;
    Ok((s, bands))
}

impl Pressed {
    /// The middles of the elements beside the functions: the farthest, and the bands with one past the bar.
    fn middles(&self, s: &Sheet, rungs: &[Rung], bands: &[usize]) -> Res<([(f64, usize); 2], Vec<usize>)> {
        let all = [Phase::Steam, Phase::Ih, Phase::Liquid, Phase::Vi, Phase::Vii];
        let of = |c: i8| all.into_iter().find(|x| x.code() == c);
        let mut worst = [(0.0, 0); 2];
        let (mut far, mut now): (Vec<usize>, Option<(usize, At, At)>) = (vec![], None);
        for (e, (q, &band)) in s.elements.iter().zip(bands).enumerate().filter(|x| x.1 .0.kind < 2) {
            if now.as_ref().is_none_or(|x| x.0 != band) {
                let t = 0.5 * (rungs[band].t + rungs[band + 1].t);
                now = Some((band, self.at(t), self.at(t - 0.05)));
            }
            let (_, at, other) = now.as_ref().unwrap();
            let c = q.n.map(|n| s.nodes[n as usize]);
            let mean = |k: usize| 0.25 * (c[0][k] + c[1][k] + c[2][k] + c[3][k]);
            let push = |n: usize| {
                let c = &c[..n];
                if q.phase[0] == 0 {
                    c.iter().map(|x| x[3] * x[0]).sum::<f64>() / c.iter().map(|x| x[0]).sum::<f64>()
                } else {
                    c.iter().map(|x| x[3]).sum::<f64>() / n as f64
                }
            };
            let (x, place) = (of(q.phase[0]).unwrap(), [mean(0), mean(1), push(if q.kind == 0 { 4 } else { 2 })]);
            let off = match of(q.phase[1]) {
                None => at.off(other, x, place),
                Some(y) => at.off_line(other, [x, y], place),
            };
            let [t, p] = off.ok_or(format!("at {} K the middle of an element of {} has no state", at.t, x.name()))?;
            let p = p / bar(place[2]);
            for (w, x) in worst.iter_mut().zip([t, p]) {
                if x > w.0 {
                    *w = (x, e);
                }
            }
            if (t > BAR_T || p > 1.0) && far.last() != Some(&band) {
                far.push(band);
            }
        }
        Ok((worst, far))
    }
}
