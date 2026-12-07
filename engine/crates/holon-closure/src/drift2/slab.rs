//! The slab arms S2 (doubled-hop slab) and S2T (two-tick slab) as explicit state permutations, the wall family, the flux and bijection checks
//! (A9, A9a), the packet and the wall run, and the wall search (stake sections 2, 6, 7).
use super::line::*;
use super::modes::*;
use super::plant;
use crate::drift::*;
use crate::held_reads::*;
use std::f64::consts::PI;
use std::sync::Arc;

// ------------------------------------------------------------------------------------------------------------------------------
// the wall rule (family member (i)) and the permutations
// ------------------------------------------------------------------------------------------------------------------------------

/// All permutations of `0..z` (z = 1 or 2).
pub fn perms_of(z: usize) -> Vec<Vec<usize>> {
    match z {
        1 => vec![vec![0]],
        _ => vec![vec![0, 1], vec![1, 0]],
    }
}

/// Family (i): for each wall (0 entry at `x0`, 1 exit at `x1`) and size class `z` (index `z - 1`): `(mask, perm index)`. Bit `j` of `mask` set:
/// the outside-origin state of clashing target `j` is the one moved (clear: the inside-origin state, the PLAIN rule); `perm index` orders the
/// moved states (sorted by target) onto the holes (sorted by site). The plain rule is all zeros.
#[derive(Clone, Debug, PartialEq)]
pub struct WallRule {
    pub c: [[(u8, usize); 2]; 2],
}

impl WallRule {
    pub fn plain() -> WallRule {
        WallRule { c: [[(0, 0); 2]; 2] }
    }
}

/// The `2^z z!` choices of one `(wall, z)` class: 2 for `z = 1`, 8 for `z = 2`.
pub fn choices_of(z: usize) -> Vec<(u8, usize)> {
    let mut v = Vec::new();
    for mask in 0..(1u8 << z) {
        for p in 0..perms_of(z).len() {
            v.push((mask, p));
        }
    }
    v
}

/// The base images `(y, s) -> (y + s z h(y), s)` with `h = 2` on `[x0, x1)`: not a bijection.
pub fn s2_base(n: usize, x0: usize, x1: usize, z: usize) -> Vec<u32> {
    let mut img = vec![0u32; 2 * n];
    for y in 0..n {
        let h = if y >= x0 && y < x1 { 2 } else { 1 };
        img[y] = ((y + z * h) % n) as u32;
        img[n + y] = (n + (y + n - (z * h) % n) % n) as u32;
    }
    img
}

/// The S2 permutation of a sub-step of size `z` under the rule. Plants: 29 (one moved state dropped), 33 (moved without the spin flip).
pub fn s2_perm(n: usize, x0: usize, x1: usize, z: usize, rule: &WallRule) -> Perm {
    let mut img = s2_base(n, x0, x1, z);
    let pm = perms_of(z);
    {
        let (mask, pi) = rule.c[0][z - 1];
        let perm = &pm[pi];
        for j in 0..z {
            let src = if mask >> j & 1 == 0 { x0 + j } else { x0 - z + j };
            let hole = x0 + z + perm[j];
            img[n + src] = if plant(29) && j == 0 {
                DROPPED
            } else if plant(33) {
                (n + hole) as u32
            } else {
                hole as u32
            };
        }
    }
    {
        let (mask, pi) = rule.c[1][z - 1];
        let perm = &pm[pi];
        for j in 0..z {
            let src = if mask >> j & 1 == 0 { x1 - z + j } else { x1 + j };
            let hole = x1 - 2 * z + perm[j];
            img[src] = (n + hole) as u32;
        }
    }
    Perm { n, img }
}

/// The reflecting shift of the slab for a sub-step of size `z` (identity outside the slab). Plants 34 (absorbing) and 35 (not mirrored).
pub fn s2t_perm(n: usize, x0: usize, x1: usize, z: usize) -> Perm {
    let mut p = Perm::identity(n);
    let (x0i, x1i, zi) = (x0 as i64, x1 as i64, z as i64);
    for y in x0..x1 {
        let yi = y as i64;
        // sector P (+): y -> y + z
        p.img[y] = if yi + zi < x1i {
            (yi + zi) as u32
        } else if plant(34) {
            DROPPED
        } else if plant(35) {
            (n as i64 + yi + zi) as u32
        } else {
            (n as i64 + (2 * x1i - 1 - (yi + zi))) as u32
        };
        // sector Q (-): y -> y - z
        p.img[n + y] = if yi - zi >= x0i {
            (n as i64 + yi - zi) as u32
        } else if plant(34) {
            DROPPED
        } else if plant(35) {
            (yi - zi).rem_euclid(n as i64) as u32
        } else {
            (2 * x0i - 1 - (yi - zi)) as u32
        };
    }
    p
}

