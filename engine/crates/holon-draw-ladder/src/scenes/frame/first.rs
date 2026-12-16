//! Scene 13: the first frame, the object's ladder of blocks, run live.
//!
//! # What it shows
//!
//! The state of the walk's first frame as the frozen stakes give it (RIPPLES-1, candidate C6 and
//! line R; RIPPLES-2, line L; `conformance/omega/`): space is cells, and the cells group into
//! nested blocks, tier `j` a cube `3^j` cells on a side, each tier-`j` block the union of 27
//! tier-`(j - 1)` blocks. Under the tripling turn (RIPPLES-2's premise P-TRIPLE) light's reach
//! after frame `n` is `(3^n - 1) / 2` cells, the half side of a tier-`n` block, so tier `j` closes
//! at frame `j`. When a block's own cone has closed over it, the block is read once and carries
//! one push, up or down (P-READ, P-SIZE: one outcome, one size, the same at every tier). The
//! field is the sum of every tier's pushes. Every tier adds the same variance: that is the fixed
//! point of the closure price, forced by the cone (RIPPLES-1, "What the spine forces"), and it is
//! why the field looks the same at every size, the flat spectrum of Harrison and Zel'dovich.
//!
//! The picture is one slice through the cubes, seen from above: a slab of squares, each the
//! EXACT mean of the field over its cells. A square is `3^r` cells on a side, `r` set by what a
//! pixel resolves and a budget of marks; a tier whose blocks are smaller than a square enters as
//! the exact mean of its pushes over the square (a count of signs, [`tier_sum`]). Nothing is
//! dropped below a pixel; it is averaged, as an eye averages it.
//!
//! On rails the scene is a journey ([`Scene::zoom_at`]): the cells and the first three tiers'
//! outlines; frames 1 to 4 at the scene's home, each a cone that grows three times wider and a
//! tier of pushes that appears when it closes; frames 5 to 7 while the view pulls back three
//! times wider every frame, so the newest tier always stands the same size on the screen and the
//! picture looks the same; then the right half becomes what a smooth start gives (white noise,
//! one push per cell with the same shake per cell as the ladder, the most the Pauli cap allows,
//! `lean/CIRISHolon/Ripples.lean`), and a strip of how much each size adds: flat for the ladder,
//! falling away fast for the smooth start.
//!
//! The control swaps sharp blocks for soft ones: RIPPLES-1's W-ROOT window, the one window the
//! sky's log-oscillation search allows. Its real-space form is a Laplace mixture of Poisson
//! kernels ([`RootKernel`]): a cusped centre with a power-law tail, not a blurred cube.
//!
//! # Two layers, as the other frame scenes
//!
//! 1. THE STATE: the pushes are pure functions of `(seed, tier, block)` ([`push`], [`group_bits`],
//!    SplitMix64), the field over a square is a pure function of the pushes ([`tier_sum`],
//!    [`noise_rect`]), the strip a pure function of the window ([`Spectrum`]). No clock enters.
//! 2. THE DISPLAY: which frame, which beat, the cone's growth inside a frame, the fade of the
//!    newest tier and the wipe to the smooth start are functions of the scene's clock alone
//!    ([`Phase::at`]); the marks are a pure function of the state, the clock and the view.
//!
//! Numbers on the picture come only from the record, each labelled: the equal share per tier is
//! FORCED, the wiggle of each window is DERIVED (RIPPLES-1 line R), which window the sky allows
//! is PREDICTED, and the ripples' true size is OWED (campaign 122). The field is in relative
//! units: one push is one unit.
use std::cell::{Cell, OnceCell};

use super::beat::{AMBER, BONE, SAGE};
use crate::scenes::micro::{faded, tile};
use crate::story::{self, Chip, Control, Readout};
use crate::view::View;
use crate::{Label, Overlay, Scene};
use holon_closure::frame::PLANCK_LENGTH_M;
use holon_draw::ladder::Status;
use holon_draw::{Instance, Kind, Tile, PARAM_FLOOR};

/// The story scene this rung tells.
pub const SCENE: u8 = 13;
/// log10 of the scene's unit in metres: scene 1's, so one cell is `1.616` units.
pub const FIRST_UNIT: i32 = -35;
/// The rung's span: from where scene 1 hands over to where the counted gap begins.
pub const FIRST_LO: f64 = super::GRID_TOP;
pub const FIRST_HI: f64 = super::FIRST_TOP;
/// `log10 3`: one factor of three in zoom.
pub const LOG10_3: f64 = 0.477_121_254_719_662_4;
/// `ln 3`.
pub const LN3: f64 = 1.098_612_288_668_109_8;
/// The scene's home: a cell is about four device pixels at a pixel ratio of one, and a tier-4
/// block, 81 cells, about a third of the window's height.
pub const Z_HOME: f64 = -35.4;
/// Frames told at the home zoom, and frames told while the view pulls back by three each.
pub const HELD_FRAMES: u32 = 4;
pub const ZOOM_FRAMES: u32 = 3;
/// The last frame the story runs to: tiers 1 to 7 are lit.
pub const LAST_FRAME: u32 = HELD_FRAMES + ZOOM_FRAMES;
/// Where the journey ends: three factors of three out from home.
pub const Z_END: f64 = Z_HOME + ZOOM_FRAMES as f64 * LOG10_3;

/// The seed of the pushes, and of the smooth start's noise ("RIPPLES1", "STATIC").
pub const SEED: u64 = 0x5249_5050_4c45_5331;
pub const NOISE_SEED: u64 = 0x0053_5441_5449_4300;
/// The smooth start's shake per cell, in pushes squared: the ladder's own at its last frame
/// (seven tiers, one unit each), so the two halves start level at the cell.
pub const NOISE_VAR: f64 = LAST_FRAME as f64;
/// The level the smooth start's noise is drawn down from (a square of `3^12` cells).
const NOISE_TOP: u32 = 12;

/// The top of Planck's 95 % region at `omega = 5.719` (`log10 omega = 0.757`), read from
/// Planck 2018 X, Fig. 28, as RIPPLES-1 line R reads it.
pub const SKY_BAR: f64 = 0.0034;

/// The marks' budget: squares drawn in a view, and the least a square may be on the screen, in
/// the eye's pixels.
const SQUARE_BUDGET: usize = 16_000;
const SQUARE_MIN_EYE_PX: f64 = 7.0;
/// The finest square drawn is a tier-1 block: tiers start at three cells (P-TRIPLE's tiers
/// `j >= 1`).
const R_MIN: u32 = 1;
const R_MAX: u32 = 9;

// ---------------------------------------------------------------------------------------
// the windows
// ---------------------------------------------------------------------------------------

/// The tier windows RIPPLES-1 line R stakes: `|W(x)|^2` as a function of `x = k b`.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Window {
    /// The cube of side `b`: `prod_i sinc^2(x n_i / 2)`, angle-averaged.
    Sharp,
    /// `exp(-x^2)`: a Gaussian block.
    Gauss,
    /// `exp(-x)`: `(1 + 4 r^2 / b^2)^(-2)` in space.
    Poisson,
    /// `exp(-x^(1/2))`: a cusped centre with a power-law tail.
    Root,
}

impl Window {
    pub const STAKED: [Window; 4] = [Window::Sharp, Window::Gauss, Window::Poisson, Window::Root];

    /// `beta` of `|W|^2 = exp(-x^beta)`; `None` for the cube.
    pub fn beta(self) -> Option<f64> {
        match self {
            Window::Sharp => None,
            Window::Gauss => Some(2.0),
            Window::Poisson => Some(1.0),
            Window::Root => Some(0.5),
        }
    }

    /// The record's first harmonic `A_1` at P-FACTOR 3 (RIPPLES-1 line R, the table of staked
    /// windows; DERIVED there, closed forms for the three exponentials and a quadrature for the cube).
    pub fn a1_record(self) -> f64 {
        match self {
            Window::Sharp => 0.281,
            Window::Gauss => 0.184,
            Window::Poisson => 0.0265,
            Window::Root => 5.3e-4,
        }
    }

    pub fn name(self) -> &'static str {
        match self {
            Window::Sharp => "W-SHARP",
            Window::Gauss => "W-GAUSS",
            Window::Poisson => "W-POISSON",
            Window::Root => "W-ROOT",
        }
    }
}

// ---------------------------------------------------------------------------------------
// the pushes (SplitMix64) and the field over a square
// ---------------------------------------------------------------------------------------

