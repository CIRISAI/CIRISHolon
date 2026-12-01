//! GROUP1: which compact simple group holds one generation in one irreducible representation.
//!
//! Stake: `conformance/unify/GROUP1_STAKE.md`; results: `conformance/unify/GROUP1_RESULTS.md`.
//! Everything is exact integer arithmetic (rationals only through [`Q`]); zero dependencies.
//!
//! Conventions (Bourbaki numbering): `C_ij = <alpha_i, alpha_j^vee>`, `d_j = (alpha_j, alpha_j)/2`, so
//! `(alpha_i, alpha_j) = C_ij d_j` and `(omega_j, omega_k) = (C^-1)_jk d_k`, kept as the integer matrix
//! `adj(C)_jk d_k` (scaled by `det C`). A weight is its vector of Dynkin labels.

use std::collections::{BTreeMap, BTreeSet, HashMap};

pub type Labels = Vec<i64>;
pub type WtList = Vec<(Labels, i128)>;

pub fn gcd(a: i128, b: i128) -> i128 {
    let (mut a, mut b) = (a.abs(), b.abs());
    while b != 0 {
        let t = a % b;
        a = b;
        b = t;
    }
    a
}

/// An exact rational.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub struct Q {
    pub n: i128,
    pub d: i128,
}

impl Q {
    pub fn new(n: i128, d: i128) -> Q {
        assert!(d != 0, "zero denominator");
        let g = gcd(n, d).max(1);
        let s = if d < 0 { -1 } else { 1 };
        Q { n: s * n / g, d: s * d / g }
    }
    pub fn int(n: i128) -> Q {
        Q { n, d: 1 }
    }
    pub fn add(self, o: Q) -> Q {
        Q::new(self.n * o.d + o.n * self.d, self.d * o.d)
    }
    pub fn sub(self, o: Q) -> Q {
        Q::new(self.n * o.d - o.n * self.d, self.d * o.d)
    }
    pub fn mul(self, o: Q) -> Q {
        Q::new(self.n * o.n, self.d * o.d)
    }
    pub fn div(self, o: Q) -> Q {
        Q::new(self.n * o.d, self.d * o.n)
    }
    pub fn is_zero(self) -> bool {
        self.n == 0
    }
    pub fn is_int(self) -> bool {
        self.d == 1
    }
}

impl std::fmt::Display for Q {
    fn fmt(&self, f: &mut std::fmt::Formatter) -> std::fmt::Result {
        if self.d == 1 {
            write!(f, "{}", self.n)
        } else {
            write!(f, "{}/{}", self.n, self.d)
        }
    }
}

/// Solve `rows * x = rhs` over the rationals; a particular solution (free variables zero) and the rank,
/// or `None` when inconsistent.
pub fn solve(rows: &[Vec<i128>], rhs: &[i128]) -> Option<(Vec<Q>, usize)> {
    let m = rows.len();
    let n = rows.first().map_or(0, |r| r.len());
    let mut a: Vec<Vec<Q>> = rows
        .iter()
        .zip(rhs)
        .map(|(r, &b)| {
            let mut v: Vec<Q> = r.iter().map(|&x| Q::int(x)).collect();
            v.push(Q::int(b));
            v
        })
        .collect();
    let mut piv = Vec::new();
    let mut row = 0;
    for col in 0..n {
        if row >= m {
            break;
        }
        let Some(p) = (row..m).find(|&r| !a[r][col].is_zero()) else { continue };
        a.swap(p, row);
        let pv = a[row][col];
        for j in 0..=n {
            a[row][j] = a[row][j].div(pv);
        }
        for r in 0..m {
            if r != row && !a[r][col].is_zero() {
                let f = a[r][col];
                for j in 0..=n {
                    let t = a[row][j].mul(f);
                    a[r][j] = a[r][j].sub(t);
                }
            }
        }
        piv.push(col);
        row += 1;
    }
    if (row..m).any(|r| !a[r][n].is_zero()) {
        return None;
    }
    let mut x = vec![Q::int(0); n];
    for (i, &c) in piv.iter().enumerate() {
        x[c] = a[i][n];
    }
    Some((x, row))
}

pub fn rank_of(rows: &[Vec<i128>]) -> usize {
    let z = vec![0i128; rows.len()];
    solve(rows, &z).map_or(0, |s| s.1)
}

/// One weight of an irreducible representation: Dynkin labels, multiplicity and the depth vector
/// `lambda - mu` in simple-root coordinates.
#[derive(Clone, Debug, PartialEq, Eq)]
pub struct Wt {
    pub labels: Labels,
    pub mult: i128,
    pub depth: Vec<i64>,
}

pub fn to_list(w: &[Wt]) -> WtList {
    w.iter().map(|x| (x.labels.clone(), x.mult)).collect()
}

pub fn negate(w: &[(Labels, i128)]) -> WtList {
    w.iter().map(|(l, m)| (l.iter().map(|x| -x).collect(), *m)).collect()
}

