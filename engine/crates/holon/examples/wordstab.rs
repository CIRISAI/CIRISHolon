//! WORD-STAB-1: the four-bit word states `psi_f = (1/4) sum_x w^{f(x)} |x>`, `w = exp(2 pi i / 3)`, against the 36,720 four-qubit
//! stabilizer states. Stake `conformance/rank/WORDSTAB1_STAKE.md`. Std only; shares no code with `stabfid.rs` or `stabalign.rs`.
use std::collections::{HashSet, VecDeque};

type Gi = (i64, i64);
const UNITS: [Gi; 4] = [(1, 0), (0, 1), (-1, 0), (0, -1)];

fn mul(a: Gi, b: Gi) -> Gi {
    (a.0 * b.0 - a.1 * b.1, a.0 * b.1 + a.1 * b.0)
}

/// Divide every entry by the first non-zero one; every result must be 0 or a unit. Codes: 0 = zero, 1 + m = i^m.
fn normalise(v: &[Gi; 16]) -> [u8; 16] {
    let e = *v.iter().find(|z| **z != (0, 0)).expect("zero vector");
    let n = e.0 * e.0 + e.1 * e.1;
    let mut out = [0u8; 16];
    for (x, z) in v.iter().enumerate() {
        if *z == (0, 0) {
            continue;
        }
        let q = mul(*z, (e.0, -e.1));
        assert!(q.0 % n == 0 && q.1 % n == 0, "entry not divisible by the first");
        let u = (q.0 / n, q.1 / n);
        let m = UNITS.iter().position(|w| *w == u).expect("entry is not a unit after normalising");
        out[x] = 1 + m as u8;
    }
    out
}

fn decode(c: &[u8; 16]) -> [Gi; 16] {
    let mut v = [(0, 0); 16];
    for x in 0..16 {
        if c[x] > 0 {
            v[x] = UNITS[(c[x] - 1) as usize];
        }
    }
    v
}

/// The stabilizer states of four qubits: closure of |0000> under H, S and CNOT.
fn stabilizer_set() -> Vec<[u8; 16]> {
    let mut start = [(0, 0); 16];
    start[0] = (1, 0);
    let s0 = normalise(&start);
    let mut seen: HashSet<[u8; 16]> = HashSet::new();
    let mut order = vec![s0];
    let mut queue = VecDeque::from([s0]);
    seen.insert(s0);
    while let Some(c) = queue.pop_front() {
        let v = decode(&c);
        let mut next: Vec<[Gi; 16]> = Vec::new();
        for q in 0..4 {
            let b = 1usize << q;
            let mut h = v;
            for x in 0..16 {
                if x & b == 0 {
                    let (a0, a1) = (v[x], v[x | b]);
                    h[x] = (a0.0 + a1.0, a0.1 + a1.1);
                    h[x | b] = (a0.0 - a1.0, a0.1 - a1.1);
                }
            }
            next.push(h);
            let mut s = v;
            for x in 0..16 {
                if x & b != 0 {
                    s[x] = mul(v[x], (0, 1));
                }
            }
            next.push(s);
            for t in 0..4 {
                if t != q {
                    let tb = 1usize << t;
                    let mut cn = v;
                    for x in 0..16 {
                        if x & b != 0 {
                            cn[x] = v[x ^ tb];
                        }
                    }
                    next.push(cn);
                }
            }
        }
        for w in next {
            let n = normalise(&w);
            if seen.insert(n) {
                order.push(n);
                queue.push_back(n);
            }
        }
    }
    order
}

/// The set, flattened for the screen: per state its support exponent `k` and a list of `x * 4 + m` for entries `i^m`.
struct Flat {
    k: Vec<u8>,
    off: Vec<u32>,
    idx: Vec<u8>,
}

fn flatten(set: &[[u8; 16]]) -> Flat {
    let (mut k, mut off, mut idx) = (Vec::new(), vec![0u32], Vec::new());
    for c in set {
        let mut n = 0u32;
        for x in 0..16 {
            if c[x] > 0 {
                idx.push((x * 4) as u8 + (c[x] - 1));
                n += 1;
            }
        }
        assert!(n.is_power_of_two(), "support is not a power of two");
        k.push(n.trailing_zeros() as u8);
        off.push(idx.len() as u32);
    }
    Flat { k, off, idx }
}

