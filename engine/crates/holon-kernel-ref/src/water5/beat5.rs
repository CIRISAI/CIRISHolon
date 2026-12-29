//! The beat's referee (`engine/kernel/briefs/CELLS.md`, brief 24, B2 to B8): the sound walked alone at its own tick,
//! the flow's own passes run once a beat, three looks that give the next beat's length, and the fold. And S6a's
//! (`engine/kernel/briefs/TOW.md`, brief 46, T1), which is this beat with the tow of step 8 switched on.
//!
//! The kernel's text is typed from this comment. Every line below is one order of `+ − · /`, the square root,
//! `floor`, `abs` and `N` (nearest, ties to even, B5 of `FLOW.md`); a bracket is a rounding; a sum of three without
//! brackets is taken from the left. `fl(M)` is an integer's own conversion. `SZ`, `NC`, the faces' indices, the
//! stores and the passes `vel`, `carry`, `read`, `kick`, `exch`, `cond`, `guard` are `FLOW.md`'s. An "inner face" is
//! an x face with `i > 0`, a y face with `j > 0`, a z face with `k > 0`, of the composite `c`; `b` is the composite
//! under it that way (`c − 1`, `c − NX`, `c − SZ`), `a` is `c`.
//!
//! # The state, from `$BW5`
//!
//! Arrays of 8 bytes an entry, 0x28000 apart, indexed as the flow's: a composite `(k·NY + j)·NX + i`, an x face
//! `(k·NY + j)·(NX + 1) + i`, a y face `(k·(NY + 1) + j)·NX + i`, a z face as a composite, with one layer more.
//!
//! | offset | array | an entry for | holds |
//! |---|---|---|---|
//! | 0x0 | `C2` | a composite, f64, kept | the square of the sound's speed, as the last read used it |
//! | 0x28000 | `SL` | a composite, f64, kept | the slow pressure's rate, Pa/s |
//! | 0x50000 | `MISS` | a composite, f64, kept | the pressure the walk did not foresee, Pa |
//! | 0x78000, 0xA0000 | `T0`, `T1` | a composite, f64, kept | the temperature two beats' ends ago, and one |
//! | 0xC8000, 0xF0000 | `D0`, `D1` | a composite, i64, kept | the store `M` two beats' ends ago, and one |
//! | 0x118000 | `SU`, `SV`, `SW` | a face, f64 | the walk's speeds |
//! | 0x190000 | `AU`, `AV`, `AW` | a face, f64 | their sums |
//! | 0x208000 | `RX`, `RY`, `RZ` | a face, f64 | the tick over the edge and the face's mass; 0: no push |
//! | 0x280000, 0x2A8000 | `RP`, `RQ` | a composite, f64 | the walk's pressure without and with the squeeze |
//! | 0x2D0000, 0x2F8000 | `SP`, `CS` | a composite, f64 | the sum of `RQ`, then its mean; 0.3 of the sound's speed |
//! | 0x320000, 0x348000, 0x370000 | `MR`, `MU`, `MD` | a composite, f64 | the masses that go level, up, down |
//! | 0x398000 | `PD` | a composite, f64 | what a z face adds to the pressure of a composite that is not full |
//!
//! The head stands at 0x3C0000, and its words are [`Head`]'s, in the brief's places. The kept arrays are the box's
//! own entries, `NC` each. Scratch is written before it is read in every beat, the walls' entries with it.
//!
//! # A beat of `m` ticks
//!
//! `fm = fl(m)`. `dt = f_dt()`; `left = tmax − time`. Where `left < 2·fm·dt` (`(2·fm)·dt`): `dt = left/fm` where
//! `left ≤ fm·dt`, and that beat ends the span; else `dt = left/(2·fm)`. So no sliver of a beat is left at a span's
//! end. `D = fm·dt`. `h` is `D` where `seen = 0` and else `Dp`.
//!
//! 1. *Set up.* `f_rest`, the kernel's own (its layers at rest wake). `vel`. `tx = dt/dx`, `ty = dt/dy`, `tz =
//!    dt/dz`; `rxy = dx/dy`, `rxz = dx/dz`; `hx = dt·gx`, `hy = dt·gy`, `hz = dt·g`. For every composite:
//!    `MR = fl(M)·R40`; full: `RP = PT`, `PD = 0`, `MU = MD = MR`; shared: `RP = PL`, `PD = pamb − PL`, `MU = 0`,
//!    `MD = 1/VS`; empty: `RP = PL`, `PD = pamb − PL`, `MU = MD = 0`. `C2 ← 0.0` unless full and `C2 > 0`. `CS =
//!    0.3·sqrt(C2)`. `SP = 0`. `src = (SL·h)/fm`, 0.0 where `C2` is not over 0. For every face: `SU = UX`, `AU = 0`,
//!    `RX = 0`; for every inner one, with `mf = 0.5·(MR[b] + MR[a])` level and `(1 − wd(b))·MR[b] + wd(a)·MR[a]`
//!    upright: where `mf > 2^−20`, `RX = tx/mf`. `V` and `W` the same with `ty` and `tz`.
//! 2. *The walk*, `m` times. For every composite, on the speeds before this tick's push, `u0`, `v0`, `w0` its lower
//!    faces and `u1`, `v1`, `w1` its upper:
//!    - `ix = u0·(u0 > 0 ? MR[c − 1] : MR[c]) − u1·(u1 > 0 ? MR[c] : MR[c + 1])`; `iy` with `v` and `c ∓ NX`;
//!      `iz = w0·(w0 > 0 ? MU[c − SZ] : MR[c]) − w1·(w1 > 0 ? MR[c] : MD[c + SZ])`. A composite's own mass is `MR`
//!      both ways: `in` counts in a full one alone, whose three masses are one. A wall's speed is 0.
//!    - `in = (tx·ix + ty·iy) + tz·iz`; `RP ← RP + (C2·in + src)`.
//!    - `d = ((u0 − u1) + (v0 − v1)·rxy) + (w0 − w1)·rxz`. `RQ = RP + (MR·d)·(2·d + CS)` where `C2 > 0` and `d > 0`,
//!      else `RP`. `SP ← SP + RQ`.
//!
//!    Then for every face: `AU ← AU + SU`; where `RX > 0`: `SU ← SU + (RX·(RQ[b] − RQ[a]) + hx)`; `V` with `hy`; `W`:
//!    `SW ← SW + (RZ·((RQ[b] + PD[b]) − (RQ[a] + PD[a])) − hz)`. The kernel does a row's composites, then that row's
//!    lower faces, row by row; no row reads a speed that a row before it pushed, so the bits are the two passes'.
//!    Layers over `top + 1`, `top` the highest layer with water, hold no mass and no speed: walked or left, the same.
//! 3. *Its end.* `UX ← AU/fm`, and `cour` is the greatest of `abs(UX)·tx`, `abs(UY)·ty`, `abs(UZ)·tz`, by `>` from 0.
//!    `SP ← SP/fm` where full, else 0.0.
//! 4. `carry(D)`, on these speeds.
//! 5. *The work.* For every inner face: `w = (UX·(D/dx))·WVX`; `s = fl(M[b]) + fl(M[a])`, the masses after the carry;
//!    where `w ≠ 0` and `s > 0`: `q = fl(M[b])/s`; `X = N((((1 − q)·SP[b] + q·SP[a])·w)·S18)`; `E[b] −= X`; `E[a] +=
//!    X`. No face reads what another writes, so the order is free.
//! 6. `vel`, on the momenta and the new masses; `read`, which lays `C2` for each composite it answers.
//! 7. *The pressure.* `wt = (fm + 1)/(2·fm)`. For every composite `Q ← 0.0`; one that was full before the read and is
//!    full after it: `ms = PT − RP`; `P ← SP + wt·ms`; `PL ← P`; `SL ← SL + ms/h`; `MISS ← ms`, but 0.0 where `seen =
//!    0`. Every other: `SL ← 0.0`, `MISS ← 0.0`, and its `P` and `PL` stay the read's.
//! 8. `kick(D)`. `exch(dt)`, `m` times. The tow, where it is on. Where `heat > 0`: `cond(D)` with `$fCap =
//!    0.125·fm`, which is 0.125 again after it. `guard`. `time ← time + D`, but `time ← tmax` where the beat ends the
//!    span. `ticks += 1`, `beats += 1`, `sticks += m`.
//!
//!    *The tow* is off in S5h and on in S6a. What the exchanges move from layer to layer takes its share of the
//!    motion along the layer with it. `f` is an inner x face with `P = PX`, or an inner y face with `P = PY`; `f⁺`
//!    and `f⁻` are the same face one layer up and down.
//!    - Before the first exchange, on the stores as `kick` leaves them, for every `f`: `s = M[b] + M[a]`, one sum of
//!      two integers; `q[f] = fl(P[f])/fl(s)`, 0.0 where `s` is not over 0.
//!    - Over the `m` exchanges, in integers, from 0: `U[c]` gains every `Dm` that rises from `c` to the composite
//!      over it, and every `Mu` of the pair whose lower one is `c`; `W[c]` gains every `Md` of the pair whose upper
//!      one is `c`. A `Dm` that leaves through the lid counts in neither. So `U` is 0 in the top layer, and `W` in
//!      the lowest.
//!    - After the last exchange, for every `f` and for `c = b`, then `c = a`: `X = N(q[f]·fl(U[c]))`; `P[f] −= X`;
//!      `P[f⁺] += X`; `Y = N(q[f]·fl(W[c]))`; `P[f] −= Y`; `P[f⁻] += Y`. No `q` reads what is laid here, so the
//!      order is free. `M`, `E` and `PZ` stay as the exchanges leave them.
//! 9. *The crossing.* A surface that passes from one layer of composites to the next is foreseen from the masses,
//!    before the looks turn them over. `turned`: a composite was full before the read and is not after it, or is and
//!    was not. `dtn = f_dt()`, the next beat's tick. `cross`, in seconds, begins infinite and is the least, by `<`,
//!    of every composite's `t` where `seen > 0`, with `gain(c, f) = ((fl(M − D1)·R40)·f)/D`:
//!    - one that shares its room, where `g = gain(c, VS) > 0`: `t = (1 − (fl(M)·R40)·VS)/g − dtn`. It is full a tick
//!      after that.
//!    - a full one in the top layer or under one that is not full, `a`. It opens at the medium's pressure once `a`
//!      holds less than 0.02 of a composite. `t = 0` where `PT ≤ pamb`; else, where `g = gain(c, C2) < 0`, `(0.5·(PT
//!      − pamb))/(−g)`, half the way, for the fall gathers speed; else infinite. Where `a` shares its room and
//!      `PHI[a] ≥ 0.02`, `t` is `(PHI[a] − 0.02)/(−g)` where that is over it, with `g = gain(a, VS)`, and infinite
//!      where that `g` is not under 0.
//!
//!    *The looks.* `r = D/h`; `sp = pmax − pamb`; `look = 0`, `who = 0`. For every composite not empty, in this
//!    order, each taking the two where it is `>` the look: where `seen = 2`, `abs((T − T1) − (T1 − T0)·r)/aT`, who 1,
//!    and `((abs(fl(M − D1) − fl(D1 − D0)·r)·R40)·VS)/aR`, who 2; where `sp > 0`, `abs(MISS)/(aP·sp)`, who 3. For
//!    every composite, empty ones too: `T0 ← T1`, `T1 ← T`, `D0 ← D1`, `D1 ← M`. `seen` gains 1 to 2 at most. `Dp ←
//!    D`.
//! 10. *The next beat.* `n = 8`; `max(free, fm) + 1` where less; where `look > 0`, `floor(fm·sqrt(1/look))` where
//!     less; where `cour > 0`, `floor(0.4/cour)` where less; 1 where `n < 1`. `n` is what the looks allow. `single ←
//!     6` where `turned`, else `single − m`, and 0 where that is under 0. `c = 1` where `single > 0`; else `n`, but
//!     `floor(cross/dtn)` where that is less, and 1 where that is under 1. `mnext ← c`; `free ← n` where `c < n`,
//!     else 0. So a beat ends before a composite fills, the crossing is walked by single ticks, and the beat after it
//!     has the length that the looks allow. With no crossing `free` is 0 and `mnext` is `n`. Where `seen` is laid 0,
//!     `free` and `single` are.
//!
//! # The fold
//!
//! `f_fold` tries y, then x, on the box as y left it, and then lays `ask = 0`. Along x: `NX > 1`; faces 0 and 1 of
//! kind 0; `gx = 0`; every `PX` 0 and every `UX` 0 to the bit; and every entry with `i > 0` equal in its bits to the
//! one at `i − 1`, in each kept array of a composite, a y face and a z face, the flow's (B12 of `FLOW.md`) and the
//! seven here. Along y the same with `NY`, faces 2 and 3, `gy`, `PY`, `UY`, `j` and the x faces. A direction that
//! folds keeps its entries at 0, laid as a box of side 1 lays them (the faces across are 0: two a row); `NX` or `NY`
//! is 1; `NC`, `SZ` follow; `fold` gains 1 for x, 2 for y. **Every scratch array of the flow is cleared at a fold and
//! at an opening**: the walls' faces of one shape stand where the other had inner ones, and the passes read a wall's
//! amounts as 0. `held` is 0 while nothing is folded. At each direction folded, before its side changes, every
//! account and every count after `ticks` goes to `held` as the calls would tell it, `held + S·own`, and its own
//! starts from 0; the flow's five bases go to `held` where nothing was folded before; then the flow's bases are the
//! new slice's own sums, as `f_pool` lays them. `ticks` runs on: it is not multiplied, and its place in `held` stays
//! 0.
//!
//! While folded, `S` is `fnx`, `fny` or their product, by what is folded. An account is `held + S·own`, but `pw0`,
//! `pw1`, `face0`, `face1` count `S/fnx` where x is folded, and `pw2`, `pw3`, `face2`, `face3` `S/fny` where y is.
//! `off`, `guards`, `isoFail`, `bad` are `held + S·own`. A ledger is B12's, on `S` times the slice's sums, these
//! accounts and the held bases. An opening lays these totals and the held bases back in the flow, `held` to 0, every
//! entry of the kept arrays, `fold = 0` and `ask = 1`. With nothing folded it does nothing.
//!
//! # The calls
//!
//! `f_begin` lays the pages 0, `mnext = ask = 1`, `fnx = NX`, `fny = NY`, and the acuity it finds, or 0.3, 1e-3,
//! 0.03. A tick outside a beat (`f_tick`, `f_ticks`, `f_settle`) lays `seen = 0` and `SL = 0` first. `f_pool`, past
//! its refusals 4 and 2, opens, then lays `seen = 0`, `SL = 0`, `mnext = 1`. `f_face`, `f_push`, `f_pool`, `f_settle`
//! that are taken lay `ask = 1`. `f_face(s, 1, T)` on a wall across a folded direction, and `f_push` with a push
//! along one that is not 0, open first. `f_digest` opens first. `f_fold`, `f_open`, `f_beats` give code 4 with no box
//! laid. `f_acuity` lays `seen = 0` and `mnext = 1`.

