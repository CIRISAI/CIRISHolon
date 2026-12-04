//! L1 pins and referee gates (`engine/kernel/SPEC_L1.md` sections 8 and 9).
//!
//! `pinl1` (no argument) runs every script of SPEC section 8 through [`Loop1`] and writes
//! `engine/kernel/pinsl1.json` and `engine/kernel/src/b1_table_l1.wat`. `pinl1 LG2|LG3|LG6|LG7` runs the
//! referee-side gate of SPEC section 9 and prints one line per check and a final `LGn PASS` or `LGn FAIL`
//! (the exit status is 1 on FAIL). The same text as the shape below is in `engine/kernel/PINSL1_SHAPE.md`.
//!
//! THE SHAPE OF `pinsl1.json`. One JSON object. Every f64 is the string `"0x"` + 16 lowercase hex digits of
//! its IEEE bits (a NaN input is `"0x7ff8000000000000"`); every digest is the same form over its u64 (call
//! both `H`); `n` is a JSON number (modes, images, ids, counts, returns, nslab, mind, maxd). A digest is
//! FNV-1a 64 (offset `0xcbf29ce484222325`, prime `0x100000001b3`, SPEC.md section 7) over bytes appended in
//! the order stated, each f64 as its 8 bytes LITTLE-ENDIAN. Order of entries in every array is the order the
//! script runs. All scripts run on ONE kernel after one `l1_init`, in the order trig, point, special, corner, tests,
//! base, base2, refuse (the earlier scripts refuse nothing: `refusals` is 0 before `refuse` begins).
//!
//! ```text
//! { "constants": { "<NAME>": H, .. },     // the 26 constants of section 7, in table order
//!   "trig": { "xs": [H x 4096],          // the 4096 arguments (g - 0.5) * 40
//!             "digest": H,               // over (sin, cos) of each x in turn: 16 bytes each
//!             "special_args": [H x 11],  // 0, +pi/4, -pi/4, +pi/2, -pi/2, +pi, -pi, +3, -3, +1e-9, -1e-9
//!             "special": [ [Hsin, Hcos] x 11 ] },
//!   "point": { "points": [ [H,H,H] x 512 ],   // 256 uniform then 256 near, the SAME bits for all four settings
//!              "settings": [ S x 4 ] },       // (mode,images) = (0,1) (0,4) (1,1) (1,4)
//!   "special": { "mode": 0, "images": 1, "z": H, "p": [H,H,H],
//!                "points": [ [H,H,H] x 2 ], "out": [ [H x 8] x 2 ] },
//!   "corner":  { "mode": 0, "images": 1, "z": H, "p": [H,H,H],   // SPEC_L1_AMEND1 section 2 (LG1 corner, LG8)
//!                "points": [ [H,H,H] x 16 ],     // l_a = PI - d u_a: d = 1e-3,1e-4,1e-5,1e-6 outer, 4 directions u inner
//!                "photon": [ [Hq,Hre,Him] x 16 ],     // Loop1::photon(l): q and ew, the amended step 4
//!                "sum_form": [ [Hq,Hre,Him] x 16 ],   // the same under SPEC_L1's original step 4 (phase_product = false)
//!                "out": [ [H x 8] x 16 ] },           // l1_point at each, z = 0.99, p = 0
//!   "tests": { "points": [ [H,H,H] x 128 ],  // the first 64 uniform then the first 64 near points
//!              "grid": G, "ids": [0, 100, 2303],
//!              "modes": [ T x 2 ] },          // mode 2 then mode 3
//!   "base":  { "grid": G, "ids": [..8 ids..], "settings": [ B x 2 ] },   // mode 0 then mode 1, images 4
//!   "base2": { "runs": [ { "grid": G, "ids": [..], "settings": [ B x 2 ] } x 2 ] },
//!   "refuse": { "calls": [ K x 15 ], "refusals": n } }
//!
//! S = { "mode": n, "images": n, "z": H, "p": [H,H,H],
//!       "digest": H,                      // over the 64 bytes of OUT after each of the 512 points, in order
//!       "first4": [ [H x 8] x 4 ] }       // OUT in full after the first four points
//! T = { "mode": 2|3, "images": 1, "z": H, "p": [H,H,H],
//!       "digest": H,                      // over OUT's 64 bytes after each of the 128 points
//!       "base": [ R x 3 ] }               // after l1_grid(grid) with the ids of "tests"
//! B = { "mode": n, "images": 4, "z": H, "p": [H,H,H], "base": [ R x len(ids) ] }
//! R = { "id": n, "out": [H x 8], "boxes": n, "capped": n }   // boxes is also l1_base's return value
//! G = { "t0": H, "t1": H, "nslab": n, "tol": H, "mind": n, "maxd": n }
//! K = { "op": "set", "args": [Hz, Hp0, Hp1, Hp2, images n, mode n], "ret": n, "refusals": n }
//!   | { "op": "grid", "args": [Ht0, Ht1, nslab n, Htol, mind n, maxd n], "ret": n, "refusals": n }
//!   | { "op": "base", "args": [id n], "ret": n, "refusals": n }
//! ```
//!
//! For each script a gate calls `l1_set(z, p0, p1, p2, images, mode)` and `l1_grid(..)` with the bits shown,
//! then `l1_point` / `l1_base` and reads `OUT` (and `boxes`, `capped` from the header). In "refuse" `ret` and
//! `refusals` (the header count AFTER the call) are pinned for every call. In "base2" the grid `G` of a run is
//! set once, then each setting `B` is set and its ids run. `pinl1` panics where no "base2" entry has `capped > 0`.

