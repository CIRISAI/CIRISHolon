//! The weak sector: a coupling that acts on one handedness, carried by the reversal amplitude. Campaign WEAK-1, stake `conformance/unify/WEAK1_STAKE.md`.
//!
//! The reversal (mass) term becomes a field: a Higgs doublet of fixed length, one SU(2) rotor `Phi_n` per site, SU(2)_L x U(1)_Y gauged, the gauge
//! fields eliminated on the open chain (Gauss's law, `links.rs`). Per site the basis is `|j, m, m'> = sqrt(2j+1) D^j_{m m'}` truncated at `j <= jmax`:
//! left generators act on `m`, the hypercharge is `-m'/2` (the generator of `Phi -> Phi V^dagger`), `Phi_{ab}` raises `(m, m')` by `(a, b)` with the
//! Clebsch-Gordan matrix elements `sqrt((2j+1)/(2j'+1)) <j m; 1/2 a|j' m+a> <j m'; 1/2 b|j' m'+b>`.
//!
//! ```text
//! H = (2/v^2) Sum_n j_n(j_n+1) - (kappa/2) Sum_{n,ab} (Phi_{n,ab}^dag Phi_{n+1,ab} + h.c.) + (g^2/2) Sum_{n<L-1} (E_n + q_n)^2 + (g'^2/2) Sum_n (Y_n + qY_n)^2
//!       + lambda_J (Sum G)^2 + y0 Sum_ab (psi_{L,a}^dag Phi_{ab}^dag psi_{R,b} + h.c.),      kappa = v^2/2
//! ```
//!
//! The electric term is `Sum_{p,q} c_{pq} G_p . G_q` over the generator-carrying slots (the rotors and, optionally, one four-orbital fermion slot) with
//! `c_{pq} = L-1-max(pos_p, pos_q)`. The Hamiltonian is split once into sparse pieces (hopping, `Sum c_{pq} X_{pq}`, `Sum X_{pq}`, Yukawa, a bare mass for
//! the gauge-invariance plant) and a diagonal built per parameter set, so a cell with another `(v, g, g')` costs a matrix-vector product and not a rebuild.
//! Std only.

use std::f64::consts::PI;

/// Per-site truncation, `jmax2 = 2 jmax`.
#[derive(Clone, Debug)]
pub struct SiteTab {
    pub jmax2: usize,
    pub n: usize,
    pub j2: Vec<i32>,
    pub m2: Vec<i32>,
    pub mp2: Vec<i32>,
    pub cas: Vec<f64>,
    /// `phi[2 a + b][s]`: the states `Phi_ab |s>` (index 0 is `+1/2`, 1 is `-1/2`).
    pub phi: Vec<Vec<Vec<(usize, f64)>>>,
    /// `phid[2 a + b][s]`: `Phi_ab^dag |s>`.
    pub phid: Vec<Vec<Vec<(usize, f64)>>>,
    pub lp: Vec<Option<(usize, f64)>>,
    pub lm: Vec<Option<(usize, f64)>>,
    pub rp: Vec<Option<(usize, f64)>>,
    pub rm: Vec<Option<(usize, f64)>>,
}

fn offset(j2: usize) -> usize {
    (0..j2).map(|k| (k + 1) * (k + 1)).sum()
}

impl SiteTab {
    pub fn index(j2: i32, m2: i32, mp2: i32) -> usize {
        let o = offset(j2 as usize);
        o + (((m2 + j2) / 2) as usize) * (j2 as usize + 1) + ((mp2 + j2) / 2) as usize
    }