use super::flow::{nn, Flow, Fnv, Gross, EMPTY, FACE, FULL, LIM, MMIN, N_ACC, PW, R40, S18, SHARED};
use super::phase::Phases;

/// The least mass over which a face is pushed, kg/m³: `MMIN` units.
const MF_MIN: f64 = MMIN as f64 * R40;
const CQ: f64 = 2.0;
const CL: f64 = 0.3;
/// The most ticks of a beat, and the most of a composite that a beat crosses.
pub const MOST: i32 = 8;
const CROSS: f64 = 0.4;
/// The single ticks after a composite has turned full or open: the sound crosses one there and back in some four and
/// a half, and the composite can turn again on its return.
const SINGLE: i32 = 6;
/// A composite whose condensed water fills less of its room than this leaves the one under it open (the read's own).
const THIN: f64 = 0.02;
/// The acuity until a call hands another: kelvins, a share of the density, a share of the pressure's span.
pub const ACUITY: [f64; 3] = [0.3, 1e-3, 0.03];
/// `f_acuity` takes a number over 0.0 and under this one.
pub const ACUITY_MAX: f64 = 1.0e6;

/// The head's words (B1).
#[derive(Clone, Copy, Debug, Default, PartialEq)]
pub struct Head {
    pub mnext: i32,
    pub seen: i32,
    pub who: i32,
    pub fold: i32,
    pub ask: i32,
    pub fnx: i32,
    pub fny: i32,
    pub free: i32,
    pub single: i32,
    pub beats: i64,
    pub sticks: i64,
    pub dp: f64,
    pub look: f64,
    pub cour: f64,
    pub acuity: [f64; 3],
}

