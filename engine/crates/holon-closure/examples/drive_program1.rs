//! DRIVE-PROGRAM-1 referee: the drive as the hand that picks the walk's frames.
//! Stake `conformance/omega/DRIVE_PROGRAM1_STAKE.md` (frozen 344bd2e9). Exact arithmetic on `frames_exact`.
//! The instrument is the kernel tier `engine/kernel/dp1/86_drive_program1.wat`; this is its bit-for-bit referee.
//!
//! `cargo run --release -p holon-closure --example drive_program1 -- <gates|reads>` prints one JSON object.
//! Threads: `DP1_THREADS` (default 4).

use holon_closure::frames_exact::*;
use std::collections::HashSet;
use std::fmt::Write as _;

type M32 = Mx<32>;
type M8 = Mx<8>;
type C32 = Cyc<32>;

fn threads() -> usize {
    std::env::var("DP1_THREADS").ok().and_then(|s| s.parse().ok()).unwrap_or(4).max(1)
}

// ---------------------------------------------------------------- digests (FNV-1a 64)
const FNV_OFF: u64 = 0xcbf29ce484222325;
const FNV_PRIME: u64 = 0x100000001b3;
fn fnv(mut h: u64, b: &[u8]) -> u64 {
    for &x in b {
        h = (h ^ x as u64).wrapping_mul(FNV_PRIME);
    }
    h
}
fn feed_u64(h: u64, v: u64) -> u64 {
    fnv(h, &v.to_le_bytes())
}
fn feed_cyc<const K: usize>(mut h: u64, c: &Cyc<K>) -> u64 {
    for v in c.c.iter() {
        h = fnv(h, &v.to_le_bytes());
    }
    h
}
/// `e` as i32 LE, four zero bytes, then the four entries' coefficients as i64 LE.
fn mx_digest<const K: usize>(m: &Mx<K>) -> u64 {
    let mut h = fnv(FNV_OFF, &(m.e as i32).to_le_bytes());
    h = fnv(h, &[0, 0, 0, 0]);
    for x in m.m.iter() {
        h = feed_cyc(h, x);
    }
    h
}
fn list_digest(ds: &[u64]) -> u64 {
    ds.iter().fold(FNV_OFF, |h, d| feed_u64(h, *d))
}
fn hex(v: u64) -> String {
    format!("{v:016x}")
}

// ---------------------------------------------------------------- the drive
/// The sub-step's hop applied `|m|` times: `turn(a, j)^m` by repeated multiplication.
fn turn_pow(a: usize, j: i64, m: i64) -> M32 {
    let t = turn::<32>(a, j);
    let b = if m >= 0 { t } else { t.dagger() };
    let mut v = M32::id();
    for _ in 0..m.unsigned_abs() {
        v = v.mul(&b);
    }
    v
}
/// `D(m; k) = turn(0,k1)^m1 turn(1,k2)^m2 turn(2,2k3)^m3 turn(1,k2)^m2 turn(0,k1)^m1`.
fn driven(k: [i64; 3], m: [i64; 3]) -> M32 {
    let p0 = turn_pow(0, k[0], m[0]);
    let p1 = turn_pow(1, k[1], m[1]);
    let p2 = turn_pow(2, 2 * k[2], m[2]);
    p0.mul(&p1).mul(&p2).mul(&p1).mul(&p0)
}
fn umode(t: [i64; 3]) -> M32 {
    frame::<32>(32, [t[0].rem_euclid(32) as usize, t[1].rem_euclid(32) as usize, t[2].rem_euclid(32) as usize])
}
fn gcd32(k: i64) -> i64 {
    let (mut a, mut b) = (k.rem_euclid(32), 32i64);
    while a != 0 {
        let r = b % a;
        b = a;
        a = r;
    }
    b
}
/// D3's representative: `m k = t (mod 32)`, `m` in `(-P/2, P/2]`, `P = 32 / gcd(k, 32)`.
fn rep(k: i64, t: i64) -> Option<i64> {
    let g = gcd32(k);
    if t.rem_euclid(32) % g != 0 {
        return None;
    }
    let p = 32 / g;
    let lo = -(p / 2) + if p % 2 == 0 { 1 } else { 0 }; // (-P/2, P/2]; P = 1 gives {0}
    let hi = p / 2;
    (lo..=hi).find(|&m| (m * k - t).rem_euclid(32) == 0)
}
fn rep3(k: [i64; 3], t: [i64; 3]) -> Option<[i64; 3]> {
    Some([rep(k[0], t[0])?, rep(k[1], t[1])?, rep(k[2], t[2])?])
}

