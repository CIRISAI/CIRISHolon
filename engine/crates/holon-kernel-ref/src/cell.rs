//! The referee of the CELL tier (`engine/kernel/SPEC_CELL.md`): the entropy of a cut of a walk's filled band,
//! the same bits as `kernel_cell.wasm`, written the other way. Section numbers are the specification's.

use crate::loop1;

pub const PI: f64 = 3.141592653589793;
pub const TWO_PI: f64 = 6.283185307179586;
pub const LN2: f64 = 0.6931471805599453;
pub const SQRT2: f64 = 1.4142135623730951;
pub const TINY: f64 = 1e-300;

/// One sub-step of a program: the axis and the weight.
pub type Sub = (usize, f64);

/// Section 2: `(sin x, cos x)`.
pub fn sincos(x: f64) -> (f64, f64) {
    loop1::sincos(x)
}

/// Section 3: the logarithm of a normal positive number.
pub fn ln(x: f64) -> f64 {
    if !(x >= f64::MIN_POSITIVE && x.is_finite()) {
        panic!("cell_ln: not a normal positive number (the kernel executes unreachable)");
    }
    let b = x.to_bits();
    let mut e = (((b >> 52) & 0x7ff) as i64) - 1023;
    let mut m = f64::from_bits((b & 0x000f_ffff_ffff_ffff) | 0x3ff0_0000_0000_0000);
    if m > SQRT2 {
        m = 0.5 * m;
        e += 1;
    }
    let s = (m - 1.0) / (m + 1.0);
    let z = s * s;
    let mut p = 1.0 / 23.0;
    let mut j = 10i32;
    while j >= 0 {
        p = 1.0 / ((2 * j + 1) as f64) + z * p;
        j -= 1;
    }
    (e as f64) * LN2 + (2.0 * s) * p
}

type Quat = (f64, [f64; 3]);

fn qmul(a: Quat, b: Quat) -> Quat {
    let (w1, v1) = a;
    let (w2, v2) = b;
    let dot = v1[0] * v2[0] + v1[1] * v2[1] + v1[2] * v2[2];
    let cr = [
        v1[1] * v2[2] - v1[2] * v2[1],
        v1[2] * v2[0] - v1[0] * v2[2],
        v1[0] * v2[1] - v1[1] * v2[0],
    ];
    (
        w1 * w2 - dot,
        [
            (w1 * v2[0] + w2 * v1[0]) + cr[0],
            (w1 * v2[1] + w2 * v1[1]) + cr[1],
            (w1 * v2[2] + w2 * v1[2]) + cr[2],
        ],
    )
}

/// Section 4: the walk's quaternion `(u, v)` for a program at a momentum.
pub fn walk(prog: &[Sub], q: [f64; 3]) -> Quat {
    assert!(!prog.is_empty() && prog.len() <= 32);
    let mut u: Quat = (1.0, [0.0; 3]);
    for &(a, w) in prog {
        let (s, c) = sincos(w * q[a]);
        let mut v = [0.0; 3];
        v[a] = s;
        u = qmul((c, v), u);
    }
    u
}

/// Section 4: the band's vector and the size.
pub fn nhat(prog: &[Sub], q: [f64; 3]) -> ([f64; 3], f64) {
    let (_, v) = walk(prog, q);
    let sz = ((v[0] * v[0] + v[1] * v[1]) + v[2] * v[2]).sqrt();
    if sz < TINY {
        ([0.0, 0.0, 1.0], 0.0)
    } else {
        ([v[0] / sz, v[1] / sz, v[2] / sz], sz)
    }
}

/// Section 5.
pub fn qvec(axis: usize, qa: f64, qb: f64, qc: f64) -> [f64; 3] {
    match axis {
        0 => [qa, qb, qc],
        1 => [qb, qa, qc],
        _ => [qb, qc, qa],
    }
}

/// Section 5: the table `NT` of the band's vector along a chain.
pub fn fill(prog: &[Sub], axis: usize, qb: f64, qc: f64, m: usize) -> Vec<[f64; 3]> {
    (0..m)
        .map(|j| {
            let q = (TWO_PI * (j as f64)) / (m as f64) - PI;
            nhat(prog, qvec(axis, q, qb, qc)).0
        })
        .collect()
}

fn pyth(a: f64, b: f64) -> f64 {
    (a * a + b * b).sqrt()
}

