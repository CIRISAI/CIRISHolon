//! WATER-WALK-1's real-space referee (`conformance/water_observatory/WATER_WALK1_PREREG.md`, sections 4 and 8): tier
//! W0's bits (`engine/kernel/src/w0_waterwalk.wat`) and the WGSL layout's (`engine/kernel/wgsl/water_walk_main.wgsl`),
//! written the other way. Gate G3 compares the three byte for byte.
//!
//! What it computes, in the frame's words. A frame is five hops of a two-component walker; three frames turned one
//! place each make a beat. Read as a lattice Boltzmann fluid, each cell of a box holds a mass `rho` and a momentum `j`
//! at a beat's boundary. The read (once a beat) writes the cell's occupation of the beat's places, `f_c = W_c (rho +
//! sum_i c_i j_i / S_ii)`, and the travel carries each occupation to `x + c`. The arms differ in their places and shares:
//! IND (each frame's places taken independently, 343 places), COH (the three frames composed before squaring, 336
//! places), CARRY (IND with the stress carried at keep `3 sqrt 3/8`) and the D3Q19 control.
//!
//! The exact part. Every share is built from the hops in exact arithmetic ([`frame`], [`ind_shares`], [`coh_shares`]):
//! projector entries are halves of Gaussian integers, so a frame's amplitudes are Gaussian integers over `2^5`, its
//! shares integers over `2^11`, IND's over `2^33` and COH's over `2^31`. Gate G1 reads them as rationals. Each table entry
//! the beat uses is the binary64 nearest its exact rational value, rounded once ([`Q::to_f64`]).
//!
//! The operation list ([`site_beat`], the contract the kernel and the WGSL layout keep). For one destination site,
//! accumulators `rho, j_x, j_y, j_z` (and on CARRY the six `Q_ab`) start at `+0.0`; for every place `c` in the
//! lexicographic order of `(c_x, c_y, c_z)`:
//!   1. the source is `x - c`, wrapped on the periodic box, or across a wall the mirror site with `j_z` negated;
//!   2. `g = rho`; for i = x, y, z with `c_i != 0`: `g = g + (K_ci * j_i)`, `K_ci` the binary64 nearest `c_i / S_ii`;
//!   3. on CARRY: `q = V_c0 * Pi_0`, then `q = q + (V_cm * Pi_m)` for m = 1 to 5, the pairs in the order xx, xy, xz, yy,
//!      yz, zz and `V_c` the binary64 nearest `G^+ h(c)`; then `g = g + (E * q)`, `E` the binary64 nearest `3 sqrt 3/8`;
//!   4. `f = W_c * g` (`g` is `f_c / W_c`, gate G4's quantity);
//!   5. `rho = rho + f`; for i = x, y, z with `c_i != 0`: `j_i = j_i + (c_i * f)`; on CARRY, for each pair m with
//!      `c_a c_b != 0`: `Q_m = Q_m + ((c_a c_b) * f)`.
//! Then on CARRY `Pi_m = Q_m - (rho * S_m)` for each pair, and under the force `j_z = j_z - (rho * g)`. Binary64, every
//! operation rounded to nearest even, none fused. The longest rounding chain is [`depth`]'s.
//!
//! Lean: `CubeWalk.frame_fourteen`, `frame_shares` (the fourteen places and their shares, which G1 rebuilds);
//! `Read.read_mixture` (the read's form); `ReadStack.fresh_three_thirds` (CARRY's keep). The spine proves none of the
//! numbers the lines read (stake section 9).

/// The largest number of places an arm has (IND and CARRY: `7^3`).
pub const PLACE_MAX: usize = 343;
/// Numbers a site holds: `(rho, j_x, j_y, j_z)`, and on CARRY the six `Pi_neq` pairs after them.
pub const NV_FLOW: usize = 4;
pub const NV_CARRY: usize = 10;
/// The six pairs `a <= b` in their fixed order.
pub const PAIRS: [(usize, usize); 6] = [(0, 0), (0, 1), (0, 2), (1, 1), (1, 2), (2, 2)];

// ------------------------------------------------------------------------------------------------- exact rationals

