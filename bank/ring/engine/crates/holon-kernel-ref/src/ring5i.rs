//! The referee of S5i, the ring of copies (`engine/kernel/briefs/RING.md`, brief 35).
//!
//! `kernel_s5i.wasm` (`engine/kernel/src_s5i/9i_ring5.wat`) holds the same arithmetic in the same order, and the
//! gate plays [`script`] on it and reads the bits of [`pins`]. The ring is `P` copies of up to 1,200 rigid
//! molecules of three nuclei. A host lays each copy's forces from a pass of the law's module; this file holds the
//! springs between a molecule's copies, the mover, the bath, the readings of energy and push, and the part of the
//! count that `P` copies hold.
//!
//! A ring has at least three copies: [`Ring::i_open`] refuses fewer. [`Ring::i_one`] opens one copy without
//! springs and bath, the classical walk's own mover, and every reading of a ring refuses it.
//!
//! No function of the platform but the square root is called: the logarithm, the exponential and the sine are the
//! series below, so the module has the same bits.

pub const ACCEL: f64 = 100.0;
pub const K_B: f64 = 0.0083144626;
/// The electron masses in one mass unit, the count's own constant.
pub const ME: f64 = 1822.888486;
pub const PI: f64 = 3.141592653589793;
pub const LN2: f64 = 0.6931471805599453;
const SQRT2: f64 = 1.4142135623730951;
/// The two widths of a draw, 2^-31 and the square root of 2 over 2^32, each by a coin: a sum of four whole draws
/// less its mean, times one of them, has variance 1 and a Gaussian's fourth moment, 3.
const K2: f64 = f64::from_bits(0x3E00_0000_0000_0000);
const K1: f64 = f64::from_bits(0x3DF6_A09E_667F_3BCD);
/// Twice 2^32 - 1, the mean of a sum of four draws.
const MEAN4: f64 = 8589934590.0;
/// A molecule of 18.015 in g/cm3 times an angstrom cubed, the density's own convention.
pub const MASS: f64 = 18.015 * 1.66053907;
pub const MPA: f64 = 1660.53906717;
const TOL: f64 = 1e-12;
pub const NMAX: usize = 1200;
pub const PMAX: usize = 16;

/// The exponential by its own series: x = k ln 2 + r, fourteen terms in r, times 2^k. 0 under -700.
pub fn exp(x: f64) -> f64 {
    if x < -700.0 {
        return 0.0;
    }
    if x > 700.0 {
        return f64::INFINITY;
    }
    let k = (x / LN2).round_ties_even();
    let r = x - (k * LN2);
    let mut p = 1.0;
    for j in (1..=14).rev() {
        p = 1.0 + ((r * p) / j as f64);
    }
    p * f64::from_bits(((k as i64 + 1023) as u64) << 52)
}

/// The logarithm of a positive normal number by its own series in s = (m - 1)/(m + 1), twelve terms.
pub fn ln(x: f64) -> f64 {
    let bits = x.to_bits();
    let mut e = ((bits >> 52) & 0x7ff) as i64 - 1023;
    let mut m = f64::from_bits((bits & 0x000f_ffff_ffff_ffff) | 0x3ff0_0000_0000_0000);
    if m > SQRT2 {
        m = m * 0.5;
        e += 1;
    }
    let s = (m - 1.0) / (m + 1.0);
    let z = s * s;
    let mut q = 1.0 / 23.0;
    let mut d = 21;
    while d >= 3 {
        q = (1.0 / d as f64) + (z * q);
        d -= 2;
    }
    q = 1.0 + (z * q);
    ((e as f64) * LN2) + ((2.0 * s) * q)
}

/// The sine of y in 0 to pi/2 by its own series, twelve terms.
pub fn sin(y: f64) -> f64 {
    let z = y * y;
    let mut p = 1.0;
    for j in (1..=11).rev() {
        p = 1.0 - ((z * p) / ((2 * j) * (2 * j + 1)) as f64);
    }
    y * p
}

/// l_k = 4 P^2 sin^2(pi k / P), the square of the ring's k-th frequency over (kT/hbar)^2.
pub fn mode(k: i32, p: i32) -> f64 {
    let kk = if 2 * k > p { p - k } else { k };
    let pf = p as f64;
    let s = sin((PI * kk as f64) / pf);
    (((4.0 * pf) * pf) * s) * s
}

/// The count's part for `p` copies at x = hbar omega / kT, the springs' own sum: kind 0 the free energy over kT,
/// kind 1 the energy over kT. 0 for fewer than three copies.
pub fn i_part(x: f64, p: i32, kind: i32) -> f64 {
    if !(3..=PMAX as i32).contains(&p) || !(0..=1).contains(&kind) {
        return 0.0;
    }
    let x2 = x * x;
    let mut sum = 0.0;
    for k in 1..p {
        let l = mode(k, p);
        if kind == 0 {
            sum = sum + (0.5 * ln(1.0 + (x2 / l)));
        } else {
            sum = sum + (x2 / (l + x2));
        }
    }
    sum
}

/// The count's whole at x: kind 0 ln(sinh h / h), kind 1 h coth h - 1, h = x/2, in the count's own forms.
pub fn i_all(x: f64, kind: i32) -> f64 {
    if !(x > 1e-6) {
        return 0.0;
    }
    let h = 0.5 * x;
    let h2 = 2.0 * h;
    let e = exp(-h2);
    let d = 1.0 - e;
    match kind {
        0 => h + ln(d / h2),
        1 => ((h * (1.0 + e)) / d) - 1.0,
        _ => 0.0,
    }
}

fn dot(a: [f64; 3], b: [f64; 3]) -> f64 {
    ((a[0] * b[0]) + (a[1] * b[1])) + (a[2] * b[2])
}

