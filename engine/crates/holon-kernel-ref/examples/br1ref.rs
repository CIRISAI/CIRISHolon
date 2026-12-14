//! Campaign 131, BREAK-RANK-ONE-1 (`conformance/unify/BREAK_RANK_ONE1_STAKE.md`, frozen at 13ffec5b): the referee stage
//! ("schedule with drift, two reads, `h/4`, sector weight", the stake's carrier section; SPEC_S1X amendment 2 section 1).
//! It calls MOVING-READ-1's bound functions unchanged (`Block::new`, `band_plus`, `block_vec`, `pure_vec`, `read`, `walk`,
//! `fidelity_vec`, `read_deriv`, `beat_from_n`, `cos_theta`), and, for the bit gates, the same functions in `walkr`'s kernel mode.
//! The plane schedule, the dose slopes, the fits, the bars and the branch table are the Node host's (`kernel/gate_s1x/br1_host.mjs`).
//!
//! The request language (one request a line, `<key> <request>`; the kernel's runner `gate_s1x/mr1_run.mjs` answers the same):
//!   <spec> = L k0 k1 k2 place ax0 ax1 ax2 nsubs (axis size) x nsubs                      (every f64 as the hex of its bits)
//!   B <spec> <ch> <h> <beats> <psi: 2n> <m> <v_1 .. v_m: 2n each> <g> <i_1 .. i_g> <reads: one token a beat, sigma2[,sigma2]>
//!     rho = pure_vec(psi); every beat: each read of the token (channel ch at h), then the walk; answer: per beat
//!     sum_{i in g} fidelity_vec(rho, v_i), then fidelity_vec(rho, v_j) after the last beat for j = 1 .. m. On `answer kernel`
//!     only, a read written `<sigma2>x` is taken with spin axis e_1 (G-ORDER's plant, BREAK-RANK-ONE-1 amendment 2)
//!   D <spec> <ch> <sigma2> <psi: 2n>        answer: fidelity_vec(read_deriv(pure_vec(psi), ch, sigma2/2), psi)
//!   R <spec> <ch> <sigma2> <h> <rho: 2n^2>  answer: read(rho, ch, sigma2/2, h)
//!   O <spec> <ch> <h> <beats> <psi: 2n> <reads X: one token a beat> <reads Y: one token a beat>    (answer kernel only)
//!     two states from pure_vec(psi), each beat its token's reads then the walk; answer: per beat ||RHO_X - RHO_Y||_F
//!     (G-ORDER on the states, BREAK-RANK-ONE-1 amendment 3)
//!   br1ref emito <L> <pairs> <h> <out>       pairs: lines `<name> <tokens X x beats> | <tokens Y x beats>`; one O request per mode and
//!       class start psi_l, keyed `<name>|0|<mode>|<l>`
//!
//! usage:
//!   br1ref answer <frozen|kernel> <requests> <table> <threads>
//!   br1ref emit <L> <schedules> <h-list> <out> [x]   (x: carrier X, V-C with sub-step 0 at its original size, the frozen
//!       driver's `bad[0].1 /= 3.0`; G-PIN's plant by BREAK-RANK-ONE-1 amendment 1; class vectors on X's own band +; keys `X_<name>`)
//!   br1ref emit <L> <schedules> <h-list> <out>   schedules: lines `<name> <token x beats>`; h-list: `h,h/2,h/4` as decimals
//!       for every schedule, h and mode (AS1's modes off the cone on V-C) and class start psi_l: one B request keyed
//!       `<name>|<hi>|<mode>|<l>`, vectors psi_0, psi_1, psi_2, the series of psi_l
//!   br1ref emitd <L> <ch> <out>                  G-OCT: one D request per mode and class, keyed `D|<ch>|<mode>|<l>`
//!   br1ref oct <L>                               G-OCT's histogram of (cos^2 theta_0, rotation angle), and AS1's read class
//!   br1ref floor <out>                           G-FLOOR: the R requests of MOVING-READ-1's global_bloch (keyed `F|<a>`)
//!   br1ref floorread <table> <threads>           G-FLOOR: MOVING-READ-1's stage g0, its one Block call (the global read in
//!       global_bloch) answered from the table; the rest the frozen driver's arithmetic, copied; prints phi and the e_3 plant
//!   br1ref arith                                 G-ARITH's referee side: f, ell, f (1 - 3f), z_R, z_W, sigma_l(N), predictions
use mr1_frozen::held_reads::{self, beat_from_n, dot3, par_map};
use mr1_frozen::moving_read as mr;
use mr1_frozen::moving_read::{Block, Carrier, Channel, C};
use std::f64::consts::PI;
use std::io::Write;