const GAMMA: u64 = 0x9e37_79b9_7f4a_7c15;
const MASK81: u128 = (1u128 << 81) - 1;

/// SplitMix64's output function.
fn mix(mut z: u64) -> u64 {
    z = (z ^ (z >> 30)).wrapping_mul(0xbf58_476d_1ce4_e5b9);
    z = (z ^ (z >> 27)).wrapping_mul(0x94d0_49bb_1331_11eb);
    z ^ (z >> 31)
}

/// `3^k`.
pub fn pow3(k: u32) -> i64 {
    3i64.pow(k)
}

/// The index, `k` levels up, of the square that holds square `i`. Squares nest about the middle
/// cell: square `i` of level `l` covers cells `3^l i - (3^l - 1)/2` to `3^l i + (3^l - 1)/2`.
pub fn up(i: i64, k: u32) -> i64 {
    let p = pow3(k);
    (i + (p - 1) / 2).div_euclid(p)
}

/// The 81 signs of one GROUP: the tier-`tier` blocks of one square two levels above them (nine by
/// nine in the slice's plane), on layer `layer` of blocks across it (0: the slice's own). Bit `p`
/// is the block `(p mod 9 - 4, p / 9 - 4)` about the group's middle block. The key is folded
/// through SplitMix64's mixer; the two words are the next two steps of the SplitMix64 stream
/// from it.
pub fn group_bits(seed: u64, tier: u32, gx: i64, gy: i64, layer: i64) -> u128 {
    let mut k = seed;
    for v in [tier as u64, gx as u64, gy as u64, layer as u64] {
        k = mix(k.wrapping_add(GAMMA) ^ v);
    }
    let lo = mix(k.wrapping_add(GAMMA));
    let hi = mix(k.wrapping_add(GAMMA.wrapping_mul(2)));
    (lo as u128 | ((hi as u128) << 64)) & MASK81
}

/// The bit of block `(bx, by)` inside its group `(gx, gy)`.
fn bit_of(bx: i64, by: i64, gx: i64, gy: i64) -> u32 {
    ((bx - 9 * gx + 4) + 9 * (by - 9 * gy + 4)) as u32
}

/// One block's push: +1 or -1, from one read (P-READ, P-SIZE; RIPPLES-2 line L).
pub fn push(seed: u64, tier: u32, bx: i64, by: i64, layer: i64) -> i32 {
    let (gx, gy) = (up(bx, 2), up(by, 2));
    if (group_bits(seed, tier, gx, gy, layer) >> bit_of(bx, by, gx, gy)) & 1 == 1 {
        1
    } else {
        -1
    }
}

/// The tier-`tier` pushes over square `(x, y)` of level `r` on the slice's layer: their sum and
/// how many blocks it counts (1 when the square lies inside one block). Every block inside a
/// square covers the same number of the square's cells, so `sum / count` is the EXACT mean of
/// the tier's field over the square's cells.
pub fn tier_sum(seed: u64, tier: u32, r: u32, x: i64, y: i64) -> (i64, i64) {
    if r <= tier {
        let k = tier - r;
        return (push(seed, tier, up(x, k), up(y, k), 0) as i64, 1);
    }
    let k = r - tier;
    if k == 1 {
        let (cx, cy) = (3 * x, 3 * y);
        let (gx, gy) = (up(cx, 2), up(cy, 2));
        let bits = group_bits(seed, tier, gx, gy, 0);
        let mut ones = 0i64;
        for dy in -1..=1 {
            for dx in -1..=1 {
                ones += ((bits >> bit_of(cx + dx, cy + dy, gx, gy)) & 1) as i64;
            }
        }
        return (2 * ones - 9, 9);
    }
    // k >= 2: the square is 9^(k - 2) whole groups
    let m = pow3(k - 2);
    let h = (m - 1) / 2;
    let (cx, cy) = (m * x, m * y);
    let mut ones = 0i64;
    for gy in cy - h..=cy + h {
        for gx in cx - h..=cx + h {
            ones += group_bits(seed, tier, gx, gy, 0).count_ones() as i64;
        }
    }
    let n = 81 * m * m;
    (2 * ones - n, n)
}

/// A standard normal from a key (Box-Muller, cosine branch, on two SplitMix64 steps).
fn normal(key: u64) -> f64 {
    let a = mix(key.wrapping_add(GAMMA));
    let b = mix(key.wrapping_add(GAMMA.wrapping_mul(2)));
    let u1 = ((a >> 11) + 1) as f64 / (1u64 << 53) as f64;
    let u2 = (b >> 11) as f64 / (1u64 << 53) as f64;
    (-2.0 * u1.ln()).sqrt() * (std::f64::consts::TAU * u2).cos()
}

fn noise_key(level: u32, x: i64, y: i64) -> u64 {
    let mut k = NOISE_SEED;
    for v in [level as u64, x as u64, y as u64] {
        k = mix(k.wrapping_add(GAMMA) ^ v);
    }
    k
}

/// The smooth start's field over the squares `x0 .. x0 + nx` by `y0 .. y0 + ny` of level `r`:
/// white noise, each cell its own independent shake of variance [`NOISE_VAR`], as its exact mean
/// over each square. Drawn from the top down so every level is the mean of the one below: a
/// square's nine children are its value plus nine independent normals less their own mean,
/// which is exactly the law of nine independent cells given their mean.
pub fn noise_rect(r: u32, x0: i64, y0: i64, nx: usize, ny: usize) -> Vec<f64> {
    noise_rect_with(r, x0, y0, nx, ny, true)
}

/// [`noise_rect`], with `centred` false as a plant: the nine children are their parent plus nine
/// normals NOT less their own mean, so a square is no longer the mean of its cells.
pub fn noise_rect_with(r: u32, x0: i64, y0: i64, nx: usize, ny: usize, centred: bool) -> Vec<f64> {
    let sd = |l: u32| (NOISE_VAR / 9f64.powi(l as i32)).sqrt();
    if r >= NOISE_TOP {
        let s = sd(r);
        return (0..ny).flat_map(|j| (0..nx).map(move |i| (i, j))).map(|(i, j)| s * normal(noise_key(r, x0 + i as i64, y0 + j as i64))).collect();
    }
    let (px0, py0) = (up(x0, 1), up(y0, 1));
    let (px1, py1) = (up(x0 + nx as i64 - 1, 1), up(y0 + ny as i64 - 1, 1));
    let (pnx, pny) = ((px1 - px0 + 1) as usize, (py1 - py0 + 1) as usize);
    let parent = noise_rect_with(r + 1, px0, py0, pnx, pny, centred);
    let s = sd(r);
    let mut out = vec![0.0; nx * ny];
    for pj in 0..pny {
        for pi in 0..pnx {
            let (px, py) = (px0 + pi as i64, py0 + pj as i64);
            let mut g = [0.0f64; 9];
            for (k, gk) in g.iter_mut().enumerate() {
                let (dx, dy) = (k as i64 % 3 - 1, k as i64 / 3 - 1);
                *gk = s * normal(noise_key(r, 3 * px + dx, 3 * py + dy));
            }
            let mean = if centred { g.iter().sum::<f64>() / 9.0 } else { 0.0 };
            for (k, gk) in g.iter().enumerate() {
                let (cx, cy) = (3 * px + k as i64 % 3 - 1, 3 * py + k as i64 / 3 - 1);
                let (i, j) = (cx - x0, cy - y0);
                if i >= 0 && j >= 0 && (i as usize) < nx && (j as usize) < ny {
                    out[j as usize * nx + i as usize] = parent[pj * pnx + pi] + gk - mean;
                }
            }
        }
    }
    out
}

// ---------------------------------------------------------------------------------------
// the soft window in space
// ---------------------------------------------------------------------------------------

/// W-ROOT in space. `|W(x)|^2 = exp(-x^(1/2))`, so `W(x) = exp(-a x^(1/2))` with `a = 1/2`, and
/// that is a Laplace mixture of `exp(-u x)` over the Levy density
/// `g(u) = a / (2 sqrt pi) u^(-3/2) exp(-a^2 / (4u))`. The 3D transform of `exp(-u k)` is the
/// Poisson kernel `u / (pi^2 (u^2 + s^2)^2)` (W-POISSON's own form, RIPPLES-1's table), so
/// `w(s) = integral g(u) P_u(s) du`, in block units, with `integral w d^3s = W(0) = 1`. Seen
/// through a square of half width `rho` blocks, the kernel is blurred by a Poisson kernel of that
/// width: `u -> u + rho`. Each table is scaled by `sqrt(2 pi^2 / M(0))`, `M(0) = 240`, so a soft
/// tier adds the same share per factor of three as a sharp one.
pub struct RootKernel {
    tables: Vec<Vec<f64>>,
}