fn cross(a: [f64; 3], b: [f64; 3]) -> [f64; 3] {
    [(a[1] * b[2]) - (a[2] * b[1]), (a[2] * b[0]) - (a[0] * b[2]), (a[0] * b[1]) - (a[1] * b[0])]
}

fn at(v: &[f64], j: usize) -> [f64; 3] {
    [v[j], v[j + 1], v[j + 2]]
}

/// The ring's state: the module's head and its regions.
#[derive(Clone)]
pub struct Ring {
    pub p: usize,
    pub n: usize,
    pub inner: usize,
    pub why: i32,
    pub refusals: i32,
    /// 0 nothing, 1 one copy, 2 a ring.
    pub open: i32,
    pub s: [u32; 4],
    pub steps: i32,
    pub hold: bool,
    pub lawed: bool,
    pub t: f64,
    pub dt: f64,
    pub di: f64,
    pub gamma: f64,
    pub mo: f64,
    pub mh: f64,
    pub oh: f64,
    pub hh: f64,
    pub hbar: f64,
    pub mu: f64,
    pub ko: f64,
    pub kh: f64,
    pub c1: f64,
    pub c2o: f64,
    pub c2h: f64,
    pub w2: f64,
    pub cs: f64,
    pub cc: f64,
    /// The part of the springs' constant that P copies lack, times P; and that part for the open ring.
    pub cg: f64,
    pub cp: f64,
    pub i1: f64,
    pub i2: f64,
    pub i3: f64,
    pub xg: f64,
    pub zo: f64,
    pub zh: f64,
    pub mt: f64,
    pub pf: f64,
    pub kt: f64,
    /// The inverse of the arms' own matrix, four numbers, and the inverse masses: the ring's travel.
    pub u: [f64; 4],
    pub wo: f64,
    pub wh: f64,
    pub r: Vec<Vec<f64>>,
    pub v: Vec<Vec<f64>>,
    pub f: Vec<Vec<f64>>,
    pub e: [f64; PMAX],
    pub ec: [f64; PMAX],
    pub w: Vec<f64>,
    pub a: Vec<f64>,
}

impl Default for Ring {
    fn default() -> Self {
        Self::new()
    }
}

impl Ring {
    pub fn new() -> Self {
        let z = || vec![vec![0.0; 9 * NMAX]; PMAX];
        Ring {
            p: 0, n: 0, inner: 0, why: 0, refusals: 0, open: 0, s: [0; 4], steps: 0, hold: false, lawed: false,
            t: 0.0, dt: 0.0, di: 0.0, gamma: 0.0, mo: 0.0, mh: 0.0, oh: 0.0, hh: 0.0, hbar: 0.0, mu: 0.0, ko: 0.0,
            kh: 0.0, c1: 0.0, c2o: 0.0, c2h: 0.0, w2: 0.0, cs: 0.0, cc: 0.0, cg: 0.0, cp: 0.0, i1: 0.0, i2: 0.0,
            i3: 0.0, xg: 0.0, zo: 0.0, zh: 0.0, mt: 0.0, pf: 0.0, kt: 0.0, u: [0.0; 4], wo: 0.0, wh: 0.0,
            r: z(), v: z(), f: z(), e: [0.0; PMAX], ec: [0.0; PMAX],
            w: vec![0.0; 9 * NMAX], a: vec![0.0; 9 * NMAX],
        }
    }

    fn refuse(&mut self, code: i32) -> i32 {
        self.why = code;
        self.refusals += 1;
        -1
    }

    fn mass(&self, site: usize) -> f64 {
        if site == 0 { self.mo } else { self.mh }
    }

    /// The law's numbers (RING.md B2): the masses, the arm, the hydrogens' distance, the units of energy and
    /// length. Sets hbar, the moments and the rigid molecule's constants: with A1 = 1/I1 + 1/I2 + 1/I3, A2 =
    /// I1/(I2 I3) + I2/(I3 I1) + I3/(I1 I2) and S = A1 - A2/2, cs = hbar^2 A1/8 (the springs' form, many copies),
    /// cc = -hbar^2 S/12 (the middle's form), cg = hbar^2 (A1 - A2/4)/2 (what P copies lack of cs, times P).
    /// Refused with 6 for a number that is
    /// not positive.
    pub fn i_law(&mut self, mo: f64, mh: f64, oh: f64, hh: f64, e: f64, l: f64) -> i32 {
        let good = |x: f64| x > 0.0 && x < f64::INFINITY;
        if !(good(mo) && good(mh) && good(oh) && good(hh) && good(e) && good(l) && hh < 2.0 * oh) {
            return self.refuse(6);
        }
        self.mo = mo;
        self.mh = mh;
        self.oh = oh;
        self.hh = hh;
        self.hbar = l * (e / (ACCEL * ME)).sqrt();
        let x = 0.5 * hh;
        let z = ((oh * oh) - (x * x)).sqrt();
        let mt = mo + (2.0 * mh);
        let c = ((2.0 * mh) * z) / mt;
        self.xg = x;
        self.zo = 0.0 - c;
        self.zh = z - c;
        self.mt = mt;
        let i1 = ((2.0 * mh) * (self.zh * self.zh)) + (mo * (self.zo * self.zo));
        let i3 = (2.0 * mh) * (x * x);
        let i2 = i1 + i3;
        let a1 = ((1.0 / i1) + (1.0 / i2)) + (1.0 / i3);
        let a2 = ((i1 / (i2 * i3)) + (i2 / (i3 * i1))) + (i3 / (i1 * i2));
        let s = a1 - (0.5 * a2);
        let hq = (self.hbar * self.hbar) * ACCEL;
        self.cs = (hq * a1) / 8.0;
        self.cc = 0.0 - ((hq * s) / 12.0);
        self.cg = (hq * (a1 - (0.25 * a2))) / 2.0;
        self.i1 = i1;
        self.i2 = i2;
        self.i3 = i3;
        // the arms' own matrix, 2 o_k . ds_k/dg_j at rest, [[a, b, e], [b, a, e], [e, e, f]], and its inverse
        let (p, h) = (oh * oh, hh * hh);
        self.wo = 1.0 / mo;
        self.wh = 1.0 / mh;
        let a = (2.0 * p) * (self.wo + self.wh);
        let b = (2.0 * (p - (0.5 * h))) * self.wo;
        let e = h * self.wh;
        let f = (4.0 * h) * self.wh;
        let w = (f * (a + b)) - ((2.0 * e) * e);
        let dn = (a - b) * w;
        self.u = [((a * f) - (e * e)) / dn, ((e * e) - (b * f)) / dn, (0.0 - e) / w, (a + b) / w];
        self.lawed = true;
        self.open = 0;
        0
    }