fn hx(x: f64) -> String {
    format!("{:x}", x.to_bits())
}
fn fx(w: &str) -> f64 {
    f64::from_bits(u64::from_str_radix(w, 16).unwrap())
}
fn cvec(v: &[C]) -> String {
    v.iter().map(|c| format!("{} {}", hx(c.re), hx(c.im))).collect::<Vec<_>>().join(" ")
}
fn spec(l: usize, k: [f64; 3], place: usize, ax: [f64; 3], subs: &[(usize, f64)]) -> String {
    let s: Vec<String> = subs.iter().map(|t| format!("{} {}", hx(t.0 as f64), hx(t.1))).collect();
    format!("{} {} {} {} {} {} {} {} {} {}", l, hx(k[0]), hx(k[1]), hx(k[2]), place, hx(ax[0]), hx(ax[1]), hx(ax[2]), subs.len(), s.join(" "))
}
fn ch_of(c: i32) -> Channel {
    match c {
        0 => Channel::A,
        1 => Channel::Global,
        2 => Channel::Diluted,
        _ => panic!("channel {}", c),
    }
}
fn wch_of(c: i32) -> holon_kernel_ref::walkr::Channel {
    use holon_kernel_ref::walkr::Channel as W;
    match c {
        0 => W::A,
        1 => W::Global,
        2 => W::Diluted,
        _ => panic!("channel {}", c),
    }
}

/// AS1's modes on V-C at `L` (off the cone), as the frozen driver's stage_read_a selects them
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
/// AS1's class vector psi_l (the frozen driver's construction, unchanged)
fn class_vec(blk: &Block, lc: usize) -> Vec<C> {
    let u = blk.band_plus().unwrap();
    let m3 = 2 * blk.l / 3;
    let mut psi = vec![C::ZERO; blk.dim()];
    for r in 0..3 {
        let ph = C::cis(-2.0 * PI / 3.0 * (lc * r) as f64);
        let qi = (r * m3) % blk.qs.len();
        psi[2 * qi] += ph * u[0];
        psi[2 * qi + 1] += ph * u[1];
    }
    let nn = mr::vnorm(&psi);
    for x in psi.iter_mut() {
        *x = x.scale(1.0 / nn);
    }
    psi
}