/// `t[x] = f(x) mod 3` from the 15 coefficients (`c[mask - 1]` the coefficient of the monomial `prod_{i in mask} x_i`).
fn table(c: &[u8; 15]) -> [u8; 16] {
    let mut t = [0u8; 16];
    for x in 1..16usize {
        let mut s = 0u32;
        let mut m = x;
        while m > 0 {
            s += c[m - 1] as u32;
            m = (m - 1) & x;
        }
        t[x] = (s % 3) as u8;
    }
    t
}

fn coeffs(mut n: u32) -> [u8; 15] {
    let mut c = [0u8; 15];
    for d in c.iter_mut() {
        *d = (n % 3) as u8;
        n /= 3;
    }
    c
}

/// The `f64` screen: `F = max_s |<s|psi>|^2`.
fn screen(fl: &Flat, t: &[u8; 16]) -> f64 {
    let w = [(1.0f64, 0.0f64), (-0.5, 0.75f64.sqrt()), (-0.5, -(0.75f64.sqrt()))];
    let cu = [(1.0f64, 0.0f64), (0.0, -1.0), (-1.0, 0.0), (0.0, 1.0)]; // conj(i^m)
    let mut re = [0.0f64; 64];
    let mut im = [0.0f64; 64];
    for x in 0..16 {
        let a = w[t[x] as usize];
        for m in 0..4 {
            re[x * 4 + m] = a.0 * cu[m].0 - a.1 * cu[m].1;
            im[x * 4 + m] = a.0 * cu[m].1 + a.1 * cu[m].0;
        }
    }
    let scale = [1.0, 0.5, 0.25, 0.125, 0.0625];
    let mut best = 0.0f64;
    for s in 0..fl.k.len() {
        let (mut a, mut b) = (0.0f64, 0.0f64);
        for &j in &fl.idx[fl.off[s] as usize..fl.off[s + 1] as usize] {
            a += re[j as usize];
            b += im[j as usize];
        }
        let p = (a * a + b * b) * scale[fl.k[s] as usize];
        if p > best {
            best = p;
        }
    }
    best / 16.0
}

/// `sum_s p_s`, `sum p_s^2`, `sum p_s^3` in `f64` (the design sums).
fn moments(set: &[[u8; 16]], t: &[u8; 16]) -> [f64; 3] {
    let w = [(1.0f64, 0.0f64), (-0.5, 0.75f64.sqrt()), (-0.5, -(0.75f64.sqrt()))];
    let cu = [(1.0f64, 0.0f64), (0.0, -1.0), (-1.0, 0.0), (0.0, 1.0)];
    let mut m = [0.0f64; 3];
    for c in set {
        let (mut a, mut b, mut n) = (0.0f64, 0.0f64, 0u32);
        for x in 0..16 {
            if c[x] > 0 {
                let (u, v) = (w[t[x] as usize], cu[(c[x] - 1) as usize]);
                a += u.0 * v.0 - u.1 * v.1;
                b += u.0 * v.1 + u.1 * v.0;
                n += 1;
            }
        }
        let p = (a * a + b * b) / (16.0 * n as f64);
        m[0] += p;
        m[1] += p * p;
        m[2] += p * p * p;
    }
    m
}

/// Sign of `a + b sqrt(3)`.
fn sign3(a: i128, b: i128) -> i32 {
    if a >= 0 && b >= 0 {
        return if a == 0 && b == 0 { 0 } else { 1 };
    }
    if a <= 0 && b <= 0 {
        return -1;
    }
    let d = a * a - 3 * b * b;
    if a > 0 { d.signum() as i32 } else { (-d).signum() as i32 }
}