    pub fn next(&mut self) -> u32 {
        let s = &mut self.s;
        let r = s[0].wrapping_add(s[3]).rotate_left(7).wrapping_add(s[0]);
        let t = s[1] << 9;
        s[2] ^= s[0];
        s[3] ^= s[1];
        s[1] ^= s[2];
        s[0] ^= s[3];
        s[2] ^= t;
        s[3] = s[3].rotate_left(11);
        r
    }

    pub fn xi(&mut self) -> f64 {
        let a = self.next() as f64;
        let b = self.next() as f64;
        let c = self.next() as f64;
        let d = self.next() as f64;
        let wide = (self.next() >> 31) == 1;
        (((a + b) + (c + d)) - MEAN4) * (if wide { K2 } else { K1 })
    }

    fn clear(&mut self, p: usize, n: usize) {
        for s in 0..p {
            self.f[s][..9 * n].fill(0.0);
        }
        self.e = [0.0; PMAX];
        self.ec = [0.0; PMAX];
        self.steps = 0;
        self.hold = false;
        self.w2 = 0.0;
    }

    /// Opens a ring (RING.md B3). A ring has at least three copies.
    #[allow(clippy::too_many_arguments)]
    pub fn i_open(&mut self, p: i32, n: i32, t: f64, dt: f64, inner: i32, gamma: f64, seed: i32) -> i32 {
        if !(3..=PMAX as i32).contains(&p) {
            return self.refuse(1);
        }
        if !self.lawed {
            return self.refuse(2);
        }
        if !(1..=NMAX as i32).contains(&n) {
            return self.refuse(3);
        }
        let good = |x: f64| x > 0.0 && x < f64::INFINITY;
        if !(good(t) && good(dt) && good(gamma)) || !(2..=64).contains(&inner) || inner % 2 != 0 {
            return self.refuse(4);
        }
        self.p = p as usize;
        self.n = n as usize;
        self.inner = inner as usize;
        self.t = t;
        self.dt = dt;
        self.gamma = gamma;
        self.di = dt / inner as f64;
        self.pf = p as f64;
        self.mu = self.pf;
        self.kt = K_B * t;
        self.cp = self.cg / self.pf;
        let wp = (self.pf * self.kt) / self.hbar;
        self.ko = (self.mo * (wp * wp)) / ACCEL;
        self.kh = (self.mh * (wp * wp)) / ACCEL;
        self.c1 = exp(0.0 - (gamma * dt));
        let hot = (K_B * (self.pf * t)) * ACCEL;
        let keep = 1.0 - (self.c1 * self.c1);
        self.c2o = ((keep * hot) / (self.mu * self.mo)).sqrt();
        self.c2h = ((keep * hot) / (self.mu * self.mh)).sqrt();
        self.s = [seed as u32, 0x9E37_79B9, 0x1234_5678, 0x9ABC_DEF1];
        for _ in 0..16 {
            self.next();
        }
        self.clear(self.p, self.n);
        self.open = 2;
        let d = [(hot / (self.mu * self.mo)).sqrt(), (hot / (self.mu * self.mh)).sqrt()];
        for s in 0..self.p {
            for j in 0..9 * self.n {
                let x = self.xi();
                self.v[s][j] = d[usize::from(j % 9 >= 3)] * x;
            }
        }
        0
    }

    /// Opens one copy without springs and bath: the classical walk's own mover, for the test of bits alone.
    pub fn i_one(&mut self, n: i32, dt: f64) -> i32 {
        if !self.lawed {
            return self.refuse(2);
        }
        if !(1..=NMAX as i32).contains(&n) {
            return self.refuse(3);
        }
        if !(dt > 0.0 && dt < f64::INFINITY) {
            return self.refuse(4);
        }
        self.p = 1;
        self.n = n as usize;
        self.inner = 1;
        self.t = 0.0;
        self.dt = dt;
        self.di = dt;
        self.gamma = 0.0;
        self.pf = 1.0;
        self.mu = 1.0;
        self.kt = 0.0;
        self.cp = 0.0;
        self.clear(1, self.n);
        self.v[0][..9 * self.n].fill(0.0);
        self.open = 1;
        0
    }

    pub fn i_hold(&mut self, on: i32) {
        self.hold = on != 0;
    }

    /// The kick by the pass's force: v + ((f a) dt), a = ACCEL / (mu m).
    pub fn kick(&mut self) {
        let a = [ACCEL / (self.mu * self.mo), ACCEL / (self.mu * self.mh)];
        for s in 0..self.p {
            for j in 0..9 * self.n {
                self.v[s][j] = self.v[s][j] + ((self.f[s][j] * a[usize::from(j % 9 >= 3)]) * self.dt);
            }
        }
    }

    /// The springs' kick over t: the pull on a nucleus is k ((next + last) - 2 r).
    pub fn skick(&mut self, t: f64) {
        let a = [ACCEL / (self.mu * self.mo), ACCEL / (self.mu * self.mh)];
        let k = [self.ko, self.kh];
        for s in 0..self.p {
            let (up, dn) = ((s + 1) % self.p, (s + self.p - 1) % self.p);
            for j in 0..9 * self.n {
                let q = usize::from(j % 9 >= 3);
                let g = k[q] * ((self.r[up][j] + self.r[dn][j]) - (2.0 * self.r[s][j]));
                self.v[s][j] = self.v[s][j] + ((g * a[q]) * t);
            }
        }
    }

