//! Campaign 118, KEPT-READ-1 (`conformance/unify/KEPT_READ1_STAKE.md`, frozen f520bbae; amendment 1 b3a90279): the referee of
//! the fork's two fragments (`kept_read1/kernel/e1_kept.wat`): `sxr_turn` and `sxr_mixb`, in `walkr`'s kernel mode, with
//! `walkr::Block`'s `phi`, `read` (channel A), `walk`, `pure_vec` and `fidelity_vec` unchanged, and the block's `B_m` built as
//! NU-DOSE-1's `sxr_blockm` at `a = (0, 1, 0)`. Every f64 in and out is the hex of its bits.
//!
//! usage: kr1ref <request file> <answer file>
//!   request, whitespace-separated tokens:
//!     turn  L k0 k1 k2 n0 n1 n2 sigma2 sign c s rho(2 n^2)      -> rho after sxr_turn
//!     mixb  L rho(2 n^2) t2(2 n^2)                               -> 0.5 (rho + t2)
//!     series L k0 k1 k2 n0 n1 n2 mode sched c s h T psi(2 n)     -> F at each beat's end, T values
//!       mode: kept | fresh | read | kept2 ; sched: beat | f0 | swap
//!     hopseries L k0 k1 k2 n0 n1 n2 placement plant T c(15) s(15) psi(2 n)   (HOP-READ-1, frozen 44a2e349)
//!       per beat, each branch sign +1 then -1: for h = 0 .. 14 the hop's block, then sxr_turn at the hop's place with
//!       (c_h, s_h); the mixture at the beat's end; F at each beat's end. placement: F (6t + c_h mod 2L) | H (2b, b = 3t + h/5);
//!       plant: none | start (each frame's five turns first, at 2b, then its five hops)
//!            | fresh (HAND-CARRIER-1 read 1, `HAND_CARRIER1_STAKE.md` frozen 6845c609: a fresh reader at every hop; for
//!              h = 0 .. 14 the hop's block, then sxr_turn with sign +1 on a copy and with sign -1 on the density, then
//!              the mixture; F at each beat's end)
use holon_kernel_ref::walkr::{beat_from_n, m2_dag, m2_mul, pauli_dot, su2, Block, Channel, Mode, C, M2, TWO_PI_BITS};

const FRAMES: [[(usize, f64); 5]; 3] = [
    [(0, 1.0), (1, 1.0), (2, 2.0), (1, 1.0), (0, 1.0)],
    [(1, 1.0), (2, 1.0), (0, 2.0), (2, 1.0), (1, 1.0)],
    [(2, 1.0), (0, 1.0), (1, 2.0), (0, 1.0), (2, 1.0)],
];

const CH: [usize; 15] = [0, 1, 1, 2, 2, 3, 3, 3, 3, 4, 4, 4, 6, 6, 6];

/// a one-hop block: `sxr_blockm` at `a = (0, 1, 0)` on the beat's hop `h`.
fn hop_block(l: usize, k: [f64; 3], n_axis: [f64; 3], h: usize) -> Block {
    let sub = vec![FRAMES[h / 5][h % 5]];
    let mut b = Block::new(Mode::Kernel, l, k, sub.clone(), 0, n_axis);
    let two_pi = f64::from_bits(TWO_PI_BITS);
    b.bq = (0..2 * l)
        .map(|m| {
            let q = (two_pi * m as f64) / l as f64;
            su2(beat_from_n(Mode::Kernel, &sub, [k[0] + q * 0.0, k[1] + q * 1.0, k[2] + q * 0.0], 0.0))
        })
        .collect();
    b
}

fn hx(x: f64) -> String {
    format!("{:016x}", x.to_bits())
}

struct Toks {
    t: Vec<String>,
    i: usize,
}
impl Toks {
    fn s(&mut self) -> String {
        self.i += 1;
        self.t[self.i - 1].clone()
    }
    fn f(&mut self) -> f64 {
        f64::from_bits(u64::from_str_radix(&self.s(), 16).expect("hex"))
    }
    fn u(&mut self) -> i64 {
        self.s().parse().expect("int")
    }
    fn cs(&mut self, n: usize) -> Vec<C> {
        (0..n).map(|_| { let re = self.f(); let im = self.f(); C::new(re, im) }).collect()
    }
}

/// NU-DOSE-1's `sxr_blockm` at `a = (0, 1, 0)` on frame `r`: `q = (TWO_PI m) / L`, `k + q a`.
fn block(l: usize, k: [f64; 3], n_axis: [f64; 3], r: usize) -> Block {
    let subs: Vec<(usize, f64)> = FRAMES[r].to_vec();
    let mut b = Block::new(Mode::Kernel, l, k, subs.clone(), 0, n_axis);
    let two_pi = f64::from_bits(TWO_PI_BITS);
    b.bq = (0..2 * l)
        .map(|m| {
            let q = (two_pi * m as f64) / l as f64;
            su2(beat_from_n(Mode::Kernel, &subs, [k[0] + q * 0.0, k[1] + q * 1.0, k[2] + q * 0.0], 0.0))
        })
        .collect();
    b
}

