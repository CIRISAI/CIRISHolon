// SPEC_S1X amendment 5, section 4: stage `k`'s scripts, off every ONE-READ-1 staked point. Included by `pinr.rs` and `gatek_tol.rs`.
// `L` in {3, 9, 16}; V-C at place 1 and the frame at place 0; plane `d = +1`, `sigma2` by the host in integers (V-C place 1:
// `(18 b + 1) mod 2L`; the frame at place 0: `(2 b) mod 2L`), checked against `Plane::sigma` at every call; axes `(0.6, 0, 0.8)` and
// `(2, 2, 1)/3`; `h` in {3/512, 5/512}; `k` from L1's generator, restarted per script. States: at every `L`, `block_vec(band_plus, qi)`
// at two drawn `qi`; at `L = 3, 9` the three class states `psi_lc` (G4's, `qi = r (2L/3)`); one drawn mixed state `G G^dag / tr`.
// Each: 16 periods of `sxr_kread` then `sxr_walk`; `RHO` digested after periods 1, 2 and 16 (in full at `L = 3`), the scratch after
// period 1, the fidelity every period. Then the `h = 0` row (`c0 = s1 = 0`), and the refuse script.
use holon_kernel_ref::walkr::record::{carriers, Call};
use holon_kernel_ref::walkr::{block_vec, exp, Mode, C};
use holon_kernel_ref::walkx::scripts::Gen;
use std::f64::consts::PI;

pub const KL: [usize; 3] = [3, 9, 16];
pub const KAXES: [[f64; 3]; 2] = [[0.6, 0.0, 0.8], [2.0 / 3.0, 2.0 / 3.0, 1.0 / 3.0]];
pub const KH: [f64; 2] = [3.0 / 512.0, 5.0 / 512.0];

/// the host's weights from `h`, by `kraus`'s two expressions, with the kernel's `exp`
pub fn k_weights(h: f64) -> (f64, f64) {
    // plant XK-P4 (amendment 5): the host writes the weights of h/2 at a call whose h is h
    let h = if holon_kernel_ref::walkx::trig::planted("XK-P4") { h / 2.0 } else { h };
    let e = 2.0 * exp(Mode::Kernel, -h) - 1.0;
    (1.0 - ((1.0 + e) / 2.0).sqrt(), ((1.0 - e) / 2.0).sqrt())
}

fn sigma2_of(car: usize, b: usize, l: usize, subs: &[(usize, f64)], place: usize) -> i32 {
    let s2 = if car == 0 { (18 * b + 1) % (2 * l) } else { (2 * b) % (2 * l) } as i32;
    let plane = mr1_frozen::moving_read::Plane { c: 0.0, d: 1.0 };
    let sig = plane.sigma(subs, place, b, l);
    assert!(2.0 * sig == s2 as f64, "the host's sigma2 {} is not 2 sigma = {} (L {}, carrier {}, period {}): the script is refused", s2, 2.0 * sig, l, car, b);
    s2
}

/// the pure states of one block: `block_vec(band_plus, qi)` at the `L`'s two drawn `qi`, and the class states where `3 | L`;
/// with `block_vec(band_plus, 0)`, the vector the fidelity reads
pub fn k_states(qis: [usize; 2], l: usize, k: [f64; 3], subs: &[(usize, f64)], place: usize, ax: [f64; 3]) -> (Vec<Vec<C>>, Vec<C>) {
    let n = 4 * l;
    let nq = 2 * l;
    let fb = mr1_frozen::moving_read::Block::new(l, k, subs.to_vec(), place, ax);
    let uf = fb.band_plus().expect("band + on the cone");
    let u = [C::new(uf[0].re, uf[0].im), C::new(uf[1].re, uf[1].im)];
    let mut pure: Vec<Vec<C>> = qis.iter().map(|&qi| block_vec(n, u, qi)).collect();
    if l % 3 == 0 {
        let m3 = nq / 3;
        for lc in 0..3 {
            let mut psi = vec![C::ZERO; n];
            for r in 0..3 {
                let t = -2.0 * PI / 3.0 * (lc * r) as f64;
                let ph = C::new(t.cos(), t.sin());
                let qi = (r * m3) % nq;
                psi[2 * qi] += ph * u[0];
                psi[2 * qi + 1] += ph * u[1];
            }
            let nn = psi.iter().map(|c| c.norm2()).sum::<f64>().sqrt();
            pure.push(psi.into_iter().map(|c| c.scale(1.0 / nn)).collect());
        }
    }
    (pure, block_vec(n, u, 0))
}

/// one drawn mixed state per `L`: `G G^dag / tr`
pub fn k_mixed(g: &mut Gen, l: usize) -> Vec<C> {
    let n = 4 * l;
    let gm: Vec<C> = (0..n * n).map(|_| C::new(g.g() - 0.5, g.g() - 0.5)).collect();
    let mut rho = vec![C::ZERO; n * n];
    for i in 0..n {
        for j in 0..n {
            let mut acc = C::ZERO;
            for q in 0..n {
                acc += gm[i * n + q] * gm[j * n + q].conj();
            }
            rho[i * n + j] = acc;
        }
    }
    let tr: f64 = (0..n).map(|i| rho[i * n + i].re).sum();
    rho.into_iter().map(|c| c.scale(1.0 / tr)).collect()
}

