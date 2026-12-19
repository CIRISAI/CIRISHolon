//! Campaign 131, BREAK-RANK-ONE-3 (`conformance/unify/BREAK_RANK_ONE3_STAKE.md`): the referee stage. It builds the carrier
//! T(eps) (V-C with every sub-step along the turned directions at its size times `1 + eps`), the six copies on the block's
//! diagonal with their own band `+`, the sector vectors, the walk's own light vectors and the six-level form, with
//! MOVING-READ-1's bound functions (`Block::new`, `beat_from_n`, `up_along`), and writes `B` requests in campaign 131's request
//! language (`br1ref.rs`, header). The requests are answered by lane R's runner on the kernel (`gate_s1x/mr1_run.mjs`) and, for
//! the bit gate, by `br1ref answer kernel`. This stage answers nothing.
//!
//! The six copies: `j = 0 .. 5` at `q = 2 pi j / 3` (block index `m = j L / 3`). On V-C the beat at each is the same matrix.
//! The sector vector `B_s = 6^(-1/2) sum_j e^(-2 pi i s j / 6) |j, u_j>` sits on the sites with `n1 + n2 + n3 = s (mod 6)`,
//! in half-cells; C3's plane reads sector 0, `b = B_0`. The light vectors `e_1 .. e_5` are the eigenvectors of
//! `P diag(E_j) P` off `b`, the largest eigenvalue first: they need the copies' eigenphases alone and nothing of the read.
//! The form: one beat is `M = diag(e^(-i E_j)) (1 - c b b^T)`, `c = 1 - e^(-Gamma_b / 2)`; its six eigenvalues `mu` give the
//! rates `-2 ln |mu|`.
//!
//! usage:
//!   br3ref rungs <L> <gamma-bits> [scale=1]            eps_*: the fraction at which the median over the modes of
//!       x = |D| / Gamma_b is 1/256, D = (E_5 - E_0) / 5 (bisection); prints eps_* and the median at each rung
//!       eps_* 2^j, j = 0, 1, 2, 3, 6, 8 (scale: G-RUNG's plant, every rung's fraction times it)
//!   (amendment 2: `rungs` sets the rungs on the modes the turn splits, prints their list as `split i,j,..` and, at each rung,
//!   the largest `|D|` over the unsplit modes)
//!   br3ref emit <L> <schedules> <h-bits> <gamma-bits> <eps-bits> <tag> <out> [axes=0] [ch=0] [first=0] [draw=<i,j,..>]
//!       for every mode (or the drawn ones) B requests keyed `<tag>|<mode>|<i>`, i from <first> to 5: start i = 0 is `b`,
//!       i = 1 .. 5 are `e_1 .. e_5`; fidelity vectors: the start, then `B_0 .. B_5`; the series of the start; AS1's
//!       schedule from <schedules>; channel <ch> (0 is (a), 2 the diluted read of the plant). And `<out>.ref`, one line a
//!       mode: `<tag> <mode> eps gamma E_1-E_0 .. E_5-E_0 D x T_form rho_form rate_0 .. rate_5` (the form's six rates, the
//!       heavy one first, the light ones rising), every f64 as the hex of its bits.
//!   br3ref zero <L> <schedules> <h-bits,h-bits,..> <out> [ch=0]   at eps = 0: the six sector starts, keys `Z|<hi>|<mode>|<s>`,
//!       fidelity vectors `B_0 .. B_5`, the series of the start
//!   br3ref pin <L> <schedules> <h,h,..> <out>                     at eps = 0: AS1's three-copy class starts on copies 0, 2, 4,
//!       keys `A|<hi>|<mode>|<l>` (h in decimal, as G-PIN's); fidelity vectors `psi_0, psi_1, psi_2, B_3`, the series of the start
//!   (ODD-PLACE-1, `conformance/unify/ODD_PLACE1_STAKE.md`: `zero` and `pin` take `place=<p>`, the read's place in the beat, and
//!   `shift=<n>`, the plane moved by `n` half-cells, and `both=<n>`, a second read each beat `n` half-cells on from the first;
//!   with any of them, `pin` adds `B_0` after `B_3`)
use mr1_frozen::held_reads::{self, beat_from_n, dot3};
use mr1_frozen::moving_read as mr;
use mr1_frozen::moving_read::{Block, Carrier, C};
use std::f64::consts::PI;
use std::io::Write;

const NC: usize = 6;

fn hx(x: f64) -> String {
    format!("{:x}", x.to_bits())
}
fn fb(w: &str) -> f64 {
    f64::from_bits(u64::from_str_radix(w, 16).unwrap())
}
fn cvec(v: &[C]) -> String {
    v.iter().map(|c| format!("{} {}", hx(c.re), hx(c.im))).collect::<Vec<_>>().join(" ")
}
fn spec(l: usize, k: [f64; 3], place: usize, ax: [f64; 3], subs: &[(usize, f64)]) -> String {
    let s: Vec<String> = subs.iter().map(|t| format!("{} {}", hx(t.0 as f64), hx(t.1))).collect();
    format!("{} {} {} {} {} {} {} {} {} {}", l, hx(k[0]), hx(k[1]), hx(k[2]), place, hx(ax[0]), hx(ax[1]), hx(ax[2]), subs.len(), s.join(" "))
}
/// AS1's modes: the grid's modes off V-C's cone (the frozen driver's list, as `br1ref`).
fn vc_modes(l: usize) -> Vec<[f64; 3]> {
    let subs = Carrier::Vc { start: 0 }.subs();
    (0..l * l * l)
        .map(|i| held_reads::mode_k(i, l))
        .filter(|k| {
            let q = beat_from_n(&subs, *k, 0.0);
            dot3([q[1], q[2], q[3]], [q[1], q[2], q[3]]).sqrt() > held_reads::CONE_BAR
        })
        .collect()
}
/// T(eps): V-C with every sub-step along the listed directions at its size times `1 + eps`.
fn turned(eps: f64, axes: &[usize]) -> Vec<(usize, f64)> {
    Carrier::Vc { start: 0 }.subs().into_iter().map(|(a, s)| if axes.contains(&a) { (a, s * (1.0 + eps)) } else { (a, s) }).collect()
}