    /// S5's travel of one molecule of one copy over t: the places move, the arms are held, v = (p - old) / t.
    pub fn travel_one(&mut self, s: usize, i: usize, t: f64) {
        let o = 9 * i;
        let mut q = [0.0; 9];
        q.copy_from_slice(&self.r[s][o..o + 9]);
        let (oh2, hh2) = (self.oh * self.oh, self.hh * self.hh);
        let cons = [(0usize, 1usize, oh2), (0, 2, oh2), (1, 2, hh2)];
        let r = &mut self.r[s];
        for j in 0..9 {
            r[o + j] = q[j] + (self.v[s][o + j] * t);
        }
        for _ in 0..200 {
            let mut worst: f64 = 0.0;
            for &(a, b, d2) in &cons {
                let (pa, pb) = (o + 3 * a, o + 3 * b);
                let (ma, mb) = (if a == 0 { self.mo } else { self.mh }, self.mh);
                let sv = [r[pa] - r[pb], r[pa + 1] - r[pb + 1], r[pa + 2] - r[pb + 2]];
                let rv = [q[3 * a] - q[3 * b], q[3 * a + 1] - q[3 * b + 1], q[3 * a + 2] - q[3 * b + 2]];
                let diff = d2 - dot(sv, sv);
                let g = diff / ((2.0 * dot(sv, rv)) * ((1.0 / ma) + (1.0 / mb)));
                for x in 0..3 {
                    r[pa + x] = r[pa + x] + ((g * rv[x]) / ma);
                    r[pb + x] = r[pb + x] - ((g * rv[x]) / mb);
                }
                let off = (diff / d2).abs();
                if off > worst {
                    worst = off;
                }
            }
            if worst < TOL {
                break;
            }
        }
        for j in 0..9 {
            self.v[s][o + j] = (r[o + j] - q[j]) / t;
        }
    }

    /// The ring's travel of one molecule of one copy over t: the same places as S5's travel within its bound, by
    /// steps of the arms' own matrix at rest in the place of sweeps. With o the old arms and s the new, f_k = d_k^2 -
    /// s_k.s_k; the steps are g = U f; O gains ((g1 o1) + (g2 o2)) wo, the first H ((g3 o3) - (g1 o1)) wh, the
    /// second loses ((g2 o2) + (g3 o3)) wh. Up to 50 steps, until every |f_k / d_k^2| is under 1e-12.
    pub fn glide_one(&mut self, s: usize, i: usize, t: f64) {
        let o = 9 * i;
        let it = 1.0 / t;
        let (oh2, hh2) = (self.oh * self.oh, self.hh * self.hh);
        let (ioh, ihh) = (1.0 / oh2, 1.0 / hh2);
        let [u11, u12, u13, u33] = self.u;
        let (wo, wh) = (self.wo, self.wh);
        let mut q = [0.0; 9];
        q.copy_from_slice(&self.r[s][o..o + 9]);
        let r = &mut self.r[s];
        for j in 0..9 {
            r[o + j] = q[j] + (self.v[s][o + j] * t);
        }
        let o1 = [q[0] - q[3], q[1] - q[4], q[2] - q[5]];
        let o2 = [q[0] - q[6], q[1] - q[7], q[2] - q[8]];
        let o3 = [q[3] - q[6], q[4] - q[7], q[5] - q[8]];
        for _ in 0..50 {
            let s1 = [r[o] - r[o + 3], r[o + 1] - r[o + 4], r[o + 2] - r[o + 5]];
            let s2 = [r[o] - r[o + 6], r[o + 1] - r[o + 7], r[o + 2] - r[o + 8]];
            let s3 = [r[o + 3] - r[o + 6], r[o + 4] - r[o + 7], r[o + 5] - r[o + 8]];
            let f1 = oh2 - dot(s1, s1);
            let f2 = oh2 - dot(s2, s2);
            let f3 = hh2 - dot(s3, s3);
            let mut worst: f64 = 0.0;
            for off in [(f1 * ioh).abs(), (f2 * ioh).abs(), (f3 * ihh).abs()] {
                if off > worst {
                    worst = off;
                }
            }
            if worst < TOL {
                break;
            }
            let g1 = ((u11 * f1) + (u12 * f2)) + (u13 * f3);
            let g2 = ((u12 * f1) + (u11 * f2)) + (u13 * f3);
            let g3 = (u13 * (f1 + f2)) + (u33 * f3);
            for x in 0..3 {
                let (a1, a2, a3) = (g1 * o1[x], g2 * o2[x], g3 * o3[x]);
                r[o + x] = r[o + x] + ((a1 + a2) * wo);
                r[o + 3 + x] = r[o + 3 + x] + ((a3 - a1) * wh);
                r[o + 6 + x] = r[o + 6 + x] - ((a2 + a3) * wh);
            }
        }
        for j in 0..9 {
            self.v[s][o + j] = (r[o + j] - q[j]) * it;
        }
    }

    /// The travel over t of every molecule of every copy: S5's own for one copy, the ring's own for a ring.
    fn travel(&mut self, t: f64) {
        for s in 0..self.p {
            for i in 0..self.n {
                if self.open == 1 {
                    self.travel_one(s, i, t);
                } else {
                    self.glide_one(s, i, t);
                }
            }
        }
    }

    fn bath(&mut self) {
        let c2 = [self.c2o, self.c2h];
        for s in 0..self.p {
            for j in 0..9 * self.n {
                let x = self.xi();
                self.v[s][j] = (self.c1 * self.v[s][j]) + (c2[usize::from(j % 9 >= 3)] * x);
            }
        }
    }