fn gcd(mut a: i128, mut b: i128) -> i128 {
    a = a.abs();
    b = b.abs();
    while b != 0 {
        let t = a % b;
        a = b;
        b = t;
    }
    a
}

/// An exact rational `num / den`, reduced, `den > 0`.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub struct Q {
    pub num: i128,
    pub den: i128,
}

impl Q {
    pub fn new(num: i128, den: i128) -> Q {
        assert!(den != 0, "zero denominator");
        let g = gcd(num, den).max(1);
        let s = if den < 0 { -1 } else { 1 };
        Q { num: s * num / g, den: s * den / g }
    }
    pub const ZERO: Q = Q { num: 0, den: 1 };
    pub const ONE: Q = Q { num: 1, den: 1 };
    pub fn int(n: i128) -> Q {
        Q { num: n, den: 1 }
    }
    pub fn add(self, o: Q) -> Q {
        Q::new(self.num * o.den + o.num * self.den, self.den * o.den)
    }
    pub fn sub(self, o: Q) -> Q {
        Q::new(self.num * o.den - o.num * self.den, self.den * o.den)
    }
    pub fn mul(self, o: Q) -> Q {
        Q::new(self.num * o.num, self.den * o.den)
    }
    pub fn div(self, o: Q) -> Q {
        assert!(o.num != 0, "division by zero");
        Q::new(self.num * o.den, self.den * o.num)
    }
    pub fn is_zero(self) -> bool {
        self.num == 0
    }
    /// The binary64 nearest this rational, ties to even: with both parts below `2^53` they are exact binary64 values
    /// and one IEEE division rounds the quotient once.
    pub fn to_f64(self) -> f64 {
        const LIM: i128 = 1 << 53;
        assert!(self.num.abs() < LIM && self.den < LIM, "{}/{} does not fit the one-rounding rule", self.num, self.den);
        (self.num as f64) / (self.den as f64)
    }
    pub fn text(self) -> String {
        format!("{}/{}", self.num, self.den)
    }
}

// ------------------------------------------------------------------------------------------------- the hops

/// A Gaussian integer `(re, im)`.
type G = (i64, i64);
/// A two-by-two matrix of Gaussian integers, row major.
type M2 = [[G; 2]; 2];

fn gmul(a: G, b: G) -> G {
    (a.0 * b.0 - a.1 * b.1, a.0 * b.1 + a.1 * b.0)
}
fn gadd(a: G, b: G) -> G {
    (a.0 + b.0, a.1 + b.1)
}
fn mmul(a: &M2, b: &M2) -> M2 {
    let mut r = [[(0, 0); 2]; 2];
    for i in 0..2 {
        for j in 0..2 {
            r[i][j] = gadd(gmul(a[i][0], b[0][j]), gmul(a[i][1], b[1][j]));
        }
    }
    r
}
fn madd(a: &M2, b: &M2) -> M2 {
    let mut r = *a;
    for i in 0..2 {
        for j in 0..2 {
            r[i][j] = gadd(a[i][j], b[i][j]);
        }
    }
    r
}
fn mzero(a: &M2) -> bool {
    a.iter().all(|row| row.iter().all(|&(x, y)| x == 0 && y == 0))
}
/// `sum |K_ij|^2`, the Frobenius norm squared.
fn mnorm2(a: &M2) -> i128 {
    a.iter().flatten().map(|&(x, y)| (x as i128) * (x as i128) + (y as i128) * (y as i128)).sum()
}

/// Twice the projector `P(a, s) = (1 + s sigma_a)/2`, so its entries are Gaussian integers: axis 0 `sigma_x`, 1
/// `sigma_y`, 2 `sigma_z` (section 4, the spin rule).
fn proj2(axis: usize, s: i64) -> M2 {
    match axis {
        0 => [[(1, 0), (s, 0)], [(s, 0), (1, 0)]],
        1 => [[(1, 0), (0, -s)], [(0, s), (1, 0)]],
        _ => [[(1 + s, 0), (0, 0)], [(0, 0), (1 - s, 0)]],
    }
}