/// A weight list is self-conjugate when it equals its negative as a multiset.
pub fn self_conjugate(w: &[(Labels, i128)]) -> bool {
    let mut m: BTreeMap<Labels, i128> = BTreeMap::new();
    for (l, k) in w {
        *m.entry(l.clone()).or_insert(0) += k;
    }
    m.iter().all(|(l, k)| m.get(&l.iter().map(|x| -x).collect::<Labels>()) == Some(k))
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Kind {
    Complex,
    Real,
    Pseudoreal,
}

/// A compact simple Lie algebra given by its Cartan matrix.
pub struct Algebra {
    pub name: String,
    pub rank: usize,
    pub c: Vec<Vec<i64>>,
    pub d: Vec<i64>,
    pub det: i128,
    #[allow(dead_code)]
    adj: Vec<Vec<i128>>,
    gs: Vec<Vec<i128>>,
    /// positive roots in simple-root coordinates, by height
    pub pos: Vec<Vec<i64>>,
    ht: Vec<i128>,
}

impl Algebra {
    pub fn new(name: &str, c: Vec<Vec<i64>>, d: Vec<i64>) -> Algebra {
        let n = c.len();
        for i in 0..n {
            for j in 0..n {
                assert_eq!(c[i][j] * d[j], c[j][i] * d[i], "C d must be symmetric");
            }
        }
        let mut a: Vec<Vec<Q>> = (0..n)
            .map(|i| {
                (0..2 * n)
                    .map(|j| {
                        if j < n {
                            Q::int(c[i][j] as i128)
                        } else {
                            Q::int(if j - n == i { 1 } else { 0 })
                        }
                    })
                    .collect()
            })
            .collect();
        let mut det = Q::int(1);
        for col in 0..n {
            let p = (col..n).find(|&r| !a[r][col].is_zero()).expect("singular Cartan matrix");
            if p != col {
                a.swap(p, col);
                det = det.mul(Q::int(-1));
            }
            let pv = a[col][col];
            det = det.mul(pv);
            for j in 0..2 * n {
                a[col][j] = a[col][j].div(pv);
            }
            for r in 0..n {
                if r != col && !a[r][col].is_zero() {
                    let f = a[r][col];
                    for j in 0..2 * n {
                        let t = a[col][j].mul(f);
                        a[r][j] = a[r][j].sub(t);
                    }
                }
            }
        }
        assert!(det.is_int() && det.n > 0);
        let det = det.n;
        let adj: Vec<Vec<i128>> = (0..n)
            .map(|j| {
                (0..n)
                    .map(|k| {
                        let v = a[j][n + k].mul(Q::int(det));
                        assert!(v.is_int());
                        v.n
                    })
                    .collect()
            })
            .collect();
        let gs: Vec<Vec<i128>> =
            (0..n).map(|j| (0..n).map(|k| adj[j][k] * d[k] as i128).collect()).collect();
        for j in 0..n {
            for k in 0..n {
                assert_eq!(gs[j][k], gs[k][j], "weight Gram matrix must be symmetric");
            }
        }
        let ht: Vec<i128> = (0..n).map(|j| adj[j].iter().sum()).collect();
        // roots: the orbit of the simple roots under the simple reflections
        let mut seen: BTreeSet<Vec<i64>> = BTreeSet::new();
        let mut queue: Vec<Vec<i64>> = Vec::new();
        for i in 0..n {
            let mut e = vec![0i64; n];
            e[i] = 1;
            seen.insert(e.clone());
            queue.push(e);
        }
        while let Some(b) = queue.pop() {
            for i in 0..n {
                let p: i64 = (0..n).map(|k| b[k] * c[k][i]).sum();
                let mut s = b.clone();
                s[i] -= p;
                if seen.insert(s.clone()) {
                    queue.push(s);
                }
            }
        }
        let mut pos: Vec<Vec<i64>> = seen.into_iter().filter(|r| r.iter().all(|&x| x >= 0)).collect();
        pos.sort_by_key(|r| (r.iter().sum::<i64>(), r.clone()));
        Algebra { name: name.to_string(), rank: n, c, d, det, adj, gs, pos, ht }
    }

    /// `kind` in `A B C D E F G`, `n` the rank (E: 6, 7, 8; F: 4; G: 2).
    pub fn simple(kind: char, n: usize) -> Option<Algebra> {
        let mut c = vec![vec![0i64; n]; n];
        for i in 0..n {
            c[i][i] = 2;
        }
        let mut d = vec![1i64; n];
        let edge = |c: &mut Vec<Vec<i64>>, i: usize, j: usize| {
            c[i][j] = -1;
            c[j][i] = -1;
        };
        match kind {
            'A' if n >= 1 => {
                for i in 0..n - 1 {
                    edge(&mut c, i, i + 1);
                }
            }
            'B' if n >= 2 => {
                for i in 0..n - 1 {
                    edge(&mut c, i, i + 1);
                }
                c[n - 2][n - 1] = -2;
                for x in d.iter_mut().take(n - 1) {
                    *x = 2;
                }
            }
            'C' if n >= 2 => {
                for i in 0..n - 1 {
                    edge(&mut c, i, i + 1);
                }
                c[n - 1][n - 2] = -2;
                d[n - 1] = 2;
            }
            'D' if n >= 4 => {
                for i in 0..n - 2 {
                    edge(&mut c, i, i + 1);
                }
                edge(&mut c, n - 3, n - 1);
            }
            'E' if (6..=8).contains(&n) => {
                edge(&mut c, 0, 2);
                edge(&mut c, 2, 3);
                edge(&mut c, 3, 4);
                edge(&mut c, 1, 3);
                for i in 4..n - 1 {
                    edge(&mut c, i, i + 1);
                }
            }
            'F' if n == 4 => {
                edge(&mut c, 0, 1);
                edge(&mut c, 1, 2);
                edge(&mut c, 2, 3);
                c[1][2] = -2;
                d = vec![2, 2, 1, 1];
            }
            'G' if n == 2 => {
                c[0][1] = -1;
                c[1][0] = -3;
                d = vec![1, 3];
            }
            _ => return None,
        }
        Some(Algebra::new(&format!("{kind}{n}"), c, d))
    }

    pub fn root_labels(&self, a: &[i64]) -> Labels {
        (0..self.rank).map(|j| (0..self.rank).map(|k| a[k] * self.c[k][j]).sum()).collect()
    }

    /// The scaled weight inner product (true value times `det C`).
    pub fn ip(&self, x: &[i64], y: &[i64]) -> i128 {
        let mut s = 0i128;
        for j in 0..self.rank {
            if x[j] == 0 {
                continue;
            }
            for k in 0..self.rank {
                s += x[j] as i128 * self.gs[j][k] * y[k] as i128;
            }
        }
        s
    }

    /// The inner product of two roots in simple-root coordinates (true value, `d_j` units).
    pub fn rip(&self, a: &[i64], b: &[i64]) -> i128 {
        let mut s = 0i128;
        for i in 0..self.rank {
            for j in 0..self.rank {
                s += a[i] as i128 * b[j] as i128 * self.c[i][j] as i128 * self.d[j] as i128;
            }
        }
        s
    }

    /// `<mu, alpha^vee>` for a root `a` in simple-root coordinates.
    pub fn pair(&self, mu: &[i64], a: &[i64]) -> i64 {
        let num: i128 = 2 * (0..self.rank).map(|k| a[k] as i128 * self.d[k] as i128 * mu[k] as i128).sum::<i128>();
        let den = self.rip(a, a);
        assert!(num % den == 0, "non-integral pairing");
        (num / den) as i64
    }

    pub fn weyl_dim_f64(&self, hw: &[i64]) -> f64 {
        let mut p = 1.0f64;
        for a in &self.pos {
            let (mut num, mut den) = (0i64, 0i64);
            for k in 0..self.rank {
                num += a[k] * (hw[k] + 1) * self.d[k];
                den += a[k] * self.d[k];
            }
            p *= num as f64 / den as f64;
        }
        p
    }

    /// Weyl dimension, exact (reduced product; the factors are cancelled as they are formed).
    pub fn weyl_dim(&self, hw: &[i64]) -> i128 {
        let (mut num, mut den) = (1i128, 1i128);
        for a in &self.pos {
            let (mut n1, mut d1) = (0i128, 0i128);
            for k in 0..self.rank {
                n1 += (a[k] * (hw[k] + 1) * self.d[k]) as i128;
                d1 += (a[k] * self.d[k]) as i128;
            }
            num *= n1;
            den *= d1;
            let g = gcd(num, den);
            num /= g;
            den /= g;
        }
        assert_eq!(den, 1);
        num
    }

    /// The weight system of the irreducible representation of highest weight `hw`, by Freudenthal's formula.
    pub fn weights(&self, hw: &[i64]) -> Vec<Wt> {
        let n = self.rank;
        let hwr: Labels = hw.iter().map(|x| x + 1).collect();
        let n0 = self.ip(&hwr, &hwr);
        let proots: Vec<(Labels, i64)> =
            self.pos.iter().map(|a| (self.root_labels(a), a.iter().sum::<i64>())).collect();
        let mut all: HashMap<Labels, i128> = HashMap::new();
        all.insert(hw.to_vec(), 1);
        let mut out = vec![Wt { labels: hw.to_vec(), mult: 1, depth: vec![0; n] }];
        let mut cur: Vec<(Labels, Vec<i64>)> = vec![(hw.to_vec(), vec![0; n])];
        let mut level = 0i64;
        loop {
            level += 1;
            let mut cand: BTreeMap<Labels, Vec<i64>> = BTreeMap::new();
            for (lab, dep) in &cur {
                for i in 0..n {
                    let m: Labels = (0..n).map(|j| lab[j] - self.c[i][j]).collect();
                    let mut dd = dep.clone();
                    dd[i] += 1;
                    cand.entry(m).or_insert(dd);
                }
            }
            let mut next = Vec::new();
            for (mu, dep) in cand {
                let mur: Labels = mu.iter().map(|x| x + 1).collect();
                let den = n0 - self.ip(&mur, &mur);
                if den <= 0 {
                    continue;
                }
                let mut num = 0i128;
                for (r, h) in &proots {
                    for k in 1..=(level / h) {
                        let nu: Labels = (0..n).map(|j| mu[j] + k * r[j]).collect();
                        if let Some(&m) = all.get(&nu) {
                            num += 2 * m * self.ip(&nu, r);
                        }
                    }
                }
                if num <= 0 {
                    continue;
                }
                assert!(num % den == 0, "Freudenthal multiplicity not integral");
                let m = num / den;
                all.insert(mu.clone(), m);
                out.push(Wt { labels: mu.clone(), mult: m, depth: dep.clone() });
                next.push((mu, dep));
            }
            if next.is_empty() {
                break;
            }
            cur = next;
        }
        out
    }

    /// Dominant highest weights of every irreducible representation of dimension at most `maxdim`
    /// (the Weyl dimension is monotone in each label, so growing from zero reaches all of them).
    pub fn irreps_up_to(&self, maxdim: f64) -> Vec<Labels> {
        let mut seen: BTreeSet<Labels> = BTreeSet::new();
        let zero = vec![0i64; self.rank];
        seen.insert(zero.clone());
        let mut stack = vec![zero];
        while let Some(l) = stack.pop() {
            for i in 0..self.rank {
                let mut m = l.clone();
                m[i] += 1;
                if !seen.contains(&m) && self.weyl_dim_f64(&m) <= maxdim + 0.5 {
                    seen.insert(m.clone());
                    stack.push(m);
                }
            }
        }
        let mut v: Vec<Labels> = seen.into_iter().collect();
        v.sort_by(|a, b| {
            let (da, db) = (self.weyl_dim_f64(a).round() as i64, self.weyl_dim_f64(b).round() as i64);
            (da, a.clone()).cmp(&(db, b.clone()))
        });
        v
    }

    pub fn adjoint(&self) -> Labels {
        let top = self.pos.last().unwrap();
        self.root_labels(top)
    }

    /// The parity of `<lambda, 2 rho^vee>`: even for a real self-conjugate representation, odd for pseudoreal.
    pub fn fs_parity(&self, hw: &[i64]) -> i64 {
        let mut tot = 0i128;
        for a in &self.pos {
            let den = self.rip(a, a);
            for j in 0..self.rank {
                let num = 2 * a[j] as i128 * self.d[j] as i128;
                assert!(num % den == 0);
                tot += hw[j] as i128 * (num / den);
            }
        }
        (tot.rem_euclid(2)) as i64
    }

    pub fn kind(&self, hw: &[i64], w: &[(Labels, i128)]) -> Kind {
        if !self_conjugate(w) {
            Kind::Complex
        } else if self.fs_parity(hw) == 0 {
            Kind::Real
        } else {
            Kind::Pseudoreal
        }
    }

    /// Split a weight multiset into irreducible representations by peeling the highest dominant weight.
    pub fn decompose(&self, w: &HashMap<Labels, i128>, cache: &mut HashMap<Labels, WtList>) -> Option<Vec<(Labels, i128)>> {
        let mut rem: HashMap<Labels, i128> = w.iter().filter(|(_, &m)| m != 0).map(|(l, &m)| (l.clone(), m)).collect();
        let mut out = Vec::new();
        while !rem.is_empty() {
            let top = rem
                .iter()
                .filter(|(l, _)| l.iter().all(|&x| x >= 0))
                .max_by_key(|(l, _)| (l.iter().enumerate().map(|(j, &x)| self.ht[j] * x as i128).sum::<i128>(), (*l).clone()))
                .map(|(l, &m)| (l.clone(), m))?;
            let (hw, m) = top;
            if m < 0 {
                return None;
            }
            let sub = cache.entry(hw.clone()).or_insert_with(|| to_list(&self.weights(&hw))).clone();
            for (l, k) in sub {
                let e = rem.entry(l.clone()).or_insert(0);
                *e -= m * k;
                if *e == 0 {
                    rem.remove(&l);
                } else if *e < 0 {
                    return None;
                }
            }
            out.push((hw, m));
        }
        out.sort();
        Some(out)
    }

    /// The Dynkin diagram with `node` deleted (a regular subalgebra of rank one less).
    pub fn delete_node(&self, node: usize) -> Algebra {
        let keep: Vec<usize> = (0..self.rank).filter(|&i| i != node).collect();
        let c = keep.iter().map(|&i| keep.iter().map(|&j| self.c[i][j]).collect()).collect();
        let d = keep.iter().map(|&i| self.d[i]).collect();
        Algebra::new(&format!("{}-node{}", self.name, node + 1), c, d)
    }

    /// Branch an irreducible representation to the regular subalgebra with `node` deleted; the U(1)
    /// grade is the coefficient of `alpha_node` in `lambda - mu`.
    pub fn branch_node(&self, hw: &[i64], node: usize) -> Vec<(i64, Vec<(Labels, i128)>)> {
        let sub = self.delete_node(node);
        let mut byg: BTreeMap<i64, HashMap<Labels, i128>> = BTreeMap::new();
        for w in self.weights(hw) {
            let l: Labels = (0..self.rank).filter(|&i| i != node).map(|i| w.labels[i]).collect();
            *byg.entry(w.depth[node]).or_default().entry(l).or_insert(0) += w.mult;
        }
        let mut cache = HashMap::new();
        byg.into_iter().map(|(g, m)| (g, sub.decompose(&m, &mut cache).expect("branching"))).collect()
    }

    // ---------------------------------------------------------------- the Standard Model embeddings

    /// Every regular embedding of SU(3) x SU(2): an A2 sub-root-system (one orientation, a pair of
    /// positive roots of equal length at 120 degrees whose sum is a root) and a positive root orthogonal to it.
    pub fn sm_embeddings(&self) -> Vec<Emb> {
        let p = &self.pos;
        let set: BTreeSet<&Vec<i64>> = p.iter().collect();
        let mut out = Vec::new();
        for i in 0..p.len() {
            for j in i + 1..p.len() {
                let (a, b) = (&p[i], &p[j]);
                let aa = self.rip(a, a);
                if aa != self.rip(b, b) || 2 * self.rip(a, b) != -aa {
                    continue;
                }
                let s: Vec<i64> = a.iter().zip(b).map(|(x, y)| x + y).collect();
                if !set.contains(&s) {
                    continue;
                }
                for g in p {
                    if self.rip(g, a) == 0 && self.rip(g, b) == 0 {
                        out.push(Emb { a: a.clone(), b: b.clone(), g: g.clone() });
                    }
                }
            }
        }
        out
    }

    /// Branch a weight list to SU(3) x SU(2) x (commutant torus).
    pub fn branch_sm(&self, e: &Emb, wts: &[(Labels, i128)], prod: &Algebra, cache: &mut HashMap<Labels, WtList>) -> Option<Branch> {
        let lab = [self.root_labels(&e.a), self.root_labels(&e.b), self.root_labels(&e.g)];
        let m: Vec<Vec<i128>> = (0..3).map(|i| (0..3).map(|j| self.ip(&lab[i], &lab[j])).collect()).collect();
        // adjugate and determinant of the 3x3 Gram matrix
        let cof = |r: usize, c: usize| -> i128 {
            let rs: Vec<usize> = (0..3).filter(|&x| x != r).collect();
            let cs: Vec<usize> = (0..3).filter(|&x| x != c).collect();
            let v = m[rs[0]][cs[0]] * m[rs[1]][cs[1]] - m[rs[0]][cs[1]] * m[rs[1]][cs[0]];
            if (r + c) % 2 == 0 { v } else { -v }
        };
        let det3: i128 = (0..3).map(|c| m[0][c] * cof(0, c)).sum();
        let adj3: Vec<Vec<i128>> = (0..3).map(|i| (0..3).map(|j| cof(j, i)).collect()).collect();
        let n = self.rank;
        let mut groups: BTreeMap<Vec<i128>, HashMap<Labels, i128>> = BTreeMap::new();
        let mut wdata = Vec::new();
        for (mu, mult) in wts {
            let t: Vec<i128> = (0..3).map(|j| self.ip(&lab[j], mu)).collect();
            let mut res: Vec<i128> = mu.iter().map(|&x| det3 * x as i128).collect();
            for i in 0..3 {
                let c: i128 = (0..3).map(|j| adj3[i][j] * t[j]).sum();
                for k in 0..n {
                    res[k] -= lab[i][k] as i128 * c;
                }
            }
            let s3 = (self.pair(mu, &e.a), self.pair(mu, &e.b));
            let s2 = self.pair(mu, &e.g);
            *groups.entry(res.clone()).or_default().entry(vec![s3.0, s3.1, s2]).or_insert(0) += mult;
            wdata.push((*mult, s2, res));
        }
        let mut items = Vec::new();
        for (res, g) in groups {
            for (hw, mult) in prod.decompose(&g, cache)? {
                items.push(Item { su3: (hw[0], hw[1]), su2: hw[2], res: res.clone(), mult });
            }
        }
        Some(Branch { items, wdata })
    }

    /// The product algebra A2 x A1 used to peel the Standard Model pieces.
    pub fn su3su2() -> Algebra {
        Algebra::new("A2xA1", vec![vec![2, -1, 0], vec![-1, 2, 0], vec![0, 0, 2]], vec![1, 1, 1])
    }
}

#[derive(Clone, Debug)]
pub struct Emb {
    pub a: Vec<i64>,
    pub b: Vec<i64>,
    pub g: Vec<i64>,
}

#[derive(Clone, Debug)]
pub struct Item {
    pub su3: (i64, i64),
    pub su2: i64,
    pub res: Vec<i128>,
    pub mult: i128,
}

pub struct Branch {
    pub items: Vec<Item>,
    /// (multiplicity, SU(2) label, residual) per weight
    pub wdata: Vec<(i128, i64, Vec<i128>)>,
}

// -------------------------------------------------------------------- the cubic anomaly

/// The cubic form of the fundamental, on the grid `{0,1,2,3}^rank`, against which an index is read.
pub struct AnomalyRef {
    rank: usize,
    gf: Vec<i128>,
}

fn grid_form(rank: usize, w: &[(Labels, i128)]) -> Vec<i128> {
    let n = 4usize.pow(rank as u32);
    let mut out = vec![0i128; n];
    for (idx, o) in out.iter_mut().enumerate() {
        let mut c = [0i128; 8];
        let mut t = idx;
        for x in c.iter_mut().take(rank) {
            *x = (t % 4) as i128;
            t /= 4;
        }
        let mut s = 0i128;
        for (l, m) in w {
            let f: i128 = (0..rank).map(|j| c[j] * l[j] as i128).sum();
            s += m * f * f * f;
        }
        *o = s;
    }
    out
}

impl AnomalyRef {
    pub fn new(alg: &Algebra) -> AnomalyRef {
        assert!(alg.rank <= 8);
        let mut e = vec![0i64; alg.rank];
        e[0] = 1;
        let f = to_list(&alg.weights(&e));
        AnomalyRef { rank: alg.rank, gf: grid_form(alg.rank, &f) }
    }

    /// The anomaly index of a (reducible) representation: the integer `A` with cubic form `A` times the
    /// fundamental's, or 0 for a group with no cubic invariant. `None` if no such integer exists.
    pub fn index(&self, w: &[(Labels, i128)]) -> Option<i128> {
        let gw = grid_form(self.rank, w);
        match self.gf.iter().position(|&x| x != 0) {
            None => gw.iter().all(|&x| x == 0).then_some(0),
            Some(p) => {
                if gw[p] % self.gf[p] != 0 {
                    return None;
                }
                let a = gw[p] / self.gf[p];
                gw.iter().zip(&self.gf).all(|(x, f)| *x == a * f).then_some(a)
            }
        }
    }
}

// -------------------------------------------------------------------- one generation

#[derive(Clone, Copy, Debug, PartialEq, Eq, PartialOrd, Ord)]
pub enum Class {
    Exact,
    ExactNu,
    Superset,
}

#[derive(Clone, Debug)]
pub struct GenMatch {
    pub class: Class,
    pub gens: i128,
    /// the fitted functional on the (scaled) residual is unique on the whole representation
    pub unique: bool,
    /// every field's `6Y` is a whole number
    pub quantised: bool,
    pub extras: Vec<String>,
    pub sin2: Option<Q>,
}

#[derive(Clone, Debug)]
pub struct GenResult {
    pub best: GenMatch,
    pub emb: Emb,
    pub n_emb: usize,
    pub n_match: usize,
}

type Slot = ((i64, i64), i64, i64);
/// `Q, u^c, d^c, L, e^c` as (SU(3) labels, SU(2) label, 6Y); and the conjugate generation.
pub const PATTERNS: [[Slot; 5]; 2] = [
    [((1, 0), 1, 1), ((0, 1), 0, -4), ((0, 1), 0, 2), ((0, 0), 1, -3), ((0, 0), 0, 6)],
    [((0, 1), 1, -1), ((1, 0), 0, 4), ((1, 0), 0, -2), ((0, 0), 1, 3), ((0, 0), 0, -6)],
];

pub fn su3_name(l: (i64, i64)) -> String {
    match l {
        (0, 0) => "1".into(),
        (1, 0) => "3".into(),
        (0, 1) => "3b".into(),
        (a, b) => format!("({a},{b})[{}]", (a + 1) * (b + 1) * (a + b + 2) / 2),
    }
}

fn field_name(it: &Item, y6: Q) -> String {
    format!("({},{}) 6Y={} x{}", su3_name(it.su3), it.su2 + 1, y6, it.mult)
}

/// Match a Standard Model generation inside a branching. Exact rational solve of `f(residual) = 6Y`.
pub fn match_generation(br: &Branch) -> Option<GenMatch> {
    let items = &br.items;
    let rows_all: Vec<Vec<i128>> = items.iter().map(|i| i.res.clone()).collect();
    let rank_all = rank_of(&rows_all);
    let mut best: Option<GenMatch> = None;
    for pat in PATTERNS.iter() {
        let lists: Vec<Vec<usize>> = pat
            .iter()
            .map(|s| (0..items.len()).filter(|&i| items[i].su3 == s.0 && items[i].su2 == s.1).collect())
            .collect();
        if lists.iter().any(|l| l.is_empty()) {
            continue;
        }
        for &q in &lists[0] {
            for &u in &lists[1] {
                for &dd in &lists[2] {
                    if dd == u {
                        continue;
                    }
                    for &l in &lists[3] {
                        for &e in &lists[4] {
                            let ch = [q, u, dd, l, e];
                            let rows: Vec<Vec<i128>> = ch.iter().map(|&i| items[i].res.clone()).collect();
                            let rhs: Vec<i128> = pat.iter().map(|s| s.2 as i128).collect();
                            let Some((f, rk)) = solve(&rows, &rhs) else { continue };
                            let y6 = |it: &Item| -> Q {
                                it.res.iter().zip(&f).fold(Q::int(0), |acc, (r, x)| acc.add(x.mul(Q::int(*r))))
                            };
                            let quantised = items.iter().all(|it| y6(it).is_int());
                            let mut rem: Vec<i128> = items.iter().map(|i| i.mult).collect();
                            for &i in &ch {
                                rem[i] -= 1;
                            }
                            if rem.iter().any(|&m| m < 0) {
                                continue; // the same item chosen twice with multiplicity one
                            }
                            // generations: the least count of any slot
                            let gens = pat
                                .iter()
                                .map(|s| {
                                    items
                                        .iter()
                                        .filter(|it| it.su3 == s.0 && it.su2 == s.1 && y6(it) == Q::int(s.2 as i128))
                                        .map(|it| it.mult)
                                        .sum::<i128>()
                                })
                                .min()
                                .unwrap();
                            let extras: Vec<String> = items
                                .iter()
                                .zip(&rem)
                                .filter(|(_, &m)| m > 0)
                                .map(|(it, &m)| field_name(&Item { mult: m, ..it.clone() }, y6(it)))
                                .collect();
                            let class = if extras.is_empty() {
                                Class::Exact
                            } else if extras.len() == 1 && extras[0].starts_with("(1,1) 6Y=0 x1") {
                                Class::ExactNu
                            } else {
                                Class::Superset
                            };
                            let class = if gens > 1 { Class::Superset } else { class };
                            let unique = rk == rank_all;
                            let sin2 = if unique {
                                let (mut t3, mut qq) = (Q::int(0), Q::int(0));
                                for (m, s, res) in &br.wdata {
                                    let y = res.iter().zip(&f).fold(Q::int(0), |a, (r, x)| a.add(x.mul(Q::int(*r))));
                                    let t = Q::new(*s as i128, 2);
                                    let ch = t.add(y.div(Q::int(6)));
                                    t3 = t3.add(t.mul(t).mul(Q::int(*m)));
                                    qq = qq.add(ch.mul(ch).mul(Q::int(*m)));
                                }
                                if qq.is_zero() { None } else { Some(t3.div(qq)) }
                            } else {
                                None
                            };
                            let m = GenMatch { class, gens, unique, quantised, extras, sin2 };
                            let better = match &best {
                                None => true,
                                Some(b) => (m.class, m.extras.len()) < (b.class, b.extras.len()),
                            };
                            if better {
                                best = Some(m);
                            }
                        }
                    }
                }
            }
        }
    }
    best
}

/// Search every regular embedding for a generation in a weight list; the best match and the counts.
pub fn generation_in(alg: &Algebra, embs: &[Emb], w: &[(Labels, i128)], prod: &Algebra, cache: &mut HashMap<Labels, WtList>) -> Option<GenResult> {
    if alg.rank < 4 {
        return None;
    }
    let mut best: Option<(GenMatch, Emb)> = None;
    let mut n_match = 0;
    for e in embs {
        let Some(br) = alg.branch_sm(e, w, prod, cache) else { continue };
        if let Some(m) = match_generation(&br) {
            n_match += 1;
            if best.as_ref().is_none_or(|(b, _)| (m.class, m.extras.len()) < (b.class, b.extras.len())) {
                best = Some((m, e.clone()));
            }
        }
    }
    best.map(|(best, emb)| GenResult { best, emb, n_emb: embs.len(), n_match })
}

// -------------------------------------------------------------------- the census

pub fn common_name(alg: &str) -> String {
    match alg {
        "A1" => "SU(2)".into(),
        "A2" => "SU(3)".into(),
        "D5" => "SO(10)".into(),
        "D4" => "SO(8)".into(),
        s => {
            let n: usize = s[1..].parse().unwrap_or(0);
            match s.as_bytes()[0] {
                b'A' => format!("SU({})", n + 1),
                b'B' => format!("SO({})", 2 * n + 1),
                b'C' => format!("Sp({})", 2 * n),
                b'D' => format!("SO({})", 2 * n),
                _ => s.to_string(),
            }
        }
    }
}

/// The compact simple groups of rank at most 8 that the stake searches.
pub fn groups() -> Vec<Algebra> {
    let mut v = Vec::new();
    for n in 1..=8 {
        v.push(Algebra::simple('A', n).unwrap());
    }
    for n in 2..=8 {
        v.push(Algebra::simple('B', n).unwrap());
    }
    for n in 3..=8 {
        v.push(Algebra::simple('C', n).unwrap());
    }
    for n in 4..=8 {
        v.push(Algebra::simple('D', n).unwrap());
    }
    v.push(Algebra::simple('E', 6).unwrap());
    v.push(Algebra::simple('E', 7).unwrap());
    v.push(Algebra::simple('F', 4).unwrap());
    v.push(Algebra::simple('G', 2).unwrap());
    v
}

#[derive(Clone, Debug)]
pub struct Row {
    pub group: String,
    pub rank: usize,
    pub gdim: usize,
    pub hw: Labels,
    pub dim: i128,
    pub kind: Kind,
    pub anomaly: Option<i128>,
    pub gen: Option<GenResult>,
}

impl Row {
    /// A hit: complex, anomaly-free, and holding one generation.
    pub fn is_hit(&self) -> bool {
        self.kind == Kind::Complex && self.anomaly == Some(0) && self.gen.as_ref().is_some_and(|g| g.best.gens == 1)
    }
}

/// Analyse one group over its irreps of dimension at most `maxdim`. Branching is attempted for complex
/// representations (and for all when `branch_all`), when the rank is at least 4.
pub fn analyse_group(alg: &Algebra, maxdim: f64, branch_all: bool, extra: &[Labels]) -> Vec<Row> {
    let aref = AnomalyRef::new(alg);
    let embs = if alg.rank >= 4 { alg.sm_embeddings() } else { Vec::new() };
    let prod = Algebra::su3su2();
    let mut cache = HashMap::new();
    let mut hws = alg.irreps_up_to(maxdim);
    for e in extra {
        if !hws.contains(e) {
            hws.push(e.clone());
        }
    }
    let gdim = alg.pos.len() * 2 + alg.rank;
    let mut rows = Vec::new();
    for hw in hws {
        let ws = alg.weights(&hw);
        let list = to_list(&ws);
        let dim: i128 = ws.iter().map(|w| w.mult).sum();
        assert_eq!(dim, alg.weyl_dim(&hw), "Freudenthal and Weyl dimensions disagree for {} {:?}", alg.name, hw);
        if dim == 1 {
            continue;
        }
        let kind = alg.kind(&hw, &list);
        let anomaly = aref.index(&list);
        let gen = if alg.rank >= 4 && (kind == Kind::Complex || branch_all) {
            generation_in(alg, &embs, &list, &prod, &mut cache)
        } else {
            None
        };
        rows.push(Row { group: alg.name.clone(), rank: alg.rank, gdim, hw, dim, kind, anomaly, gen });
    }
    rows
}

// -------------------------------------------------------------------- reducible sets

#[derive(Clone, Debug)]
pub struct Multi {
    pub reps: Vec<Labels>,
    pub dim: i128,
    pub anomaly: Option<i128>,
    pub gen: Option<GenResult>,
}

/// Every multiset of irreducible representations of `alg` of total dimension at most `maxdim` (the trivial
/// representation included), with the cubic anomaly of the sum and the generation content of the sum.
pub fn multisets(alg: &Algebra, maxdim: i128) -> Vec<Multi> {
    let aref = AnomalyRef::new(alg);
    let embs = alg.sm_embeddings();
    let prod = Algebra::su3su2();
    let mut cache = HashMap::new();
    let irr: Vec<(Labels, i128, WtList)> = alg
        .irreps_up_to(maxdim as f64)
        .into_iter()
        .map(|hw| {
            let w = to_list(&alg.weights(&hw));
            let d = w.iter().map(|x| x.1).sum();
            (hw, d, w)
        })
        .collect();
    let mut out = Vec::new();
    fn rec(irr: &[(Labels, i128, WtList)], from: usize, left: i128, cur: &mut Vec<usize>, all: &mut Vec<Vec<usize>>) {
        if !cur.is_empty() {
            all.push(cur.clone());
        }
        for i in from..irr.len() {
            if irr[i].1 <= left {
                cur.push(i);
                rec(irr, i, left - irr[i].1, cur, all);
                cur.pop();
            }
        }
    }
    let mut all = Vec::new();
    rec(&irr, 0, maxdim, &mut Vec::new(), &mut all);
    for ids in all {
        let mut w: WtList = Vec::new();
        for &i in &ids {
            w.extend(irr[i].2.iter().cloned());
        }
        let dim = ids.iter().map(|&i| irr[i].1).sum();
        let anomaly = aref.index(&w);
        let gen = generation_in(alg, &embs, &w, &prod, &mut cache);
        out.push(Multi { reps: ids.iter().map(|&i| irr[i].0.clone()).collect(), dim, anomaly, gen });
    }
    out
}