// ---------------------------------------------------------------- BARRINGTON-1's frames
const PARTS: Parts = Parts { id: 0, a: 1, ai: 2, x: 3, xi: 4, y: 5, yi: 6, c: 7, ci: 8 };
const B1_MODES: [[i64; 3]; 9] =
    [[0, 0, 0], [8, 0, 0], [24, 0, 0], [0, 0, 2], [0, 0, 30], [0, 4, 0], [0, 28, 0], [0, 0, 24], [0, 0, 8]];
const STARTS: [[i64; 3]; 4] = [[8, 4, 2], [1, 1, 1], [24, 12, 6], [8, 28, 30]];
const SET_S: [[i64; 3]; 16] = [
    [0, 0, 0], [1, 1, 1], [-1, -1, -1], [2, 1, 1], [1, 2, 1], [1, 1, 2], [2, 2, 2], [3, 3, 3], [4, 4, 4],
    [-4, -4, -4], [1, 0, 0], [0, 1, 0], [0, 0, 1], [2, -3, 5], [5, 7, -3], [16, 16, 16],
];
const X2_MODES: [[i64; 3]; 15] = [
    [0, 0, 0], [8, 0, 0], [24, 0, 0], [0, 0, 2], [0, 0, 30], [0, 4, 0], [0, 28, 0], [0, 0, 24], [0, 0, 8],
    [0, 2, 0], [0, 30, 0], [0, 0, 1], [0, 0, 31], [0, 0, 28], [0, 0, 4],
];

fn settings_for(k: [i64; 3]) -> Vec<[i64; 3]> {
    B1_MODES.iter().map(|t| rep3(k, *t).expect("every BARRINGTON-1 mode is reachable from the staked starts")).collect()
}
fn drive_table8(k: [i64; 3]) -> Vec<M8> {
    settings_for(k).iter().map(|m| driven(k, *m).narrow::<8>().expect("driven frame outside Z[zeta^4]")).collect()
}
fn b1_table8() -> Vec<M8> {
    B1_MODES.iter().map(|t| umode(*t).narrow::<8>().unwrap()).collect()
}
fn splitmix_inputs(n: usize) -> Vec<u64> {
    let mut v = vec![0u64, 0xFFFF_FFFF];
    let mut g = SplitMix64(0x4241525231);
    for _ in 0..n {
        v.push(g.next() & 0xFFFF_FFFF);
    }
    v
}

