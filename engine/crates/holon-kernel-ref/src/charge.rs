//! Tier Q1's referee: charge on the links of the walk (`engine/kernel/briefs/CHARGE.md` part 4, Q2 to Q8).
//!
//! S1's whole-number walk (`exact3.rs`) with a whole number of quarter turns on every link and a ledger of
//! charge beside it. Up to sixteen fields walk in one link field. A sub-step turns the part that crosses a
//! link by `i^(n3 * k)`, with `n3` the field's charge in thirds and `k` the link's quarter turns, and takes
//! what crossed off that link's own field `E`. The Gauss residual, `div E` minus the charge, is 0 at every
//! site after every sub-step taken (`LinkField.gauss_kept`, `LinkLedger.gauss_kept_scaled`).
//!
//! The values are carried without the halving of axes 0 and 1, as `exact3.rs` carries them: a stored number
//! is the amplitude times `2^W`, `W` the count of halving sub-steps, and the ledger is multiplied by 4 with
//! them. Everything here is in checked `i64` on vectors of its own, so a passed bound is a panic, and the
//! residual is in `i128`. The kernel (`src_q1/q1_charge.wat`) holds the values in `i32` and the ledger in
//! `i64`; it must give these bits after every call.
//!
//! Axes in calls are `0, 1, 2` for `SPEC_S1.md`'s axes `1, 2, 3`. Site `(x, y, z)` has index `x + L (y + L z)`.

use holon_unify::splitmix;

/// The three frames of the beat, each five sub-steps `(axis, hop)` (`StraightLine.frame`).
pub const FRAMES: [[(i32, i32); 5]; 3] = [
    [(0, 1), (1, 1), (2, 2), (1, 1), (0, 1)],
    [(1, 1), (2, 1), (0, 2), (2, 1), (1, 1)],
    [(2, 1), (0, 1), (1, 2), (0, 1), (2, 1)],
];

/// The sixteen's charges in thirds, `q6 / 2` (`WordCurrent.q6_table`).
pub const N3_SIXTEEN: [i32; 16] = [-3, -2, -2, -1, -2, -1, -1, 0, 0, 1, 1, 2, 1, 2, 2, 3];

/// The states the `+` hand holds (`WordCurrent.each_hand_neutral`).
pub const PLUS: [usize; 4] = [0, 7, 8, 15];

/// `W` may not pass this: the values are `i32` in the kernel and the ledger's unit is `4^W`.
pub const W_MAX: u32 = 28;

/// `i^e (re, im)` for `e` in `0..4`.
pub fn rot(e: i64, re: i64, im: i64) -> (i64, i64) {
    match e & 3 {
        0 => (re, im),
        1 => (-im, re),
        2 => (-re, -im),
        _ => (im, -re),
    }
}

fn fnv(h: &mut u64, bytes: &[u8]) {
    for &b in bytes {
        *h = (*h ^ b as u64).wrapping_mul(0x0000_0100_0000_01b3);
    }
}
const FNV0: u64 = 0xcbf2_9ce4_8422_2325;

fn i32_of(v: i64) -> i32 {
    i32::try_from(v).expect("a value past i32: the tier's bound was passed")
}

pub struct Charge {
    pub l: usize,
    pub n: usize,
    /// The halving sub-steps taken.
    pub w: u32,
    /// The count of sites with a residual, as last formed.
    pub res: u32,
    /// `sum |n3|` over the fields laid.
    pub c: i64,
    pub subs: u32,
    /// The calls refused since the last reset that was done.
    pub refs: u32,
    pub last: i32,
    pub emax: i64,
    pub n3: [i32; 16],
    pub on: [bool; 16],
    /// `x[s][site] = [u_re, u_im, d_re, d_im]`; empty for a field not laid.
    pub x: Vec<Vec<[i64; 4]>>,
    /// `k[a][site]`: the link from the site to its neighbour up axis `a`, in quarter turns.
    pub k: [Vec<i32>; 3],
    /// `e[a][site]`: the same link's field.
    pub e: [Vec<i64>; 3],
}

impl Default for Charge {
    fn default() -> Self {
        Self::new()
    }
}

impl Charge {
    pub fn new() -> Self {
        let mut q = Charge {
            l: 0, n: 0, w: 0, res: 0, c: 0, subs: 0, refs: 0, last: 0, emax: 0,
            n3: [0; 16], on: [false; 16], x: Vec::new(), k: Default::default(), e: Default::default(),
        };
        q.zero(0);
        q
    }