/// The walk's scratch.
#[derive(Clone, Default)]
pub struct Walk {
    pub s: [Vec<f64>; 3],
    pub a: [Vec<f64>; 3],
    pub r: [Vec<f64>; 3],
    pub rp: Vec<f64>,
    pub rq: Vec<f64>,
    pub sp: Vec<f64>,
    pub cs: Vec<f64>,
    pub mr: Vec<f64>,
    pub mu: Vec<f64>,
    pub md: Vec<f64>,
    pub pd: Vec<f64>,
}

/// The flow and its beat.
pub struct Cells {
    pub flow: Flow,
    pub head: Head,
    pub sl: Vec<f64>,
    pub miss: Vec<f64>,
    pub t0: Vec<f64>,
    pub t1: Vec<f64>,
    pub d0: Vec<i64>,
    pub d1: Vec<i64>,
    pub held_acc: [i128; N_ACC],
    pub held_base: [i128; 5],
    pub held_count: [i64; 5],
    pub w: Walk,
    /// S6a's switch: what the slip moves from layer to layer takes its motion along (step 8). It is off in S5h.
    pub tow: bool,
    /// `U` and `W` of the last beat with the tow on.
    pub gross: Gross,
    /// The referee's planted faults (`tests/kernel5h_ref.rs`): 0 none; 1 the walk's last speed for its mean; 2 the
    /// pressure of the last tick for the mean; 3 the read's own push kept in the work (`Q`); 4 a fold that asks no
    /// likeness of the energies; 5 the crossing not foreseen. The tow's (`tests/kernel6a_ref.rs`): 6 the face that an
    /// amount leaves keeps it; 7 the share by the mass of one composite; 8 the quotients formed after the exchanges;
    /// 9 the last tick's masses for the beat's; 10 the net of a pair for its gross.
    pub plant: u32,
}

/// An entry's bits.
trait Bits: Copy + Default {
    fn bits(self) -> u64;
}
impl Bits for f64 {
    fn bits(self) -> u64 {
        self.to_bits()
    }
}
macro_rules! whole_bits {
    ($($t:ty),*) => { $(impl Bits for $t { fn bits(self) -> u64 { self as u64 } })* };
}
whole_bits!(i64, i32, u8, i8);

/// Every entry past the first along `ax` (0 x, 1 y) has its lower neighbour's bits.
fn alike<T: Bits>(v: &[T], d: [usize; 3], ax: usize) -> bool {
    let st = if ax == 0 { 1 } else { d[0] };
    (0..v.len()).all(|e| (if ax == 0 { e % d[0] } else { e / d[0] % d[1] }) == 0 || v[e].bits() == v[e - st].bits())
}

/// The first slice along `ax`, packed to the front.
fn pack<T: Bits>(v: &mut Vec<T>, d: [usize; 3], ax: usize) {
    *v = (0..v.len()).filter(|e| (if ax == 0 { e % d[0] } else { e / d[0] % d[1] }) == 0).map(|e| v[e]).collect();
}

/// The slice of shape `d` written over the shape `to`: the first entry along a folded direction for each place.
fn spread<T: Bits>(v: &mut Vec<T>, d: [usize; 3], to: [usize; 3], fold: i32) {
    let mut out = Vec::with_capacity(to[0] * to[1] * to[2]);
    for k in 0..to[2] {
        for j in 0..to[1] {
            for i in 0..to[0] {
                let (i, j) = (if fold & 1 != 0 { 0 } else { i }, if fold & 2 != 0 { 0 } else { j });
                out.push(v[(k * d[1] + j) * d[0] + i]);
            }
        }
    }
    *v = out;
}

