//! Lane R's exports, as the referee keeps them (amendment 2 sections 2 and 3), and section 6's scripts.
//!
//! [`ApiR`] mirrors the kernel's header and buffers: one block, `SUBS`, `BQ`, `PHI`, `VEC`, `RHO`, `OUT`, the refusal count. A refused
//! call changes nothing, adds 1 to `refusals_r` and returns 0 (i32) or `-1.0` (f64).
use super::{beat_from_n, block_vec, clear_refused, take_refused, Block, Channel, Mode, C};
use crate::walkx::scripts::{fnv, Gen};
use std::f64::consts::PI;

pub const MAX_SUBS: usize = 45;
pub const SIGMA2_MAX: i64 = 1 << 24;
/// amendment 5: the ends of `kraus`'s domain (`e >= 0`), and the pair's derived bar `4 u`
pub const C0MAX: f64 = 0.2928932188134524;
pub const S1MAX: f64 = 0.7071067811865476;
pub const PAIR_BAR: f64 = 4.0 * (1.0 / 9007199254740992.0);

pub struct ApiR {
    pub mode: Mode,
    /// what the host has written into `SUBS` (axis as f64, size), 45 slots
    pub subs_mem: Vec<(f64, f64)>,
    pub subs: Option<Vec<(usize, f64)>>,
    pub block: Option<Block>,
    pub n: usize,
    pub rho: Vec<C>,
    pub vec: Vec<C>,
    pub out: Vec<C>,
    pub phi: Vec<C>,
    pub state_ok: bool,
    pub out_ok: bool,
    pub refusals: i32,
    /// amendment 5: the scratch an accepted `sxr_kread` leaves (`A`, `K0`, `K1`), for `PinScr`
    pub scratch: Vec<C>,
}