pub fn cfg_s2(n: usize, a: usize, x0: usize, x1: usize, rule: &WallRule) -> LineCfg {
    let mut c = LineCfg::new(n, a, Ext::None, 0.0);
    c.maps = Some([Arc::new(s2_perm(n, x0, x1, 1, rule)), Arc::new(s2_perm(n, x0, x1, 2, rule))]);
    c
}

pub fn cfg_s2t(n: usize, a: usize, x0: usize, x1: usize) -> LineCfg {
    let mut c = LineCfg::new(n, a, Ext::None, 0.0);
    c.maps_slab = Some([Arc::new(s2t_perm(n, x0, x1, 1)), Arc::new(s2t_perm(n, x0, x1, 2))]);
    c.slab = Some((x0, x1));
    c.s2t = true;
    c
}

// ------------------------------------------------------------------------------------------------------------------------------
// flux (A9, A9a) and bijection
// ------------------------------------------------------------------------------------------------------------------------------

/// Image multiplicity: `(holes, clashes)`: the number of states no state maps to, and the number of surplus preimages.
pub fn bijection_check(p: &Perm) -> (usize, usize) {
    let mut cnt = vec![0u32; 2 * p.n];
    for &t in &p.img {
        if t != DROPPED && (t as usize) < 2 * p.n {
            cnt[t as usize] += 1;
        }
    }
    let holes = cnt.iter().filter(|&&c| c == 0).count();
    let clashes: usize = cnt.iter().map(|&c| if c > 1 { (c - 1) as usize } else { 0 }).sum();
    (holes, clashes)
}

/// Net and per-sector (origin sector) flux at every cut `c = 0 .. n-1` (between `c` and `c + 1`), with displacements unwrapped about the
/// origin (`|Delta| < n/2`): `(C_plus, C_minus)`. Plant 30: the displacement of a state is capped at `z_cap` (the inside count taken as `z`).
pub fn flux_table(p: &Perm, z_cap: Option<usize>) -> Vec<(i64, i64)> {
    let n = p.n;
    let mut d = [vec![0i64; n + 1], vec![0i64; n + 1]];
    for s in 0..2usize {
        for y in 0..n {
            let t = p.img[s * n + y];
            if t == DROPPED {
                continue;
            }
            let ty = t as usize % n;
            let mut delta = ty as i64 - y as i64;
            if delta > n as i64 / 2 {
                delta -= n as i64;
            }
            if delta < -(n as i64) / 2 {
                delta += n as i64;
            }
            if plant(30) {
                if let Some(zc) = z_cap {
                    delta = delta.clamp(-(zc as i64), zc as i64);
                }
            }
            let yi = y as i64;
            if delta > 0 {
                for c in yi..yi + delta {
                    if c >= 0 && (c as usize) < n {
                        d[s][c as usize] += 1;
                    }
                }
            } else if delta < 0 {
                for c in yi + delta..yi {
                    if c >= 0 && (c as usize) < n {
                        d[s][c as usize] -= 1;
                    }
                }
            }
        }
    }
    (0..n).map(|c| (d[0][c], d[1][c])).collect()
}

/// The number of states whose image differs from the base map, and whether each changed sector.
pub fn moved_states(p: &Perm, base: &[u32]) -> (usize, bool) {
    let n = p.n;
    let mut cnt = 0;
    let mut all_flip = true;
    for i in 0..2 * n {
        if p.img[i] != base[i] {
            cnt += 1;
            let (s0, s1) = (i / n, p.img[i] as usize / n);
            if p.img[i] == DROPPED || s0 == s1 {
                all_flip = false;
            }
        }
    }
    (cnt, all_flip)
}

// ------------------------------------------------------------------------------------------------------------------------------
// the wall family (ii), (iii)
// ------------------------------------------------------------------------------------------------------------------------------

pub fn su2(th: [f64; 3], scale: f64) -> M2 {
    let phi = (th[0] * th[0] + th[1] * th[1] + th[2] * th[2]).sqrt();
    let q: Q = if phi < 1e-300 { [1.0, 0.0, 0.0, 0.0] } else { [phi.cos(), phi.sin() * th[0] / phi, phi.sin() * th[1] / phi, phi.sin() * th[2] / phi] };
    let m = mat_of_q(q);
    mscale(&m, (scale, 0.0))
}