    fn half(&mut self) {
        let hd = 0.5 * self.di;
        self.travel(hd);
        for _ in 1..self.inner / 2 {
            self.skick(self.di);
            self.travel(self.di);
        }
        self.skick(self.di);
        self.travel(hd);
    }

    fn drift_off(&mut self) {
        let all = (self.pf * self.n as f64) * self.mt;
        for x in 0..3 {
            let mut p = 0.0;
            for s in 0..self.p {
                for i in 0..self.n {
                    for k in 0..3 {
                        p = p + (self.mass(k) * self.v[s][9 * i + 3 * k + x]);
                    }
                }
            }
            let vc = p / all;
            for s in 0..self.p {
                for i in 0..self.n {
                    for k in 0..3 {
                        let j = 9 * i + 3 * k + x;
                        self.v[s][j] = self.v[s][j] - vc;
                    }
                }
            }
        }
    }

    /// One step (RING.md B4). Refused with 5 before a start.
    pub fn i_move(&mut self) -> i32 {
        if self.open == 0 {
            return self.refuse(5);
        }
        self.kick();
        if self.open == 1 {
            self.travel(self.dt);
        } else {
            self.half();
            self.bath();
            self.half();
            if self.hold {
                self.drift_off();
            }
        }
        self.steps += 1;
        0
    }

    /// Every copy at rest on a grid of `a` angstroms, and the seats of a known spring.
    pub fn i_seat(&mut self, a: f64) -> i32 {
        if self.open == 0 {
            return self.refuse(5);
        }
        if !(a > 0.0 && a < f64::INFINITY) {
            return self.refuse(4);
        }
        for i in 0..self.n {
            let c = [a * (i % 16) as f64, a * ((i / 16) % 16) as f64, a * (i / 256) as f64];
            let o = 9 * i;
            let (xg, zo, zh) = (self.xg, self.zo, self.zh);
            let seat = [c[0], c[1], c[2] + zo, c[0] + xg, c[1], c[2] + zh, c[0] - xg, c[1], c[2] + zh];
            self.a[o..o + 9].copy_from_slice(&seat);
            for s in 0..self.p {
                self.r[s][o..o + 9].copy_from_slice(&seat);
            }
        }
        0
    }

    /// A known spring: each nucleus held to its seat by m w2 / ACCEL. 0 is a free molecule.
    pub fn i_well(&mut self, w2: f64) -> i32 {
        if self.open == 0 {
            return self.refuse(5);
        }
        if !(w2 >= 0.0 && w2 < f64::INFINITY) {
            return self.refuse(4);
        }
        self.w2 = w2;
        0
    }

    /// The known spring's forces and energies of every copy, in the pass's place.
    pub fn i_field(&mut self) {
        let kc = (self.mt * self.w2) / ACCEL;
        for s in 0..self.p {
            let (mut e, mut ec) = (0.0, 0.0);
            for i in 0..self.n {
                let o = 9 * i;
                let mut dc = [0.0; 3];
                let mut ds = [[0.0; 3]; 3];
                for k in 0..3 {
                    let kw = (self.mass(k) * self.w2) / ACCEL;
                    let d = [
                        self.r[s][o + 3 * k] - self.a[o + 3 * k],
                        self.r[s][o + 3 * k + 1] - self.a[o + 3 * k + 1],
                        self.r[s][o + 3 * k + 2] - self.a[o + 3 * k + 2],
                    ];
                    for x in 0..3 {
                        self.f[s][o + 3 * k + x] = 0.0 - (kw * d[x]);
                    }
                    e = e + ((0.5 * kw) * dot(d, d));
                    ds[k] = d;
                }
                for x in 0..3 {
                    dc[x] = (((self.mo * ds[0][x]) + (self.mh * ds[1][x])) + (self.mh * ds[2][x])) / self.mt;
                }
                ec = ec + ((0.5 * kc) * dot(dc, dc));
            }
            self.e[s] = e;
            self.ec[s] = ec;
        }
    }

    /// `n` steps under the known spring. Refused with 5 unless a ring is open.
    pub fn i_walk(&mut self, n: i32) -> i32 {
        if self.open != 2 {
            return self.refuse(5);
        }
        for _ in 0..n {
            self.i_move();
            self.i_field();
        }
        0
    }

    pub fn springs(&self) -> f64 {
        let k = [self.ko, self.kh];
        let mut sum = 0.0;
        for s in 0..self.p {
            let up = (s + 1) % self.p;
            for j in 0..9 * self.n {
                let d = self.r[s][j] - self.r[up][j];
                sum = sum + ((0.5 * k[usize::from(j % 9 >= 3)]) * (d * d));
            }
        }
        sum / (self.pf * self.n as f64)
    }

