// SPEC_S1X amendment 6, section 4: stage `a`'s scripts, off every ONE-READ-1 staked point. Included by `pinr.rs`.
// L = 9, V-C, place 1, plane d = +1 (sigma2 by the host in integers, checked against Plane::sigma at every call); h = 3/512; 64
// periods; eps = 3e-3; base axis (1, 1, 1)/sqrt 3; turns about w_A = (1, 2, -3)/sqrt 14 and w_B = (2, 1, 0)/sqrt 5. Modes: the first
// three off the cone in index order. States: the three class states psi_lc, made by the referee in platform mode. 18 records.
// The axis bits are the referee's `turned` (one_read1.rs lane4_point, term for term).
use holon_kernel_ref::walkr::record::{carriers, Call};
use holon_kernel_ref::walkr::{beat_from_n, block_vec, exp, Mode, C};
use std::f64::consts::PI;

pub const AL: i32 = 9;
pub const APLACE: i32 = 1;
pub const AH: f64 = 3.0 / 512.0;
pub const AEPS: f64 = 3e-3;
pub const AT: usize = 64;
pub const PROBE: usize = 40;

fn dot3(a: [f64; 3], b: [f64; 3]) -> f64 {
    (a[0] * b[0] + a[1] * b[1]) + a[2] * b[2]
}
pub fn n0() -> [f64; 3] {
    [1.0 / 3f64.sqrt(); 3]
}
pub fn dirs() -> [[f64; 3]; 2] {
    let r14 = 14f64.sqrt();
    let r5 = 5f64.sqrt();
    [[1.0 / r14, 2.0 / r14, -3.0 / r14], [2.0 / r5, 1.0 / r5, 0.0]]
}
/// section 2: `th = eps t`; Rodrigues about `w`, summed left to right
pub fn turned(w: [f64; 3], eps: f64, t: f64) -> [f64; 3] {
    let n0 = n0();
    let th = eps * t;
    let (sn, c) = th.sin_cos();
    let wxn = [w[1] * n0[2] - w[2] * n0[1], w[2] * n0[0] - w[0] * n0[2], w[0] * n0[1] - w[1] * n0[0]];
    let wd = dot3(w, n0);
    [0, 1, 2].map(|i| n0[i] * c + wxn[i] * sn + (w[i] * wd) * (1.0 - c))
}
fn up_along(v: [f64; 3]) -> [C; 2] {
    let (x, y, z) = (v[0], v[1], v[2]);
    let s = (2.0 * (1.0 + z)).sqrt();
    [C::new((1.0 + z) / s, 0.0), C::new(x / s, y / s)]
}
fn front(subs: &[(usize, f64)], j: usize) -> f64 {
    subs.iter().take(j).map(|t| t.1 / 2.0).sum()
}
fn subs_vc() -> (Vec<(f64, f64)>, Vec<(usize, f64)>) {
    let vc = carriers()[4].1.clone();
    let su = vc.iter().map(|(a, s)| (*a as usize, *s)).collect();
    (vc, su)
}
pub fn sigma2_of(subs: &[(usize, f64)], b: usize) -> i32 {
    let s = front(subs, subs.len()) * b as f64 + front(subs, APLACE as usize);
    let sigma = (0.0 + 1.0 / 3.0 * s).rem_euclid(AL as f64);
    let s2 = (2.0 * sigma).round();
    assert!(s2 == 2.0 * sigma, "2 sigma not an integer at beat {}: the script is refused", b);
    // against the instrument's Plane::sigma
    let p = mr1_frozen::moving_read::Plane { c: 0.0, d: 1.0 }.sigma(subs, APLACE as usize, b, AL as usize);
    assert!(2.0 * p == s2, "the host's sigma2 {} is not 2 Plane::sigma = {} at beat {}: the script is refused", s2, 2.0 * p, b);
    s2 as i32
}
pub fn modes() -> Vec<[f64; 3]> {
    let (_, su) = subs_vc();
    (0..(AL * AL * AL) as usize)
        .map(|i| {
            let (a, b, c) = (i / 81, (i / 9) % 9, i % 9);
            [2.0 * PI * a as f64 / AL as f64, 2.0 * PI * b as f64 / AL as f64, 2.0 * PI * c as f64 / AL as f64]
        })
        .filter(|k| {
            let q = beat_from_n(Mode::Platform, &su, *k, APLACE as f64);
            dot3([q[1], q[2], q[3]], [q[1], q[2], q[3]]).sqrt() > 1e-9
        })
        .take(3)
        .collect()
}
pub fn psi_lc(k: [f64; 3], lc: usize) -> Vec<C> {
    let (_, su) = subs_vc();
    let q = beat_from_n(Mode::Platform, &su, k, APLACE as f64);
    let v = [q[1], q[2], q[3]];
    let vn = dot3(v, v).sqrt();
    let u = up_along([v[0] / vn, v[1] / vn, v[2] / vn]);
    let n = 4 * AL as usize;
    let m3 = 2 * AL as usize / 3;
    let mut psi = vec![C::new(0.0, 0.0); n];
    for r in 0..3 {
        let ph = C::new((-2.0 * PI / 3.0 * (lc * r) as f64).cos(), (-2.0 * PI / 3.0 * (lc * r) as f64).sin());
        let qi = (r * m3) % (2 * AL as usize);
        let bv = block_vec(n, u, qi);
        for i in 0..n {
            psi[i] = C::new(psi[i].re + (ph.re * bv[i].re - ph.im * bv[i].im), psi[i].im + (ph.re * bv[i].im + ph.im * bv[i].re));
        }
    }
    let nn = psi.iter().map(|c| c.re * c.re + c.im * c.im).sum::<f64>().sqrt();
    psi.into_iter().map(|x| x.scale(1.0 / nn)).collect()
}
/// how the axis is written per beat
#[derive(Clone, Copy, PartialEq)]
pub enum Ax {
    Turn(usize),
    Eps0Axis,
    Eps0Plain,
}
/// one record: Subs, Block, Vec, Pure, then 64 beats (axis, read, walk, pinrho, fid) with the period-40 calls; with `upto`, the
/// record stops after period `upto`'s probe calls
pub fn record(c: &mut Vec<Call>, k: [f64; 3], lc: usize, ax: Ax, upto: Option<usize>) -> i32 {
    let (vc, su) = subs_vc();
    let w = match ax {
        Ax::Turn(d) => dirs()[d],
        _ => [0.0; 3],
    };
    c.push(Call::Subs(vc.clone(), vc.len() as i32));
    c.push(Call::Block(AL, k, APLACE, n0()));
    let psi = psi_lc(k, lc);
    c.push(Call::Vec(psi.clone()));
    c.push(Call::Pure);
    let mut s40 = 0;
    for b in 0..AT {
        match ax {
            Ax::Turn(_) => c.push(Call::Axis(turned(w, AEPS, b as f64))),
            Ax::Eps0Axis => c.push(Call::Axis(n0())),
            Ax::Eps0Plain => {}
        }
        let s2 = sigma2_of(&su, b);
        c.push(Call::Read(0, s2, AH));
        c.push(Call::Walk);
        c.push(Call::PinRho);
        c.push(Call::Fid);
        if b == PROBE {
            s40 = s2;
            c.push(Call::Deriv(0, s2));
            c.push(Call::PinOut);
            c.push(Call::Branch(1, s2, AH));
            c.push(Call::PinVec);
            c.push(Call::Vec(psi.clone()));
            if upto == Some(PROBE) {
                return s40;
            }
        }
    }
    s40
}
pub fn turn_script() -> Vec<Call> {
    let mut c = Vec::new();
    for d in 0..2 {
        for k in modes() {
            for lc in 0..3 {
                record(&mut c, k, lc, Ax::Turn(d), None);
            }
        }
    }
    c
}
/// once per direction: the first record replayed to period 40 (a copy the turn script does not read), then sxr_kread and pinrho
pub fn akread_script() -> Vec<Call> {
    let mut c = Vec::new();
    let k = modes()[0];
    let e = 2.0 * exp(Mode::Kernel, -AH) - 1.0;
    let (c0, s1) = (1.0 - ((1.0 + e) / 2.0).sqrt(), ((1.0 - e) / 2.0).sqrt());
    for d in 0..2 {
        let s40 = record(&mut c, k, 0, Ax::Turn(d), Some(PROBE));
        c.push(Call::Kread(s40, c0, s1, AH));
        c.push(Call::PinRho);
    }
    c
}
pub fn eps0_script(with_axis: bool) -> Vec<Call> {
    let mut c = Vec::new();
    for _d in 0..2 {
        for k in modes() {
            for lc in 0..3 {
                record(&mut c, k, lc, if with_axis { Ax::Eps0Axis } else { Ax::Eps0Plain }, None);
            }
        }
    }
    c
}
pub fn arefuse_script() -> Vec<Call> {
    let (vc, _) = subs_vc();
    let mut c = vec![Call::Axis([0.0, 0.0, 1.0]), Call::PinAx];
    c.push(Call::Subs(vc.clone(), vc.len() as i32));
    c.push(Call::Block(AL, [0.7, 1.9, 2.3], APLACE, [0.0, 0.6, 0.8]));
    c.push(Call::Vec(block_vec(4 * AL as usize, [C::new(1.0, 0.0), C::new(0.0, 0.0)], 2)));
    c.push(Call::Pure);
    for bad in [[0.6, f64::NAN, 0.8], [0.6, 0.0, f64::INFINITY], [f64::NEG_INFINITY, 0.0, 0.8]] {
        c.push(Call::Axis(bad));
        c.push(Call::PinAx);
    }
    c.push(Call::Read(0, 6, AH));
    c.push(Call::PinRho);
    c.push(Call::Deriv(0, 6));
    c.push(Call::Axis([0.6, 0.0, 0.8]));
    c.push(Call::FidOut);
    c
}
/// section 2's plant bits: turned(-t) for t = 0 .. 63 (XA-P2) and turned(64) (XA-P3), per direction
pub fn plant_bits() -> String {
    let h = |a: [f64; 3]| format!("\"{:016x} {:016x} {:016x}\"", a[0].to_bits(), a[1].to_bits(), a[2].to_bits());
    let mut s = String::from("{");
    for d in 0..2 {
        let w = dirs()[d];
        let neg: Vec<String> = (0..AT).map(|t| h(turned(w, AEPS, -(t as f64)))).collect();
        s += &format!("{}\"{}\": {{\"neg\": [{}], \"t64\": {}}}", if d > 0 { ", " } else { "" }, ["A", "B"][d], neg.join(", "), h(turned(w, AEPS, AT as f64)));
    }
    s + "}"
}