#[derive(Clone, Debug)]
pub struct WallFam {
    pub rule: WallRule,
    /// (ii): one `SU(2)` per wall (entry, exit), `theta` angles
    pub v: [[f64; 3]; 2],
    /// (iii): `2 w` sites per wall, `theta` angles each
    pub graded: [Vec<[f64; 3]>; 2],
    pub w: usize,
}

impl WallFam {
    pub fn plain(w: usize) -> WallFam {
        WallFam { rule: WallRule::plain(), v: [[0.0; 3]; 2], graded: [vec![[0.0; 3]; 2 * w], vec![[0.0; 3]; 2 * w]], w }
    }
}

/// S2 with the family attached: the permutations by the rule, the on-site `V` at the landing sites, the graded wall.
pub fn cfg_family(n: usize, a: usize, x0: usize, x1: usize, fam: &WallFam) -> LineCfg {
    let mut c = cfg_s2(n, a, x0, x1, &fam.rule);
    let scale = if plant(36) { 1.001 } else { 1.0 };
    let mut lists: [Vec<(usize, M2)>; 2] = [Vec::new(), Vec::new()];
    for z in 1..=2usize {
        // (ii): the landing sites of the moved states
        let vin = su2(fam.v[0], scale);
        let vout = su2(fam.v[1], scale);
        for j in 0..z {
            lists[z - 1].push((x0 + z + j, vin));
            lists[z - 1].push((x1 - 2 * z + j, vout));
        }
        // (iii)
        for i in 0..fam.w * 2 {
            if i < fam.graded[0].len() {
                lists[z - 1].push((x0 + i, su2(fam.graded[0][i], scale)));
            }
            if i < fam.graded[1].len() {
                lists[z - 1].push((x1 - 2 * fam.w + i, su2(fam.graded[1][i], scale)));
            }
        }
    }
    c.wall_u = lists;
    c
}

// ------------------------------------------------------------------------------------------------------------------------------
// the packet on the line
// ------------------------------------------------------------------------------------------------------------------------------

/// The packet of section 6: Gaussian in `k_a` of weight width `sigma_k` about `kc0` (cell momentum grid `2 pi j/L`), the spinor `u_+` of the
/// undriven beat at `k = (spin_scale k_a, k_b, k_c)` (`spin_scale = 1` outside, `2` for a packet prepared in the S2 slab), gauge fixed to the
/// central mode, centred at the half-cell `centre`, norm one. Plant 13: `u_-`.
pub fn packet_line(n: usize, a: usize, k0: [f64; 3], kc0: f64, spin_scale: f64, sigma_k: f64, l: usize, centre: f64) -> (Vec<C>, Vec<C>) {
    let step = 2.0 * PI / l as f64;
    let reach = sigma_k * (2.0 * (1.0f64 / 4e-18).ln()).sqrt();
    let (jlo, jhi) = (((kc0 - reach) / step).floor() as i64, ((kc0 + reach) / step).ceil() as i64);
    let mut ws = Vec::new();
    let mut tot = 0.0;
    for j in jlo..=jhi {
        let k = j as f64 * step;
        let w = (-(k - kc0).powi(2) / (2.0 * sigma_k * sigma_k)).exp();
        if w >= 4e-18 {
            ws.push((j, k, w));
            tot += w;
        }
    }
    let spin = |ka: f64| -> V2 {
        let mut kv = k0;
        kv[a] = spin_scale * ka;
        let v = eig_plus(beat(true, kv));
        if plant(13) {
            perp(v)
        } else {
            v
        }
    };
    let r = spin(kc0);
    let mut u = vec![(0.0, 0.0); n];
    let mut d = vec![(0.0, 0.0); n];
    let inv = 1.0 / (n as f64).sqrt();
    for &(j, k, w) in &ws {
        let chi = fix_gauge(r, spin(k));
        let amp = (w / tot).sqrt() * inv;
        let kh = k / 2.0;
        for y in 0..n {
            let ph = kh * (y as f64 - centre);
            let e = (ph.cos() * amp, ph.sin() * amp);
            u[y] = cadd(u[y], cmul(e, chi[0]));
            d[y] = cadd(d[y], cmul(e, chi[1]));
        }
        let _ = j;
    }
    (u, d)
}

pub fn set_state(line: &mut Line, u: &[C], d: &[C]) {
    line.u.copy_from_slice(u);
    line.d.copy_from_slice(d);
}

