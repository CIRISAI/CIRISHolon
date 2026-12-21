//! Liquid water by molecular dynamics: rigid TIP3P molecules in a slab, periodic across and
//! walled above and below, stepped by leapfrog with SHAKE holding every bond and the H-H
//! distance, the pair forces cut off with a shifted force, and a Berendsen bath at 300 K.
//!
//! Units: ångström, picosecond, atomic mass unit, kJ per mole, kelvin, elementary charge.
//! One kJ/mol of force per ångström on one amu is 100 Å/ps², hence [`ACCEL`].
//!
//! The model is TIP3P (Jorgensen et al. 1983): O-H 0.9572 Å, H-O-H 104.52 degrees, charges
//! -0.834 on the oxygen and +0.417 on each hydrogen, and a Lennard-Jones centre on the oxygen
//! alone (sigma 3.15061 Å, epsilon 0.6364 kJ/mol). The pair forces are cut off at [`RC`] by the
//! shifted-force form (the energy and the force both go to zero at the cut), and a pair of
//! molecules is taken whole or not at all by the distance between their oxygens.
//!
//! The state starts from the equilibrated slab in `data/water_slab.txt` ([`WaterMd::slab`]),
//! written by `examples/export_water_slab.rs` with this same code; stepping from it needs no
//! relaxation. It is a small, cheap slab for a phone (144 molecules, 0.5 ms a step), where the
//! engine's other waters ([`crate::mw_water`], the full [`crate::sim::Sim`]) are for campaigns.
//! No `std::thread`: it builds for `wasm32-unknown-unknown`.

/// Atomic masses (amu): oxygen, hydrogen, hydrogen.
pub const MASS: [f64; 3] = [15.9994, 1.008, 1.008];
/// Partial charges (e).
pub const CHARGE: [f64; 3] = [-0.834, 0.417, 0.417];
/// O-H and H-O-H of the rigid molecule (Å, degrees).
pub const OH: f64 = 0.9572;
pub const HOH_DEG: f64 = 104.52;
/// Lennard-Jones on the oxygens: sigma (Å) and epsilon (kJ/mol).
pub const SIGMA: f64 = 3.150_61;
pub const EPSILON: f64 = 0.6364;
/// Coulomb's constant in kJ/mol Å per e squared.
pub const COULOMB: f64 = 1389.354_576;
/// Boltzmann's constant, kJ/mol/K.
pub const K_B: f64 = 0.008_314_462_6;
/// kJ/mol per Å on one amu, in Å/ps².
pub const ACCEL: f64 = 100.0;
/// The cut-off of every site-site pair (Å) and the oxygen-oxygen distance inside which two
/// molecules are looked at at all (a site is at most [`OH`] from its oxygen).
pub const RC: f64 = 6.0;
const R_MOL: f64 = RC + 2.0 * OH;
/// A neighbour list holds every pair inside `R_MOL + SKIN`, and is rebuilt when an oxygen has
/// moved half of `SKIN`.
const SKIN: f64 = 1.6;
/// A hydrogen bond: the hydrogen within this of the acceptor's oxygen (Å).
pub const HBOND_REACH: f64 = 2.4;
/// The time step (ps).
pub const DT: f64 = 0.0025;
/// Molecules a side across the slab and layers deep: 6 by 6 by 4 is 144 molecules in a box 18.6 Å
/// a side, at the liquid's 33.4 molecules per nm^3 before the slab relaxes.
pub const SIDE: usize = 6;
pub const LAYERS: usize = 4;
/// Molecules per cubic ångström in the liquid, and the lattice spacing that gives it (Å).
pub const DENSITY: f64 = 0.0334;
pub fn spacing() -> f64 {
    (1.0 / DENSITY).cbrt()
}

/// The equilibrated slab this module starts the live water from.
pub const SLAB: &str = include_str!("../data/water_slab.txt");

