//! The referee of the electrons' lag behind the nuclei (`engine/kernel/briefs/LAG.md`, Brief 37, B2 to B6), tier
//! S4g. The kernel's text, `src_s4g/97g_lag4.wat`, is these operations in this order.
//!
//! A nucleus is moved by `h` to each side along an axis and the mean field is solved at both places. The overlap of
//! the two states is the square of the determinant of the filled orbitals' overlap, and the state's slope along
//! that axis has the square `(1 - overlap) / (2 h^2)`. The lag is the sum over the nuclei of the three squares over
//! twice the nucleus's mass.
//!
//! **The arithmetic** is `lim4.rs`'s: f64 add, sub, mul, div, sqrt, neg, abs and comparisons, each formula grouped by
//! its parentheses, nothing fused; exponentials by `atom4::exp_k`. A sum starts from +0 and gains its terms one
//! after another in the order told.
//!
//! **The overlap of two places**, `lay_over`. `s[(n i) + j]` is the overlap of function `i` with the nuclei at the
//! kept places and function `j` with the nuclei where they stand. The shells go `a` rising, then `b` rising; every
//! number of a pair of shells starts at +0. The Gaussians go `i` of `a` rising, then `j` of `b`. With `ea` and `eb`
//! their exponents and `ab` the first nucleus less the second: `p = ea + eb`, `ip = 1 / p`, `t = (ea (eb ip)) r2`
//! with `r2 = (ab_x^2 + ab_y^2) + ab_z^2`; a pair with `t` not under or at 48 is left out. `hh = 0.5 ip`, `q = PI
//! ip`, `cc = (q sqrt(q)) exp_k(-t)`. On each axis `pa = -((eb ip) ab)` and `pb = (ea ip) ab`, and the table `x(i,
//! j)` of the powers `i` on the first and `j` on the second: `x(0, 0) = 1`; `x(i, 0) = pa x(i - 1, 0)`, and from `i
//! = 2` on it gains `(hh (i - 1)) x(i - 2, 0)`; for `j` from 1, `i` from 0: `x(i, j) = pb x(i, j - 1)`, which gains
//! `(hh i) x(i - 1, j - 1)` where `i > 0` and then `(hh (j - 1)) x(i, j - 2)` where `j > 1`. A pair of components
//! `ma`, `mb` has `g`, the sum over the terms `ta` and then `tb` of `(FACTOR[ma][ta] FACTOR[mb][tb]) ((x_x x_y)
//! x_z)`. For `qa` and then `qb`, the functions along the radius, the number gains `((ca cb) cc) g`, `ca` and `cb`
//! the Gaussians' coefficients as stage 0 holds them.
//!
//! **The determinant**, `meet`. `full` is the frozen and the filled orbitals. `x(i, q)` is the sum over `j` rising
//! of `s(i, j) orb(q, j)`, and `m(p, q)` the sum over `i` rising of `kept(p, i) x(i, q)`. The determinant goes by
//! columns: the pivot is the row at or under the diagonal with the largest absolute number, the first where two
//! are equal; a pivot of 0 ends it at 0; rows exchanged turn the sign; `det = det pivot`; a row under it loses `f`
//! times the pivot's row, `f = m(r, c) / pivot`, in the columns past `c`.
//!
//! **A move.** The nuclei of the call's sides that give functions stand in the order of the solve, `m` from 0. For
//! each, and each axis `d`: the place becomes `x0 + h`, the mean field is solved, its places and its filled
//! orbitals are kept; the place becomes `x0 - h`, the mean field is solved, `meet` gives `det`; the place becomes
//! `x0` again. `part(m, d) = (1 - (det det)) / ((2 h) h)`. No solve takes another's columns. `g_body` moves every
//! nucleus of the call together and leaves `body(d)`.
//!
//! **The lag**, `weigh`: the sum over `m` rising of `((part(m, 0) + part(m, 1)) + part(m, 2)) / (2 M)`, `M` the
//! mass that `g_one` gave the nucleus, or where that is not over 0 the mass of its kind, hydrogen's or oxygen's, in
//! electron masses.
//!
//! **The codes** are the solves'; 15 where a step or a mass is not over 0, or the nuclei are not the kept ones.