impl ApiR {
    pub fn new(mode: Mode) -> ApiR {
        ApiR { mode, subs_mem: vec![(0.0, 0.0); MAX_SUBS], subs: None, block: None, n: 0, rho: vec![], vec: vec![], out: vec![], phi: vec![], state_ok: false, out_ok: false, refusals: 0, scratch: vec![] }
    }
    fn refuse_i(&mut self) -> i32 {
        self.refusals += 1;
        0
    }
    pub fn sxr_subs(&mut self, n: i32) -> i32 {
        if !(1..=MAX_SUBS as i32).contains(&n) {
            return self.refuse_i();
        }
        let mut v = Vec::new();
        for &(ax, sz) in &self.subs_mem[..n as usize] {
            if !(ax == 0.0 || ax == 1.0 || ax == 2.0) || !sz.is_finite() || !(sz > 0.0) {
                return self.refuse_i();
            }
            v.push((ax as usize, sz));
        }
        self.subs = Some(v);
        self.block = None;
        self.state_ok = false;
        self.out_ok = false;
        1
    }
    #[allow(clippy::too_many_arguments)]
    pub fn sxr_block(&mut self, l: i32, k: [f64; 3], place: i32, nax: [f64; 3]) -> i32 {
        let subs = match &self.subs {
            Some(s) => s.clone(),
            None => return self.refuse_i(),
        };
        if !(1..=32).contains(&l) || place < 0 || place as usize >= subs.len() || k.iter().chain(nax.iter()).any(|x| !x.is_finite()) {
            return self.refuse_i();
        }
        clear_refused();
        let b = Block::new(self.mode, l as usize, k, subs, place as usize, nax);
        if take_refused() {
            return self.refuse_i();
        }
        let n = b.dim();
        self.n = n;
        self.rho = vec![C::ZERO; n * n];
        self.vec = vec![C::ZERO; n];
        self.out = vec![C::ZERO; n * n];
        self.block = Some(b);
        self.state_ok = false;
        self.out_ok = false;
        1
    }
    pub fn sxr_pure(&mut self) -> i32 {
        match &self.block {
            Some(b) => {
                self.rho = b.pure_vec(&self.vec);
                self.state_ok = true;
                self.out_ok = false;
                1
            }
            None => self.refuse_i(),
        }
    }
    /// The host has written `RHO` (bits from the referee).
    pub fn sxr_rho_set(&mut self, rho: &[C]) -> i32 {
        if self.block.is_none() || rho.len() != self.n * self.n {
            return self.refuse_i();
        }
        self.rho = rho.to_vec();
        self.state_ok = true;
        self.out_ok = false;
        1
    }
    pub fn sxr_walk(&mut self) -> i32 {
        if self.block.is_none() || !self.state_ok {
            return self.refuse_i();
        }
        let b = self.block.as_ref().unwrap();
        b.walk(&mut self.rho);
        self.out_ok = false;
        1
    }
    fn chan(ch: i32) -> Option<Channel> {
        match ch {
            0 => Some(Channel::A),
            1 => Some(Channel::Global),
            2 => Some(Channel::Diluted),
            _ => None,
        }
    }
    pub fn sxr_read(&mut self, ch: i32, sigma2: i32, h: f64) -> i32 {
        let c = match Self::chan(ch) {
            Some(c) => c,
            None => return self.refuse_i(),
        };
        if self.block.is_none() || !self.state_ok || !h.is_finite() || h < 0.0 || (c == Channel::A && (sigma2 as i64).abs() > SIGMA2_MAX) {
            return self.refuse_i();
        }
        let b = self.block.as_ref().unwrap();
        if c == Channel::A {
            self.phi = b.phi(sigma2);
        }
        b.read(&mut self.rho, c, sigma2, h);
        self.out_ok = false;
        1
    }
    /// SPEC_S1X amendment 5: `sxr_kread(sigma2, c0, s1)`. The refusals are the kernel's, on the host's weights; an accepted call is
    /// computed from `kraus`'s own weights at `h` (so a wrong host weight shows in XK1). A `kraus` refusal stops the script.
    pub fn sxr_kread(&mut self, sigma2: i32, c0: f64, s1: f64, h: f64) -> i32 {
        if self.block.is_none() || !self.state_ok {
            return self.refuse_i();
        }
        let b = self.block.as_ref().unwrap();
        if b.l > 16 || (sigma2 as i64).abs() > SIGMA2_MAX {
            return self.refuse_i();
        }
        if !(c0.is_finite() && c0 >= 0.0 && c0 <= C0MAX) || !(s1.is_finite() && s1 >= 0.0 && s1 <= S1MAX) {
            return self.refuse_i();
        }
        let t = (1.0 - c0) * (1.0 - c0) + s1 * s1 - 1.0;
        if t.abs() > PAIR_BAR {
            return self.refuse_i();
        }
        self.phi = b.phi(sigma2);
        match b.kread(&mut self.rho, sigma2, h) {
            Ok((a, k)) => {
                self.scratch = a.a.iter().chain(k[0].a.iter()).chain(k[1].a.iter()).map(|x| C::new(x[0], x[1])).collect();
            }
            Err(r) => panic!("kraus refused at sigma2 {} h {}: {:?}; the script stops", sigma2, h, r),
        }
        self.out_ok = false;
        1
    }
    /// SPEC_S1X amendment 6: `sxr_axis(n0, n1, n2)`. Refused (nothing changed) with no block or a component not finite; else the
    /// block's axis set in place and `out_ok <- false`.
    pub fn sxr_axis(&mut self, n: [f64; 3]) -> i32 {
        if self.block.is_none() || n.iter().any(|x| !x.is_finite()) {
            return self.refuse_i();
        }
        self.block.as_mut().unwrap().set_axis(n);
        self.out_ok = false;
        1
    }
    /// amendment 6's `pinax`: "0" with no block, else the axis's three f64 as 16 hex digits each
    pub fn pinax(&self) -> String {
        match &self.block {
            Some(b) => format!("{:016x} {:016x} {:016x}", b.n_axis[0].to_bits(), b.n_axis[1].to_bits(), b.n_axis[2].to_bits()),
            None => "0".into(),
        }
    }
    pub fn scratch_digest(&self) -> u64 {
        fnv(self.scratch.iter().flat_map(|c| [canon(c.re), canon(c.im)]))
    }
    pub fn sxr_fid(&mut self) -> f64 {
        if self.block.is_none() || !self.state_ok {
            self.refusals += 1;
            return -1.0;
        }
        self.block.as_ref().unwrap().fidelity_vec(&self.rho, &self.vec)
    }
    pub fn sxr_deriv(&mut self, ch: i32, sigma2: i32) -> i32 {
        let c = match Self::chan(ch) {
            Some(c) => c,
            None => return self.refuse_i(),
        };
        if self.block.is_none() || !self.state_ok || (c == Channel::A && (sigma2 as i64).abs() > SIGMA2_MAX) {
            return self.refuse_i();
        }
        let b = self.block.as_ref().unwrap();
        if c == Channel::A {
            self.phi = b.phi(sigma2);
        }
        self.out = b.read_deriv(&self.rho, c, sigma2);
        self.out_ok = true;
        1
    }
    pub fn sxr_fid_out(&mut self) -> f64 {
        if self.block.is_none() || !self.out_ok {
            self.refusals += 1;
            return -1.0;
        }
        let b = self.block.as_ref().unwrap();
        if super::planted("XR-P19") {
            return b.fidelity_vec(&self.rho, &self.vec);
        }
        b.fidelity_vec(&self.out, &self.vec)
    }
    pub fn sxr_branch(&mut self, i: i32, sigma2: i32, h: f64) -> i32 {
        if self.block.is_none() || !(i == 0 || i == 1) || !h.is_finite() || h < 0.0 || (sigma2 as i64).abs() > SIGMA2_MAX {
            return self.refuse_i();
        }
        let b = self.block.as_ref().unwrap();
        self.phi = b.phi(sigma2);
        self.vec = b.kraus_period_vec(&self.vec, i as usize, sigma2, h);
        1
    }
    pub fn rho_digest(&self) -> u64 {
        fnv(self.rho.iter().flat_map(|c| [canon(c.re), canon(c.im)]))
    }
    pub fn out_digest(&self) -> u64 {
        fnv(self.out.iter().flat_map(|c| [canon(c.re), canon(c.im)]))
    }
    pub fn bq_digest(&self) -> u64 {
        match &self.block {
            Some(b) => fnv(b.bq.iter().flat_map(|m| [m[0][0], m[0][1], m[1][0], m[1][1]].into_iter().flat_map(|c| [c.re, c.im]))),
            None => 0,
        }
    }
}