/// The soft kernel's reach, in blocks, and its table's points.
pub const ROOT_REACH: f64 = 2.6;
const ROOT_POINTS: usize = 400;
const ROOT_LEVELS: usize = 10;

impl RootKernel {
    pub fn new() -> RootKernel {
        let a: f64 = 0.5;
        let norm = (2.0 * std::f64::consts::PI.powi(2) / 240.0).sqrt();
        let pi2 = std::f64::consts::PI.powi(2);
        // the Levy weights on a grid in ln u
        let (v0, v1, nv) = (-16.0f64, 14.0f64, 900usize);
        let dv = (v1 - v0) / (nv - 1) as f64;
        let us: Vec<(f64, f64)> = (0..nv)
            .map(|i| {
                let u = (v0 + i as f64 * dv).exp();
                let g = a / (2.0 * std::f64::consts::PI.sqrt()) * u.powf(-1.5) * (-a * a / (4.0 * u)).exp();
                let wt = if i == 0 || i == nv - 1 { 0.5 } else { 1.0 };
                (u, g * u * dv * wt)
            })
            .collect();
        let tables = (0..ROOT_LEVELS)
            .map(|l| {
                let rho = 0.5 / 3f64.powi(l as i32);
                (0..ROOT_POINTS)
                    .map(|i| {
                        let s = Self::s_at(i);
                        let w: f64 = us.iter().map(|&(u, gw)| {
                            let q = u + rho;
                            gw * q / (pi2 * (q * q + s * s).powi(2))
                        }).sum();
                        norm * w
                    })
                    .collect()
            })
            .collect();
        RootKernel { tables }
    }
    fn s_at(i: usize) -> f64 {
        let t = i as f64 / (ROOT_POINTS - 1) as f64;
        ROOT_REACH * t * t
    }
    /// The kernel at `s` blocks, seen through squares `3^level` times smaller than the block.
    pub fn at(&self, level: u32, s: f64) -> f64 {
        let t = &self.tables[(level as usize).min(ROOT_LEVELS - 1)];
        if s >= ROOT_REACH {
            return 0.0;
        }
        let f = (s / ROOT_REACH).sqrt() * (ROOT_POINTS - 1) as f64;
        let i = (f.floor() as usize).min(ROOT_POINTS - 2);
        let u = f - i as f64;
        t[i] * (1.0 - u) + t[i + 1] * u
    }
}

impl Default for RootKernel {
    fn default() -> Self {
        Self::new()
    }
}

/// A soft tier's field at the middle of square `(x, y)` of level `r`, `tier >= r`: every block
/// within [`ROOT_REACH`] in three dimensions, its push times the kernel.
pub fn soft_tier(kern: &RootKernel, seed: u64, tier: u32, r: u32, x: i64, y: i64) -> f64 {
    let k = tier - r;
    let b = pow3(k) as f64; // squares to a block
    let (ux, uy) = (x as f64 / b, y as f64 / b); // the square's middle, in blocks
    let (bx0, by0) = (up(x, k), up(y, k));
    let mut sum = 0.0;
    for bz in -2i64..=2 {
        for by in by0 - 2..=by0 + 2 {
            for bx in bx0 - 2..=bx0 + 2 {
                let d = ((ux - bx as f64).powi(2) + (uy - by as f64).powi(2) + (bz as f64).powi(2)).sqrt();
                if d < ROOT_REACH {
                    sum += push(seed, tier, bx, by, bz) as f64 * kern.at(k, d);
                }
            }
        }
    }
    sum
}

// ---------------------------------------------------------------------------------------
// the strip: how much each size adds
// ---------------------------------------------------------------------------------------

/// How much each size adds, per factor of three in size, for a window: `Delta^2(k)` of the
/// ladder (RIPPLES-1 C6, "The slope, derived"), `sum_j sigma^2 G(3^j k)` with
/// `G(x) = x^3 |W(x)|^2`, in units where a whole ladder's mean is one.
pub struct Spectrum {
    /// The cube's `|W(x)|^2` averaged over directions: on a grid in `ln x` up to [`SHARP_LOG_TOP`],
    /// then on a grid in `x` up to [`SHARP_TOP`].
    sharp: Vec<f64>,
    /// `integral x^2 |W(x)|^2 dx` for each staked window, in `Window::STAKED` order.
    m0: [f64; 4],
}

const SHARP_LN_LO: f64 = -9.0; // x = 1.2e-4
const SHARP_LOG_TOP: f64 = 8.0;
const SHARP_LOG_POINTS: usize = 161;
const SHARP_TOP: f64 = 60.0;
const SHARP_DX: f64 = 0.2;
/// Gauss-Legendre nodes on each of the octant's two angles.
const SHARP_NODES: usize = 64;
/// Past [`SHARP_TOP`] the cube's angle-averaged `|W|^2` is taken as its smooth fall, `12 pi / x^4`
/// (its covariogram's slope at the origin, `-S / (4 V) = -3/2`); what it leaves out is a wiggle in
/// `x`, not in `ln x`, and moves `A_1` by under `1e-3`.
const SHARP_TAIL: f64 = 12.0 * std::f64::consts::PI;

/// Gauss-Legendre nodes and weights on `[-1, 1]`.
pub fn gauss_legendre(n: usize) -> Vec<(f64, f64)> {
    (1..=n)
        .map(|i| {
            let mut x = (std::f64::consts::PI * (i as f64 - 0.25) / (n as f64 + 0.5)).cos();
            let mut dp = 1.0;
            for _ in 0..100 {
                let (mut p0, mut p1) = (1.0, x);
                for k in 2..=n {
                    let k = k as f64;
                    (p0, p1) = (p1, ((2.0 * k - 1.0) * x * p1 - (k - 1.0) * p0) / k);
                }
                dp = n as f64 * (x * p1 - p0) / (x * x - 1.0);
                let dx = p1 / dp;
                x -= dx;
                if dx.abs() < 1e-15 {
                    break;
                }
            }
            (x, 2.0 / ((1.0 - x * x) * dp * dp))
        })
        .collect()
}

fn sinc(y: f64) -> f64 {
    if y.abs() < 1e-12 {
        1.0
    } else {
        y.sin() / y
    }
}

impl Spectrum {
    pub fn new() -> Spectrum {
        Spectrum::with_nodes(SHARP_NODES)
    }

    /// The spectrum with the cube's direction average taken on `nodes` by `nodes` points of the octant.
    pub fn with_nodes(nodes: usize) -> Spectrum {
        let gl = gauss_legendre(nodes);
        let q = std::f64::consts::FRAC_PI_4;
        // the octant: mu = cos theta in [0, 1], phi in [0, pi/2]; weights sum to one
        let dirs: Vec<[f64; 4]> = gl
            .iter()
            .flat_map(|&(a, wa)| {
                let mu = 0.5 * (a + 1.0);
                let st = (1.0 - mu * mu).sqrt();
                gl.iter().map(move |&(b, wb)| {
                    let ph = q * (b + 1.0);
                    [st * ph.cos(), st * ph.sin(), mu, 0.5 * wa * q * wb / std::f64::consts::FRAC_PI_2]
                })
            })
            .collect();
        let avg = |x: f64| dirs.iter().map(|d| (sinc(0.5 * x * d[0]) * sinc(0.5 * x * d[1]) * sinc(0.5 * x * d[2])).powi(2) * d[3]).sum::<f64>();
        let sharp = Self::sharp_grid().into_iter().map(avg).collect();
        let mut s = Spectrum { sharp, m0: [0.0; 4] };
        for (k, w) in Window::STAKED.iter().enumerate() {
            s.m0[k] = s.moment(*w);
        }
        s
    }

    /// The points the cube's average is taken at.
    fn sharp_grid() -> Vec<f64> {
        let lt = SHARP_LOG_TOP.ln();
        let mut g: Vec<f64> = (0..SHARP_LOG_POINTS).map(|i| (SHARP_LN_LO + (lt - SHARP_LN_LO) * i as f64 / (SHARP_LOG_POINTS - 1) as f64).exp()).collect();
        let n = ((SHARP_TOP - SHARP_LOG_TOP) / SHARP_DX).round() as usize;
        g.extend((1..=n).map(|i| SHARP_LOG_TOP + SHARP_DX * i as f64));
        g
    }