    fn zero(&mut self, l: usize) {
        let n = l * l * l;
        self.l = l;
        self.n = n;
        self.w = 0;
        self.res = 0;
        self.c = 0;
        self.subs = 0;
        self.refs = 0;
        self.last = 0;
        self.emax = 0;
        self.n3 = [0; 16];
        self.on = [false; 16];
        self.x = vec![Vec::new(); 16];
        self.k = [vec![0; n], vec![0; n], vec![0; n]];
        self.e = [vec![0; n], vec![0; n], vec![0; n]];
    }

    pub fn at(&self, x: usize, y: usize, z: usize) -> i32 {
        (x + self.l * (y + self.l * z)) as i32
    }

    /// The coordinate of site `x` on axis `a`.
    pub fn co(&self, x: usize, a: usize) -> usize {
        (x / [1, self.l, self.l * self.l][a]) % self.l
    }

    /// Site `x + d e_a`, the one coordinate wrapped modulo `L`.
    pub fn shift(&self, x: usize, a: usize, d: i64) -> usize {
        let s = [1, self.l, self.l * self.l][a];
        let c = (x / s) % self.l;
        let c2 = (c as i64 + d).rem_euclid(self.l as i64) as usize;
        x - c * s + c2 * s
    }

    // ---- the law -------------------------------------------------------------------------------------

    /// Q3's `F` and `R` of field `s` along axis `a`: what moves up and what moves down, at the new scale.
    pub fn parts(&self, s: usize, a: usize) -> (Vec<i64>, Vec<i64>) {
        let sq = |u: i64, v: i64| -> i64 {
            let (u, v) = (i32_of(u) as i64, i32_of(v) as i64);
            u.checked_mul(u).unwrap().checked_add(v.checked_mul(v).unwrap()).unwrap()
        };
        let mut f = vec![0i64; self.n];
        let mut r = vec![0i64; self.n];
        for (y, v) in self.x[s].iter().enumerate() {
            let [p, q, d, t] = *v;
            match a {
                0 => {
                    f[y] = sq(p + d, q + t).checked_mul(2).unwrap();
                    r[y] = sq(p - d, q - t).checked_mul(2).unwrap();
                }
                1 => {
                    f[y] = sq(p + t, q - d).checked_mul(2).unwrap();
                    r[y] = sq(p - t, q + d).checked_mul(2).unwrap();
                }
                _ => {
                    f[y] = sq(p, q);
                    r[y] = sq(d, t);
                }
            }
        }
        (f, r)
    }

    /// Q3's `J` of field `s` for the sub-step `(a, n)`: what crosses the link at each site
    /// (`WalkCurrent.current`).
    pub fn current(&self, s: usize, a: usize, n: usize) -> Vec<i64> {
        let (f, r) = self.parts(s, a);
        let mut j = vec![0i64; self.n];
        for (y, jy) in j.iter_mut().enumerate() {
            for i in 0..n as i64 {
                let v = f[self.shift(y, a, -i)].checked_sub(r[self.shift(y, a, i + 1)]).unwrap();
                *jy = jy.checked_add(v).unwrap();
            }
        }
        j
    }

    /// Q2: the sub-step, its checks already made.
    fn step(&mut self, a: usize, n: usize) {
        if a < 2 {
            for b in 0..3 {
                for v in self.e[b].iter_mut() {
                    *v = v.checked_mul(4).expect("the ledger past i64");
                }
            }
            self.w += 1;
        }
        for s in 0..16 {
            if !self.on[s] {
                continue;
            }
            let q = self.n3[s] as i64;
            // Q3: the deposit, from the field as it stood before the sub-step
            let j = self.current(s, a, n);
            for (y, jy) in j.iter().enumerate() {
                let d = q.checked_mul(*jy).expect("the deposit past i64");
                self.e[a][y] = self.e[a][y].checked_sub(d).expect("the ledger past i64");
            }
            // the move
            let mut out = vec![[0i64; 4]; self.n];
            for (x, o) in out.iter_mut().enumerate() {
                let m = self.shift(x, a, -(n as i64));
                let p = self.shift(x, a, n as i64);
                let (mut kf, mut kb) = (0i64, 0i64);
                for i in 0..n as i64 {
                    kf += self.k[a][self.shift(m, a, i)] as i64;
                    kb += self.k[a][self.shift(x, a, i)] as i64;
                }
                let (ef, eb) = ((q * kf) & 3, (-q * kb) & 3);
                let (am, bp) = (self.x[s][m], self.x[s][p]);
                let (a0, a1) = rot(ef, am[0], am[1]);
                let (a2, a3) = rot(ef, am[2], am[3]);
                let (b0, b1) = rot(eb, bp[0], bp[1]);
                let (b2, b3) = rot(eb, bp[2], bp[3]);
                *o = match a {
                    0 => {
                        let (t1r, t1i) = (i32_of(a0 + a2), i32_of(a1 + a3));
                        let (t2r, t2i) = (i32_of(b0 - b2), i32_of(b1 - b3));
                        let (t1r, t1i, t2r, t2i) = (t1r as i64, t1i as i64, t2r as i64, t2i as i64);
                        [t1r + t2r, t1i + t2i, t1r - t2r, t1i - t2i]
                    }
                    1 => {
                        let (pr, pi) = (i32_of(a0 + a3) as i64, i32_of(a1 - a2) as i64);
                        let (qr, qi) = (i32_of(b0 - b3) as i64, i32_of(b1 + b2) as i64);
                        [pr + qr, pi + qi, qi - pi, pr - qr]
                    }
                    _ => [a0, a1, b2, b3],
                };
                for v in o.iter() {
                    i32_of(*v);
                }
            }
            self.x[s] = out;
        }
        self.form_emax();
        self.subs += 1;
    }