use holon_kernel_ref::atom4::exp_k;
use holon_kernel_ref::loop1::*;
use holon_kernel_ref::nucleus3::fnv_bytes;
use holon_unify::lorentz3::{frame_list, image_shifts, sig_diff_point, sigma_point_img};
use std::fmt::Write as _;
use std::sync::atomic::{AtomicI32, Ordering};

const PI: f64 = std::f64::consts::PI;
const FRAC_PI_2: f64 = std::f64::consts::FRAC_PI_2;

// ------------------------------------------------------------------ the generator and the scripts' inputs

struct Gen(u64);

impl Gen {
    fn new() -> Gen {
        Gen(0x4C31_2026)
    }
    fn next(&mut self) -> f64 {
        self.0 = self.0.wrapping_mul(6364136223846793005).wrapping_add(1442695040888963407);
        (self.0 >> 11) as f64 / 9007199254740992.0
    }
}

fn trig_xs() -> Vec<f64> {
    let mut g = Gen::new();
    (0..4096).map(|_| (g.next() - 0.5) * 40.0).collect()
}

fn special_args() -> Vec<f64> {
    let q = std::f64::consts::FRAC_PI_4;
    vec![0.0, q, -q, FRAC_PI_2, -FRAC_PI_2, PI, -PI, 3.0, -3.0, 1e-9, -1e-9]
}

/// The point script's 256 uniform points then its 256 near points, one stream from the seed.
fn points() -> (Vec<[f64; 3]>, Vec<[f64; 3]>) {
    let tp = constant("TWO_PI");
    let pi = constant("PI");
    let mut g = Gen::new();
    let mut uni = Vec::new();
    for _ in 0..256 {
        let mut l = [0.0f64; 3];
        for a in 0..3 {
            l[a] = (g.next() - 0.5) * tp;
        }
        uni.push(l);
    }
    let mut near = Vec::new();
    for i in 0..256usize {
        let e = g.next();
        let d0 = g.next();
        let d1 = g.next();
        let d2 = g.next();
        let d = [d0, d1, d2];
        let sc = exp_k(((-12.0) * e) * 2.302585092994046);
        let mut l = [0.0f64; 3];
        for a in 0..3 {
            let c = if (i & 7) >> a & 1 == 1 { pi } else { 0.0 };
            l[a] = c + sc * (d[a] - 0.5);
        }
        near.push(l);
    }
    (uni, near)
}

/// `z` and `p` of the point script: mode 0 `z = exp(-0.6 * 0.01)`, `p = (0.008, 0, 0)`; mode 1 `z = exp(-0.01)`, `p = 0`.
fn zp(mode: i32) -> (f64, [f64; 3]) {
    if mode == 0 {
        (exp_k(-0.6 * 0.01), [0.008, 0.0, 0.0])
    } else {
        (exp_k(-0.01), [0.0; 3])
    }
}

fn put_set(lp: &mut Loop1, z: f64, p: [f64; 3], images: i32, mode: i32) {
    assert_eq!(lp.set(z, p[0], p[1], p[2], images, mode), 1, "l1_set refused");
}

#[derive(Clone, Copy)]
struct G {
    t0: f64,
    t1: f64,
    nslab: i32,
    tol: f64,
    mind: i32,
    maxd: i32,
}

fn put_grid(lp: &mut Loop1, g: &G) {
    assert_eq!(lp.grid(g.t0, g.t1, g.nslab, g.tol, g.mind, g.maxd), 1, "l1_grid refused");
}

fn base_grid(tol: f64, mind: i32, maxd: i32) -> G {
    G { t0: (1e-10f64).ln(), t1: (PI / 2.0).ln(), nslab: 24, tol, mind, maxd }
}

// ------------------------------------------------------------------ JSON writers (by hand)