    /// `|W(x)|^2` (angle-averaged for the cube).
    pub fn w2(&self, w: Window, x: f64) -> f64 {
        match w.beta() {
            Some(b) => (-x.powf(b)).exp(),
            None => {
                let lt = SHARP_LOG_TOP.ln();
                let l = x.max(1e-300).ln();
                if l <= SHARP_LN_LO {
                    return 1.0;
                }
                if x >= SHARP_TOP {
                    return SHARP_TAIL / x.powi(4);
                }
                let f = if x < SHARP_LOG_TOP {
                    (l - SHARP_LN_LO) / (lt - SHARP_LN_LO) * (SHARP_LOG_POINTS - 1) as f64
                } else {
                    (SHARP_LOG_POINTS - 1) as f64 + (x - SHARP_LOG_TOP) / SHARP_DX
                };
                let i = (f.floor() as usize).min(self.sharp.len() - 2);
                let u = f - i as f64;
                self.sharp[i] * (1.0 - u) + self.sharp[i + 1] * u
            }
        }
    }

    /// `M_W(0) = integral x^2 |W(x)|^2 dx` (the cube's is `2 pi^2`; `Gamma(3 / beta) / beta` for the others).
    fn moment(&self, w: Window) -> f64 {
        // in ln x, from 1e-6 to 1e8, with the cube's tail added in closed form past the grid
        let (a, b, n) = (-14.0f64, 18.5f64, 40_000usize);
        let h = (b - a) / n as f64;
        let mut s = 0.0;
        for i in 0..=n {
            let x = (a + i as f64 * h).exp();
            let wt = if i == 0 || i == n { 0.5 } else { 1.0 };
            s += wt * x * x * x * self.w2(w, x) * h;
        }
        s
    }

    pub fn m0(&self, w: Window) -> f64 {
        self.m0[Window::STAKED.iter().position(|v| *v == w).unwrap_or(0)]
    }

    /// One tier's share at `x = k b`, scaled so that a whole ladder's mean over a factor of three is one.
    pub fn tier_g(&self, w: Window, x: f64) -> f64 {
        LN3 * x * x * x * self.w2(w, x) / self.m0(w)
    }

    /// The ladder's strength at wavenumber `k` (per cell) with tiers `lo ..= hi` lit, the newest
    /// at weight `newest` (0 to 1, as it appears).
    pub fn ladder(&self, w: Window, k: f64, lo: i32, hi: i32, newest: f64) -> f64 {
        (lo..=hi).map(|j| self.tier_g(w, 3f64.powi(j) * k) * if j == hi { newest } else { 1.0 }).sum()
    }

    /// The `n`-th harmonic of the infinite ladder in `ln k`, relative to its mean: RIPPLES-1 line
    /// R's `A_n = 2 |M_W(n omega)| / M_W(0)`, read off the curve.
    pub fn a_n(&self, w: Window, n: u32) -> f64 {
        self.a_n_at(w, n, 3.0)
    }

    /// [`Spectrum::a_n`] for a ladder whose blocks grow by `factor` a tier (3 is the beat's; 9 a plant).
    pub fn a_n_at(&self, w: Window, n: u32, factor: f64) -> f64 {
        let pts = 1024;
        let lf = factor.ln();
        let omega = std::f64::consts::TAU / lf;
        let (mut re, mut im, mut mean) = (0.0, 0.0, 0.0);
        for i in 0..pts {
            let u = lf * i as f64 / pts as f64;
            let d: f64 = (-60..=60).map(|j| self.tier_g(w, factor.powi(j) * u.exp())).sum();
            re += d * (n as f64 * omega * u).cos();
            im += d * (n as f64 * omega * u).sin();
            mean += d;
        }
        2.0 * re.hypot(im) / mean
    }

    /// The mean of the infinite ladder over one factor of three (one, by the scaling).
    pub fn ladder_mean(&self, w: Window) -> f64 {
        let pts = 512;
        (0..pts).map(|i| self.ladder(w, (LN3 * i as f64 / pts as f64).exp(), -60, 60, 1.0)).sum::<f64>() / pts as f64
    }
}

impl Default for Spectrum {
    fn default() -> Self {
        Self::new()
    }
}

/// The smooth start's strength at `k` per cell, in the same units: white noise of variance
/// `var` per cell, `Delta^2 = k^3 var / (2 pi^2)`, per factor of three.
pub fn noise_strength(k: f64, var: f64) -> f64 {
    LN3 * k * k * k * var / (2.0 * std::f64::consts::PI.powi(2))
}

// ---------------------------------------------------------------------------------------
// the clock: the scene's beats
// ---------------------------------------------------------------------------------------

/// Where the scene stands at a time on its clock.
#[derive(Clone, Copy, Debug, PartialEq)]
pub struct Phase {
    /// Tiers whose pushes are in the field, the newest at `fade` (0 to 1).
    pub lit: u32,
    pub fade: f64,
    /// The frame running, and how far through it (its cone grows over the first 0.8).
    pub running: Option<(u32, f64)>,
    /// The outlines of tiers 1, 2 and 3 (0 to 1 each), drawn while the blocks are named.
    pub outline: [f64; 3],
    /// The share of the right half that shows the smooth start.
    pub wipe: f64,
    /// The strip's weight.
    pub strip: f64,
    /// The beat (sentence) the clock is in.
    pub beat: usize,
}

/// The beats' times on the scene's clock: the same weights the story's card uses
/// ([`crate::Ladder::story_beat`]: words plus four), over the scene's hold.
pub fn beat_bounds() -> Vec<f64> {
    let s = story::scene(SCENE).sentences;
    let hold = story::reading_hold(SCENE);
    let w: Vec<f64> = s.iter().map(|x| x.split_whitespace().count() as f64 + 4.0).collect();
    let total: f64 = w.iter().sum();
    let mut b = vec![0.0];
    let mut acc = 0.0;
    for x in &w {
        acc += x;
        b.push(hold * acc / total);
    }
    b
}

fn ramp(x: f64, a: f64, b: f64) -> f64 {
    ((x - a) / (b - a)).clamp(0.0, 1.0)
}
fn ease(u: f64) -> f64 {
    let u = u.clamp(0.0, 1.0);
    u * u * (3.0 - 2.0 * u)
}

impl Phase {
    /// The scene at `t` seconds: beat 0 names the blocks; beat 1 runs frames 1 to 4; beat 2 runs
    /// frames 5 to 7 while the view pulls back; beat 3 brings in the smooth start; beat 4 holds.
    pub fn at(t: f64) -> Phase {
        let b = beat_bounds();
        let beat = (1..b.len()).find(|&i| t < b[i]).map_or(b.len().saturating_sub(2), |i| i - 1);
        let (b1, b2, b3, b4) = (b[1], b[2], b[3], b[4]);
        let outline = [0, 1, 2].map(|k| {
            let k = k as f64;
            ramp(t, b1 * (0.1 + 0.25 * k), b1 * (0.3 + 0.25 * k)) * (1.0 - ramp(t, b2, b2 + 0.4 * (b3 - b2)))
        });
        let frame_at = |t0: f64, t1: f64, first: u32, count: u32| -> Option<(u32, f64)> {
            if t < t0 || t >= t1 {
                return None;
            }
            let d = (t1 - t0) / count as f64;
            let i = ((t - t0) / d).floor().min(count as f64 - 1.0) as u32;
            Some((first + i, (t - t0 - i as f64 * d) / d))
        };
        let running = frame_at(b1, b2, 1, HELD_FRAMES).or_else(|| frame_at(b2, b3, HELD_FRAMES + 1, ZOOM_FRAMES));
        let (lit, fade) = match running {
            Some((n, u)) => (n, ramp(u, 0.8, 1.0)),
            None if t < b1 => (0, 0.0),
            None => (LAST_FRAME, 1.0),
        };
        let _ = b4;
        let wipe = 0.0;
        let strip = ramp(t, b2, b2 + 0.3 * (b3 - b2));
        Phase { lit, fade, running, outline, wipe, strip, beat }
    }

    /// The zoom on rails at `t`: home through beat 1, out by three a frame through beat 2, then held.
    pub fn zoom(t: f64) -> f64 {
        let b = beat_bounds();
        Z_HOME + ZOOM_FRAMES as f64 * LOG10_3 * ramp(t, b[2], b[3])
    }
}