// ---------------------------------------------------------------- the line walk (L4, G6 to G8)
const Y: i64 = 72;
const NS: usize = (2 * Y + 1) as usize;
#[derive(Clone, PartialEq, Eq)]
struct Field {
    e: u32,
    s: Vec<[C32; 4]>,
}
fn cz() -> C32 {
    C32::ZERO
}
fn all_even(c: &C32) -> bool {
    c.c.iter().all(|v| v & 1 == 0)
}
fn halve(c: &mut C32) {
    for v in c.c.iter_mut() {
        *v /= 2;
    }
}
fn shl(c: &C32, s: u32) -> C32 {
    let mut o = *c;
    for v in o.c.iter_mut() {
        *v = v.checked_mul(1i64 << s).expect("G3: checked mul overflowed");
    }
    o
}
impl Field {
    fn start() -> Self {
        let mut s = vec![[cz(); 4]; NS];
        s[Y as usize] = [C32::one(), cz(), cz(), C32::one()];
        Field { e: 0, s }
    }
    fn reduce(&mut self) {
        while self.e > 0 && self.s.iter().all(|q| q.iter().all(all_even)) {
            for q in self.s.iter_mut() {
                for x in q.iter_mut() {
                    halve(x);
                }
            }
            self.e -= 1;
        }
    }
    fn at(&self, y: i64) -> [C32; 4] {
        if y < -Y || y > Y {
            [cz(); 4]
        } else {
            self.s[(y + Y) as usize]
        }
    }
    fn nonzero(&self, y: i64) -> bool {
        self.at(y).iter().any(|c| c.c.iter().any(|v| *v != 0))
    }
}
#[derive(Clone, Copy, PartialEq)]
enum Plant {
    None,
    LeftPlus,  // G6: P+ on the left hop
    LongHop,   // G7a: second hop of each frame moves M + 1
    DriveTurns, // G7b: transverse turns driven by M too
    SigmaY,    // G8: projectors on s_1
}
/// One hop by `z` half-cells: `G <- P+ G(y - z) + P- G(y + z)`.
fn hop(f: &Field, z: i64, plant: Plant) -> Field {
    let mut s = vec![[cz(); 4]; NS];
    let i = C32::pow(16);
    for y in -Y..=Y {
        let a = f.at(y - z);
        let b = f.at(y + z);
        let mut o = [cz(); 4];
        for c in 0..2 {
            let (a0, a1, b0, b1) = (a[c], a[2 + c], b[c], b[2 + c]);
            if plant == Plant::SigmaY {
                // P+ = [[1,-i],[i,1]]/2, P- = [[1,i],[-i,1]]/2
                o[c] = a0.sub(&i.mul(&a1)).add(&b0.add(&i.mul(&b1)));
                o[2 + c] = i.mul(&a0).add(&a1).add(&b1.sub(&i.mul(&b0)));
            } else if plant == Plant::LeftPlus {
                let p = a0.add(&a1).add(&b0.add(&b1));
                o[c] = p;
                o[2 + c] = p;
            } else {
                let p = a0.add(&a1);
                let q = b0.sub(&b1);
                o[c] = p.add(&q);
                o[2 + c] = p.sub(&q);
            }
        }
        s[(y + Y) as usize] = o;
    }
    let mut g = Field { e: f.e + 1, s };
    g.reduce();
    g
}
fn onsite(f: &Field, t: &M32) -> Field {
    let mut s = f.s.clone();
    for q in s.iter_mut() {
        let g = *q;
        for r in 0..2 {
            for c in 0..2 {
                q[2 * r + c] = t.m[2 * r].mul(&g[c]).add(&t.m[2 * r + 1].mul(&g[2 + c]));
            }
        }
    }
    let mut g = Field { e: f.e + t.e, s };
    g.reduce();
    g
}
fn line_frame(f: &Field, mm: i64, t2: i64, t3: i64, plant: Plant) -> Field {
    let dm = if plant == Plant::DriveTurns { mm } else { 1 };
    let b = turn::<32>(1, dm * t2);
    let c = turn::<32>(2, 2 * dm * t3);
    let g = hop(f, mm, plant);
    let g = onsite(&g, &b);
    let g = onsite(&g, &c);
    let g = onsite(&g, &b);
    let z2 = if plant == Plant::LongHop { mm + 1 } else { mm };
    hop(&g, z2, plant)
}
fn field_digest(f: &Field) -> u64 {
    let mut h = fnv(FNV_OFF, &(f.e as i32).to_le_bytes());
    h = fnv(h, &[0, 0, 0, 0]);
    for q in f.s.iter() {
        for x in q.iter() {
            h = feed_cyc(h, x);
        }
    }
    h
}
fn field_norm_is_two(f: &Field) -> bool {
    let mut acc = cz();
    for q in f.s.iter() {
        for x in q.iter() {
            acc = acc.add(&x.mul(&x.conj()));
        }
    }
    assert!(2 * f.e < 61, "G3: norm scale");
    let want = 2i64 << (2 * f.e);
    acc.c[0] == want && acc.c[1..].iter().all(|v| *v == 0)
}
/// The walk at `(t2, t3)` with drive `mm`, fields after `T = 1..=tmax`.
fn line_run(mm: i64, t2: i64, t3: i64, tmax: usize, plant: Plant) -> Vec<Field> {
    let mut f = Field::start();
    let mut out = Vec::with_capacity(tmax);
    for _ in 0..tmax {
        f = line_frame(&f, mm, t2, t3, plant);
        out.push(f.clone());
    }
    out
}
fn fourier(f: &Field, t1: i64) -> M32 {
    let mut m = [cz(); 4];
    for y in -Y..=Y {
        let q = f.at(y);
        if q.iter().all(|c| c.c.iter().all(|v| *v == 0)) {
            continue;
        }
        let ph = C32::pow(-t1 * y);
        for i in 0..4 {
            m[i] = m[i].add(&ph.mul(&q[i]));
        }
    }
    Mx::new(f.e, m)
}
/// G7's checks on fields `fs[T-1]` at drive `mm`, against the undriven `f1s`.
fn g7_checks(fs: &[Field], f1s: &[Field], mm: i64) -> (bool, bool, bool, bool) {
    let (mut beyond, mut attained, mut lattice, mut dil) = (true, true, true, true);
    for (ti, f) in fs.iter().enumerate() {
        let t = ti as i64 + 1;
        let fr = 2 * mm * t;
        for y in -Y..=Y {
            if y.abs() > fr && f.nonzero(y) {
                beyond = false;
            }
            if y.rem_euclid(2 * mm) != 0 && f.nonzero(y) {
                lattice = false;
            }
        }
        if !f.nonzero(fr) || !f.nonzero(-fr) {
            attained = false;
        }
        let g = &f1s[ti];
        if f.e != g.e {
            dil = false;
        }
        for y in -Y..=Y {
            if mm * y >= -Y && mm * y <= Y && f.at(mm * y) != g.at(y) {
                dil = false;
            }
        }
    }
    (beyond, attained, lattice, dil)
}