#[derive(Clone, Copy)]
struct Z(f64, f64);
impl Z {
    fn add(self, o: Z) -> Z {
        Z(self.0 + o.0, self.1 + o.1)
    }
    fn sub(self, o: Z) -> Z {
        Z(self.0 - o.0, self.1 - o.1)
    }
    fn mul(self, o: Z) -> Z {
        Z(self.0 * o.0 - self.1 * o.1, self.0 * o.1 + self.1 * o.0)
    }
    fn div(self, o: Z) -> Z {
        let d = o.0 * o.0 + o.1 * o.1;
        Z((self.0 * o.0 + self.1 * o.1) / d, (self.1 * o.0 - self.0 * o.1) / d)
    }
    fn n2(self) -> f64 {
        self.0 * self.0 + self.1 * self.1
    }
}

/// One mode on T(eps): the six copies.
struct Six {
    u: [[C; 2]; NC],
    qi: [usize; NC],
    de: [f64; NC],
    d: f64,
    // TURN-SPREAD-1's G-PLACE: each copy's eigenvalue on band + and the unit axis of its beat
    lam: [C; NC],
    vd: [[f64; 3]; NC],
    // TURN-ONE-2's G-RAY: each copy's beat axis norm before normalising
    vn: [f64; NC],
}

fn six(blk: &Block) -> Option<Six> {
    let step = blk.l / 3;
    let mut u = [[C::ZERO; 2]; NC];
    let mut qi = [0usize; NC];
    let mut lam = [C::ZERO; NC];
    let mut vd = [[0.0f64; 3]; NC];
    let mut vns = [0.0f64; NC];
    for j in 0..NC {
        qi[j] = (j * step) % blk.qs.len();
        let q = blk.qs[qi[j]];
        let quat = beat_from_n(&blk.subs, [blk.k[0] + q, blk.k[1] + q, blk.k[2] + q], blk.place as f64);
        let v = [quat[1], quat[2], quat[3]];
        let vn = dot3(v, v).sqrt();
        if vn < held_reads::CONE_BAR {
            return None;
        }
        vd[j] = [v[0] / vn, v[1] / vn, v[2] / vn];
        vns[j] = vn;
        u[j] = mr::up_along([v[0] / vn, v[1] / vn, v[2] / vn]);
        // the period's eigenvalue on band +: <u| B_q |u>
        let b = blk.bq[qi[j]];
        let bu = [b[0][0] * u[j][0] + b[0][1] * u[j][1], b[1][0] * u[j][0] + b[1][1] * u[j][1]];
        lam[j] = u[j][0].conj() * bu[0] + u[j][1].conj() * bu[1];
    }
    // a beat takes |j, u_j> to e^(-i E_j) |j, u_j>; E_j - E_0 from the eigenvalues' ratio (no branch cut for a small split)
    let mut de = [0.0f64; NC];
    for j in 1..NC {
        let w = lam[j] * lam[0].conj();
        de[j] = -w.im.atan2(w.re);
    }
    let d = de[NC - 1] / (NC - 1) as f64;
    Some(Six { u, qi, de, d, lam, vd, vn: vns })
}

/// The walk's own light vectors: the eigenvectors of `P diag(de) P` off `b`, the largest eigenvalue first (real, by Jacobi).
fn light(de: &[f64; NC]) -> [[f64; NC]; NC - 1] {
    // an orthonormal basis off b = (1,..,1)/sqrt 6: the Helmert rows
    let mut h = [[0.0f64; NC]; NC - 1];
    for i in 0..NC - 1 {
        let nn = (((i + 1) * (i + 2)) as f64).sqrt();
        for j in 0..=i {
            h[i][j] = 1.0 / nn;
        }
        h[i][i + 1] = -((i + 1) as f64) / nn;
    }
    let n = NC - 1;
    let mut a = [[0.0f64; NC - 1]; NC - 1];
    for i in 0..n {
        for k in 0..n {
            a[i][k] = (0..NC).map(|j| h[i][j] * de[j] * h[k][j]).sum();
        }
    }
    let mut v = [[0.0f64; NC - 1]; NC - 1];
    for i in 0..n {
        v[i][i] = 1.0;
    }
    for _ in 0..100 {
        let mut off = 0.0;
        for p in 0..n {
            for q in p + 1..n {
                off += a[p][q] * a[p][q];
            }
        }
        if off == 0.0 {
            break;
        }
        for p in 0..n {
            for q in p + 1..n {
                if a[p][q] == 0.0 {
                    continue;
                }
                let th = 0.5 * (2.0 * a[p][q]).atan2(a[q][q] - a[p][p]);
                let (c, s) = (th.cos(), th.sin());
                for k in 0..n {
                    let (akp, akq) = (a[k][p], a[k][q]);
                    a[k][p] = c * akp - s * akq;
                    a[k][q] = s * akp + c * akq;
                }
                for k in 0..n {
                    let (apk, aqk) = (a[p][k], a[q][k]);
                    a[p][k] = c * apk - s * aqk;
                    a[q][k] = s * apk + c * aqk;
                }
                for k in 0..n {
                    let (vkp, vkq) = (v[k][p], v[k][q]);
                    v[k][p] = c * vkp - s * vkq;
                    v[k][q] = s * vkp + c * vkq;
                }
            }
        }
    }
    let mut idx: Vec<usize> = (0..n).collect();
    idx.sort_by(|x, y| a[*y][*y].partial_cmp(&a[*x][*x]).unwrap());
    let mut out = [[0.0f64; NC]; NC - 1];
    for (o, i) in idx.iter().enumerate() {
        for j in 0..NC {
            out[o][j] = (0..n).map(|k| v[k][*i] * h[k][j]).sum();
        }
        // a fixed sign: the first component that is not small is positive
        let lead = (0..NC).find(|j| out[o][*j].abs() > 1e-9).unwrap();
        if out[o][lead] < 0.0 {
            for j in 0..NC {
                out[o][j] = -out[o][j];
            }
        }
    }
    out
}

