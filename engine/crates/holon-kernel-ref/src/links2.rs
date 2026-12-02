//! The S2 kernel's referee (`engine/kernel/SPEC_S2.md`): LINKS-1's SU(2) chain (four sites, two colours,
//! 36 states) as tables derived from `holon_unify::links`, and `Kernel2`, the mirror of sections 1 to 4.
//! Every sum and product is in SPEC_S2's order: no `mul_add`, no `.sum()`, no threads.

use holon_draw::{Instance, Kind};
use holon_unify::links::Chain;
use std::sync::OnceLock;

pub const D: usize = 36;
pub const MARK_BYTES: usize = 52;
pub const LEDGER_ROWS: usize = 256;
const DT: f64 = 0.125;

const FNV0: u64 = 0xcbf2_9ce4_8422_2325;

fn fnv(mut h: u64, bytes: &[u8]) -> u64 {
    for &b in bytes {
        h = (h ^ b as u64).wrapping_mul(0x0000_0100_0000_01b3);
    }
    h
}

/// FNV-1a 64 over a byte string (the pin writer hashes the table bytes with it).
pub fn fnv_bytes(bytes: &[u8]) -> u64 {
    fnv(FNV0, bytes)
}

// ---------------------------------------------------------------------------------------------
// the operator as the kernel reads it

/// A real symmetric 36 x 36 operator: the diagonal and the upper triangle (`i < j`, sorted, no zeros).
#[derive(Clone, Debug, PartialEq)]
pub struct Op {
    pub diag: [f64; 36],
    pub pairs: Vec<(u32, u32, f64)>,
}

impl Op {
    pub fn from_dense(m: &[Vec<f64>]) -> Op {
        assert_eq!(m.len(), D);
        let mut diag = [0.0f64; 36];
        let mut pairs = Vec::new();
        for i in 0..D {
            assert_eq!(m[i].len(), D);
            diag[i] = m[i][i];
            for j in (i + 1)..D {
                if m[i][j] != 0.0 {
                    pairs.push((i as u32, j as u32, m[i][j]));
                }
            }
        }
        Op { diag, pairs }
    }

    pub fn to_dense(&self) -> Vec<Vec<f64>> {
        let mut m = vec![vec![0.0; D]; D];
        for i in 0..D {
            m[i][i] = self.diag[i];
        }
        for &(i, j, h) in &self.pairs {
            m[i as usize][j as usize] = h;
            m[j as usize][i as usize] = h;
        }
        m
    }

    /// `<psi|O|psi>` in SPEC_S2 section 1's order.
    pub fn expect(&self, st: &[[f64; 2]; 36]) -> f64 {
        let mut acc = 0.0f64;
        for s in 0..D {
            let d = self.diag[s];
            let re = st[s][0];
            let im = st[s][1];
            acc = acc + d * ((re * re) + (im * im));
        }
        for &(i, j, h) in &self.pairs {
            let a = st[i as usize];
            let b = st[j as usize];
            acc = acc + (2.0 * h) * ((a[0] * b[0]) + (a[1] * b[1]));
        }
        acc
    }
}

// ---------------------------------------------------------------------------------------------
// our own second construction: basis indexing, hop, mass, site numbers, link fluxes

/// The masks of popcount 2 on four sites, ascending: the order `links.rs` ranks them in.
const MASKS: [u32; 6] = [0b0011, 0b0101, 0b0110, 0b1001, 0b1010, 0b1100];

/// The two colour masks of basis state `idx` (`idx = rank(colour 0) + 6 rank(colour 1)`).
pub fn decode(idx: usize) -> [u32; 2] {
    [MASKS[idx % 6], MASKS[idx / 6]]
}

pub fn index_of(f: [u32; 2]) -> usize {
    let r = |m: u32| MASKS.iter().position(|&x| x == m).expect("popcount 2 mask");
    r(f[0]) + 6 * r(f[1])
}

fn zeros() -> Vec<Vec<f64>> {
    vec![vec![0.0; D]; D]
}