// ---------------------------------------------------------------- JSON
struct Out(String);
impl Out {
    fn kv(&mut self, k: &str, v: impl std::fmt::Display) {
        let _ = write!(self.0, "{}\"{}\": {}", if self.0.len() > 1 { ",\n" } else { "\n" }, k, v);
    }
    fn ks(&mut self, k: &str, v: &str) {
        self.kv(k, format!("\"{v}\""));
    }
}

fn par_map<T: Send, F: Fn(usize) -> T + Sync>(n: usize, f: F) -> Vec<T> {
    let nt = threads();
    let chunk = n.div_ceil(nt).max(1);
    let mut parts: Vec<Vec<T>> = Vec::new();
    std::thread::scope(|s| {
        let hs: Vec<_> = (0..nt)
            .map(|t| {
                let f = &f;
                s.spawn(move || ((t * chunk)..((t + 1) * chunk).min(n)).map(f).collect::<Vec<T>>())
            })
            .collect();
        for h in hs {
            parts.push(h.join().expect("a worker panicked (G3 if it says so)"));
        }
    });
    parts.into_iter().flatten().collect()
}
fn mode_of(i: usize) -> [i64; 3] {
    [(i / 1024) as i64, ((i / 32) % 32) as i64, (i % 32) as i64]
}

// ---------------------------------------------------------------- gates
fn gates(o: &mut Out) {
    // G1 turns, G2 unitarity of turns
    let mut td = Vec::new();
    let mut unit = 0u64;
    for a in 0..3 {
        for j in 0..64 {
            let t = turn::<32>(a, j);
            td.push(mx_digest(&t));
            unit += t.is_unitary() as u64;
        }
    }
    o.ks("g1_turns", &hex(list_digest(&td)));
    // closed form on all modes
    let frames: Vec<M32> = par_map(32768, |i| umode(mode_of(i)));
    o.ks("g1_frames", &hex(list_digest(&frames.iter().map(mx_digest).collect::<Vec<_>>())));
    unit += par_map(32768, |i| frames[i].is_unitary() as u64).iter().sum::<u64>();
    o.kv("g2_unitary", unit);
    // G4: driven frames per setting of S
    let mut g4_eq = 0u64;
    for (si, m) in SET_S.iter().enumerate() {
        let r: Vec<(u64, bool)> = par_map(32768, |i| {
            let k = mode_of(i);
            let d = driven(k, *m);
            let t = [m[0] * k[0], m[1] * k[1], m[2] * k[2]];
            (mx_digest(&d), d == umode(t))
        });
        g4_eq += r.iter().filter(|x| x.1).count() as u64;
        o.ks(&format!("g1_driven_{si}"), &hex(list_digest(&r.iter().map(|x| x.0).collect::<Vec<_>>())));
    }
    o.kv("g4_equal", g4_eq);
    // G5
    let lens: Vec<usize> = (0..=5).map(|d| PARTS.nand_tree(d, 0).len()).collect();
    o.kv("g5_lengths", format!("{:?}", lens));
    let mut g5b = true;
    let mut maxset = Vec::new();
    for k in STARTS.iter() {
        let st = settings_for(*k);
        let mut mx = 0;
        for (m, t) in st.iter().zip(B1_MODES.iter()) {
            for a in 0..3 {
                if (m[a] * k[a] - t[a]).rem_euclid(32) != 0 {
                    g5b = false;
                }
                let p = 32 / gcd32(k[a]);
                if !(2 * m[a] > -p && 2 * m[a] <= p) {
                    g5b = false;
                }
                mx = mx.max(m[a].abs());
            }
        }
        maxset.push(mx);
        o.ks(&format!("settings_{}_{}_{}", k[0], k[1], k[2]), &format!("{:?}", st));
    }
    o.kv("g5_settings_ok", g5b);
    o.kv("g5_max_setting", format!("{:?}", maxset));
    let (dt, bt) = (drive_table8(STARTS[0]), b1_table8());
    let mut g5c = 0;
    for d in 1..=2u32 {
        let p = PARTS.nand_tree(d, 0);
        for w in 0..(1u64 << (1 << d)) {
            g5c += (run(&p, &dt, w) == run(&p, &bt, w)) as u64;
        }
    }
    o.kv("g5_c_equal", g5c);
    // G6, G7 at (5, 3)
    let f1 = line_run(1, 5, 3, 8, Plant::None);
    let mut g6 = 0;
    let mut g7 = [true; 4];
    for mm in 1..=4i64 {
        let fs = line_run(mm, 5, 3, 8, Plant::None);
        g6 += fs.iter().filter(|f| field_norm_is_two(f)).count();
        let c = g7_checks(&fs, &f1, mm);
        g7 = [g7[0] && c.0, g7[1] && c.1, g7[2] && c.2, g7[3] && c.3];
        o.ks(&format!("g7_fields_M{mm}"), &hex(list_digest(&fs.iter().map(field_digest).collect::<Vec<_>>())));
    }
    o.kv("g6_norm_two", g6);
    o.kv("g7_beyond_zero", g7[0]);
    o.kv("g7_attained", g7[1]);
    o.kv("g7_on_lattice", g7[2]);
    o.kv("g7_dilation", g7[3]);
    // G8: one frame, every transverse mode, every t1
    let r: Vec<(u64, u64)> = par_map(1024, |i| {
        let (t2, t3) = ((i / 32) as i64, (i % 32) as i64);
        let f = line_run(1, t2, t3, 1, Plant::None).pop().unwrap();
        let mut ds = 0u64;
        let mut h = FNV_OFF;
        for t1 in 0..32 {
            let u = fourier(&f, t1);
            ds += (u == umode([t1, t2, t3])) as u64;
            h = feed_u64(h, mx_digest(&u));
        }
        (ds, h)
    });
    o.kv("g8_equal", r.iter().map(|x| x.0).sum::<u64>());
    o.ks("g8_digest", &hex(list_digest(&r.iter().map(|x| x.1).collect::<Vec<_>>())));
    // plants the referee can show on its own side (the tier's plants are convicted by the harness)
    let p6 = line_run(1, 5, 3, 1, Plant::LeftPlus);
    o.kv("plant_g6_norm_two", field_norm_is_two(&p6[0]));
    let p7a = line_run(1, 5, 3, 8, Plant::LongHop);
    o.kv("plant_g7a_beyond_zero", g7_checks(&p7a, &f1, 1).0);
    let p7b = line_run(2, 5, 3, 8, Plant::DriveTurns);
    o.kv("plant_g7b_dilation", g7_checks(&p7b, &f1, 2).3);
    let p8 = line_run(1, 3, 7, 1, Plant::SigmaY).pop().unwrap();
    o.kv("plant_g8_equal_at_3_7", (0..32).filter(|t1| fourier(&p8, *t1) == umode([*t1, 3, 7])).count());
}