pub fn region_weight(line: &Line, lo: usize, hi: usize) -> f64 {
    (lo..hi).map(|y| line.weight(y)).sum()
}

pub fn region_centre(line: &Line, lo: usize, hi: usize) -> f64 {
    let (mut s, mut w) = (0.0, 0.0);
    for y in lo..hi {
        let x = line.weight(y);
        s += x * y as f64;
        w += x;
    }
    if w > 0.0 {
        s / w
    } else {
        f64::NAN
    }
}

/// The windowed spectrum of the state on `[lo, hi)`: Tukey window about `centre` (flat to `5 sigma_x`, zero at `8 sigma_x`, in half-cells
/// `2 x` cells), the weight in the cell momentum `k_a' = 4 pi j/n` (the half-cell momenta `kh` and `kh + pi` folded). Returns the `n/2` bins and the
/// weight of the windowed state.
pub fn spectrum(line: &Line, lo: usize, hi: usize, centre: f64, sigma_x_cells: f64) -> (Vec<f64>, f64) {
    let n = line.n;
    let hh = 16.0 * sigma_x_cells;
    let fh = 10.0 * sigma_x_cells;
    let mut ur = vec![0.0f64; n];
    let mut ui = vec![0.0f64; n];
    let mut dr = vec![0.0f64; n];
    let mut di = vec![0.0f64; n];
    for y in lo..hi {
        let dd = (y as f64 - centre).abs();
        let w = if dd <= fh {
            1.0
        } else if dd < hh {
            0.5 * (1.0 + (PI * (dd - fh) / (hh - fh)).cos())
        } else {
            0.0
        };
        ur[y] = line.u[y].0 * w;
        ui[y] = line.u[y].1 * w;
        dr[y] = line.d[y].0 * w;
        di[y] = line.d[y].1 * w;
    }
    let tw = twiddles(n);
    fft(&mut ur, &mut ui, &tw, false);
    fft(&mut dr, &mut di, &tw, false);
    let mut bins = vec![0.0f64; n / 2];
    let mut tot = 0.0;
    for j in 0..n {
        let w = (ur[j] * ur[j] + ui[j] * ui[j] + dr[j] * dr[j] + di[j] * di[j]) / n as f64;
        bins[j % (n / 2)] += w;
        tot += w;
    }
    (bins, tot)
}

pub fn bin_k(j: usize, n: usize) -> f64 {
    lift1(4.0 * PI * j as f64 / n as f64)
}

/// The weight and mean `k_a'` of the bins within `+- half` of `root`.
pub fn window_k(bins: &[f64], n: usize, root: f64, half: f64) -> (f64, f64) {
    let (mut w, mut s) = (0.0, 0.0);
    for (j, x) in bins.iter().enumerate() {
        let dk = lift1(bin_k(j, n) - root);
        if dk.abs() <= half {
            w += x;
            s += x * (root + dk);
        }
    }
    (w, if w > 0.0 { s / w } else { f64::NAN })
}

// ------------------------------------------------------------------------------------------------------------------------------
// the wall run
// ------------------------------------------------------------------------------------------------------------------------------

#[derive(Clone, Copy, Debug, PartialEq)]
pub enum WallArm {
    Free,
    N,
    Gen(Kind, usize),
    S2,
    S2T,
}

pub fn arm_name(a: WallArm) -> String {
    match a {
        WallArm::Free => "free".into(),
        WallArm::N => "N".into(),
        WallArm::Gen(k, r) => format!("G_{}^{}", r, k.name()),
        WallArm::S2 => "S2".into(),
        WallArm::S2T => "S2T".into(),
    }
}

#[derive(Clone)]
pub struct WallSpec {
    pub arm: WallArm,
    pub lam: f64,
    pub k0: [f64; 3],
    pub a: usize,
    pub sigma_k: f64,
    pub l: usize,
    /// slab in cells `[x0, x1)`
    pub slab: (usize, usize),
    /// packet start (centre, cells) for a right-moving packet; the mirror image for a left-moving one
    pub start: usize,
    pub mask: Option<Arc<Mask>>,
    pub fam: Option<WallFam>,
    /// plant 37: the reflected window includes the un-entered tail
    pub inside_dist: usize,
}