/// Light's reach, in cells from the middle cell's centre to the cone's edge, `u` of the way through
/// frame `n` (the cone grows over the frame's first 0.8): from the edge of a tier-`(n - 1)` block
/// to the edge of a tier-`n` block. Under P-TRIPLE frame `n` hops `3^(n - 1)` cells, so the reach
/// after it is `(3^n - 1) / 2` cells, the half side of a tier-`n` block (whose edge is half a
/// cell further out).
pub fn reach(n: u32, u: f64) -> f64 {
    let a = pow3(n.saturating_sub(1)) as f64 / 2.0;
    let b = pow3(n) as f64 / 2.0;
    a + (b - a) * ease(u / 0.8)
}

// ---------------------------------------------------------------------------------------
// the field the view shows, cached
// ---------------------------------------------------------------------------------------

#[derive(Clone)]
struct Field {
    r: u32,
    soft: bool,
    /// Tiers summed in `base` are `1 .. lit`; `newest` is tier `lit`.
    lit: u32,
    x0: i64,
    y0: i64,
    nx: usize,
    ny: usize,
    base: Vec<f32>,
    newest: Vec<f32>,
    noise: Vec<f32>,
    /// The root-mean-square of the whole ladder over the squares (the colour's scale).
    rms: f64,
}

/// What the scene can be asked to plant (each a fault a gate must convict). `Default`: none.
#[derive(Clone, Copy, Debug, Default, PartialEq)]
pub struct Plants {
    /// The cone doubles its reach each frame instead of tripling it.
    pub doubling: bool,
    /// Tier 3's pushes drawn at this size instead of one (0: one).
    pub tier3_size: f64,
    /// A tier finer than a square is dropped instead of averaged over it ("under a pixel, not drawn").
    pub drop_fine: bool,
}

/// Story scene 13.
pub struct First {
    elapsed: f64,
    soft: bool,
    plants: Plants,
    field: Option<Field>,
    spectrum: OnceCell<Spectrum>,
    kernel: OnceCell<RootKernel>,
    /// Seconds since the scene was last drawn: back after a while away, the story starts again.
    away: f64,
    drawn: bool,
    /// The story on rails' own time in this scene, when it last asked for the zoom
    /// ([`Scene::zoom_at`]), and seconds since: the picture keeps the rails' time, so it waits
    /// while the view flies in, stands still while the story is paused, and matches the sentence.
    rail: Cell<Option<f64>>,
    rail_quiet: f64,
}

/// Seconds after the rails last asked for the zoom that the scene's clock stands still (a
/// pause); past this the clock runs by itself (exploring freely).
const RAIL_HOLD_S: f64 = 3.0;

impl Default for First {
    fn default() -> Self {
        Self::new()
    }
}

/// The colours: the slab where nothing is pushed yet, a push down, a push up; the light; the
/// smooth start's divide.
const MID: [f32; 3] = [44.0, 52.0, 56.0];
const DOWN: [f32; 3] = [72.0, 128.0, 204.0];
const UPC: [f32; 3] = [232.0, 168.0, 82.0];
const LIGHT: [u8; 3] = [255, 236, 190];

impl First {
    pub fn new() -> First {
        First::with(Plants::default())
    }
    pub fn with(plants: Plants) -> First {
        First { elapsed: 0.0, soft: false, plants, field: None, spectrum: OnceCell::new(), kernel: OnceCell::new(), away: 0.0, drawn: false, rail: Cell::new(None), rail_quiet: f64::INFINITY }
    }

    /// The scene's clock, seconds.
    pub fn clock(&self) -> f64 {
        self.elapsed
    }
    /// Set the clock (a host, or a test).
    pub fn set_clock(&mut self, t: f64) {
        self.elapsed = t.max(0.0);
    }
    pub fn phase(&self) -> Phase {
        Phase::at(self.elapsed)
    }
    pub fn soft(&self) -> bool {
        self.soft
    }
    pub fn set_soft(&mut self, soft: bool) {
        self.soft = soft;
    }
    pub fn window(&self) -> Window {
        if self.soft {
            Window::Root
        } else {
            Window::Sharp
        }
    }
    pub fn spectrum(&self) -> &Spectrum {
        self.spectrum.get_or_init(Spectrum::new)
    }
    fn kernel(&self) -> &RootKernel {
        self.kernel.get_or_init(RootKernel::new)
    }

    /// Tiers whose pushes are in the field now (the newest may be appearing).
    pub fn lit(&self) -> u32 {
        self.phase().lit
    }

    /// The tier whose blocks light's reach has closed over at the end of frame `n`: `n` under the
    /// tripling turn. With the doubling plant, the reach after `n` frames is `2^n - 1` cells, and
    /// the largest tier whose block edge (`3^j / 2`) it covers.
    pub fn closed_tier(&self, n: u32) -> u32 {
        if !self.plants.doubling {
            return n;
        }
        let r = (2f64.powi(n as i32) - 1.0) + 0.5;
        (0..=n).rev().find(|&j| pow3(j) as f64 / 2.0 <= r).unwrap_or(0)
    }

    /// Light's reach at the scene's clock, in cells to the cone's edge (`None` between frames).
    pub fn reach_now(&self) -> Option<f64> {
        self.phase().running.map(|(n, u)| {
            if self.plants.doubling {
                let (a, b) = (2f64.powi(n as i32 - 1) - 0.5, 2f64.powi(n as i32) - 0.5);
                a + (b - a) * ease(u / 0.8)
            } else {
                reach(n, u)
            }
        })
    }

    /// The tier-`j` push size (one, or the plant's).
    fn size(&self, j: u32) -> f64 {
        if j == 3 && self.plants.tier3_size != 0.0 {
            self.plants.tier3_size
        } else {
            1.0
        }
    }

    /// One tier's field over square `(x, y)` of level `r`: the exact mean of its pushes, or for a
    /// soft tier at least a square wide, its kernel sum.
    pub fn tier_value(&self, j: u32, r: u32, x: i64, y: i64, soft: bool) -> f64 {
        if self.plants.drop_fine && j < r {
            return 0.0;
        }
        let v = if soft && j >= r {
            soft_tier(self.kernel(), SEED, j, r, x, y)
        } else {
            let (s, n) = tier_sum(SEED, j, r, x, y);
            s as f64 / n as f64
        };
        self.size(j) * v
    }

    /// The whole ladder's field over a square with tiers `1 ..= lit` (no fade): the sum of tiers.
    pub fn field_value(&self, lit: u32, r: u32, x: i64, y: i64, soft: bool) -> f64 {
        (1..=lit).map(|j| self.tier_value(j, r, x, y, soft)).sum()
    }

    /// The square size a view asks for: the finest level at least [`SQUARE_MIN_EYE_PX`] across
    /// whose squares in view fit the budget. Returns the level and the view's box in cells.
    pub fn level_for(&self, view: &View) -> (u32, [f64; 4]) {
        let cell = cell_units();
        let px_cell = cell / view.px; // device pixels a cell spans at the focus
        let bx = self.view_box(view);
        let area = (bx[2] - bx[0]).max(1.0) * (bx[3] - bx[1]).max(1.0);
        let mut r = R_MIN;
        while r < R_MAX {
            let side = pow3(r) as f64;
            let enough = side * px_cell >= SQUARE_MIN_EYE_PX * view.dpr;
            let fits = area / (side * side) <= SQUARE_BUDGET as f64;
            if enough && fits {
                break;
            }
            r += 1;
        }
        (r, bx)
    }

    /// The part of the slab's plane the view shows, in cells: `[x_lo, y_lo, x_hi, y_hi]`.
    pub fn view_box(&self, view: &View) -> [f64; 4] {
        let cell = cell_units();
        let reg = view.region(0.0, 8.0 * view.dpr, crate::view::FAR_PX * view.px);
        if reg.empty {
            let h = 0.5 * view.width.max(view.height) * view.px / cell;
            return [-h, -h, h, h];
        }
        // a view tilted toward the horizon sees the slab run far off; it is drawn out to twice the
        // window's size about the focus, where its squares are under a pixel and fogged
        let h = 2.0 * view.width.max(view.height) * view.px / cell;
        let (fx, fy) = (view.focus[0] / cell, view.focus[1] / cell);
        [(reg.lo[0] / cell).max(fx - h), (reg.lo[1] / cell).max(fy - h), (reg.hi[0] / cell).min(fx + h), (reg.hi[1] / cell).min(fy + h)]
    }