fn hx(x: f64) -> String {
    format!("\"0x{:016x}\"", x.to_bits())
}
fn hd(x: u64) -> String {
    format!("\"0x{:016x}\"", x)
}
fn hxs(v: &[f64]) -> String {
    format!("[{}]", v.iter().map(|x| hx(*x)).collect::<Vec<_>>().join(","))
}
fn hxss(v: &[[f64; 3]]) -> String {
    format!("[{}]", v.iter().map(|x| hxs(x)).collect::<Vec<_>>().join(","))
}
fn gjson(g: &G) -> String {
    format!(
        "{{\"t0\":{},\"t1\":{},\"nslab\":{},\"tol\":{},\"mind\":{},\"maxd\":{}}}",
        hx(g.t0),
        hx(g.t1),
        g.nslab,
        hx(g.tol),
        g.mind,
        g.maxd
    )
}
fn idsjson(ids: &[i32]) -> String {
    format!("[{}]", ids.iter().map(|i| i.to_string()).collect::<Vec<_>>().join(","))
}
fn out_bytes(o: &[f64; 8], b: &mut Vec<u8>) {
    for v in o {
        b.extend_from_slice(&v.to_le_bytes());
    }
}

fn base_json(lp: &mut Loop1, ids: &[i32], any_capped: &mut bool) -> String {
    let mut v = Vec::new();
    for &id in ids {
        let (o, b, c) = lp.base(id);
        if c > 0 {
            *any_capped = true;
        }
        v.push(format!("{{\"id\":{},\"out\":{},\"boxes\":{},\"capped\":{}}}", id, hxs(&o), b, c));
    }
    format!("[{}]", v.join(","))
}

fn setting_head(mode: i32, images: i32, z: f64, p: [f64; 3]) -> String {
    format!("\"mode\":{},\"images\":{},\"z\":{},\"p\":{}", mode, images, hx(z), hxs(&p))
}

// ------------------------------------------------------------------ the pins

/// The sixteen corner points of SPEC_L1_AMEND1 LG8: `l_a = PI - d * u_a`, `d` outer, `u` inner.
fn corner_points() -> Vec<[f64; 3]> {
    let us = [[1.0, 1.0, 1.0], [1.0, 0.5, 0.25], [0.3, 1.0, 0.7], [0.2, 0.6, 1.0]];
    let mut v = Vec::new();
    for d in [1e-3, 1e-4, 1e-5, 1e-6] {
        for u in us {
            v.push([PI - d * u[0], PI - d * u[1], PI - d * u[2]]);
        }
    }
    v
}