/// `sxr_turn`: the operations of `e1_kept.wat`, in its order.
fn turn(b: &Block, rho: &mut [C], sigma2: i32, sign: i32, c: f64, sn: f64) {
    let n = b.dim();
    let nq = n / 2;
    let phi = b.phi(sigma2);
    let mut a = vec![C::ZERO; 2 * n];
    let mut bm = vec![C::ZERO; n * 2];
    for i in 0..nq {
        let pc = phi[i].conj();
        for s in 0..2 {
            for col in 0..n {
                a[s * n + col] += pc * rho[(2 * i + s) * n + col];
            }
        }
    }
    for row in 0..n {
        for j in 0..nq {
            for s in 0..2 {
                bm[row * 2 + s] += rho[row * n + 2 * j + s] * phi[j];
            }
        }
    }
    let mut m = [[C::ZERO; 2]; 2];
    for s in 0..2 {
        for t in 0..2 {
            let mut acc = C::ZERO;
            for j in 0..nq {
                acc += a[s * n + 2 * j + t] * phi[j];
            }
            m[s][t] = acc;
        }
    }
    let sg = sign as f64 * sn;
    let sm = pauli_dot(b.n_axis);
    let g: M2 = [
        [C::new((c - 1.0) + sg * sm[0][0].im, -(sg * sm[0][0].re)), C::new(0.0 + sg * sm[0][1].im, -(sg * sm[0][1].re))],
        [C::new(0.0 + sg * sm[1][0].im, -(sg * sm[1][0].re)), C::new((c - 1.0) + sg * sm[1][1].im, -(sg * sm[1][1].re))],
    ];
    let gd = m2_dag(&g);
    let core = m2_mul(&m2_mul(&g, &m), &gd);
    for col in 0..n {
        let (x0, x1) = (a[col], a[n + col]);
        a[col] = g[0][0] * x0 + g[0][1] * x1;
        a[n + col] = g[1][0] * x0 + g[1][1] * x1;
    }
    for r in 0..n {
        let (x0, x1) = (bm[r * 2], bm[r * 2 + 1]);
        bm[r * 2] = x0 * gd[0][0] + x1 * gd[1][0];
        bm[r * 2 + 1] = x0 * gd[0][1] + x1 * gd[1][1];
    }
    for i in 0..nq {
        for s in 0..2 {
            let r = 2 * i + s;
            for j in 0..nq {
                let pjc = phi[j].conj();
                for t in 0..2 {
                    let col = 2 * j + t;
                    let y = phi[i] * a[s * n + col];
                    let z = bm[r * 2 + t] * pjc;
                    let e = (phi[i] * core[s][t]) * pjc;
                    let v = rho[r * n + col];
                    rho[r * n + col] = C::new(((v.re + y.re) + z.re) + e.re, ((v.im + y.im) + z.im) + e.im);
                }
            }
        }
    }
}

fn mixb(rho: &mut [C], t2: &[C]) {
    for (x, y) in rho.iter_mut().zip(t2) {
        *x = C::new(0.5 * (x.re + y.re), 0.5 * (x.im + y.im));
    }
}