/// The inner level faces whose upper composite is `a`: the axis (0 x, 1 y), the face, and the composite under it.
fn level(f: &Flow, a: usize) -> impl Iterator<Item = (usize, usize, usize)> {
    let (i, j, k) = (a % f.nx, a / f.nx % f.ny, a / f.sz);
    let x = (i > 0).then(|| (0, a + k * f.ny + j, a - 1));
    let y = (j > 0).then(|| (1, a + k * f.nx, a - f.nx));
    x.into_iter().chain(y)
}

/// `$do!(array, its shape's kind)` over every kept array but the faces' across: 0 a composite's, 1 an x face's, 2 a y
/// face's, 3 a z face's.
macro_rules! kept {
    ($s:ident, $do:ident) => {
        kept!(@ $do, 0, $s.flow, m, e, p, pt, pl, q, t, vs, phi, vw, ks, fl, fi, fv, xv, xi, xl, vl, ul, xh, vh, uh, ml, mh, elv, elp, st, set, ice, lph, c2);
        kept!(@ $do, 0, $s, sl, miss, t0, t1, d0, d1);
        kept!(@ $do, 1, $s.flow, px, ux);
        kept!(@ $do, 2, $s.flow, py, uy);
        kept!(@ $do, 3, $s.flow, pz, uz);
    };
    (@ $do:ident, $k:expr, $o:expr, $($f:ident),*) => { $($do!($o.$f, $k, stringify!($f));)* };
}

impl Cells {
    pub fn new(flow: Flow) -> Cells {
        Cells {
            flow,
            head: Head::default(),
            sl: Vec::new(),
            miss: Vec::new(),
            t0: Vec::new(),
            t1: Vec::new(),
            d0: Vec::new(),
            d1: Vec::new(),
            held_acc: [0; N_ACC],
            held_base: [0; 5],
            held_count: [0; 5],
            w: Walk::default(),
            tow: false,
            gross: Gross::default(),
            plant: 0,
        }
    }

    /// The flow with no number handed, on a reader that is booted or not.
    pub fn new_unhanded(ph: Phases) -> Cells {
        Cells::new(Flow::new_unhanded(ph))
    }

    // ------------------------------------------------------------------------------------------ the beat (B3 to B6)

    /// The walk's set up: the masses, the pressures, each face's push. It gives `src`, the slow pressure of a tick.
    fn set_up(&mut self, m: i32, dt: f64, h: f64) -> Vec<f64> {
        self.flow.vel();
        let f = &mut self.flow;
        let (nx, ny, nc, sz) = (f.nx, f.ny, f.nc, f.sz);
        let t = [dt / f.dx, dt / f.dy, dt / f.dz];
        let w = &mut self.w;
        for a in [&mut w.rp, &mut w.rq, &mut w.sp, &mut w.cs, &mut w.mr, &mut w.mu, &mut w.md, &mut w.pd] {
            *a = vec![0.0; nc];
        }
        let mut src = vec![0.0; nc];
        for c in 0..nc {
            let mr = f.m[c] as f64 * R40;
            w.mr[c] = mr;
            if f.st[c] == FULL {
                w.rp[c] = f.pt[c];
                w.mu[c] = mr;
                w.md[c] = mr;
            } else {
                w.rp[c] = f.pl[c];
                w.pd[c] = f.pamb - f.pl[c];
                w.md[c] = if f.st[c] == SHARED { 1.0 / f.vs[c] } else { 0.0 };
            }
            if !(f.st[c] == FULL && f.c2[c] > 0.0) {
                f.c2[c] = 0.0;
            }
            w.cs[c] = CL * f.c2[c].sqrt();
            if f.c2[c] > 0.0 {
                src[c] = self.sl[c] * h / m as f64;
            }
        }
        w.s = [f.ux.clone(), f.uy.clone(), f.uz.clone()];
        w.a = [vec![0.0; f.ux.len()], vec![0.0; f.uy.len()], vec![0.0; f.uz.len()]];
        w.r = w.a.clone();
        for c in 0..nc {
            let (i, j, k) = (c % nx, c / nx % ny, c / sz);
            for (ax, inner, b, at) in [(0, i > 0, 1, c + k * ny + j), (1, j > 0, nx, c + k * nx), (2, k > 0, sz, c)] {
                if !inner {
                    continue;
                }
                let b = c - b;
                let mf = if ax < 2 { 0.5 * (w.mr[b] + w.mr[c]) } else { (1.0 - f.wd(b)) * w.mr[b] + f.wd(c) * w.mr[c] };
                if mf > MF_MIN {
                    w.r[ax][at] = t[ax] / mf;
                }
            }
        }
        src
    }

    /// `m` ticks of the walk: speed and pressure alone, off the ledger.
    fn walk(&mut self, m: i32, dt: f64, src: &[f64]) {
        let (f, w) = (&self.flow, &mut self.w);
        let (nx, ny, nz, nc, sz) = (f.nx, f.ny, f.nz, f.nc, f.sz);
        let (tx, ty, tz) = (dt / f.dx, dt / f.dy, dt / f.dz);
        let (rxy, rxz) = (f.dx / f.dy, f.dx / f.dz);
        let (hx, hy, hz) = (dt * f.gx, dt * f.gy, dt * f.g);
        for _ in 0..m {
            for c in 0..nc {
                let (i, j, k) = (c % nx, c / nx % ny, c / sz);
                let (x, y) = (c + k * ny + j, c + k * nx);
                let (u0, u1, v0, v1, w0, w1) = (w.s[0][x], w.s[0][x + 1], w.s[1][y], w.s[1][y + nx], w.s[2][c], w.s[2][c + sz]);
                let me = w.mr[c];
                // the mass of the side a face's water comes from; a wall's speed is 0 and takes the composite's own
                let lo = |u: f64, inner: bool, v: &[f64], st: usize| u * if u > 0.0 && inner { v[c - st] } else { me };
                let up = |u: f64, inner: bool, v: &[f64], st: usize| u * if u > 0.0 || !inner { me } else { v[c + st] };
                let ix = lo(u0, i > 0, &w.mr, 1) - up(u1, i < nx - 1, &w.mr, 1);
                let iy = lo(v0, j > 0, &w.mr, nx) - up(v1, j < ny - 1, &w.mr, nx);
                let iz = lo(w0, k > 0, &w.mu, sz) - up(w1, k < nz - 1, &w.md, sz);
                let into = tx * ix + ty * iy + tz * iz;
                w.rp[c] += f.c2[c] * into + src[c];
                let d = (u0 - u1) + (v0 - v1) * rxy + (w0 - w1) * rxz;
                w.rq[c] = if f.c2[c] > 0.0 && d > 0.0 { w.rp[c] + me * d * (CQ * d + w.cs[c]) } else { w.rp[c] };
                if self.plant == 2 {
                    w.sp[c] = m as f64 * w.rq[c];
                } else {
                    w.sp[c] += w.rq[c];
                }
            }
            for ax in 0..3 {
                for (a, s) in w.a[ax].iter_mut().zip(&w.s[ax]) {
                    *a += s;
                }
            }
            for c in 0..nc {
                let (j, k) = (c / nx % ny, c / sz);
                let (x, y) = (c + k * ny + j, c + k * nx);
                if w.r[0][x] > 0.0 {
                    w.s[0][x] += w.r[0][x] * (w.rq[c - 1] - w.rq[c]) + hx;
                }
                if w.r[1][y] > 0.0 {
                    w.s[1][y] += w.r[1][y] * (w.rq[c - nx] - w.rq[c]) + hy;
                }
                if w.r[2][c] > 0.0 {
                    let b = c - sz;
                    w.s[2][c] += w.r[2][c] * ((w.rq[b] + w.pd[b]) - (w.rq[c] + w.pd[c])) - hz;
                }
            }
        }
    }

