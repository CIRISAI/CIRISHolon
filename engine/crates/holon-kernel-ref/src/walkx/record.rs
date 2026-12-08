//! SPEC_S1X section 2: the record (64 f64: `I0 .. I15`, `O0 .. O47`), its refusals, and the functions' output layouts, written once
//! over a [`Funcs`] so that the referee (either mode) and the frozen instrument (in `examples/gatex_ref.rs`) fill the same layout.
use super::drift::{self, cconj, cmul, cnorm2, Fault, V2};
use super::quat::{self, Q};
use super::trig::{self, Mode};

pub const NI: usize = 16;
pub const NO: usize = 48;
pub type Out = [f64; NO];

/// The function numbers of section 2's table that this build holds.
pub const FNS_M1: [u32; 2] = [1, 2];
pub const FNS_M2: [u32; 11] = [3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13];
/// Amendment 2's functions 20 to 22 (steps 7 and 8); empty until built.
pub const FNS_A2: &[u32] = &[];

/// The jets in the order of fn 4's outputs.
pub struct Jets {
    pub omega: f64,
    pub u0: f64,
    pub d1: [f64; 3],
    pub d2: [[f64; 3]; 3],
    pub d3: [[[f64; 3]; 3]; 3],
    pub u1: [f64; 3],
    pub u2: [[f64; 3]; 3],
}

/// Every bound function of section 2, as one implementation computes it (`Fault::NONE`).
pub trait Funcs {
    fn beat(&self, p: bool, k: [f64; 3]) -> Q;
    fn omega_of(&self, q: Q) -> f64;
    fn beat_driven(&self, k: [f64; 3], a: usize, lam: f64) -> Q;
    fn beat_grad(&self, k: [f64; 3]) -> (Q, [Q; 3]);
    fn omega_jets(&self, k: [f64; 3]) -> Jets;
    fn v_of(&self, k: [f64; 3]) -> [f64; 3];
    fn v_driven(&self, k: [f64; 3], a: usize, lam: f64) -> [f64; 3];
    fn c1c2(&self, k: [f64; 3], a: usize) -> ([f64; 3], [f64; 3]);
    fn adiabatic_disp(&self, k: [f64; 3], a: usize, lam: &[f64]) -> [f64; 3];
    /// `(eig_plus(beat_driven(k, a, lam)), perp of it)`.
    fn eig(&self, k: [f64; 3], a: usize, lam: f64) -> (V2, V2);
    fn exact_run(&self, k: [f64; 3], a: usize, lam: &[f64], ls: f64, le: f64) -> ([f64; 3], f64);
    fn r_k(&self, k: [f64; 3], a: usize, eps: f64, tau: usize) -> f64;
    fn r_k_lowest(&self, k: [f64; 3], a: usize, eps: f64) -> f64;
    fn band_velocity(&self, k: [f64; 3], a: usize, lam: f64, plus: bool) -> [f64; 3];
}