/// `Σ_{n,c} (psi†_{n,c} psi_{n+1,c} + h.c.)`, entries 1, no sign (colour-major ordering), no diagonal.
pub fn hop_dense() -> Vec<Vec<f64>> {
    let mut m = zeros();
    for idx in 0..D {
        let f = decode(idx);
        for c in 0..2 {
            for n in 0..3 {
                let t = (f[c] >> n) & 3;
                if t == 1 || t == 2 {
                    let mut g = f;
                    g[c] ^= 3 << n;
                    m[index_of(g)][idx] += 1.0;
                }
            }
        }
    }
    m
}

/// `N_n`: the occupation of site `n` over both colours.
pub fn site_dense(n: usize) -> Vec<Vec<f64>> {
    let mut m = zeros();
    for idx in 0..D {
        let f = decode(idx);
        m[idx][idx] = (((f[0] >> n) & 1) + ((f[1] >> n) & 1)) as f64;
    }
    m
}

/// `Σ_n (−1)^n N_n`.
pub fn mass_dense() -> Vec<Vec<f64>> {
    let mut m = zeros();
    for n in 0..4 {
        let s = site_dense(n);
        let sg = if n % 2 == 0 { 1.0 } else { -1.0 };
        for i in 0..D {
            m[i][i] += sg * s[i][i];
        }
    }
    m
}

/// `L_n·L_n = Σ_{m≤n} Q_m² + 2 Σ_{p<q≤n} Q_p·Q_q` from the Fierz form (`links.rs` header, N = 2):
/// `Q_p² = 3 n (2 − n) / 4`; `Q_p·Q_q = ½[Σ_c n_pc n_qc − Σ_{i≠j} E^i_pq E^j_qp − n_p n_q / 2]`, where
/// `E^i_pq E^j_qp` moves a colour-i fermion from q to p and a colour-j one from p to q (signs from the
/// same-colour orbitals between p and q).
pub fn flux_dense(n: usize) -> Vec<Vec<f64>> {
    let mut m = zeros();
    for idx in 0..D {
        let f = decode(idx);
        let occ = |p: usize| (((f[0] >> p) & 1) + ((f[1] >> p) & 1)) as f64;
        let mut diag = 0.0f64;
        for p in 0..=n {
            let np = occ(p);
            diag += 0.75 * np * (2.0 - np);
        }
        for p in 0..=n {
            for q in (p + 1)..=n {
                let same = (((f[0] >> p) & (f[0] >> q)) & 1) as f64 + (((f[1] >> p) & (f[1] >> q)) & 1) as f64;
                diag += same - occ(p) * occ(q) / 2.0;
                let between = if q > p + 1 { ((1u32 << q) - 1) & !((1u32 << (p + 1)) - 1) } else { 0 };
                for i in 0..2usize {
                    let j = 1 - i;
                    // colour i: occupied at q, empty at p; colour j: occupied at p, empty at q
                    if (f[i] >> q) & 1 == 0 || (f[i] >> p) & 1 == 1 {
                        continue;
                    }
                    if (f[j] >> p) & 1 == 0 || (f[j] >> q) & 1 == 1 {
                        continue;
                    }
                    let si = if (f[i] & between).count_ones() & 1 == 1 { -1.0 } else { 1.0 };
                    let sj = if (f[j] & between).count_ones() & 1 == 1 { -1.0 } else { 1.0 };
                    let mut g = f;
                    g[i] = (g[i] & !(1 << q)) | (1 << p);
                    g[j] = (g[j] & !(1 << p)) | (1 << q);
                    m[index_of(g)][idx] += -1.0 * si * sj;
                }
            }
        }
        m[idx][idx] += diag;
    }
    m
}

pub fn chain() -> Chain {
    Chain::su(2, 4, 1.0, 0.5)
}

// ---------------------------------------------------------------------------------------------
// the propagator: cyclic Jacobi with vectors