/// The inside modes of the arm at `k0`: `(k', v_in per outside frame)`.
pub fn slab_modes(arm: WallArm, lam: f64, k0: [f64; 3], a: usize) -> Vec<(f64, f64)> {
    let va = omega_grad(k0).1[a] / 3.0;
    match arm {
        WallArm::Free => vec![(k0[a], va)],
        WallArm::N => vec![(k0[a] / (1.0 + lam), (1.0 + lam) * va)],
        WallArm::Gen(kind, r) => {
            let kp = phi_root(kind, r, lam, k0[a]);
            vec![(kp, phi_prime(kind, r, lam, kp) * va)]
        }
        WallArm::S2 => vec![(lift1(k0[a] / 2.0), 2.0 * va), (lift1(k0[a] / 2.0 + PI), 2.0 * va)],
        WallArm::S2T => s2t_roots(k0, a).into_iter().map(|(k, v, _)| (k, v)).collect(),
    }
}

#[derive(Clone, Debug, Default)]
pub struct WallRes {
    pub dir: i32,
    pub t1: usize,
    pub t1b: usize,
    pub t2: usize,
    pub v_out: f64,
    pub v_in: f64,
    pub r_near: f64,
    pub inside: f64,
    pub outside_other: f64,
    pub k_inside: Vec<(f64, f64, f64)>,
    pub speed_in: f64,
    pub speed_free: f64,
    pub k_refl: f64,
    pub v_refl: f64,
    pub t_first: f64,
    pub r_far: f64,
    pub book: f64,
    pub norm_dev: f64,
    pub shell: f64,
    pub impulse: f64,
    pub comb_sum: f64,
    /// the weight on the near side at the read of the free packet (no slab): the un-entered incident tail, subtracted from `r_near`
    pub r_tail: f64,
    /// the near-side weight as read, before the tail is subtracted
    pub r_raw: f64,
}

fn n_of(l: usize) -> usize {
    2 * l
}

fn build_cfg(sp: &WallSpec) -> LineCfg {
    let n = n_of(sp.l);
    let (x0, x1) = (2 * sp.slab.0, 2 * sp.slab.1);
    match sp.arm {
        WallArm::Free => LineCfg::new(n, sp.a, Ext::None, 0.0),
        WallArm::N | WallArm::Gen(_, _) => {
            let (kind, r) = match sp.arm {
                WallArm::Gen(k, r) => (k, r),
                _ => (Kind::N, 0),
            };
            let mut c = LineCfg::new(n, sp.a, Ext::G(kind, r), sp.lam);
            c.mask = sp.mask.clone();
            c
        }
        WallArm::S2 => match &sp.fam {
            Some(f) => cfg_family(n, sp.a, x0, x1, f),
            None => cfg_s2(n, sp.a, x0, x1, &WallRule::plain()),
        },
        WallArm::S2T => cfg_s2t(n, sp.a, x0, x1),
    }
}

/// Free packet reference: the centre of the whole weight at the two reads.
fn free_centres(sp: &WallSpec, dir: i32, b1: usize, b1b: usize) -> (f64, f64, f64) {
    let n = n_of(sp.l);
    let cfg = LineCfg::new(n, sp.a, Ext::None, 0.0);
    let (b, c) = ((sp.a + 1) % 3, (sp.a + 2) % 3);
    let mut kh = [0.0f64; 3];
    kh[b] = sp.k0[b] / 2.0;
    kh[c] = sp.k0[c] / 2.0;
    let mut line = Line::new(cfg, kh);
    let sc = if dir > 0 { 2.0 * sp.start as f64 } else { 2.0 * (sp.slab.0 + sp.slab.1) as f64 - 2.0 * sp.start as f64 };
    let (u, d) = packet_line(n, sp.a, sp.k0, sp.k0[sp.a], 1.0, sp.sigma_k, sp.l, sc);
    set_state(&mut line, &u, &d);
    let mut cs = (0.0, 0.0, 0.0);
    let (x0, x1) = (2 * sp.slab.0, 2 * sp.slab.1);
    let (out_lo, out_hi) = if dir > 0 { (0usize, x0) } else { (x1, n) };
    for beat in 1..=b1b {
        line.beat();
        if beat == b1 {
            cs.0 = region_centre(&line, 0, n);
            cs.2 = region_weight(&line, out_lo, out_hi);
        }
        if beat == b1b {
            cs.1 = region_centre(&line, 0, n);
        }
    }
    cs
}