/// A frame's places: position in HALF-cells and the amplitude matrix times `2^5`, nonzero only, in lexicographic order.
pub type Places2 = Vec<([i64; 3], M2)>;

/// Frame `r` from its five hops along `(r, r+1, r+2, r+1, r)` of sizes `(1, 1, mid, 1, 1)` half-cells, each later hop
/// acting on the result of the earlier, applied to the identity at the origin (section 4, "The frames"). The hop
/// `psi'(x) = P(a,+) psi(x - n e_a) + P(a,-) psi(x + n e_a)` carries a component at `p` to `p + s n e_a` with
/// `P(a, s)`. `mid` is 2 on the carrier of record; G1's plant sets it to 1 on frame 0.
pub fn frame(r: usize, mid: i64) -> Places2 {
    let (a, b, c) = (r % 3, (r + 1) % 3, (r + 2) % 3);
    let hops = [(a, 1i64), (b, 1), (c, mid), (b, 1), (a, 1)];
    let mut cur: std::collections::BTreeMap<[i64; 3], M2> = std::collections::BTreeMap::new();
    cur.insert([0, 0, 0], [[(1, 0), (0, 0)], [(0, 0), (1, 0)]]);
    for &(axis, n) in &hops {
        let mut next: std::collections::BTreeMap<[i64; 3], M2> = std::collections::BTreeMap::new();
        for (p, k) in &cur {
            for s in [1i64, -1] {
                let mut q = *p;
                q[axis] += s * n;
                let term = mmul(&proj2(axis, s), k);
                let e = next.entry(q).or_insert([[(0, 0); 2]; 2]);
                *e = madd(e, &term);
            }
        }
        cur = next;
    }
    cur.into_iter().filter(|(_, k)| !mzero(k)).collect()
}

/// A frame's shares, exact: `w_p = tr(K_p^dagger K_p)/2` with `K_p` the amplitude over `2^5`, so `|K|^2 / 2^11`.
pub fn frame_shares(f: &Places2) -> Vec<([i64; 3], Q)> {
    f.iter().map(|(p, k)| (*p, Q::new(mnorm2(k), 1 << 11))).collect()
}

/// Exact shares on whole cells, lexicographic order of `(c_x, c_y, c_z)`.
pub type Shares = Vec<([i32; 3], Q)>;

fn to_cells(p: [i64; 3]) -> [i32; 3] {
    assert!(p.iter().all(|v| v % 2 == 0), "a place off the whole cells: {:?}", p);
    [(p[0] / 2) as i32, (p[1] / 2) as i32, (p[2] / 2) as i32]
}

/// IND's shares: the share of `c` is `sum w(p0) w(p1) w(p2)` over the three frames' places with `p0 + p1 + p2 = c`
/// (section 4, IND). Positions are summed in half-cells and must land on whole cells.
pub fn ind_shares(frames: &[Places2; 3]) -> Shares {
    ind_shares_half(frames).into_iter().map(|(p, q)| (to_cells(p), q)).collect()
}

/// IND's shares with positions in half-cells (G1's plant puts places off the whole cells).
pub fn ind_shares_half(frames: &[Places2; 3]) -> Vec<([i64; 3], Q)> {
    let w: Vec<Vec<([i64; 3], Q)>> = frames.iter().map(frame_shares).collect();
    let mut acc: std::collections::BTreeMap<[i64; 3], Q> = std::collections::BTreeMap::new();
    for (p0, w0) in &w[0] {
        for (p1, w1) in &w[1] {
            for (p2, w2) in &w[2] {
                let c = [p0[0] + p1[0] + p2[0], p0[1] + p1[1] + p2[1], p0[2] + p1[2] + p2[2]];
                let e = acc.entry(c).or_insert(Q::ZERO);
                *e = e.add(w0.mul(*w1).mul(*w2));
            }
        }
    }
    acc.into_iter().filter(|(_, q)| !q.is_zero()).collect()
}

