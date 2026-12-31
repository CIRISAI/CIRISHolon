//! PRICE-FORM-3 (conformance/unify/PRICE_FORM3_STAKE.md, frozen 2026-12-31): the referee's side of the read, kernel mode.
//! usage: pf3_ref list <n> <list.bin> <record.json> [--plant q1|q2|q18] [--threads N]
//!        pf3_ref twin <list.bin> <fac_k> <outputs.bin> <record.json> [--plant s1shift] [--threads N]
//!        pf3_ref gates <list.json|-> <cell.json|-> <twin.json|-> <pins.json|->
//!        pf3_ref read <records dir> <plants dir> [--ladder a,b,c,d --arm n]
//!        pf3_ref plants <record.json>
//! The list, little-endian: "PF3LIST1", n u32, plant u32, directions u64, points u64; then for every direction
//! [n0, n1, n2, R, wpv] f64; then for every point [l0, l1, l2, W] f64; then every point's direction index u32.
//! Order: face (axis 0, 1, 2; sign + then -), quadrant (su + then -, sv + then -), box 1 to 7, node indices i, j, k.
//! Records are flat JSON, one key a line; an f64 is its bits in hexadecimal.
use holon_kernel_ref::beat2::{vs_of, Beat2, RefPlant, Rule, Trig, FACS};
use holon_kernel_ref::goldworm::sha256;
use holon_unify::lorentz::gauss_legendre;
use std::collections::BTreeMap;
use std::f64::consts::PI;
use std::io::Write;

const CERT: &str = "f48c20f79387a8f1edc15fb8a053f8d79d3e6f7ff939ccc35165be4cd21c74ac";
const PINS: &str = "450218a7bdabf66de13519aad7d0baf8cfe93cd726f582d478d200a6a5bca694";
const PINSJ: &str = "e3477620b85ea711725772d7849bdaf93355c9ff445bb7977c21aef541836f0e";
/// G4's constant, G6's exact values, the floor, the bar and the stake's factor from `I` to `A`.
const VOL: f64 = 4.95968318;
const C1X: f64 = 13.808739477685;
const C3X: f64 = 30.69649688977;
const NU: f64 = 2e-8;
const E_DEC: f64 = 1e-6;
const KA: f64 = 0.5794762893;
const TB: [f64; 2] = [0.0, 0.5];

fn hx(x: f64) -> String {
    format!("{:016x}", x.to_bits())
}
fn ux(s: &str) -> f64 {
    f64::from_bits(u64::from_str_radix(s, 16).expect("an f64 in hexadecimal"))
}
fn qs(s: &str) -> String {
    format!("\"{}\"", s)
}
fn arr(v: &[String]) -> String {
    format!("[{}]", v.join(", "))
}
fn write_rec(path: &str, kv: &[(&str, String)]) {
    let mut s = String::from("{\n");
    for (i, (k, v)) in kv.iter().enumerate() {
        s.push_str(&format!("\"{}\": {}{}\n", k, v, if i + 1 < kv.len() { "," } else { "" }));
    }
    s.push_str("}\n");
    std::fs::write(path, s).unwrap();
}
fn jraw<'a>(j: &'a str, key: &str) -> Option<&'a str> {
    let pat = format!("\"{}\":", key);
    let i = j.find(&pat)? + pat.len();
    let rest = &j[i..];
    let end = rest.find('\n').unwrap_or(rest.len());
    Some(rest[..end].trim().trim_end_matches(',').trim())
}
fn jstr(j: &str, key: &str) -> Option<String> {
    jraw(j, key).map(|v| v.trim_matches('"').to_string())
}
fn jint(j: &str, key: &str) -> Option<i64> {
    jraw(j, key)?.parse().ok()
}
fn jbool(j: &str, key: &str) -> Option<bool> {
    match jraw(j, key)? {
        "true" => Some(true),
        "false" => Some(false),
        _ => None,
    }
}
fn jarr(j: &str, key: &str) -> Option<Vec<String>> {
    let v = jraw(j, key)?.strip_prefix('[')?.strip_suffix(']')?;
    Some(v.split(',').map(|e| e.trim().trim_matches('"').to_string()).filter(|e| !e.is_empty()).collect())
}

/// Neumaier's compensated sum, PRICE-FORM-2's host rule.
#[derive(Clone, Copy, Default)]
struct Neu {
    s: f64,
    c: f64,
}
impl Neu {
    fn add(&mut self, p: f64) {
        let t = self.s + p;
        if self.s.abs() >= p.abs() {
            self.c += (self.s - t) + p
        } else {
            self.c += (p - t) + self.s
        }
        self.s = t;
    }
    fn val(self) -> f64 {
        self.s + self.c
    }
}

/// PRICE-FORM-2's calibrators `K(x, u, v)`, `x = 1 - t`, and its hidden slow mode.
fn k1(x: f64, u: f64, v: f64) -> f64 {
    1.0 / ((x + u + v) * (x + u + v)) - 1.0 / ((1.0 + u + v) * (1.0 + u + v))
}
fn k2(x: f64, u: f64, v: f64) -> f64 {
    let t = 1.0 - x;
    let s9 = (9.0 * x * x + u * u + v * v).sqrt();
    let rho = (x * x + u * u + v * v).sqrt();
    let lam = s9 + 2.0 * x;
    let dlam = 9.0 * x / s9 + 2.0;
    let drho = x / rho;
    let d = lam * rho;
    let dfdx = 1.0 / d - x * (dlam * rho + lam * drho) / (d * d);
    3.0 * t * t * x / d - t * t * t * dfdx
}
fn k3(x: f64, u: f64, v: f64) -> f64 {
    1.0 / (x * x + u * u + v * v) - 1.0 / (1.0 + u * u + v * v)
}
fn ksl(x: f64, u: f64, v: f64) -> f64 {
    (x + u + v).powf(-2.5) - (1.0 + u + v).powf(-2.5)
}
/// The slow mode's integral over the 24 cubes at unit amplitude.
fn slow_exact() -> f64 {
    let (r2, r3) = (2f64.sqrt(), 3f64.sqrt());
    24.0 * ((8.0 / 3.0) * (r3 - 3.0 * r2 + 3.0) - (4.0 / 3.0) * (1.0 / r3 - r2 + 1.0))
}