    fn form_emax(&mut self) {
        let mut m = 0i64;
        for b in 0..3 {
            for &v in &self.e[b] {
                m = m.max(v.checked_abs().expect("the ledger past i64"));
            }
        }
        self.emax = m;
    }

    /// The density of field `s` at every site, `|X|^2`.
    pub fn rho(&self, s: usize) -> Vec<i64> {
        self.x[s]
            .iter()
            .map(|v| v.iter().fold(0i64, |t, c| t.checked_add(c.checked_mul(*c).unwrap()).unwrap()))
            .collect()
    }

    /// Q4: the residual at every site, `sum_b (E[b](y) - E[b](y - e_b)) - sum_s n3[s] |X[s](y)|^2`.
    pub fn residual(&self) -> Vec<i128> {
        let mut g = vec![0i128; self.n];
        for b in 0..3 {
            for (y, gy) in g.iter_mut().enumerate() {
                *gy += self.e[b][y] as i128 - self.e[b][self.shift(y, b, -1)] as i128;
            }
        }
        for s in 0..16 {
            if self.on[s] {
                let q = self.n3[s] as i128;
                for (y, r) in self.rho(s).iter().enumerate() {
                    g[y] -= q * *r as i128;
                }
            }
        }
        g
    }

    fn form_res(&mut self) {
        self.res = self.residual().iter().filter(|g| **g != 0).count() as u32;
    }

    // ---- the calls and their codes (Q5, Q6) --------------------------------------------------------

    fn end(&mut self, code: i32) -> i32 {
        self.last = code;
        if code != 0 {
            self.refs += 1;
        }
        code
    }

    /// The end of a laying call: `EMAX`, then `RES`.
    fn laid(&mut self) -> i32 {
        self.form_emax();
        self.form_res();
        self.end(0)
    }

    fn bad(v: i32, lo: i64, hi: i64) -> bool {
        (v as i64) < lo || (v as i64) > hi
    }

    fn site_bad(&self, site: i32) -> bool {
        Self::bad(site, 0, self.n as i64 - 1)
    }

    pub fn reset(&mut self, l: i32) -> i32 {
        if Self::bad(l, 6, 32) {
            return self.end(3);
        }
        self.zero(l as usize);
        0
    }

    pub fn lay(&mut self, s: i32, n3: i32, site: i32, c: i32) -> i32 {
        if self.l == 0 || Self::bad(s, 0, 15) || Self::bad(n3, -3, 3) || self.site_bad(site) || Self::bad(c, 0, 3) {
            return self.end(3);
        }
        if self.subs > 0 || self.on[s as usize] {
            return self.end(6);
        }
        let s = s as usize;
        self.x[s] = vec![[0; 4]; self.n];
        self.x[s][site as usize][c as usize] = 1;
        self.n3[s] = n3;
        self.on[s] = true;
        self.c += n3.abs() as i64;
        self.laid()
    }

    pub fn string(&mut self, a: i32, site: i32, len: i32, k: i32) -> i32 {
        if self.l == 0 || Self::bad(a, 0, 2) || self.site_bad(site) || Self::bad(len, 1, self.l as i64) || Self::bad(k, -24, 24) {
            return self.end(3);
        }
        if self.subs > 0 {
            return self.end(6);
        }
        if self.emax + k.abs() as i64 > 127 {
            return self.end(5);
        }
        let a = a as usize;
        let mut y = site as usize;
        for _ in 0..len {
            self.e[a][y] = self.e[a][y].checked_add(k as i64).unwrap();
            y = self.shift(y, a, 1);
        }
        self.laid()
    }