    pub fn new(jmax2: usize) -> Self {
        let n = offset(jmax2 + 1);
        let (mut j2v, mut m2v, mut mp2v) = (vec![0; n], vec![0; n], vec![0; n]);
        for j2 in 0..=jmax2 as i32 {
            let mut m2 = -j2;
            while m2 <= j2 {
                let mut mp2 = -j2;
                while mp2 <= j2 {
                    let s = Self::index(j2, m2, mp2);
                    j2v[s] = j2;
                    m2v[s] = m2;
                    mp2v[s] = mp2;
                    mp2 += 2;
                }
                m2 += 2;
            }
        }
        let cas: Vec<f64> = j2v.iter().map(|&j| (j as f64 / 2.0) * (j as f64 / 2.0 + 1.0)).collect();
        let mut phi = vec![vec![Vec::new(); n]; 4];
        let mut phid = vec![vec![Vec::new(); n]; 4];
        for s in 0..n {
            for ai in 0..2 {
                for bi in 0..2 {
                    let (a2, b2) = (1 - 2 * ai as i32, 1 - 2 * bi as i32);
                    for dj in [1i32, -1] {
                        let jp2 = j2v[s] + dj;
                        if jp2 < 0 || jp2 > jmax2 as i32 {
                            continue;
                        }
                        let (mu2, mup2) = (m2v[s] + a2, mp2v[s] + b2);
                        if mu2.abs() > jp2 || mup2.abs() > jp2 {
                            continue;
                        }
                        let c = (((j2v[s] + 1) as f64) / ((jp2 + 1) as f64)).sqrt() * cg(j2v[s], m2v[s], a2, jp2) * cg(j2v[s], mp2v[s], b2, jp2);
                        if c != 0.0 {
                            let t = Self::index(jp2, mu2, mup2);
                            phi[2 * ai + bi][s].push((t, c));
                            phid[2 * ai + bi][t].push((s, c));
                        }
                    }
                }
            }
        }
        let ladder = |plus: bool, right: bool| -> Vec<Option<(usize, f64)>> {
            (0..n)
                .map(|s| {
                    let (j2, m2, mp2) = (j2v[s], m2v[s], mp2v[s]);
                    let mm = if right { mp2 } else { m2 };
                    let c = if plus { (((j2 - mm) * (j2 + mm + 2)) as f64).sqrt() / 2.0 } else { (((j2 + mm) * (j2 - mm + 2)) as f64).sqrt() / 2.0 };
                    let d = if plus { 2 } else { -2 };
                    if (plus && mm + 2 > j2) || (!plus && mm - 2 < -j2) {
                        return None;
                    }
                    let t = if right { Self::index(j2, m2, mp2 + d) } else { Self::index(j2, m2 + d, mp2) };
                    Some((t, c))
                })
                .collect()
        };
        let (lp, lm, rp, rm) = (ladder(true, false), ladder(false, false), ladder(true, true), ladder(false, true));
        SiteTab { jmax2, n, j2: j2v, m2: m2v, mp2: mp2v, cas, phi, phid, lp, lm, rp, rm }
    }
}

/// `<j m; 1/2 a | j' m+a>` for `j' = j +- 1/2`, all arguments doubled.
fn cg(j2: i32, m2: i32, a2: i32, jp2: i32) -> f64 {
    let den = 2.0 * (j2 + 1) as f64;
    if jp2 == j2 + 1 {
        if a2 == 1 { (((j2 + m2 + 2) as f64) / den).sqrt() } else { (((j2 - m2 + 2) as f64) / den).sqrt() }
    } else if a2 == 1 {
        -(((j2 - m2) as f64) / den).sqrt()
    } else {
        (((j2 + m2) as f64) / den).sqrt()
    }
}

/// The kind of slot that carries gauge charge.
#[derive(Clone, Debug)]
struct Slot {
    pos: usize,
    n: usize,
    /// `2 G^3`, `2 Y`, `G.G` of each local state.
    g3: Vec<i32>,
    y2: Vec<i32>,
    cas: Vec<f64>,
    gp: Vec<Option<(usize, f64)>>,
    gm: Vec<Option<(usize, f64)>>,
}

/// Fermion register: orbitals bit 0 `psi_{L,+1/2}`, bit 1 `psi_{L,-1/2}`, bit 2 `psi_{R,+1/2}`, bit 3 `psi_{R,-1/2}`.
fn bilinear(f: u32, create: u32, annihilate: u32) -> Option<(u32, f64)> {
    if f & (1 << annihilate) == 0 {
        return None;
    }
    let s1 = if (f & ((1 << annihilate) - 1)).count_ones() % 2 == 0 { 1.0 } else { -1.0 };
    let f1 = f & !(1 << annihilate);
    if f1 & (1 << create) != 0 {
        return None;
    }
    let s2 = if (f1 & ((1 << create) - 1)).count_ones() % 2 == 0 { 1.0 } else { -1.0 };
    Some((f1 | (1 << create), s1 * s2))
}

#[derive(Clone, Debug)]
pub struct Config {
    pub l: usize,
    pub jmax2: usize,
    /// `(chain site, number of fermions)` of the four-orbital reversal site.
    pub fermion: Option<(usize, u32)>,
    /// `Some(q2)`: total `G^3 = 0` and total `Y = q2/2` imposed; `None`: every state (small spaces, algebra tests).
    pub sector: Option<i32>,
    /// Build the bare-mass piece (the gauge-invariance plant); needs `sector = None`.
    pub bare: bool,
}