fn main() {
    let args: Vec<String> = std::env::args().collect();
    let text = std::fs::read_to_string(&args[1]).expect("request");
    let mut tk = Toks { t: text.split_whitespace().map(|s| s.to_string()).collect(), i: 0 };
    let kind = tk.s();
    let l = tk.u() as usize;
    let n = 4 * l;
    let mut out: Vec<String> = Vec::new();
    match kind.as_str() {
        "turn" => {
            let k = [tk.f(), tk.f(), tk.f()];
            let ax = [tk.f(), tk.f(), tk.f()];
            let sigma2 = tk.u() as i32;
            let sign = tk.u() as i32;
            let (c, s) = (tk.f(), tk.f());
            let mut rho = tk.cs(n * n);
            let b = block(l, k, ax, 0);
            turn(&b, &mut rho, sigma2, sign, c, s);
            for x in &rho { out.push(hx(x.re)); out.push(hx(x.im)); }
        }
        "mixb" => {
            let mut rho = tk.cs(n * n);
            let t2 = tk.cs(n * n);
            mixb(&mut rho, &t2);
            for x in &rho { out.push(hx(x.re)); out.push(hx(x.im)); }
        }
        "series" => {
            let k = [tk.f(), tk.f(), tk.f()];
            let ax = [tk.f(), tk.f(), tk.f()];
            let mode = tk.s();
            let sched = tk.s();
            let (c, s, h) = (tk.f(), tk.f(), tk.f());
            let t_beats = tk.u() as usize;
            let psi = tk.cs(n);
            let blocks: Vec<Block> = (0..3).map(|r| block(l, k, ax, r)).collect();
            let fr = |b: usize| -> usize {
                let r = b % 3;
                match sched.as_str() {
                    "beat" => r,
                    "f0" => 0,
                    "swap" => [0, 2, 1][r],
                    _ => panic!("sched"),
                }
            };
            let sig = |b: usize| -> i32 { ((2 * b) % (2 * l)) as i32 };
            let mut rho = blocks[0].pure_vec(&psi);
            let span = if mode == "kept2" { 2 } else { 1 };
            let mut t = 0;
            while t < t_beats {
                match mode.as_str() {
                    "kept" | "kept2" => {
                        let rho0 = rho.clone();
                        let mut br = [rho0.clone(), rho0];
                        for (bi, sign) in [1i32, -1].iter().enumerate() {
                            for u in 0..span {
                                for r in 0..3 {
                                    let b = 3 * (t + u) + r;
                                    let bl = &blocks[fr(b)];
                                    turn(bl, &mut br[bi], sig(b), *sign, c, s);
                                    bl.walk(&mut br[bi]);
                                }
                            }
                        }
                        rho = br[1].clone();
                        mixb(&mut rho, &br[0]);
                    }
                    "fresh" => {
                        for r in 0..3 {
                            let b = 3 * t + r;
                            let bl = &blocks[fr(b)];
                            let mut plus = rho.clone();
                            turn(bl, &mut plus, sig(b), 1, c, s);
                            turn(bl, &mut rho, sig(b), -1, c, s);
                            mixb(&mut rho, &plus);
                            bl.walk(&mut rho);
                        }
                    }
                    "read" => {
                        for r in 0..3 {
                            let b = 3 * t + r;
                            let bl = &blocks[fr(b)];
                            bl.read(&mut rho, Channel::A, sig(b), h);
                            bl.walk(&mut rho);
                        }
                    }
                    _ => panic!("mode"),
                }
                for u in 0..span {
                    let _ = u;
                    out.push(hx(blocks[0].fidelity_vec(&rho, &psi)));
                }
                t += span;
            }
        }
        "hopseries" => {
            let k = [tk.f(), tk.f(), tk.f()];
            let ax = [tk.f(), tk.f(), tk.f()];
            let placement = tk.s();
            let plant = tk.s();
            let t_beats = tk.u() as usize;
            let cs: Vec<f64> = (0..15).map(|_| tk.f()).collect();
            let ss: Vec<f64> = (0..15).map(|_| tk.f()).collect();
            let psi = tk.cs(n);
            let hops: Vec<Block> = (0..15).map(|h| hop_block(l, k, ax, h)).collect();
            let two_l = 2 * l;
            let place = |t: usize, h: usize| -> i32 {
                match placement.as_str() {
                    "F" => ((6 * t + CH[h]) % two_l) as i32,
                    "H" => ((2 * (3 * t + h / 5)) % two_l) as i32,
                    _ => panic!("placement"),
                }
            };
            let mut rho = hops[0].pure_vec(&psi);
            for t in 0..t_beats {
                if plant == "fresh" {
                    // HAND-CARRIER-1 read 1: a fresh reader at every hop, its average after every hop (the host's
                    // `hopSeries` with plant `fresh`, G-RESET's plant): hop h's block, the turn with sign +1 on a copy
                    // and with sign -1 on the density, then the mixture 0.5 (minus + plus).
                    for h in 0..15 {
                        hops[h].walk(&mut rho);
                        let mut plus = rho.clone();
                        turn(&hops[h], &mut plus, place(t, h), 1, cs[h], ss[h]);
                        turn(&hops[h], &mut rho, place(t, h), -1, cs[h], ss[h]);
                        mixb(&mut rho, &plus);
                    }
                    out.push(hx(hops[0].fidelity_vec(&rho, &psi)));
                    continue;
                }
                let rho0 = rho.clone();
                let mut br = [rho0.clone(), rho0];
                for (bi, sign) in [1i32, -1].iter().enumerate() {
                    if plant == "start" {
                        for f in 0..3 {
                            for j in 0..5 {
                                let h = 5 * f + j;
                                turn(&hops[h], &mut br[bi], ((2 * (3 * t + f)) % two_l) as i32, *sign, cs[h], ss[h]);
                            }
                            for j in 0..5 {
                                hops[5 * f + j].walk(&mut br[bi]);
                            }
                        }
                    } else {
                        for h in 0..15 {
                            hops[h].walk(&mut br[bi]);
                            turn(&hops[h], &mut br[bi], place(t, h), *sign, cs[h], ss[h]);
                        }
                    }
                }
                rho = br[1].clone();
                mixb(&mut rho, &br[0]);
                out.push(hx(hops[0].fidelity_vec(&rho, &psi)));
            }
        }
        _ => panic!("request kind"),
    }
    std::fs::write(&args[2], out.join("\n") + "\n").expect("answer");
}