/// Eigenvalues ascending and the matching eigenvector columns (`v[row][k]`).
pub fn jacobi(w: &[Vec<f64>]) -> (Vec<f64>, Vec<Vec<f64>>) {
    let n = w.len();
    let mut a: Vec<Vec<f64>> = w.to_vec();
    let mut v = vec![vec![0.0; n]; n];
    for i in 0..n {
        v[i][i] = 1.0;
    }
    let mut frob = 0.0f64;
    for i in 0..n {
        for j in 0..n {
            frob += a[i][j] * a[i][j];
        }
    }
    let frob = frob.sqrt();
    for _sweep in 0..100 {
        let mut off = 0.0f64;
        for i in 0..n {
            for j in 0..n {
                if i != j {
                    off += a[i][j] * a[i][j];
                }
            }
        }
        if off.sqrt() <= 1e-15 * frob {
            break;
        }
        for p in 0..n - 1 {
            for q in (p + 1)..n {
                let apq = a[p][q];
                if apq == 0.0 {
                    continue;
                }
                let theta = (a[q][q] - a[p][p]) / (2.0 * apq);
                let t = if theta == 0.0 {
                    1.0
                } else {
                    theta.signum() / (theta.abs() + (theta * theta + 1.0).sqrt())
                };
                let c = 1.0 / (t * t + 1.0).sqrt();
                let s = t * c;
                for k in 0..n {
                    let akp = a[k][p];
                    let akq = a[k][q];
                    a[k][p] = c * akp - s * akq;
                    a[k][q] = s * akp + c * akq;
                }
                for k in 0..n {
                    let apk = a[p][k];
                    let aqk = a[q][k];
                    a[p][k] = c * apk - s * aqk;
                    a[q][k] = s * apk + c * aqk;
                }
                for k in 0..n {
                    let vkp = v[k][p];
                    let vkq = v[k][q];
                    v[k][p] = c * vkp - s * vkq;
                    v[k][q] = s * vkp + c * vkq;
                }
            }
        }
    }
    let mut order: Vec<usize> = (0..n).collect();
    order.sort_by(|&x, &y| a[x][x].partial_cmp(&a[y][y]).unwrap());
    let vals: Vec<f64> = order.iter().map(|&k| a[k][k]).collect();
    let mut vs = vec![vec![0.0; n]; n];
    for (nk, &k) in order.iter().enumerate() {
        for r in 0..n {
            vs[r][nk] = v[r][k];
        }
    }
    (vals, vs)
}

// ---------------------------------------------------------------------------------------------
// the tables

pub struct Tables {
    pub w: Op,
    pub casimir: Op,
    pub site: [Op; 4],
    pub flux: [Op; 3],
    /// 36 x 36 row-major, `(re, im)`.
    pub prop: Vec<[f64; 2]>,
    pub init: [[[f64; 2]; 36]; 3],
}

impl Tables {
    /// The operator in slot `k` of OPS2: 0 W, 1 Casimir, 2..=5 site numbers, 6..=8 link fluxes.
    pub fn slot(&self, k: usize) -> &Op {
        match k {
            0 => &self.w,
            1 => &self.casimir,
            2..=5 => &self.site[k - 2],
            6..=8 => &self.flux[k - 6],
            _ => panic!("OPS2 has nine slots"),
        }
    }
}

static TABLES: OnceLock<Tables> = OnceLock::new();

pub fn tables() -> &'static Tables {
    TABLES.get_or_init(build)
}