    /// The squares of level `r` that cover a box of cells.
    fn squares(r: u32, bx: [f64; 4]) -> (i64, i64, usize, usize) {
        let side = pow3(r) as f64;
        let lo = |v: f64| (v / side - 0.5).floor() as i64;
        let hi = |v: f64| (v / side + 0.5).ceil() as i64;
        let (x0, y0) = (lo(bx[0]), lo(bx[1]));
        let (x1, y1) = (hi(bx[2]), hi(bx[3]));
        (x0, y0, (x1 - x0 + 1).max(1) as usize, (y1 - y0 + 1).max(1) as usize)
    }

    /// Bring the cached field up to the phase and the view: rebuilt when the level, the window or
    /// the box changes past its margin; a new tier added when the clock lights it.
    fn refresh(&mut self, view: &View) {
        let ph = self.phase();
        let (r, bx) = self.level_for(view);
        let soft = self.soft;
        let lit = ph.lit;
        let fits = self.field.as_ref().is_some_and(|f| {
            let side = pow3(f.r) as f64;
            f.r == r && f.soft == soft && f.lit <= lit && bx[0] >= (f.x0 as f64 - 0.5) * side && bx[1] >= (f.y0 as f64 - 0.5) * side && bx[2] <= ((f.x0 + f.nx as i64) as f64 - 0.5) * side && bx[3] <= ((f.y0 + f.ny as i64) as f64 - 0.5) * side
        });
        if !fits {
            // a margin of a fifth of the box on every side, so a slow zoom or pan does not rebuild each frame
            let (w, h) = (bx[2] - bx[0], bx[3] - bx[1]);
            let grown = [bx[0] - 0.2 * w, bx[1] - 0.2 * h, bx[2] + 0.2 * w, bx[3] + 0.2 * h];
            let (x0, y0, nx, ny) = Self::squares(r, grown);
            let mut f = Field { r, soft, lit: 0, x0, y0, nx, ny, base: vec![0.0; nx * ny], newest: vec![0.0; nx * ny], noise: Vec::new(), rms: 1.0 };
            f.noise = noise_rect(r, x0, y0, nx, ny).into_iter().map(|v| v as f32).collect();
            self.field = Some(f);
        }
        // add tiers until the field holds tiers 1 .. lit, the newest in `newest`
        loop {
            let f = self.field.as_ref().expect("built above");
            if f.lit >= lit {
                break;
            }
            let (r, x0, y0, nx, ny, next) = (f.r, f.x0, f.y0, f.nx, f.ny, f.lit + 1);
            let vals: Vec<f32> = (0..ny).flat_map(|j| (0..nx).map(move |i| (i, j))).map(|(i, j)| self.tier_value(next, r, x0 + i as i64, y0 + j as i64, soft) as f32).collect();
            let f = self.field.as_mut().expect("built above");
            for k in 0..f.base.len() {
                f.base[k] += f.newest[k];
            }
            f.newest = vals;
            f.lit = next;
            let n = f.base.len().max(1) as f64;
            f.rms = (f.base.iter().zip(&f.newest).map(|(a, b)| ((a + b) as f64).powi(2)).sum::<f64>() / n).sqrt().max(1e-9);
        }
    }

    /// The colour of a value, on the scale `scale` (a value of `scale` is a full colour).
    fn colour(v: f64, scale: f64) -> [u8; 4] {
        let t = (v / scale).clamp(-1.0, 1.0);
        let k = t.abs() as f32;
        let to = if t < 0.0 { DOWN } else { UPC };
        let c = |i: usize| (MID[i] + (to[i] - MID[i]) * k).round().clamp(0.0, 255.0) as u8;
        [c(0), c(1), c(2), 255]
    }

    /// Every mark of the picture through `view` at the scene's clock: the squares (solid) and the
    /// lines over them (block outlines, light's reach, the smooth start's divide). A pure function
    /// of the cached field, the clock and the view.
    pub fn marks(&mut self, view: &View) -> (Vec<Instance>, Vec<Instance>) {
        self.refresh(view);
        let ph = self.phase();
        let cell = cell_units();
        let f = self.field.as_ref().expect("refreshed");
        let side = pow3(f.r) as f64;
        let bx = self.view_box(view);
        let scale = 2.2 * f.rms;
        let mut solid = Vec::with_capacity(f.nx * f.ny);
        // the smooth start fills the right half from the divide outward as the wipe runs
        let right = bx[2].max(side);
        let wipe_to = side / 2.0 + ph.wipe * (right - side / 2.0);
        let w = (side * cell * 1.001) as f32;
        for j in 0..f.ny {
            let y = f.y0 + j as i64;
            let yc = y as f64 * side;
            if yc + side < bx[1] || yc - side > bx[3] {
                continue;
            }
            for i in 0..f.nx {
                let x = f.x0 + i as i64;
                let xc = x as f64 * side;
                if xc + side < bx[0] || xc - side > bx[2] {
                    continue;
                }
                let k = j * f.nx + i;
                let noise = x >= 1 && ph.wipe > 0.0 && xc <= wipe_to;
                let v = if noise {
                    f.noise[k] as f64
                } else if f.lit == 0 {
                    0.0
                } else {
                    f.base[k] as f64 + ph.fade * f.newest[k] as f64
                };
                let c = if f.lit == 0 && !noise { [MID[0] as u8, MID[1] as u8, MID[2] as u8, 255] } else { Self::colour(v, scale) };
                let t = if f.lit == 0 && !noise { 0.0 } else { (v / scale).clamp(-1.0, 1.0) };
                let h = ((0.35 + 1.15 * t.abs()) * side * cell) as f32;
                let zc = (0.5 * t * 1.4 * side * cell) as f32;
                solid.push(Instance::new(Kind::Box, [(xc * cell) as f32, (yc * cell) as f32, zc], [w, w, h]).colour(c));
            }
        }
        let mut thin: Vec<Instance> = Vec::new();
        let lift = (1.1 * side * cell) as f32;
        let px_cell = cell / view.px;
        let line = |a: [f64; 2], b: [f64; 2], wpx: f64, c: [u8; 4]| {
            let mut m = Instance::new(Kind::Line, [(a[0] * cell) as f32, (a[1] * cell) as f32, lift], [(wpx * view.px) as f32, 0.0, 0.0]).colour(c);
            m.aux = [(b[0] * cell) as f32, (b[1] * cell) as f32, lift];
            m
        };
        // the outlines of the blocks of tiers 1 to 3 while they are named, and of every lit tier faintly after
        for (k, a) in ph.outline.iter().enumerate() {
            let j = k as u32 + 1;
            let s = pow3(j) as f64;
            if *a <= 0.01 || s * px_cell < 5.0 * view.dpr {
                continue;
            }
            let alpha = (60.0 + 50.0 * k as f64) * a;
            let c = [BONE[0], BONE[1], BONE[2], alpha as u8];
            let wpx = (0.7 + 0.5 * k as f64) * view.dpr;
            let m0 = ((bx[0] / s) - 0.5).floor() as i64;
            let m1 = ((bx[2] / s) - 0.5).ceil() as i64;
            for m in m0..=m1 {
                let e = s * (m as f64 + 0.5);
                thin.push(line([e, bx[1]], [e, bx[3]], wpx, c));
            }
            let m0 = ((bx[1] / s) - 0.5).floor() as i64;
            let m1 = ((bx[3] / s) - 0.5).ceil() as i64;
            for m in m0..=m1 {
                let e = s * (m as f64 + 0.5);
                thin.push(line([bx[0], e], [bx[2], e], wpx, c));
            }
        }
        // light's reach: the middle block's cone, bright, and every block of its tier's own cone,
        // faint, while there are few enough to see
        if let (Some((n, u)), Some(rc)) = (ph.running, self.reach_now()) {
            let s = pow3(n) as f64;
            let sq = |c: [f64; 2], h: f64, wpx: f64, col: [u8; 4], out: &mut Vec<Instance>| {
                let (x0, y0, x1, y1) = (c[0] - h, c[1] - h, c[0] + h, c[1] + h);
                out.push(line([x0, y0], [x1, y0], wpx, col));
                out.push(line([x1, y0], [x1, y1], wpx, col));
                out.push(line([x1, y1], [x0, y1], wpx, col));
                out.push(line([x0, y1], [x0, y0], wpx, col));
            };
            let blocks_x = ((bx[2] - bx[0]) / s).ceil() as i64 + 1;
            let blocks_y = ((bx[3] - bx[1]) / s).ceil() as i64 + 1;
            if blocks_x * blocks_y <= 160 {
                let (m0, m1) = ((bx[0] / s).floor() as i64 - 1, (bx[2] / s).ceil() as i64 + 1);
                let (l0, l1) = ((bx[1] / s).floor() as i64 - 1, (bx[3] / s).ceil() as i64 + 1);
                let a = (110.0 * (1.0 - ramp(u, 0.85, 1.0))) as u8;
                for l in l0..=l1 {
                    for m in m0..=m1 {
                        if (m, l) != (0, 0) {
                            sq([m as f64 * s, l as f64 * s], rc, 0.9 * view.dpr, [LIGHT[0], LIGHT[1], LIGHT[2], a], &mut thin);
                        }
                    }
                }
            }
            let a = (255.0 * (1.0 - 0.6 * ramp(u, 0.85, 1.0))) as u8;
            sq([0.0, 0.0], rc, 2.2 * view.dpr, [LIGHT[0], LIGHT[1], LIGHT[2], a], &mut thin);
        }
        // the divide between the ladder and the smooth start
        if ph.wipe > 0.0 {
            let e = side / 2.0;
            thin.push(line([e, bx[1]], [e, bx[3]], 2.0 * view.dpr, [BONE[0], BONE[1], BONE[2], (220.0 * ph.wipe.min(1.0)) as u8]));
        }
        (solid, thin)
    }