fn write_pins() {
    let mut lp = Loop1::new();
    let mut j = String::new();
    j.push('{');

    // constants
    let cs: Vec<String> = CONSTANTS.iter().map(|(n, _)| format!("\"{}\":{}", n, hx(constant(n)))).collect();
    let _ = write!(j, "\"constants\":{{{}}}", cs.join(","));

    // trig
    let xs = trig_xs();
    let mut b = Vec::new();
    for &x in &xs {
        let (s, c) = lp.sincos(x);
        b.extend_from_slice(&s.to_le_bytes());
        b.extend_from_slice(&c.to_le_bytes());
    }
    let dig = fnv_bytes(&b);
    let sp = special_args();
    let spv: Vec<String> = sp
        .iter()
        .map(|&x| {
            let (s, c) = lp.sincos(x);
            format!("[{},{}]", hx(s), hx(c))
        })
        .collect();
    let _ = write!(
        j,
        ",\"trig\":{{\"xs\":{},\"digest\":{},\"special_args\":{},\"special\":[{}]}}",
        hxs(&xs),
        hd(dig),
        hxs(&sp),
        spv.join(",")
    );

    // point
    let (uni, near) = points();
    let mut all = uni.clone();
    all.extend(near.iter().cloned());
    let mut sets = Vec::new();
    for &(mode, images) in &[(0, 1), (0, 4), (1, 1), (1, 4)] {
        let (z, p) = zp(mode);
        put_set(&mut lp, z, p, images, mode);
        let mut b = Vec::new();
        let mut first4 = Vec::new();
        for (i, l) in all.iter().enumerate() {
            let o = lp.point(*l);
            out_bytes(&o, &mut b);
            if i < 4 {
                first4.push(hxs(&o));
            }
        }
        sets.push(format!(
            "{{{},\"digest\":{},\"first4\":[{}]}}",
            setting_head(mode, images, z, p),
            hd(fnv_bytes(&b)),
            first4.join(",")
        ));
    }
    let _ = write!(j, ",\"point\":{{\"points\":{},\"settings\":[{}]}}", hxss(&all), sets.join(","));

    // special
    let (z0, p0) = zp(0);
    put_set(&mut lp, z0, p0, 1, 0);
    let sp_pts = [[0.008, 0.0, 0.0], [0.008 + 1e-15, 0.0, 0.0]];
    let sp_out: Vec<String> = sp_pts.iter().map(|l| hxs(&lp.point(*l))).collect();
    let _ = write!(
        j,
        ",\"special\":{{{},\"points\":{},\"out\":[{}]}}",
        setting_head(0, 1, z0, p0),
        hxss(&sp_pts),
        sp_out.join(",")
    );

    // corner (SPEC_L1_AMEND1 section 2, LG8): l_a = PI - d u_a at the sixteen points; z = 0.99, p = 0, mode 0, one image
    let cpts = corner_points();
    put_set(&mut lp, 0.99, [0.0; 3], 1, 0);
    let c_out: Vec<String> = cpts.iter().map(|l| hxs(&lp.point(*l))).collect();
    let mut sum_lp = Loop1::new();
    sum_lp.phase_product = false;
    let ph = |l: &Loop1| -> Vec<String> {
        cpts.iter()
            .map(|c| {
                let (q, ew) = l.photon(*c);
                format!("[{},{},{}]", hx(q), hx(ew.re), hx(ew.im))
            })
            .collect()
    };
    let _ = write!(
        j,
        ",\"corner\":{{{},\"points\":{},\"photon\":[{}],\"sum_form\":[{}],\"out\":[{}]}}",
        setting_head(0, 1, 0.99, [0.0; 3]),
        hxss(&cpts),
        ph(&lp).join(","),
        ph(&sum_lp).join(","),
        c_out.join(",")
    );

    // tests (modes 2 and 3)
    let mut tpts: Vec<[f64; 3]> = uni[..64].to_vec();
    tpts.extend_from_slice(&near[..64]);
    let tgrid = base_grid(1e-9, 1, 12);
    let tids = [0, 100, 2303];
    let mut any_capped = false;
    let mut tm = Vec::new();
    for mode in [2, 3] {
        put_set(&mut lp, 1.0, [0.01, 0.0, 0.0], 1, mode);
        let mut b = Vec::new();
        for l in &tpts {
            out_bytes(&lp.point(*l), &mut b);
        }
        put_grid(&mut lp, &tgrid);
        let bj = base_json(&mut lp, &tids, &mut any_capped);
        tm.push(format!(
            "{{{},\"digest\":{},\"base\":{}}}",
            setting_head(mode, 1, 1.0, [0.01, 0.0, 0.0]),
            hd(fnv_bytes(&b)),
            bj
        ));
    }
    let _ = write!(
        j,
        ",\"tests\":{{\"points\":{},\"grid\":{},\"ids\":{},\"modes\":[{}]}}",
        hxss(&tpts),
        gjson(&tgrid),
        idsjson(&tids),
        tm.join(",")
    );

    // base
    let bids = [0, 23, 24, 100, 575, 1000, 2303, 4607];
    let mut capped_base = false;
    let mut bs = Vec::new();
    for mode in [0, 1] {
        let (z, p) = zp(mode);
        put_set(&mut lp, z, p, 4, mode);
        put_grid(&mut lp, &tgrid);
        let bj = base_json(&mut lp, &bids, &mut capped_base);
        bs.push(format!("{{{},\"base\":{}}}", setting_head(mode, 4, z, p), bj));
    }
    let _ = write!(
        j,
        ",\"base\":{{\"grid\":{},\"ids\":{},\"settings\":[{}]}}",
        gjson(&tgrid),
        idsjson(&bids),
        bs.join(",")
    );

    // base2
    let runs: [(G, Vec<i32>); 2] = [
        (base_grid(1e-13, 1, 3), vec![575, 2303, 4607]),
        (base_grid(1e-9, 2, 2), vec![575, 2303]),
    ];
    let mut capped2 = false;
    let mut rj = Vec::new();
    for (g, ids) in runs.iter() {
        let mut bs = Vec::new();
        for mode in [0, 1] {
            let (z, p) = zp(mode);
            put_set(&mut lp, z, p, 4, mode);
            put_grid(&mut lp, g);
            let bj = base_json(&mut lp, ids, &mut capped2);
            bs.push(format!("{{{},\"base\":{}}}", setting_head(mode, 4, z, p), bj));
        }
        rj.push(format!("{{\"grid\":{},\"ids\":{},\"settings\":[{}]}}", gjson(g), idsjson(ids), bs.join(",")));
    }
    assert!(capped2, "no base2 entry has capped > 0: the depth bound is not exercised");
    let _ = write!(j, ",\"base2\":{{\"runs\":[{}]}}", rj.join(","));

    // refuse
    assert_eq!(lp.refusals(), 0, "an earlier script refused");
    let nan = f64::NAN;
    let mut calls = Vec::new();
    let mut set_call = |lp: &mut Loop1, z: f64, p0: f64, p1: f64, p2: f64, im: i32, mo: i32| {
        let r = lp.set(z, p0, p1, p2, im, mo);
        calls.push(format!(
            "{{\"op\":\"set\",\"args\":[{},{},{},{},{},{}],\"ret\":{},\"refusals\":{}}}",
            hx(z),
            hx(p0),
            hx(p1),
            hx(p2),
            im,
            mo,
            r,
            lp.refusals()
        ));
    };
    set_call(&mut lp, 0.0, 0.0, 0.0, 0.0, 1, 0);
    set_call(&mut lp, 1.5, 0.0, 0.0, 0.0, 1, 0);
    set_call(&mut lp, nan, 0.0, 0.0, 0.0, 1, 0);
    set_call(&mut lp, 0.5, 8.0, 0.0, 0.0, 1, 0);
    set_call(&mut lp, 0.5, 0.0, 0.0, 0.0, 3, 0);
    set_call(&mut lp, 0.5, 0.0, 0.0, 0.0, 1, 4);
    let mut grid_calls = Vec::new();
    let mut grid_call = |lp: &mut Loop1, t0: f64, t1: f64, ns: i32, tol: f64, mi: i32, ma: i32| {
        let r = lp.grid(t0, t1, ns, tol, mi, ma);
        grid_calls.push(format!(
            "{{\"op\":\"grid\",\"args\":[{},{},{},{},{},{}],\"ret\":{},\"refusals\":{}}}",
            hx(t0),
            hx(t1),
            ns,
            hx(tol),
            mi,
            ma,
            r,
            lp.refusals()
        ));
    };
    grid_call(&mut lp, 1.0, 0.0, 1, 1e-9, 1, 1);
    grid_call(&mut lp, -35.0, 0.0, 1, 1e-9, 1, 1);
    grid_call(&mut lp, 0.0, 1.0, 1, 0.0, 1, 1);
    grid_call(&mut lp, 0.0, 1.0, 1, nan, 1, 1);
    grid_call(&mut lp, 0.0, 1.0, 1, 1e-9, 3, 2);
    grid_call(&mut lp, 0.0, 1.0, 0, 1e-9, 1, 1);
    grid_call(&mut lp, 0.0, 1.0, 2, 1e-9, 1, 1);
    let mut base_calls = Vec::new();
    for id in [-1, 384] {
        let (_, r, _) = lp.base(id);
        base_calls.push(format!("{{\"op\":\"base\",\"args\":[{}],\"ret\":{},\"refusals\":{}}}", id, r, lp.refusals()));
    }
    calls.extend(grid_calls);
    calls.extend(base_calls);
    let _ = write!(j, ",\"refuse\":{{\"calls\":[{}],\"refusals\":{}}}", calls.join(","), lp.refusals());
    j.push_str("}\n");

    let jp = concat!(env!("CARGO_MANIFEST_DIR"), "/../../kernel/pinsl1.json");
    std::fs::write(jp, &j).expect("write pinsl1.json");

    // the table fragment
    let mut w = String::from(
        ";; generated by holon-kernel-ref examples/pinl1.rs: the constants of kernel/SPEC_L1.md section 7 (the f64 nearest each decimal)\n",
    );
    for (n, d) in CONSTANTS {
        let b = constant(n).to_bits();
        let e = ((b >> 52) & 0x7ff) as i64;
        assert!(e != 0 && e != 0x7ff, "a normal number");
        let hexf = format!("{}0x1.{:013x}p{}", if b >> 63 == 1 { "-" } else { "" }, b & 0x000f_ffff_ffff_ffff, e - 1023);
        let _ = writeln!(w, "(global $L1_{} f64 (f64.const {})) ;; {} bits 0x{:016x}", n, hexf, d, b);
    }
    let wp = concat!(env!("CARGO_MANIFEST_DIR"), "/../../kernel/src/b1_table_l1.wat");
    std::fs::write(wp, w).expect("write b1_table_l1.wat");
    println!("wrote {} ({} bytes) and {}", jp, j.len(), wp);
}