    pub fn link(&mut self, a: i32, site: i32, k: i32) -> i32 {
        if self.l == 0 || Self::bad(a, 0, 2) || self.site_bad(site) || Self::bad(k, 0, 3) {
            return self.end(3);
        }
        if self.subs > 0 {
            return self.end(6);
        }
        self.k[a as usize][site as usize] = k;
        self.laid()
    }

    pub fn even(&mut self, a: i32, k: i32) -> i32 {
        if self.l == 0 || Self::bad(a, 0, 2) || Self::bad(k, 0, 3) {
            return self.end(3);
        }
        if self.subs > 0 {
            return self.end(6);
        }
        for v in self.k[a as usize].iter_mut() {
            *v = k;
        }
        self.laid()
    }

    pub fn rand(&mut self, seed: i64) -> i32 {
        if self.l == 0 {
            return self.end(3);
        }
        if self.subs > 0 {
            return self.end(6);
        }
        for b in 0..3 {
            for x in 0..self.n {
                self.k[b][x] = (splitmix::at(seed as u64, (b * self.n + x) as u64) & 3) as i32;
            }
        }
        self.laid()
    }

    pub fn flux(&mut self, a: i32, b: i32, phi: i32) -> i32 {
        if self.l == 0 || Self::bad(a, 0, 2) || Self::bad(b, 0, 2) || Self::bad(phi, 1, 3) || a == b {
            return self.end(3);
        }
        if self.subs > 0 {
            return self.end(6);
        }
        if self.l % 2 == 1 || ((self.l / 2) as i32 * phi) % 4 != 0 {
            return self.end(4);
        }
        let (a, b) = (a as usize, b as usize);
        for x in 0..self.n {
            if self.co(x, b) % 2 == 0 {
                self.k[b][x] = (self.k[b][x] + phi * (self.co(x, a) / 2) as i32) & 3;
            }
        }
        self.laid()
    }

    /// `g(x)`, the site's turn in `q_gauge(seed)`.
    pub fn gauge_at(seed: i64, x: usize) -> i32 {
        (splitmix::at(seed as u64, x as u64) & 3) as i32
    }

    /// Turn every field by `i^(sign * n3 * g(x))` at each site.
    pub fn dress(&mut self, g: &dyn Fn(usize) -> i32, sign: i64) {
        for s in 0..16 {
            if !self.on[s] {
                continue;
            }
            let q = self.n3[s] as i64;
            for x in 0..self.n {
                let e = (sign * q * g(x) as i64) & 3;
                let v = self.x[s][x];
                let (u0, u1) = rot(e, v[0], v[1]);
                let (d0, d1) = rot(e, v[2], v[3]);
                self.x[s][x] = [u0, u1, d0, d1];
            }
        }
    }

    pub fn gauge(&mut self, seed: i64) -> i32 {
        if self.l == 0 {
            return self.end(3);
        }
        if self.subs > 0 {
            return self.end(6);
        }
        for b in 0..3 {
            for x in 0..self.n {
                let up = Self::gauge_at(seed, self.shift(x, b, 1));
                self.k[b][x] = (self.k[b][x] + up - Self::gauge_at(seed, x)) & 3;
            }
        }
        self.dress(&|x| Self::gauge_at(seed, x), 1);
        self.laid()
    }

    /// Refusals 1, 2 and 5 of a stepping call with `h` halvings and `c` sub-steps at most along one axis.
    fn look(&self, h: u32, c: i64) -> i32 {
        if self.res != 0 {
            return 1;
        }
        let v = self.w + h;
        if v > W_MAX {
            return 2;
        }
        let m = i64::MAX;
        let cc = c * self.c;
        if cc > (m >> (2 * v)) || self.emax > ((m - (cc << (2 * v))) >> (2 * h)) {
            return 5;
        }
        0
    }

    pub fn sub(&mut self, a: i32, n: i32) -> i32 {
        if self.l == 0 || Self::bad(a, 0, 2) || Self::bad(n, 1, 2) {
            return self.end(3);
        }
        let k = self.look(if a < 2 { 1 } else { 0 }, 1);
        if k == 0 {
            self.step(a as usize, n as usize);
        }
        self.end(k)
    }

    pub fn frame(&mut self, r: i32) -> i32 {
        if self.l == 0 || Self::bad(r, 0, 2) {
            return self.end(3);
        }
        let k = self.look(if r == 0 { 4 } else { 3 }, 2);
        if k == 0 {
            for (a, n) in FRAMES[r as usize] {
                self.step(a as usize, n as usize);
            }
        }
        self.end(k)
    }