struct List {
    n: usize,
    plant: u32,
    ndir: usize,
    npts: usize,
    b: Vec<u8>,
}
impl List {
    fn open(path: &str) -> List {
        let b = std::fs::read(path).unwrap();
        assert_eq!(&b[0..8], b"PF3LIST1", "not a list");
        let n = u32::from_le_bytes(b[8..12].try_into().unwrap()) as usize;
        let plant = u32::from_le_bytes(b[12..16].try_into().unwrap());
        let ndir = u64::from_le_bytes(b[16..24].try_into().unwrap()) as usize;
        let npts = u64::from_le_bytes(b[24..32].try_into().unwrap()) as usize;
        assert_eq!(b.len(), 32 + 40 * ndir + 36 * npts, "the list's length");
        List { n, plant, ndir, npts, b }
    }
    fn f(&self, o: usize) -> f64 {
        f64::from_le_bytes(self.b[o..o + 8].try_into().unwrap())
    }
    fn pt(&self, p: usize) -> [f64; 4] {
        let o = 32 + 40 * self.ndir + 32 * p;
        [self.f(o), self.f(o + 8), self.f(o + 16), self.f(o + 24)]
    }
}

fn opt(a: &[String], k: &str) -> Option<String> {
    a.iter().position(|x| x == k).and_then(|i| a.get(i + 1).cloned())
}
fn chunks(n: usize, t: usize) -> Vec<(usize, usize)> {
    (0..t).map(|i| (n * i / t, n * (i + 1) / t)).collect()
}