// ------------------------------------------------------------------ gates

fn finish(name: &str, ok: bool) {
    println!("{} {}", name, if ok { "PASS" } else { "FAIL" });
    if !ok {
        std::process::exit(1);
    }
}

fn pf(ok: bool) -> &'static str {
    if ok {
        "PASS"
    } else {
        "FAIL"
    }
}

fn threads() -> usize {
    std::env::var("LORENTZ3_THREADS").ok().and_then(|v| v.parse::<usize>().ok()).filter(|&t| t >= 1).unwrap_or(8)
}

/// The eight half-trace values of an instrument `M2` (SPEC mode 0).
fn half_traces(m: &[[(f64, f64); 2]; 2]) -> [f64; 8] {
    let (s00, s01, s10, s11) = (m[0][0], m[0][1], m[1][0], m[1][1]);
    let c0 = (0.5 * (s00.0 + s11.0), 0.5 * (s00.1 + s11.1));
    let c1 = (0.5 * (s10.0 + s01.0), 0.5 * (s10.1 + s01.1));
    // (0, -1) (a, b) = (b, -a); (0, 1) (a, b) = (-b, a)
    let c2 = (0.5 * (s10.1 + (-s01.1)), 0.5 * ((-s10.0) + s01.0));
    let c3 = (0.5 * (s00.0 - s11.0), 0.5 * (s00.1 - s11.1));
    [c0.0, c0.1, c1.0, c1.1, c2.0, c2.1, c3.0, c3.1]
}