    pub fn beat(&mut self) -> i32 {
        if self.l == 0 {
            return self.end(3);
        }
        let k = self.look(10, 5);
        if k == 0 {
            for f in FRAMES {
                for (a, n) in f {
                    self.step(a as usize, n as usize);
                }
            }
        }
        self.end(k)
    }

    // ---- the reads ---------------------------------------------------------------------------------

    /// Forms `RES` and returns it.
    pub fn gauss(&mut self) -> u32 {
        self.form_res();
        self.res
    }

    fn laid_field(&self, s: i32) -> Option<usize> {
        if (0..16).contains(&s) && self.on[s as usize] {
            Some(s as usize)
        } else {
            None
        }
    }

    pub fn norm(&self, s: i32) -> i64 {
        match self.laid_field(s) {
            Some(s) => self.rho(s).iter().fold(0i64, |t, r| t.checked_add(*r).unwrap()),
            None => 0,
        }
    }

    pub fn dig_x(&self, s: i32) -> u64 {
        match self.laid_field(s) {
            Some(s) => {
                let mut h = FNV0;
                for v in &self.x[s] {
                    for c in v {
                        fnv(&mut h, &i32_of(*c).to_le_bytes());
                    }
                }
                h
            }
            None => 0,
        }
    }

    pub fn dig_k(&self) -> u64 {
        let mut h = FNV0;
        for b in 0..3 {
            for v in &self.k[b] {
                fnv(&mut h, &v.to_le_bytes());
            }
        }
        h
    }

    pub fn dig_e(&self) -> u64 {
        let mut h = FNV0;
        for b in 0..3 {
            for v in &self.e[b] {
                fnv(&mut h, &v.to_le_bytes());
            }
        }
        h
    }

    /// The fields laid, in rising order.
    pub fn fields(&self) -> Vec<usize> {
        (0..16).filter(|s| self.on[*s]).collect()
    }

    /// The count of links whose field is not 0.
    pub fn links_with_field(&self) -> usize {
        self.e.iter().map(|e| e.iter().filter(|v| **v != 0).count()).sum()
    }

    /// Q8's record of one call: taken after it, with `ret` its return.
    pub fn record(&mut self, ret: i32) -> Record {
        let f = self.fields();
        let mut r = Record {
            ret,
            w: self.w,
            res: self.res,
            emax: self.emax,
            norms: f.iter().map(|s| self.norm(*s as i32)).collect(),
            dig_x: f.iter().map(|s| self.dig_x(*s as i32)).collect(),
            dig_k: self.dig_k(),
            dig_e: self.dig_e(),
            gauss: 0,
        };
        r.gauss = self.gauss();
        r
    }

    /// The second moment of field `s` on axis `a` about coordinate `c0`, `sum_x (c_a - c0)^2 |X[s](x)|^2`.
    pub fn moment2(&self, s: usize, a: usize, c0: i64) -> i128 {
        self.rho(s)
            .iter()
            .enumerate()
            .map(|(x, r)| {
                let d = self.co(x, a) as i64 - c0;
                (d * d) as i128 * *r as i128
            })
            .sum()
    }
}

#[derive(Clone, Debug, PartialEq, Eq)]
pub struct Record {
    pub ret: i32,
    pub w: u32,
    pub res: u32,
    pub emax: i64,
    pub norms: Vec<i64>,
    pub dig_x: Vec<u64>,
    pub dig_k: u64,
    pub dig_e: u64,
    pub gauss: u32,
}

/// One call of the module, with its arguments as the host passes them.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Call {
    Reset(i32),
    Lay(i32, i32, i32, i32),
    String(i32, i32, i32, i32),
    Link(i32, i32, i32),
    Even(i32, i32),
    Rand(i64),
    Flux(i32, i32, i32),
    Gauge(i64),
    Sub(i32, i32),
    Frame(i32),
    Beat,
}

impl Call {
    pub fn apply(&self, q: &mut Charge) -> i32 {
        match *self {
            Call::Reset(l) => q.reset(l),
            Call::Lay(s, n3, site, c) => q.lay(s, n3, site, c),
            Call::String(a, site, len, k) => q.string(a, site, len, k),
            Call::Link(a, site, k) => q.link(a, site, k),
            Call::Even(a, k) => q.even(a, k),
            Call::Rand(seed) => q.rand(seed),
            Call::Flux(a, b, phi) => q.flux(a, b, phi),
            Call::Gauge(seed) => q.gauge(seed),
            Call::Sub(a, n) => q.sub(a, n),
            Call::Frame(r) => q.frame(r),
            Call::Beat => q.beat(),
        }
    }