/// Section 6: eigenvalues of a real symmetric `n x n` matrix (row major, lower triangle read, destroyed), ascending.
pub fn eig(a: &mut [f64], n: usize) -> Vec<f64> {
    let mut d = vec![0.0; n];
    let mut e = vec![0.0; n];
    for i in (1..n).rev() {
        let l = i - 1;
        let mut h = 0.0;
        if l > 0 {
            let mut scale = 0.0;
            for k in 0..=l {
                scale += a[i * n + k].abs();
            }
            if scale == 0.0 {
                e[i] = a[i * n + l];
            } else {
                for k in 0..=l {
                    a[i * n + k] /= scale;
                    h += a[i * n + k] * a[i * n + k];
                }
                let f = a[i * n + l];
                let g = if f >= 0.0 { -h.sqrt() } else { h.sqrt() };
                e[i] = scale * g;
                h -= f * g;
                a[i * n + l] = f - g;
                let mut f = 0.0;
                for j in 0..=l {
                    let mut g = 0.0;
                    for k in 0..=j {
                        g += a[j * n + k] * a[i * n + k];
                    }
                    for k in (j + 1)..=l {
                        g += a[k * n + j] * a[i * n + k];
                    }
                    e[j] = g / h;
                    f += e[j] * a[i * n + j];
                }
                let hh = f / (h + h);
                for j in 0..=l {
                    let f = a[i * n + j];
                    let g = e[j] - hh * f;
                    e[j] = g;
                    for k in 0..=j {
                        a[j * n + k] -= f * e[k] + g * a[i * n + k];
                    }
                }
            }
        } else {
            e[i] = a[i * n + l];
        }
    }
    e[0] = 0.0;
    for i in 0..n {
        d[i] = a[i * n + i];
    }
    for i in 1..n {
        e[i - 1] = e[i];
    }
    if n > 0 {
        e[n - 1] = 0.0;
    }
    for l in 0..n {
        let mut iter = 0;
        loop {
            let mut m = l;
            while m + 1 < n {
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
            if iter > 200 {
                break;
            }
            let mut g = (d[l + 1] - d[l]) / (2.0 * e[l]);
            let mut r = pyth(g, 1.0);
            g = (d[m] - d[l]) + e[l] / (g + if g >= 0.0 { r.abs() } else { -r.abs() });
            let (mut s, mut c, mut p) = (1.0, 1.0, 0.0);
            let mut i = m;
            let mut underflow = false;
            while i > l {
                i -= 1;
                let f = s * e[i];
                let b = c * e[i];
                r = pyth(f, g);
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
                r = (d[i] - g) * s + (2.0 * c) * b;
                p = s * r;
                d[i + 1] = g + p;
                g = c * r - b;
            }
            if underflow {
                continue;
            }
            d[l] -= p;
            e[l] = g;
            e[m] = 0.0;
        }
    }
    // insertion sort, ascending
    for i in 1..n {
        let x = d[i];
        let mut j = i;
        while j > 0 && d[j - 1] > x {
            d[j] = d[j - 1];
            j -= 1;
        }
        d[j] = x;
    }
    d
}

/// The bound on a segment's sites past which the kernel executes `unreachable`: 192 on the frozen tiers, 384 on the
/// fork for chains of 192 sites (`kernel/SPEC_CELL_ON_AMEND1.md`, section 2).
pub static SEG_MAX: std::sync::atomic::AtomicUsize = std::sync::atomic::AtomicUsize::new(192);

/// Sections 5 to 7: the entropy of a block of `l` sites from the table `nt` on `m = nt.len()` points.
pub fn seg(nt: &[[f64; 3]], l: usize) -> f64 {
    let m = nt.len();
    assert!(l >= 1 && l <= SEG_MAX.load(std::sync::atomic::Ordering::Relaxed));
    let tab: Vec<(f64, f64)> = (0..m)
        .map(|j| {
            let (s, c) = sincos((TWO_PI * (j as f64)) / (m as f64));
            (c, s)
        })
        .collect();
    // P(n)_{rc}, row major (re, im)
    let p = |n: &[f64; 3], idx: usize| -> (f64, f64) {
        match idx {
            0 => ((1.0 - n[2]) / 2.0, 0.0),
            1 => (-n[0] / 2.0, n[1] / 2.0),
            2 => (-n[0] / 2.0, -n[1] / 2.0),
            _ => ((1.0 + n[2]) / 2.0, 0.0),
        }
    };
    let mut t = vec![(0.0f64, 0.0f64); l * 4];
    for dx in 0..l {
        for ab in 0..4 {
            let (mut sr, mut si) = (0.0, 0.0);
            let pidx = (ab % 2) * 2 + ab / 2;
            for j in 0..m {
                let (c, s) = tab[(j * dx) % m];
                let (pr, pi_) = p(&nt[j], pidx);
                sr += c * pr + s * pi_;
                si += c * pi_ - s * pr;
            }
            let g = if dx % 2 == 0 { 1.0 } else { -1.0 };
            t[dx * 4 + ab] = ((g * sr) / (m as f64), (g * si) / (m as f64));
        }
    }
    let n = 2 * l;
    let mm = 4 * l;
    let mut a = vec![0.0; mm * mm];
    for x in 0..l {
        for y in 0..l {
            for aa in 0..2 {
                for bb in 0..2 {
                    let (cr, ci) = if x >= y {
                        t[(x - y) * 4 + aa * 2 + bb]
                    } else {
                        let (r, i) = t[(y - x) * 4 + bb * 2 + aa];
                        (r, -i)
                    };
                    let (i, j) = (2 * x + aa, 2 * y + bb);
                    a[i * mm + j] = cr;
                    a[(i + n) * mm + (j + n)] = cr;
                    a[(i + n) * mm + j] = ci;
                    a[i * mm + (j + n)] = -ci;
                }
            }
        }
    }
    let ev = eig(&mut a, mm);
    let mut sseg = 0.0;
    let mut k = 0;
    while k < mm {
        let mut v = ev[k];
        if v < 0.0 {
            v = 0.0;
        }
        if v > 1.0 {
            v = 1.0;
        }
        if v > TINY && v < 1.0 {
            sseg -= v * ln(v) + (1.0 - v) * ln(1.0 - v);
        }
        k += 2;
    }
    sseg
}

/// Section 8: the gap of a chain.
pub fn gap(prog: &[Sub], axis: usize, qb: f64, qc: f64) -> f64 {
    let f = |qa: f64| nhat(prog, qvec(axis, qa, qb, qc)).1;
    let (mut best, mut bq) = (f64::MAX, 0.0);
    for j in 0..512 {
        let q = (TWO_PI * (j as f64)) / 512.0 - PI;
        let v = f(q);
        if v < best {
            best = v;
            bq = q;
        }
    }
    let h = TWO_PI / 512.0;
    let (mut lo, mut hi) = (bq - h, bq + h);
    for _ in 0..40 {
        let m1 = lo + (hi - lo) / 3.0;
        let m2 = hi - (hi - lo) / 3.0;
        if f(m1) < f(m2) {
            hi = m2;
        } else {
            lo = m1;
        }
    }
    let fm = f(0.5 * (lo + hi));
    if fm < best {
        fm
    } else {
        best
    }
}

/// Section 8: the chain's length.
pub fn len(gap: f64, lfac: f64, lcap: usize) -> usize {
    let mut want = if gap > 0.0 { (lfac / gap).ceil() } else { 1e9 };
    if want < 24.0 {
        want = 24.0;
    }
    if want > lcap as f64 {
        want = lcap as f64;
    }
    want as usize
}

/// Section 8: the Fourier points for a length.
pub fn points(l: usize) -> usize {
    let mut m = 128;
    while m < 16 * l {
        m *= 2;
    }
    m
}

/// Section 8: the entropy of one cut.
pub fn scut(prog: &[Sub], axis: usize, qb: f64, qc: f64, lfac: f64, lcap: usize) -> f64 {
    let g = gap(prog, axis, qb, qc);
    let l = len(g, lfac, lcap);
    let m = points(l);
    let nt = fill(prog, axis, qb, qc, m);
    0.5 * seg(&nt, l)
}

/// Section 8: the sum over rows `i0 .. i1` of a `g x g` grid.
pub fn rows(prog: &[Sub], axis: usize, g: usize, lfac: f64, lcap: usize, i0: usize, i1: usize) -> f64 {
    let mut s = 0.0;
    for i in i0..i1 {
        let qb = (TWO_PI * (i as f64 + 0.5)) / (g as f64);
        for j in 0..g {
            let qc = (TWO_PI * (j as f64 + 0.5)) / (g as f64);
            s += scut(prog, axis, qb, qc, lfac, lcap);
        }
    }
    s
}

/// The frame `F(a, b, c)` as five sub-steps (axes numbered from 0).
pub fn frame(a: usize, b: usize, c: usize) -> Vec<Sub> {
    vec![(a, 0.5), (b, 0.5), (c, 1.0), (b, 0.5), (a, 0.5)]
}

/// Beat P: `F(1,2,3)`, then `F(2,3,1)`, then `F(3,1,2)`, read from sub-step start `t`.
pub fn beat(t: usize) -> Vec<Sub> {
    let mut p = frame(0, 1, 2);
    p.extend(frame(1, 2, 0));
    p.extend(frame(2, 0, 1));
    p.rotate_left(t % 15);
    p
}