    /// The set up and the walk alone, for the walk's own law: the pressures before it and after it, and `C2`.
    pub fn walk_alone(&mut self, m: i32) -> (Vec<f64>, Vec<f64>, Vec<f64>) {
        let dt = self.flow.f_dt();
        let src = self.set_up(m, dt, m as f64 * dt);
        let before = self.w.rp.clone();
        self.walk(m, dt, &src);
        (before, self.w.rp.clone(), self.flow.c2.clone())
    }

    /// The pressure's work of the beat, one whole number a face, at the speed that moved the mass.
    fn work(&mut self, d: f64) {
        let f = &mut self.flow;
        let (nx, ny, nc, sz) = (f.nx, f.ny, f.nc, f.sz);
        let t = [d / f.dx, d / f.dy, d / f.dz];
        let sp = &self.w.sp;
        for a in 0..nc {
            let (i, j, k) = (a % nx, a / nx % ny, a / sz);
            let (x, y) = (a + k * ny + j, a + k * nx);
            let faces = [
                (i > 0, 1, f.ux[x], f.s.wvx[x], t[0]),
                (j > 0, nx, f.uy[y], f.s.wvy[y], t[1]),
                (k > 0, sz, f.uz[a], f.s.wvz[a], t[2]),
            ];
            for (inner, st, u, wv, t) in faces {
                if !inner {
                    continue;
                }
                let b = a - st;
                let w = u * t * wv;
                let s = f.m[b] as f64 + f.m[a] as f64;
                if w != 0.0 && s > 0.0 {
                    let q = f.m[b] as f64 / s;
                    let x = nn(&mut f.bad, ((1.0 - q) * sp[b] + q * sp[a]) * w * S18);
                    f.e[b] = f.e[b].wrapping_sub(x);
                    f.e[a] = f.e[a].wrapping_add(x);
                }
            }
        }
    }

    /// The slip of a beat (step 8): `m` exchanges at the sound's tick and, with the tow on, what they take along.
    fn slip(&mut self, m: i32, dt: f64) {
        if !self.tow {
            (0..m).for_each(|_| self.flow.exch(dt));
            return;
        }
        let none = Gross { up: vec![0; self.flow.nc], down: vec![0; self.flow.nc] };
        let mut q = self.quotients();
        self.flow.gross = Some(none.clone());
        for _ in 0..m {
            if self.plant == 9 {
                self.flow.gross = Some(none.clone());
            }
            self.flow.exch(dt);
        }
        if self.plant == 8 {
            q = self.quotients();
        }
        self.gross = self.flow.gross.take().unwrap_or(none);
        if self.plant == 10 {
            for (up, down) in self.gross.up.iter_mut().zip(&mut self.gross.down[self.flow.sz..]) {
                let back = (*up).min(*down);
                (*up, *down) = (*up - back, *down - back);
            }
        }
        self.lay_tow(&q);
    }

    /// The tow's quotients: each inner level face's momentum over the mass of the two composites beside it.
    fn quotients(&self) -> [Vec<f64>; 2] {
        let f = &self.flow;
        let mut q = [vec![0.0; f.px.len()], vec![0.0; f.py.len()]];
        for a in 0..f.nc {
            for (ax, at, b) in level(f, a) {
                let s = if self.plant == 7 { f.m[a] } else { f.m[b].wrapping_add(f.m[a]) };
                if s > 0 {
                    q[ax][at] = [&f.px, &f.py][ax][at] as f64 / s as f64;
                }
            }
        }
        q
    }

    /// The tow: the share of each face's momentum that goes with the mass of either composite beside it, up and down.
    fn lay_tow(&mut self, q: &[Vec<f64>; 2]) {
        let (f, g, kept) = (&mut self.flow, &self.gross, self.plant == 6);
        // the faces of one layer, along x and along y
        let layer = [(f.nx + 1) * f.ny, f.nx * (f.ny + 1)];
        for a in 0..f.nc {
            for (ax, at, b) in level(f, a) {
                let p = if ax == 0 { &mut f.px } else { &mut f.py };
                for c in [b, a] {
                    // nothing goes up from the top layer nor down from the lowest, and no mass takes no motion
                    for (mass, to) in [(g.up[c], at + layer[ax]), (g.down[c], at.wrapping_sub(layer[ax]))] {
                        if mass != 0 {
                            let x = nn(&mut f.bad, q[ax][at] * mass as f64);
                            if !kept {
                                p[at] = p[at].wrapping_sub(x);
                            }
                            p[to] = p[to].wrapping_add(x);
                        }
                    }
                }
            }
        }
    }