    /// The export's name.
    pub fn name(&self) -> &'static str {
        match self {
            Call::Reset(..) => "q_reset",
            Call::Lay(..) => "q_lay",
            Call::String(..) => "q_string",
            Call::Link(..) => "q_link",
            Call::Even(..) => "q_even",
            Call::Rand(..) => "q_rand",
            Call::Flux(..) => "q_flux",
            Call::Gauge(..) => "q_gauge",
            Call::Sub(..) => "q_sub",
            Call::Frame(..) => "q_frame",
            Call::Beat => "q_beat",
        }
    }

    pub fn args(&self) -> Vec<i64> {
        match *self {
            Call::Reset(l) => vec![l as i64],
            Call::Lay(s, n3, site, c) => vec![s as i64, n3 as i64, site as i64, c as i64],
            Call::String(a, site, len, k) => vec![a as i64, site as i64, len as i64, k as i64],
            Call::Link(a, site, k) => vec![a as i64, site as i64, k as i64],
            Call::Even(a, k) => vec![a as i64, k as i64],
            Call::Rand(seed) | Call::Gauge(seed) => vec![seed],
            Call::Flux(a, b, phi) => vec![a as i64, b as i64, phi as i64],
            Call::Sub(a, n) => vec![a as i64, n as i64],
            Call::Frame(r) => vec![r as i64],
            Call::Beat => vec![],
        }
    }

    /// True for the three calls that step.
    pub fn steps(&self) -> bool {
        matches!(self, Call::Sub(..) | Call::Frame(..) | Call::Beat)
    }
}

/// A script of Q8: its name, its calls, and for `refuse` the code each call must return.
pub struct Script {
    pub name: String,
    pub calls: Vec<Call>,
    pub codes: Option<Vec<i32>>,
}

pub fn at(l: i32, x: i32, y: i32, z: i32) -> i32 {
    x + l * (y + l * z)
}

/// The sub-steps of the frames `rs`, as `q_sub` calls.
pub fn subs(rs: &[usize]) -> Vec<Call> {
    rs.iter().flat_map(|r| FRAMES[*r].iter().map(|(a, n)| Call::Sub(*a, *n))).collect()
}

/// What `beat` lays before its first sub-step.
pub fn beat_lay() -> Vec<Call> {
    vec![
        Call::Reset(6),
        Call::Lay(0, 3, at(6, 5, 5, 5), 0),
        Call::Lay(1, -3, at(6, 2, 5, 5), 2),
        Call::String(0, at(6, 5, 5, 5), 3, 3),
        Call::Lay(2, 1, 0, 0),
        Call::Lay(3, -1, 0, 2),
        Call::Rand(41),
    ]
}

fn beat_script() -> Vec<Call> {
    let mut c = beat_lay();
    c.extend(subs(&[0, 1, 2, 0, 1]));
    c
}

/// A set of the sixteen's states at site 0, component 0, each with its own charge, on `q_rand(41)`.
fn set(ix: &[usize]) -> Vec<Call> {
    let mut c = vec![Call::Reset(6)];
    c.extend(ix.iter().map(|i| Call::Lay(*i as i32, N3_SIXTEEN[*i], 0, 0)));
    c.push(Call::Rand(41));
    c
}

fn twist(l: i32, k: i32) -> Vec<Call> {
    let mut c = vec![Call::Reset(l), Call::Lay(0, 3, l - 1, 0), Call::Lay(1, -3, l - 1, 0), Call::Even(0, k)];
    c.extend([Call::Frame(0); 7]);
    c
}

fn round(k: i32) -> Vec<Call> {
    let mut c = vec![Call::Reset(6), Call::Lay(0, 3, 5, 0), Call::Lay(1, -3, 5, 0), Call::Even(0, k)];
    c.extend([Call::Sub(0, 2); 3]);
    c
}

fn loops(j: usize) -> Vec<Call> {
    let mut c = vec![Call::Reset(6), Call::Lay(0, 3, 0, 0), Call::Lay(1, -3, at(6, 2, 0, 0), 2), Call::String(0, 0, 2, 3)];
    c.extend(vec![Call::String(0, at(6, 0, 3, 3), 6, 24); j]);
    c
}