fn build() -> Tables {
    let ch = chain();
    let wd = ch.dense(&ch.coef_w0());
    let cd = ch.dense(&ch.coef_casimir());
    let w = Op::from_dense(&wd);
    let casimir = Op::from_dense(&cd);
    let site = [
        Op::from_dense(&site_dense(0)),
        Op::from_dense(&site_dense(1)),
        Op::from_dense(&site_dense(2)),
        Op::from_dense(&site_dense(3)),
    ];
    let flux = [Op::from_dense(&flux_dense(0)), Op::from_dense(&flux_dense(1)), Op::from_dense(&flux_dense(2))];

    let (vals, vecs) = jacobi(&wd);
    let mut cs = [[0.0f64; 2]; 36];
    for (k, l) in vals.iter().enumerate() {
        let th = l * DT;
        cs[k] = [th.cos(), -th.sin()];
    }
    let mut prop = vec![[0.0f64; 2]; D * D];
    for s in 0..D {
        for j in 0..D {
            let mut re = 0.0f64;
            let mut im = 0.0f64;
            for k in 0..D {
                // V[s][k] (cos, -sin) V[j][k]
                let f = vecs[s][k] * vecs[j][k];
                re += f * cs[k][0];
                im += f * cs[k][1];
            }
            prop[s * D + j] = [re, im];
        }
    }

    let mut init = [[[0.0f64; 2]; 36]; 3];
    // 0: even sites full, odd empty: colour masks 0b0101 on both
    init[0][index_of([0b0101, 0b0101])] = [1.0, 0.0];
    // 2: colour 1 on sites 0 and 1, colour 2 on sites 2 and 3
    init[2][index_of([0b0011, 0b1100])] = [1.0, 0.0];
    // 1: the string: site 2 full, sites 0 and 3 one fermion each of different colour; the two states
    // differ by swapping the colours of sites 0 and 3. The first (lower basis index) is positive.
    let a = index_of([0b1100, 0b0101]); // colour 0 holds site 3, colour 1 holds site 0
    let b = index_of([0b0101, 0b1100]); // colour 0 holds site 0, colour 1 holds site 3
    let (lo, hi) = if a < b { (a, b) } else { (b, a) };
    let h = std::f64::consts::FRAC_1_SQRT_2;
    let mut best: Option<([[f64; 2]; 36], f64)> = None;
    for sg in [h, -h] {
        let mut st = [[0.0f64; 2]; 36];
        st[lo] = [h, 0.0];
        st[hi] = [sg, 0.0];
        let c = casimir.expect(&st).abs();
        if best.as_ref().map_or(true, |(_, bc)| c < *bc) {
            best = Some((st, c));
        }
    }
    init[1] = best.unwrap().0;

    Tables { w, casimir, site, flux, prop, init }
}

fn put_f64(out: &mut Vec<u8>, x: f64) {
    out.extend_from_slice(&x.to_le_bytes());
}

/// `(INIT2, OPS2, PROP2)` in SPEC_S2 section 3's layouts, little-endian.
pub fn table_bytes() -> (Vec<u8>, Vec<u8>, Vec<u8>) {
    let t = tables();
    let mut init = Vec::with_capacity(3 * 576);
    for k in 0..3 {
        for s in 0..D {
            put_f64(&mut init, t.init[k][s][0]);
            put_f64(&mut init, t.init[k][s][1]);
        }
    }
    let mut ops = Vec::with_capacity(9 * 4096);
    for k in 0..9 {
        let op = t.slot(k);
        let mut slot = Vec::with_capacity(4096);
        assert!(296 + 16 * op.pairs.len() <= 4096, "slot {k} overflows");
        slot.extend_from_slice(&(op.pairs.len() as i32).to_le_bytes());
        slot.extend_from_slice(&[0u8; 4]);
        for s in 0..D {
            put_f64(&mut slot, op.diag[s]);
        }
        for &(i, j, h) in &op.pairs {
            slot.extend_from_slice(&(i as i32).to_le_bytes());
            slot.extend_from_slice(&(j as i32).to_le_bytes());
            put_f64(&mut slot, h);
        }
        slot.resize(4096, 0);
        ops.extend_from_slice(&slot);
    }
    let mut prop = Vec::with_capacity(D * D * 16);
    for e in &t.prop {
        put_f64(&mut prop, e[0]);
        put_f64(&mut prop, e[1]);
    }
    (init, ops, prop)
}