#[derive(Clone, Debug)]
pub struct Params {
    pub v: f64,
    pub g: f64,
    pub gp: f64,
    pub lambda: f64,
    pub y0: f64,
    pub bare: f64,
    /// Override of the kinetic coefficient `2/v^2` and of `kappa = v^2/2`.
    pub kin: Option<f64>,
    pub kappa: Option<f64>,
    /// Static probe pair `(s1, s2, t, y)`.
    pub probe: Option<(usize, usize, f64, f64)>,
}

impl Params {
    pub fn new(v: f64, g: f64, gp: f64) -> Self {
        Params { v, g, gp, lambda: 10.0, y0: 0.0, bare: 0.0, kin: None, kappa: None, probe: None }
    }
}

#[derive(Clone, Debug, Default)]
struct Csr {
    rp: Vec<usize>,
    col: Vec<u32>,
    /// Values are stored as indices into `tab` (the Clebsch-Gordan products take a few hundred distinct values), 6 bytes an entry.
    vi: Vec<u16>,
    tab: Vec<f64>,
    map: std::collections::HashMap<u64, u16>,
}

impl Csr {
    fn with_rows(d: usize) -> Self {
        Csr { rp: vec![0; d + 1], ..Default::default() }
    }

    fn push(&mut self, col: u32, val: f64) {
        let key = val.to_bits();
        let ix = match self.map.get(&key) {
            Some(&i) => i,
            None => {
                assert!(self.tab.len() < 65535, "too many distinct matrix elements");
                self.tab.push(val);
                self.map.insert(key, (self.tab.len() - 1) as u16);
                (self.tab.len() - 1) as u16
            }
        };
        self.col.push(col);
        self.vi.push(ix);
    }

    fn close_row(&mut self, i: usize) {
        self.rp[i + 1] = self.col.len();
    }

    fn mul_add(&self, c: f64, v: &[f64], out: &mut [f64]) {
        if c == 0.0 || self.col.is_empty() {
            return;
        }
        for i in 0..out.len() {
            let mut s = 0.0;
            for k in self.rp[i]..self.rp[i + 1] {
                s += self.tab[self.vi[k] as usize] * v[self.col[k] as usize];
            }
            out[i] += c * s;
        }
    }
}

pub struct Model {
    pub cfg: Config,
    pub site: SiteTab,
    slots: Vec<Slot>,
    radix: Vec<usize>,
    mult: Vec<u64>,
    codes: Vec<u64>,
    hop: Csr,
    xc: Csr,
    x1: Csr,
    yuk: Csr,
    bare: Csr,
}

fn fermion_slot(pos: usize, nf: u32) -> (Slot, Vec<u32>) {
    let states: Vec<u32> = (0..16u32).filter(|f| f.count_ones() == nf).collect();
    let loc = |f: u32| states.iter().position(|&x| x == f).unwrap();
    let mut g3 = Vec::new();
    let mut y2 = Vec::new();
    let mut cas = Vec::new();
    let (mut gp, mut gm) = (Vec::new(), Vec::new());
    for &f in &states {
        let bit = |b: u32| ((f >> b) & 1) as i32;
        g3.push(bit(0) - bit(1));
        y2.push(bit(2) - bit(3));
        cas.push(if bit(0) + bit(1) == 1 { 0.75 } else { 0.0 });
        gp.push(bilinear(f, 0, 1).map(|(t, s)| (loc(t), s)));
        gm.push(bilinear(f, 1, 0).map(|(t, s)| (loc(t), s)));
    }
    (Slot { pos, n: states.len(), g3, y2, cas, gp, gm }, states)
}