/// `refuse`: 176 calls, each with the code it must return.
pub fn refuse() -> Vec<(Call, i32)> {
    let mut r: Vec<(Call, i32)> = Vec::new();
    let done = |r: &mut Vec<(Call, i32)>, cs: Vec<Call>| r.extend(cs.into_iter().map(|c| (c, 0)));
    // 1 to 5: no side set
    r.extend([(Call::Lay(0, 3, 0, 0), 3), (Call::Sub(0, 1), 3), (Call::Reset(5), 3), (Call::Reset(33), 3), (Call::Reset(6), 0)]);
    // 6 to 13
    for v in [[-1, 3, 0, 0], [16, 3, 0, 0], [0, -4, 0, 0], [0, 4, 0, 0], [0, 3, -1, 0], [0, 3, 216, 0], [0, 3, 0, -1], [0, 3, 0, 4]] {
        r.push((Call::Lay(v[0], v[1], v[2], v[3]), 3));
    }
    // 14 to 21
    for v in [[-1, 0, 2, 3], [3, 0, 2, 3], [0, -1, 2, 3], [0, 216, 2, 3], [0, 0, 0, 3], [0, 0, 7, 3], [0, 0, 2, -25], [0, 0, 2, 25]] {
        r.push((Call::String(v[0], v[1], v[2], v[3]), 3));
    }
    // 22 to 27
    for v in [[-1, 0, 1], [3, 0, 1], [0, -1, 1], [0, 216, 1], [0, 0, -1], [0, 0, 4]] {
        r.push((Call::Link(v[0], v[1], v[2]), 3));
    }
    // 28 to 31
    for v in [[-1, 1], [3, 1], [0, -1], [0, 4]] {
        r.push((Call::Even(v[0], v[1]), 3));
    }
    // 32 to 38
    for v in [[-1, 1, 1], [3, 1, 1], [0, -1, 1], [0, 3, 1], [0, 1, 0], [0, 1, 4], [1, 1, 1]] {
        r.push((Call::Flux(v[0], v[1], v[2]), 3));
    }
    // 39 to 44
    for v in [[-1, 1], [3, 1], [0, 0], [0, 3]] {
        r.push((Call::Sub(v[0], v[1]), 3));
    }
    r.extend([(Call::Frame(-1), 3), (Call::Frame(3), 3)]);
    // 45 to 53: the torus that does not close the flux
    r.extend([
        (Call::Flux(0, 1, 1), 4), (Call::Flux(0, 1, 2), 4), (Call::Reset(9), 0), (Call::Flux(0, 1, 1), 4), (Call::Reset(30), 0),
        (Call::Flux(0, 1, 1), 4), (Call::Reset(8), 0), (Call::Flux(0, 1, 1), 0), (Call::Flux(2, 0, 3), 0),
    ]);
    // 54 to 61: the bare charge
    r.extend([
        (Call::Reset(6), 0), (Call::Lay(0, 3, 0, 0), 0), (Call::Sub(0, 1), 1), (Call::Frame(0), 1), (Call::Beat, 1),
        (Call::Lay(0, 3, 0, 0), 6), (Call::Lay(1, -3, 0, 0), 0), (Call::Sub(2, 1), 0),
    ]);
    // 62 to 69: after a sub-step
    r.extend([
        (Call::Lay(5, 0, 0, 0), 6), (Call::String(0, 0, 2, 3), 6), (Call::Link(0, 0, 1), 6), (Call::Even(0, 1), 6), (Call::Rand(1), 6),
        (Call::Flux(0, 1, 1), 6), (Call::Gauge(1), 6), (Call::Lay(16, 0, 0, 0), 3),
    ]);
    // 70 to 79: the frame's hand
    r.push((Call::Reset(6), 0));
    for i in [0usize, 1, 4, 5, 8, 9, 12, 13] {
        r.push((Call::Lay(i as i32, N3_SIXTEEN[i], 0, 0), 0));
    }
    r.push((Call::Sub(0, 1), 1));
    // 80 to 115: `beat` whole, then frames to W = 27, then the frame that would pass 28
    done(&mut r, beat_script());
    r.extend([(Call::Frame(2), 0), (Call::Frame(0), 0), (Call::Frame(1), 0), (Call::Frame(1), 2)]);
    // 116 to 139: sixteen fields, the ledger's bound for a beat
    r.push((Call::Reset(6), 0));
    for s in 0..16 {
        r.push((Call::Lay(s, if s % 2 == 1 { -3 } else { 3 }, 0, 0), 0));
    }
    for f in [0, 0, 0, 1, 2] {
        r.push((Call::Frame(f), 0));
    }
    r.extend([(Call::Beat, 5), (Call::Frame(0), 0)]);
    // 140 to 158: five closed loops, a sixth refused, the bound met at the seventh frame
    done(&mut r, loops(5));
    r.extend([(Call::String(0, at(6, 0, 3, 3), 6, 24), 5), (Call::Rand(41), 0)]);
    r.extend([(Call::Frame(0), 0); 6]);
    r.extend([(Call::Frame(0), 5), (Call::Sub(0, 1), 0)]);
    // 159 to 176: four loops, to W = 28
    done(&mut r, loops(4));
    r.push((Call::Rand(41), 0));
    r.extend([(Call::Frame(0), 0); 7]);
    r.extend([(Call::Sub(0, 1), 2), (Call::Sub(2, 2), 0)]);
    r
}