// ---------------------------------------------------------------------------------------------
// the kernel

#[derive(Clone, Copy)]
struct Row {
    t: i64,
    tier: i32,
    dir: i32,
    quantity: f64,
    price: f64,
}

pub struct Kernel2 {
    cpp: f64,
    state: i32,
    t: u64,
    bank_t: u64,
    bank_e: f64,
    refusals: i32,
    init_kind: i32,
    st: [[f64; 2]; 36],
    bank: [[f64; 2]; 36],
    ledger: Vec<Row>,
    marks: Vec<u8>,
    mark_count: i32,
}

impl Kernel2 {
    pub fn new() -> Kernel2 {
        let mut k = Kernel2 {
            cpp: 1.0,
            state: 0,
            t: 0,
            bank_t: 0,
            bank_e: 0.0,
            refusals: 0,
            init_kind: 0,
            st: [[0.0; 2]; 36],
            bank: [[0.0; 2]; 36],
            ledger: Vec::new(),
            marks: Vec::new(),
            mark_count: 0,
        };
        k.init(0);
        k
    }

    /// `g_init(kind)`.
    pub fn init(&mut self, kind: i32) {
        self.st = tables().init[kind as usize];
        self.bank = [[0.0; 2]; 36];
        self.t = 0;
        self.state = 0;
        self.refusals = 0;
        self.bank_t = 0;
        self.cpp = 1.0;
        self.mark_count = 0;
        self.marks.clear();
        self.init_kind = kind;
        self.bank_e = 0.0;
        self.ledger.clear();
    }

    pub fn set_view(&mut self, cpp: f64) {
        self.cpp = cpp;
    }

    fn post(&mut self, dir: i32, quantity: f64) {
        if self.ledger.len() >= LEDGER_ROWS {
            return;
        }
        self.ledger.push(Row { t: self.t as i64, tier: 2, dir, quantity, price: self.cpp });
    }

    fn step(&mut self) {
        let u = &tables().prop;
        let mut scr = [[0.0f64; 2]; 36];
        for s in 0..D {
            let mut acc_re = 0.0f64;
            let mut acc_im = 0.0f64;
            for j in 0..D {
                let e = u[s * D + j];
                let p = self.st[j];
                let re = (e[0] * p[0]) - (e[1] * p[1]);
                let im = (e[0] * p[1]) + (e[1] * p[0]);
                acc_re = acc_re + re;
                acc_im = acc_im + im;
            }
            scr[s] = [acc_re, acc_im];
        }
        self.st = scr;
        self.t += 1;
    }

    fn expect(&self, slot: usize) -> f64 {
        tables().slot(slot).expect(&self.st)
    }

    fn norm_fine(&self) -> f64 {
        let mut acc = 0.0f64;
        for s in 0..D {
            acc = acc + ((self.st[s][0] * self.st[s][0]) + (self.st[s][1] * self.st[s][1]));
        }
        acc
    }

    /// `$g_coarsen`: 1 if closed and banked, 0 if refused.
    fn coarsen(&mut self) -> i32 {
        if self.expect(1).abs() <= 1e-9 {
            let e = self.expect(0);
            self.bank = self.st;
            self.st = [[0.0; 2]; 36];
            self.bank_t = self.t;
            self.bank_e = e;
            self.state = 1;
            self.post(1, e);
            1
        } else {
            self.refusals += 1;
            0
        }
    }

    fn refine(&mut self) {
        let target = self.t;
        self.st = self.bank;
        self.t = self.bank_t;
        while self.t < target {
            self.step();
        }
        self.state = 0;
        let q = self.expect(0);
        self.post(2, q);
    }

    /// `g_frame(n)`: returns `mark_count2`.
    pub fn frame(&mut self, n: i32) -> u32 {
        let want_fine = self.cpp <= 1.0;
        if self.state == 0 && !want_fine {
            self.coarsen();
        } else if self.state == 1 && want_fine {
            self.refine();
        }
        if self.state == 0 {
            for _ in 0..n {
                self.step();
            }
        } else {
            self.t += n as u64;
        }
        self.write_marks();
        self.mark_count as u32
    }