    /// One beat of `m` ticks, under `tmax`.
    fn beat(&mut self, m: i32, tmax: f64) {
        let fm = m as f64;
        let mut dt = self.flow.f_dt();
        let left = tmax - self.flow.time;
        let mut ends = false;
        if left < 2.0 * fm * dt {
            ends = left <= fm * dt;
            dt = if ends { left / fm } else { left / (2.0 * fm) };
        }
        let d = fm * dt;
        let h = if self.head.seen == 0 { d } else { self.head.dp };
        // 1 to 3: the walk and its means
        let src = self.set_up(m, dt, h);
        self.walk(m, dt, &src);
        let nc = self.flow.nc;
        let mut cour = 0.0f64;
        {
            let (f, w) = (&mut self.flow, &mut self.w);
            let t = [dt / f.dx, dt / f.dy, dt / f.dz];
            for (ax, u) in [&mut f.ux, &mut f.uy, &mut f.uz].into_iter().enumerate() {
                for (e, u) in u.iter_mut().enumerate() {
                    *u = if self.plant == 1 { w.s[ax][e] } else { w.a[ax][e] / fm };
                    let c = u.abs() * t[ax];
                    if c > cour {
                        cour = c;
                    }
                }
            }
            for c in 0..nc {
                w.sp[c] = if f.st[c] == FULL { w.sp[c] / fm } else { 0.0 };
            }
        }
        self.head.cour = cour;
        // 4 to 6: the water moves, the work with it, and the read
        self.flow.carry(d);
        self.work(d);
        self.flow.vel();
        self.flow.read();
        // 7: the pressure that pushes
        {
            let (f, w) = (&mut self.flow, &self.w);
            let wt = (fm + 1.0) / (2.0 * fm);
            for c in 0..nc {
                if self.plant != 3 {
                    f.q[c] = 0.0;
                }
                if f.s.st0[c] == FULL && f.st[c] == FULL {
                    let ms = f.pt[c] - w.rp[c];
                    f.p[c] = w.sp[c] + wt * ms;
                    f.pl[c] = f.p[c];
                    self.sl[c] += ms / h;
                    self.miss[c] = if self.head.seen == 0 { 0.0 } else { ms };
                } else {
                    self.sl[c] = 0.0;
                    self.miss[c] = 0.0;
                }
            }
        }
        // 8: the push, the slip at the sound's tick with its tow, the heat, the guards
        self.flow.kick(d);
        self.slip(m, dt);
        if self.flow.heat > 0.0 {
            self.flow.f_cap = LIM * fm;
            self.flow.cond(d);
            self.flow.f_cap = LIM;
        }
        self.flow.guard();
        self.flow.time = if ends { tmax } else { self.flow.time + d };
        self.flow.ticks += 1;
        self.head.beats += 1;
        self.head.sticks += m as i64;
        // 9 and 10: the crossing, the looks and the next beat
        let dtn = self.flow.f_dt();
        let (cross, turned) = if self.plant == 5 { (f64::INFINITY, false) } else { self.crossing(d, dtn) };
        let cross = (cross / dtn).floor();
        self.looks(d, h);
        let hd = &mut self.head;
        hd.dp = d;
        let n = next(fm, hd.free, hd.look, cour);
        hd.single = if turned { SINGLE } else { (hd.single - m).max(0) };
        hd.mnext = if hd.single > 0 {
            1
        } else if cross < n as f64 {
            cross.max(1.0) as i32
        } else {
            n
        };
        hd.free = if hd.mnext < n { n } else { 0 };
    }

    /// The seconds until a tick before a composite fills, or until one opens, by the last beat's gains, and whether one
    /// did in this beat.
    fn crossing(&self, d: f64, dtn: f64) -> (f64, bool) {
        let f = &self.flow;
        let gain = |c: usize, by: f64| f.m[c].wrapping_sub(self.d1[c]) as f64 * R40 * by / d;
        let (mut cross, mut turned) = (f64::INFINITY, false);
        for c in 0..f.nc {
            turned |= (f.s.st0[c] == FULL) != (f.st[c] == FULL);
            if self.head.seen == 0 || f.st[c] == EMPTY {
                continue;
            }
            let mut t = f64::INFINITY;
            if f.st[c] == SHARED {
                let g = gain(c, f.vs[c]);
                if g > 0.0 {
                    t = (1.0 - f.m[c] as f64 * R40 * f.vs[c]) / g - dtn;
                }
            } else {
                let a = c + f.sz;
                let over = if a < f.nc { f.st[a] } else { EMPTY };
                if over == FULL {
                    continue;
                }
                let g = gain(c, f.c2[c]);
                if f.pt[c] <= f.pamb {
                    t = 0.0;
                } else if g < 0.0 {
                    t = 0.5 * (f.pt[c] - f.pamb) / -g;
                }
                if over == SHARED && f.phi[a] >= THIN {
                    let g = gain(a, f.vs[a]);
                    let bare = if g < 0.0 { (f.phi[a] - THIN) / -g } else { f64::INFINITY };
                    if bare > t {
                        t = bare;
                    }
                }
            }
            if t < cross {
                cross = t;
            }
        }
        (cross, turned)
    }

    /// The three looks: what a beat twice as long loses, over the reader's bars.
    fn looks(&mut self, d: f64, h: f64) {
        let f = &self.flow;
        let [at, ar, ap] = self.head.acuity;
        let r = d / h;
        let span = f.pmax - f.pamb;
        let (mut look, mut who) = (0.0f64, 0);
        let mut take = |x: f64, kind: i32| {
            if x > look {
                look = x;
                who = kind;
            }
        };
        for c in 0..f.nc {
            if f.st[c] != EMPTY {
                if self.head.seen == 2 {
                    take(((f.t[c] - self.t1[c]) - (self.t1[c] - self.t0[c]) * r).abs() / at, 1);
                    let (now, was) = (f.m[c].wrapping_sub(self.d1[c]) as f64, self.d1[c].wrapping_sub(self.d0[c]) as f64);
                    take((now - was * r).abs() * R40 * f.vs[c] / ar, 2);
                }
                if span > 0.0 {
                    take(self.miss[c].abs() / (ap * span), 3);
                }
            }
            self.t0[c] = self.t1[c];
            self.t1[c] = f.t[c];
            self.d0[c] = self.d1[c];
            self.d1[c] = f.m[c];
        }
        self.head.look = look;
        self.head.who = who;
        self.head.seen = (self.head.seen + 1).min(2);
    }

    // ------------------------------------------------------------------------------------------ the fold (B7)

    /// The shapes of an array of a composite, an x face, a y face, a z face.
    fn shapes(&self) -> [[usize; 3]; 4] {
        let (nx, ny, nz) = (self.flow.nx, self.flow.ny, self.flow.nz);
        [[nx, ny, nz], [nx + 1, ny, nz], [nx, ny + 1, nz], [nx, ny, nz + 1]]
    }

    /// The slices that the folded box stands for.
    fn slices(&self) -> i128 {
        let h = &self.head;
        (if h.fold & 1 != 0 { h.fnx as i128 } else { 1 }) * (if h.fold & 2 != 0 { h.fny as i128 } else { 1 })
    }