/// The instrument's value at the wrapped `lw` for `(mode, images)`.
fn instrument(mode: i32, images: i32, z: f64, p: [f64; 3], lw: [f64; 3]) -> [f64; 8] {
    let list = frame_list();
    let shifts: Vec<[f64; 3]> = if images == 4 { image_shifts(2.0 * PI)[..4].to_vec() } else { vec![[0.0; 3]] };
    if mode == 0 {
        let s = sigma_point_img(&list, z, p, 1.0, lw, &shifts);
        let mut m = [[(0.0, 0.0); 2]; 2];
        for i in 0..2 {
            for j in 0..2 {
                m[i][j] = (s.m[i][j].re, s.m[i][j].im);
            }
        }
        half_traces(&m)
    } else {
        let (re, im) = sig_diff_point(&list, 0.01, 1.0, lw, &shifts);
        [re, im, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0]
    }
}

fn lg2() -> bool {
    let mut ok = true;
    // (a)
    let mut xs = trig_xs();
    xs.extend(special_args());
    let (mut ds, mut dc) = (0.0f64, 0.0f64);
    for &x in &xs {
        let (s, c) = sincos(x);
        ds = ds.max((s - x.sin()).abs());
        dc = dc.max((c - x.cos()).abs());
    }
    let pa = ds < 4e-16 && dc < 4e-16;
    ok &= pa;
    println!("LG2(a) trig vs platform over {} arguments: max|dsin| {:.3e}, max|dcos| {:.3e}, bar 4e-16 {}", xs.len(), ds, dc, pf(pa));
    // (b), (c)
    let (uni, near) = points();
    let mut lp = Loop1::new();
    for &(mode, images) in &[(0, 1), (0, 4), (1, 1), (1, 4)] {
        let (z, p) = zp(mode);
        put_set(&mut lp, z, p, images, mode);
        for (name, pts) in [("uniform", &uni), ("near", &near)] {
            let mut worst = 0.0f64;
            for l in pts.iter() {
                let lw = [wrap(l[0]), wrap(l[1]), wrap(l[2])];
                let r = lp.point(*l);
                let e = instrument(mode, images, z, p, lw);
                for n in 0..8 {
                    let d = (r[n] - e[n]).abs() / e[n].abs().max(1.0);
                    if d.is_nan() {
                        worst = f64::NAN;
                    } else if !worst.is_nan() && d > worst {
                        worst = d;
                    }
                }
            }
            if name == "uniform" {
                let pb = worst <= 1e-10;
                ok &= pb;
                println!("LG2(b) mode {} images {} {} points: max |diff|/max(1,|value|) {:.3e}, bar 1e-10 {}", mode, images, name, worst, pf(pb));
            } else {
                println!("LG2(c) mode {} images {} {} points: max |diff|/max(1,|value|) {:.3e} (reported, no bar)", mode, images, name, worst);
            }
        }
    }
    ok
}

/// Sum of `OUT` over every base box in id order (threads each with its own clone), plus the box and capped counts.
fn sum_boxes(lp: &Loop1) -> ([f64; 8], i64, i64) {
    let nb = 192 * lp.nslab;
    let th = threads();
    let next = AtomicI32::new(0);
    let parts: Vec<Vec<(i32, [f64; 8], i64, i64)>> = std::thread::scope(|s| {
        let hs: Vec<_> = (0..th)
            .map(|_| {
                let mut l = lp.clone();
                let next = &next;
                s.spawn(move || {
                    let mut v = Vec::new();
                    loop {
                        let id = next.fetch_add(1, Ordering::SeqCst);
                        if id >= nb {
                            break;
                        }
                        let (o, b, c) = l.base(id);
                        v.push((id, o, b, c));
                    }
                    v
                })
            })
            .collect();
        hs.into_iter().map(|h| h.join().expect("a worker panicked")).collect()
    });
    let mut slots: Vec<Option<([f64; 8], i64, i64)>> = vec![None; nb as usize];
    for part in parts {
        for (id, o, b, c) in part {
            slots[id as usize] = Some((o, b, c));
        }
    }
    let mut tot = [0.0f64; 8];
    let (mut boxes, mut capped) = (0i64, 0i64);
    for sl in slots {
        let (o, b, c) = sl.expect("every id was run");
        for n in 0..8 {
            tot[n] = tot[n] + o[n];
        }
        boxes += b;
        capped += c;
    }
    (tot, boxes, capped)
}

const MU_A: f64 = 0.025;

fn grid_a(lp: &mut Loop1, mind: i32) {
    let t0 = (1e-8 * MU_A).ln();
    let t1 = FRAC_PI_2.ln();
    let tw3 = (2.0 * PI).powi(3);
    let tol = (3e-6 * tw3) / (192.0 * 23.0);
    assert_eq!(lp.grid(t0, t1, 23, tol, mind, 24), 1);
}