/// The staked wall run (section 6, "Wall"/"Slab wall"): packet outside, the reads at the nominal times, the free reference. The packet moves
/// toward the slab (a left-mover starts on the mirror side); `T` is printed from the mode-level speeds.
pub fn wall_run(sp: &WallSpec) -> WallRes {
    let n = n_of(sp.l);
    let (x0, x1) = (2 * sp.slab.0, 2 * sp.slab.1);
    let va = omega_grad(sp.k0).1[sp.a] / 3.0;
    let dir: i32 = if va >= 0.0 { 1 } else { -1 };
    let modes = slab_modes(sp.arm, sp.lam, sp.k0, sp.a);
    let v_out = va.abs();
    let v_in = modes.first().map(|m| m.1.abs()).unwrap_or(v_out);
    let width = (sp.slab.1 - sp.slab.0) as f64;
    let depth = sp.inside_dist as f64;
    // `start` is the right-mover's start; the left-mover starts at the mirror position about the slab centre
    let start_c = if dir > 0 { sp.start as f64 } else { (sp.slab.0 + sp.slab.1) as f64 - sp.start as f64 };
    let d_near = if dir > 0 { sp.slab.0 as f64 - start_c } else { start_c - sp.slab.1 as f64 };
    let to_beats = |frames: f64| -> usize { (frames / 3.0).ceil().max(1.0) as usize };
    let t1 = to_beats(d_near / v_out + depth / v_in);
    let t1b = t1 + to_beats(depth / v_in);
    let t2 = to_beats(d_near / v_out + width / v_in + depth / v_out);
    let tr = t1 + 40;
    let (b, c) = ((sp.a + 1) % 3, (sp.a + 2) % 3);
    let mut kh = [0.0f64; 3];
    kh[b] = sp.k0[b] / 2.0;
    kh[c] = sp.k0[c] / 2.0;
    let cfg = build_cfg(sp);
    let mut line = Line::new(cfg, kh);
    let (u, d) = packet_line(n, sp.a, sp.k0, sp.k0[sp.a], 1.0, sp.sigma_k, sp.l, 2.0 * start_c);
    set_state(&mut line, &u, &d);
    let sigma_x = 1.0 / (2.0 * sp.sigma_k);
    let fc = free_centres(sp, dir, t1, t1b);
    let free_tail = fc.2;
    let mut res = WallRes { dir, t1, t1b, t2, v_out, v_in, ..Default::default() };
    // regions: `near side` outside (the side the packet comes from), inside, transmitted window, seam
    let (out_lo, out_hi) = if dir > 0 { (0usize, x0) } else { (x1, n) };
    let (tr_lo, tr_hi) = if dir > 0 { (x1, (x1 + 800).min(n)) } else { (x0.saturating_sub(800), x0) };
    let tmax = t2.max(tr).max(t1b);
    let mut c_in1 = 0.0;
    let mut c_ref1 = 0.0;
    let mut k_refl_bins: Option<Vec<f64>> = None;
    let mut shell = 0.0f64;
    let seam = |l: &Line| -> f64 { (0..2).map(|y| l.weight(y)).sum::<f64>() + (n - 2..n).map(|y| l.weight(y)).sum::<f64>() };
    let mut norm_dev = 0.0f64;
    for beat in 1..=tmax {
        line.beat();
        shell = shell.max(seam(&line));
        if beat == t1 {
            let wi = region_weight(&line, x0, x1);
            let wout = region_weight(&line, out_lo, out_hi);
            // the stake (G-WR-WINDOW): the incident packet's un-entered tail is not counted as reflected; it is the free packet's near-side
            // weight at the same read, subtracted here
            res.r_raw = wout;
            res.r_near = wout - free_tail;
            if plant(37) {
                let (lo, hi) = if dir > 0 { (0usize, x0 + 160) } else { (x1 - 160, n) };
                res.r_near = region_weight(&line, lo, hi);
            }
            res.inside = wi;
            res.outside_other = 1.0 - wi - wout;
            c_in1 = region_centre(&line, x0, x1);
            c_ref1 = region_centre(&line, out_lo, out_hi);
            let (bins, _) = spectrum(&line, x0, x1, c_in1, sigma_x);
            for &(root, _) in &modes {
                let (w, m) = window_k(&bins, n, root, 8.0 * sp.sigma_k);
                res.k_inside.push((root, m, w));
            }
            res.comb_sum = res.k_inside.iter().map(|x| x.2).sum::<f64>() / bins.iter().sum::<f64>().max(1e-300);
            if res.r_near >= 1e-4 {
                let (bo, _) = spectrum(&line, out_lo, out_hi, c_ref1, sigma_x);
                k_refl_bins = Some(bo);
            }
        }
        if beat == t1b {
            let c2 = region_centre(&line, x0, x1);
            res.speed_in = (c2 - c_in1).abs() / 2.0 / (3.0 * (t1b - t1) as f64);
        }
        if beat == tr && res.r_near >= 1e-4 {
            let c2 = region_centre(&line, out_lo, out_hi);
            res.v_refl = (c2 - c_ref1).abs() / 2.0 / (3.0 * 40.0);
            if let Some(bo) = &k_refl_bins {
                let jm = bo.iter().enumerate().fold((0usize, 0.0f64), |m, (j, &w)| if w > m.1 { (j, w) } else { m }).0;
                let (_, mk) = window_k(bo, n, bin_k(jm, n), 8.0 * sp.sigma_k);
                res.k_refl = mk;
            }
        }
        if beat == t2 {
            let tfirst = region_weight(&line, tr_lo, tr_hi);
            res.t_first = tfirst;
            res.r_far = 1.0 - tfirst / (1.0 - res.r_near).max(1e-300);
        }
        if beat % 8 == 0 || beat == tmax {
            norm_dev = norm_dev.max((line.norm() - 1.0).abs());
        }
    }
    res.shell = shell;
    res.norm_dev = norm_dev;
    res.book = res.r_raw + res.inside + res.outside_other - 1.0;
    res.r_tail = free_tail;
    let (f1, f2) = (fc.0, fc.1);
    res.speed_free = (f2 - f1).abs() / 2.0 / (3.0 * (t1b - t1) as f64);
    let k_out = sp.k0[sp.a];
    let kin = res.k_inside.first().map(|x| x.1).unwrap_or(f64::NAN);
    res.impulse = res.inside * (kin - k_out) + res.r_near * (res.k_refl - k_out);
    res
}