/// The referee in one mode.
#[derive(Clone, Copy)]
pub struct Walkx(pub Mode);
impl Funcs for Walkx {
    fn beat(&self, p: bool, k: [f64; 3]) -> Q {
        quat::beat(self.0, p, k)
    }
    fn omega_of(&self, q: Q) -> f64 {
        quat::omega_of(self.0, q)
    }
    fn beat_driven(&self, k: [f64; 3], a: usize, lam: f64) -> Q {
        drift::beat_driven(self.0, k, a, lam, Fault::NONE)
    }
    fn beat_grad(&self, k: [f64; 3]) -> (Q, [Q; 3]) {
        drift::beat_grad(self.0, k)
    }
    fn omega_jets(&self, k: [f64; 3]) -> Jets {
        let j = drift::omega_jets(self.0, k);
        Jets { omega: j.omega, u0: j.u0, d1: j.d1, d2: j.d2, d3: j.d3, u1: j.u1, u2: j.u2 }
    }
    fn v_of(&self, k: [f64; 3]) -> [f64; 3] {
        drift::v_of(self.0, k, Fault::NONE)
    }
    fn v_driven(&self, k: [f64; 3], a: usize, lam: f64) -> [f64; 3] {
        drift::v_driven(self.0, k, a, lam, Fault::NONE)
    }
    fn c1c2(&self, k: [f64; 3], a: usize) -> ([f64; 3], [f64; 3]) {
        drift::c1c2(self.0, k, a, Fault::NONE)
    }
    fn adiabatic_disp(&self, k: [f64; 3], a: usize, lam: &[f64]) -> [f64; 3] {
        drift::adiabatic_disp(self.0, k, a, lam)
    }
    fn eig(&self, k: [f64; 3], a: usize, lam: f64) -> (V2, V2) {
        let up = drift::eig_plus(drift::beat_driven(self.0, k, a, lam, Fault::NONE));
        (up, drift::perp(up))
    }
    fn exact_run(&self, k: [f64; 3], a: usize, lam: &[f64], ls: f64, le: f64) -> ([f64; 3], f64) {
        let e = drift::exact_run(self.0, k, a, lam, ls, le, Fault::NONE);
        (e.d_tot, e.p_minus)
    }
    fn r_k(&self, k: [f64; 3], a: usize, eps: f64, tau: usize) -> f64 {
        drift::r_k(self.0, k, a, eps, tau, Fault::NONE)
    }
    fn r_k_lowest(&self, k: [f64; 3], a: usize, eps: f64) -> f64 {
        drift::r_k_lowest(self.0, k, a, eps)
    }
    fn band_velocity(&self, k: [f64; 3], a: usize, lam: f64, plus: bool) -> [f64; 3] {
        drift::band_velocity(self.0, k, a, lam, plus)
    }
}

/// A record's inputs, read and checked (section 2's refusals other than the sine argument).
#[derive(Clone, Debug)]
pub struct Dec {
    pub k: [f64; 3],
    pub a: usize,
    pub s5: f64,
    pub i6: f64,
    pub i7: f64,
    pub off: usize,
    pub cnt: usize,
}

/// `Err(())` where the record is refused for its inputs: an input not finite, or an index not an integer in range.
pub fn decode(f: u32, inp: &[f64; NI], lams_n: usize) -> Result<Dec, ()> {
    if inp.iter().any(|x| !x.is_finite()) {
        return Err(());
    }
    let int_in = |x: f64, lo: f64, hi: f64| x == x.trunc() && x >= lo && x <= hi;
    let uses_a = matches!(f, 2 | 6..=13 | 20 | 21 | 22);
    if uses_a && !int_in(inp[4], 0.0, 2.0) {
        return Err(());
    }
    match f {
        1 | 13 => {
            if !int_in(inp[6], 0.0, 1.0) {
                return Err(());
            }
        }
        11 => {
            if !int_in(inp[6], 0.0, 4096.0) {
                return Err(());
            }
        }
        21 => {
            if !int_in(inp[6], 1.0, 4096.0) {
                return Err(());
            }
        }
        _ => {}
    }
    let uses_lams = matches!(f, 8 | 10 | 22);
    let (mut off, mut cnt) = (0usize, 0usize);
    if uses_lams {
        if !int_in(inp[8], 0.0, 4096.0) || !int_in(inp[9], 0.0, 4096.0) || inp[8] + inp[9] > lams_n as f64 {
            return Err(());
        }
        off = inp[8] as usize;
        cnt = inp[9] as usize;
    }
    let r = inp[3];
    let k = [r * inp[0], r * inp[1], r * inp[2]];
    Ok(Dec { k, a: if uses_a { inp[4] as usize } else { 0 }, s5: inp[5], i6: inp[6], i7: inp[7], off, cnt })
}

fn put3(o: &mut Out, at: usize, v: [f64; 3]) {
    o[at..at + 3].copy_from_slice(&v);
}
fn put4(o: &mut Out, at: usize, v: Q) {
    o[at..at + 4].copy_from_slice(&v);
}
fn put_v2(o: &mut Out, at: usize, v: V2) {
    o[at] = v[0].0;
    o[at + 1] = v[0].1;
    o[at + 2] = v[1].0;
    o[at + 3] = v[1].1;
}
const SYM2: [(usize, usize); 6] = [(0, 0), (0, 1), (0, 2), (1, 1), (1, 2), (2, 2)];
const SYM3: [(usize, usize, usize); 10] = [(0, 0, 0), (0, 0, 1), (0, 0, 2), (0, 1, 1), (0, 1, 2), (0, 2, 2), (1, 1, 1), (1, 1, 2), (1, 2, 2), (2, 2, 2)];