    /// The sums read by the middle of the ring: the centres' pull, the twist, the centres' spread, the hydrogens'.
    pub fn mid(&self) -> [f64; 4] {
        let (mut ac, mut at_, mut sc, mut sh) = (0.0, 0.0, 0.0, 0.0);
        let p = self.p;
        let mut cen = [[0.0; 3]; PMAX];
        let mut fr = [[[0.0; 3]; 3]; PMAX];
        for i in 0..self.n {
            let o = 9 * i;
            let mut rm = [0.0; 3];
            let mut xm = [0.0; 3];
            let mut zm = [0.0; 3];
            for s in 0..p {
                let (ro, r1, r2) = (at(&self.r[s], o), at(&self.r[s], o + 3), at(&self.r[s], o + 6));
                let mut x = [0.0; 3];
                let mut z = [0.0; 3];
                for q in 0..3 {
                    cen[s][q] = (((self.mo * ro[q]) + (self.mh * r1[q])) + (self.mh * r2[q])) / self.mt;
                    rm[q] = rm[q] + cen[s][q];
                    x[q] = r1[q] - r2[q];
                    z[q] = ((r1[q] + r2[q]) * 0.5) - ro[q];
                }
                let (nx, nz) = (dot(x, x).sqrt(), dot(z, z).sqrt());
                for q in 0..3 {
                    x[q] = x[q] / nx;
                    z[q] = z[q] / nz;
                    xm[q] = xm[q] + x[q];
                    zm[q] = zm[q] + z[q];
                }
                fr[s] = [x, cross(z, x), z];
            }
            let nx = dot(xm, xm).sqrt();
            let mut xb = [0.0; 3];
            for q in 0..3 {
                rm[q] = rm[q] / self.pf;
                xb[q] = xm[q] / nx;
            }
            let t = dot(zm, xb);
            let mut zb = [0.0; 3];
            for q in 0..3 {
                zb[q] = zm[q] - (t * xb[q]);
            }
            let nz = dot(zb, zb).sqrt();
            for q in 0..3 {
                zb[q] = zb[q] / nz;
            }
            let yb = cross(zb, xb);
            for s in 0..p {
                let (c0, c1, c2) = (cross(xb, fr[s][0]), cross(yb, fr[s][1]), cross(zb, fr[s][2]));
                let mut v = [0.0; 3];
                for q in 0..3 {
                    v[q] = 0.5 * ((c0[q] + c1[q]) + c2[q]);
                }
                let w = dot(v, v);
                let grow = (1.0 + (w / 6.0)) + ((3.0 * (w * w)) / 40.0);
                let th = [v[0] * grow, v[1] * grow, v[2] * grow];
                let mut ft = [0.0; 3];
                let mut tau = [0.0; 3];
                for k in 0..3 {
                    let (rk, fk) = (at(&self.r[s], o + 3 * k), at(&self.f[s], o + 3 * k));
                    let d = [rk[0] - cen[s][0], rk[1] - cen[s][1], rk[2] - cen[s][2]];
                    let c = cross(d, fk);
                    for q in 0..3 {
                        ft[q] = ft[q] + fk[q];
                        tau[q] = tau[q] + c[q];
                    }
                }
                let dr = [cen[s][0] - rm[0], cen[s][1] - rm[1], cen[s][2] - rm[2]];
                ac = ac + dot(ft, dr);
                at_ = at_ + dot(tau, th);
                sc = sc + dot(dr, dr);
            }
            for h in 1..3 {
                let mut m = [0.0; 3];
                for s in 0..p {
                    for q in 0..3 {
                        m[q] = m[q] + self.r[s][o + 3 * h + q];
                    }
                }
                for q in 0..3 {
                    m[q] = m[q] / self.pf;
                }
                for s in 0..p {
                    let rk = at(&self.r[s], o + 3 * h);
                    let d = [rk[0] - m[0], rk[1] - m[1], rk[2] - m[2]];
                    sh = sh + dot(d, d);
                }
            }
        }
        [ac, at_, sc, sh]
    }

    /// The readings of a ring, a molecule (RING.md B7). 0 unless a ring is open.
    pub fn i_read(&self, k: i32) -> f64 {
        if self.open != 2 {
            return 0.0;
        }
        let nf = self.n as f64;
        let pn = self.pf * nf;
        match k {
            0 | 5 => {
                let v = if k == 0 { &self.e } else { &self.ec };
                let mut sum = 0.0;
                for s in 0..self.p {
                    sum = sum + v[s];
                }
                sum / pn
            }
            2 => self.springs(),
            3 => (((3.0 * self.pf) * self.kt) - self.springs()) + (self.cs - self.cp),
            1 | 4 | 6 | 7 => {
                let m = self.mid();
                match k {
                    1 => ((3.0 * self.kt) - ((m[0] + m[1]) / (2.0 * pn))) + self.cc,
                    4 => (1.5 * self.kt) - (m[0] / (2.0 * pn)),
                    6 => m[2] / pn,
                    _ => m[3] / (2.0 * pn),
                }
            }
            8 => {
                let mut sum = 0.0;
                for s in 0..self.p {
                    for i in 0..self.n {
                        for q in 0..3 {
                            let v = at(&self.v[s], 9 * i + 3 * q);
                            sum = sum + (self.mass(q) * dot(v, v));
                        }
                    }
                }
                (((self.mu * sum) / ACCEL) / (((6.0 * nf) * self.pf) * K_B)) / self.pf
            }
            _ => 0.0,
        }
    }

    /// Copy `s` moved for the push: x and y of every nucleus plus k times the oxygens' mean place over the copies.
    /// 1 when laid in `w`, 0 when refused.
    pub fn i_spread(&mut self, s: i32, k: f64) -> i32 {
        if self.open != 2 || s < 0 || s as usize >= self.p {
            return 0;
        }
        let s = s as usize;
        for i in 0..self.n {
            let o = 9 * i;
            for x in 0..3 {
                let mut shift = 0.0;
                if x < 2 {
                    let mut mid = 0.0;
                    for c in 0..self.p {
                        mid = mid + self.r[c][o + x];
                    }
                    shift = k * (mid / self.pf);
                }
                for j in 0..3 {
                    self.w[o + 3 * j + x] = self.r[s][o + 3 * j + x] + shift;
                }
            }
        }
        1
    }

    /// The push on the sides, MPa, from the mean potentials a molecule a copy at the sides times 1 + k and 1 - k.
    pub fn i_push(&self, ep: f64, em: f64, k: f64, rho: f64) -> f64 {
        (((2.0 * self.kt) - ((ep - em) / (2.0 * k))) / (2.0 * (MASS / rho))) * MPA
    }

    /// A free molecule's springs over the copies, the closed form through hbar^2: 3 (P - 1) kT and the rigid
    /// molecule's part, (cs - cc) - cg/P.
    pub fn i_free(&self) -> f64 {
        if self.open != 2 {
            return 0.0;
        }
        ((3.0 * (self.pf - 1.0)) * self.kt) + ((self.cs - self.cc) - self.cp)
    }