// ------------------------------------------------------------------------------------------------------------------------------
// the wall search (line WALL)
// ------------------------------------------------------------------------------------------------------------------------------

/// Nelder-Mead from a fixed start with a fixed budget of evaluations: returns the best `(value, point)`.
pub fn nelder_mead<F: FnMut(&[f64]) -> f64>(f: &mut F, x0: Vec<f64>, step: f64, budget: usize) -> (f64, Vec<f64>) {
    let d = x0.len();
    let mut pts: Vec<Vec<f64>> = vec![x0.clone()];
    for i in 0..d {
        let mut p = x0.clone();
        p[i] += step;
        pts.push(p);
    }
    let mut vals: Vec<f64> = Vec::new();
    let mut used = 0usize;
    for p in &pts {
        vals.push(f(p));
        used += 1;
    }
    while used < budget {
        let mut idx: Vec<usize> = (0..=d).collect();
        idx.sort_by(|&i, &j| vals[i].partial_cmp(&vals[j]).unwrap_or(std::cmp::Ordering::Equal).then(i.cmp(&j)));
        pts = idx.iter().map(|&i| pts[i].clone()).collect();
        vals = idx.iter().map(|&i| vals[i]).collect();
        let mut cen = vec![0.0f64; d];
        for p in pts.iter().take(d) {
            for k in 0..d {
                cen[k] += p[k] / d as f64;
            }
        }
        let worst = pts[d].clone();
        let at = |t: f64| -> Vec<f64> { (0..d).map(|k| cen[k] + t * (worst[k] - cen[k])).collect() };
        let xr = at(-1.0);
        let fr = f(&xr);
        used += 1;
        if fr < vals[0] {
            let xe = at(-2.0);
            let fe = f(&xe);
            used += 1;
            if fe < fr {
                pts[d] = xe;
                vals[d] = fe;
            } else {
                pts[d] = xr;
                vals[d] = fr;
            }
        } else if fr < vals[d - 1] {
            pts[d] = xr;
            vals[d] = fr;
        } else {
            let xc = if fr < vals[d] { at(-0.5) } else { at(0.5) };
            let fc = f(&xc);
            used += 1;
            if fc < vals[d].min(fr) {
                pts[d] = xc;
                vals[d] = fc;
            } else {
                for i in 1..=d {
                    for k in 0..d {
                        pts[i][k] = pts[0][k] + 0.5 * (pts[i][k] - pts[0][k]);
                    }
                    vals[i] = f(&pts[i]);
                    used += 1;
                }
            }
        }
    }
    let bi = (0..=d).fold(0usize, |b, i| if vals[i] < vals[b] { i } else { b });
    (vals[bi], pts[bi].clone())
}

/// The reduced geometry of the search: a ring of 512 cells, the slab `[176, 336)` (160 cells).
pub const RED_L: usize = 512;
pub const RED_SLAB: (usize, usize) = (176, 336);