use super::*;

/// The atomic mass constant in electron masses, CODATA 2018; the masses by the count, 1 and 16 (`NUCLEUS.md`).
pub const U: f64 = 1822.888486209;
/// S4g's limits are S4w's.
pub const S4G: Limits = S4W;

pub struct Lag4 {
    pub k: Lim4,
    /// The step in bohr; the masses of the two kinds and of each nucleus of a solve, in electron masses.
    pub h: f64,
    pub kind: [f64; 2],
    pub one: [f64; NUCLEI],
    /// What the last `g_lag` and `g_body` left: the nuclei, each one's function charge, the squares of the slopes.
    pub nuclei: usize,
    pub zf: [i32; NUCLEI],
    pub part: [[f64; 3]; NUCLEI],
    pub body: [f64; 3],
    /// The last determinant, and the solves of the last call.
    pub det: f64,
    pub solves: i32,
    // the kept places and filled orbitals; the overlap of the two places; the two products
    held: usize,
    kn: usize,
    kfull: usize,
    kr: [f64; 3 * NUCLEI],
    kept: Vec<f64>,
    pub s: Vec<f64>,
    x: Vec<f64>,
    m: Vec<f64>,
}

impl Lag4 {
    pub fn new() -> Lag4 {
        Lag4::within(S4G)
    }

    pub fn within(limits: Limits) -> Lag4 {
        Lag4 {
            k: Lim4::within(limits),
            h: 0.0078125,
            kind: [0.0; 2],
            one: [0.0; NUCLEI],
            nuclei: 0,
            zf: [0; NUCLEI],
            part: [[0.0; 3]; NUCLEI],
            body: [0.0; 3],
            det: 0.0,
            solves: 0,
            held: 0,
            kn: 0,
            kfull: 0,
            kr: [0.0; 3 * NUCLEI],
            kept: vec![],
            s: vec![],
            x: vec![],
            m: vec![],
        }
    }

    /// `g_step`: the step is `2^-k` bohr, `k` from 3 to 12; any other `k` is 7.
    pub fn step(&mut self, k: i32) {
        let k = if (k >= 3) && (k <= 12) { k } else { 7 };
        self.h = f64::from_bits(((1023 - k) as u64) << 52);
    }

    /// `g_kind`: the mass of every hydrogen, `z = 1`, or of every oxygen, any other `z`; not over 0, the count's.
    pub fn mass(&mut self, z: i32, m: f64) {
        self.kind[if z == 1 { 0 } else { 1 }] = m;
    }

    /// `g_one`: the mass of nucleus `m` of the solves to come; not over 0, its kind's stands.
    pub fn mass_one(&mut self, m: i32, mass: f64) {
        if (m >= 0) && ((m as usize) < NUCLEI) {
            self.one[m as usize] = mass;
        }
    }

    /// `g_keep`: the places and the filled orbitals of the solve in hand.
    pub fn keep(&mut self) {
        let k = &self.k;
        let (n, st) = (k.n, k.st);
        let full = k.nf + k.o;
        self.kn = n;
        self.kfull = full;
        self.held = k.nuclei;
        self.kr = k.r;
        self.kept.clear();
        for p in 0..full {
            for i in 0..n {
                self.kept.push(k.orb[(p * st) + i]);
            }
        }
    }