// ---- answering, on one of two referees
struct Req<'a> {
    t: Vec<&'a str>,
    i: usize,
}
impl<'a> Req<'a> {
    fn w(&mut self) -> &'a str {
        self.i += 1;
        self.t[self.i - 1]
    }
    fn f(&mut self) -> f64 {
        fx(self.w())
    }
    fn u(&mut self) -> usize {
        self.w().parse().unwrap()
    }
    fn cv(&mut self, n: usize) -> Vec<(f64, f64)> {
        (0..n).map(|_| (self.f(), self.f())).collect()
    }
}
fn answer_frozen(line: &str) -> String {
    let mut r = Req { t: line.split(' ').collect(), i: 0 };
    let key = r.w().to_string();
    let kind = r.w();
    let l = r.u();
    let k = [r.f(), r.f(), r.f()];
    let place = r.u();
    let ax = [r.f(), r.f(), r.f()];
    let ns = r.u();
    let subs: Vec<(usize, f64)> = (0..ns).map(|_| (r.f() as usize, r.f())).collect();
    let blk = Block::new(l, k, subs, place, ax);
    let n = blk.dim();
    let cc = |v: Vec<(f64, f64)>| -> Vec<C> { v.into_iter().map(|(a, b)| C::new(a, b)).collect() };
    let out: Vec<f64> = match kind {
        "B" => {
            let ch = ch_of(r.w().parse().unwrap());
            let h = r.f();
            let beats = r.u();
            let psi = cc(r.cv(n));
            let m = r.u();
            let vs: Vec<Vec<C>> = (0..m).map(|_| cc(r.cv(n))).collect();
            let g = r.u();
            let gi: Vec<usize> = (0..g).map(|_| r.u()).collect();
            let mut rho = blk.pure_vec(&psi);
            let mut o = Vec::with_capacity(beats + m);
            for _ in 0..beats {
                for s2 in r.w().split(',') {
                    blk.read(&mut rho, ch, s2.parse::<i32>().unwrap() as f64 / 2.0, h);
                }
                blk.walk(&mut rho);
                o.push(gi.iter().map(|&i| blk.fidelity_vec(&rho, &vs[i])).sum());
            }
            for v in &vs {
                o.push(blk.fidelity_vec(&rho, v));
            }
            o
        }
        "D" => {
            let ch = ch_of(r.w().parse().unwrap());
            let s2: i32 = r.w().parse().unwrap();
            let psi = cc(r.cv(n));
            let rho = blk.pure_vec(&psi);
            let d = blk.read_deriv(&rho, ch, s2 as f64 / 2.0);
            vec![blk.fidelity_vec(&d, &psi)]
        }
        "R" => {
            let ch = ch_of(r.w().parse().unwrap());
            let s2: i32 = r.w().parse().unwrap();
            let h = r.f();
            let mut rho = cc(r.cv(n * n));
            blk.read(&mut rho, ch, s2 as f64 / 2.0, h);
            rho.iter().flat_map(|c| [c.re, c.im]).collect()
        }
        _ => panic!("request {}", kind),
    };
    assert!(r.i == r.t.len(), "words left over in {}", key);
    format!("{} {}", key, out.iter().map(|x| format!("{:x}", x.to_bits())).collect::<Vec<_>>().join(" "))
}
fn answer_kernel(line: &str) -> String {
    use holon_kernel_ref::walkr::{Block as WB, Mode, C as WC};
    let mut r = Req { t: line.split(' ').collect(), i: 0 };
    let key = r.w().to_string();
    let kind = r.w();
    let l = r.u();
    let k = [r.f(), r.f(), r.f()];
    let place = r.u();
    let ax = [r.f(), r.f(), r.f()];
    let ns = r.u();
    let subs: Vec<(usize, f64)> = (0..ns).map(|_| (r.f() as usize, r.f())).collect();
    let mut blk = WB::new(Mode::Kernel, l, k, subs, place, ax);
    let n = blk.dim();
    let cc = |v: Vec<(f64, f64)>| -> Vec<WC> { v.into_iter().map(|(a, b)| WC::new(a, b)).collect() };
    let out: Vec<f64> = match kind {
        "B" => {
            let ch = wch_of(r.w().parse().unwrap());
            let h = r.f();
            let beats = r.u();
            let psi = cc(r.cv(n));
            let m = r.u();
            let vs: Vec<Vec<WC>> = (0..m).map(|_| cc(r.cv(n))).collect();
            let g = r.u();
            let gi: Vec<usize> = (0..g).map(|_| r.u()).collect();
            let mut rho = blk.pure_vec(&psi);
            let mut o = Vec::with_capacity(beats + m);
            for _ in 0..beats {
                for s2 in r.w().split(',') {
                    // G-ORDER's plant (BREAK-RANK-ONE-1 amendment 2), on this referee only: a read written `<sigma2>x` is taken with
                    // the spin axis e_1, set in place on the block before it and the base axis set back after it
                    // (walkr's `Block::set_axis`, SPEC_S1X amendment 6, as one_read1.rs's lane4_point turns the axis)
                    match s2.strip_suffix('x') {
                        Some(p) => {
                            blk.set_axis([1.0, 0.0, 0.0]);
                            blk.read(&mut rho, ch, p.parse().unwrap(), h);
                            blk.set_axis(ax);
                        }
                        None => blk.read(&mut rho, ch, s2.parse().unwrap(), h),
                    }
                }
                blk.walk(&mut rho);
                o.push(gi.iter().map(|&i| blk.fidelity_vec(&rho, &vs[i])).sum());
            }
            for v in &vs {
                o.push(blk.fidelity_vec(&rho, v));
            }
            o
        }
        "D" => {
            let ch = wch_of(r.w().parse().unwrap());
            let s2: i32 = r.w().parse().unwrap();
            let psi = cc(r.cv(n));
            let rho = blk.pure_vec(&psi);
            let d = blk.read_deriv(&rho, ch, s2);
            vec![blk.fidelity_vec(&d, &psi)]
        }
        "R" => {
            let ch = wch_of(r.w().parse().unwrap());
            let s2: i32 = r.w().parse().unwrap();
            let h = r.f();
            let mut rho = cc(r.cv(n * n));
            blk.read(&mut rho, ch, s2, h);
            rho.iter().flat_map(|c| [c.re, c.im]).collect()
        }
        "O" => {
            // G-ORDER on the states (BREAK-RANK-ONE-1 amendment 3): two schedules X and Y from one pure start, each beat each read
            // of the token (an `x` read with spin axis e_1, as in B), then the walk; answer per beat ||RHO_X - RHO_Y||_F, the sum of
            // (d.re d.re + d.im d.im) over the entries in row-major order, then its square root (the lane runner sums the same way)
            let ch = wch_of(r.w().parse().unwrap());
            let h = r.f();
            let beats = r.u();
            let psi = cc(r.cv(n));
            let tx: Vec<&str> = (0..beats).map(|_| r.w()).collect();
            let ty: Vec<&str> = (0..beats).map(|_| r.w()).collect();
            let mut rx = blk.pure_vec(&psi);
            let mut ry = blk.pure_vec(&psi);
            let mut o = Vec::with_capacity(beats);
            for b in 0..beats {
                read_token(&mut blk, &mut rx, ch, h, tx[b], ax);
                blk.walk(&mut rx);
                read_token(&mut blk, &mut ry, ch, h, ty[b], ax);
                blk.walk(&mut ry);
                let mut acc = 0.0f64;
                for (p, q) in rx.iter().zip(ry.iter()) {
                    let (dr, di) = (p.re - q.re, p.im - q.im);
                    acc += dr * dr + di * di;
                }
                o.push(acc.sqrt());
            }
            o
        }
        _ => panic!("request {}", kind),
    };
    assert!(r.i == r.t.len(), "words left over in {}", key);
    format!("{} {}", key, out.iter().map(|x| format!("{:x}", x.to_bits())).collect::<Vec<_>>().join(" "))
}