/// COH's shares: the three frames composed before squaring, frame 0 acting first: `K(c) = sum K2(p2) K1(p1) K0(p0)` over
/// `p0 + p1 + p2 = c`, amplitudes over `2^15`, so the share `|K|^2 / 2^31` (section 4, COH).
pub fn coh_shares(frames: &[Places2; 3]) -> Shares {
    coh_shares_half(frames).into_iter().map(|(p, q)| (to_cells(p), q)).collect()
}

/// COH's shares with positions in half-cells.
pub fn coh_shares_half(frames: &[Places2; 3]) -> Vec<([i64; 3], Q)> {
    let mut acc: std::collections::BTreeMap<[i64; 3], M2> = std::collections::BTreeMap::new();
    for (p0, k0) in &frames[0] {
        for (p1, k1) in &frames[1] {
            let k10 = mmul(k1, k0);
            for (p2, k2) in &frames[2] {
                let c = [p0[0] + p1[0] + p2[0], p0[1] + p1[1] + p2[1], p0[2] + p1[2] + p2[2]];
                let term = mmul(k2, &k10);
                let e = acc.entry(c).or_insert([[(0, 0); 2]; 2]);
                *e = madd(e, &term);
            }
        }
    }
    acc.into_iter()
        .filter(|(_, k)| !mzero(k))
        .map(|(p, k)| (p, Q::new(mnorm2(&k), 1i128 << 31)))
        .filter(|(_, q)| !q.is_zero())
        .collect()
}

/// The D3Q19 control: `1/3` at home, `1/18` on the six faces, `1/36` on the twelve edges (section 4). G5's plant doubles
/// the edge share and lowers the home share to keep the sum one.
pub fn d3q19_shares(edge_doubled: bool) -> Shares {
    let mut v = Vec::new();
    for x in -1i32..=1 {
        for y in -1i32..=1 {
            for z in -1i32..=1 {
                let m = x.abs() + y.abs() + z.abs();
                let q = match (m, edge_doubled) {
                    (0, false) => Q::new(1, 3),
                    (0, true) => Q::ZERO,
                    (1, _) => Q::new(1, 18),
                    (2, false) => Q::new(1, 36),
                    (2, true) => Q::new(1, 18),
                    _ => Q::ZERO,
                };
                if !q.is_zero() {
                    v.push(([x, y, z], q));
                }
            }
        }
    }
    v
}

/// The three frames of the beat; `mid0` is frame 0's middle hop in half-cells (2 on the carrier of record).
pub fn frames(mid0: i64) -> [Places2; 3] {
    [frame(0, mid0), frame(1, 2), frame(2, 2)]
}

/// `sum W c^e`, exact, for the exponents `e = (ex, ey, ez)`.
pub fn moment(s: &Shares, e: [u32; 3]) -> Q {
    let mut m = Q::ZERO;
    for (c, w) in s {
        let t = (c[0] as i128).pow(e[0]) * (c[1] as i128).pow(e[1]) * (c[2] as i128).pow(e[2]);
        m = m.add(w.mul(Q::int(t)));
    }
    m
}

// ------------------------------------------------------------------------------------------------- the arms' tables

/// One place of an arm's table: everything the beat reads, each the binary64 nearest its exact value.
#[derive(Clone, Copy, Debug, PartialEq)]
pub struct Place {
    /// The place, cells.
    pub c: [i32; 3],
    /// `W_c`.
    pub w: f64,
    /// `K_ci`, the binary64 nearest `c_i / S_ii`.
    pub k: [f64; 3],
    /// `c_i` as binary64 (exact).
    pub cf: [f64; 3],
    /// CARRY: `V_c`, the binary64 nearest `G^+ h(c)` over the six pairs; zero on the other arms.
    pub v: [f64; 6],
    /// CARRY: `c_a c_b` over the six pairs (exact); zero on the other arms.
    pub p: [f64; 6],
}

/// An arm: its places in lexicographic order, whether it carries the stress, the keep and `S` over the pairs.
#[derive(Clone, Debug)]
pub struct Arm {
    pub name: String,
    pub places: Vec<Place>,
    pub carry: bool,
    /// `E`, the binary64 nearest `3 sqrt 3/8` on CARRY; `0` elsewhere.
    pub e: f64,
    /// `S_ab` over the six pairs (binary64 nearest), for `Pi_neq = sum c c f - rho S`.
    pub s_pairs: [f64; 6],
    /// The exact shares and second moments the table came from.
    pub shares: Shares,
    pub s_exact: [Q; 3],
}