pub fn canon(x: f64) -> f64 {
    if x.is_nan() {
        f64::from_bits(0x7ff8000000000000)
    } else {
        x
    }
}

// ---------------------------------------------------------------------------------------------------------------------------------
// section 6's scripts, as a list of calls the referee runs and the kernel replays
// ---------------------------------------------------------------------------------------------------------------------------------

/// One call of a script, with every f64 as the host writes it.
#[derive(Clone, Debug)]
pub enum Call {
    Subs(Vec<(f64, f64)>, i32),
    Block(i32, [f64; 3], i32, [f64; 3]),
    Vec(Vec<C>),
    Pure,
    RhoSet(Vec<C>),
    Walk,
    Read(i32, i32, f64),
    Fid,
    Deriv(i32, i32),
    FidOut,
    Branch(i32, i32, f64),
    /// pin: `RHO`'s digest; `OUT`'s digest; `BQ`'s digest; `PHI` in full; `VEC` in full
    PinRho,
    PinOut,
    PinBq,
    PinPhi,
    PinVec,
    /// `a_exp(x)` (S4's export), and lane M's `l1_sin`, `l1_cos` at the half-way arguments
    Exp(f64),
    Sin(f64),
    Cos(f64),
    /// amendment 5: `sxr_kread(sigma2, c0, s1)`, with the `h` the weights were formed from recorded beside
    Kread(i32, f64, f64, f64),
    /// amendment 5: the scratch digest (`A`, `K0`, `K1`) and `RHO` in full
    PinScr,
    PinRhoFull,
    /// amendment 6: `sxr_axis(n0, n1, n2)`, and the axis pinned
    Axis([f64; 3]),
    PinAx,
}

pub const SCRIPT_L: [i32; 4] = [4, 5, 10, 14];
pub const H: f64 = 2.0 / 512.0;