    /// The live line: the frame, light's reach, the sizes pushed.
    pub fn line_text(&self) -> String {
        let ph = self.phase();
        let soft = if self.soft { " · soft blocks" } else { "" };
        match ph.running {
            Some((n, _)) => {
                let r = self.reach_now().unwrap_or(0.0).floor() as i64;
                let done = self.closed_tier(n - 1);
                let cells = if r == 1 { "cell" } else { "cells" };
                let pushed = match done {
                    0 => "no size pushed yet".to_string(),
                    1 => "1 size pushed".to_string(),
                    d => format!("{d} sizes pushed"),
                };
                format!("Frame {n} · light reaches {r} {cells} out · {pushed}{soft}")
            }
            None if ph.lit == 0 => format!("Frame 0 · blocks 3, 9 and 27 cells wide · none crossed yet{soft}"),
            None if ph.wipe > 0.0 => format!("Frame {} · left: {} sizes of push · right: one push per cell{soft}", LAST_FRAME, LAST_FRAME),
            None => format!("Frame {} · {} sizes pushed, from 3 to {} cells wide{soft}", LAST_FRAME, LAST_FRAME, pow3(LAST_FRAME)),
        }
    }

    /// The strip's curves in the panel's own coordinates (0 to 1 across, value up): the ladder for
    /// both windows and the smooth start, at `n` sizes from one cell to `3^8` cells.
    pub fn strip_curves(&self, n: usize) -> [Vec<[f64; 2]>; 3] {
        let ph = self.phase();
        let sp = self.spectrum();
        let lit = ph.lit as i32;
        let top = 8.0f64;
        let mut out: [Vec<[f64; 2]>; 3] = Default::default();
        for i in 0..n {
            let u = i as f64 / (n - 1) as f64;
            let size = 3f64.powf(top * u); // cells
            let k = 1.0 / size;
            let (s, rt) = if lit == 0 { (0.0, 0.0) } else { (sp.ladder(Window::Sharp, k, 1, lit, ph.fade), sp.ladder(Window::Root, k, 1, lit, ph.fade)) };
            out[0].push([u, s]);
            out[1].push([u, rt]);
            out[2].push([u, noise_strength(k, NOISE_VAR)]);
        }
        out
    }
}

/// One cell, in the scene's unit.
pub fn cell_units() -> f64 {
    PLANCK_LENGTH_M / 10f64.powi(FIRST_UNIT)
}