pub fn kread_script() -> Vec<Call> {
    let mut g = Gen::new();
    let mut c = Vec::new();
    let cars = carriers();
    let us = |v: &Vec<(f64, f64)>| -> Vec<(usize, f64)> { v.iter().map(|(a, s)| (*a as usize, *s)).collect() };
    let list = [(cars[4].1.clone(), 1usize), (cars[3].1.clone(), 0usize)];
    for &l in &KL {
        let nq = 2 * l;
        let qis = [((g.g() * nq as f64) as usize).min(nq - 1), ((g.g() * nq as f64) as usize).min(nq - 1)];
        let mixed = k_mixed(&mut g, l);
        for (car, (subs, place)) in list.iter().enumerate() {
            let su = us(subs);
            c.push(Call::Subs(subs.clone(), subs.len() as i32));
            for ax in KAXES {
                let k = [2.0 * PI * g.g(), 2.0 * PI * g.g(), 2.0 * PI * g.g()];
                c.push(Call::Block(l as i32, k, *place as i32, ax));
                let (pure, v0) = k_states(qis, l, k, &su, *place, ax);
                for h in KH {
                    let (c0, s1) = k_weights(h);
                    for si in 0..pure.len() + 1 {
                        if si < pure.len() {
                            c.push(Call::Vec(pure[si].clone()));
                            c.push(Call::Pure);
                        } else {
                            c.push(Call::Vec(v0.clone()));
                            c.push(Call::RhoSet(mixed.clone()));
                        }
                        for b in 0..16 {
                            let s2 = sigma2_of(car, b, l, &su, *place);
                            c.push(Call::Kread(s2, c0, s1, h));
                            if b == 0 {
                                c.push(Call::PinScr);
                            }
                            c.push(Call::Walk);
                            if b == 0 || b == 1 || b == 15 {
                                c.push(Call::PinRho);
                                if l == 3 {
                                    c.push(Call::PinRhoFull);
                                }
                            }
                            c.push(Call::Fid);
                        }
                    }
                }
                // the h = 0 row: c0 = s1 = 0 leaves RHO unchanged but for the sign of zeros (EXACT, read by the gate)
                c.push(Call::Vec(pure[0].clone()));
                c.push(Call::Pure);
                c.push(Call::PinRhoFull);
                c.push(Call::Kread(sigma2_of(car, 3, l, &su, *place), 0.0, 0.0, 0.0));
                c.push(Call::PinRhoFull);
            }
        }
    }
    c
}

pub fn kread_refuse_script() -> Vec<Call> {
    let vc = carriers()[4].1.clone();
    let (c0, s1) = k_weights(3.0 / 512.0);
    let (_, s1b) = k_weights(5.0 / 512.0);
    let mut c = vec![Call::Kread(1, c0, s1, 3.0 / 512.0)]; // before any block
    c.push(Call::Subs(vc.clone(), vc.len() as i32));
    c.push(Call::Block(17, [0.1, 0.2, 0.3], 1, [0.6, 0.0, 0.8]));
    c.push(Call::Kread(1, c0, s1, 3.0 / 512.0)); // before a state
    let mut e17 = vec![C::ZERO; 68];
    e17[0] = C::new(1.0, 0.0);
    c.push(Call::Vec(e17));
    c.push(Call::Pure);
    c.push(Call::Kread(1, c0, s1, 3.0 / 512.0)); // L = 17
    c.push(Call::PinRho);
    c.push(Call::Block(16, [0.1, 0.2, 0.3], 1, [0.6, 0.0, 0.8]));
    c.push(Call::Kread(1, c0, s1, 3.0 / 512.0)); // before a state (a new block)
    let mut e0 = vec![C::ZERO; 64];
    e0[0] = C::new(1.0, 0.0);
    c.push(Call::Vec(e0.clone()));
    c.push(Call::Pure);
    for (a, b) in [(0.5, s1), (-1e-300, s1), (c0, 0.7072), (c0, s1b), (f64::NAN, s1), (c0, f64::NAN), (f64::INFINITY, s1)] {
        c.push(Call::Kread(1, a, b, 3.0 / 512.0));
    }
    c.push(Call::Kread((1 << 24) + 1, c0, s1, 3.0 / 512.0));
    c.push(Call::PinRho);
    c.push(Call::Kread(1, -0.0, 0.0, 0.0)); // accepted: -0 >= 0, K0 = I in bits
    c.push(Call::PinRho);
    c.push(Call::Deriv(0, 1));
    c.push(Call::Kread(1, c0, s1, 3.0 / 512.0));
    c.push(Call::FidOut); // refused: the state moved since the deriv
    c.push(Call::PinRho);
    c.push(Call::Fid);
    c
}