    /// The overlap of the functions at the kept places with the functions where the nuclei stand.
    fn lay_over(&mut self) {
        let k = &self.k;
        let n = k.n;
        self.s.clear();
        self.s.resize(n * n, 0.0);
        for a in 0..k.shells {
            let [ca, ka, fa] = k.sh[a];
            let [la, nca, na, xa] = k.kept[ka];
            let wa = MANY[la];
            for b in 0..k.shells {
                let [cb, kb, fb] = k.sh[b];
                let [lb, ncb, nb, xb] = k.kept[kb];
                let wb = MANY[lb];
                let ab = [
                    self.kr[3 * ca] - k.r[3 * cb],
                    self.kr[(3 * ca) + 1] - k.r[(3 * cb) + 1],
                    self.kr[(3 * ca) + 2] - k.r[(3 * cb) + 2],
                ];
                let r2 = ((ab[0] * ab[0]) + (ab[1] * ab[1])) + (ab[2] * ab[2]);
                for i in 0..na {
                    for j in 0..nb {
                        let (ea, eb) = (k.boys[xa + i], k.boys[xb + j]);
                        let p = ea + eb;
                        let ip = 1.0 / p;
                        let t = (ea * (eb * ip)) * r2;
                        if !(t <= END) {
                            continue;
                        }
                        let hh = 0.5 * ip;
                        let q = PI * ip;
                        let cc = (q * q.sqrt()) * exp_k(-t);
                        let mut x = [[[0.0f64; 5]; 5]; 3];
                        for d in 0..3 {
                            let pa = -((eb * ip) * ab[d]);
                            let pb = (ea * ip) * ab[d];
                            x[d][0][0] = 1.0;
                            for i in 1..=la {
                                let mut v = pa * x[d][i - 1][0];
                                if i > 1 {
                                    v = v + ((hh * ((i - 1) as f64)) * x[d][i - 2][0]);
                                }
                                x[d][i][0] = v;
                            }
                            for j in 1..=lb {
                                for i in 0..=la {
                                    let mut v = pb * x[d][i][j - 1];
                                    if i > 0 {
                                        v = v + ((hh * (i as f64)) * x[d][i - 1][j - 1]);
                                    }
                                    if j > 1 {
                                        v = v + ((hh * ((j - 1) as f64)) * x[d][i][j - 2]);
                                    }
                                    x[d][i][j] = v;
                                }
                            }
                        }
                        for ma in 0..wa {
                            for mb in 0..wb {
                                let (fa_, fb_) = (FROM[la] + ma, FROM[lb] + mb);
                                let mut g = 0.0;
                                for ta in 0..TERMS[fa_] {
                                    for tb in 0..TERMS[fb_] {
                                        let c = FACTOR[fa_][ta] * FACTOR[fb_][tb];
                                        let vx = x[0][POWER[fa_][3 * ta]][POWER[fb_][3 * tb]];
                                        let vy = x[1][POWER[fa_][(3 * ta) + 1]][POWER[fb_][(3 * tb) + 1]];
                                        let vz = x[2][POWER[fa_][(3 * ta) + 2]][POWER[fb_][(3 * tb) + 2]];
                                        g = g + (c * ((vx * vy) * vz));
                                    }
                                }
                                for qa in 0..nca {
                                    for qb in 0..ncb {
                                        let c = (k.boys[(xa + (na * (qa + 1))) + i]
                                            * k.boys[(xb + (nb * (qb + 1))) + j])
                                            * cc;
                                        let at = (n * ((fa + (qa * wa)) + ma)) + ((fb + (qb * wb)) + mb);
                                        self.s[at] = self.s[at] + (c * g);
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }
    }

    /// `g_meet`: the determinant of the overlap of the kept filled orbitals with those of the solve in hand; a code,
    /// or 0.
    pub fn meet(&mut self) -> i32 {
        let (n, st, full) = (self.k.n, self.k.st, self.k.nf + self.k.o);
        if (self.kn != n) || (self.kfull != full) || (self.held != self.k.nuclei) || (n == 0) {
            return 15;
        }
        self.lay_over();
        self.x.clear();
        self.x.resize(n * full, 0.0);
        for i in 0..n {
            for q in 0..full {
                let mut v = 0.0;
                for j in 0..n {
                    v = v + (self.s[(n * i) + j] * self.k.orb[(q * st) + j]);
                }
                self.x[(full * i) + q] = v;
            }
        }
        self.m.clear();
        self.m.resize(full * full, 0.0);
        for p in 0..full {
            for q in 0..full {
                let mut v = 0.0;
                for i in 0..n {
                    v = v + (self.kept[(n * p) + i] * self.x[(full * i) + q]);
                }
                self.m[(full * p) + q] = v;
            }
        }
        let m = &mut self.m;
        let mut det = 1.0;
        for c in 0..full {
            let mut best = c;
            for r in c + 1..full {
                if m[(full * r) + c].abs() > m[(full * best) + c].abs() {
                    best = r;
                }
            }
            let pivot = m[(full * best) + c];
            if pivot == 0.0 {
                det = 0.0;
                break;
            }
            if best != c {
                for q in 0..full {
                    m.swap((full * best) + q, (full * c) + q);
                }
                det = -det;
            }
            det = det * pivot;
            for r in c + 1..full {
                let f = m[(full * r) + c] / pivot;
                for q in c + 1..full {
                    m[(full * r) + q] = m[(full * r) + q] - (f * m[(full * c) + q]);
                }
            }
        }
        self.det = det;
        0
    }

    /// One solve of the mean field, on columns of its own: `solves` with a list of one. 1, or 0 and its refusal.
    fn solve(&mut self, with: usize, on: usize) -> i32 {
        let ret = self.k.solves(&[[with, on]], 0, false);
        self.solves += ret;
        ret
    }

    /// The starts of sides together: each side of `with` alone where it stands. 1, or 0 and its refusal.
    fn starts(&mut self, with: usize) -> i32 {
        if (with & (with - 1)) == 0 {
            return 1;
        }
        let ret = self.k.solves(&[[1 & with, 1 & with], [2 & with, 2 & with], [4 & with, 4 & with]], 0, false);
        if ret == 1 {
            self.solves += with.count_ones() as i32;
        }
        ret
    }

    /// The sides of a call that hold nuclei: those that give functions, and those of them with their electrons.
    fn sides(&self, with: i32, on: i32) -> (usize, usize) {
        let mut here = 0;
        for s in 0..SIDES.min(self.k.limits.sides) {
            if self.k.count[s] > 0 {
                here = here | (1 << s);
            }
        }
        let with = (with as usize) & here;
        (with, (on as usize) & with)
    }

    /// The square of the state's slope where the places `list`, each a side and a number of `at`, move together;
    /// none where a solve is refused.
    fn slope(&mut self, with: usize, on: usize, list: &[(usize, usize)]) -> Option<f64> {
        let h = self.h;
        let stood: Vec<f64> = list.iter().map(|&(s, i)| self.k.at[s][i]).collect();
        let mut ret = 1;
        for side in 0..2 {
            for (j, &(s, i)) in list.iter().enumerate() {
                self.k.at[s][i] = if side == 0 { stood[j] + h } else { stood[j] - h };
            }
            ret = self.solve(with, on);
            if ret == 0 {
                break;
            }
            if side == 0 {
                self.keep();
            } else {
                let code = self.meet();
                if code != 0 {
                    ret = self.k.refuse(code, 0);
                }
            }
        }
        for (j, &(s, i)) in list.iter().enumerate() {
            self.k.at[s][i] = stood[j];
        }
        if ret == 0 {
            return None;
        }
        Some((1.0 - (self.det * self.det)) / ((2.0 * h) * h))
    }

    /// `g_lag(with, on)`: every nucleus of the sides of `with` moved alone along each axis. 1, or 0 with a code.
    pub fn lag(&mut self, with: i32, on: i32) -> i32 {
        let (with, on) = self.sides(with, on);
        self.solves = 0;
        if (with == 0) || (on == 0) {
            return self.k.refuse(5, 0);
        }
        if self.starts(with) == 0 {
            return 0;
        }
        let mut part = [[0.0f64; 3]; NUCLEI];
        let mut zf = [0i32; NUCLEI];
        let mut m = 0;
        for side in 0..SIDES {
            if ((with >> side) & 1) == 0 {
                continue;
            }
            for i in 0..self.k.count[side] {
                zf[m] = self.k.charge[side][i];
                for d in 0..3 {
                    match self.slope(with, on, &[(side, (3 * i) + d)]) {
                        Some(v) => part[m][d] = v,
                        None => return 0,
                    }
                }
                m += 1;
            }
        }
        self.nuclei = m;
        self.zf = zf;
        self.part = part;
        1
    }

    /// `g_body(with, on)`: every nucleus of the sides of `with` moved together along each axis.
    pub fn whole_body(&mut self, with: i32, on: i32) -> i32 {
        let (with, on) = self.sides(with, on);
        self.solves = 0;
        if (with == 0) || (on == 0) {
            return self.k.refuse(5, 0);
        }
        if self.starts(with) == 0 {
            return 0;
        }
        let mut body = [0.0f64; 3];
        for d in 0..3 {
            let mut list = vec![];
            for side in 0..SIDES {
                if ((with >> side) & 1) == 1 {
                    for i in 0..self.k.count[side] {
                        list.push((side, (3 * i) + d));
                    }
                }
            }
            match self.slope(with, on, &list) {
                Some(v) => body[d] = v,
                None => return 0,
            }
        }
        self.body = body;
        1
    }

    /// `g_energy`: the lag of the last `g_lag` by the masses that stand, hartree.
    pub fn weigh(&self) -> f64 {
        let mut sum = 0.0;
        for m in 0..self.nuclei {
            let kind = if self.zf[m] == 1 { 0 } else { 1 };
            let mut mass = if kind == 0 { U } else { 16.0 * U };
            if self.kind[kind] > 0.0 {
                mass = self.kind[kind];
            }
            if self.one[m] > 0.0 {
                mass = self.one[m];
            }
            let p = self.part[m];
            sum = sum + (((p[0] + p[1]) + p[2]) / (2.0 * mass));
        }
        sum
    }

    /// The electrons' kinetic energy in the solve in hand, hartree, for the tests.
    pub fn kinetic(&self) -> f64 {
        let w = self.k.w;
        dot(&self.k.dp, &self.k.one[w..2 * w])
    }

    /// `g_stage`: FNV-1a 64 over the overlap of the two places, the kept orbitals, the square after the
    /// determinant's steps, or `part`; the FNV's own start for any other `k`.
    pub fn stage(&self, k: usize) -> u64 {
        let mut all = vec![];
        if k == 3 {
            for m in 0..NUCLEI {
                all.extend(self.part[m]);
            }
        }
        let list: &[f64] = match k {
            0 => &self.s,
            1 => &self.kept,
            2 => &self.m,
            _ => &all,
        };
        let mut h = 0xcbf2_9ce4_8422_2325u64;
        if k > 3 {
            return h;
        }
        for v in list {
            for b in v.to_le_bytes() {
                h = (h ^ (b as u64)).wrapping_mul(0x100_0000_01b3);
            }
        }
        h
    }

    /// `g_over`: the overlap of function `i` at the kept places with function `j` where the nuclei stand, of the
    /// last `g_meet`; 0 past the functions.
    pub fn over(&self, i: usize, j: usize) -> f64 {
        let n = self.k.n;
        if (i >= n) || (j >= n) || (self.s.len() != (n * n)) {
            return 0.0;
        }
        self.s[(n * i) + j]
    }

    /// The overlap of two functions as stage 2 holds it, for the tests.
    pub fn stage_overlap(&self, i: usize, j: usize) -> f64 {
        self.k.one[place(i, j)]
    }
}

impl Default for Lag4 {
    fn default() -> Self {
        Self::new()
    }
}

// ------------------------------------------------------------------ the scripts and what the pins' writer writes

/// One call of a script.
#[derive(Clone, Copy, Debug)]
pub enum Call {
    Basis(i32),
    Init,
    Atom(At),
    Lone,
    Step(i32),
    Kind(i32, f64),
    One(i32, f64),
    Keep,
    Meet,
    Lag(i32, i32),
    Body(i32, i32),
}

/// The scripts of the brief's B6.
pub fn scripts() -> Vec<(&'static str, Vec<Call>)> {
    use self::Call::*;
    let o = [0.0; 3];
    let atoms = |list: Vec<At>| list.into_iter().map(Atom).collect::<Vec<Call>>();
    let mut h2 = vec![Basis(1), Init];
    h2.extend(atoms(hydrogen(0, [0.1, -0.2, 0.3])));
    h2.extend([Step(6), Body(1, 1), Step(7), Body(1, 1), Step(8), Body(1, 1), Lone, Lag(1, 1)]);
    let mut one = vec![Basis(0), Init];
    one.extend(atoms(water(0, o)));
    one.extend([Lag(1, 1), One(1, 2.0 * U), Kind(1, 2.0 * U), Kind(8, 18.0 * U), Kind(1, 0.0), One(1, 0.0)]);
    one.extend([Kind(8, 0.0), Basis(1), Init]);
    one.extend(atoms(water(0, o)));
    one.extend([Step(7), Lag(1, 1), Step(8), Lag(1, 1), Body(1, 1)]);
    let mut meet = vec![Basis(2), Init];
    meet.extend(atoms(water(0, o)));
    meet.extend([Lone, Keep, Meet, Init]);
    let mut moved = water(0, o);
    moved[1].3[0] += 0.03125;
    moved[0].3[2] -= 0.015625;
    meet.extend(atoms(moved));
    meet.extend([Lone, Meet]);
    // two hydrogen pairs far apart, the longer one first and then second: the filled orbitals change places
    let two = |a: f64, b: f64| {
        vec![(0, 1, 1, o), (0, 1, 1, [0.0, 0.0, a]), (0, 1, 1, [8.0, 0.0, 0.0]), (0, 1, 1, [8.0, 0.0, b])]
    };
    let mut exchange = vec![Basis(0), Init];
    exchange.extend(atoms(two(1.4, 1.8)));
    exchange.extend([Lone, Keep, Init]);
    exchange.extend(atoms(two(1.8, 1.4)));
    exchange.extend([Lone, Meet]);
    let mut sides = vec![Basis(0), Init];
    sides.extend(atoms(water(0, o)));
    sides.extend(atoms(hydrogen(1, [0.0, 0.0, -5.9])));
    sides.extend([Lag(3, 3), Lag(3, 1), Lag(3, 2), Body(3, 3), Lag(2, 2)]);
    let mut far = vec![Basis(0), Init];
    far.extend(atoms(water(0, o)));
    far.extend(atoms(hydrogen(1, [0.0, 0.0, 200.0])));
    far.extend([Lag(1, 1), Lag(2, 2), Lag(3, 3)]);
    let mut three = vec![Basis(0), Init];
    three.extend(atoms(three_pairs()));
    three.extend([Lag(7, 7), Lag(7, 3), Lag(7, 4), Lag(5, 1)]);
    let mut refuse = vec![Init, Lag(1, 1), Meet, Basis(0), Init];
    refuse.extend(atoms(hydrogen(0, o)));
    refuse.extend([Lone, Keep, Lag(2, 2), Body(4, 4), Init]);
    refuse.extend(atoms(water(0, o)));
    refuse.extend([Lone, Meet, Init, Atom((0, 1, 1, o)), Lag(1, 1), Body(1, 1), Step(99), Step(3)]);
    vec![
        ("h2", h2),
        ("water", one),
        ("meet", meet),
        ("exchange", exchange),
        ("sides", sides),
        ("far", far),
        ("three", three),
        ("refuse", refuse),
    ]
}

/// One call run: what the export returns, 0 where it returns nothing.
pub fn run(g: &mut Lag4, c: Call) -> i32 {
    match c {
        Call::Basis(b) => {
            g.k.space(b);
            0
        }
        Call::Init => {
            g.k.init();
            0
        }
        Call::Atom((s, z, a, r)) => g.k.atom(3, s, z, a, r[0], r[1], r[2]),
        Call::Lone => g.k.solve_one(),
        Call::Step(k) => {
            g.step(k);
            0
        }
        Call::Kind(z, m) => {
            g.mass(z, m);
            0
        }
        Call::One(m, mass) => {
            g.mass_one(m, mass);
            0
        }
        Call::Keep => {
            g.keep();
            0
        }
        Call::Meet => {
            let code = g.meet();
            if code != 0 {
                g.k.refuse(code, 0)
            } else {
                1
            }
        }
        Call::Lag(w, o) => g.lag(w, o),
        Call::Body(w, o) => g.whole_body(w, o),
    }
}

fn hex(v: f64) -> String {
    format!("\"0x{:016x}\"", v.to_bits())
}

/// The record after a call that returned `ret`; `engine/kernel/PINS4G_SHAPE.md` names its fields.
pub fn record(g: &Lag4, c: Call, ret: i32) -> String {
    let h = &g.k.head;
    let solved = matches!(c, Call::Lone | Call::Lag(..) | Call::Body(..)) && (ret == 1);
    let whole = [ret, h.atoms, h.electrons, h.functions, h.solves, h.refusals, h.why, g.nuclei as i32, g.solves];
    let mut out: Vec<String> = whole.iter().map(|v| v.to_string()).collect();
    out.extend([h.energy[0], g.h, g.det, g.weigh(), g.body[0], g.body[1], g.body[2]].map(hex));
    out.push(hex(if solved { g.kinetic() } else { 0.0 }));
    out.push(format!("\"0x{:016x}\"", g.k.stage(4)));
    out.extend((0..4).map(|i| format!("\"0x{:016x}\"", g.stage(i))));
    format!("[{}]", out.join(","))
}

/// A call as `pins4g.json` gives it: the export, then its arguments, a whole number as it is and an f64 by its bits.
fn call_json(c: Call) -> String {
    match c {
        Call::Basis(b) => format!("[\"b_basis\",{b}]"),
        Call::Init => "[\"t_init\"]".to_string(),
        Call::Atom((s, z, a, r)) => format!("[\"t_atom\",{s},{z},{a},{}]", r.map(hex).join(",")),
        Call::Lone => "[\"e_solve\"]".to_string(),
        Call::Step(k) => format!("[\"g_step\",{k}]"),
        Call::Kind(z, m) => format!("[\"g_kind\",{z},{}]", hex(m)),
        Call::One(m, mass) => format!("[\"g_one\",{m},{}]", hex(mass)),
        Call::Keep => "[\"g_keep\"]".to_string(),
        Call::Meet => "[\"g_meet\"]".to_string(),
        Call::Lag(w, o) => format!("[\"g_lag\",{w},{o}]"),
        Call::Body(w, o) => format!("[\"g_body\",{w},{o}]"),
    }
}

/// A script's records, one after every call.
pub fn records(calls: &[Call]) -> String {
    let mut g = Lag4::new();
    let list: Vec<String> = calls
        .iter()
        .map(|&c| {
            let ret = run(&mut g, c);
            record(&g, c, ret)
        })
        .collect();
    list.join(",\n")
}

/// `engine/kernel/pins4g.json`: every script's calls and its records.
pub fn pins_json() -> String {
    let all = scripts();
    let mut out = String::from("{\n\"calls\":{\n");
    for (i, (name, calls)) in all.iter().enumerate() {
        let list: Vec<String> = calls.iter().map(|&c| call_json(c)).collect();
        out.push_str(&format!("\"{name}\":[\n{}\n]{}\n", list.join(",\n"), if (i + 1) < all.len() { "," } else { "" }));
    }
    out.push_str("},\n\"records\":{\n");
    for (i, (name, calls)) in all.iter().enumerate() {
        out.push_str(&format!("\"{name}\":[\n{}\n]{}\n", records(calls), if (i + 1) < all.len() { "," } else { "" }));
    }
    out.push_str("}\n}\n");
    out
}