/// one beat's reads of a token on walkr's block (kernel mode): `<sigma2>` a read on the block's axis; `<sigma2>x` G-ORDER's plant
/// read, with spin axis e_1 set in place before it and the base axis `ax` set back after it (amendment 2)
fn read_token(blk: &mut holon_kernel_ref::walkr::Block, rho: &mut [holon_kernel_ref::walkr::C], ch: holon_kernel_ref::walkr::Channel, h: f64, tok: &str, ax: [f64; 3]) {
    for s2 in tok.split(',') {
        match s2.strip_suffix('x') {
            Some(p) => {
                blk.set_axis([1.0, 0.0, 0.0]);
                blk.read(rho, ch, p.parse().unwrap(), h);
                blk.set_axis(ax);
            }
            None => blk.read(rho, ch, s2.parse().unwrap(), h),
        }
    }
}

fn main() {
    let a: Vec<String> = std::env::args().collect();
    match a[1].as_str() {
        "answer" => {
            let reqs = std::fs::read_to_string(&a[3]).unwrap();
            let lines: Vec<&str> = reqs.lines().filter(|x| !x.is_empty()).collect();
            let threads: usize = a[5].parse().unwrap();
            let kern = match a[2].as_str() {
                "frozen" => false,
                "kernel" => true,
                b => panic!("backend {}", b),
            };
            let out = par_map(&lines, threads, |l| if kern { answer_kernel(l) } else { answer_frozen(l) });
            let mut f = std::fs::OpenOptions::new().create(true).append(true).open(&a[4]).unwrap();
            for o in &out {
                writeln!(f, "{}", o).unwrap();
            }
            println!("br1ref answer {}: {} requests", a[2], out.len());
        }
        "emit" => {
            let l: usize = a[2].parse().unwrap();
            let scheds = std::fs::read_to_string(&a[3]).unwrap();
            let hs: Vec<f64> = a[4].split(',').map(|x| x.parse().unwrap()).collect();
            let carrier_x = a.get(6).map(|x| x == "x").unwrap_or(false);
            let mut subs = Carrier::Vc { start: 0 }.subs();
            if carrier_x {
                subs[0].1 /= 3.0;
            }
            let modes = vc_modes(l);
            // AS1's modes by index; on carrier X a mode whose period is on the cone (no band +) is skipped and counted
            let vecs: Vec<(usize, String, [Vec<C>; 3])> = modes
                .iter()
                .enumerate()
                .filter_map(|(mi, k)| {
                    let blk = Block::new(l, *k, subs.clone(), 0, mr::diag());
                    blk.band_plus()?;
                    Some((mi, spec(l, *k, 0, mr::diag(), &subs), [class_vec(&blk, 0), class_vec(&blk, 1), class_vec(&blk, 2)]))
                })
                .collect();
            println!("br1ref emit: carrier {}; {} of {} modes with a band +", if carrier_x { "X" } else { "V-C" }, vecs.len(), modes.len());
            let pre = if carrier_x { "X_" } else { "" };
            let mut f = std::fs::File::create(&a[5]).unwrap();
            let mut count = 0;
            for line in scheds.lines().filter(|x| !x.is_empty()) {
                let (name, toks) = line.split_once(' ').unwrap();
                let beats = toks.split(' ').count();
                for (hi, h) in hs.iter().enumerate() {
                    for (mi, sp, v) in vecs.iter() {
                        for lc in 0..3 {
                            writeln!(f, "{}{}|{}|{}|{} B {} 0 {} {} {} 3 {} {} {} 1 {} {}", pre, name, hi, mi, lc, sp, hx(*h), beats, cvec(&v[lc]), cvec(&v[0]), cvec(&v[1]), cvec(&v[2]), lc, toks).unwrap();
                            count += 1;
                        }
                    }
                }
            }
            println!("br1ref emit: {} modes, {} requests", modes.len(), count);
        }
        "emito" => {
            // amendment 3: one O request per mode and class start, V-C at L, place 0, the diagonal axis
            let l: usize = a[2].parse().unwrap();
            let pairs = std::fs::read_to_string(&a[3]).unwrap();
            let h: f64 = a[4].parse().unwrap();
            let subs = Carrier::Vc { start: 0 }.subs();
            let modes = vc_modes(l);
            let mut f = std::fs::File::create(&a[5]).unwrap();
            let mut count = 0;
            for line in pairs.lines().filter(|x| !x.is_empty()) {
                let (name, rest) = line.split_once(' ').unwrap();
                let (tx, ty) = rest.split_once(" | ").unwrap();
                let beats = tx.split(' ').count();
                assert_eq!(beats, ty.split(' ').count(), "schedule {}: X and Y differ in length", name);
                for (mi, k) in modes.iter().enumerate() {
                    let blk = Block::new(l, *k, subs.clone(), 0, mr::diag());
                    if blk.band_plus().is_none() {
                        continue;
                    }
                    for lc in 0..3 {
                        writeln!(f, "{}|0|{}|{} O {} 0 {} {} {} {} {}", name, mi, lc, spec(l, *k, 0, mr::diag(), &subs), hx(h), beats, cvec(&class_vec(&blk, lc)), tx, ty).unwrap();
                        count += 1;
                    }
                }
            }
            println!("br1ref emito: L {}, {} modes, {} requests", l, modes.len(), count);
        }
        "emitd" => {
            let l: usize = a[2].parse().unwrap();
            let ch: i32 = a[3].parse().unwrap();
            let subs = Carrier::Vc { start: 0 }.subs();
            let plane = mr::Plane { c: 0.0, d: 3.0 };
            let s2 = (2.0 * plane.sigma(&subs, 0, 0, l)).round() as i32;
            let mut f = std::fs::File::create(&a[4]).unwrap();
            let modes = vc_modes(l);
            for (mi, k) in modes.iter().enumerate() {
                let blk = Block::new(l, *k, subs.clone(), 0, mr::diag());
                for lc in 0..3 {
                    writeln!(f, "D|{}|{}|{} D {} {} {} {}", ch, mi, lc, spec(l, *k, 0, mr::diag(), &subs), ch, s2, cvec(&class_vec(&blk, lc))).unwrap();
                }
            }
            println!("br1ref emitd: {} modes, sigma2 {}", modes.len(), s2);
        }
        "oct" => {
            let l: usize = a[2].parse().unwrap();
            let subs = Carrier::Vc { start: 0 }.subs();
            let modes = vc_modes(l);
            let mut hist: std::collections::BTreeMap<(i64, i64), usize> = Default::default();
            for k in &modes {
                let blk = Block::new(l, *k, subs.clone(), 0, mr::diag());
                let q = beat_from_n(&subs, *k, 0.0);
                let ang = 2.0 * q[0].abs().min(1.0).acos();
                let c2 = blk.cos_theta().powi(2);
                *hist.entry(((c2 * 1e9).round() as i64, (ang * 1e9).round() as i64)).or_default() += 1;
            }
            let plane = mr::Plane { c: 0.0, d: 3.0 };
            let s0 = plane.sigma(&subs, 0, 0, l);
            println!("G-OCT oct L = {}: {} modes; read class (2 sigma_0 mod 3) = {}", l, modes.len(), ((2.0 * s0).round() as i64).rem_euclid(3));
            for ((c, g), nmodes) in &hist {
                println!("  bin cos^2 = {:.9}, angle = {:.9} (pi = {:.9}): {} modes", *c as f64 * 1e-9, *g as f64 * 1e-9, PI, nmodes);
            }
        }
        "floor" => {
            // MOVING-READ-1's global_bloch: Block::new(1, [0.3, 0.5, 0.7], beat P start 0, place 0, axis); rho = sigma_a in the 2x2
            // corner; blk.read(rho, Global, 0, H)
            let subs = Carrier::Beat { start: 0 }.subs();
            let blk = Block::new(1, [0.3, 0.5, 0.7], subs.clone(), 0, mr::diag());
            let n = blk.dim();
            let mut f = std::fs::File::create(&a[2]).unwrap();
            for ai in 0..3 {
                let e = [(ai == 0) as u8 as f64, (ai == 1) as u8 as f64, (ai == 2) as u8 as f64];
                let p = mr::pauli_dot(e);
                let mut rho = vec![C::ZERO; n * n];
                for s in 0..2 {
                    for t in 0..2 {
                        rho[s * n + t] = p[s][t];
                    }
                }
                writeln!(f, "F|{} R {} 1 0 {} {}", ai, spec(1, [0.3, 0.5, 0.7], 0, mr::diag(), &subs), hx(2.0 / 512.0), cvec(&rho)).unwrap();
            }
            println!("br1ref floor: 3 requests");
        }
        "floorread" => floor_read(&a[2], a[3].parse().unwrap()),
        "arith" => arith(),
        c => panic!("command {}", c),
    }
}