impl Model {
    pub fn build(cfg: &Config) -> Model {
        let l = cfg.l;
        assert!(l >= 2 && l <= 8);
        let site = SiteTab::new(cfg.jmax2);
        let mut slots: Vec<Slot> = Vec::new();
        for p in 0..l {
            slots.push(Slot {
                pos: p,
                n: site.n,
                g3: site.m2.clone(),
                y2: site.mp2.iter().map(|&x| -x).collect(),
                cas: site.cas.clone(),
                gp: site.lp.clone(),
                gm: site.lm.clone(),
            });
        }
        let mut fstates: Vec<u32> = Vec::new();
        if let Some((sf, nf)) = cfg.fermion {
            let (s, st) = fermion_slot(sf, nf);
            slots.push(s);
            fstates = st;
        }
        let radix: Vec<usize> = slots.iter().map(|s| s.n).collect();
        let np = slots.len();
        let mut mult = vec![1u64; np];
        for p in (0..np - 1).rev() {
            mult[p] = mult[p + 1] * radix[p + 1] as u64;
        }
        // enumerate the sector (codes come out ascending)
        let mut codes: Vec<u64> = Vec::new();
        {
            let sector = cfg.sector;
            let mut idx = vec![0usize; np];
            fn rec(p: usize, np: usize, slots: &Vec<Slot>, mult: &Vec<u64>, idx: &mut Vec<usize>, g: i32, y: i32, code: u64, sector: Option<i32>, out: &mut Vec<u64>) {
                if p == np {
                    if sector.map_or(true, |q| g == 0 && y == q) {
                        out.push(code);
                    }
                    return;
                }
                for s in 0..slots[p].n {
                    idx[p] = s;
                    rec(p + 1, np, slots, mult, idx, g + slots[p].g3[s], y + slots[p].y2[s], code + s as u64 * mult[p], sector, out);
                }
            }
            rec(0, np, &slots, &mult, &mut idx, 0, 0, 0, sector, &mut codes);
        }
        let mut m = Model { cfg: cfg.clone(), site, slots, radix, mult, codes, hop: Csr::default(), xc: Csr::default(), x1: Csr::default(), yuk: Csr::default(), bare: Csr::default() };
        m.build_sparse(&fstates);
        m
    }

    pub fn dim(&self) -> usize {
        self.codes.len()
    }

    fn decode(&self, code: u64, s: &mut [usize]) {
        for p in 0..self.slots.len() {
            s[p] = ((code / self.mult[p]) % self.radix[p] as u64) as usize;
        }
    }

    fn lookup(&self, code: u64) -> Option<u32> {
        self.codes.binary_search(&code).ok().map(|i| i as u32)
    }

    fn build_sparse(&mut self, fstates: &[u32]) {
        let l = self.cfg.l;
        let np = self.slots.len();
        let d = self.dim();
        let mut hop = Csr::with_rows(d);
        let (mut xc, mut x1, mut yuk, mut bare) = (Csr::with_rows(d), Csr::with_rows(d), Csr::with_rows(d), Csr::with_rows(d));
        let mut s = vec![0usize; np];
        let floc = |f: u32| fstates.iter().position(|&x| x == f);
        for i in 0..d {
            let code = self.codes[i];
            self.decode(code, &mut s);
            // hopping
            for n in 0..l - 1 {
                for ab in 0..4 {
                    for (first, second) in [(n, n + 1), (n + 1, n)] {
                        for &(t1, c1) in &self.site.phid[ab][s[first]] {
                            for &(t2, c2) in &self.site.phi[ab][s[second]] {
                                let tc = code - s[first] as u64 * self.mult[first] + t1 as u64 * self.mult[first] - s[second] as u64 * self.mult[second] + t2 as u64 * self.mult[second];
                                if let Some(j) = self.lookup(tc) {
                                    hop.push(j, c1 * c2);
                                }
                            }
                        }
                    }
                }
            }
            hop.close_row(i);
            // exchange 1/2 (G+_p G-_q + G-_p G+_q), p < q
            for p in 0..np {
                for q in p + 1..np {
                    let cpq = (l - 1 - self.slots[p].pos.max(self.slots[q].pos)) as f64;
                    for (a, b) in [(p, q), (q, p)] {
                        // G+_a G-_b
                        if let (Some((ta, ca)), Some((tb, cb))) = (self.slots[a].gp[s[a]], self.slots[b].gm[s[b]]) {
                            let tc = code - s[a] as u64 * self.mult[a] + ta as u64 * self.mult[a] - s[b] as u64 * self.mult[b] + tb as u64 * self.mult[b];
                            if let Some(j) = self.lookup(tc) {
                                let c = 0.5 * ca * cb;
                                x1.push(j, c);
                                if cpq != 0.0 {
                                    xc.push(j, c * cpq);
                                }
                            }
                        }
                    }
                }
            }
            x1.close_row(i);
            xc.close_row(i);
            // Yukawa and bare mass at the fermion slot
            if let Some((sf, _)) = self.cfg.fermion {
                let fs = np - 1;
                let f = fstates[s[fs]];
                for ai in 0..2u32 {
                    for bi in 0..2u32 {
                        let ab = (2 * ai + bi) as usize;
                        // psi_{L,a}^dag Phi_ab^dag psi_{R,b}
                        if let Some((f2, sg)) = bilinear(f, ai, 2 + bi) {
                            for &(t, c) in &self.site.phid[ab][s[sf]] {
                                let tc = code - s[sf] as u64 * self.mult[sf] + t as u64 * self.mult[sf] - s[fs] as u64 * self.mult[fs] + floc(f2).unwrap() as u64 * self.mult[fs];
                                if let Some(j) = self.lookup(tc) {
                                    yuk.push(j, sg * c);
                                }
                            }
                        }
                        // h.c.: Phi_ab psi_{R,b}^dag psi_{L,a}
                        if let Some((f2, sg)) = bilinear(f, 2 + bi, ai) {
                            for &(t, c) in &self.site.phi[ab][s[sf]] {
                                let tc = code - s[sf] as u64 * self.mult[sf] + t as u64 * self.mult[sf] - s[fs] as u64 * self.mult[fs] + floc(f2).unwrap() as u64 * self.mult[fs];
                                if let Some(j) = self.lookup(tc) {
                                    yuk.push(j, sg * c);
                                }
                            }
                        }
                    }
                }
                if self.cfg.bare {
                    for ai in 0..2u32 {
                        for (cr, an) in [(ai, 2 + ai), (2 + ai, ai)] {
                            if let Some((f2, sg)) = bilinear(f, cr, an) {
                                let tc = code - s[fs] as u64 * self.mult[fs] + floc(f2).unwrap() as u64 * self.mult[fs];
                                if let Some(j) = self.lookup(tc) {
                                    bare.push(j, sg);
                                }
                            }
                        }
                    }
                }
            }
            yuk.close_row(i);
            bare.close_row(i);
        }
        self.hop = hop;
        self.xc = xc;
        self.x1 = x1;
        self.yuk = yuk;
        self.bare = bare;
    }