/// The carriers' sub-step lists in time order (`Carrier::subs`), as the host writes them: beat P from starts 0, 1, 2; the frame;
/// V-C (start 0); carrier X (V-C with sub-step 0 at its original size, `bad[0].1 /= 3.0`).
pub fn carriers() -> Vec<(&'static str, Vec<(f64, f64)>)> {
    let subs = crate::walkx::quat::SUBS;
    let rotate = |r: usize| -> Vec<(usize, f64)> { (0..15).map(|i| subs[(i + r) % 15]).collect() };
    let f = |v: Vec<(usize, f64)>| v.into_iter().map(|(a, s)| (a as f64, s)).collect::<Vec<_>>();
    let vc: Vec<(usize, f64)> = rotate(0).into_iter().map(|(a, s)| (a, 3.0 * s)).collect();
    let mut x = vc.clone();
    x[0].1 /= 3.0;
    vec![
        ("beat P start 0", f(rotate(0))),
        ("beat P start 1", f(rotate(5))),
        ("beat P start 2", f(rotate(10))),
        ("frame", f(vec![(0, 1.0), (1, 1.0), (2, 2.0), (1, 1.0), (0, 1.0)])),
        ("V-C", f(vc)),
        ("carrier X", f(x)),
    ]
}

fn unit(g: &mut Gen) -> [f64; 3] {
    let d = [2.0 * g.g() - 1.0, 2.0 * g.g() - 1.0, 2.0 * g.g() - 1.0];
    let n = (d[0] * d[0] + d[1] * d[1] + d[2] * d[2]).sqrt();
    [d[0] / n, d[1] / n, d[2] / n]
}
fn drawn_state(g: &mut Gen, n: usize) -> Vec<C> {
    let v: Vec<C> = (0..n).map(|_| C::new(g.g() - 0.5, g.g() - 0.5)).collect();
    let nn = v.iter().map(|c| c.norm2()).sum::<f64>().sqrt();
    v.into_iter().map(|c| c.scale(1.0 / nn)).collect()
}

/// `trig`: `phi` at every `m` and at `sigma2` in `[-4L, 4L]` and `+-2^24` for each script `L` (read through `PHI` after an
/// `sxr_read` of channel A on the pure state `e_0`); `$a_exp` at the scripts' `h`; `l1_sin`, `l1_cos` at step 1's half-way arguments.
pub fn trig_script() -> Vec<Call> {
    let mut c = Vec::new();
    let vc = carriers()[4].1.clone();
    for &l in &SCRIPT_L {
        c.push(Call::Subs(vc.clone(), vc.len() as i32));
        c.push(Call::Block(l, [0.3, 0.2, 0.1], 0, [0.0, 0.0, 1.0]));
        let mut e0 = vec![C::ZERO; 4 * l as usize];
        e0[0] = C::new(1.0, 0.0);
        let mut sig: Vec<i32> = (-4 * l..=4 * l).collect();
        sig.push(1 << 24);
        sig.push(-(1 << 24));
        for s in sig {
            c.push(Call::Vec(e0.clone()));
            c.push(Call::Pure);
            c.push(Call::Read(0, s, H));
            c.push(Call::PinPhi);
        }
    }
    for h in [H, H / 2.0, H / 4.0, 0.0, 1.0, 700.0] {
        c.push(Call::Exp(-h));
    }
    let invpio2 = f64::from_bits(0x3fe45f306dc9c883);
    for k in -40i32..=40 {
        let hh = k as f64 + 0.5;
        let mut x = hh / invpio2;
        for _ in 0..2 {
            x = f64::from_bits(x.to_bits() - 1);
        }
        for _ in 0..5 {
            if x.abs() < 64.0 {
                c.push(Call::Sin(x));
                c.push(Call::Cos(x));
            }
            x = f64::from_bits(x.to_bits() + 1);
        }
    }
    c
}

/// `block`: for each `L` and carrier, 8 drawn `k` (in `[0, 2 pi)`), places 0 and `7 mod nsubs`, drawn read axes: `BQ`'s digest;
/// the first block of each `L` in full (every `B_q` through `PinBq` and a pure state's walk).
pub fn block_script() -> Vec<Call> {
    let mut g = Gen::new();
    let mut c = Vec::new();
    for &l in &SCRIPT_L {
        for (_, subs) in carriers() {
            c.push(Call::Subs(subs.clone(), subs.len() as i32));
            for _ in 0..8 {
                let k = [2.0 * PI * g.g(), 2.0 * PI * g.g(), 2.0 * PI * g.g()];
                let ax = unit(&mut g);
                for place in [0, 7 % subs.len() as i32] {
                    c.push(Call::Block(l, k, place, ax));
                    c.push(Call::PinBq);
                }
            }
        }
    }
    c
}