// ---- G-FLOOR: the frozen driver's stage_g0, with global_bloch's read taken from the table (lane R's answers)
fn beat_period_k(k: [f64; 3]) -> usize {
    held_reads::period(held_reads::phase(true, k).1, held_reads::PERIOD_TOL)
}
fn returning(l: usize, beat: bool) -> Vec<[f64; 3]> {
    let mut v = Vec::new();
    for idx in 0..l * l * l {
        let k = held_reads::mode_k(idx, l);
        let p = beat_period_k(k);
        let _ = beat;
        if p == 0 {
            continue;
        }
        let (vn, _) = held_reads::phase(true, k);
        if vn < held_reads::CONE_BAR {
            continue;
        }
        v.push(k);
    }
    v
}
fn floor_read(table: &str, threads: usize) {
    let t = std::fs::read_to_string(table).unwrap();
    let mut ans: std::collections::HashMap<String, Vec<f64>> = Default::default();
    for line in t.lines() {
        let (k, v) = line.split_once(' ').unwrap();
        ans.insert(k.to_string(), v.split(' ').map(fx).collect());
    }
    let n = 4usize;
    let mut bm = [[0.0f64; 3]; 3];
    for a in 0..3 {
        let rho = &ans[&format!("F|{}", a)];
        let c = |i: usize| C::new(rho[2 * i], rho[2 * i + 1]);
        let r = [[c(0), c(1)], [c(n), c(n + 1)]];
        for b in 0..3 {
            let eb = [(b == 0) as u8 as f64, (b == 1) as u8 as f64, (b == 2) as u8 as f64];
            let pb = mr::pauli_dot(eb);
            let mut tr = C::ZERO;
            for s in 0..2 {
                for u in 0..2 {
                    tr += pb[s][u] * r[u][s];
                }
            }
            bm[b][a] = tr.re / 2.0;
        }
    }
    let h: f64 = 2.0 / 512.0;
    let nax = mr::diag();
    let mut phi: f64 = 0.0;
    let mut ok = true;
    let mut plant = true;
    for l in [16usize, 32] {
        let modes = returning(l, true);
        let res = par_map(&modes, threads, |k| {
            let mut free = [false; 15];
            let mut e3free = [false; 15];
            let mut resid: f64 = 0.0;
            for p in 0..15 {
                let q = beat_from_n(&held_reads::SUBS, *k, p as f64);
                let v = [q[1], q[2], q[3]];
                let vn = dot3(v, v).sqrt();
                let ax = [v[0] / vn, v[1] / vn, v[2] / vn];
                let u = mr::up_along(ax);
                let r = mr::bloch(u);
                let cr = |nn: [f64; 3]| -> f64 {
                    let c = [r[1] * nn[2] - r[2] * nn[1], r[2] * nn[0] - r[0] * nn[2], r[0] * nn[1] - r[1] * nn[0]];
                    dot3(c, c).sqrt()
                };
                free[p] = cr(nax) < held_reads::FREE_BAR;
                e3free[p] = cr([0.0, 0.0, 1.0]) < held_reads::FREE_BAR;
                if free[p] {
                    let rb = held_reads::rot_matrix_quat(q);
                    let m = held_reads::mm(&rb, &bm);
                    let mn = held_reads::mv(&m, nax);
                    let w = held_reads::omega_of(q);
                    let tr = m[0][0] + m[1][1] + m[2][2];
                    let det = held_reads::det3(&m);
                    let e = (-h).exp();
                    resid = resid
                        .max(((mn[0] - nax[0]).powi(2) + (mn[1] - nax[1]).powi(2) + (mn[2] - nax[2]).powi(2)).sqrt())
                        .max((tr - (1.0 + 2.0 * e * (2.0 * w).cos())).abs())
                        .max((det - e * e).abs());
                }
            }
            (free, e3free, resid, beat_period_k(*k))
        });
        let mut counts = [0usize; 15];
        let (mut distinct, mut p3, mut p6, mut e3distinct) = (0, 0, 0, 0);
        for (free, e3, r, per) in &res {
            for p in 0..15 {
                if free[p] {
                    counts[p] += 1;
                }
            }
            if free.iter().any(|x| *x) {
                distinct += 1;
                if *per == 3 {
                    p3 += 1;
                }
                if *per == 6 {
                    p6 += 1;
                }
            }
            if e3.iter().any(|x| *x) {
                e3distinct += 1;
            }
            phi = phi.max(*r);
        }
        let expect_place = [0usize, 12, 20, 20, 12];
        let place_ok = (0..15).all(|p| counts[p] == expect_place[p % 5]);
        let this = place_ok && distinct == 108 && p3 == 54 && p6 == 54;
        ok &= this;
        plant &= e3distinct != 108;
        println!("G-FLOOR L = {}: {} returning modes; free per place {:?}; distinct {} (period 3: {}, 6: {}); counts as HELD-READS-1: {}", l, modes.len(), counts, distinct, p3, p6, this);
        println!("  plant (spin axis e_3): distinct free {} -> {}", e3distinct, if e3distinct != 108 { "CONVICTED" } else { "NOT CONVICTED" });
    }
    let phi = phi.max(f64::EPSILON);
    println!("G-FLOOR phi = {:.6e} (record 3.543173e-15): {}; counts {}; plant {}", phi, if format!("{:.6e}", phi) == "3.543173e-15" { "REPRODUCED" } else { "NOT REPRODUCED" }, ok, if plant { "CONVICTED" } else { "NOT CONVICTED" });
}