/// `A(mu = 0.025)` through the referee; the box count includes the floor `192 nslab` the instrument counts.
fn big_a(images: i32, mind: i32) -> (f64, i64, i64) {
    let mut lp = Loop1::new();
    let z = exp_k(-MU_A);
    put_set(&mut lp, z, [0.0; 3], images, 1);
    grid_a(&mut lp, mind);
    let (tot, boxes, capped) = sum_boxes(&lp);
    let d = tot[0] * (1.0 / (8.0 * PI.powi(3)));
    (-d / (z - 1.0), boxes + 192 * 23, capped)
}

fn lg3() -> bool {
    let mut ok = true;
    for (images, want) in [(4, 0.15623363692), (1, 0.17846153937)] {
        let (a, boxes, capped) = big_a(images, 3);
        let p = (a - want).abs() < 1e-6;
        ok &= p;
        println!("LG3 A({}) images {}: {:.12} want {:.11} |diff| {:.3e} bar 1e-6 {} (boxes {} with the floor, capped {})", MU_A, images, a, want, (a - want).abs(), pf(p), boxes, capped);
    }
    // B_0
    let z = exp_k(-0.6 * MU_A);
    let mut c1 = Vec::new();
    let mut v0 = 0.0;
    for sgn in [1.0f64, -1.0] {
        let mut lp = Loop1::new();
        put_set(&mut lp, z, [sgn * (0.8 * MU_A), 0.0, 0.0], 4, 0);
        grid_a(&mut lp, 3);
        if sgn > 0.0 {
            v0 = lp.v0_up();
        }
        let (tot, _, _) = sum_boxes(&lp);
        let f = 1.0 / (8.0 * PI.powi(3));
        c1.push((tot[2] * f, tot[3] * f));
    }
    let dre = c1[0].0 - c1[1].0;
    let dim = c1[0].1 - c1[1].1;
    // i (a, b) = (-b, a), times the real 0.5 / v_0
    let k = 0.5 / v0;
    let b0 = ((-dim) * k, dre * k);
    let want = 0.0855141933;
    let p = (b0.0 - want).abs() < 1e-6;
    ok &= p;
    println!("LG3 B_0({}): re {:.10} im {:.3e} want re {:.10} |diff| {:.3e} bar 1e-6 {} (v_0 {:.6e})", MU_A, b0.0, b0.1, want, (b0.0 - want).abs(), pf(p), v0);
    ok
}

fn lg6() -> bool {
    let (a3, b3, c3) = big_a(4, 3);
    let (a1, b1, c1) = big_a(4, 1);
    println!("LG6 A({}) mind 3: {:.12} boxes {} (with the floor) capped {}", MU_A, a3, b3, c3);
    println!("LG6 A({}) mind 1: {:.12} boxes {} (with the floor) capped {}", MU_A, a1, b1, c1);
    println!("LG6 distance mind 1 from mind 3: {:.3e} (reported, no bar); the floor is {} boxes", (a1 - a3).abs(), 585 * 192 * 23);
    true
}

// ---- LG7: exact integrals by a quadrature of the gate's own

fn gauss_legendre(n: usize) -> (Vec<f64>, Vec<f64>) {
    let mut xs = vec![0.0; n];
    let mut ws = vec![0.0; n];
    for i in 0..n {
        let mut x = (PI * (i as f64 + 0.75) / (n as f64 + 0.5)).cos();
        let mut dp = 1.0;
        for _ in 0..100 {
            let (mut p0, mut p1) = (1.0f64, x);
            for k in 2..=n {
                let kf = k as f64;
                let p2 = ((2.0 * kf - 1.0) * x * p1 - (kf - 1.0) * p0) / kf;
                p0 = p1;
                p1 = p2;
            }
            dp = n as f64 * (x * p1 - p0) / (x * x - 1.0);
            let dx = p1 / dp;
            x -= dx;
            if dx.abs() < 1e-16 {
                break;
            }
        }
        let (mut p0, mut p1) = (1.0f64, x);
        for k in 2..=n {
            let kf = k as f64;
            let p2 = ((2.0 * kf - 1.0) * x * p1 - (kf - 1.0) * p0) / kf;
            p0 = p1;
            p1 = p2;
        }
        dp = n as f64 * (x * p1 - p0) / (x * x - 1.0);
        xs[i] = x;
        ws[i] = 2.0 / ((1.0 - x * x) * dp * dp);
    }
    (xs, ws)
}

/// `e^(-x) I_0(x)` for `x >= 0`: the power series up to 30, the asymptotic expansion beyond.
fn i0e(x: f64) -> f64 {
    if x <= 30.0 {
        let q = x * x / 4.0;
        let mut term = 1.0f64;
        let mut sum = 1.0f64;
        let mut k = 1.0f64;
        loop {
            term *= q / (k * k);
            sum += term;
            if term < 1e-18 * sum {
                break;
            }
            k += 1.0;
        }
        sum * (-x).exp()
    } else {
        let mut term = 1.0f64;
        let mut sum = 1.0f64;
        for k in 1..80 {
            let kf = k as f64;
            let nt = term * ((2.0 * kf - 1.0) * (2.0 * kf - 1.0)) / (kf * 8.0 * x);
            if nt.abs() >= term.abs() {
                break;
            }
            term = nt;
            sum += term;
            if term.abs() < 1e-18 {
                break;
            }
        }
        sum / (2.0 * PI * x).sqrt()
    }
}