    fn c_pq(&self, p: usize, q: usize) -> f64 {
        (self.cfg.l - 1 - self.slots[p].pos.max(self.slots[q].pos)) as f64
    }

    /// The diagonal of `H` for these parameters.
    pub fn diagonal(&self, pr: &Params) -> Vec<f64> {
        let np = self.slots.len();
        let l = self.cfg.l;
        let u = pr.kin.unwrap_or(2.0 / (pr.v * pr.v));
        let (g2, gp2, lam) = (pr.g * pr.g, pr.gp * pr.gp, pr.lambda);
        let mut kp = vec![0.0; np];
        let (mut pt, mut py, mut pconst) = (0.0, 0.0, 0.0);
        if let Some((s1, s2, t, y)) = pr.probe {
            for p in 0..np {
                let pos = self.slots[p].pos;
                kp[p] = (s1.max(pos)..s2).filter(|&n| n <= l - 2).count() as f64;
            }
            pt = g2 * t;
            py = gp2 * y;
            pconst = 0.5 * (g2 * t * t + gp2 * y * y) * ((s2 - s1) as f64);
        }
        let mut diag = vec![0.0; self.dim()];
        let mut s = vec![0usize; np];
        for i in 0..self.dim() {
            self.decode(self.codes[i], &mut s);
            let mut e = pconst;
            for p in 0..np {
                let sl = &self.slots[p];
                let g3 = sl.g3[s[p]] as f64 / 2.0;
                let y = sl.y2[s[p]] as f64 / 2.0;
                if p < l {
                    e += u * sl.cas[s[p]];
                }
                let cpp = (l - 1 - sl.pos) as f64;
                e += (0.5 * g2 * cpp + lam) * sl.cas[s[p]] + 0.5 * gp2 * cpp * y * y;
                e += pt * kp[p] * g3 + py * kp[p] * y;
                for q in p + 1..np {
                    let c = self.c_pq(p, q);
                    let g3q = self.slots[q].g3[s[q]] as f64 / 2.0;
                    let yq = self.slots[q].y2[s[q]] as f64 / 2.0;
                    e += (g2 * c + 2.0 * lam) * g3 * g3q + gp2 * c * y * yq;
                }
            }
            diag[i] = e;
        }
        diag
    }

    /// `out = H v` with a diagonal computed beforehand by [`Model::diagonal`].
    pub fn apply(&self, pr: &Params, diag: &[f64], v: &[f64], out: &mut [f64]) {
        for i in 0..out.len() {
            out[i] = diag[i] * v[i];
        }
        let kappa = pr.kappa.unwrap_or(pr.v * pr.v / 2.0);
        self.hop.mul_add(-0.5 * kappa, v, out);
        self.xc.mul_add(pr.g * pr.g, v, out);
        self.x1.mul_add(2.0 * pr.lambda, v, out);
        self.yuk.mul_add(pr.y0, v, out);
        self.bare.mul_add(pr.bare, v, out);
    }

    /// The lowest `nvals` distinct eigenvalues of `H`.
    pub fn spectrum(&self, pr: &Params, nvals: usize, tol: f64, max_iter: usize) -> Vec<f64> {
        let diag = self.diagonal(pr);
        lanczos(self.dim(), nvals, tol, max_iter, |v, o| self.apply(pr, &diag, v, o))
    }