fn cmd_list(n: usize, out: &str, rec: &str, plant: &str, threads: usize) {
    let t0 = std::time::Instant::now();
    assert!(matches!(plant, "none" | "q1" | "q2" | "q18"), "unknown plant");
    let mut b = Beat2::new(Trig::Kernel);
    assert_eq!(b.world(0, 0, 0), 1);
    // The stake's source of the nodes: holon_unify::lorentz::gauss_legendre(n), taken to [0, 1].
    let (zs, wz) = gauss_legendre(n);
    let x: Vec<f64> = zs.iter().map(|z| 0.5 * (z + 1.0)).collect();
    let w: Vec<f64> = wz.iter().map(|v| 0.5 * v).collect();
    let (n2, n3) = (n * n, n * n * n);
    let per = n3 + 6 * n2;
    let ndir = 24 * per;
    // one cube's directions: (u, v, the principal value's weight du dv)
    let mut uv: Vec<(f64, f64, f64)> = Vec::with_capacity(per);
    for j in 0..n {
        for k in 0..n {
            uv.push((x[j], x[k], w[j] * w[k]));
        }
    }
    for (bb, dd) in [(0usize, 1usize), (1, 0), (1, 1)] {
        for j in 0..n {
            for k in 0..n {
                uv.push((TB[bb] + 0.5 * x[j], TB[dd] + 0.5 * x[k], 0.0));
            }
        }
    }
    for i in 0..n {
        for j in 0..n {
            for k in 0..n {
                uv.push((0.5 * (x[i] * x[j]), 0.5 * (x[i] * x[k]), 0.0));
            }
        }
    }
    for i in 0..n {
        for k in 0..n {
            uv.push((0.5 * x[i], 0.5 * (x[i] * x[k]), 0.0));
        }
    }
    for i in 0..n {
        for k in 0..n {
            uv.push((0.5 * (x[i] * x[k]), 0.5 * x[i], 0.0));
        }
    }
    assert_eq!(uv.len(), per);
    // a direction: its unit vector, q^(3/2) and the principal value's weight du dv / q^(3/2)
    let dirv = |d: usize| -> ([f64; 3], f64, f64) {
        let c = d / per;
        let a = c / 8;
        let sg = if (c / 4) % 2 == 0 { 1.0 } else { -1.0 };
        let su = if (c / 2) % 2 == 0 { 1.0 } else { -1.0 };
        let sv = if c % 2 == 0 { 1.0 } else { -1.0 };
        let (u, v, wp) = uv[d % per];
        let mut m = [0.0; 3];
        m[a] = sg;
        m[(a + 1) % 3] = su * u;
        m[(a + 2) % 3] = sv * v;
        let q = 1.0 + u * u + v * v;
        let sq = q.sqrt();
        ([m[0] / sq, m[1] / sq, m[2] / sq], q * sq, wp / (q * sq))
    };
    // one fold search for each direction, the referee's own
    let bref = &b;
    let dref = &dirv;
    let mut radii: Vec<f64> = std::thread::scope(|sc| {
        let hs: Vec<_> = chunks(ndir, threads)
            .into_iter()
            .map(|(d0, d1)| sc.spawn(move || (d0..d1).map(|d| bref.fold(dref(d).0)).collect::<Vec<f64>>()))
            .collect();
        hs.into_iter().flat_map(|h| h.join().unwrap()).collect()
    });
    // PLANT Q2: the first direction's radius, before its points and weights are formed
    if plant == "q2" {
        radii[0] *= 1.0 + 1e-6;
    }
    // G3's reading: the half-trace of the walk at R n / 2 for every direction; the photon there, printed
    let rref = &radii;
    let g3: Vec<(f64, usize, usize, f64, f64, f64)> = std::thread::scope(|sc| {
        let hs: Vec<_> = chunks(ndir, threads)
            .into_iter()
            .map(|(d0, d1)| {
                sc.spawn(move || {
                    let (mut smax, mut at, mut nan, mut ph, mut rlo, mut rhi) = (0.0f64, d0, 0usize, 0.0f64, f64::INFINITY, 0.0f64);
                    for d in d0..d1 {
                        let (nv, _, _) = dref(d);
                        let r = rref[d];
                        if !r.is_finite() {
                            nan += 1;
                            continue;
                        }
                        let s = vs_of(bref.walk_matrix([0.5 * r * nv[0], 0.5 * r * nv[1], 0.5 * r * nv[2]])).1.abs();
                        if s > smax || !s.is_finite() {
                            smax = if s.is_finite() { s } else { f64::INFINITY };
                            at = d;
                        }
                        ph = ph.max((bref.photon([r * nv[0], r * nv[1], r * nv[2]]) - PI / 3.0).abs());
                        rlo = rlo.min(r);
                        rhi = rhi.max(r);
                    }
                    (smax, at, nan, ph, rlo, rhi)
                })
            })
            .collect();
        hs.into_iter().map(|h| h.join().unwrap()).collect()
    });
    let (mut smax, mut at, mut nan, mut ph, mut rlo, mut rhi) = (0.0f64, 0usize, 0usize, 0.0f64, f64::INFINITY, 0.0f64);
    for g in &g3 {
        if g.0 > smax {
            smax = g.0;
            at = g.1;
        }
        nan += g.2;
        ph = ph.max(g.3);
        rlo = rlo.min(g.4);
        rhi = rhi.max(g.5);
    }
    // the file: header, directions, points, direction indices
    let mut fo = std::io::BufWriter::with_capacity(1 << 22, std::fs::File::create(out).unwrap());
    let mut pvr = [Neu::default(); 3];
    let mut dirs_bytes: Vec<u8> = Vec::with_capacity(40 * ndir);
    for d in 0..ndir {
        let (nv, _, wpv) = dirv(d);
        let r = radii[d];
        for v in [nv[0], nv[1], nv[2], r, wpv] {
            dirs_bytes.extend_from_slice(&v.to_le_bytes());
        }
        if d % per < n2 {
            for j in 0..3 {
                pvr[j].add(wpv * (1.0 - 3.0 * nv[j] * nv[j]) * r.ln() / 4.0);
            }
        }
    }
    let mut pts_bytes: Vec<u8> = Vec::with_capacity(32 * 168 * n3);
    let mut didx: Vec<u32> = Vec::with_capacity(168 * n3);
    let (mut c1, mut c2, mut c3, mut c6) = (Neu::default(), Neu::default(), Neu::default(), Neu::default());
    let mut push = |t: f64, tl: f64, d: usize, wb: f64| {
        let (nv, q32, _) = dirv(d);
        let rr = radii[d];
        let r = tl * rr;
        let l = [r * nv[0], r * nv[1], r * nv[2]];
        let wt = wb * (t * t * rr * rr * rr / q32);
        for v in [l[0], l[1], l[2], wt] {
            pts_bytes.extend_from_slice(&v.to_le_bytes());
        }
        didx.push(d as u32);
        // G6: the calibrators from the point as written, T(l) = K q^(3/2) / (R^3 t^2), times its own weight
        let al = [l[0].abs(), l[1].abs(), l[2].abs()];
        let a = if al[0] >= al[1] && al[0] >= al[2] {
            0
        } else if al[1] >= al[2] {
            1
        } else {
            2
        };
        let (u, v) = (al[(a + 1) % 3] / al[a], al[(a + 2) % 3] / al[a]);
        let tt = (l[0] * l[0] + l[1] * l[1] + l[2] * l[2]).sqrt() / rr;
        let xx = 1.0 - tt;
        let q = 1.0 + u * u + v * v;
        let f = q * q.sqrt() / (rr * rr * rr * tt * tt) * wt;
        let a1 = k1(xx, u, v);
        c1.add(a1 * f);
        c2.add(k2(xx, u, v) * f);
        c3.add(k3(xx, u, v) * f);
        c6.add((a1 + 1e-3 * ksl(xx, u, v)) * f);
    };
    for c in 0..24 {
        let base = c * per;
        // box 1: t in [0, 1/2], the whole quadrant. PLANT Q18 writes its l at t / 2 and leaves its weights
        for i in 0..n {
            for j in 0..n {
                for k in 0..n {
                    let t = 0.5 * x[i];
                    push(t, if plant == "q18" { 0.5 * t } else { t }, base + j * n + k, 0.5 * w[i] * w[j] * w[k]);
                }
            }
        }
        // boxes 2 to 4: t in [1/2, 1], the three quarters away from the face point
        for qb in 0..3 {
            for i in 0..n {
                for j in 0..n {
                    for k in 0..n {
                        let t = 0.5 + 0.5 * x[i];
                        push(t, t, base + n2 + qb * n2 + j * n + k, 0.125 * w[i] * w[j] * w[k]);
                    }
                }
            }
        }
        // boxes 5 to 7: the three pyramids with their apex at the face point. PLANT Q1 leaves the first one out of one cube
        for py in 0..3 {
            if plant == "q1" && c == 0 && py == 0 {
                continue;
            }
            for i in 0..n {
                for j in 0..n {
                    for k in 0..n {
                        let p = x[i];
                        let wb = 0.125 * w[i] * w[j] * w[k] * (p * p);
                        let (t, ld) = match py {
                            0 => (1.0 - 0.5 * p, 4 * n2 + (i * n + j) * n + k),
                            1 => (1.0 - 0.5 * (p * x[j]), 4 * n2 + n3 + i * n + k),
                            _ => (1.0 - 0.5 * (p * x[j]), 5 * n2 + n3 + i * n + k),
                        };
                        push(t, t, base + ld, wb);
                    }
                }
            }
        }
    }
    let npts = didx.len();
    let mut head: Vec<u8> = Vec::with_capacity(32);
    head.extend_from_slice(b"PF3LIST1");
    head.extend_from_slice(&(n as u32).to_le_bytes());
    let pid: u32 = match plant {
        "q1" => 1,
        "q2" => 2,
        "q18" => 18,
        _ => 0,
    };
    head.extend_from_slice(&pid.to_le_bytes());
    head.extend_from_slice(&(ndir as u64).to_le_bytes());
    head.extend_from_slice(&(npts as u64).to_le_bytes());
    fo.write_all(&head).unwrap();
    fo.write_all(&dirs_bytes).unwrap();
    fo.write_all(&pts_bytes).unwrap();
    for d in &didx {
        fo.write_all(&d.to_le_bytes()).unwrap();
    }
    fo.flush().unwrap();
    drop(fo);
    drop(dirs_bytes);
    drop(pts_bytes);
    let bytes = std::fs::read(out).unwrap();
    let dig = sha256(&bytes);
    let q6x = C1X + 1e-3 * slow_exact();
    write_rec(
        rec,
        &[
            ("what", qs("PRICE-FORM-3 list, written by the referee in kernel mode")),
            ("n", n.to_string()),
            ("plant", qs(plant)),
            ("directions", ndir.to_string()),
            ("points", npts.to_string()),
            ("points_expected", (168 * n3).to_string()),
            ("bytes", bytes.len().to_string()),
            ("list_sha256", qs(&dig)),
            ("nan_radii", nan.to_string()),
            ("max_abs_s_hex", qs(&hx(smax))),
            ("max_abs_s", format!("{:e}", smax)),
            ("worst_direction", at.to_string()),
            ("max_photon_dev", format!("{:e}", ph)),
            ("r_min", format!("{:.15}", rlo)),
            ("r_max", format!("{:.15}", rhi)),
            ("c1_hex", qs(&hx(c1.val()))),
            ("c2_hex", qs(&hx(c2.val()))),
            ("c3_hex", qs(&hx(c3.val()))),
            ("q6_hex", qs(&hx(c6.val()))),
            ("q6_exact_hex", qs(&hx(q6x))),
            ("c1_minus_exact", format!("{:e}", c1.val() - C1X)),
            ("c2", format!("{:e}", c2.val())),
            ("c3_minus_exact", format!("{:e}", c3.val() - C3X)),
            ("q6_minus_exact", format!("{:e}", c6.val() - q6x)),
            ("pv_ref_hex", arr(&pvr.iter().map(|v| qs(&hx(v.val()))).collect::<Vec<_>>())),
            ("threads", threads.to_string()),
            ("secs", format!("{:.1}", t0.elapsed().as_secs_f64())),
        ],
    );
    println!("list n={} plant={} directions={} points={} sha256={} max|s|={:e} secs={:.1}", n, plant, ndir, npts, dig, smax, t0.elapsed().as_secs_f64());
}