    pub fn i_const(&self, k: i32) -> f64 {
        match k {
            0 => self.hbar,
            1 => self.ko,
            2 => self.kh,
            3 => self.cs,
            4 => self.cc,
            5 => self.i1,
            6 => self.i2,
            7 => self.i3,
            8 => self.mu,
            9 => self.c1,
            10 => self.c2o,
            11 => self.c2h,
            12 => self.di,
            13 => self.cp,
            _ => 0.0,
        }
    }

    /// FNV-1a over the generator's four words, the steps, and each copy's places and velocities in turn.
    pub fn i_digest(&self) -> i64 {
        let mut h: u64 = 0xcbf2_9ce4_8422_2325;
        let mut eat = |b: &[u8]| {
            for &x in b {
                h ^= x as u64;
                h = h.wrapping_mul(0x0000_0100_0000_01b3);
            }
        };
        for w in self.s {
            eat(&w.to_le_bytes());
        }
        eat(&self.steps.to_le_bytes());
        for s in 0..self.p {
            for j in 0..9 * self.n {
                eat(&self.r[s][j].to_le_bytes());
            }
            for j in 0..9 * self.n {
                eat(&self.v[s][j].to_le_bytes());
            }
        }
        h as i64
    }
}

/// An argument of a call of the script: a whole number or a real.
#[derive(Clone, Copy, Debug, PartialEq)]
pub enum Arg {
    I(i32),
    F(f64),
}

/// What a call gives: nothing, a whole number, a real by its bits, a long by its bits.
#[derive(Clone, Copy, Debug, PartialEq)]
pub enum Ret {
    None,
    I(i32),
    F(f64),
    L(i64),
}