/// The sides and uniform links of `twist`, and the uniform links of `round`.
pub const TWISTS: [(i32, i32); 7] = [(6, 0), (6, 2), (6, 1), (30, 0), (30, 2), (32, 0), (32, 1)];
pub const ROUNDS: [i32; 4] = [0, 1, 2, 3];

/// Every script of Q8, in the order the pins hold them.
pub fn scripts() -> Vec<Script> {
    let s = |name: &str, calls: Vec<Call>| Script { name: name.to_string(), calls, codes: None };
    let c32 = at(32, 16, 16, 16);
    let free_lay = vec![Call::Reset(32), Call::Lay(0, 3, c32, 0), Call::Lay(1, -3, c32, 0)];
    let mut free = free_lay.clone();
    free.extend([Call::Frame(0); 7]);
    let mut gauge = beat_lay();
    gauge.push(Call::Gauge(9));
    gauge.extend(subs(&[0, 1, 2, 0, 1]));
    let mut odd = vec![
        Call::Reset(7),
        Call::Lay(4, -2, at(7, 3, 5, 6), 1),
        Call::Lay(9, 2, at(7, 3, 1, 6), 3),
        Call::String(1, at(7, 3, 5, 6), 3, -2),
        Call::Lay(5, -1, at(7, 0, 0, 5), 3),
        Call::Lay(12, 1, at(7, 0, 0, 1), 1),
        Call::String(2, at(7, 0, 0, 5), 3, -1),
        Call::Rand(7),
        Call::Link(0, at(7, 2, 5, 6), 3),
        Call::Link(1, at(7, 3, 5, 6), 1),
        Call::Link(2, at(7, 0, 0, 5), 2),
    ];
    odd.extend(subs(&[0, 1, 2]));
    let all: Vec<usize> = (0..16).collect();
    let minus_set: Vec<usize> = all.iter().copied().filter(|i| !PLUS.contains(i)).collect();
    let mut plus = set(&PLUS);
    plus.extend([Call::Beat, Call::Beat]);
    let mut sixteen = set(&all);
    sixteen.extend([Call::Beat, Call::Beat]);
    let mut minus = set(&minus_set);
    minus.extend(subs(&[0, 1, 2]));
    minus.push(Call::Beat);
    let mut flux = free_lay;
    flux.push(Call::Flux(0, 1, 1));
    flux.extend([Call::Frame(0); 7]);
    let mut demo = vec![
        Call::Reset(32),
        Call::Lay(0, 3, at(32, 15, 16, 16), 0),
        Call::Lay(1, -3, at(32, 18, 16, 16), 0),
        Call::String(0, at(32, 15, 16, 16), 3, 3),
        Call::Flux(0, 2, 1),
    ];
    demo.extend([0, 1, 2, 0, 1, 2, 0, 1].map(Call::Frame));
    let mut out = vec![s("free", free), s("beat", beat_script()), s("gauge", gauge), s("odd", odd)];
    for (l, k) in TWISTS {
        out.push(s(&format!("twist.{l}.{k}"), twist(l, k)));
    }
    for k in ROUNDS {
        out.push(s(&format!("round.{k}"), round(k)));
    }
    out.extend([s("plus", plus), s("sixteen", sixteen), s("minus", minus), s("flux", flux), s("demo", demo)]);
    let rf = refuse();
    out.push(Script {
        name: "refuse".to_string(),
        calls: rf.iter().map(|(c, _)| *c).collect(),
        codes: Some(rf.iter().map(|(_, k)| *k).collect()),
    });
    out
}

/// Run a script from a fresh module: one record a call.
pub fn run(calls: &[Call]) -> (Charge, Vec<Record>) {
    let mut q = Charge::new();
    let recs = calls
        .iter()
        .map(|c| {
            let ret = c.apply(&mut q);
            q.record(ret)
        })
        .collect();
    (q, recs)
}