impl Arm {
    pub fn nv(&self) -> usize {
        if self.carry {
            NV_CARRY
        } else {
            NV_FLOW
        }
    }
}

/// The binary64 nearest `3 sqrt 3/8`: `m 2^-53` with `m` the integer nearest `sqrt(27 2^100)` (the value lies in
/// `[1/2, 1)`, so 53 significant bits sit at `2^-53`). No floating-point square root is taken.
pub fn keep_carry() -> f64 {
    let n: u128 = 27u128 << 100;
    // integer square root by Newton's method from above
    let mut s: u128 = 1u128 << 53;
    loop {
        let t = (s + n / s) / 2;
        if t >= s {
            break;
        }
        s = t;
    }
    while s * s > n {
        s -= 1;
    }
    while (s + 1) * (s + 1) <= n {
        s += 1;
    }
    // nearest: round up when n - s^2 > s (that is, n >= s^2 + s + 1 > (s + 1/2)^2); never a tie for an integer n
    let m = if n - s * s > s { s + 1 } else { s };
    assert!(m >= 1u128 << 52 && m < 1u128 << 53);
    (m as f64) * f64::powi(2.0, -53)
}

/// Gauss-Jordan inverse of a square matrix of rationals; panics if singular.
fn inverse(a: &[Vec<Q>]) -> Vec<Vec<Q>> {
    let n = a.len();
    let mut m: Vec<Vec<Q>> = a.to_vec();
    let mut inv: Vec<Vec<Q>> = (0..n).map(|i| (0..n).map(|j| if i == j { Q::ONE } else { Q::ZERO }).collect()).collect();
    for col in 0..n {
        let piv = (col..n).find(|&r| !m[r][col].is_zero()).expect("the Gram matrix is singular");
        m.swap(col, piv);
        inv.swap(col, piv);
        let d = m[col][col];
        for j in 0..n {
            m[col][j] = m[col][j].div(d);
            inv[col][j] = inv[col][j].div(d);
        }
        for r in 0..n {
            if r != col && !m[r][col].is_zero() {
                let f = m[r][col];
                for j in 0..n {
                    m[r][j] = m[r][j].sub(f.mul(m[col][j]));
                    inv[r][j] = inv[r][j].sub(f.mul(inv[col][j]));
                }
            }
        }
    }
    inv
}

/// An arm's table from its exact shares. `S` is the shares' own second moment (section 4 gives it for each arm; this
/// checks the off-diagonal terms vanish). On CARRY, `G` is the Gram matrix of the six `h_ab(c) = c_a c_b - S_ab` in the
/// share-weighted inner product; it is invertible on IND's shares, so its pseudo-inverse is its inverse.
pub fn arm(name: &str, shares: &Shares, carry: bool) -> Arm {
    let s_exact = [moment(shares, [2, 0, 0]), moment(shares, [0, 2, 0]), moment(shares, [0, 0, 2])];
    for e in [[1, 1, 0], [1, 0, 1], [0, 1, 1]] {
        assert!(moment(shares, e).is_zero(), "{}: S has an off-diagonal term", name);
    }
    let sab = |a: usize, b: usize| if a == b { s_exact[a] } else { Q::ZERO };
    let h = |c: [i32; 3]| -> Vec<Q> {
        PAIRS.iter().map(|&(a, b)| Q::int((c[a] as i128) * (c[b] as i128)).sub(sab(a, b))).collect()
    };
    let ginv = if carry {
        let mut g = vec![vec![Q::ZERO; 6]; 6];
        for (c, w) in shares {
            let hc = h(*c);
            for i in 0..6 {
                for j in 0..6 {
                    g[i][j] = g[i][j].add(w.mul(hc[i]).mul(hc[j]));
                }
            }
        }
        Some(inverse(&g))
    } else {
        None
    };
    let places = shares
        .iter()
        .map(|(c, w)| {
            let mut k = [0.0; 3];
            let mut cf = [0.0; 3];
            for i in 0..3 {
                k[i] = Q::int(c[i] as i128).div(s_exact[i]).to_f64();
                cf[i] = c[i] as f64;
            }
            let mut v = [0.0; 6];
            let mut p = [0.0; 6];
            if let Some(gi) = &ginv {
                let hc = h(*c);
                for m in 0..6 {
                    let mut t = Q::ZERO;
                    for n in 0..6 {
                        t = t.add(gi[m][n].mul(hc[n]));
                    }
                    v[m] = t.to_f64();
                    let (a, b) = PAIRS[m];
                    p[m] = (c[a] * c[b]) as f64;
                }
            }
            Place { c: *c, w: w.to_f64(), k, cf, v, p }
        })
        .collect();
    let mut s_pairs = [0.0; 6];
    for (m, &(a, b)) in PAIRS.iter().enumerate() {
        s_pairs[m] = sab(a, b).to_f64();
    }
    Arm {
        name: name.to_string(),
        places,
        carry,
        e: if carry { keep_carry() } else { 0.0 },
        s_pairs,
        shares: shares.clone(),
        s_exact,
    }
}