/// The form's six rates for a beat, the heavy one first and the light ones rising: `M = W (1 - c b b^T)`, `W = diag(w_j)`,
/// `w_j = e^(-i de_j)`; its eigenvalues are the roots of `prod(mu - w_j) + (c / 6) sum_j w_j prod_{l != j}(mu - w_l)`.
fn form_rates(de: &[f64; NC], gamma: f64) -> [f64; NC] {
    let c = 1.0 - (-gamma / 2.0).exp();
    let w: Vec<Z> = de.iter().map(|e| Z(e.cos(), -e.sin())).collect();
    let p = |mu: Z| -> Z {
        let t: Vec<Z> = w.iter().map(|x| mu.sub(*x)).collect();
        let mut prod = Z(1.0, 0.0);
        for x in &t {
            prod = prod.mul(*x);
        }
        let mut sum = Z(0.0, 0.0);
        for j in 0..NC {
            let mut q = w[j];
            for (l, x) in t.iter().enumerate() {
                if l != j {
                    q = q.mul(*x);
                }
            }
            sum = sum.add(q);
        }
        prod.add(Z(c / NC as f64, 0.0).mul(sum))
    };
    let mut z: Vec<Z> = (0..NC).map(|i| { let a = 0.4 + 2.0 * PI * i as f64 / NC as f64; Z(0.9 * a.cos(), 0.9 * a.sin()) }).collect();
    for _ in 0..5000 {
        let old = z.clone();
        for i in 0..NC {
            let mut den = Z(1.0, 0.0);
            for j in 0..NC {
                if j != i {
                    den = den.mul(z[i].sub(old[j]));
                }
            }
            z[i] = z[i].sub(p(z[i]).div(den));
        }
    }
    let mut r: Vec<f64> = z.iter().map(|m| -m.n2().ln()).collect();
    r.sort_by(|a, b| a.partial_cmp(b).unwrap());
    let mut out = [0.0f64; NC];
    out[0] = r[NC - 1];
    for i in 1..NC {
        out[i] = r[i - 1];
    }
    out
}

/// A vector of the block from six coefficients on `|j, u_j>`, normalised.
fn embed(blk: &Block, t: &Six, c: &[Z; NC]) -> Vec<C> {
    let mut psi = vec![C::ZERO; blk.dim()];
    for j in 0..NC {
        let cj = C::new(c[j].0, c[j].1);
        psi[2 * t.qi[j]] += cj * t.u[j][0];
        psi[2 * t.qi[j] + 1] += cj * t.u[j][1];
    }
    let nn = mr::vnorm(&psi);
    for x in psi.iter_mut() {
        *x = x.scale(1.0 / nn);
    }
    psi
}
fn sector(s: usize) -> [Z; NC] {
    let mut c = [Z(0.0, 0.0); NC];
    for j in 0..NC {
        let ph = -2.0 * PI * (s * j) as f64 / NC as f64;
        c[j] = Z(ph.cos(), ph.sin());
    }
    c
}
/// AS1's three-copy class vector `psi_l`, on copies 0, 2, 4 (`q = 4 pi r / 3`).
fn class3(lc: usize) -> [Z; NC] {
    let mut c = [Z(0.0, 0.0); NC];
    for r in 0..3 {
        let ph = -2.0 * PI / 3.0 * (lc * r) as f64;
        c[2 * r] = Z(ph.cos(), ph.sin());
    }
    c
}
fn median(mut v: Vec<f64>) -> f64 {
    v.sort_by(|a, b| a.partial_cmp(b).unwrap());
    let n = v.len();
    if n % 2 == 1 {
        v[n / 2]
    } else {
        0.5 * (v[n / 2 - 1] + v[n / 2])
    }
}
fn median_x(l: usize, modes: &[[f64; 3]], eps: f64, axes: &[usize], gamma: f64) -> f64 {
    let subs = turned(eps, axes);
    median(modes.iter().filter_map(|k| six(&Block::new(l, *k, subs.clone(), 0, mr::diag())).map(|t| t.d.abs() / gamma)).collect())
}
fn as1_tokens(path: &str) -> String {
    let s = std::fs::read_to_string(path).unwrap();
    let line = s.lines().find(|x| x.starts_with("AS1 ")).expect("no AS1 schedule");
    line.split_once(' ').unwrap().1.to_string()
}