fn cmd_twin(list: &str, fac_k: i32, outs: &str, rec: &str, plant: &str, threads: usize) {
    let t0 = std::time::Instant::now();
    assert!(matches!(plant, "none" | "s1shift"), "unknown plant");
    let l = List::open(list);
    let ob = std::fs::read(outs).unwrap();
    assert_eq!(ob.len(), 80 * l.npts, "the outputs' length");
    let mut b = if plant == "s1shift" { Beat2::with_plant(Trig::Kernel, RefPlant::S1Shift) } else { Beat2::new(Trig::Kernel) };
    assert_eq!(b.world(0, 0, 0), 1);
    assert_eq!(b.rule(Rule::eight(12, 6, 0.25, 6, 12, 6, 5, fac_k)), 1);
    assert_eq!(b.fac.to_bits(), FACS[fac_k as usize].to_bits());
    let (bref, lref, oref) = (&b, &l, &ob);
    // every point: the referee's ten outputs against the kernel's, in bits
    let res: Vec<(usize, usize, usize, i64)> = std::thread::scope(|sc| {
        let hs: Vec<_> = chunks(l.npts, threads)
            .into_iter()
            .map(|(p0, p1)| {
                sc.spawn(move || {
                    let (mut cmp, mut pd, mut od, mut first) = (0usize, 0usize, 0usize, -1i64);
                    for p in p0..p1 {
                        let pt = lref.pt(p);
                        let o = bref.point([pt[0], pt[1], pt[2]]);
                        let mine = [o.v[0], o.v[1], o.v[2], o.v[3], o.v[4], o.v[5], o.v[6], o.v[7], o.hz, o.hp];
                        let mut bad = 0;
                        for (i, m) in mine.iter().enumerate() {
                            let k = u64::from_le_bytes(oref[80 * p + 8 * i..80 * p + 8 * i + 8].try_into().unwrap());
                            if k != m.to_bits() {
                                bad += 1;
                            }
                        }
                        cmp += 1;
                        if bad > 0 {
                            pd += 1;
                            od += bad;
                            if first < 0 {
                                first = p as i64;
                            }
                        }
                    }
                    (cmp, pd, od, first)
                })
            })
            .collect();
        hs.into_iter().map(|h| h.join().unwrap()).collect()
    });
    let (mut cmp, mut pd, mut od, mut first) = (0usize, 0usize, 0usize, -1i64);
    for r in &res {
        cmp += r.0;
        pd += r.1;
        od += r.2;
        if first < 0 && r.3 >= 0 {
            first = r.3;
        }
    }
    // the host's sums formed again here from the same outputs, in list order
    let mut s = [Neu::default(); 3];
    let mut vol = Neu::default();
    let of = |p: usize, i: usize| f64::from_le_bytes(ob[80 * p + 8 * i..80 * p + 8 * i + 8].try_into().unwrap());
    for p in 0..l.npts {
        let wt = l.pt(p)[3];
        for (j, sj) in s.iter_mut().enumerate() {
            sj.add(wt * (of(p, j) - of(p, 4 + j)));
        }
        vol.add(wt);
    }
    write_rec(
        rec,
        &[
            ("what", qs("PRICE-FORM-3 twin: the referee's point in kernel mode against the kernel's outputs")),
            ("n", l.n.to_string()),
            ("fac_k", fac_k.to_string()),
            ("plant", qs(plant)),
            ("list_plant", l.plant.to_string()),
            ("points", l.npts.to_string()),
            ("compared", cmp.to_string()),
            ("points_differing", pd.to_string()),
            ("outputs_differing", od.to_string()),
            ("first_differing", first.to_string()),
            ("list_sha256", qs(&sha256(&l.b))),
            ("outputs_sha256", qs(&sha256(&ob))),
            ("sum_hex", arr(&s.iter().map(|v| qs(&hx(v.val()))).collect::<Vec<_>>())),
            ("vol_hex", qs(&hx(vol.val()))),
            ("threads", threads.to_string()),
            ("secs", format!("{:.1}", t0.elapsed().as_secs_f64())),
        ],
    );
    println!("twin n={} fac_k={} plant={} compared={} points differing={} secs={:.1}", l.n, fac_k, plant, cmp, pd, t0.elapsed().as_secs_f64());
}