/// The arms of record: IND, COH, CARRY and the D3Q19 control (and G5's planted control).
pub fn arm_by_name(name: &str) -> Arm {
    let f = frames(2);
    match name {
        "IND" => arm("IND", &ind_shares(&f), false),
        "COH" => arm("COH", &coh_shares(&f), false),
        "CARRY" => arm("CARRY", &ind_shares(&f), true),
        "D3Q19" => arm("D3Q19", &d3q19_shares(false), false),
        "D3Q19_P5" => arm("D3Q19_P5", &d3q19_shares(true), false),
        _ => panic!("no arm {}", name),
    }
}

// ------------------------------------------------------------------------------------------------- the beat

/// The box: sizes, specular walls at `z = -1/2` and `z = nz - 1/2` (line E), and the force `g` (`0` for none).
#[derive(Clone, Copy, Debug)]
pub struct Grid {
    pub nx: usize,
    pub ny: usize,
    pub nz: usize,
    pub walls: bool,
    pub force: f64,
}

impl Grid {
    pub fn sites(&self) -> usize {
        self.nx * self.ny * self.nz
    }
}

/// Faults planted for gate G3 (section 6): (a) a fused multiply-add in the momentum's sum over places; (b) one site's
/// places summed in reverse order.
#[derive(Clone, Copy, Debug, Default)]
pub struct Plant {
    pub fma: bool,
    pub reverse_site: Option<usize>,
}

/// `v` wrapped onto `0..n` (periodic), for `|v|` within a few boxes.
#[inline]
fn wrap(mut v: i64, n: i64) -> i64 {
    while v < 0 {
        v += n;
    }
    while v >= n {
        v -= n;
    }
    v
}

/// The source of place `c` for the destination `z` on a walled axis: the image across the wall at `-1/2` is `-1 - z`,
/// across the wall at `n - 1/2` it is `2n - 1 - z`; returns the site and whether it was mirrored.
#[inline]
fn mirror(z: i64, n: i64) -> (i64, bool) {
    if z < 0 {
        (-1 - z, true)
    } else if z >= n {
        (2 * n - 1 - z, true)
    } else {
        (z, false)
    }
}

/// The arithmetic of one site's beat, generic so that [`depth`] walks the same operation list the beat runs.
pub trait Arith: Copy {
    fn add(self, o: Self) -> Self;
    fn sub(self, o: Self) -> Self;
    fn mul(self, o: Self) -> Self;
    fn neg(self) -> Self;
    fn fma(self, b: Self, c: Self) -> Self;
    fn zero() -> Self;
    fn konst(x: f64) -> Self;
}