pub type Call = (&'static str, Vec<Arg>);

fn ai(a: &[Arg], k: usize) -> i32 {
    match a[k] {
        Arg::I(v) => v,
        Arg::F(v) => v as i32,
    }
}

fn af(a: &[Arg], k: usize) -> f64 {
    match a[k] {
        Arg::F(v) => v,
        Arg::I(v) => v as f64,
    }
}

impl Ring {
    fn region(&mut self, which: i32, s: usize) -> &mut [f64] {
        match which {
            0 => &mut self.r[s][..],
            1 => &mut self.v[s][..],
            2 => &mut self.f[s][..],
            3 => &mut self.e[..],
            _ => &mut self.w[..],
        }
    }

    /// One call of the script. `poke` and `peek` write and read a real of a region: 0 places, 1 velocities, 2
    /// forces of a copy, 3 the copies' potentials, 4 the copy laid for the push.
    pub fn call(&mut self, c: &Call) -> Ret {
        let a = &c.1;
        match c.0 {
            "i_law" => Ret::I(self.i_law(af(a, 0), af(a, 1), af(a, 2), af(a, 3), af(a, 4), af(a, 5))),
            "i_open" => Ret::I(self.i_open(ai(a, 0), ai(a, 1), af(a, 2), af(a, 3), ai(a, 4), af(a, 5), ai(a, 6))),
            "i_one" => Ret::I(self.i_one(ai(a, 0), af(a, 1))),
            "i_hold" => {
                self.i_hold(ai(a, 0));
                Ret::None
            }
            "i_move" => Ret::I(self.i_move()),
            "i_seat" => Ret::I(self.i_seat(af(a, 0))),
            "i_well" => Ret::I(self.i_well(af(a, 0))),
            "i_field" => {
                self.i_field();
                Ret::None
            }
            "i_walk" => Ret::I(self.i_walk(ai(a, 0))),
            "i_read" => Ret::F(self.i_read(ai(a, 0))),
            "i_spread" => Ret::I(self.i_spread(ai(a, 0), af(a, 1))),
            "i_push" => Ret::F(self.i_push(af(a, 0), af(a, 1), af(a, 2), af(a, 3))),
            "i_free" => Ret::F(self.i_free()),
            "i_const" => Ret::F(self.i_const(ai(a, 0))),
            "i_part" => Ret::F(i_part(af(a, 0), ai(a, 1), ai(a, 2))),
            "i_all" => Ret::F(i_all(af(a, 0), ai(a, 1))),
            "i_why" => Ret::I(self.why),
            "i_refusals" => Ret::I(self.refusals),
            "i_steps" => Ret::I(self.steps),
            "i_digest" => Ret::L(self.i_digest()),
            "poke" => {
                let (w, s, j, v) = (ai(a, 0), ai(a, 1) as usize, ai(a, 2) as usize, af(a, 3));
                self.region(w, s)[j] = v;
                Ret::None
            }
            "peek" => {
                let (w, s, j) = (ai(a, 0), ai(a, 1) as usize, ai(a, 2) as usize);
                Ret::F(self.region(w, s)[j])
            }
            other => panic!("no call {other}"),
        }
    }
}

/// The script of the pins: refusals, a ring of four in a known spring, a free ring of three, a ring of sixteen,
/// one copy, and the count's parts.
pub fn script() -> Vec<Call> {
    use Arg::{F, I};
    let mut c: Vec<Call> = Vec::new();
    let mut add = |name: &'static str, args: Vec<Arg>| c.push((name, args));
    let open = |p: i32, n: i32, t: f64, inner: i32, g: f64, seed: i32| {
        vec![I(p), I(n), F(t), F(0.005), I(inner), F(g), I(seed)]
    };
    add("i_move", vec![]);
    add("i_why", vec![]);
    add("i_open", open(4, 8, 240.0, 4, 2.0, 1));
    add("i_why", vec![]);
    add("i_law", vec![F(15.9994), F(1.008), F(0.0), F(1.5139), F(2625.4996), F(0.529177)]);
    add("i_why", vec![]);
    add("i_law", vec![F(15.9994), F(1.008), F(0.9572), F(1.5139), F(2625.4996), F(0.529177)]);
    for k in 0..8 {
        add("i_const", vec![I(k)]);
    }
    for p in [2, 1, 0, 17] {
        add("i_open", open(p, 8, 240.0, 4, 2.0, 1));
        add("i_why", vec![]);
    }
    add("i_open", open(3, 0, 240.0, 4, 2.0, 1));
    add("i_why", vec![]);
    add("i_open", open(3, 8, -1.0, 4, 2.0, 1));
    add("i_why", vec![]);
    add("i_open", open(3, 8, 240.0, 3, 2.0, 1));
    add("i_why", vec![]);
    add("i_refusals", vec![]);
    // a ring of four in a known spring
    add("i_open", open(4, 8, 240.0, 4, 2.0, 7));
    for k in 8..14 {
        add("i_const", vec![I(k)]);
    }
    add("i_digest", vec![]);
    add("i_seat", vec![F(6.0)]);
    add("i_well", vec![F(1.0e4)]);
    add("i_field", vec![]);
    add("i_walk", vec![I(40)]);
    add("i_digest", vec![]);
    for k in 0..10 {
        add("i_read", vec![I(k)]);
    }
    add("i_free", vec![]);
    add("i_spread", vec![I(1), F(0.002)]);
    for j in [0, 1, 2, 12, 70] {
        add("peek", vec![I(4), I(0), I(j)]);
    }
    add("i_spread", vec![I(4), F(0.002)]);
    add("i_push", vec![F(-55.1), F(-55.3), F(0.002), F(0.93)]);
    for j in [0, 5, 71] {
        add("peek", vec![I(2), I(3), I(j)]);
    }
    add("i_hold", vec![I(1)]);
    add("i_walk", vec![I(10)]);
    add("i_digest", vec![]);
    add("i_read", vec![I(1)]);
    add("i_read", vec![I(8)]);
    add("i_steps", vec![]);
    // a free ring of three
    add("i_open", open(3, 5, 300.0, 4, 20.0, 11));
    add("i_seat", vec![F(5.0)]);
    add("i_walk", vec![I(30)]);
    add("i_digest", vec![]);
    add("i_read", vec![I(2)]);
    add("i_read", vec![I(3)]);
    add("i_read", vec![I(1)]);
    add("i_free", vec![]);
    // a ring of sixteen, eight inner steps
    add("i_open", open(16, 3, 300.0, 8, 5.0, 3));
    add("i_seat", vec![F(7.0)]);
    add("i_well", vec![F(4.0e4)]);
    add("i_walk", vec![I(20)]);
    add("i_digest", vec![]);
    for k in [0, 1, 4, 5, 6, 7] {
        add("i_read", vec![I(k)]);
    }
    // one copy
    add("i_one", vec![I(4), F(0.005)]);
    add("i_seat", vec![F(4.0)]);
    for (j, v) in [(0, 1.5), (4, -2.25), (8, 0.75), (13, 3.0), (20, -1.0), (35, 2.0)] {
        add("poke", vec![I(1), I(0), I(j), F(v)]);
    }
    add("i_well", vec![F(2.0e4)]);
    add("i_walk", vec![I(1)]);
    add("i_why", vec![]);
    for _ in 0..6 {
        add("i_field", vec![]);
        add("i_move", vec![]);
    }
    add("i_digest", vec![]);
    add("i_read", vec![I(0)]);
    add("i_read", vec![I(2)]);
    for j in [0, 4, 8, 13, 35] {
        add("peek", vec![I(0), I(0), I(j)]);
        add("peek", vec![I(1), I(0), I(j)]);
    }
    add("i_steps", vec![]);
    // the count's parts
    for x in [0.5, 1.0, 3.0, 5.0, 12.0] {
        for p in [3, 4, 8, 16] {
            add("i_part", vec![F(x), I(p), I(0)]);
            add("i_part", vec![F(x), I(p), I(1)]);
        }
        add("i_all", vec![F(x), I(0)]);
        add("i_all", vec![F(x), I(1)]);
    }
    add("i_all", vec![F(1.0e-7), I(0)]);
    add("i_all", vec![F(40.0), I(1)]);
    add("i_part", vec![F(1.0), I(2), I(0)]);
    add("i_part", vec![F(1.0), I(4), I(2)]);
    c
}

fn arg_text(a: &Arg) -> String {
    match a {
        Arg::I(v) => v.to_string(),
        Arg::F(v) => format!("\"0x{:016x}\"", v.to_bits()),
    }
}

fn ret_text(r: &Ret) -> String {
    match r {
        Ret::None => "null".to_string(),
        Ret::I(v) => v.to_string(),
        Ret::F(v) => format!("\"0x{:016x}\"", v.to_bits()),
        Ret::L(v) => format!("\"0x{:016x}\"", *v as u64),
    }
}

/// The script run on a fresh ring: each call's result.
pub fn play() -> Vec<Ret> {
    let mut ring = Ring::new();
    script().iter().map(|c| ring.call(c)).collect()
}

/// `pins5i.json`: the script's calls and each call's bits. A real stands as the hexadecimal of its bits.
pub fn pins() -> String {
    let calls = script();
    let rets = play();
    let mut out = String::from("{\n\"tier\":\"S5i\",\n\"brief\":\"engine/kernel/briefs/RING.md\",\n\"calls\":[\n");
    for (k, (c, r)) in calls.iter().zip(&rets).enumerate() {
        let args: Vec<String> = c.1.iter().map(arg_text).collect();
        out.push_str(&format!("[\"{}\",[{}],{}]", c.0, args.join(","), ret_text(r)));
        out.push_str(if k + 1 < calls.len() { ",\n" } else { "\n" });
    }
    out.push_str("]\n}\n");
    out
}