    /// Dense `H` (small spaces).
    pub fn dense(&self, pr: &Params) -> Vec<Vec<f64>> {
        let d = self.dim();
        let diag = self.diagonal(pr);
        let mut m = vec![vec![0.0; d]; d];
        let (mut v, mut o) = (vec![0.0; d], vec![0.0; d]);
        for j in 0..d {
            v[j] = 1.0;
            self.apply(pr, &diag, &v, &mut o);
            for i in 0..d {
                m[i][j] = o[i];
            }
            v[j] = 0.0;
        }
        m
    }

    /// Dense `G^+_tot = Sum_p G^+_p` (rows are targets); needs `sector = None`.
    pub fn gplus_dense(&self) -> Vec<Vec<f64>> {
        let d = self.dim();
        let np = self.slots.len();
        let mut m = vec![vec![0.0; d]; d];
        let mut s = vec![0usize; np];
        for i in 0..d {
            let code = self.codes[i];
            self.decode(code, &mut s);
            for p in 0..np {
                if let Some((t, c)) = self.slots[p].gp[s[p]] {
                    let tc = code - s[p] as u64 * self.mult[p] + t as u64 * self.mult[p];
                    if let Some(j) = self.lookup(tc) {
                        m[j as usize][i] += c;
                    }
                }
            }
        }
        m
    }

    /// Total `(2 G^3, 2 Y)` of every basis state.
    pub fn charges(&self) -> Vec<(i32, i32)> {
        let np = self.slots.len();
        let mut s = vec![0usize; np];
        (0..self.dim())
            .map(|i| {
                self.decode(self.codes[i], &mut s);
                (0..np).fold((0, 0), |a, p| (a.0 + self.slots[p].g3[s[p]], a.1 + self.slots[p].y2[s[p]]))
            })
            .collect()
    }
}

// ---- the harmonic limit -------------------------------------------------------------------------------------------------------------------------

fn path_laplacian(l: usize) -> Vec<Vec<f64>> {
    let mut b = vec![vec![0.0; l]; l];
    for n in 0..l - 1 {
        b[n][n] += 1.0;
        b[n + 1][n + 1] += 1.0;
        b[n][n + 1] -= 1.0;
        b[n + 1][n] -= 1.0;
    }
    b
}

/// `A = M^{-1}` of the harmonic limit: `1/I + g_eff^2 (L-1-max(m,m')) + 2 lambda`, `I = v^2/4` (or `1/(2 kin)`).
pub fn harmonic_a(l: usize, v: f64, g_eff: f64, lambda: f64, kin: Option<f64>) -> Vec<Vec<f64>> {
    let inv_i = 2.0 * kin.unwrap_or(2.0 / (v * v));
    let mut a = vec![vec![0.0; l]; l];
    for m in 0..l {
        for n in 0..l {
            let c = if m.max(n) <= l - 2 { (l - 1 - m.max(n)) as f64 } else { 0.0 };
            a[m][n] = g_eff * g_eff * c + 2.0 * lambda;
        }
        a[m][m] += inv_i;
    }
    a
}

fn cholesky(a: &Vec<Vec<f64>>) -> Vec<Vec<f64>> {
    let n = a.len();
    let mut l = vec![vec![0.0; n]; n];
    for i in 0..n {
        for j in 0..=i {
            let mut s = a[i][j];
            for k in 0..j {
                s -= l[i][k] * l[j][k];
            }
            l[i][j] = if i == j { s.sqrt() } else { s / l[j][j] };
        }
    }
    l
}

/// Normal-mode frequencies of the harmonic limit on an open chain of `l` sites (ascending). `K = v^2/4`.
pub fn harmonic_modes(l: usize, v: f64, g_eff: f64, lambda: f64) -> Vec<f64> {
    let k = v * v / 4.0;
    let a = harmonic_a(l, v, g_eff, lambda, None);
    let ch = cholesky(&a);
    let b = path_laplacian(l);
    // L^T (K b) L
    let mut t = vec![vec![0.0; l]; l];
    for i in 0..l {
        for j in 0..l {
            let mut s = 0.0;
            for x in 0..l {
                for y in 0..l {
                    s += ch[x][i] * k * b[x][y] * ch[y][j];
                }
            }
            t[i][j] = s;
        }
    }
    jacobi_eigenvalues(t).into_iter().map(|w| w.max(0.0).sqrt()).collect()
}