impl Arith for f64 {
    #[inline(always)]
    fn add(self, o: f64) -> f64 {
        self + o
    }
    #[inline(always)]
    fn sub(self, o: f64) -> f64 {
        self - o
    }
    #[inline(always)]
    fn mul(self, o: f64) -> f64 {
        self * o
    }
    #[inline(always)]
    fn neg(self) -> f64 {
        -self
    }
    #[inline(always)]
    fn fma(self, b: f64, c: f64) -> f64 {
        self.mul_add(b, c)
    }
    #[inline(always)]
    fn zero() -> f64 {
        0.0
    }
    #[inline(always)]
    fn konst(x: f64) -> f64 {
        x
    }
}

/// The depth of the longest rounding chain a value depends on: every add, subtract and multiply counts one (the exact
/// ones too, so the count is an upper bound); negation, constants and the beat's inputs count none.
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq)]
pub struct Depth(pub u32);

impl Arith for Depth {
    fn add(self, o: Depth) -> Depth {
        Depth(self.0.max(o.0) + 1)
    }
    fn sub(self, o: Depth) -> Depth {
        Depth(self.0.max(o.0) + 1)
    }
    fn mul(self, o: Depth) -> Depth {
        Depth(self.0.max(o.0) + 1)
    }
    fn neg(self) -> Depth {
        self
    }
    fn fma(self, b: Depth, c: Depth) -> Depth {
        Depth(self.0.max(b.0).max(c.0) + 1)
    }
    fn zero() -> Depth {
        Depth(0)
    }
    fn konst(_: f64) -> Depth {
        Depth(0)
    }
}

/// One site's beat (the operation list of the module header). `load(idx, flip)` returns the source site's numbers
/// (`flip`: mirrored across a wall). Returns the site's new numbers and the least `g = f_c / W_c` it formed.
#[inline(always)]
pub fn site_beat<T: Arith, L: Fn(usize, bool) -> [T; NV_CARRY]>(
    arm: &Arm,
    grid: &Grid,
    xyz: [usize; 3],
    load: L,
    reverse: bool,
    fma: bool,
    gmin: &mut f64,
    gval: impl Fn(&T) -> f64,
) -> [T; NV_CARRY] {
    let (nx, ny, nz) = (grid.nx as i64, grid.ny as i64, grid.nz as i64);
    let mut acc = [T::zero(); NV_CARRY];
    let np = arm.places.len();
    for i in 0..np {
        let pl = &arm.places[if reverse { np - 1 - i } else { i }];
        // 1. the source
        let sx = wrap(xyz[0] as i64 - pl.c[0] as i64, nx);
        let sy = wrap(xyz[1] as i64 - pl.c[1] as i64, ny);
        let zraw = xyz[2] as i64 - pl.c[2] as i64;
        let (sz, flip) = if grid.walls { mirror(zraw, nz) } else { (wrap(zraw, nz), false) };
        let src = load((sx + nx * (sy + ny * sz)) as usize, flip);
        // 2. the equilibrium: g = rho + sum over c_i != 0 of K_ci j_i, in the order x, y, z
        let mut g = src[0];
        for d in 0..3 {
            if pl.c[d] != 0 {
                g = g.add(T::konst(pl.k[d]).mul(src[1 + d]));
            }
        }
        // 3. CARRY's stress carry
        if arm.carry {
            let mut q = T::konst(pl.v[0]).mul(src[4]);
            for m in 1..6 {
                q = q.add(T::konst(pl.v[m]).mul(src[4 + m]));
            }
            g = g.add(T::konst(arm.e).mul(q));
        }
        let gv = gval(&g);
        if gv < *gmin {
            *gmin = gv;
        }
        // 4. the occupation
        let f = T::konst(pl.w).mul(g);
        // 5. THE TRAVEL: the occupation of x - c arrives at x
        acc[0] = acc[0].add(f);
        for d in 0..3 {
            if pl.c[d] != 0 {
                acc[1 + d] = if fma { T::konst(pl.cf[d]).fma(f, acc[1 + d]) } else { acc[1 + d].add(T::konst(pl.cf[d]).mul(f)) };
            }
        }
        if arm.carry {
            for m in 0..6 {
                if pl.p[m] != 0.0 {
                    acc[4 + m] = acc[4 + m].add(T::konst(pl.p[m]).mul(f));
                }
            }
        }
    }
    if arm.carry {
        for m in 0..6 {
            acc[4 + m] = acc[4 + m].sub(acc[0].mul(T::konst(arm.s_pairs[m])));
        }
    }
    if grid.force != 0.0 {
        acc[3] = acc[3].sub(acc[0].mul(T::konst(grid.force)));
    }
    acc
}