/// `read`: for each `L`, on V-C at place 0: 8 periods from a drawn pure state; each period one or two reads (channel A at
/// `sigma2 = 54 b` (`d = +3`), `-54 b` (`d = -3`), `0` (`d = 0`), and the drifting `54 b + 2 b`; `Global`; `Diluted`), then the
/// walk; `RHO`'s digest and the fidelity every period; at `h`, `h/2`, `h/4`; `sxr_deriv`, `sxr_fid_out`, `sxr_branch` on the same
/// states; one state entered by `sxr_rho_set` (a Bloch matrix on the first momentum).
pub fn read_script() -> Vec<Call> {
    let mut g = Gen::new();
    let mut c = Vec::new();
    let vc = carriers()[4].1.clone();
    for &l in &SCRIPT_L {
        let n = 4 * l as usize;
        c.push(Call::Subs(vc.clone(), vc.len() as i32));
        let k = [2.0 * PI * g.g(), 2.0 * PI * g.g(), 2.0 * PI * g.g()];
        c.push(Call::Block(l, k, 0, [1.0 / 3f64.sqrt(), 1.0 / 3f64.sqrt(), 1.0 / 3f64.sqrt()]));
        for (hi, h) in [H, H / 2.0, H / 4.0].into_iter().enumerate() {
            for form in 0..6 {
                let psi = drawn_state(&mut g, n);
                c.push(Call::Vec(psi.clone()));
                c.push(Call::Pure);
                for b in 0..8i32 {
                    match form {
                        0 => c.push(Call::Read(0, 54 * b, h)),
                        1 => c.push(Call::Read(0, -54 * b, h)),
                        2 => c.push(Call::Read(0, 0, h)),
                        3 => {
                            // two reads at one place: D8's form (plane A and plane A moved two cells)
                            c.push(Call::Read(0, 54 * b + 2 * b, h));
                            c.push(Call::Read(0, 54 * b + 2 * b + 4, h));
                        }
                        4 => c.push(Call::Read(1, 0, h)),
                        _ => c.push(Call::Read(2, 0, h)),
                    }
                    c.push(Call::Walk);
                    c.push(Call::PinRho);
                    c.push(Call::Fid);
                }
                if hi == 0 {
                    c.push(Call::Deriv([0, 1, 2][form % 3], 54 * 3));
                    c.push(Call::PinOut);
                    c.push(Call::FidOut);
                    for i in 0..2 {
                        c.push(Call::Vec(psi.clone()));
                        c.push(Call::Branch(i, 54 * 5 + 2, h));
                        c.push(Call::PinVec);
                    }
                }
            }
        }
        // a Bloch matrix on momentum 0 entered by rho_set
        let mut rho = vec![C::ZERO; n * n];
        rho[0] = C::new(0.75, 0.0);
        rho[1] = C::new(0.25, -0.125);
        rho[n] = C::new(0.25, 0.125);
        rho[n + 1] = C::new(0.25, 0.0);
        c.push(Call::RhoSet(rho));
        c.push(Call::Read(0, 6, H));
        c.push(Call::Walk);
        c.push(Call::PinRho);
        c.push(Call::Vec(block_vec(n, [C::new(1.0, 0.0), C::ZERO], 0)));
        c.push(Call::Fid);
    }
    c
}