fn main() {
    let a: Vec<String> = std::env::args().collect();
    match a[1].as_str() {
        "rungs" => {
            let l: usize = a[2].parse().unwrap();
            let gamma = fb(&a[3]);
            let all = vc_modes(l);
            // amendment 2: the rungs are set on the modes the turn splits, |D| >= eps at eps = 1e-5
            let d_at = |k: &[f64; 3], e: f64| six(&Block::new(l, *k, turned(e, &[0]), 0, mr::diag())).map(|t| t.d.abs());
            let is_split: Vec<bool> = all.iter().map(|k| d_at(k, 1e-5).map_or(false, |d| d >= 1e-5)).collect();
            let modes: Vec<[f64; 3]> = all.iter().zip(&is_split).filter(|(_, s)| **s).map(|(k, _)| *k).collect();
            let unsplit: Vec<[f64; 3]> = all.iter().zip(&is_split).filter(|(_, s)| !**s).map(|(k, _)| *k).collect();
            println!("br3ref rungs: split modes {} of {}, unsplit {}", modes.len(), all.len(), unsplit.len());
            println!("split {}", is_split.iter().enumerate().filter(|(_, s)| **s).map(|(i, _)| i.to_string()).collect::<Vec<_>>().join(","));
            let (mut lo, mut hi) = (1e-9f64, 1e-1f64);
            let target = 1.0 / 256.0;
            let scale: f64 = a.iter().skip(4).find_map(|o| o.strip_prefix("scale=").map(|v| v.parse().unwrap())).unwrap_or(1.0);
            for _ in 0..200 {
                let mid = (lo * hi).sqrt();
                if median_x(l, &modes, mid, &[0], gamma) < target {
                    lo = mid;
                } else {
                    hi = mid;
                }
                if hi / lo - 1.0 < 1e-12 {
                    break;
                }
            }
            let es = (lo * hi).sqrt();
            println!("br3ref rungs: L {}, Gamma_b {:.9e}, {} modes; eps_* = {:.9e} (bits {})", l, gamma, modes.len(), es, hx(es));
            for j in [0, 1, 2, 3, 6, 8] {
                let e = es * scale * (2.0f64).powi(j);
                println!("rung {} eps {:.9e} bits {} median x {:.9e} target {:.9e}", j, e, hx(e), median_x(l, &modes, e, &[0], gamma), (2.0f64).powi(j) / 256.0);
                let worst = unsplit.iter().filter_map(|k| d_at(k, e)).fold(0.0f64, f64::max);
                println!("unsplit {} largest |D| {:.3e}", j, worst);
            }
        }
        "emit" => {
            let l: usize = a[2].parse().unwrap();
            let toks = as1_tokens(&a[3]);
            let beats = toks.split(' ').count();
            let h = fb(&a[4]);
            let gamma = fb(&a[5]);
            let eps = fb(&a[6]);
            let tag = &a[7];
            let mut axes = vec![0usize];
            let (mut ch, mut first) = (0i32, 0usize);
            let mut draw: Option<Vec<usize>> = None;
            for o in a.iter().skip(9) {
                if let Some(v) = o.strip_prefix("axes=") {
                    axes = v.split(',').map(|x| x.parse().unwrap()).collect();
                } else if let Some(v) = o.strip_prefix("ch=") {
                    ch = v.parse().unwrap();
                } else if let Some(v) = o.strip_prefix("first=") {
                    first = v.parse().unwrap();
                } else if let Some(v) = o.strip_prefix("draw=") {
                    draw = Some(v.split(',').map(|x| x.parse().unwrap()).collect());
                }
            }
            let subs = turned(eps, &axes);
            let modes = vc_modes(l);
            let mut f = std::fs::File::create(&a[8]).unwrap();
            let mut g = std::fs::File::create(format!("{}.ref", a[8])).unwrap();
            let (mut count, mut skipped) = (0, 0);
            for (mi, k) in modes.iter().enumerate() {
                if let Some(d) = &draw {
                    if !d.contains(&mi) {
                        continue;
                    }
                }
                let blk = Block::new(l, *k, subs.clone(), 0, mr::diag());
                let t = match six(&blk) {
                    Some(t) => t,
                    None => {
                        skipped += 1;
                        continue;
                    }
                };
                let lv = light(&t.de);
                let mut cs: Vec<[Z; NC]> = vec![sector(0)];
                for i in 0..NC - 1 {
                    let mut c = [Z(0.0, 0.0); NC];
                    for j in 0..NC {
                        c[j] = Z(lv[i][j], 0.0);
                    }
                    cs.push(c);
                }
                let v: Vec<Vec<C>> = cs.iter().map(|c| embed(&blk, &t, c)).collect();
                let sv: Vec<String> = (0..NC).map(|s| cvec(&embed(&blk, &t, &sector(s)))).collect();
                let sp = spec(l, *k, 0, mr::diag(), &subs);
                for i in first..NC {
                    let me = cvec(&v[i]);
                    writeln!(f, "{}|{}|{} B {} {} {} {} {} {} {} {} 1 0 {}", tag, mi, i, sp, ch, hx(h), beats, me, NC + 1, me, sv.join(" "), toks).unwrap();
                    count += 1;
                }
                let fr = form_rates(&t.de, gamma);
                let tform: f64 = fr[1..].iter().sum();
                let rho = fr[1] / fr[NC - 1];
                let des: Vec<String> = t.de[1..].iter().map(|x| hx(*x)).collect();
                let frs: Vec<String> = fr.iter().map(|x| hx(*x)).collect();
                writeln!(g, "{} {} {} {} {} {} {} {} {} {}", tag, mi, hx(eps), hx(gamma), des.join(" "), hx(t.d), hx(t.d.abs() / gamma), hx(tform), hx(rho), frs.join(" ")).unwrap();
            }
            println!("br3ref emit: tag {}, eps {:.9e}, axes {:?}, channel {}; {} requests, {} modes skipped (a copy on the cone)", tag, eps, axes, ch, count, skipped);
        }
        "mirror" => {
            // MIRROR-1 (`conformance/unify/MIRROR1_STAKE.md`): the walk's mirror modes, the six copies counted from the middle.
            //   br3ref mirror <L> <schedules> <h-bits> <gamma-bits> <eps-bits> <tag> <out> [mid=3] [ch=0] [axes=0] [draw=<n>] [sect=1] [sum=1] [own=1] [nocone=1] [refonly=1]
            // base modes (0, n2, n3) with exactly one of n2, n3 a multiple of L/3, off V-C's cone, keyed n2 L + n3; the block is
            // built on the base moved back <mid> copies, so index j is copy j - mid; starts: b, the odd pair o_1, o_2, the even three
            // (sect=1: the six sector starts; own=1: b and the walk's own five light vectors; sum=1: the odd pair built as sums); `<out>.ref`, one line a mode:
            // `<tag> <key> eps gamma E_j - E_mid (6) |E_+1 - E_-1| |E_+2 - E_-2| angle(u_+1, u_-1) rate_0 .. rate_5`
            let l: usize = a[2].parse().unwrap();
            let toks = as1_tokens(&a[3]);
            let beats = toks.split(' ').count();
            let h = fb(&a[4]);
            let gamma = fb(&a[5]);
            let eps = fb(&a[6]);
            let tag = &a[7];
            let opt = |name: &str| a.iter().skip(9).find_map(|o| o.strip_prefix(name).map(|v| v.to_string()));
            let mid: usize = opt("mid=").map_or(3, |v| v.parse().unwrap());
            let ch: i32 = opt("ch=").map_or(0, |v| v.parse().unwrap());
            let axes: Vec<usize> = opt("axes=").map_or(vec![0], |v| v.split(',').map(|x| x.parse().unwrap()).collect());
            let draw: usize = opt("draw=").map_or(usize::MAX, |v| v.parse().unwrap());
            let sect = opt("sect=").is_some();
            let sum = opt("sum=").is_some();
            let own = opt("own=").is_some();
            // RANK-RATIO-1's plant P-COUNT: nocone=1 drops the cone exclusion (the default keeps it)
            let nocone = opt("nocone=").is_some();
            // TURN-SPREAD-1 (`conformance/unify/TURN_SPREAD1_STAKE.md`): epsv=<bits>,<bits>,<bits> one size of turn per axis (in place
            // of eps and axes); place=<p> the beat started at frame p (request place 5p); modes=<file> lines `n1 n2 n3`, the modes in
            // place of the mirror set (key n1 L^2 + n2 L + n3; the cone exclusion kept); lev=1 writes `<out>.lev`, one line a mode:
            // `<tag> <key> E_0 .. E_5 (each -arg of the copy's band + eigenvalue) v_0 .. v_5 (each copy's unit beat axis, 3 numbers)`
            let epsv: Option<[f64; 3]> = opt("epsv=").map(|v| {
                let w: Vec<f64> = v.split(',').map(fb).collect();
                [w[0], w[1], w[2]]
            });
            let pframe: usize = opt("place=").map_or(0, |v| v.parse().unwrap());
            let rplace = 5 * pframe;
            let mlist: Option<Vec<[usize; 3]>> = opt("modes=").map(|p| {
                std::fs::read_to_string(p)
                    .unwrap()
                    .lines()
                    .filter(|x| !x.trim().is_empty())
                    .map(|x| {
                        let w: Vec<usize> = x.split_whitespace().map(|y| y.parse().unwrap()).collect();
                        [w[0], w[1], w[2]]
                    })
                    .collect()
            });
            let lev = opt("lev=").is_some();
            // TURN-ONE-1 (`conformance/unify/TURN_ONE1_STAKE.md`): subv=<15 bits> one turn per sub-step position (operator order),
            // each sub-step at its size times 1 + e_i; it takes precedence over epsv
            let subv: Option<Vec<f64>> = opt("subv=").map(|v| v.split(',').map(fb).collect());
            // TURN-ONE-2 (`conformance/unify/TURN_ONE2_STAKE.md`): xvec=<file> the form's lev rows written with vec=1; for each
            // mode the six starts are the six levels' right vectors x_k (rate order), carried onto br3ref's band + spinor of each
            // copy by the overlap <u_br,J | u_J> with the form's spinor u_J; one request a level (start s_k, series <s_k|rho|s_k>).
            // <out>.ray gets one line a mode: `<tag> <key> min_J |v_J| max_J (1 - |<u_br,J|u_J>|) max_k,J |y_kJ - x_kJ|`, y the start
            // projected back on the form's spinors (G-RAY, G-EMBED). Plants: xconj=1 embeds conj(x_k) (P-EMBED); xshift=1 takes the
            // form's spinor of copy J + 1 for copy J (P-RAY).
            let xvec: Option<std::collections::HashMap<usize, ([[Z; NC]; NC], [[C; 2]; NC])>> = opt("xvec=").map(|p| {
                let mut m = std::collections::HashMap::new();
                for line in std::fs::read_to_string(p).unwrap().lines().filter(|x| !x.trim().is_empty()) {
                    let w: Vec<&str> = line.split_whitespace().collect();
                    let key: usize = w[0].parse().unwrap();
                    let b = 1 + 6 + 1 + 42;
                    let mut xs = [[Z(0.0, 0.0); NC]; NC];
                    for k in 0..NC {
                        for j in 0..NC {
                            xs[k][j] = Z(fb(w[b + 22 * k + 2 * j]), fb(w[b + 22 * k + 2 * j + 1]));
                        }
                    }
                    let ub = b + 22 * NC;
                    let mut uf = [[C::ZERO; 2]; NC];
                    for j in 0..NC {
                        uf[j] = [C::new(fb(w[ub + 4 * j]), fb(w[ub + 4 * j + 1])), C::new(fb(w[ub + 4 * j + 2]), fb(w[ub + 4 * j + 3]))];
                    }
                    m.insert(key, (xs, uf));
                }
                m
            });
            let xconj = opt("xconj=").is_some();
            let xshift = opt("xshift=").is_some();
            let mut gray = if xvec.is_some() { Some(std::fs::File::create(format!("{}.ray", a[8])).unwrap()) } else { None };
            let subs: Vec<(usize, f64)> = match (&subv, epsv) {
                (Some(ev), _) => Carrier::Vc { start: 0 }.subs().into_iter().enumerate().map(|(i, (ax, s))| (ax, s * (1.0 + ev[i]))).collect(),
                (None, Some(e)) => Carrier::Vc { start: 0 }.subs().into_iter().map(|(ax, s)| (ax, s * (1.0 + e[ax]))).collect(),
                (None, None) => turned(eps, &axes),
            };
            // CROSS-RATE-1's turn bisection: refonly=1 writes the .ref and no request (the default writes both)
            let refonly = opt("refonly=").is_some();
            let vc = Carrier::Vc { start: 0 }.subs();
            let third = l / 3;
            let mut gl = if lev { Some(std::fs::File::create(format!("{}.lev", a[8])).unwrap()) } else { None };
            // the modes: the mirror set by its rule, or the listed modes, in the order the rule has always taken them
            let mut cand: Vec<(usize, [f64; 3])> = Vec::new();
            match &mlist {
                Some(ms) => {
                    for m in ms {
                        cand.push((m[0] * l * l + m[1] * l + m[2], [2.0 * PI * m[0] as f64 / l as f64, 2.0 * PI * m[1] as f64 / l as f64, 2.0 * PI * m[2] as f64 / l as f64]));
                    }
                }
                None => {
                    for n2 in 0..l {
                        for n3 in 0..l {
                            if (n2 % third == 0) == (n3 % third == 0) {
                                continue;
                            }
                            cand.push((n2 * l + n3, [0.0, 2.0 * PI * n2 as f64 / l as f64, 2.0 * PI * n3 as f64 / l as f64]));
                        }
                    }
                }
            }
            let (m0, m3) = (mid % NC, (mid + 3) % NC);
            let pairs = [((mid + 1) % NC, (mid + NC - 1) % NC), ((mid + 2) % NC, (mid + NC - 2) % NC)];
            let mut f = std::fs::File::create(&a[8]).unwrap();
            let mut g = std::fs::File::create(format!("{}.ref", a[8])).unwrap();
            let (mut count, mut nm, mut skipped) = (0, 0usize, 0);
            'modes: for (key, k0) in cand.iter().copied() {
                {
                    let q = beat_from_n(&vc, k0, 0.0);
                    if !nocone && dot3([q[1], q[2], q[3]], [q[1], q[2], q[3]]).sqrt() <= held_reads::CONE_BAR {
                        continue;
                    }
                    if nm >= draw {
                        break 'modes;
                    }
                    nm += 1;
                    let sh = mid as f64 * 2.0 * PI / 3.0;
                    let k = [k0[0] - sh, k0[1] - sh, k0[2] - sh];
                    let blk = Block::new(l, k, subs.clone(), rplace, mr::diag());
                    let t = match six(&blk) {
                        Some(t) => t,
                        None => {
                            skipped += 1;
                            continue;
                        }
                    };
                    if let Some(gf) = gl.as_mut() {
                        let es: Vec<String> = (0..NC).map(|j| hx(-t.lam[j].im.atan2(t.lam[j].re))).collect();
                        let vs: Vec<String> = (0..NC).flat_map(|j| t.vd[j].iter().map(|x| hx(*x)).collect::<Vec<_>>()).collect();
                        writeln!(gf, "{} {} {} {}", tag, key, es.join(" "), vs.join(" ")).unwrap();
                    }
                    let mut cs: Vec<[Z; NC]> = Vec::new();
                    if let Some(xm) = &xvec {
                        let (xs, uf0) = xm.get(&key).expect("xvec: a mode with no form row");
                        let uf: [[C; 2]; NC] = std::array::from_fn(|j| if xshift { uf0[(j + 1) % NC] } else { uf0[j] });
                        let ov: [C; NC] = std::array::from_fn(|j| t.u[j][0].conj() * uf[j][0] + t.u[j][1].conj() * uf[j][1]);
                        let ray = (0..NC).map(|j| 1.0 - (ov[j].re * ov[j].re + ov[j].im * ov[j].im).sqrt()).fold(0.0f64, |m, x| m.max(x.abs()));
                        let mut emb = 0.0f64;
                        for xk in xs.iter() {
                            let mut c = [Z(0.0, 0.0); NC];
                            for j in 0..NC {
                                let x = if xconj { Z(xk[j].0, -xk[j].1) } else { xk[j] };
                                let p = C::new(x.0, x.1) * ov[j];
                                c[j] = Z(p.re, p.im);
                            }
                            let psi = embed(&blk, &t, &c);
                            for j in 0..NC {
                                let y = uf[j][0].conj() * psi[2 * t.qi[j]] + uf[j][1].conj() * psi[2 * t.qi[j] + 1];
                                emb = emb.max((y.re - xk[j].0).abs()).max((y.im - xk[j].1).abs());
                            }
                            cs.push(c);
                        }
                        let vmin = t.vn.iter().cloned().fold(f64::INFINITY, f64::min);
                        if let Some(gr) = gray.as_mut() {
                            writeln!(gr, "{} {} {} {} {}", tag, key, hx(vmin), hx(ray), hx(emb)).unwrap();
                        }
                    } else if sect {
                        for s in 0..NC {
                            cs.push(sector(s));
                        }
                    } else if own {
                        // the walk's own five light vectors, as BREAK-RANK-ONE-3's `emit` builds them
                        cs.push(sector(0));
                        for v in light(&t.de).iter() {
                            let mut c = [Z(0.0, 0.0); NC];
                            for j in 0..NC {
                                c[j] = Z(v[j], 0.0);
                            }
                            cs.push(c);
                        }
                    } else {
                        cs.push(sector(0));
                        let r2 = 0.5f64.sqrt();
                        for (pa, pb) in pairs {
                            let mut c = [Z(0.0, 0.0); NC];
                            c[pa] = Z(r2, 0.0);
                            c[pb] = Z(if sum { r2 } else { -r2 }, 0.0);
                            cs.push(c);
                        }
                        // the even three: the walk's own light vectors of the levels made the same on j and -j, less the odd pair,
                        // the largest eigenvalue first
                        let mut sde = t.de;
                        for (pa, pb) in pairs {
                            let m = 0.5 * (t.de[pa] + t.de[pb]);
                            sde[pa] = m;
                            sde[pb] = m;
                        }
                        let lv = light(&sde);
                        let is_odd = |v: &[f64; NC]| v[m0].abs() + v[m3].abs() < 1e-6 && pairs.iter().all(|(pa, pb)| (v[*pa] + v[*pb]).abs() < 1e-6);
                        let even: Vec<&[f64; NC]> = lv.iter().filter(|v| !is_odd(v)).collect();
                        if even.len() != 3 {
                            skipped += 1;
                            continue;
                        }
                        for v in even {
                            let mut c = [Z(0.0, 0.0); NC];
                            for j in 0..NC {
                                c[j] = Z(v[j], 0.0);
                            }
                            cs.push(c);
                        }
                    }
                    let v: Vec<Vec<C>> = cs.iter().map(|c| embed(&blk, &t, c)).collect();
                    let sv: Vec<String> = (0..NC).map(|s| cvec(&embed(&blk, &t, &sector(s)))).collect();
                    let sp = spec(l, k, rplace, mr::diag(), &subs);
                    if !refonly {
                        for (i, vi) in v.iter().enumerate() {
                            let me = cvec(vi);
                            writeln!(f, "{}|{}|{} B {} {} {} {} {} {} {} {} 1 0 {}", tag, key, i, sp, ch, hx(h), beats, me, NC + 1, me, sv.join(" "), toks).unwrap();
                            count += 1;
                        }
                    }
                    let dm: Vec<String> = (0..NC).map(|j| hx(t.de[j] - t.de[m0])).collect();
                    let ev: Vec<String> = pairs.iter().map(|(pa, pb)| hx((t.de[*pa] - t.de[*pb]).abs())).collect();
                    let (ua, ub) = (t.u[pairs[0].0], t.u[pairs[0].1]);
                    let ip = ua[0].conj() * ub[0] + ua[1].conj() * ub[1];
                    let ang = 2.0 * (ip.re * ip.re + ip.im * ip.im).sqrt().min(1.0).acos();
                    let fr = form_rates(&t.de, gamma);
                    let frs: Vec<String> = fr.iter().map(|x| hx(*x)).collect();
                    writeln!(g, "{} {} {} {} {} {} {} {}", tag, key, hx(eps), hx(gamma), dm.join(" "), ev.join(" "), hx(ang), frs.join(" ")).unwrap();
                }
            }
            println!("br3ref mirror: tag {}, L {}, eps {:.9e}, axes {:?}, channel {}, base moved back {} copies; {} mirror modes, {} requests, {} skipped", tag, l, eps, axes, ch, mid, nm, count, skipped);
        }
        "cw" => {
            // PLACE-MOVE-1 (`engine/kernel/SPEC_PLACE_MOVE1.md`): per-beat class weights. For each mode, the start B_s and the
            // vectors B_0 .. B_5; one B request per class l with g = {l, l + 3}; `<out>.ref`: phases by successive differences.
            //   br3ref cw <L> <schedules> <h-bits> <eps-bits> <beats> <tag> <out> [start=<s>] [draw=<i,j,..>]
            let l: usize = a[2].parse().unwrap();
            let h = fb(&a[4]);
            let eps = fb(&a[5]);
            let beats: usize = a[6].parse().unwrap();
            let tag = &a[7];
            let toks: String = as1_tokens(&a[3]).split(' ').take(beats).collect::<Vec<_>>().join(" ");
            assert_eq!(toks.split(' ').count(), beats);
            let opt = |name: &str| a.iter().skip(9).find_map(|o| o.strip_prefix(name).map(|v| v.to_string()));
            let st: usize = opt("start=").map_or(0, |v| v.parse().unwrap());
            let draw: Option<Vec<usize>> = opt("draw=").map(|v| v.split(',').map(|x| x.parse().unwrap()).collect());
            let subs = turned(eps, &[0]);
            let modes = vc_modes(l);
            let mut f = std::fs::File::create(&a[8]).unwrap();
            let mut g = std::fs::File::create(format!("{}.ref", a[8])).unwrap();
            let (mut count, mut skipped) = (0, 0);
            let nu = 48.0 * f64::EPSILON;
            for (mi, k) in modes.iter().enumerate() {
                if let Some(d) = &draw {
                    if !d.contains(&mi) {
                        continue;
                    }
                }
                let blk = Block::new(l, *k, subs.clone(), 0, mr::diag());
                let t = match six(&blk) {
                    Some(t) => t,
                    None => {
                        skipped += 1;
                        continue;
                    }
                };
                let sv: Vec<String> = (0..NC).map(|s| cvec(&embed(&blk, &t, &sector(s)))).collect();
                let psi = sv[st].clone();
                let sp = spec(l, *k, 0, mr::diag(), &subs);
                for lc in 0..3 {
                    writeln!(f, "{}|{}|{}|{} B {} 0 {} {} {} {} {} 2 {} {} {}", tag, mi, st, lc, sp, hx(h), beats, psi, NC, sv.join(" "), lc, lc + 3, toks).unwrap();
                    count += 1;
                }
                // the six eigenphases from successive differences, each wrapped into (-pi, pi]
                let step = blk.l / 3;
                let mut lam = [C::ZERO; NC];
                for j in 0..NC {
                    let qi = (j * step) % blk.qs.len();
                    let b = blk.bq[qi];
                    let u = t.u[j];
                    let bu = [b[0][0] * u[0] + b[0][1] * u[1], b[1][0] * u[0] + b[1][1] * u[1]];
                    lam[j] = u[0].conj() * bu[0] + u[1].conj() * bu[1];
                }
                let mut e = [0.0f64; NC];
                for j in 1..NC {
                    let w = lam[j] * lam[j - 1].conj();
                    e[j] = e[j - 1] + (-w.im.atan2(w.re));
                }
                let d = e[NC - 1] / (NC - 1) as f64;
                let dep = (0..NC).map(|j| (e[j] - j as f64 * d).abs()).fold(0.0f64, f64::max);
                let ratio = if eps == 0.0 { 0.0 } else { d.abs() / (2.0 * PI * eps) };
                let split = if d.abs() > 6.0 * nu { 1 } else { 0 };
                let es: Vec<String> = e[1..].iter().map(|x| hx(*x)).collect();
                let om0 = -lam[0].im.atan2(lam[0].re);
                writeln!(g, "{} {} {} {} {} {} {} {} {}", tag, mi, hx(eps), hx(d), hx(dep), hx(ratio), split, es.join(" "), hx(om0)).unwrap();
            }
            println!("br3ref cw: tag {}, eps {:.9e}, start B_{}, {} beats; {} requests, {} modes skipped", tag, eps, st, beats, count, skipped);
        }
        "site" => {
            // PLACE-MOVE-1, a check off the deciding view: from the start B_0 (band + at the six copies), the weight on each SITE
            // class (the sites' sum n1 + n2 + n3 in half-cells, the sector s = sum mod 6, the class s mod 3, both spin states)
            // and on each band-+ sector class, beat by beat. The site sector vector with spin sigma is
            // 6^(-1/2) sum_j e^(-2 pi i s j / 6) |j, sigma>, the same spin at every copy.
            //   br3ref site <L> <schedules> <h-bits> <eps-bits> <beats> <tag> <out> [draw=<i,j,..>]
            //   keys <tag>|<mode>|S|<l> (site class l: g = the four site vectors of sectors l, l + 3) and <tag>|<mode>|B|<l>
            //   (band-+ sector class l: g = B_l, B_{l+3}); vectors: B_0 .. B_5, then the site vectors (s, sigma), s = 0 .. 5
            let l: usize = a[2].parse().unwrap();
            let h = fb(&a[4]);
            let eps = fb(&a[5]);
            let beats: usize = a[6].parse().unwrap();
            let tag = &a[7];
            let toks: String = as1_tokens(&a[3]).split(' ').take(beats).collect::<Vec<_>>().join(" ");
            let draw: Option<Vec<usize>> = a.iter().skip(9).find_map(|o| o.strip_prefix("draw=").map(|v| v.split(',').map(|x| x.parse().unwrap()).collect()));
            let subs = turned(eps, &[0]);
            let modes = vc_modes(l);
            let mut f = std::fs::File::create(&a[8]).unwrap();
            let mut count = 0;
            for (mi, k) in modes.iter().enumerate() {
                if let Some(d) = &draw {
                    if !d.contains(&mi) {
                        continue;
                    }
                }
                let blk = Block::new(l, *k, subs.clone(), 0, mr::diag());
                let t = match six(&blk) {
                    Some(t) => t,
                    None => continue,
                };
                let mut vs: Vec<String> = (0..NC).map(|s| cvec(&embed(&blk, &t, &sector(s)))).collect();
                for sct in 0..NC {
                    for sg in 0..2 {
                        let mut v = vec![C::ZERO; blk.dim()];
                        for j in 0..NC {
                            let ph = -2.0 * PI * (sct * j) as f64 / NC as f64;
                            v[2 * t.qi[j] + sg] = C::new(ph.cos() / (NC as f64).sqrt(), ph.sin() / (NC as f64).sqrt());
                        }
                        vs.push(cvec(&v));
                    }
                }
                let psi = vs[0].clone();
                let sp = spec(l, *k, 0, mr::diag(), &subs);
                for lc in 0..3 {
                    let gs = [NC + 2 * lc, NC + 2 * lc + 1, NC + 2 * (lc + 3), NC + 2 * (lc + 3) + 1];
                    writeln!(f, "{}|{}|S|{} B {} 0 {} {} {} {} {} 4 {} {} {} {} {}", tag, mi, lc, sp, hx(h), beats, psi, vs.len(), vs.join(" "), gs[0], gs[1], gs[2], gs[3], toks).unwrap();
                    writeln!(f, "{}|{}|B|{} B {} 0 {} {} {} {} {} 2 {} {} {}", tag, mi, lc, sp, hx(h), beats, psi, vs.len(), vs.join(" "), lc, lc + 3, toks).unwrap();
                    count += 2;
                }
            }
            println!("br3ref site: tag {}, eps {:.9e}, {} requests", tag, eps, count);
        }
        "zero" | "pin" => {
            let l: usize = a[2].parse().unwrap();
            let pin = a[1] == "pin";
            let ch: i32 = a.iter().skip(6).find_map(|o| o.strip_prefix("ch=").map(|v| v.parse().unwrap())).unwrap_or(0);
            // ODD-PLACE-1: the read's place in the beat, and the plane moved by a number of half-cells
            let place: usize = a.iter().skip(6).find_map(|o| o.strip_prefix("place=").map(|v| v.parse().unwrap())).unwrap_or(0);
            let shift: usize = a.iter().skip(6).find_map(|o| o.strip_prefix("shift=").map(|v| v.parse().unwrap())).unwrap_or(0);
            let both: usize = a.iter().skip(6).find_map(|o| o.strip_prefix("both=").map(|v| v.parse().unwrap())).unwrap_or(0);
            let odd = place != 0 || shift != 0 || both != 0;
            let toks = if !odd {
                as1_tokens(&a[3])
            } else {
                let tok = |t: &str, n: usize| ((t.parse::<usize>().unwrap() + n) % (2 * l)).to_string();
                as1_tokens(&a[3]).split(' ').map(|t| if both == 0 { tok(t, shift) } else { format!("{},{}", tok(t, shift), tok(t, shift + both)) }).collect::<Vec<_>>().join(" ")
            };
            let beats = toks.split(' ').count();
            let hs: Vec<f64> = if pin { a[4].split(',').map(|x| x.parse().unwrap()).collect() } else { a[4].split(',').map(fb).collect() };
            let subs = turned(0.0, &[0]);
            let modes = vc_modes(l);
            let mut f = std::fs::File::create(&a[5]).unwrap();
            let mut count = 0;
            for (hi, h) in hs.iter().enumerate() {
                for (mi, k) in modes.iter().enumerate() {
                    let blk = Block::new(l, *k, subs.clone(), place, mr::diag());
                    let t = six(&blk).expect("a V-C mode off the cone");
                    let n = if pin { 3 } else { NC };
                    let v: Vec<Vec<C>> = (0..n).map(|s| embed(&blk, &t, &if pin { class3(s) } else { sector(s) })).collect();
                    let mut all: Vec<String> = v.iter().map(|x| cvec(x)).collect();
                    if pin {
                        all.push(cvec(&embed(&blk, &t, &sector(3))));
                        if odd {
                            all.push(cvec(&embed(&blk, &t, &sector(0))));
                        }
                    }
                    let sp = spec(l, *k, place, mr::diag(), &subs);
                    for s in 0..n {
                        writeln!(f, "{}|{}|{}|{} B {} {} {} {} {} {} {} 1 {} {}", if pin { "A" } else { "Z" }, hi, mi, s, sp, ch, hx(*h), beats, cvec(&v[s]), all.len(), all.join(" "), s, toks).unwrap();
                        count += 1;
                    }
                }
            }
            println!("br3ref {}: {} modes, {} requests, place {}, plane shifted {} half-cells, second read {} half-cells on", a[1], modes.len(), count, place, shift, both);
        }
        other => panic!("unknown stage {}", other),
    }
}