/// The lowest normal-mode frequency of the finite open chain: the harmonic prediction of the first gap.
pub fn harmonic_gap(l: usize, v: f64, g_eff: f64, lambda: f64) -> f64 {
    // the uniform mode (zero stiffness, huge inverse mass under the singlet penalty) is the global rotor, not an oscillator: skipped
    harmonic_modes(l, v, g_eff, lambda).into_iter().find(|&w| w > 1e-3).unwrap()
}

fn solve(a: &Vec<Vec<f64>>, b: &[f64]) -> Vec<f64> {
    let n = b.len();
    let mut m: Vec<Vec<f64>> = (0..n).map(|i| { let mut r = a[i].clone(); r.push(b[i]); r }).collect();
    for c in 0..n {
        let p = (c..n).max_by(|&x, &y| m[x][c].abs().partial_cmp(&m[y][c].abs()).unwrap()).unwrap();
        m.swap(c, p);
        for r in 0..n {
            if r != c {
                let f = m[r][c] / m[c][c];
                for k in c..=n {
                    let t = m[c][k];
                    m[r][k] -= f * t;
                }
            }
        }
    }
    (0..n).map(|i| m[i][n] / m[i][i]).collect()
}

/// The harmonic ground-state shift of a static probe pair `(s1, s2, t, y)` (exact in the harmonic limit): `(1/2) Sum_n (g^2 t^2 + g'^2 y^2) - (1/2) j^T M j`.
pub fn harmonic_probe(l: usize, v: f64, g: f64, gp: f64, lambda: f64, s1: usize, s2: usize, t: f64, y: f64) -> f64 {
    let g_eff = (g * g + gp * gp).sqrt();
    let a = harmonic_a(l, v, g_eff, lambda, None);
    let mut j = vec![0.0; l];
    for m in 0..l {
        for n in s1.max(m)..s2 {
            if n <= l - 2 {
                j[m] += g * g * t - gp * gp * y;
            }
        }
    }
    let x = solve(&a, &j);
    let jmj: f64 = j.iter().zip(&x).map(|(a, b)| a * b).sum();
    0.5 * (g * g * t * t + gp * gp * y * y) * ((s2 - s1) as f64) - 0.5 * jmj
}

pub fn pi() -> f64 {
    PI
}

// ---- Lanczos --------------------------------------------------------------------------------------------------------------------------------

fn dot(a: &[f64], b: &[f64]) -> f64 {
    a.iter().zip(b).map(|(x, y)| x * y).sum()
}

fn norm(a: &[f64]) -> f64 {
    dot(a, a).sqrt()
}

fn distinct(sorted: &[f64], n: usize) -> Vec<f64> {
    let mut out: Vec<f64> = Vec::new();
    for &e in sorted {
        if out.last().map_or(true, |&l| (e - l).abs() > 1e-7 * (1.0 + e.abs())) {
            out.push(e);
            if out.len() == n {
                break;
            }
        }
    }
    out
}

/// Lowest `nvals` distinct eigenvalues of a symmetric operator by Lanczos from a fixed start vector (full reorthogonalisation when the space is small,
/// ghost copies merged otherwise).
pub fn lanczos<F: Fn(&[f64], &mut [f64])>(d: usize, nvals: usize, tol: f64, max_iter: usize, apply: F) -> Vec<f64> {
    let max_iter = max_iter.min(d);
    let store = d <= 20000;
    let mut basis: Vec<Vec<f64>> = Vec::new();
    let mut s = 0x9E37_79B9_7F4A_7C15u64;
    let mut v: Vec<f64> = (0..d)
        .map(|_| {
            s ^= s << 13;
            s ^= s >> 7;
            s ^= s << 17;
            (s >> 11) as f64 / (1u64 << 53) as f64 - 0.5
        })
        .collect();
    let n0 = norm(&v);
    v.iter_mut().for_each(|e| *e /= n0);
    let mut v_prev = vec![0.0; d];
    let mut w = vec![0.0; d];
    let (mut alphas, mut betas): (Vec<f64>, Vec<f64>) = (Vec::new(), Vec::new());
    let mut last: Vec<f64> = Vec::new();
    let mut stable = 0;
    let mut values = Vec::new();
    for it in 0..max_iter {
        if store {
            basis.push(v.clone());
        }
        w.iter_mut().for_each(|e| *e = 0.0);
        apply(&v, &mut w);
        let al = dot(&v, &w);
        let bprev = if it == 0 { 0.0 } else { betas[it - 1] };
        for i in 0..d {
            w[i] -= al * v[i] + bprev * v_prev[i];
        }
        if store {
            for _ in 0..2 {
                for u in &basis {
                    let c = dot(u, &w);
                    for i in 0..d {
                        w[i] -= c * u[i];
                    }
                }
            }
        }
        let be = norm(&w);
        alphas.push(al);
        betas.push(be);
        let m = alphas.len();
        let check = (m >= 12 && m % 8 == 0) || be < 1e-12 || it + 1 == max_iter;
        if check {
            let mut dd = alphas.clone();
            let mut sub = vec![0.0; m];
            for i in 1..m {
                sub[i] = betas[i - 1];
            }
            tridiag_eigen(&mut dd, &mut sub, None);
            dd.sort_by(|a, b| a.partial_cmp(b).unwrap());
            let dist = distinct(&dd, nvals);
            let ok = dist.len() >= nvals && last.len() == dist.len() && dist.iter().zip(&last).all(|(a, b)| (a - b).abs() < tol);
            stable = if ok { stable + 1 } else { 0 };
            last = dist.clone();
            values = dist;
            if (stable >= 2 && m >= 24) || be < 1e-12 {
                break;
            }
        }
        if be < 1e-12 {
            break;
        }
        for i in 0..d {
            let t = w[i] / be;
            v_prev[i] = v[i];
            v[i] = t;
        }
    }
    values
}