/// A rigid-water slab: `n` molecules, three sites each (O, H, H, consecutive).
#[derive(Clone)]
pub struct WaterMd {
    pub n: usize,
    /// The side of the periodic box across (Å); x and y are periodic, z is not.
    pub side: f64,
    pub r: Vec<[f64; 3]>,
    /// Velocities at the half step ahead of `r` (leapfrog).
    pub v: Vec<[f64; 3]>,
    f: Vec<[f64; 3]>,
    /// The potential energy at the last force evaluation (kJ/mol).
    pub epot: f64,
    /// Time elapsed (ps).
    pub time: f64,
    /// The floor and the ceiling (Å): a spring on any molecule's oxygen past either.
    pub floor: f64,
    pub ceiling: f64,
    /// The bath: (kelvin, relaxation time in ps), or none for constant energy.
    pub bath: Option<(f64, f64)>,
    pairs: Vec<(u32, u32)>,
    listed_at: Vec<[f64; 3]>,
    pub steps: u64,
}

fn sub(a: [f64; 3], b: [f64; 3]) -> [f64; 3] {
    [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
}
fn dot(a: [f64; 3], b: [f64; 3]) -> f64 {
    a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
}

/// The three sites of a molecule at oxygen `o`, turned by the rotation matrix `m` (rows).
pub fn sites(o: [f64; 3], m: [[f64; 3]; 3]) -> [[f64; 3]; 3] {
    let half = (0.5 * HOH_DEG).to_radians();
    let local = [[OH * half.sin(), 0.0, OH * half.cos()], [-OH * half.sin(), 0.0, OH * half.cos()]];
    let turn = |l: [f64; 3]| [o[0] + dot(m[0], l), o[1] + dot(m[1], l), o[2] + dot(m[2], l)];
    [o, turn(local[0]), turn(local[1])]
}

/// A rotation matrix from a unit quaternion.
pub fn rotation(q: [f64; 4]) -> [[f64; 3]; 3] {
    let n = (q[0] * q[0] + q[1] * q[1] + q[2] * q[2] + q[3] * q[3]).sqrt();
    let (w, x, y, z) = (q[0] / n, q[1] / n, q[2] / n, q[3] / n);
    [[1.0 - 2.0 * (y * y + z * z), 2.0 * (x * y - w * z), 2.0 * (x * z + w * y)], [2.0 * (x * y + w * z), 1.0 - 2.0 * (x * x + z * z), 2.0 * (y * z - w * x)], [2.0 * (x * z - w * y), 2.0 * (y * z + w * x), 1.0 - 2.0 * (x * x + y * y)]]
}

impl WaterMd {
    /// The shipped equilibrated slab, ready to step.
    pub fn slab() -> WaterMd {
        WaterMd::from_text(SLAB).expect("data/water_slab.txt parses")
    }

    /// A slab from sites and site velocities (each molecule's three consecutive), the sites
    /// projected back onto the rigid geometry.
    pub fn from_sites(side: f64, r: Vec<[f64; 3]>, v: Vec<[f64; 3]>, floor: f64, ceiling: f64) -> WaterMd {
        let n = r.len() / 3;
        let mut w = WaterMd { n, side, f: vec![[0.0; 3]; r.len()], r, v, epot: 0.0, time: 0.0, floor, ceiling, bath: Some((300.0, 0.5)), pairs: Vec::new(), listed_at: Vec::new(), steps: 0 };
        for m in 0..n {
            let q = [w.r[3 * m], w.r[3 * m + 1], w.r[3 * m + 2]];
            let mut p = q;
            shake(&mut p, &q);
            for k in 0..3 {
                w.r[3 * m + k] = p[k];
            }
        }
        w.relist();
        w.forces();
        w
    }

    /// A slab of `SIDE` by `SIDE` by `LAYERS` molecules on the lattice of the liquid's density,
    /// each turned at random (from `seed`) and moving at random at 300 K: the start of an
    /// equilibration, not a liquid yet.
    pub fn lattice(seed: u64) -> WaterMd {
        let mut rng = Splitmix(seed);
        let a = spacing();
        let (mut r, mut v) = (Vec::new(), Vec::new());
        let mut rigid = Vec::new();
        for k in 0..LAYERS {
            for j in 0..SIDE {
                for i in 0..SIDE {
                    let h = 0.5 * (SIDE as f64 - 1.0);
                    let o = [(i as f64 - h + 0.2 * rng.s()) * a, (j as f64 - h + 0.2 * rng.s()) * a, -(k as f64 + 0.2 * rng.s()) * a];
                    let q = [rng.s() + 1.5, rng.s(), rng.s(), rng.s()];
                    r.extend(sites(o, rotation(q)));
                    v.extend([[0.0; 3]; 3]);
                    let mt: f64 = MASS.iter().sum();
                    let sv = (K_B * 300.0 * ACCEL / mt).sqrt();
                    let sw = (K_B * 300.0 * ACCEL / 1.5).sqrt();
                    rigid.push(([sv * rng.g(), sv * rng.g(), sv * rng.g()], [sw * rng.g(), sw * rng.g(), sw * rng.g()]));
                }
            }
        }
        let side = SIDE as f64 * a;
        let floor = -(LAYERS as f64 - 1.0) * a - 1.5;
        let mut w = WaterMd::from_sites(side, r, v, floor, 12.0);
        for (m, (cv, om)) in rigid.into_iter().enumerate() {
            w.set_rigid_velocity(m, cv, om);
        }
        w
    }

    /// The state as text: a header line, then one line a molecule of its three sites, its
    /// centre's velocity and its angular velocity.
    pub fn to_text(&self, header: &str) -> String {
        let mut s = format!("# {header}\n{:.6} {:.6} {:.6} {}\n", self.side, self.floor, self.ceiling, self.n);
        for m in 0..self.n {
            let (cv, om) = self.rigid_velocity(m);
            let row: Vec<String> = (0..3).flat_map(|k| self.r[3 * m + k]).chain(cv).chain(om).map(|x| format!("{x:.6}")).collect();
            s += &row.join(" ");
            s.push('\n');
        }
        s
    }

    /// The state from [`WaterMd::to_text`]'s text.
    pub fn from_text(text: &str) -> Option<WaterMd> {
        let mut lines = text.lines().filter(|l| !l.starts_with('#'));
        let head: Vec<f64> = lines.next()?.split_whitespace().map(|x| x.parse().ok()).collect::<Option<_>>()?;
        let n = *head.get(3)? as usize;
        let (mut r, mut rigid) = (Vec::with_capacity(3 * n), Vec::with_capacity(n));
        for _ in 0..n {
            let x: Vec<f64> = lines.next()?.split_whitespace().map(|x| x.parse().ok()).collect::<Option<_>>()?;
            if x.len() != 15 {
                return None;
            }
            r.extend([[x[0], x[1], x[2]], [x[3], x[4], x[5]], [x[6], x[7], x[8]]]);
            rigid.push(([x[9], x[10], x[11]], [x[12], x[13], x[14]]));
        }
        let mut w = WaterMd::from_sites(head[0], r, vec![[0.0; 3]; 3 * n], head[1], head[2]);
        for (m, (cv, om)) in rigid.into_iter().enumerate() {
            w.set_rigid_velocity(m, cv, om);
        }
        Some(w)
    }

    /// The molecules' centre-of-mass velocities and angular velocities of the sites' motion,
    /// used to write a state that does not depend on how each site's velocity was reached.
    pub fn rigid_velocity(&self, m: usize) -> ([f64; 3], [f64; 3]) {
        let (s, v) = (&self.r[3 * m..3 * m + 3], &self.v[3 * m..3 * m + 3]);
        let mt: f64 = MASS.iter().sum();
        let (mut c, mut cv) = ([0.0; 3], [0.0; 3]);
        for k in 0..3 {
            for d in 0..3 {
                c[d] += MASS[k] * s[k][d] / mt;
                cv[d] += MASS[k] * v[k][d] / mt;
            }
        }
        // angular momentum about the centre and the inertia tensor, solved for omega
        let mut l = [0.0; 3];
        let mut i = [[0.0; 3]; 3];
        for k in 0..3 {
            let (d, u) = (sub(s[k], c), sub(v[k], cv));
            let x = [d[1] * u[2] - d[2] * u[1], d[2] * u[0] - d[0] * u[2], d[0] * u[1] - d[1] * u[0]];
            for a in 0..3 {
                l[a] += MASS[k] * x[a];
                for b in 0..3 {
                    i[a][b] += MASS[k] * (if a == b { dot(d, d) } else { 0.0 } - d[a] * d[b]);
                }
            }
        }
        (cv, solve3(i, l))
    }

    /// The sites' velocities for a molecule moving as a rigid body.
    pub fn set_rigid_velocity(&mut self, m: usize, cv: [f64; 3], omega: [f64; 3]) {
        let mt: f64 = MASS.iter().sum();
        let mut c = [0.0; 3];
        for k in 0..3 {
            for d in 0..3 {
                c[d] += MASS[k] * self.r[3 * m + k][d] / mt;
            }
        }
        for k in 0..3 {
            let d = sub(self.r[3 * m + k], c);
            let x = [omega[1] * d[2] - omega[2] * d[1], omega[2] * d[0] - omega[0] * d[2], omega[0] * d[1] - omega[1] * d[0]];
            self.v[3 * m + k] = [cv[0] + x[0], cv[1] + x[1], cv[2] + x[2]];
        }
    }

    fn min_image(&self, mut d: [f64; 3]) -> [f64; 3] {
        d[0] -= self.side * (d[0] / self.side).round();
        d[1] -= self.side * (d[1] / self.side).round();
        d
    }

    fn relist(&mut self) {
        self.pairs.clear();
        let lim = (R_MOL + SKIN).powi(2);
        for i in 0..self.n {
            for j in i + 1..self.n {
                let d = self.min_image(sub(self.r[3 * i], self.r[3 * j]));
                if dot(d, d) < lim {
                    self.pairs.push((i as u32, j as u32));
                }
            }
        }
        self.listed_at = (0..self.n).map(|m| self.r[3 * m]).collect();
    }

    /// The pairs of molecules the dynamics is looking at: oxygens within about 10 Å.
    pub fn pair_list(&self) -> &[(u32, u32)] {
        &self.pairs
    }

    /// The hydrogen bonds now: (donor molecule, its hydrogen 0 or 1, acceptor molecule), where
    /// the hydrogen is within [`HBOND_REACH`] of the acceptor's oxygen and the O-H...O angle
    /// is over 140 degrees (the common geometric criterion).
    pub fn hydrogen_bonds(&self) -> Vec<(u32, u8, u32)> {
        let mut out = Vec::new();
        let cos_limit = (140.0f64).to_radians().cos();
        for &(i, j) in &self.pairs {
            let (i, j) = (i as usize, j as usize);
            let o = self.min_image(sub(self.r[3 * j], self.r[3 * i]));
            if dot(o, o) > 3.6 * 3.6 {
                continue;
            }
            for (donor, acceptor, sign) in [(i, j, 1.0), (j, i, -1.0)] {
                let v = [sign * o[0], sign * o[1], sign * o[2]];
                for h in 0..2 {
                    let hs = sub(self.r[3 * donor + 1 + h], self.r[3 * donor]);
                    let to = sub(v, hs);
                    let r2 = dot(to, to);
                    if r2 >= HBOND_REACH * HBOND_REACH || r2 < 1.0 {
                        continue;
                    }
                    // the angle at the hydrogen, between its own oxygen and the acceptor's
                    let cos = -dot(hs, to) / (OH * r2.sqrt());
                    if cos < cos_limit {
                        out.push((donor as u32, h as u8, acceptor as u32));
                    }
                }
            }
        }
        out
    }

    /// Forces and potential energy at the present sites.
    pub fn forces(&mut self) {
        let moved = (0..self.n).map(|m| dot(sub(self.r[3 * m], self.listed_at[m]), sub(self.r[3 * m], self.listed_at[m]))).fold(0.0, f64::max);
        if moved > (0.5 * SKIN).powi(2) {
            self.relist();
        }
        for f in self.f.iter_mut() {
            *f = [0.0; 3];
        }
        let mut epot = 0.0;
        let rc2 = RC * RC;
        let (s6c, s12c) = ((SIGMA / RC).powi(6), (SIGMA / RC).powi(12));
        let vlj_c = 4.0 * EPSILON * (s12c - s6c);
        let flj_c = 24.0 * EPSILON * (2.0 * s12c - s6c) / RC;
        let l = self.side;
        for &(i, j) in &self.pairs {
            let (i, j) = (i as usize, j as usize);
            let (ri, rj) = (&self.r[3 * i..3 * i + 3], &self.r[3 * j..3 * j + 3]);
            // molecule j taken at its nearest image to molecule i
            let o = sub(ri[0], rj[0]);
            let shift = [l * (o[0] / l).round(), l * (o[1] / l).round(), 0.0];
            let oo = [o[0] - shift[0], o[1] - shift[1], o[2]];
            if dot(oo, oo) >= R_MOL * R_MOL {
                continue;
            }
            let mut fi = [[0.0; 3]; 3];
            let mut fj = [[0.0; 3]; 3];
            for a in 0..3 {
                for b in 0..3 {
                    let d = [ri[a][0] - rj[b][0] - shift[0], ri[a][1] - rj[b][1] - shift[1], ri[a][2] - rj[b][2]];
                    let r2 = d[0] * d[0] + d[1] * d[1] + d[2] * d[2];
                    if r2 >= rc2 {
                        continue;
                    }
                    let inv = 1.0 / r2.sqrt();
                    let r = r2 * inv;
                    let qq = COULOMB * CHARGE[a] * CHARGE[b];
                    // shifted force: V = qq (1/r - 1/rc + (r - rc)/rc^2), F = qq (1/r^2 - 1/rc^2); k = F / r
                    let mut e = qq * (inv - 1.0 / RC + (r - RC) / rc2);
                    let mut k = qq * inv * (inv * inv - 1.0 / rc2);
                    if a == 0 && b == 0 {
                        let s2 = SIGMA * SIGMA / r2;
                        let s6 = s2 * s2 * s2;
                        e += 4.0 * EPSILON * (s6 * s6 - s6) - vlj_c + (r - RC) * flj_c;
                        k += 24.0 * EPSILON * (2.0 * s6 * s6 - s6) / r2 - flj_c * inv;
                    }
                    epot += e;
                    for c in 0..3 {
                        fi[a][c] += k * d[c];
                        fj[b][c] -= k * d[c];
                    }
                }
            }
            for a in 0..3 {
                for c in 0..3 {
                    self.f[3 * i + a][c] += fi[a][c];
                    self.f[3 * j + a][c] += fj[a][c];
                }
            }
        }
        // the walls: a spring on each molecule's centre of mass, past the floor or the ceiling
        const K_WALL: f64 = 40.0;
        let mt: f64 = MASS.iter().sum();
        for m in 0..self.n {
            let z = (0..3).map(|k| MASS[k] * self.r[3 * m + k][2]).sum::<f64>() / mt;
            let push = if z < self.floor {
                epot += 0.5 * K_WALL * (self.floor - z).powi(2);
                K_WALL * (self.floor - z)
            } else if z > self.ceiling {
                epot += 0.5 * K_WALL * (z - self.ceiling).powi(2);
                -K_WALL * (z - self.ceiling)
            } else {
                0.0
            };
            if push != 0.0 {
                for k in 0..3 {
                    self.f[3 * m + k][2] += push * MASS[k] / mt;
                }
            }
        }
        self.epot = epot;
    }

    /// Kinetic energy of the sites' present velocities (kJ/mol).
    pub fn ekin(&self) -> f64 {
        let mut e = 0.0;
        for m in 0..self.n {
            for k in 0..3 {
                e += 0.5 * MASS[k] * dot(self.v[3 * m + k], self.v[3 * m + k]) / ACCEL;
            }
        }
        e
    }

    /// The temperature of the rigid molecules: six degrees of freedom each.
    pub fn temperature(&self) -> f64 {
        2.0 * self.ekin() / (K_B * 6.0 * self.n as f64)
    }

    /// One leapfrog step with SHAKE.
    pub fn step(&mut self, dt: f64) {
        for s in 0..3 * self.n {
            let k = s % 3;
            let a = ACCEL / MASS[k];
            for c in 0..3 {
                self.v[s][c] += self.f[s][c] * a * dt;
            }
        }
        for m in 0..self.n {
            let old = [self.r[3 * m], self.r[3 * m + 1], self.r[3 * m + 2]];
            let mut p = old;
            for k in 0..3 {
                for c in 0..3 {
                    p[k][c] += self.v[3 * m + k][c] * dt;
                }
            }
            shake(&mut p, &old);
            for k in 0..3 {
                for c in 0..3 {
                    self.v[3 * m + k][c] = (p[k][c] - old[k][c]) / dt;
                }
                self.r[3 * m + k] = p[k];
            }
        }
        self.time += dt;
        self.steps += 1;
        self.forces();
        if let Some((t0, tau)) = self.bath {
            let t = self.temperature().max(1.0);
            let lambda = (1.0 + dt / tau * (t0 / t - 1.0)).max(0.0).sqrt();
            for v in self.v.iter_mut() {
                for c in 0..3 {
                    v[c] *= lambda;
                }
            }
        }
    }

    /// Total energy with the kinetic part averaged over the half steps either side: the
    /// quantity a constant-energy run holds.
    pub fn energy(&self, kinetic_before: f64) -> f64 {
        self.epot + 0.5 * (kinetic_before + self.ekin())
    }
}

/// SHAKE: move the three sites `p` (a step taken from the rigid `q`) back to the rigid
/// geometry along the directions of `q`'s bonds.
pub fn shake(p: &mut [[f64; 3]; 3], q: &[[f64; 3]; 3]) {
    let half = (0.5 * HOH_DEG).to_radians();
    let hh = 2.0 * OH * half.sin();
    let cons = [(0usize, 1usize, OH * OH), (0, 2, OH * OH), (1, 2, hh * hh)];
    for _ in 0..200 {
        let mut worst = 0.0f64;
        for &(a, b, d2) in &cons {
            let s = sub(p[a], p[b]);
            let diff = d2 - dot(s, s);
            worst = worst.max((diff / d2).abs());
            let r = sub(q[a], q[b]);
            let g = diff / (2.0 * dot(s, r) * (1.0 / MASS[a] + 1.0 / MASS[b]));
            for c in 0..3 {
                p[a][c] += g * r[c] / MASS[a];
                p[b][c] -= g * r[c] / MASS[b];
            }
        }
        if worst < 1e-12 {
            break;
        }
    }
}

/// `a x = b` for a 3 by 3 `a` (Cramer's rule).
fn solve3(a: [[f64; 3]; 3], b: [f64; 3]) -> [f64; 3] {
    let det = |m: [[f64; 3]; 3]| m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]);
    let d = det(a);
    let mut out = [0.0; 3];
    for c in 0..3 {
        let mut m = a;
        for r in 0..3 {
            m[r][c] = b[r];
        }
        out[c] = det(m) / d;
    }
    out
}