    /// The first kept array that parts along `ax`, or none: `None` is a box alike.
    pub fn parts(&self, ax: usize) -> Option<&'static str> {
        let d = self.shapes();
        macro_rules! ask {
            ($v:expr, $k:expr, $n:expr) => {
                if $k == ax + 1 {
                    if $v.iter().any(|x| x.bits() != 0) {
                        return Some($n);
                    }
                } else if !(self.plant == 4 && $n == "e") && !alike(&$v, d[$k], ax) {
                    return Some($n);
                }
            };
        }
        kept!(self, ask);
        None
    }

    fn try_fold(&mut self, ax: usize) {
        let f = &self.flow;
        let (n, push) = if ax == 0 { (f.nx, f.gx) } else { (f.ny, f.gy) };
        if !(n > 1 && f.face_kind[2 * ax] == 0 && f.face_kind[2 * ax + 1] == 0 && push == 0.0) || self.parts(ax).is_some() {
            return;
        }
        // the accounts and the counts as the calls tell them, the bases where nothing is folded
        for i in 0..N_ACC {
            self.held_acc[i] = self.f_acc(i as i32);
        }
        for i in 1..5 {
            self.held_count[i] = self.f_count(i as i32);
        }
        if self.head.fold == 0 {
            self.held_base = self.flow.base;
        }
        let d = self.shapes();
        macro_rules! lay {
            ($v:expr, $k:expr, $n:expr) => {
                pack(&mut $v, d[$k], ax);
                if $k == ax + 1 {
                    // the two walls of a box of side 1
                    let two = 2 * $v.len();
                    $v = vec![Default::default(); two];
                }
            };
        }
        kept!(self, lay);
        let f = &mut self.flow;
        if ax == 0 {
            f.nx = 1;
        } else {
            f.ny = 1;
        }
        f.sz = f.nx * f.ny;
        f.nc = f.sz * f.nz;
        f.lay_scratch();
        f.acc = [0; N_ACC];
        (f.off, f.guards, f.iso_fail, f.bad) = (0, 0, 0, 0);
        let s = f.sums();
        f.base = [s[0], s[1] + f.qv as i128 * s[5], s[2], s[3], s[4]];
        self.head.fold |= 1 << ax;
    }

    /// The box as it was laid, with the slice in every place.
    fn open(&mut self) {
        if self.head.fold == 0 {
            return;
        }
        let acc = std::array::from_fn(|i| self.f_acc(i as i32));
        let count: [i64; 5] = std::array::from_fn(|i| self.f_count(i as i32));
        let (fold, d) = (self.head.fold, self.shapes());
        self.flow.nx = self.head.fnx as usize;
        self.flow.ny = self.head.fny as usize;
        let to = self.shapes();
        macro_rules! lay {
            ($v:expr, $k:expr, $n:expr) => {
                spread(&mut $v, d[$k], to[$k], fold);
            };
        }
        kept!(self, lay);
        let f = &mut self.flow;
        f.sz = f.nx * f.ny;
        f.nc = f.sz * f.nz;
        f.lay_scratch();
        f.acc = acc;
        (f.off, f.guards, f.iso_fail, f.bad) = (count[1], count[2], count[3], count[4]);
        f.base = self.held_base;
        self.held_acc = [0; N_ACC];
        self.held_base = [0; 5];
        self.held_count = [0; 5];
        self.head.fold = 0;
        self.head.ask = 1;
    }

    // ------------------------------------------------------------------------------------------ the calls (B8)

    /// No beat is behind.
    fn unseen(&mut self) {
        (self.head.seen, self.head.free, self.head.single) = (0, 0, 0);
    }

    /// The looks begin again: no beat is behind, and no slow pressure is known.
    fn afresh(&mut self) {
        self.unseen();
        self.sl.iter_mut().for_each(|x| *x = 0.0);
    }

    pub fn f_law(&mut self, six: [f64; 6]) -> i32 {
        let [a, b, c, d, e, f] = six;
        self.flow.f_law(a, b, c, d, e, f)
    }

    /// `f_begin`: a box laid clears the beat's pages but for the acuity.
    #[allow(clippy::too_many_arguments)]
    pub fn f_begin(&mut self, nx: i32, ny: i32, nz: i32, dx: f64, dy: f64, dz: f64, pamb: f64, g: f64) -> i32 {
        let r = self.flow.f_begin(nx, ny, nz, dx, dy, dz, pamb, g);
        if r < 0 {
            return r;
        }
        let nc = self.flow.nc;
        let acuity = if self.head.acuity[0] > 0.0 { self.head.acuity } else { ACUITY };
        self.head = Head { mnext: 1, ask: 1, fnx: nx, fny: ny, acuity, ..Head::default() };
        for a in [&mut self.sl, &mut self.miss, &mut self.t0, &mut self.t1] {
            *a = vec![0.0; nc];
        }
        self.d0 = vec![0; nc];
        self.d1 = vec![0; nc];
        self.held_acc = [0; N_ACC];
        self.held_base = [0; 5];
        self.held_count = [0; 5];
        r
    }

    pub fn f_guard(&mut self, hot: f64, cold: f64) -> i32 {
        self.flow.f_guard(hot, cold)
    }

    pub fn f_lid(&mut self, mode: i32) -> i32 {
        self.flow.f_lid(mode)
    }

    pub fn f_heat(&mut self, rate: f64) -> i32 {
        self.flow.f_heat(rate)
    }

    pub fn f_pull(&mut self, g: f64) -> i32 {
        self.flow.f_pull(g)
    }

    pub fn f_medium(&mut self, p: f64) -> i32 {
        self.flow.f_medium(p)
    }

    /// `f_face`: a wall held across a folded direction opens the box.
    pub fn f_face(&mut self, s: i32, kind: i32, t: f64) -> i32 {
        let r = self.flow.f_face(s, kind, t);
        if r == 0 {
            if kind == 1 && s < 4 && self.head.fold & (1 << (s / 2)) != 0 {
                self.open();
            }
            self.head.ask = 1;
        }
        r
    }

    /// `f_push`: a push along a folded direction opens the box.
    pub fn f_push(&mut self, gx: f64, gy: f64) -> i32 {
        let r = self.flow.f_push(gx, gy);
        if r == 0 {
            if (self.head.fold & 1 != 0 && gx != 0.0) || (self.head.fold & 2 != 0 && gy != 0.0) {
                self.open();
            }
            self.head.ask = 1;
        }
        r
    }

    /// `f_pool`: past its refusals 4 and 2 it opens the box, and the looks begin again.
    pub fn f_pool(&mut self, t: f64, h: f64) -> i32 {
        if self.flow.laid && t.is_finite() && t > 0.0 && h.is_finite() {
            self.open();
            self.afresh();
            self.head.mnext = 1;
            self.head.ask = 1;
        }
        self.flow.f_pool(t, h)
    }

    pub fn f_settle(&mut self, steps: i32, speed: f64) -> i32 {
        let r = self.flow.f_settle(steps, speed);
        if r == 0 {
            if steps > 0 {
                self.afresh();
            }
            self.head.ask = 1;
        }
        r
    }

    pub fn f_tick(&mut self, dt: f64) -> i32 {
        let r = self.flow.f_tick(dt);
        if r == 0 {
            self.afresh();
        }
        r
    }

    pub fn f_ticks(&mut self, n: i32) -> i32 {
        let r = self.flow.f_ticks(n);
        if r > 0 {
            self.afresh();
        }
        r
    }

    /// `f_fold`: tries y, then x, and gives the directions folded.
    pub fn f_fold(&mut self) -> i32 {
        if !self.flow.laid {
            return self.flow.refuse(4);
        }
        self.try_fold(1);
        self.try_fold(0);
        self.head.ask = 0;
        self.head.fold
    }

    /// `f_open`: the box as laid.
    pub fn f_open(&mut self) -> i32 {
        if !self.flow.laid {
            return self.flow.refuse(4);
        }
        self.open();
        0
    }

    /// `f_beats`: up to `n` beats while the time is under `tmax`, of `m` ticks, or of the pick's where `m` is 0.
    pub fn f_beats(&mut self, n: i32, m: i32, tmax: f64) -> i32 {
        if !self.flow.laid {
            return self.flow.refuse(4);
        }
        if n < 0 || !(0..=MOST).contains(&m) {
            return self.flow.refuse(3);
        }
        if tmax.is_nan() {
            return self.flow.refuse(2);
        }
        if self.head.ask == 1 {
            self.f_fold();
        }
        let mut made = 0;
        while made < n && self.flow.time < tmax {
            self.beat(if m == 0 { self.head.mnext } else { m }, tmax);
            made += 1;
        }
        made
    }

    /// `f_acuity`: the reader's three bars. It asks for no box, and stands through `f_begin`.
    pub fn f_acuity(&mut self, dt: f64, dr: f64, dp: f64) -> i32 {
        if ![dt, dr, dp].iter().all(|&x| x > 0.0 && x < ACUITY_MAX) {
            return self.flow.refuse(6);
        }
        self.head.acuity = [dt, dr, dp];
        self.unseen();
        self.head.mnext = 1;
        0
    }

    /// `f_next`: the time the next beat takes.
    pub fn f_next(&self) -> f64 {
        self.head.mnext as f64 * self.flow.f_dt()
    }

    /// `f_cell`: the head's words by their index.
    pub fn f_cell(&self, i: i32) -> f64 {
        let h = &self.head;
        match i {
            0 => h.mnext as f64,
            1 => h.look,
            2 => h.who as f64,
            3 => h.fold as f64,
            4 => h.beats as f64,
            5 => h.sticks as f64,
            6 => h.cour,
            7..=9 => h.acuity[i as usize - 7],
            _ => 0.0,
        }
    }

    /// `f_at`: the place in the arrays of a composite of the box as laid.
    pub fn f_at(&self, i: i32, j: i32, k: i32) -> i32 {
        let (f, h) = (&self.flow, &self.head);
        if !f.laid || !((0..h.fnx).contains(&i) && (0..h.fny).contains(&j) && (0..f.nz as i32).contains(&k)) {
            return -1;
        }
        let (i, j) = (if h.fold & 1 != 0 { 0 } else { i }, if h.fold & 2 != 0 { 0 } else { j });
        (k * f.ny as i32 + j) * f.nx as i32 + i
    }

    // ------------------------------------------------------------------------------------------ the readings

    pub fn f_dt(&self) -> f64 {
        self.flow.f_dt()
    }

    pub fn f_time(&self) -> f64 {
        self.flow.f_time()
    }

    pub fn f_why(&self) -> i32 {
        self.flow.f_why()
    }

    pub fn f_refusals(&self) -> i32 {
        self.flow.f_refusals()
    }

    /// `f_count`: `ticks` is the box's own; the four after it count each slice.
    pub fn f_count(&self, i: i32) -> i64 {
        let own = self.flow.f_count(i);
        if (1..5).contains(&i) {
            self.held_count[i as usize] + self.slices() as i64 * own
        } else {
            own
        }
    }

    /// `f_acc`: an account over every slice; a wall across a folded direction does not count that direction.
    pub fn f_acc(&self, i: i32) -> i128 {
        let own = self.flow.f_acc(i);
        if own == 0 && !(0..N_ACC as i32).contains(&i) {
            return 0;
        }
        let i = i as usize;
        let mut s = self.slices();
        for ax in 0..2 {
            let across = [PW + 2 * ax, PW + 2 * ax + 1, FACE + 2 * ax, FACE + 2 * ax + 1].contains(&i);
            if across && self.head.fold & (1 << ax) != 0 {
                s /= if ax == 0 { self.head.fnx } else { self.head.fny } as i128;
            }
        }
        self.held_acc[i] + s * own
    }

    /// The five ledgers of the box as laid.
    pub fn books(&self) -> [i128; 5] {
        if self.head.fold == 0 {
            return self.flow.books();
        }
        let s = self.flow.sums().map(|x| self.slices() * x);
        let a: [i128; N_ACC] = std::array::from_fn(|i| self.f_acc(i as i32));
        self.flow.books_of(&s, &a, &self.held_base)
    }

    pub fn f_book(&self, i: i32) -> i128 {
        if !(0..5).contains(&i) {
            return 0;
        }
        self.books()[i as usize]
    }

    /// `f_digest`: S5f's, of the box as laid: it opens first.
    pub fn f_digest(&mut self) -> u64 {
        self.open();
        self.flow.f_digest()
    }

    /// The state (`PINS5H_SHAPE.md`): S5f's kept arrays, then the beat's seven.
    pub fn state_hash(&self) -> u64 {
        if !self.flow.laid {
            return 0;
        }
        let mut h = Fnv::default();
        self.flow.state_into(&mut h);
        for a in [&self.flow.c2, &self.sl, &self.miss, &self.t0, &self.t1] {
            a.iter().for_each(|&x| h.f64(x));
        }
        for a in [&self.d0, &self.d1] {
            a.iter().for_each(|&x| h.i64(x));
        }
        h.0
    }

    /// The kept doubles that are NaN, by their array and place.
    pub fn nans(&self) -> Vec<(&'static str, usize)> {
        let mut out = self.flow.nans();
        for (n, a) in [("C2", &self.flow.c2), ("SL", &self.sl), ("MISS", &self.miss), ("T0", &self.t0), ("T1", &self.t1)] {
            out.extend(a.iter().enumerate().filter(|(_, x)| x.is_nan()).map(|(i, _)| (n, i)));
        }
        out
    }
}

/// The ticks that the looks allow the next beat (B6): the least of the bounds, and at least 1. `free` is what they
/// allowed the last one where the crossing cut it, else 0.
pub fn next(fm: f64, free: i32, look: f64, cour: f64) -> i32 {
    let mut n = MOST as f64;
    let mut take = |x: f64| {
        if x < n {
            n = x;
        }
    };
    take((free as f64).max(fm) + 1.0);
    if look > 0.0 {
        take((fm * (1.0 / look).sqrt()).floor());
    }
    if cour > 0.0 {
        take((CROSS / cour).floor());
    }
    if n < 1.0 {
        1
    } else {
        n as i32
    }
}