/// Implicit QL for a symmetric tridiagonal matrix: diagonal `d`, `e[i] = T[i][i-1]` (`e[0]` unused). Eigenvalues come back in `d`; with `z` (start from
/// the identity) its columns become the eigenvectors.
pub fn tridiag_eigen(d: &mut [f64], e: &mut [f64], mut z: Option<&mut Vec<Vec<f64>>>) {
    let n = d.len();
    if n == 0 {
        return;
    }
    for i in 1..n {
        e[i - 1] = e[i];
    }
    e[n - 1] = 0.0;
    for l in 0..n {
        let mut iter = 0;
        loop {
            let mut m = l;
            while m < n - 1 {
                let dd = d[m].abs() + d[m + 1].abs();
                if e[m].abs() <= f64::EPSILON * dd {
                    break;
                }
                m += 1;
            }
            if m == l {
                break;
            }
            iter += 1;
            assert!(iter < 200, "tridiag_eigen: no convergence");
            let mut g = (d[l + 1] - d[l]) / (2.0 * e[l]);
            let mut r = g.hypot(1.0);
            g = d[m] - d[l] + e[l] / (g + r.copysign(g));
            let (mut s, mut c, mut p) = (1.0, 1.0, 0.0);
            let mut i = m;
            let mut underflow = false;
            while i > l {
                i -= 1;
                let f = s * e[i];
                let b = c * e[i];
                r = f.hypot(g);
                e[i + 1] = r;
                if r == 0.0 {
                    d[i + 1] -= p;
                    e[m] = 0.0;
                    underflow = true;
                    break;
                }
                s = f / r;
                c = g / r;
                g = d[i + 1] - p;
                r = (d[i] - g) * s + 2.0 * c * b;
                p = s * r;
                d[i + 1] = g + p;
                g = c * r - b;
                if let Some(z) = z.as_deref_mut() {
                    for row in z.iter_mut() {
                        let f = row[i + 1];
                        row[i + 1] = s * row[i] + c * f;
                        row[i] = c * row[i] - s * f;
                    }
                }
            }
            if underflow {
                continue;
            }
            d[l] -= p;
            e[l] = g;
            e[m] = 0.0;
        }
    }
}

/// Eigenvalues of a dense symmetric matrix by cyclic Jacobi, ascending.
pub fn jacobi_eigenvalues(mut a: Vec<Vec<f64>>) -> Vec<f64> {
    let n = a.len();
    for _sweep in 0..100 {
        let mut off = 0.0;
        for i in 0..n {
            for j in i + 1..n {
                off += a[i][j] * a[i][j];
            }
        }
        if off < 1e-26 {
            break;
        }
        for p in 0..n {
            for q in p + 1..n {
                if a[p][q].abs() < 1e-300 {
                    continue;
                }
                let theta = (a[q][q] - a[p][p]) / (2.0 * a[p][q]);
                let t = theta.signum() / (theta.abs() + (theta * theta + 1.0).sqrt());
                let t = if theta == 0.0 { 1.0 } else { t };
                let c = 1.0 / (t * t + 1.0).sqrt();
                let s = t * c;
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
            }
        }
    }
    let mut ev: Vec<f64> = (0..n).map(|i| a[i][i]).collect();
    ev.sort_by(|x, y| x.partial_cmp(y).unwrap());
    ev
}