/// `refuse`: every refusal of section 2, with returns, `refusals_r` and an unchanged state (digest) pinned.
pub fn refuse_script() -> Vec<Call> {
    let vc = carriers()[4].1.clone();
    let mut c = vec![
        Call::Walk,                                  // before any block
        Call::Fid,                                   // before any block
        Call::Subs(vc.clone(), 46),                  // n out of range
        Call::Subs(vc.clone(), 0),
        Call::Subs(vec![(3.0, 1.0)], 1),             // an axis of 3
        Call::Subs(vec![(0.0, -1.0)], 1),            // a size not positive
        Call::Subs(vc.clone(), vc.len() as i32),
        Call::Block(33, [0.1, 0.2, 0.3], 0, [0.0, 0.0, 1.0]),
        Call::Block(4, [0.1, 0.2, 0.3], 15, [0.0, 0.0, 1.0]), // place = nsubs
        Call::Block(4, [f64::NAN, 0.2, 0.3], 0, [0.0, 0.0, 1.0]),
        Call::Block(4, [30.0, 0.2, 0.3], 0, [0.0, 0.0, 1.0]), // a sine argument past 64
        Call::Block(4, [0.1, 0.2, 0.3], 0, [0.0, 0.0, 1.0]),
        Call::Read(0, 0, H),                         // before a state
        Call::Fid,
        Call::FidOut,                                // before a deriv
    ];
    let mut e0 = vec![C::ZERO; 16];
    e0[0] = C::new(1.0, 0.0);
    c.push(Call::Vec(e0));
    c.push(Call::Pure);
    c.push(Call::FidOut); // still before a deriv
    c.push(Call::Read(0, (1 << 24) + 1, H)); // |sigma2| past 2^24 on channel A
    c.push(Call::Read(1, (1 << 24) + 1, H)); // the same on Global: not refused
    c.push(Call::Read(0, 0, -1.0));
    c.push(Call::Read(0, 0, f64::NAN));
    c.push(Call::Read(0, 0, f64::INFINITY));
    c.push(Call::Read(3, 0, H));
    c.push(Call::Branch(2, 0, H));
    c.push(Call::Deriv(3, 0));
    c.push(Call::PinRho);
    c.push(Call::Fid);
    c
}

/// The result of one call as the pins hold it: an i32 return, an f64 (fidelity, exp, sin, cos), a digest, or a list of bits.
#[derive(Clone, Debug, PartialEq)]
pub enum Res {
    I(i32),
    F(u64),
    D(u64),
    Bits(Vec<u64>),
    S(String),
}

/// Run a script on the referee in `mode`; returns one `Res` per call, and the refusal count after each call.
pub fn run(mode: Mode, script: &[Call]) -> Vec<(Res, i32)> {
    let mut api = ApiR::new(mode);
    let mut out = Vec::new();
    for call in script {
        let r = match call {
            Call::Subs(list, n) => {
                for (i, x) in list.iter().enumerate().take(MAX_SUBS) {
                    api.subs_mem[i] = *x;
                }
                Res::I(api.sxr_subs(*n))
            }
            Call::Block(l, k, p, ax) => Res::I(api.sxr_block(*l, *k, *p, *ax)),
            Call::Vec(v) => {
                if v.len() == api.n {
                    api.vec = v.clone();
                }
                Res::I(1)
            }
            Call::Pure => Res::I(api.sxr_pure()),
            Call::RhoSet(r) => Res::I(api.sxr_rho_set(r)),
            Call::Walk => Res::I(api.sxr_walk()),
            Call::Read(ch, s, h) => Res::I(api.sxr_read(*ch, *s, *h)),
            Call::Fid => Res::F(api.sxr_fid().to_bits()),
            Call::Deriv(ch, s) => Res::I(api.sxr_deriv(*ch, *s)),
            Call::FidOut => Res::F(api.sxr_fid_out().to_bits()),
            Call::Branch(i, s, h) => Res::I(api.sxr_branch(*i, *s, *h)),
            Call::PinRho => Res::D(api.rho_digest()),
            Call::PinOut => Res::D(api.out_digest()),
            Call::PinBq => Res::D(api.bq_digest()),
            Call::PinPhi => Res::Bits(api.phi.iter().flat_map(|c| [c.re.to_bits(), c.im.to_bits()]).collect()),
            Call::PinVec => Res::Bits(api.vec.iter().flat_map(|c| [canon(c.re).to_bits(), canon(c.im).to_bits()]).collect()),
            Call::Exp(x) => Res::F(super::exp(mode, *x).to_bits()),
            Call::Sin(x) => Res::F(mode.sin_cos(*x).0.to_bits()),
            Call::Cos(x) => Res::F(mode.sin_cos(*x).1.to_bits()),
            Call::Kread(s, c0, s1, h) => Res::I(api.sxr_kread(*s, *c0, *s1, *h)),
            Call::PinScr => Res::D(api.scratch_digest()),
            Call::Axis(n) => Res::I(api.sxr_axis(*n)),
            Call::PinAx => Res::S(api.pinax()),
            Call::PinRhoFull => Res::Bits(api.rho.iter().flat_map(|c| [canon(c.re).to_bits(), canon(c.im).to_bits()]).collect()),
        };
        out.push((r, api.refusals));
    }
    out
}