/// Exact: `32 * 2^k * F = P + Q sqrt(3)`, the maximum over the set, as `(P, Q, k)`.
fn exact(set: &[[u8; 16]], t: &[u8; 16]) -> (i128, i128, u32) {
    const PQ: [(i128, i128); 12] = [(2, 0), (0, 1), (1, 0), (0, 0), (-1, 0), (0, -1), (-2, 0), (0, -1), (-1, 0), (0, 0), (1, 0), (0, 1)];
    let mut best: Option<(i128, i128, u32)> = None;
    for c in set {
        let mut cnt = [0i128; 12];
        let mut n = 0u32;
        for x in 0..16 {
            if c[x] > 0 {
                let m = (c[x] - 1) as usize;
                cnt[(4 * t[x] as usize + 12 * 4 - 3 * m) % 12] += 1; // conj(i^m) w^t = zeta^(4t - 3m)
                n += 1;
            }
        }
        let k = n.trailing_zeros();
        let (mut p, mut q) = (0i128, 0i128);
        for a in 0..12 {
            for b in 0..12 {
                let d = (a + 12 - b) % 12;
                p += cnt[a] * cnt[b] * PQ[d].0;
                q += cnt[a] * cnt[b] * PQ[d].1;
            }
        }
        best = Some(match best {
            None => (p, q, k),
            Some((bp, bq, bk)) => {
                if sign3(p * (1i128 << bk) - bp * (1i128 << k), q * (1i128 << bk) - bq * (1i128 << k)) > 0 { (p, q, k) } else { (bp, bq, bk) }
            }
        });
    }
    best.unwrap()
}

fn val(e: (i128, i128, u32)) -> f64 {
    (e.0 as f64 + e.1 as f64 * 3.0f64.sqrt()) / (32.0 * (1u64 << e.2) as f64)
}

/// `F < num/den`, exactly.
fn below(e: (i128, i128, u32), num: i128, den: i128) -> bool {
    sign3(den * e.0 - num * 32 * (1i128 << e.2), den * e.1) < 0
}

struct Part {
    low: Vec<(f64, u32)>,
    near: Vec<u32>,
    hist: [u64; 20],
    min: f64,
    ties: u64,
    tied: Vec<u32>,
    count: u64,
}