/// One beat of the whole box from `src` to `dst` (site order x fastest, then y, then z; each site's numbers in the
/// order `rho, j_x, j_y, j_z[, Pi_xx, Pi_xy, Pi_xz, Pi_yy, Pi_yz, Pi_zz]`). Sites are split over `threads` threads;
/// each site reads only `src`, so the order and the split do not change a bit. Returns the least `g` formed.
pub fn beat(arm: &Arm, grid: &Grid, src: &[f64], dst: &mut [f64], plant: &Plant, threads: usize) -> f64 {
    let nv = arm.nv();
    let n = grid.sites();
    assert_eq!(src.len(), n * nv);
    assert_eq!(dst.len(), n * nv);
    assert!(!(arm.carry && grid.walls), "CARRY has no walls in this stake");
    let threads = threads.max(1).min(n);
    let chunk = n.div_ceil(threads);
    let mut mins = vec![f64::INFINITY; threads];
    std::thread::scope(|sc| {
        for ((t, out), mn) in dst.chunks_mut(chunk * nv).enumerate().zip(mins.iter_mut()) {
            sc.spawn(move || {
                let s0 = t * chunk;
                let load = |idx: usize, flip: bool| -> [f64; NV_CARRY] {
                    let mut v = [0.0; NV_CARRY];
                    v[..nv].copy_from_slice(&src[idx * nv..idx * nv + nv]);
                    if flip {
                        v[3] = -v[3];
                    }
                    v
                };
                for (i, o) in out.chunks_mut(nv).enumerate() {
                    let s = s0 + i;
                    let xyz = [s % grid.nx, (s / grid.nx) % grid.ny, s / (grid.nx * grid.ny)];
                    let r = site_beat::<f64, _>(arm, grid, xyz, load, plant.reverse_site == Some(s), plant.fma, mn, |g| *g);
                    o.copy_from_slice(&r[..nv]);
                }
            });
        }
    });
    mins.into_iter().fold(f64::INFINITY, f64::min)
}

/// The longest rounding chain of one site's beat on this arm and grid (gate G4): the largest [`Depth`] over the site's
/// outputs, every input at depth 0. The same [`site_beat`] the beat runs.
pub fn depth(arm: &Arm, grid: &Grid) -> u32 {
    let mut gm = f64::INFINITY;
    let r = site_beat::<Depth, _>(arm, grid, [0, 0, 0], |_, _| [Depth(0); NV_CARRY], false, false, &mut gm, |_| 0.0);
    r[..arm.nv()].iter().map(|d| d.0).max().unwrap_or(0)
}

/// Runs `beats` beats from `state` in place; returns the least `g` formed over the run.
pub fn run(arm: &Arm, grid: &Grid, state: &mut Vec<f64>, beats: usize, plant: &Plant, threads: usize) -> f64 {
    let mut other = vec![0.0; state.len()];
    let mut gmin = f64::INFINITY;
    for _ in 0..beats {
        gmin = gmin.min(beat(arm, grid, state, &mut other, plant, threads));
        std::mem::swap(state, &mut other);
    }
    gmin
}

// ------------------------------------------------------------------------------------------------- tests

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn frame_has_fourteen_places() {
        let f = frame(0, 2);
        assert_eq!(f.len(), 14);
        let s = frame_shares(&f);
        let tot = s.iter().fold(Q::ZERO, |a, (_, q)| a.add(*q));
        assert_eq!(tot, Q::ONE);
    }

    #[test]
    fn ind_and_coh_counts() {
        let f = frames(2);
        assert_eq!(ind_shares(&f).len(), 343);
        assert_eq!(coh_shares(&f).len(), 336);
    }

    #[test]
    fn keep_is_nearest() {
        let e = keep_carry();
        assert!((e - 0.649_519_052_838_329).abs() < 1e-15);
    }
}