// #TODO Holon: Build each parent from the retained state of its 27 children. Compare its next
// write with the fine evolution before merging their marks.
impl Scene for First {
    fn name(&self) -> &'static str {
        "the first frame"
    }
    fn unit(&self) -> i32 {
        FIRST_UNIT
    }
    fn status(&self) -> Status {
        Status::Simulated
    }
    fn source(&self) -> &'static str {
        "The first frame's state as RIPPLES-1 (C6, line R) and RIPPLES-2 (line L) stake it, one seeded realisation computed live: nested blocks of 3^j cells, each read once when the tripling cone closes over it (tier j at frame j) and pushed up or down; the slab is a slice, each square the exact mean of the field over its cells. Every tier adds the same: forced by the closure price's fixed point. Right half: white noise, the most the Pauli cap allows a smooth start (Ripples.lean). The ripples' size is owed (campaign 122)."
    }
    fn span(&self) -> (f64, f64) {
        (FIRST_LO, FIRST_HI)
    }
    fn cut_below(&self) -> bool {
        true
    }
    fn cut_above(&self) -> bool {
        true
    }
    fn advance(&mut self, dt: f64) {
        let dt = dt.clamp(0.0, 0.1);
        if self.drawn {
            self.away = 0.0;
        } else {
            self.away += dt;
        }
        self.drawn = false;
        match self.rail.take() {
            Some(t) => {
                self.elapsed = t.max(0.0);
                self.rail_quiet = 0.0;
            }
            None => {
                self.rail_quiet += dt;
                if self.rail_quiet > RAIL_HOLD_S {
                    self.elapsed += dt;
                }
            }
        }
    }
    fn begin(&mut self, _n: u8) {
        self.elapsed = 0.0;
        self.soft = false;
        self.away = 0.0;
        self.rail_quiet = 0.0;
    }
    fn story(&self) -> &'static [u8] {
        &[SCENE]
    }
    fn chips(&self, _z: f64) -> Vec<Chip> {
        story::scene(SCENE).chips.to_vec()
    }
    fn readouts(&self, z: f64, width_px: f64) -> Vec<Readout> {
        let mut r = story::view_readouts(z, width_px);
        r.push(Readout { label: "sizes of block pushed", value: self.lit() as f64, unit: "sizes, each three times the last", engine_fn: "first::First::lit" });
        r.push(Readout { label: "what each size adds", value: 1.0, unit: "the same for every size (forced); relative units, the true size owed", engine_fn: "first::Spectrum::ladder_mean" });
        r.push(Readout { label: "the wiggle, these blocks", value: self.window().a1_record(), unit: "of the strength (derived, RIPPLES-1 line R)", engine_fn: "first::Window::a1_record" });
        r.push(Readout { label: "the largest wiggle the sky allows", value: SKY_BAR, unit: "Planck 2018, 95 %", engine_fn: "first::SKY_BAR" });
        r
    }
    fn control(&self) -> Option<Control> {
        Some(Control { label: story::scene(SCENE).control.unwrap_or("Sharp or soft blocks"), lo: 0.0, hi: 1.0, value: self.soft as u8 as f64, log: false, stops: Vec::new(), button: true })
    }
    /// The button: at or above a half the blocks are soft.
    fn set_control(&mut self, v: f64) {
        self.soft = v >= 0.5;
    }
    fn action_line(&self, _z: f64, _width_px: f64) -> Option<String> {
        Some(self.line_text())
    }
    fn travel(&self) -> Option<(f64, f64, f64)> {
        Some((Z_HOME, Z_END, story::reading_hold(SCENE)))
    }
    fn zoom_at(&self, t: f64) -> Option<f64> {
        self.rail.set(Some(t));
        Some(Phase::zoom(t))
    }
    fn tiles(&mut self, z: f64, clock: f64, alpha: f64) -> Vec<Tile> {
        let home = story::scene(SCENE).home;
        self.tiles_in(z, clock, alpha, &View::posed(z, FIRST_UNIT, home.1, home.2))
    }
    fn tiles_in(&mut self, _z: f64, _clock: f64, alpha: f64, view: &View) -> Vec<Tile> {
        // back after a while away, the story starts again from the cells
        if self.away > 1.0 {
            self.elapsed = 0.0;
            self.away = 0.0;
        }
        self.drawn = true;
        let (solid, thin) = self.marks(view);
        let t1 = faded(tile(0x5200_0300, 0, solid), alpha);
        let mut t2 = faded(tile(0x5200_0301, 1, thin), alpha);
        t2.params[PARAM_FLOOR] = 0.6;
        vec![t1, t2]
    }
    /// The spotlight on what each sentence names: a block three cells wide (beat 1), how far light
    /// has gone across it (beat 2), the clouds (beats 3 and 5), the strip of how much each size
    /// adds (beat 4).
    fn spotlight(&self, _z: f64, view: &View, beat: usize) -> Option<[f32; 3]> {
        let d = view.dpr as f32;
        let cell = cell_units();
        let proj = |p: [f64; 2]| view.project([p[0] * cell, p[1] * cell, 0.0]).map(|q| [q[0] as f32, q[1] as f32]);
        let (fw, fh) = ((view.width - view.inset_right).max(1.0) as f32, (view.height - view.inset_bottom).max(1.0) as f32);
        match beat {
            0 => {
                let h = pow3(1) as f64 / 2.0;
                let [x, y] = proj([0.0, 0.0])?;
                let [xe, _] = proj([h, h])?;
                Some([x, y, (xe - x).abs() * 1.5 + 10.0 * d])
            }
            1 => {
                let rc = self.reach_now()?;
                let [x, y] = proj([rc, rc])?;
                Some([x, y, 20.0 * d])
            }
            3 => {
                let pw = (300.0 * d).min(fw - 28.0 * d);
                let ph_ = (136.0 * d).min(0.32 * fh);
                let (x0, y1) = (14.0 * d, fh - 14.0 * d);
                Some([x0 + 0.5 * pw, y1 - 0.5 * ph_, 0.5 * pw.max(ph_) + 6.0 * d])
            }
            _ => {
                let [x, y] = proj([0.0, 0.0])?;
                Some([x, y, 0.3 * fw.min(fh)])
            }
        }
    }
    fn overlay(&self, _z: f64, view: &View) -> Overlay {
        let ph = self.phase();
        let d = view.dpr as f32;
        let (fw, fh) = ((view.width - view.inset_right).max(1.0) as f32, (view.height - view.inset_bottom).max(1.0) as f32);
        let mut o = Overlay::default();
        let cell = cell_units();
        let style = holon_draw::ui::HEADING;
        let say_at = |o: &mut Overlay, text: String, x: f32, y: f32, align: i8, c: [u8; 3], a: f64, at: Option<[f32; 2]>| {
            if a > 0.05 {
                o.labels.push(Label { at, text, x, y, align, style, colour: [c[0], c[1], c[2], (235.0 * a.min(1.0)) as u8] });
            }
        };
        let say = |o: &mut Overlay, text: String, x: f32, y: f32, align: i8, c: [u8; 3], a: f64| say_at(o, text, x, y, align, c, a, None);
        let proj = |p: [f64; 2]| view.project([p[0] * cell, p[1] * cell, 0.0]).map(|q| [q[0] as f32, q[1] as f32]);
        // a run of words kept inside the free window: its left edge, from a rough width per letter
        let keep = |x: f32, text: &str| x.min(fw - 8.0 * d - 8.2 * d * text.chars().count() as f32).max(8.0 * d);
        // the blocks named while their outlines are drawn: beside each middle block's corner, the
        // three stacked so they never overlap
        let mut floor_y = f32::INFINITY;
        for (k, a) in ph.outline.iter().enumerate() {
            let j = k as u32 + 1;
            let h = pow3(j) as f64 / 2.0;
            if let Some([x, y]) = proj([h, h]) {
                let text = format!("{} cells wide", story::plain_number(pow3(j) as f64));
                let ty = (y - 16.0 * d).min(floor_y - 17.0 * d);
                floor_y = ty;
                if ty > 4.0 * d {
                    let tx = keep(x + 6.0 * d, &text);
                    say_at(&mut o, text, tx, ty, -1, BONE, *a, Some([x, y]));
                }
            }
        }
        if let (Some((_, u)), Some(rc)) = (ph.running, self.reach_now()) {
            if let Some([x, y]) = proj([rc, rc]) {
                let text = "how far light has gone";
                let ty = (y - 18.0 * d).max(6.0 * d);
                say_at(&mut o, text.into(), keep(x + 6.0 * d, text), ty, -1, LIGHT, 1.0 - ramp(u, 0.9, 1.0), Some([x, y]));
            }
        }
        if ph.wipe > 0.0 {
            let side = self.field.as_ref().map_or(3.0, |f| pow3(f.r) as f64);
            if let Some([xd, _]) = proj([side / 2.0, 0.0]) {
                say(&mut o, "the ladder".into(), (xd - 14.0 * d).max(8.0 * d), 14.0 * d, 1, BONE, ph.wipe * 2.0);
                say(&mut o, "a smooth start".into(), (xd + 14.0 * d).min(fw - 8.0 * d), 14.0 * d, -1, BONE, ph.wipe * 2.0);
            }
        }
        // the strip: how much each size adds
        if ph.strip > 0.0 && ph.lit > 0 {
            let pw = (300.0 * d).min(fw - 28.0 * d);
            let ph_ = (136.0 * d).min(0.32 * fh);
            let (x0, y1) = (14.0 * d, fh - 14.0 * d);
            let y0 = y1 - ph_;
            let a = ph.strip;
            let mut bg = Instance::new(Kind::Quad, [x0 + 0.5 * pw, y0 + 0.5 * ph_, 0.0], [pw, ph_, 0.0]).colour([12, 16, 15, (205.0 * a) as u8]);
            bg.aux[0] = 8.0 * d;
            o.marks.push(bg);
            let (ix0, ix1) = (x0 + 12.0 * d, x0 + pw - 12.0 * d);
            let (iy0, iy1) = (y0 + 46.0 * d, y1 - 22.0 * d);
            // strength on a log scale, from a thousandth of the ladder's mean to three times it
            let (lo, hi) = (-3.0f64, 3f64.log10());
            let at = |p: [f64; 2]| [ix0 + (ix1 - ix0) * p[0] as f32, iy1 - (iy1 - iy0) * ((p[1].max(1e-9).log10() - lo) / (hi - lo)).clamp(0.0, 1.0) as f32];
            let seg = |a: [f32; 2], b: [f32; 2], w: f32, c: [u8; 4]| {
                let mut m = Instance::new(Kind::Line, [a[0], a[1], 0.0], [w, 0.0, 0.0]).colour(c);
                m.aux = [b[0], b[1], 0.0];
                m
            };
            // the axis, and a tick at every factor of three
            o.marks.push(seg([ix0, iy1], [ix1, iy1], 1.0 * d, [BONE[0], BONE[1], BONE[2], (120.0 * a) as u8]));
            for t in 0..=8 {
                let x = ix0 + (ix1 - ix0) * t as f32 / 8.0;
                o.marks.push(seg([x, iy1], [x, iy1 + 4.0 * d], 1.0 * d, [BONE[0], BONE[1], BONE[2], (100.0 * a) as u8]));
            }
            let curves = self.strip_curves(97);
            let soft = self.soft;
            let cols = [(AMBER, if soft { 0.45 } else { 1.0 }), (SAGE, if soft { 1.0 } else { 0.55 }), (BONE, ph.wipe)];
            for (c, (rgb, w)) in curves.iter().zip(cols) {
                if w <= 0.02 {
                    continue;
                }
                for p in c.windows(2) {
                    if p[0][1] <= 1e-3 && p[1][1] <= 1e-3 {
                        continue;
                    }
                    o.marks.push(seg(at(p[0]), at(p[1]), 2.0 * d, [rgb[0], rgb[1], rgb[2], (255.0 * a * w) as u8]));
                }
            }
            say(&mut o, "how much each size adds".into(), x0 + 12.0 * d, y0 + 6.0 * d, -1, BONE, a);
            say(&mut o, "small".into(), ix0, iy1 + 5.0 * d, -1, BONE, 0.8 * a);
            say(&mut o, "large".into(), ix1, iy1 + 5.0 * d, 1, BONE, 0.8 * a);
            say(&mut o, "sharp blocks".into(), ix1, y0 + 24.0 * d, 1, AMBER, a);
            say(&mut o, "soft blocks".into(), ix1 - (8.2 * 12.0 + 14.0) * d, y0 + 24.0 * d, 1, SAGE, a);
            if ph.wipe > 0.0 {
                let u = 0.09;
                let p = at([u, noise_strength(1.0 / 3f64.powf(8.0 * u), NOISE_VAR)]);
                say(&mut o, "a smooth start".into(), p[0] + 10.0 * d, p[1] - 8.0 * d, -1, BONE, ph.wipe);
            }
        }
        o
    }
}