fn main() {
    let threads: usize = std::env::var("WORDSTAB_THREADS").ok().and_then(|s| s.parse().ok()).unwrap_or(8);
    let set = stabilizer_set();
    let mut by_k = [0usize; 5];
    for c in &set {
        by_k[c.iter().filter(|v| **v > 0).count().trailing_zeros() as usize] += 1;
    }
    println!("G1 stabilizer states: {} (by support 1, 2, 4, 8, 16: {:?}): {}", set.len(), by_k, if set.len() == 36_720 { "pass" } else { "FAIL" });
    let fl = flatten(&set);

    // plants
    let zero = [0u8; 16];
    let e0 = exact(&set, &zero);
    println!("P1 f = 0: (P, Q, k) = {:?}, F = {}: {}", e0, val(e0), if e0.0 == 32 * (1i128 << e0.2) && e0.1 == 0 { "pass" } else { "FAIL" });
    let mut cq = [0u8; 15];
    for b in [2usize, 4, 8] {
        cq[b - 1] = 2;
    }
    let tq = table(&cq);
    let eq = exact(&set, &tq);
    let p2 = 2 * eq.0 == 26 * (1i128 << eq.2) && 2 * eq.1 == 15 * (1i128 << eq.2);
    println!("P2 charge word state f = 2(x1+x2+x3): (P, Q, k) = {:?}, F = {:.12} (staked (26 + 15 sqrt 3)/64 = {:.12}): {}", eq, val(eq), (26.0 + 15.0 * 3.0f64.sqrt()) / 64.0, if p2 { "pass" } else { "FAIL" });
    let plus = [1u8; 16];
    let reduced: Vec<[u8; 16]> = set.iter().filter(|c| **c != plus).cloned().collect();
    let e3 = exact(&reduced, &zero);
    println!("P3 f = 0 with |+>^4 removed ({} states): F = {}: {}", reduced.len(), val(e3), if reduced.len() == set.len() - 1 && !below(e3, 1, 2) && !below((-e3.0, -e3.1, e3.2), -1, 2) { "pass" } else { "FAIL" });
    let mut lcg = 0x9E3779B97F4A7C15u64;
    let mut rnd = |m: u64| {
        lcg = lcg.wrapping_mul(6364136223846793005).wrapping_add(1442695040888963407);
        (lcg >> 33) % m
    };
    let mut p5 = below(eq, 13, 16) && !below(eq, 81, 100);
    for _ in 0..8 {
        let mut perm = [0usize, 1, 2, 3];
        for i in (1..4).rev() {
            perm.swap(i, rnd(i as u64 + 1) as usize);
        }
        let flip = rnd(16) as usize;
        let mut t2 = [0u8; 16];
        for x in 0..16usize {
            let mut y = 0usize;
            for i in 0..4 {
                if x & (1 << i) != 0 {
                    y |= 1 << perm[i];
                }
            }
            t2[x] = tq[y ^ flip];
        }
        let e = exact(&set, &t2);
        p5 &= below(e, 13, 16) && !below(e, 81, 100);
    }
    println!("P5 charge word state and 8 Clifford images: below 13/16 yes, below 81/100 no: {}", if p5 { "pass" } else { "FAIL" });
    let mut p4 = true;
    let mut g4 = true;
    for _seed in 1..=64 {
        let c = coeffs(rnd(14_348_907) as u32);
        let t = table(&c);
        let mut perm = [0usize, 1, 2, 3];
        for i in (1..4).rev() {
            perm.swap(i, rnd(i as u64 + 1) as usize);
        }
        let flip = rnd(16) as usize;
        let mut t2 = [0u8; 16];
        for x in 0..16usize {
            let mut y = 0usize;
            for i in 0..4 {
                if x & (1 << i) != 0 {
                    y |= 1 << perm[i];
                }
            }
            t2[x] = t[y ^ flip];
        }
        let (a, b) = (exact(&set, &t), exact(&set, &t2));
        if sign3(a.0 * (1i128 << b.2) - b.0 * (1i128 << a.2), a.1 * (1i128 << b.2) - b.1 * (1i128 << a.2)) != 0 {
            p4 = false;
        }
        if (screen(&fl, &t) - val(a)).abs() > 1e-12 {
            p4 = false;
        }
        let m = moments(&set, &t);
        if (m[0] - 2295.0).abs() > 1e-9 || (m[1] - 270.0).abs() > 1e-9 || (m[2] - 45.0).abs() > 1e-9 {
            g4 = false;
        }
    }
    println!("G4 design sums 2295, 270, 45 within 1e-9 on the 64 members: {}", if g4 { "pass" } else { "FAIL" });
    println!("P4 64 seeded members, exact F unchanged by a qubit permutation and bit flip, screen equal to exact within 1e-12: {}", if p4 { "pass" } else { "FAIL" });

    // the screen over the family: f = 0 and every f whose first non-zero coefficient is 1
    const N: u32 = 14_348_907;
    let chunk = N / threads as u32 + 1;
    let parts: Vec<Part> = std::thread::scope(|sc| {
        let hs: Vec<_> = (0..threads as u32)
            .map(|th| {
                let fl = &fl;
                sc.spawn(move || {
                    let mut p = Part { low: Vec::new(), near: Vec::new(), hist: [0; 20], min: f64::MAX, ties: 0, tied: Vec::new(), count: 0 };
                    for n in th * chunk..((th + 1) * chunk).min(N) {
                        let c = coeffs(n);
                        if let Some(first) = c.iter().find(|d| **d != 0) {
                            if *first != 1 {
                                continue;
                            }
                        }
                        let f = screen(fl, &table(&c));
                        p.count += 1;
                        p.hist[((f / 0.05) as usize).min(19)] += 1;
                        if f < 0.26 && p.near.len() < 100_000 {
                            p.near.push(n);
                        }
                        if f < p.min - 1e-9 {
                            p.min = f;
                            p.ties = 1;
                            p.tied.clear();
                            p.tied.push(n);
                        } else if f < p.min + 1e-9 {
                            p.ties += 1;
                            p.tied.push(n);
                        }
                        if p.low.len() < 64 || f < p.low[p.low.len() - 1].0 {
                            let pos = p.low.partition_point(|e| e.0 <= f);
                            p.low.insert(pos, (f, n));
                            p.low.truncate(64);
                        }
                    }
                    p
                })
            })
            .collect();
        hs.into_iter().map(|h| h.join().unwrap()).collect()
    });
    let count: u64 = parts.iter().map(|p| p.count).sum();
    let min = parts.iter().map(|p| p.min).fold(f64::MAX, f64::min);
    let ties: u64 = parts.iter().filter(|p| p.min < min + 1e-9).map(|p| p.ties).sum();
    let mut hist = [0u64; 20];
    let mut low: Vec<(f64, u32)> = Vec::new();
    let mut near: Vec<u32> = Vec::new();
    for p in &parts {
        for b in 0..20 {
            hist[b] += p.hist[b];
        }
        low.extend(&p.low);
        near.extend(&p.near);
        if p.min < min + 1e-9 {
            near.extend(&p.tied);
        }
    }
    low.sort_by(|a, b| a.partial_cmp(b).unwrap());
    low.truncate(64);
    println!("\nscreened states: {} (staked 7,174,454): {}", count, if count == 7_174_454 { "pass" } else { "FAIL" });
    println!("screen minimum {:.15}, attained (within 1e-9) by {} screened states ({} of the full family, counting conjugates)", min, ties, 2 * ties);
    println!("histogram of screened F, bins of 0.05 from 0:");
    for b in 0..20 {
        if hist[b] > 0 {
            println!("  [{:.2}, {:.2}): {}", b as f64 * 0.05, (b + 1) as f64 * 0.05, hist[b]);
        }
    }
    println!("states with screened F < 0.26: {}", near.len());

    // the exact pass
    let mut g3 = true;
    let mut certified = 0usize;
    let mut floor_ok = true;
    let mut todo: Vec<u32> = low.iter().map(|e| e.1).collect();
    todo.extend(&near);
    todo.sort();
    todo.dedup();
    let mut best: Option<((i128, i128, u32), u32)> = None;
    let mut quarter = 0usize;
    let mut all: Vec<(i128, i128, u32)> = Vec::new();
    for &n in &todo {
        let e = exact(&set, &table(&coeffs(n)));
        all.push(e);
        if !below(e, 1, 4) && !below((-e.0, -e.1, e.2), -1, 4) {
            quarter += 1;
        }
        if below(e, 1, 4) {
            certified += 1;
            println!("CERTIFIED below 1/4: f index {} coefficients {:?} (P, Q, k) = {:?} F = {:.15}", n, coeffs(n), e, val(e));
        }
        if below(e, 23_636, 100_000) {
            floor_ok = false;
        }
        best = Some(match best {
            None => (e, n),
            Some((b, bn)) => {
                if sign3(b.0 * (1i128 << e.2) - e.0 * (1i128 << b.2), b.1 * (1i128 << e.2) - e.1 * (1i128 << b.2)) > 0 { (e, n) } else { (b, bn) }
            }
        });
    }
    println!("\nthe 64 lowest of the screen, exact:");
    for (f, n) in &low {
        let e = exact(&set, &table(&coeffs(*n)));
        if (val(e) - f).abs() > 1e-12 {
            g3 = false;
        }
        println!("  f index {:>8} coefficients {:?} (P, Q, k) = {:?} F = {:.15}", n, coeffs(*n), e, val(e));
    }
    let (be, bn) = best.unwrap();
    println!("\nG2 no exact value below 0.23636: {}", if floor_ok { "pass" } else { "FAIL" });
    println!("G3 screen equals exact within 1e-12 on the 64 lowest: {}", if g3 { "pass" } else { "FAIL" });
    println!("family minimum, exact: 32 * 2^{} * F = {} + {} sqrt(3), F = {:.15}, at f index {} coefficients {:?}", be.2, be.0, be.1, val(be), bn, coeffs(bn));
    let at_min = all.iter().filter(|e| sign3(be.0 * (1i128 << e.2) - e.0 * (1i128 << be.2), be.1 * (1i128 << e.2) - e.1 * (1i128 << be.2)) == 0).count();
    println!("states evaluated exactly: {}; attaining the exact minimum: {} screened ({} of the full family); at exactly 1/4: {}", todo.len(), at_min, 2 * at_min, quarter);
    println!("V: {} ({} states certified below 1/4)", if certified > 0 { "certified" } else { "none" }, certified);
}