    pub fn t(&self) -> u64 {
        self.t
    }

    pub fn state(&self) -> i32 {
        self.state
    }

    pub fn refusals(&self) -> i32 {
        self.refusals
    }

    pub fn norm(&self) -> f64 {
        if self.state == 0 {
            self.norm_fine()
        } else {
            1.0
        }
    }

    pub fn energy(&self) -> f64 {
        if self.state == 0 {
            self.expect(0)
        } else {
            self.bank_e
        }
    }

    pub fn casimir(&self) -> f64 {
        if self.state == 0 {
            self.expect(1)
        } else {
            0.0
        }
    }

    pub fn site(&self, n: usize) -> f64 {
        if self.state == 0 {
            self.expect(2 + n)
        } else {
            0.0
        }
    }

    pub fn flux(&self, n: usize) -> f64 {
        if self.state == 0 {
            self.expect(6 + n)
        } else {
            0.0
        }
    }

    /// FNV-1a over STATE2's 576 bytes (all zero while coarse).
    pub fn state_digest(&self) -> u64 {
        let mut h = FNV0;
        for s in 0..D {
            h = fnv(h, &self.st[s][0].to_le_bytes());
            h = fnv(h, &self.st[s][1].to_le_bytes());
        }
        h
    }

    pub fn marks_bytes(&self) -> &[u8] {
        &self.marks
    }

    pub fn marks_digest(&self) -> u64 {
        fnv(FNV0, &self.marks)
    }

    pub fn mark_count(&self) -> u32 {
        self.mark_count as u32
    }

    pub fn ledger_count(&self) -> usize {
        self.ledger.len()
    }

    /// 32 bytes a row, little-endian: `t` i64, `tier` i32, `dir` i32, `quantity` f64, `price` f64.
    pub fn ledger_bytes(&self) -> Vec<u8> {
        let mut out = Vec::with_capacity(self.ledger.len() * 32);
        for r in &self.ledger {
            out.extend_from_slice(&r.t.to_le_bytes());
            out.extend_from_slice(&r.tier.to_le_bytes());
            out.extend_from_slice(&r.dir.to_le_bytes());
            out.extend_from_slice(&r.quantity.to_le_bytes());
            out.extend_from_slice(&r.price.to_le_bytes());
        }
        out
    }

    fn write_marks(&mut self) {
        self.marks.clear();
        self.mark_count = 0;
        if self.state == 0 {
            for n in 0..4usize {
                let s = self.site(n);
                let r = (0.25 * s) as f32;
                let mut m = Instance::new(Kind::Sphere, [(n as f64 - 1.5) as f32, 0.0, 0.0], [r, r, r]);
                m.aux = [s as f32, 0.0, 0.0];
                m.rgba = [255, 255, 255, 255];
                m.pack_as(&mut self.marks, false);
                self.mark_count += 1;
            }
            for n in 0..3usize {
                let f = self.flux(n);
                let w = (0.125 * f) as f32;
                let mut m = Instance::new(Kind::Rod, [(n as f64 - 1.0) as f32, 0.0, 0.0], [1.0, w, w]);
                m.aux = [f as f32, 0.0, 0.0];
                m.rgba = [255, 255, 255, 255];
                m.pack_as(&mut self.marks, false);
                self.mark_count += 1;
            }
        }
        let mut h = Instance::new(Kind::Sphere, [0.0; 3], [2.0, 2.0, 2.0]);
        h.aux = [self.energy() as f32, self.casimir() as f32, 0.0];
        h.rgba = [255, 255, 255, 255];
        h.tag = 1;
        h.pin = true;
        h.pack_as(&mut self.marks, self.state == 1);
        self.mark_count += 1;
    }
}

impl Default for Kernel2 {
    fn default() -> Self {
        Self::new()
    }
}