// ---------------------------------------------------------------- reads
fn group_close(gens: &[M32], cap: usize) -> Option<Vec<M32>> {
    let mut els = vec![M32::id()];
    let mut seen: HashSet<M32> = els.iter().cloned().collect();
    let mut i = 0;
    while i < els.len() {
        let e = els[i];
        for g in gens {
            let p = e.mul(g);
            if seen.insert(p) {
                els.push(p);
                if els.len() > cap {
                    return None;
                }
            }
        }
        i += 1;
    }
    Some(els)
}
fn elem_order(x: &M32, cap: u32) -> u32 {
    let mut p = *x;
    for n in 1..=cap {
        if p == M32::id() {
            return n;
        }
        p = p.mul(x);
    }
    0
}
fn distinct(v: Vec<M32>) -> Vec<M32> {
    let mut s = HashSet::new();
    v.into_iter().filter(|x| s.insert(*x)).collect()
}
fn trace_outside(x: &M32) -> bool {
    Sc::new(x.e, x.m[0].add(&x.m[3])).e > 0
}

fn reads(o: &mut Out) {
    let t0 = std::time::Instant::now();
    // L2a
    let mut total = 0u64;
    let mut ok = 0u64;
    let c8 = umode([0, 0, 24]).narrow::<8>().unwrap();
    let id8 = M8::id();
    for (si, k) in STARTS.iter().enumerate() {
        let tab = drive_table8(*k);
        let depths: Vec<u32> = if si == 0 { vec![1, 2, 3, 4, 5] } else { vec![1, 2, 3] };
        for d in depths {
            let p = PARTS.nand_tree(d, 0);
            let inputs: Vec<u64> = if d == 5 { splitmix_inputs(4096) } else { (0..(1u64 << (1 << d))).collect() };
            let r: Vec<(u64, bool)> = par_map(inputs.len(), |i| {
                let w = inputs[i];
                let v = run(&p, &tab, w);
                let want = if nand_tree_value(d, 0, w) { &c8 } else { &id8 };
                (mx_digest(&v), v == *want)
            });
            total += (p.len() * inputs.len()) as u64;
            ok += r.iter().filter(|x| x.1).count() as u64;
            o.ks(&format!("l2a_{}_{}_{}_d{d}", k[0], k[1], k[2]), &hex(list_digest(&r.iter().map(|x| x.0).collect::<Vec<_>>())));
            o.kv(&format!("l2a_{}_{}_{}_d{d}_inputs", k[0], k[1], k[2]), inputs.len());
        }
    }
    o.kv("l2a_frames", total);
    o.kv("l2a_values_right", ok);
    o.kv("l2a_seconds", format!("{:.1}", t0.elapsed().as_secs_f64()));
    // L2b
    let gen = |k: [i64; 3], lo: i64, hi: i64, single: bool| -> Vec<M32> {
        let mut v = Vec::new();
        for m0 in lo..=hi {
            for m1 in lo..=hi {
                for m2 in lo..=hi {
                    let nz = (m0 != 0) as u8 + (m1 != 0) as u8 + (m2 != 0) as u8;
                    if single && nz > 1 {
                        continue;
                    }
                    v.push(driven(k, [m0, m1, m2]));
                }
            }
        }
        v
    };
    let q = distinct(gen([8, 8, 8], -1, 2, false));
    let qg = group_close(&q, 128).expect("Q closes");
    let o_ = distinct(gen([4, 4, 4], -3, 4, true));
    let og = group_close(&o_, 128).expect("O closes");
    let dall = gen([4, 4, 4], -3, 4, false);
    let dn = distinct(dall.clone());
    let dg = group_close(&dn, 128);
    o.kv("l2b_q_distinct", q.len());
    o.kv("l2b_q_order", qg.len());
    o.kv("l2b_q_maxord", qg.iter().map(|x| elem_order(x, 128)).max().unwrap());
    o.kv("l2b_o_distinct", o_.len());
    o.kv("l2b_o_order", og.len());
    o.kv("l2b_o_maxord", og.iter().map(|x| elem_order(x, 128)).max().unwrap());
    o.kv("l2b_dense_distinct", dn.len());
    o.kv("l2b_dense_passes_cap", dg.is_none());
    o.kv("l2b_dense_trace_outside", dall.iter().filter(|x| trace_outside(x)).count());
    let k4 = [4, 4, 4];
    let (a, x, y) = (driven(k4, [0, 2, 1]), driven(k4, [3, 1, 1]), driven(k4, [0, 0, 2]));
    let b = x.mul(&a).mul(&x.dagger());
    let c = commutator(&a, &b);
    let triple = c == y.mul(&a).mul(&y.dagger()) && c != M32::id() && c != M32::neg_id();
    o.kv("l2b_triple", triple);
    o.kv("l2b_not_condition", a.mul(&c).mul(&a.dagger()) == c.dagger());
    let cmode = (0..512).find(|i| dall[*i] == c);
    o.kv("l2b_c_is_a_reachable_frame", cmode.is_some());
    let mut dig = vec![mx_digest(&a), mx_digest(&x), mx_digest(&y), mx_digest(&c)];
    dig.push(list_digest(&dall.iter().map(mx_digest).collect::<Vec<_>>()));
    o.ks("l2b_digest", &hex(list_digest(&dig)));
    // L3
    let starts_u8: Vec<[i64; 3]> = (0..32768)
        .map(mode_of)
        .filter(|k| k[0] % 16 != 0 && k[1] % 4 != 0 && k[2] % 2 == 1)
        .collect();
    o.kv("l3_u8_starts", starts_u8.len());
    let r: Vec<(u64, u64)> = par_map(starts_u8.len(), |i| {
        let k = starts_u8[i];
        let mut h = FNV_OFF;
        let mut eq = 0;
        for t in X2_MODES.iter() {
            let m = rep3(k, *t).expect("U8 reaches every X2 mode");
            let d = driven(k, m);
            eq += (d == umode(*t)) as u64;
            h = feed_u64(h, mx_digest(&d));
        }
        (eq, h)
    });
    o.kv("l3a_equal", r.iter().map(|x| x.0).sum::<u64>());
    o.ks("l3a_digest", &hex(list_digest(&r.iter().map(|x| x.1).collect::<Vec<_>>())));
    let counts: Vec<u8> = (0..32768)
        .map(|i| {
            let k = mode_of(i);
            X2_MODES
                .iter()
                .filter(|t| (0..3).all(|a| (0..32).any(|m: i64| (m * k[a] - t[a]).rem_euclid(32) == 0)))
                .count() as u8
        })
        .collect();
    let derived: Vec<u8> = (0..32768)
        .map(|i| {
            let k = mode_of(i);
            X2_MODES.iter().filter(|t| (0..3).all(|a| t[a] % gcd32(k[a]) == 0)).count() as u8
        })
        .collect();
    o.kv("l3b_match_derived", counts == derived);
    o.kv("l3b_starts_with_15", counts.iter().filter(|c| **c == 15).count());
    let u8_and_15 = (0..32768).filter(|i| {
        let k = mode_of(*i);
        (counts[*i] == 15) == (k[0] % 16 != 0 && k[1] % 4 != 0 && k[2] % 2 == 1)
    });
    o.kv("l3b_15_iff_u8", u8_and_15.count() == 32768);
    o.ks("l3b_digest", &hex(fnv(FNV_OFF, &counts)));
    let r: Vec<(u64, u64)> = par_map(32768, |i| {
        let t = mode_of(i);
        let m = [rep(1, t[0]).unwrap(), rep(1, t[1]).unwrap(), rep(1, t[2]).unwrap()];
        let d = driven([1, 1, 1], m);
        ((d == umode(t)) as u64, mx_digest(&d))
    });
    o.kv("l3c_equal", r.iter().map(|x| x.0).sum::<u64>());
    o.ks("l3c_digest", &hex(list_digest(&r.iter().map(|x| x.1).collect::<Vec<_>>())));
    // reported: reach by matrix over the 216 gcd profiles
    let frames: Vec<M32> = par_map(32768, |i| umode(mode_of(i)));
    o.kv("frames_distinct", distinct(frames.clone()).len());
    let gs = [1i64, 2, 4, 8, 16, 32];
    let nk = |g: i64| -> u64 { (0..32).filter(|k| gcd32(*k) == g).count() as u64 };
    let mut starts_all15_matrix = 0u64;
    let mut prof = String::new();
    for g0 in gs {
        for g1 in gs {
            for g2 in gs {
                let mut set = HashSet::new();
                for t0 in (0..32).step_by(g0 as usize) {
                    for t1 in (0..32).step_by(g1 as usize) {
                        for t2 in (0..32).step_by(g2 as usize) {
                            set.insert(frames[(t0 * 1024 + t1 * 32 + t2) as usize]);
                        }
                    }
                }
                let n = X2_MODES.iter().filter(|t| set.contains(&umode(**t))).count();
                let _ = write!(prof, "{n},");
                if n == 15 {
                    starts_all15_matrix += nk(g0) * nk(g1) * nk(g2);
                }
            }
        }
    }
    o.ks("rep_matrix_profile_counts", &prof);
    o.kv("rep_starts_all15_by_matrix", starts_all15_matrix);
    // L4
    let mut holes = Vec::new();
    let f1 = line_run(1, 5, 3, 8, Plant::None);
    for (ti, f) in f1.iter().enumerate() {
        let t = ti as i64 + 1;
        for y in (-2 * t..=2 * t).step_by(2) {
            if !f.nonzero(y) {
                holes.push((t, y));
            }
        }
    }
    o.ks("l4_holes", &format!("{:?}", holes));
    let mut fd = Vec::new();
    let mut tstar = String::new();
    for mm in 1..=4i64 {
        let fs = line_run(mm, 5, 3, 8, Plant::None);
        fd.push(list_digest(&fs.iter().map(field_digest).collect::<Vec<_>>()));
        for s in [1i64, mm] {
            let _ = write!(tstar, "M{mm}s{s}:");
            for n in (3..=17).step_by(2) {
                let h = (n - 1) / 2;
                let ts = (0..8).find(|ti| (-h..=h).all(|j| fs[*ti].nonzero(2 * s * j))).map(|ti| ti + 1);
                let _ = write!(tstar, "{},", ts.map_or("none".to_string(), |v| v.to_string()));
            }
            tstar.push(';');
        }
    }
    o.ks("l4_digest", &hex(list_digest(&fd)));
    o.ks("l4_tstar", &tstar);
    // reported: census and the 3D sum
    let r: Vec<(u8, u64)> = par_map(1024, |i| {
        let (t2, t3) = ((i / 32) as i64, (i % 32) as i64);
        let fs = line_run(1, t2, t3, 8, Plant::None);
        let mut short = false;
        let mut hole = false;
        for (ti, f) in fs.iter().enumerate() {
            let t = ti as i64 + 1;
            if !f.nonzero(2 * t) || !f.nonzero(-2 * t) {
                short = true;
            }
            for y in ((-2 * t + 2)..=(2 * t - 2)).step_by(2) {
                if !f.nonzero(y) {
                    hole = true;
                }
            }
        }
        (if short { 2 } else if hole { 1 } else { 0 }, list_digest(&fs.iter().map(field_digest).collect::<Vec<_>>()))
    });
    o.kv("census_short", r.iter().filter(|x| x.0 == 2).count());
    o.kv("census_holes", r.iter().filter(|x| x.0 == 1).count());
    o.kv("census_filled", r.iter().filter(|x| x.0 == 0).count());
    o.ks("census_digest", &hex(list_digest(&r.iter().map(|x| x.1).collect::<Vec<_>>())));
    // 3D sum over transverse modes, per T
    let all: Vec<Vec<Field>> = par_map(1024, |i| line_run(1, (i / 32) as i64, (i % 32) as i64, 8, Plant::None));
    let mut s3 = String::new();
    let mut sd = Vec::new();
    for ti in 0..8 {
        let emax = all.iter().map(|fs| fs[ti].e).max().unwrap();
        let mut sum = Field { e: emax, s: vec![[cz(); 4]; NS] };
        for fs in all.iter() {
            let f = &fs[ti];
            let sh = emax - f.e;
            for (q, p) in sum.s.iter_mut().zip(f.s.iter()) {
                for i in 0..4 {
                    q[i] = q[i].add(&shl(&p[i], sh));
                }
            }
        }
        sum.reduce();
        sd.push(field_digest(&sum));
        let t = ti as i64 + 1;
        let hs: Vec<i64> = ((-2 * t)..=(2 * t)).step_by(2).filter(|y| !sum.nonzero(*y)).collect();
        let _ = write!(s3, "T{t}:{:?};", hs);
    }
    o.ks("rep_3d_holes", &s3);
    o.ks("rep_3d_digest", &hex(list_digest(&sd)));
    let f00 = line_run(1, 0, 0, 8, Plant::None);
    let h00: usize = f00
        .iter()
        .enumerate()
        .map(|(ti, f)| {
            let t = ti as i64 + 1;
            ((-2 * t + 2)..=(2 * t - 2)).step_by(2).filter(|y| !f.nonzero(*y)).count()
        })
        .sum();
    o.kv("rep_00_holes", h00);
    o.kv("reads_seconds", format!("{:.1}", t0.elapsed().as_secs_f64()));
}