// ---- G-ARITH, the referee's side (the stake's definitions, section "Definitions fixed before any run")
fn arith() {
    let l = 12usize;
    let f = 1.0 / (2.0 * l as f64);
    let ell = 3.0 * f * (1.0 - f);
    let n = (4 * l) as f64;
    let eps = f64::EPSILON;
    let h: f64 = 2.0 / 512.0;
    let z_r = 5.0 * n * eps / h;
    let z_w = n * eps * 512.0;
    println!("G-ARITH f {:.7e} ell {:.7e} f(1-3f) {:.7e} z_R {:.7e} z_W {:.7e}", f, ell, f * (1.0 - 3.0 * f), z_r, z_w);
    let seq = [0usize, 2, 1];
    for nn in [1usize, 8, 64, 256, 512] {
        let mut sl = [0.0f64; 3];
        for c in 0..3 {
            // the least-squares slope over t in [64, 512] of #{b < t : class(b) = c}
            let (mut sx, mut sy, mut sxx, mut sxy, mut m) = (0.0, 0.0, 0.0, 0.0, 0.0);
            for t in 64..=512usize {
                let y = (0..t).filter(|b| seq[(b / nn) % 3] == c).count() as f64;
                let x = t as f64;
                sx += x;
                sy += y;
                sxx += x * x;
                sxy += x * y;
                m += 1.0;
            }
            sl[c] = (m * sxy - sx * sy) / (m * sxx - sx * sx);
        }
        println!("G-ARITH N {} sigma {:.6} {:.6} {:.6} pred {:.7e} {:.7e} {:.7e}", nn, sl[0], sl[1], sl[2], ell * sl[0], ell * sl[1], ell * sl[2]);
    }
}