/// One gate's reading: `Some(true)` green, `Some(false)` red, `None` where its record is absent.
type Gate = (&'static str, Option<bool>, String);

fn eval_gates(listj: Option<&str>, cellj: Option<&str>, twinj: Option<&str>, pinsj: Option<&str>) -> Vec<Gate> {
    let mut g: Vec<Gate> = Vec::new();
    let n = cellj.and_then(|c| jint(c, "n")).or(listj.and_then(|l| jint(l, "n")));
    let want = n.map(|n| 168 * n * n * n);
    // G1 TIER
    match cellj.and_then(|c| jstr(c, "kernel_sha256")) {
        Some(d) => g.push(("G1i", Some(d == CERT), format!("kernel {}", d))),
        None => g.push(("G1i", None, String::new())),
    }
    match pinsj {
        Some(p) => {
            let (a, b) = (jstr(p, "pinsl2_sha256").unwrap_or_default(), jstr(p, "pinsl2j_sha256").unwrap_or_default());
            let ok = a == PINS && b == PINSJ && jbool(p, "pinsl2_equal") == Some(true) && jbool(p, "pinsl2j_equal") == Some(true);
            g.push(("G1ii", Some(ok), format!("pinsl2 {} pinsl2j {}", a, b)));
        }
        None => g.push(("G1ii", None, String::new())),
    }
    match (twinj, cellj) {
        (Some(t), Some(c)) => {
            let (cmp, pd) = (jint(t, "compared").unwrap_or(-1), jint(t, "points_differing").unwrap_or(-1));
            let same = jstr(t, "list_sha256") == jstr(c, "list_sha256") && jstr(t, "outputs_sha256").is_some() && jstr(t, "outputs_sha256") == jstr(c, "outputs_sha256");
            let ok = Some(cmp) == want && pd == 0 && same && jint(t, "fac_k") == jint(c, "fac_k");
            g.push(("G1iii", Some(ok), format!("compared {} of {}, {} points differ, the same list and outputs: {}", cmp, want.unwrap_or(-1), pd, same)));
        }
        _ => g.push(("G1iii", None, String::new())),
    }
    // G2 LIST
    match (listj, cellj) {
        (Some(l), Some(c)) => {
            let (a, b) = (jstr(l, "list_sha256").unwrap_or_default(), jstr(c, "list_sha256").unwrap_or_default());
            g.push(("G2digest", Some(a == b && !a.is_empty()), format!("referee {} host {}", a, b)));
        }
        _ => g.push(("G2digest", None, String::new())),
    }
    match cellj {
        Some(c) => {
            let pts = jint(c, "points").unwrap_or(-1);
            g.push(("G2count", Some(Some(pts) == want), format!("{} points, {} expected", pts, want.unwrap_or(-1))));
            if jbool(c, "evaluated") == Some(true) {
                let nf = jint(c, "nonfinite").unwrap_or(-1);
                g.push(("G2finite", Some(nf == 0), format!("{} outputs not finite", nf)));
                let k = jint(c, "fac_k").unwrap_or(-1);
                let fk = jarr(c, "worker_fac_k").unwrap_or_default();
                let fh = jarr(c, "worker_fac_hex").unwrap_or_default();
                let wp: i64 = jarr(c, "worker_points").unwrap_or_default().iter().map(|v| v.parse::<i64>().unwrap_or(-1)).sum();
                let fac = if (0..=3).contains(&k) { hx(FACS[k as usize]) } else { String::new() };
                let ok = !fk.is_empty() && fk.len() == fh.len() && fk.iter().all(|v| v.parse::<i64>().ok() == Some(k)) && fh.iter().all(|v| *v == fac) && wp == pts;
                g.push(("G2header", Some(ok), format!("the cell's fac_k {}, read back {:?} with fac {:?}", k, fk, fh)));
                let rf = jarr(c, "worker_refusals").unwrap_or_default();
                g.push(("G2refusals", Some(!rf.is_empty() && rf.iter().all(|v| v == "0")), format!("refusals {:?}", rf)));
            } else {
                g.push(("G2finite", None, String::new()));
                g.push(("G2header", None, String::new()));
                g.push(("G2refusals", None, String::new()));
            }
        }
        None => {
            for k in ["G2count", "G2finite", "G2header", "G2refusals"] {
                g.push((k, None, String::new()));
            }
        }
    }
    // G3 FOLD and G6 CAL, the list's
    match listj {
        Some(l) => {
            let s = jstr(l, "max_abs_s_hex").map(|h| ux(&h)).unwrap_or(f64::NAN);
            let nan = jint(l, "nan_radii").unwrap_or(-1);
            g.push(("G3", Some(nan == 0 && s <= 1e-13), format!("max |s| {:e} at direction {}, NaN radii {}, photon within {} of pi/3", s, jint(l, "worst_direction").unwrap_or(-1), nan, jraw(l, "max_photon_dev").unwrap_or("?"))));
            let c = |k: &str| jstr(l, k).map(|h| ux(&h)).unwrap_or(f64::NAN);
            let (d1, d2, d3) = (c("c1_hex") - C1X, c("c2_hex"), c("c3_hex") - C3X);
            g.push(("G6", Some(d1.abs() <= 1e-8 && d2.abs() <= 1e-8 && d3.abs() <= 1e-8), format!("C1 off {:e}, C2 {:e}, C3 off {:e}", d1, d2, d3)));
            // plant Q6: C1 with the hidden slow mode, convicted where it sits further than 1e-8 from its exact value
            let d6 = c("q6_hex") - c("q6_exact_hex");
            g.push(("Q6", Some(d6.abs() <= 1e-8), format!("C1 with the slow mode off {:e}", d6)));
        }
        None => {
            for k in ["G3", "G6", "Q6"] {
                g.push((k, None, String::new()));
            }
        }
    }
    // G4 VOL and G5 PV, the host's sums
    match cellj {
        Some(c) => {
            let v = jstr(c, "vol_hex").map(|h| ux(&h)).unwrap_or(f64::NAN);
            g.push(("G4", Some((v - VOL).abs() <= 1e-8), format!("volume {:.12}, off {:e}", v, v - VOL)));
            let pv: Vec<f64> = jarr(c, "pv_hex").unwrap_or_default().iter().map(|h| ux(h)).collect();
            g.push(("G5", Some(pv.len() == 3 && pv.iter().all(|p| p.abs() < 1e-10)), format!("PV {:?}", pv)));
        }
        None => {
            g.push(("G4", None, String::new()));
            g.push(("G5", None, String::new()));
        }
    }
    // not a staked gate: the host's sums against the referee's sums of the same outputs, in bits
    match (twinj, cellj) {
        (Some(t), Some(c)) if jbool(c, "evaluated") == Some(true) => {
            let ok = jarr(t, "sum_hex").is_some() && jarr(t, "sum_hex") == jarr(c, "sum_hex") && jstr(t, "vol_hex") == jstr(c, "vol_hex");
            g.push(("ARITH", Some(ok), String::from("the host's sums and the referee's sums of the same outputs")));
        }
        _ => g.push(("ARITH", None, String::new())),
    }
    g
}

fn show(g: &[Gate]) {
    for (k, v, d) in g {
        println!(
            "{} {} {}",
            k,
            match v {
                Some(true) => "green",
                Some(false) => "red",
                None => "absent",
            },
            d
        );
    }
}

fn rd(p: &str) -> Option<String> {
    if p == "-" {
        None
    } else {
        std::fs::read_to_string(p).ok()
    }
}

type Cells = BTreeMap<(usize, i32), [f64; 3]>;

struct Verdict {
    lines: Vec<String>,
    m1: bool,
    m2: bool,
    e_i: f64,
    branch: &'static str,
}

/// The estimator and the branch rule of the frozen stake. `Err` where a cell is absent or not finite: no branch.
fn decide(c: &Cells, ladder: &[usize; 4], arm: usize, instrument_green: bool, with_sax: bool) -> Result<Verdict, String> {
    let get = |n: usize, k: i32| -> Result<[f64; 3], String> {
        let v = c.get(&(n, k)).copied().ok_or(format!("the cell n = {} fac_k = {} is absent", n, k))?;
        if v.iter().all(|x| x.is_finite()) {
            Ok(v)
        } else {
            Err(format!("the cell n = {} fac_k = {} is not finite", n, k))
        }
    };
    let mean = |v: [f64; 3]| (v[0] + v[1] + v[2]) / 3.0;
    let lim = |a: f64, b: f64| b + (b - a) / 15.0; // a at fac 1/4, b at fac 1/8
    let mut lines = Vec::new();
    let mut s = [0.0f64; 4];
    for (i, n) in ladder.iter().enumerate() {
        let (a, b) = (get(*n, 2)?, get(*n, 3)?);
        s[i] = lim(mean(a), mean(b));
        lines.push(format!("S({}) = {:.13}  [{}]   I({}, 1/4) = {:.13}   I({}, 1/8) = {:.13}", n, s[i], hx(s[i]), n, mean(a), n, mean(b)));
    }
    let top = ladder[3];
    let (a, b) = (get(top, 2)?, get(top, 3)?);
    let sj: Vec<f64> = (0..3).map(|j| lim(a[j], b[j])).collect();
    let s_ax = sj.iter().cloned().fold(f64::MIN, f64::max) - sj.iter().cloned().fold(f64::MAX, f64::min);
    let i_hat = s[3];
    let a_hat = -2.0 * i_hat / (PI * 3f64.ln());
    let delta = (a_hat - 32.0 / 9.0).abs();
    let e_n = (s[3] - s[2]).abs().max(NU);
    let e_st = (mean(b) - mean(a)).abs() / 15.0;
    let e_i = e_n + e_st + if with_sax { s_ax } else { 0.0 } + NU;
    let e_a = KA * e_i;
    lines.push(format!("the three axes' S({}) = {:.13} {:.13} {:.13}", top, sj[0], sj[1], sj[2]));
    lines.push(format!("I_hat = S({}) = {:.13}  [{}]", top, i_hat, hx(i_hat)));
    lines.push(format!("A_hat = {:.12}   delta = |A_hat - 32/9| = {:e}", a_hat, delta));
    lines.push(format!("E_n = {:e}   E_st = {:e}   s_ax = {:e}{}   nu = {:e}", e_n, e_st, s_ax, if with_sax { "" } else { " (left out of E_I)" }, NU));
    lines.push(format!("E_I = {:e}   E_A = {:e}   E_dec = {:e}   delta / E_A = {:.3}", e_i, e_a, E_DEC, delta / e_a));
    // M1 ST: the arm's two ratios
    let i: Vec<f64> = (0..4).map(|k| get(arm, k).map(mean)).collect::<Result<_, _>>()?;
    let mut m1 = true;
    let mut formed = 0;
    for (name, num, den) in [("[I(1/2) - I(1/4)] / [I(1) - I(1/2)]", i[1] - i[2], i[0] - i[1]), ("[I(1/4) - I(1/8)] / [I(1/2) - I(1/4)]", i[2] - i[3], i[1] - i[2])] {
        if num.abs() <= NU {
            lines.push(format!("M1 {}: waived, the later step {:e} is at or below nu", name, num));
        } else if den.abs() <= NU {
            m1 = false;
            lines.push(format!("M1 {}: red, the earlier step {:e} is at or below nu and the later step {:e} is above it", name, den, num));
        } else {
            formed += 1;
            let r = num / den;
            let ok = (1.0 / 24.0..=1.0 / 12.0).contains(&r);
            m1 &= ok;
            lines.push(format!("M1 {} = {:.5} (steps {:e}, {:e}): {}", name, r, num, den, if ok { "in [1/24, 1/12]" } else { "outside [1/24, 1/12], red" }));
        }
    }
    lines.push(format!("M1 ST: {} ({} of 2 ratios formed)", if m1 { "green" } else { "red" }, formed));
    // M2 NODE: the two contractions
    let st = [(s[1] - s[0]).abs(), (s[2] - s[1]).abs(), (s[3] - s[2]).abs()];
    let mut m2 = true;
    for q in 0..2 {
        let (prev, this) = (st[q], st[q + 1]);
        let how = if this <= NU {
            "met by the floor"
        } else if this <= prev / 2.0 {
            "met by the inequality"
        } else {
            m2 = false;
            "red"
        };
        lines.push(format!("M2 |S({}) - S({})| = {:e} against |S({}) - S({})| / 2 = {:e}: {}", ladder[q + 2], ladder[q + 1], this, ladder[q + 1], ladder[q], prev / 2.0, how));
    }
    lines.push(format!("M2 NODE: {}", if m2 { "green" } else { "red" }));
    let branch = if !instrument_green {
        "NOT READ"
    } else if !m1 || !m2 || (delta <= e_a && e_a > E_DEC) || (e_a < delta && delta <= 2.0 * e_a) {
        "NOT-PINNED"
    } else if delta <= e_a {
        "IS-32/9"
    } else {
        "NOT-32/9"
    };
    Ok(Verdict { lines, m1, m2, e_i, branch })
}

fn cmd_read(dir: &str, pdir: &str, ladder: [usize; 4], arm: usize) -> i32 {
    let staked = ladder == [20, 24, 28, 32] && arm == 24;
    println!("PRICE-FORM-3 read: {}", if staked { "THE STAKED CELLS" } else { "A TEST, NOT THE STAKED CELLS" });
    println!("ladder {:?} at fac 1/4 and 1/8, arm {} at fac 1 and 1/2", ladder, arm);
    let pins = rd(&format!("{}/pins.json", dir));
    let mut cells: Cells = BTreeMap::new();
    let mut all_green = true;
    let mut arith_bad = false;
    let mut absent = Vec::new();
    for n in ladder {
        let ks: &[i32] = if n == arm { &[0, 1, 2, 3] } else { &[2, 3] };
        // a record counts only where it names the cell its file is named for, and no plant
        let named = |j: Option<String>, k: Option<i32>, clean: &[(&str, &str)]| {
            j.filter(|j| jint(j, "n") == Some(n as i64) && k.map_or(true, |k| jint(j, "fac_k") == Some(k as i64)) && clean.iter().all(|(key, v)| jraw(j, key) == Some(*v)))
        };
        let listj = named(rd(&format!("{}/list_n{}.json", dir, n)), None, &[("plant", "\"none\"")]);
        for k in ks {
            let cellj = named(rd(&format!("{}/cell_n{}_k{}.json", dir, n, k)), Some(*k), &[("plant", "\"none\""), ("list_plant", "0")]);
            let twinj = named(rd(&format!("{}/twin_n{}_k{}.json", dir, n, k)), Some(*k), &[("plant", "\"none\""), ("list_plant", "0")]);
            println!("--- cell n = {} fac = 1/{}", n, 1 << k);
            let g = eval_gates(listj.as_deref(), cellj.as_deref(), twinj.as_deref(), pins.as_deref());
            show(&g);
            for (name, v, _) in &g {
                // Q6 is a plant's reading. ARITH is not one of the stake's gates: red, it withholds the branch.
                match (*name, v) {
                    ("Q6", _) | (_, Some(true)) => {}
                    ("ARITH", Some(false)) => arith_bad = true,
                    (_, Some(false)) => all_green = false,
                    (_, None) => absent.push(format!("{} of n = {} fac_k = {}", name, n, k)),
                }
            }
            if let Some(c) = &cellj {
                if let Some(iv) = jarr(c, "I_hex") {
                    if iv.len() == 3 {
                        let v = [ux(&iv[0]), ux(&iv[1]), ux(&iv[2])];
                        println!("I_j = {:.13} {:.13} {:.13}   mean {:.13}", v[0], v[1], v[2], (v[0] + v[1] + v[2]) / 3.0);
                        cells.insert((n, *k), v);
                    }
                }
            }
        }
    }
    // G7 PLANTS: every plant reads as stated
    println!("--- G7 PLANTS");
    let (dev, syn) = (rd(&format!("{}/plants_device.json", pdir)), rd(&format!("{}/plants_synthetic.json", pdir)));
    let mut g7 = true;
    for q in 1..=19 {
        let key = format!("Q{}", q);
        let v = dev.as_deref().and_then(|d| jstr(d, &key)).or(syn.as_deref().and_then(|d| jstr(d, &key)));
        match v.as_deref() {
            Some("reads as stated") => println!("{} reads as stated", key),
            Some(o) => {
                g7 = false;
                println!("{} {}", key, o);
            }
            None => absent.push(format!("plant {}", key)),
        }
    }
    println!("G7 {}", if g7 { "green" } else { "red" });
    all_green &= g7;
    if !absent.is_empty() {
        println!("ABSENT: {}", absent.join("; "));
        println!("NO BRANCH: a cell or a gate is absent");
        return 2;
    }
    if arith_bad {
        println!("NO BRANCH: the host's sums differ from the referee's sums of the same outputs, a fault of the instrument outside the stake's gates");
        return 2;
    }
    println!("--- the estimator");
    match decide(&cells, &ladder, arm, all_green, true) {
        Ok(v) => {
            for l in &v.lines {
                println!("{}", l);
            }
            println!("instrument gates: {}", if all_green { "all green" } else { "RED" });
            println!("BRANCH{}: {}", if staked { "" } else { " (test cells)" }, v.branch);
            0
        }
        Err(e) => {
            println!("NO BRANCH: {}", e);
            2
        }
    }
}

/// The synthetic plants Q7 to Q12, Q16, Q17 and Q19: cells written from a model and put through `decide`.
fn cmd_plants(rec: &str) -> i32 {
    let ladder = [20usize, 24, 28, 32];
    let arm = 24usize;
    let i_star = -(16.0 / 9.0) * PI * 3f64.ln();
    // I(n, fac) = base + e(n) + c fac^4, alike on the three axes; the arm's steps are 1.6e-5, 1e-6 and 6.25e-8
    let c = 1e-6 * 256.0 / 15.0;
    let synth = |base: f64, e: [f64; 4]| -> Cells {
        let mut m: Cells = BTreeMap::new();
        for (i, n) in ladder.iter().enumerate() {
            let ks: &[i32] = if *n == arm { &[0, 1, 2, 3] } else { &[2, 3] };
            for k in ks {
                let f = FACS[*k as usize];
                let v = base + e[i] + c * f * f * f * f;
                m.insert((*n, *k), [v, v, v]);
            }
        }
        m
    };
    let e7 = [4.0e-7, 1.2e-7, 3.0e-8, 0.0];
    let q7 = synth(i_star, e7);
    let mut out: Vec<(String, String)> = Vec::new();
    let mut fails = 0;
    let run = |name: &str, what: &str, cells: &Cells, green: bool, sax: bool, want: &str, m1w: bool, m2w: bool| {
        println!("=== {}: {}", name, what);
        let got = match decide(cells, &ladder, arm, green, sax) {
            Ok(v) => {
                for l in &v.lines {
                    println!("    {}", l);
                }
                println!("    branch {}", v.branch);
                if v.branch == want && (v.m1 == m1w) && (v.m2 == m2w) {
                    "reads as stated"
                } else {
                    "FAILS"
                }
            }
            Err(e) => {
                println!("    no branch is printed: {}", e);
                if want == "no branch" {
                    "reads as stated"
                } else {
                    "FAILS"
                }
            }
        };
        println!("    must read {} with M1 {} and M2 {}: {}", want, if m1w { "green" } else { "red" }, if m2w { "green" } else { "red" }, got);
        got == "reads as stated"
    };
    let mut note = |q: &str, ok: bool, out: &mut Vec<(String, String)>| {
        if !ok {
            fails += 1;
        }
        out.push((q.to_string(), String::from(if ok { "reads as stated" } else { "FAILS" })));
    };
    let ok = run("Q7", "cells whose limit is 32/9", &q7, true, true, "IS-32/9", true, true);
    note("Q7", ok, &mut out);
    let q8 = synth(-3.5555357 * PI * 3f64.ln() / 2.0, e7);
    let ok = run("Q8", "cells whose limit is A = 3.5555357", &q8, true, true, "NOT-32/9", true, true);
    note("Q8", ok, &mut out);
    let d3 = q7[&(24, 2)][0] - q7[&(24, 3)][0];
    let mut q9 = q7.clone();
    let i1 = q7[&(24, 2)][0] + 4.0 * d3;
    q9.insert((24, 1), [i1; 3]);
    q9.insert((24, 0), [i1 + 16.0 * d3; 3]);
    let ok = run("Q9", "Q7 with the arm's steps in the ratio 1/4", &q9, true, true, "NOT-PINNED", false, true);
    note("Q9", ok, &mut out);
    let q10 = synth(i_star, [4.0e-7, 3.0e-7, 2.0e-7, 0.0]);
    let ok = run("Q10", "Q7 with node steps that do not contract", &q10, true, true, "NOT-PINNED", true, false);
    note("Q10", ok, &mut out);
    let e_i7 = decide(&q7, &ladder, arm, true, true).map(|v| v.e_i).unwrap_or(f64::NAN);
    let shift = |f: f64| synth(i_star - f * e_i7 * KA * PI * 3f64.ln() / 2.0, e7);
    let a = run("Q11", "Q7 with delta = 1.5 E_A", &shift(1.5), true, true, "NOT-PINNED", true, true);
    let b = run("Q11", "Q7 with delta = 2.5 E_A", &shift(2.5), true, true, "NOT-32/9", true, true);
    note("Q11", a && b, &mut out);
    let mut q12 = q7.clone();
    for v in q12.values_mut() {
        v[0] += 1e-6;
        v[1] -= 1e-6;
    }
    let a = run("Q12", "Q7 with one axis raised by 1e-6 and another lowered by 1e-6 at every cell", &q12, true, true, "NOT-PINNED", true, true);
    let b = run("Q12", "the same cells with s_ax left out of E_I", &q12, true, false, "IS-32/9", true, true);
    note("Q12", a && b, &mut out);
    let ok = run("Q16", "Q7 with G4 marked red", &q7, false, true, "NOT READ", true, true);
    note("Q16", ok, &mut out);
    let mut q17 = q7.clone();
    q17.remove(&(28, 3));
    let ok = run("Q17", "Q7 with one cell's record absent", &q17, true, true, "no branch", true, true);
    note("Q17", ok, &mut out);
    let mut q19 = q7.clone();
    q19.insert((24, 0), [q7[&(24, 1)][0] + 1e-9; 3]);
    let ok = run("Q19", "Q7 with arm steps 1e-9, then 1e-6", &q19, true, true, "NOT-PINNED", false, true);
    note("Q19", ok, &mut out);
    let kv: Vec<(&str, String)> = std::iter::once(("what", qs("PRICE-FORM-3 synthetic plants, through the estimator's own code"))).chain(out.iter().map(|(k, v)| (k.as_str(), qs(v)))).collect();
    write_rec(rec, &kv);
    println!("synthetic plants: {} of {} read as stated", out.len() - fails, out.len());
    if fails == 0 {
        0
    } else {
        1
    }
}

fn main() {
    let a: Vec<String> = std::env::args().skip(1).collect();
    let threads: usize = opt(&a, "--threads").map(|v| v.parse().unwrap()).unwrap_or(4);
    let plant = opt(&a, "--plant").unwrap_or_else(|| String::from("none"));
    let code = match a.first().map(|s| s.as_str()) {
        Some("list") => {
            cmd_list(a[1].parse().unwrap(), &a[2], &a[3], &plant, threads);
            0
        }
        Some("twin") => {
            cmd_twin(&a[1], a[2].parse().unwrap(), &a[3], &a[4], &plant, threads);
            0
        }
        Some("gates") => {
            show(&eval_gates(rd(&a[1]).as_deref(), rd(&a[2]).as_deref(), rd(&a[3]).as_deref(), rd(&a[4]).as_deref()));
            0
        }
        Some("read") => {
            let ladder: [usize; 4] = match opt(&a, "--ladder") {
                Some(s) => {
                    let v: Vec<usize> = s.split(',').map(|x| x.parse().unwrap()).collect();
                    [v[0], v[1], v[2], v[3]]
                }
                None => [20, 24, 28, 32],
            };
            let arm: usize = opt(&a, "--arm").map(|v| v.parse().unwrap()).unwrap_or(24);
            cmd_read(&a[1], &a[2], ladder, arm)
        }
        Some("plants") => cmd_plants(&a[1]),
        _ => {
            eprintln!("usage: pf3_ref list|twin|gates|read|plants (see the head of the file)");
            2
        }
    };
    std::process::exit(code);
}