/// Section 6, reported: the NAND trees from start (4,4,4) on BARRINGTON-1's 8-grid triple (its NOT condition and the
/// reach of `c` were read in L2b), and the transverse modes whose undriven cones have holes.
fn reported(o: &mut Out) {
    let k4 = [4i64, 4, 4];
    let (a, x) = (driven(k4, [0, 2, 1]), driven(k4, [3, 1, 1]));
    let b = x.mul(&a).mul(&x.dagger());
    let c = commutator(&a, &b);
    let mut mc = None;
    'f: for m0 in -3..=4i64 {
        for m1 in -3..=4i64 {
            for m2 in -3..=4i64 {
                if driven(k4, [m0, m1, m2]) == c {
                    mc = Some([m0, m1, m2]);
                    break 'f;
                }
            }
        }
    }
    let mc = mc.expect("c is a reachable frame (L2b)");
    o.ks("n8_c_setting", &format!("{:?}", mc));
    let st = [[0, 0, 0], [0, 2, 1], [0, -2, -1], [3, 1, 1], [-3, -1, -1], [0, 0, 2], [0, 0, -2], mc, [-mc[0], -mc[1], -mc[2]]];
    let tab: Vec<M8> = st.iter().map(|m| driven(k4, *m).narrow::<8>().expect("in Z[zeta^4]")).collect();
    let c8 = c.narrow::<8>().unwrap();
    let id8 = M8::id();
    let mut right = 0u64;
    let mut n = 0u64;
    for d in 1..=3u32 {
        let p = PARTS.nand_tree(d, 0);
        let mut ds = Vec::new();
        for w in 0..(1u64 << (1 << d)) {
            let v = run(&p, &tab, w);
            right += (v == if nand_tree_value(d, 0, w) { c8 } else { id8 }) as u64;
            n += 1;
            ds.push(mx_digest(&v));
        }
        o.ks(&format!("n8_d{d}"), &hex(list_digest(&ds)));
    }
    o.kv("n8_values_right", right);
    o.kv("n8_inputs", n);
    let mut hm = Vec::new();
    for i in 0..1024i64 {
        let (t2, t3) = (i / 32, i % 32);
        let fs = line_run(1, t2, t3, 8, Plant::None);
        let mut short = false;
        let mut hole = false;
        for (ti, f) in fs.iter().enumerate() {
            let t = ti as i64 + 1;
            if !f.nonzero(2 * t) || !f.nonzero(-2 * t) {
                short = true;
            }
            for y in ((-2 * t + 2)..=(2 * t - 2)).step_by(2) {
                if !f.nonzero(y) {
                    hole = true;
                }
            }
        }
        if hole && !short {
            hm.push(format!("({t2},{t3})"));
        }
    }
    o.ks("census_hole_modes", &hm.join(" "));
}

fn main() {
    let what = std::env::args().nth(1).unwrap_or_default();
    let mut o = Out(String::from("{"));
    let t0 = std::time::Instant::now();
    match what.as_str() {
        "gates" => gates(&mut o),
        "reads" => reads(&mut o),
        "reported" => reported(&mut o),
        _ => {
            eprintln!("usage: drive_program1 <gates|reads|reported>");
            std::process::exit(2);
        }
    }
    o.kv("seconds", format!("{:.1}", t0.elapsed().as_secs_f64()));
    o.0.push_str("\n}");
    println!("{}", o.0);
}