/// `(I_1(m), I_2(m))` by Gauss-Legendre panels in `u = ln t`.
fn exact_i(m: f64) -> (f64, f64) {
    let (gx, gw) = gauss_legendre(16);
    let m2 = m * m;
    let umax = (80.0 / m2).ln();
    let (mut s1, mut s2) = (0.0f64, 0.0f64);
    let mut a = -40.0f64;
    let width = 0.5;
    while a < umax {
        let b = (a + width).min(umax);
        let (mid, half) = (0.5 * (a + b), 0.5 * (b - a));
        for i in 0..16 {
            let u = mid + half * gx[i];
            let t = u.exp();
            let b0 = i0e(0.5 * t);
            let f3 = (b0 * b0) * b0;
            let base = f3 * (-m2 * t).exp() * t * half * gw[i];
            s1 += base;
            s2 += base * t.sqrt();
        }
        a = b;
    }
    (s1, s2 * (2.0 / PI.sqrt()))
}

fn slope(xs: &[f64], ys: &[f64]) -> f64 {
    let n = xs.len() as f64;
    let mx = xs.iter().sum::<f64>() / n;
    let my = ys.iter().sum::<f64>() / n;
    let num: f64 = xs.iter().zip(ys).map(|(x, y)| (x - mx) * (y - my)).sum();
    let den: f64 = xs.iter().map(|x| (x - mx) * (x - mx)).sum();
    num / den
}

fn lg7() -> bool {
    let mut ok = true;
    let (e1, e2) = exact_i(0.2);
    let (w1, w2) = (0.8783915161335, 1.0558987130376);
    let pc = (e1 - w1).abs() < 1e-10 && (e2 - w2).abs() < 1e-10;
    ok &= pc;
    println!("LG7 quadrature check at m = 0.2: I_1 {:.13} (known {:.13}, diff {:.2e}), I_2 {:.13} (known {:.13}, diff {:.2e}), bar 1e-10 {}", e1, w1, (e1 - w1).abs(), e2, w2, (e2 - w2).abs(), pf(pc));
    let tw3 = (2.0 * PI).powi(3);
    let mut ex = Vec::new();
    let mut lnv = Vec::new();
    for k in 0..10 {
        let m = 0.2 / 2f64.powi(k);
        ex.push(exact_i(m));
        lnv.push((1.0 / m).ln());
    }
    for mind in [3, 1] {
        let mut comp2 = Vec::new();
        for k in 0..10usize {
            let m = 0.2 / 2f64.powi(k as i32);
            let rmin = 1e-8 * m;
            let t0 = rmin.ln();
            let t1 = FRAC_PI_2.ln();
            let nslab = (t1 - t0).ceil() as i32;
            let tol = (1e-8 * tw3) / (192.0 * nslab as f64);
            for mode in [2, 3] {
                let mut lp = Loop1::new();
                put_set(&mut lp, 1.0, [m, 0.0, 0.0], 1, mode);
                assert_eq!(lp.grid(t0, t1, nslab, tol, mind, 24), 1);
                let (tot, boxes, capped) = sum_boxes(&lp);
                let v = tot[0] / tw3;
                let e = if mode == 2 { ex[k].0 } else { ex[k].1 };
                let p = (v - e).abs() < 1e-6;
                ok &= p;
                println!(
                    "LG7 mind {} k {} m {:.6e} mode {} (I_{}): computed {:.12} exact {:.12} error {:.3e} bar 1e-6 {} (boxes {}, capped {})",
                    mind, k, m, mode, mode - 1, v, e, (v - e).abs(), pf(p), boxes, capped
                );
                if mode == 3 {
                    comp2.push(v);
                }
            }
        }
        let ex2: Vec<f64> = ex.iter().map(|e| e.1).collect();
        println!(
            "LG7 mind {} slope of I_2 against ln(1/m) over k = 5..9: computed {:.6}, exact {:.6}, asymptote 4/pi^2 {:.6}",
            mind,
            slope(&lnv[5..], &comp2[5..]),
            slope(&lnv[5..], &ex2[5..]),
            4.0 / (PI * PI)
        );
    }
    ok
}

fn main() {
    match std::env::args().nth(1).as_deref() {
        None => write_pins(),
        Some("LG2") => finish("LG2", lg2()),
        Some("LG3") => finish("LG3", lg3()),
        Some("LG6") => finish("LG6", lg6()),
        Some("LG7") => finish("LG7", lg7()),
        Some(o) => panic!("unknown argument {} (none, LG2, LG3, LG6 or LG7)", o),
    }
}