/// Reflected weight at the wall `wall` (0: the geometric entry `x0`, 1: the exit `x1`) for the pair `(k0, a)`: the packet is incident on the near
/// wall from outside (`objective = near`) or prepared inside and moving to the far wall (`objective = far`). `fam` carries the member.
/// Returns the reflected weight read at the nominal time (centre 140 cells beyond the wall).
pub fn reflect_obj(k0: [f64; 3], a: usize, fam: &WallFam, far: bool, sigma_k: f64) -> f64 {
    let l = RED_L;
    let n = n_of(l);
    let (x0, x1) = (2 * RED_SLAB.0, 2 * RED_SLAB.1);
    let va = omega_grad(k0).1[a] / 3.0;
    let dir: i32 = if va >= 0.0 { 1 } else { -1 };
    let sx = 1.0 / (2.0 * sigma_k);
    let cfg = cfg_family(n, a, x0, x1, fam);
    let (b, c) = ((a + 1) % 3, (a + 2) % 3);
    let mut kh = [0.0f64; 3];
    kh[b] = k0[b] / 2.0;
    kh[c] = k0[c] / 2.0;
    let mut line = Line::new(cfg, kh);
    let v_out = va.abs();
    let v_in = 2.0 * v_out;
    let beats;
    let (region_lo, region_hi);
    if !far {
        // incident from outside onto the near wall
        let start_c = if dir > 0 { RED_SLAB.0 as f64 - 6.0 * sx } else { RED_SLAB.1 as f64 + 6.0 * sx };
        let (u, d) = packet_line(n, a, k0, k0[a], 1.0, sigma_k, l, 2.0 * start_c);
        set_state(&mut line, &u, &d);
        beats = (((6.0 * sx) / v_out + 140.0 / v_in) / 3.0).ceil() as usize;
        let (lo, hi) = if dir > 0 { (0usize, x0) } else { (x1, n) };
        region_lo = lo;
        region_hi = hi;
    } else {
        // prepared inside (the slab mode k_a/2 with the outside spinor), moving to the far wall
        let kp = lift1(k0[a] / 2.0);
        let start_c = if dir > 0 { RED_SLAB.1 as f64 - 4.0 * sx } else { RED_SLAB.0 as f64 + 4.0 * sx };
        let (u, d) = packet_line(n, a, k0, kp, 2.0, sigma_k, l, 2.0 * start_c);
        set_state(&mut line, &u, &d);
        beats = (((4.0 * sx) / v_in + 140.0 / v_out) / 3.0).ceil() as usize;
        region_lo = x0;
        region_hi = x1;
    }
    for _ in 0..beats {
        line.beat();
    }
    region_weight(&line, region_lo, region_hi)
}

/// Pack and unpack the search point of a wall: `V` (3) and the graded `2 w` sites (3 each).
pub fn fam_from(base: &WallFam, wall: usize, x: &[f64]) -> WallFam {
    let mut f = base.clone();
    f.v[wall] = [x[0], x[1], x[2]];
    for i in 0..2 * f.w {
        f.graded[wall][i] = [x[3 + 3 * i], x[4 + 3 * i], x[5 + 3 * i]];
    }
    f
}

pub fn wall_dim(w: usize) -> usize {
    3 + 6 * w
}

/// The state of the wall run's line after `beats` beats from the run's packet (G-WALL0): the bits of `(u, d)` per site.
pub fn wall_state(sp: &WallSpec, beats: usize) -> Vec<u64> {
    let n = n_of(sp.l);
    let va = omega_grad(sp.k0).1[sp.a] / 3.0;
    let dir: i32 = if va >= 0.0 { 1 } else { -1 };
    let start_c = if dir > 0 { sp.start as f64 } else { (sp.slab.0 + sp.slab.1) as f64 - sp.start as f64 };
    let (b, c) = ((sp.a + 1) % 3, (sp.a + 2) % 3);
    let mut kh = [0.0f64; 3];
    kh[b] = sp.k0[b] / 2.0;
    kh[c] = sp.k0[c] / 2.0;
    let mut line = Line::new(build_cfg(sp), kh);
    let (u, d) = packet_line(n, sp.a, sp.k0, sp.k0[sp.a], 1.0, sp.sigma_k, sp.l, 2.0 * start_c);
    set_state(&mut line, &u, &d);
    for _ in 0..beats {
        line.beat();
    }
    let mut v = Vec::with_capacity(4 * n);
    for y in 0..n {
        v.extend([line.u[y].0.to_bits(), line.u[y].1.to_bits(), line.d[y].0.to_bits(), line.d[y].1.to_bits()]);
    }
    v
}