/// A seeded stream for the lattice start: splitmix64.
struct Splitmix(u64);
impl Splitmix {
    fn u(&mut self) -> f64 {
        self.0 = self.0.wrapping_add(0x9e37_79b9_7f4a_7c15);
        let mut z = self.0;
        z = (z ^ (z >> 30)).wrapping_mul(0xbf58_476d_1ce4_e5b9);
        z = (z ^ (z >> 27)).wrapping_mul(0x94d0_49bb_1331_11eb);
        ((z ^ (z >> 31)) >> 11) as f64 / (1u64 << 53) as f64
    }
    /// In [-1, 1).
    fn s(&mut self) -> f64 {
        2.0 * self.u() - 1.0
    }
    /// Standard normal (Box-Muller).
    fn g(&mut self) -> f64 {
        let (a, b) = (self.u().max(1e-300), self.u());
        (-2.0 * a.ln()).sqrt() * (std::f64::consts::TAU * b).cos()
    }
}

impl WaterMd {
    /// The force on every site after the latest force pass (kJ/mol/Å), read only: the referee of
    /// the kernel's S5 tier compares it by bits (`engine/kernel/SPEC_S5.md`, Amendment 2 item 4).
    pub fn site_forces(&self) -> &[[f64; 3]] {
        &self.f
    }
}