/// The outputs of function `f` on a decoded record (no refusal applied). `None` for a function this build does not hold.
pub fn outputs<F: Funcs>(fx: &F, f: u32, d: &Dec, lams: &[f64]) -> Option<Out> {
    let mut o = [0.0f64; NO];
    let (k, a) = (d.k, d.a);
    let lr = &lams[d.off..d.off + d.cnt];
    match f {
        1 => {
            let q = fx.beat(d.i6 != 0.0, k);
            put4(&mut o, 0, q);
            o[4] = fx.omega_of(q);
        }
        2 => {
            let q = fx.beat_driven(k, a, d.s5);
            put4(&mut o, 0, q);
            o[4] = fx.omega_of(q);
        }
        3 => {
            let (q, dq) = fx.beat_grad(k);
            put4(&mut o, 0, q);
            for c in 0..3 {
                put4(&mut o, 4 + 4 * c, dq[c]);
            }
        }
        4 => {
            let j = fx.omega_jets(k);
            o[0] = j.omega;
            o[1] = j.u0;
            put3(&mut o, 2, j.d1);
            for (i, &(p, q)) in SYM2.iter().enumerate() {
                o[5 + i] = j.d2[p][q];
                o[24 + i] = j.u2[p][q];
            }
            for (i, &(p, q, r)) in SYM3.iter().enumerate() {
                o[11 + i] = j.d3[p][q][r];
            }
            put3(&mut o, 21, j.u1);
        }
        5 => put3(&mut o, 0, fx.v_of(k)),
        6 => put3(&mut o, 0, fx.v_driven(k, a, d.s5)),
        7 => {
            let (c1, c2) = fx.c1c2(k, a);
            put3(&mut o, 0, c1);
            put3(&mut o, 3, c2);
        }
        8 => put3(&mut o, 0, fx.adiabatic_disp(k, a, lr)),
        9 => {
            let (up, um) = fx.eig(k, a, d.s5);
            put_v2(&mut o, 0, up);
            put_v2(&mut o, 4, um);
            let x = cmul(up[0], cconj(up[1]));
            o[8] = cnorm2(up[0]);
            o[9] = x.0;
            o[10] = x.1;
            o[11] = cnorm2(up[1]);
        }
        10 => {
            let (dt, pm) = fx.exact_run(k, a, lr, d.i6, d.i7);
            put3(&mut o, 0, dt);
            o[3] = pm;
        }
        11 => o[0] = fx.r_k(k, a, d.s5, d.i6 as usize),
        12 => o[0] = fx.r_k_lowest(k, a, d.s5),
        13 => put3(&mut o, 0, fx.band_velocity(k, a, d.s5, d.i6 != 0.0)),
        _ => return None,
    }
    Some(o)
}

/// The referee's record: inputs checked, the function computed in `mode`, every sine argument checked before its call; a refused record
/// has every output `+0` and `O47 = 1.0`. `None` for an unknown function.
pub fn eval(mode: Mode, f: u32, inp: &[f64; NI], lams: &[f64]) -> Option<Out> {
    let known = FNS_M1.contains(&f) || FNS_M2.contains(&f) || FNS_A2.contains(&f);
    if !known {
        return None;
    }
    let refused = [0.0f64; NO].map(|x| x);
    let mut refused = refused;
    refused[47] = 1.0;
    let d = match decode(f, inp, lams.len()) {
        Ok(d) => d,
        Err(()) => return Some(refused),
    };
    trig::clear_refused();
    let o = if FNS_A2.contains(&f) { super::amend2::outputs(&Walkx(mode), mode, f, &d, lams) } else { outputs(&Walkx(mode), f, &d, lams) };
    let o = o?;
    if trig::take_refused() {
        return Some(refused);
    }
    Some(o)
}
