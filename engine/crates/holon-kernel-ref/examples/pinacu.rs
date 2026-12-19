//! The pin writer and referee-side gate of kernel tier A1 (`kernel/SPEC_A1.md`, section 9).
//!
//! With no argument: writes `engine/kernel/wip/kernel-d1/ba_table_acu.wat` (the generated level tables, `acuity::table_fragment`) and
//! `engine/kernel/pinsacu.json` (the shape is in `kernel/PINSACU_SHAPE.md`). With `AG0`: regenerates the fragment in memory,
//! compares it with the file on disk byte for byte, checks each `s` and `T` against libm within relative 2^-49, and checks
//! `hull_shortfall <= s` for every class and level; prints one line per check then `AG0 PASS` or `FAIL` (exit 1).
//!
//! Script (i) is every existing draw script of `DRAW_ABI.md` section 6, replayed through `pindraw.rs`'s own `run_scripts`
//! (included as a module); after each call that pins marks, `acuity_apply` runs under three cameras at eps 0.5, 1.0, 2.0 and
//! `cull` 1 and 0. Script (iii) is the synthetic vectors. Script (ii), the story scenes, needs the ladder's scene dump and is
//! pinned from `holon-draw-ladder` (a dev-dependency): `"story"`, `"margins"`.

use holon_draw::Camera;
use holon_kernel_ref::acuity::*;
use holon_kernel_ref::draw::*;
use std::fmt::Write as _;

#[path = "pindraw.rs"]
#[allow(dead_code, unused_imports)]
mod pindraw;

const EPS_LIST: [f64; 3] = [0.5, 1.0, 2.0];

fn hd(x: u64) -> String {
    format!("\"0x{:016x}\"", x)
}
fn hf(x: f64) -> String {
    format!("\"0x{:016x}\"", x.to_bits())
}
fn hex(b: &[u8]) -> String {
    let mut s = String::with_capacity(b.len() * 2);
    for v in b {
        let _ = write!(s, "{:02x}", v);
    }
    s
}

/// One `acuity_apply` result as a JSON object. With `full`, the rows and the output bytes are included.
fn apply_json(cam: &AcuCam, b: &Built, full: bool) -> String {
    match acuity_apply(cam, &b.rows, &b.bytes) {
        Err(st) => {
            let mut s = format!(
                "{{\"status\":{},\"emitted\":0,\"rows_out\":0,\"digest\":{},\"cert\":\"{}\",\"acutab_fnv\":{},\"bytes_fnv\":{}",
                st,
                hd(BASIS),
                hex(&refusal_cert(st)),
                hd(BASIS),
                hd(BASIS)
            );
            if full {
                s.push_str(",\"rows\":[],\"bytes\":\"\"");
            }
            s.push('}');
            s
        }
        Ok(f) => {
            let mut s = format!(
                "{{\"status\":0,\"emitted\":{},\"rows_out\":{},\"digest\":{},\"cert\":\"{}\",\"acutab_fnv\":{},\"bytes_fnv\":{}",
                f.emitted(),
                f.rows.len(),
                hd(acuity_digest(&f)),
                hex(&f.cert),
                hd(fnv(&f.rows_bytes())),
                hd(fnv(&f.bytes))
            );
            if full {
                let rows: Vec<String> = f
                    .rows
                    .iter()
                    .map(|r| format!("[{},{},{},0,0,{},{},{},{}]", hd(r.tile), r.first, r.count, r.kind, r.pinned, r.coarse, r.level))
                    .collect();
                let _ = write!(s, ",\"rows\":[{}],\"bytes\":\"{}\"", rows.join(","), hex(&f.bytes));
            }
            s.push('}');
            s
        }
    }
}

fn ag4_json(cam: &AcuCam, b: &Built) -> String {
    match ag4_report(cam, &b.rows, &b.bytes) {
        Ok(r) => {
            let idx: Vec<String> = r.over_idx.iter().map(|i| i.to_string()).collect();
            format!("{{\"levelled\":{},\"all_within\":{},\"n_over\":{},\"over_idx\":[{}]}}", r.levelled, r.all_within, r.n_over, idx.join(","))
        }
        Err(_) => "null".to_string(),
    }
}

fn ag5_json(cam: &AcuCam, b: &Built) -> String {
    match ag5_report(cam, &b.rows, &b.bytes) {
        Ok(r) => format!("{{\"culled_fnv\":{},\"worst\":{},\"bound_worst\":{},\"kept_inside\":{}}}", hd(r.culled_fnv), hf(r.worst), hf(r.bound_worst), r.kept_inside),
        Err(_) => "null".to_string(),
    }
}

fn band_json(cam: &AcuCam, b: &Built) -> String {
    match band_idx(cam, &b.rows, &b.bytes) {
        Ok(v) => format!("[{}]", v.iter().map(|i| i.to_string()).collect::<Vec<_>>().join(",")),
        Err(_) => "[]".to_string(),
    }
}

// ---- script (i): the draw scripts -------------------------------------------------------------------------------------

/// Centre and radius (half the diagonal of the box of the finite `pos` values; 1.0 for an empty or degenerate box).
fn bbox(src: &[u8]) -> ([f64; 3], f64) {
    let mut lo = [f64::INFINITY; 3];
    let mut hi = [f64::NEG_INFINITY; 3];
    let mut any = false;
    for r in src.chunks_exact(RECORD) {
        let p: Vec<f64> = (0..3).map(|j| f32::from_le_bytes([r[4 * j], r[4 * j + 1], r[4 * j + 2], r[4 * j + 3]]) as f64).collect();
        if p.iter().all(|x| x.is_finite()) {
            any = true;
            for j in 0..3 {
                if p[j] < lo[j] {
                    lo[j] = p[j];
                }
                if p[j] > hi[j] {
                    hi[j] = p[j];
                }
            }
        }
    }
    if !any {
        return ([0.0; 3], 1.0);
    }
    let c = [0.5 * (lo[0] + hi[0]), 0.5 * (lo[1] + hi[1]), 0.5 * (lo[2] + hi[2])];
    let d = [hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]];
    let r = 0.5 * ((d[0] * d[0] + d[1] * d[1]) + d[2] * d[2]).sqrt();
    (c, if r > 0.0 { r } else { 1.0 })
}

/// The three cameras of script (i): `dist` = 3 R, 0.3 R, 12 R.
fn script_cams(src: &[u8], tile: u64) -> ([f64; 3], f64, Vec<(f64, AcuCam)>) {
    let (c, r) = bbox(src);
    let mut v = Vec::new();
    for mult in [3.0, 0.3, 12.0] {
        let dist = mult * r;
        let cam = Camera::orbit(c, 0.4, 0.3, dist, 0.8, 1280.0, 800.0);
        v.push((dist, AcuCam::from_camera(&cam, dist * 0.02, 1.0, 1.5, 1, &[(tile, [0.0; 3])])));
    }
    (c, r, v)
}

#[derive(Default)]
struct AcuSink {
    scripts: Vec<String>,
    cur: Option<(String, String, u64, Vec<String>)>,
    applies: u64,
    refused: u64,
}

impl pindraw::Sink for AcuSink {
    fn begin(&mut self, name: &str, tier: &str, tile: u64) {
        self.cur = Some((name.to_string(), tier.to_string(), tile, Vec::new()));
    }
    fn call(&mut self, c: &pindraw::Call) {
        let tile = self.cur.as_ref().expect("call outside a script").2;
        let (centre, r, cams) = script_cams(c.src, tile);
        let mut cj = Vec::new();
        for (dist, cam) in &cams {
            let mut runs = Vec::new();
            let ag5s: Vec<String> = [1, 0]
                .iter()
                .map(|&cull| {
                    let mut k = cam.clone();
                    k.cull = cull;
                    ag5_json(&k, c.built)
                })
                .collect();
            for &eps in &EPS_LIST {
                for (ci, cull) in [1, 0].into_iter().enumerate() {
                    let mut k = cam.clone();
                    k.eps_px = eps;
                    k.cull = cull;
                    let a = apply_json(&k, c.built, false);
                    self.applies += 1;
                    if !a.contains("\"status\":0") {
                        self.refused += 1;
                    }
                    runs.push(format!("{{\"eps\":{},\"cull\":{},\"a\":{},\"ag4\":{},\"ag5\":{}}}", hf(eps), cull, a, ag4_json(&k, c.built), ag5s[ci]));
                }
            }
            cj.push(format!("{{\"dist\":{},\"block\":\"{}\",\"runs\":[{}]}}", hf(*dist), hex(&cam.block()), runs.join(",")));
        }
        let j = format!(
            "{{\"label\":\"{}\",\"n\":{},\"coarse\":{},\"count\":{},\"centre\":[{},{},{}],\"radius\":{},\"cams\":[{}]}}",
            c.label,
            c.n,
            c.coarse as u8,
            c.built.count,
            hf(centre[0]),
            hf(centre[1]),
            hf(centre[2]),
            hf(r),
            cj.join(",")
        );
        self.cur.as_mut().unwrap().3.push(j);
    }
    fn end(&mut self) {
        let (name, tier, tile, calls) = self.cur.take().expect("end outside a script");
        self.scripts.push(format!("{{\"name\":\"{}\",\"tier\":\"{}\",\"tile\":{},\"calls\":[{}]}}", name, tier, hd(tile), calls.join(",")));
    }
}

// ---- script (iii): the synthetic vectors -------------------------------------------------------------------------------

type Rec = [u8; RECORD];

fn rec(kind: u8, pos: [f32; 3], size: [f32; 3], aux: [f32; 3], tag: u32, variant: u8) -> Rec {
    let mut r = [0u8; RECORD];
    for (i, v) in pos.iter().chain(size.iter()).chain(aux.iter()).enumerate() {
        r[4 * i..4 * i + 4].copy_from_slice(&v.to_le_bytes());
    }
    r[40..44].copy_from_slice(&[255, 255, 255, 255]);
    r[44..48].copy_from_slice(&tag.to_le_bytes());
    r[48] = kind;
    r[51] = variant;
    r
}

struct Synth {
    name: String,
    cam: AcuCam,
    recs: Vec<Rec>,
}

fn ortho(scale: f64, eps: f64, margin: f64, origin: [f64; 3]) -> AcuCam {
    let c = Camera::map([0.0; 3], scale, 1280.0, 800.0);
    AcuCam::from_camera(&c, 1.0, eps, margin, 1, &[(TILE_A, origin)])
}

fn next_up(x: f64) -> f64 {
    f64::from_bits(x.to_bits() + 1)
}
fn next_down(x: f64) -> f64 {
    f64::from_bits(x.to_bits() - 1)
}

/// The level of one mark under `cam` (a `Keep` verdict's level).
fn level_of(cam: &AcuCam, kind: u8, r: &Rec) -> u8 {
    let fc = frame_consts(cam).expect("frame");
    match mark_verdict(cam, &fc, kind, cam.origin_of(TILE_A), r) {
        Verdict::Keep { level, .. } => level,
        _ => 255,
    }
}

/// The smallest orthographic `scale` at which the arc `r` is above level `l` (bisection on the f64 bit pattern; the level is
/// non-decreasing in `scale`).
fn arc_flip_scale(eps: f64, kind: u8, r: &Rec, l: u8) -> f64 {
    let mut lo = 1.0e-3f64.to_bits();
    let mut hi = 1.0e7f64.to_bits();
    while hi - lo > 1 {
        let mid = lo + (hi - lo) / 2;
        let cam = ortho(f64::from_bits(mid), eps, 1.5, [0.0; 3]);
        if level_of(&cam, kind, r) > l {
            hi = mid;
        } else {
            lo = mid;
        }
    }
    f64::from_bits(hi)
}

fn plane_touch(k: usize, c: f64, label: &str, eps: f64) -> Synth {
    // an orthographic sphere of radius 2 at the tile origin; the f64 origin is solved so that the plane value v = s_k + t is
    // `c * 2^-20 * (u3 + u_ax)`
    let scale = 1.0;
    let (sx, sy) = (2.0 * scale / 1280.0, 2.0 * scale / 800.0);
    let b = 2.0f64;
    let mpx = (2.0 * 1.5) / 800.0;
    let (sa, left) = match k {
        1 => (sx, true),
        2 => (sx, false),
        3 => (sy, true),
        _ => (sy, false),
    };
    let mut o = 0.0f64;
    for _ in 0..4 {
        let ua = 1.0 + (sa * o).abs();
        let delta = c * (2.0f64.powi(-20) * ua);
        o = if left { (delta - 1.0 - b * sa - mpx) / sa } else { (1.0 + b * sa + mpx - delta) / sa };
    }
    let origin = if k <= 2 { [o, 0.0, 0.0] } else { [0.0, o, 0.0] };
    Synth { name: format!("touch.{}.{}.eps{}", label, c, eps), cam: ortho(scale, eps, 1.5, origin), recs: vec![rec(7, [0.0; 3], [2.0; 3], [0.0; 3], 0, 0)] }
}

fn synthetic(eps: f64) -> Vec<Synth> {
    let mut v: Vec<Synth> = Vec::new();
    let tag = |s: &str| format!("{}.eps{}", s, eps);
    let t = tables();
    // (a) level boundaries, every class: G = T eps and its f64 neighbours (G = 2 scale under the orthographic camera)
    let reps: [(usize, u8, Rec); 4] = [
        (0, 8, rec(8, [0.0; 3], [1.0; 3], [1.0, 0.0, 0.0], 0, 0)),
        (1, 7, rec(7, [0.0; 3], [1.0; 3], [0.0; 3], 0, 0)),
        (2, 4, rec(4, [0.0; 3], [1.0; 3], [0.0; 3], 0, 0)),
        (3, 2, rec(2, [0.0; 3], [2.0, 0.0, 0.0], [1.0, 0.0, 0.0], 0, 2)),
    ];
    for (cls, _kind, r) in reps.iter() {
        for l in 0..3usize {
            let scale = (t.t[*cls][l] * eps) / 2.0;
            for (nm, s) in [("lo", next_down(scale)), ("at", scale), ("hi", next_up(scale))] {
                v.push(Synth { name: tag(&format!("boundary.c{}.L{}.{}", cls, l, nm)), cam: ortho(s, eps, 1.5, [0.0; 3]), recs: vec![*r] });
            }
        }
        // above the finest level
        let s3 = (t.t[*cls][3] * eps) / 2.0;
        for (nm, s) in [("lo", next_down(s3)), ("at", s3), ("hi", next_up(s3)), ("far", s3 * 4.0)] {
            v.push(Synth { name: tag(&format!("boundary.c{}.L3.{}", cls, nm)), cam: ortho(s, eps, 1.5, [0.0; 3]), recs: vec![*r] });
        }
    }
    // (b) the arc's e_L = eps boundary, flat and round-ended; a high-lift arc
    for (vn, variant) in [("flat", 0u8), ("round", 2u8)] {
        let r = rec(3, [0.0; 3], [2.0, 0.75, 0.0], [4.0, 0.0, 0.0], 0, variant);
        for l in 0..3u8 {
            let f = arc_flip_scale(eps, 3, &r, l);
            for (nm, s) in [("lo", next_down(f)), ("at", f), ("hi", next_up(f))] {
                v.push(Synth { name: tag(&format!("arcflip.{}.L{}.{}", vn, l, nm)), cam: ortho(s, eps, 1.5, [0.0; 3]), recs: vec![r] });
            }
        }
    }
    v.push(Synth { name: tag("arc.highlift"), cam: ortho(4.0, eps, 1.5, [0.0; 3]), recs: vec![rec(3, [0.0; 3], [2.0, 50.0, 10.0], [40.0, 0.0, 0.0], 0, 0)] });
    v.push(Synth { name: tag("line.roundended"), cam: ortho(8.0, eps, 1.5, [0.0; 3]), recs: vec![rec(2, [0.0; 3], [20.0, 0.0, 0.0], [30.0, 0.0, 0.0], 0, 2)] });
    v.push(Synth { name: tag("line.flush"), cam: ortho(8.0, eps, 1.5, [0.0; 3]), recs: vec![rec(2, [0.0; 3], [20.0, 0.0, 0.0], [30.0, 0.0, 0.0], 0, 0)] });
    // (c) perspective vectors on an orbit camera about the origin, dist 100, wnear = 2
    let (yaw, pitch, dist) = (0.4f64, 0.3f64, 100.0f64);
    let cam = Camera::orbit([0.0; 3], yaw, pitch, dist, 0.8, 1280.0, 800.0);
    let ac = |c: &Camera, cull: i32| AcuCam::from_camera(c, dist * 0.02, eps, 1.5, cull, &[(TILE_A, [0.0; 3])]);
    let e = [pitch.cos() * yaw.cos(), pitch.cos() * yaw.sin(), pitch.sin()];
    // a long rod whose near end is 5 units from the eye and whose centre is far
    let toward = [(95.0 * e[0]) as f32, (95.0 * e[1]) as f32, (95.0 * e[2]) as f32];
    v.push(Synth { name: tag("rod.long.near-end"), cam: ac(&cam, 1), recs: vec![rec(8, [0.0; 3], [0.5, 0.5, 0.5], toward, 0, 0)] });
    // a sphere whose centre is 3 units behind the eye and whose bound reaches in front of it
    let behind = [((dist + 3.0) * e[0]) as f32, ((dist + 3.0) * e[1]) as f32, ((dist + 3.0) * e[2]) as f32];
    v.push(Synth { name: tag("sphere.behind-eye.reaching"), cam: ac(&cam, 1), recs: vec![rec(7, behind, [10.0; 3], [0.0; 3], 0, 0)] });
    // a sphere wholly behind the eye (culled BEHIND), and a tagged copy (kept, outside)
    let far_behind = [((dist + 60.0) * e[0]) as f32, ((dist + 60.0) * e[1]) as f32, ((dist + 60.0) * e[2]) as f32];
    v.push(Synth { name: tag("sphere.behind-eye.wholly"), cam: ac(&cam, 1), recs: vec![rec(7, far_behind, [1.0; 3], [0.0; 3], 0, 0)] });
    v.push(Synth { name: tag("sphere.behind-eye.tagged"), cam: ac(&cam, 1), recs: vec![rec(7, far_behind, [1.0; 3], [0.0; 3], 9, 0)] });
    // a tall oriented box whose base is below the bottom edge and whose top is in view (orthographic, z along +y)
    v.push(Synth { name: tag("box.tall.base-below"), cam: ortho(1.0, eps, 1.5, [0.0; 3]), recs: vec![rec(5, [0.0, -440.0, 0.0], [1.0, 1.0, 50.0], [0.0, 1.0, 0.0], 0, 8)] });
    v.push(Synth { name: tag("box.tall.centred-size"), cam: ortho(1.0, eps, 1.5, [0.0; 3]), recs: vec![rec(5, [0.0, -440.0, 0.0], [1.0, 1.0, 10.0], [0.0, 1.0, 0.0], 0, 8)] });
    // plane touches on both sides of the guard
    for (k, lab) in [(1usize, "left"), (2, "right"), (3, "bottom"), (4, "top")] {
        for c in [-2.0f64, -1.01, -0.99, -0.5, 0.0, 0.5, 0.99, 1.01, 2.0] {
            v.push(plane_touch(k, c, lab, eps));
        }
    }
    // a tagged mark outside, with cull 1 and 0
    v.push(Synth { name: tag("tagged.outside"), cam: ortho(1.0, eps, 1.5, [0.0; 3]), recs: vec![rec(7, [1.0e6, 0.0, 0.0], [100.0; 3], [0.0; 3], 5, 0), rec(7, [1.0e6, 0.0, 0.0], [100.0; 3], [0.0; 3], 0, 0)] });
    let mut nc = ortho(1.0, eps, 1.5, [0.0; 3]);
    nc.cull = 0;
    v.push(Synth { name: tag("nocull.outside"), cam: nc, recs: vec![rec(7, [1.0e6, 0.0, 0.0], [100.0; 3], [0.0; 3], 0, 0), rec(7, [0.0; 3], [100.0; 3], [0.0; 3], 0, 0)] });
    // a width-0 line just outside the left edge: kept at margin_px 4, culled at 0
    for (m, lab) in [(4.0f64, "m4"), (0.0, "m0")] {
        v.push(Synth { name: tag(&format!("line.width0.outside.{}", lab)), cam: ortho(1.0, eps, m, [0.0; 3]), recs: vec![rec(2, [-643.0, 0.0, 0.0], [0.0; 3], [-643.0, 0.0, 0.0], 0, 0)] });
    }
    // a record with a NaN, and one with an infinity
    v.push(Synth { name: tag("nonfinite"), cam: ortho(1.0, eps, 1.5, [0.0; 3]), recs: vec![rec(7, [f32::NAN, 0.0, 0.0], [10.0; 3], [0.0; 3], 0, 0), rec(7, [0.0; 3], [10.0; 3], [0.0; 3], 0, 0), rec(8, [0.0; 3], [f32::INFINITY, 1.0, 1.0], [1.0, 0.0, 0.0], 3, 0)] });
    // one mark of each kind, and glyph shapes, under a perspective camera
    let mc = Camera::orbit([4.0, 0.0, 0.0], 0.4, 0.3, 30.0, 0.8, 1280.0, 800.0);
    let mixed = vec![
        rec(1, [0.0; 3], [4.0, 3.0, 0.0], [0.0; 3], 0, 0),
        rec(2, [0.0; 3], [0.2, 0.0, 0.0], [8.0, 0.0, 3.0], 0, 0),
        rec(3, [0.0; 3], [0.2, 1.0, 0.5], [8.0, 0.0, 0.0], 0, 2),
        rec(4, [1.0, 1.0, 0.0], [2.0, 0.0, 0.0], [0.0; 3], 0, 0),
        rec(5, [2.0, 0.0, 0.0], [1.0, 1.0, 3.0], [0.0; 3], 0, 0),
        rec(6, [3.0, 0.0, 0.0], [2.0, 2.0, 2.0], [0.0; 3], 0, 3),
        rec(7, [4.0, 0.0, 0.0], [1.5, 1.5, 1.5], [0.0; 3], 4, 0),
        rec(8, [5.0, 0.0, 0.0], [0.3, 0.0, 0.0], [5.0, 4.0, 2.0], 0, 0),
        rec(9, [6.0, 0.0, 0.0], [2.0, 2.0, 0.0], [0.0; 3], 0, 0),
        rec(10, [7.0, 0.0, 0.0], [0.8, 0.0, 0.0], [0.0; 3], 0, 0),
        rec(10, [8.0, 0.0, 0.0], [0.8, 0.0, 0.0], [0.0; 3], 0, 1),
    ];
    v.push(Synth { name: tag("mixed.kinds.cull1"), cam: AcuCam::from_camera(&mc, 0.6, eps, 1.5, 1, &[(TILE_A, [0.0; 3])]), recs: mixed.clone() });
    v.push(Synth { name: tag("mixed.kinds.cull0"), cam: AcuCam::from_camera(&mc, 0.6, eps, 1.5, 0, &[(TILE_A, [0.0; 3])]), recs: mixed });
    v
}

/// AG9: the refused blocks. Each is a mutation of a good orthographic block and one sphere.
fn refusals() -> Vec<Synth> {
    let good = ortho(1.0, 1.0, 1.5, [0.0; 3]);
    let r = vec![rec(7, [0.0; 3], [10.0; 3], [0.0; 3], 0, 0)];
    let mut v = Vec::new();
    let mut add = |name: &str, f: &dyn Fn(&mut AcuCam)| {
        let mut c = good.clone();
        f(&mut c);
        v.push(Synth { name: format!("refuse.{}", name), cam: c, recs: r.clone() });
    };
    add("enable0", &|c| c.enable = 0);
    add("ntile5", &|c| c.tiles = vec![(TILE_A, [0.0; 3]); 5]);
    add("nan_m", &|c| c.m[0] = f64::NAN);
    add("scale0", &|c| c.scale = 0.0);
    add("eps_neg", &|c| c.eps_px = -1.0);
    add("wnear0", &|c| c.wnear = 0.0);
    add("wf_nonpos", &|c| c.m[15] = -1.0);
    add("zero_normal", &|c| c.m[10] = 0.0);
    add("margin_neg", &|c| c.margin_px = -1.0);
    add("cull2", &|c| c.cull = 2);
    v
}

fn synth_json(s: &Synth, eps: f64) -> String {
    let src: Vec<u8> = s.recs.iter().flat_map(|r| r.iter().copied()).collect();
    let mut d = Draw::new();
    let b = d.build(&[TileIn { tile: TILE_A, coarse: false, marks: &src }]);
    let recs: Vec<String> = s.recs.iter().map(|r| format!("\"{}\"", hex(r))).collect();
    format!(
        "{{\"name\":\"{}\",\"eps\":{},\"block\":\"{}\",\"origin\":[{},{},{}],\"records\":[{}],\"ret\":{},\"a\":{},\"ag4\":{},\"ag5\":{}}}",
        s.name,
        hf(eps),
        hex(&s.cam.block()),
        hf(s.cam.origin_of(TILE_A)[0]),
        hf(s.cam.origin_of(TILE_A)[1]),
        hf(s.cam.origin_of(TILE_A)[2]),
        recs.join(","),
        b.count,
        apply_json(&s.cam, &b, true),
        ag4_json(&s.cam, &b),
        ag5_json(&s.cam, &b)
    )
}

// ---- the files -------------------------------------------------------------------------------------------------------------

fn hull_json() -> String {
    let mut v = Vec::new();
    for c in 0..4u8 {
        for l in 0..4usize {
            let n = match c {
                0 | 3 => TUBE_N[l],
                1 => SPHERE_N[l],
                _ => DISC_N[l],
            };
            let rings = if c == 3 { CAP_RINGS[l] } else { 0 };
            v.push(format!("{{\"class\":{},\"level\":{},\"n\":{},\"rings\":{},\"hull\":{}}}", c, l, n, rings, hf(hull_shortfall(c, n, rings))));
        }
    }
    format!("[{}]", v.join(","))
}

fn tables_json(t: &AcuTables, frag: &str) -> String {
    let row = |a: &[f64; 4]| format!("[{},{},{},{}]", hf(a[0]), hf(a[1]), hf(a[2]), hf(a[3]));
    format!(
        "{{\"t\":[{},{},{},{}],\"s\":[{},{},{},{}],\"cb\":{},\"fragment_fnv\":{},\"fragment_bytes\":{},\"hull\":{}}}",
        row(&t.t[0]),
        row(&t.t[1]),
        row(&t.t[2]),
        row(&t.t[3]),
        row(&t.s[0]),
        row(&t.s[1]),
        row(&t.s[2]),
        row(&t.s[3]),
        row(&t.cb),
        hd(fnv(frag.as_bytes())),
        frag.len(),
        hull_json()
    )
}

fn constants_json() -> String {
    format!(
        "{{\"acubuf\":{},\"acucam\":{},\"acucert\":{},\"acuthr\":{},\"acutab\":{},\"acu_end\":{},\"cam_bytes\":{},\"cert_bytes\":{},\"acu_row_bytes\":{},\"pages\":603,\"eps_list\":[{},{},{}],\"tile_a\":{},\"basis\":{}}}",
        ACUBUF,
        ACUCAM,
        ACUCERT,
        ACUTHR,
        ACUTAB,
        ACU_END,
        CAM_BYTES,
        CERT_BYTES,
        ACU_ROW_BYTES,
        hf(EPS_LIST[0]),
        hf(EPS_LIST[1]),
        hf(EPS_LIST[2]),
        hd(TILE_A),
        hd(BASIS)
    )
}

/// AG6: the ladders of `G` (every class, every eps) and of `(G, S)` (arc classes 0 and 3).
fn ladder_json() -> String {
    let mut g = Vec::new();
    let mut arc = Vec::new();
    for cls in 0..4usize {
        for &eps in &EPS_LIST {
            let l = ladder_g(cls, eps);
            g.push(format!(
                "{{\"class\":{},\"eps\":{},\"g\":[{}],\"level\":[{}]}}",
                cls,
                hf(eps),
                l.iter().map(|x| hf(x.0)).collect::<Vec<_>>().join(","),
                l.iter().map(|x| x.1.to_string()).collect::<Vec<_>>().join(",")
            ));
            if cls == 0 || cls == 3 {
                let (gs, ss, lv) = ladder_arc(cls, eps);
                arc.push(format!(
                    "{{\"class\":{},\"eps\":{},\"g\":[{}],\"s\":[{}],\"level\":[{}]}}",
                    cls,
                    hf(eps),
                    gs.iter().map(|x| hf(*x)).collect::<Vec<_>>().join(","),
                    ss.iter().map(|x| hf(*x)).collect::<Vec<_>>().join(","),
                    lv.iter().map(|r| format!("[{}]", r.iter().map(|x| x.to_string()).collect::<Vec<_>>().join(","))).collect::<Vec<_>>().join(",")
                ));
            }
        }
    }
    format!("{{\"g\":[{}],\"arc\":[{}]}}", g.join(","), arc.join(","))
}

// ---- script (ii): the story scenes ---------------------------------------------------------------------------------------

const STORY_SCENES: [u8; 4] = [1, 2, 6, 9];
const WINDOWS: [(f64, f64); 3] = [(1280.0, 800.0), (2560.0, 1600.0), (1170.0, 2532.0)];

struct StoryFrame {
    scene: u8,
    zoom: &'static str,
    z: f64,
    w: f64,
    h: f64,
    /// (tile id, origin relative to the focus, coarse, records)
    tiles: Vec<(u64, [f64; 3], bool, Vec<u8>)>,
    cam: Camera,
    h_floor: f64,
}

/// The scene's frames at the three zooms and three windows. The tile records are the BATCH bytes of the dominant pass's frame
/// (`Scene::frame`'s instance bytes); a tile's origin is the batch `offset` (origin minus focus, f32), and the camera is folded
/// to the focus-relative form the GPU uses (`Camera::relative`, in f64), so `origin + pos` is what the GPU adds. A frame of more
/// than four tiles is merged into four groups of consecutive tiles: the records of a group are moved to its first tile's origin
/// (position fields, and `aux` for kinds 2, 3 and 8, in f64, rounded once to f32).
fn story_frames() -> Vec<StoryFrame> {
    use holon_draw_ladder::{story, Ladder};
    let mut l = Ladder::standard(holon_draw::ladder::Band { z_lo: 0.0, z_hi: 0.0, clamp: false });
    let mut out = Vec::new();
    for i in 0..l.story_len() {
        let (n, z0) = l.story_home(i);
        if !STORY_SCENES.contains(&n) {
            continue;
        }
        let (_, yaw, pitch) = story::scene(n).home;
        for (zl, zz) in [("home", z0), ("half", z0 - 0.5), ("one", z0 - 1.0)] {
            for &(w, h) in &WINDOWS {
                let passes = l.passes(zz, yaw, pitch, w, h, 1.0, 0.0);
                let best = passes.iter().filter(|p| !p.under).max_by(|a, b| a.weight.total_cmp(&b.weight));
                let Some(p) = best else { continue };
                let mut tiles: Vec<(u64, [f64; 3], bool, Vec<u8>)> = Vec::new();
                let mut hf_ = 0.0f64;
                for b in p.frame.batches.iter().filter(|b| !b.screen) {
                    hf_ = hf_.max(b.params[holon_draw::PARAM_FLOOR_CASING] as f64).max(b.params[holon_draw::PARAM_FLOOR] as f64);
                    let origin = [b.offset[0] as f64, b.offset[1] as f64, b.offset[2] as f64];
                    match tiles.iter_mut().find(|t| t.0 == b.tile) {
                        Some(t) => {
                            t.2 |= b.coarse;
                            t.3.extend_from_slice(&b.bytes);
                        }
                        None => tiles.push((b.tile, origin, b.coarse, b.bytes.clone())),
                    }
                }
                // merge to at most four groups of consecutive tiles
                if tiles.len() > TILES_MAX {
                    let nt = tiles.len();
                    let mut groups: Vec<(u64, [f64; 3], bool, Vec<u8>)> = Vec::new();
                    for (k, t) in tiles.into_iter().enumerate() {
                        let gi = k * TILES_MAX / nt;
                        if groups.len() <= gi {
                            groups.push((t.0, t.1, t.2, Vec::new()));
                        }
                        let g = &mut groups[gi];
                        g.2 |= t.2;
                        let d = [t.1[0] - g.1[0], t.1[1] - g.1[1], t.1[2] - g.1[2]];
                        for r in t.3.chunks_exact(RECORD) {
                            let mut r = r.to_vec();
                            let kind = r[48];
                            let f = |o: usize| f32::from_le_bytes([r[o], r[o + 1], r[o + 2], r[o + 3]]) as f64;
                            let mut put = |r: &mut Vec<u8>, o: usize, v: f64| r[o..o + 4].copy_from_slice(&(v as f32).to_le_bytes());
                            let np: Vec<f64> = (0..3).map(|j| f(4 * j) + d[j]).collect();
                            let na: Vec<f64> = (0..3).map(|j| f(24 + 4 * j) + d[j]).collect();
                            for j in 0..3 {
                                put(&mut r, 4 * j, np[j]);
                                if kind == 2 || kind == 3 || kind == 8 {
                                    put(&mut r, 24 + 4 * j, na[j]);
                                }
                            }
                            g.3.extend_from_slice(&r);
                        }
                    }
                    tiles = groups;
                }
                // the focus-relative camera
                let c = p.camera;
                let mut m = c.m;
                for r in 0..4 {
                    m[4 * r + 3] = c.m[4 * r + 3] + c.m[4 * r] * c.focus[0] + c.m[4 * r + 1] * c.focus[1] + c.m[4 * r + 2] * c.focus[2];
                }
                let cam = Camera { m, width: c.width, height: c.height, scale: c.scale, focus: [0.0; 3] };
                out.push(StoryFrame { scene: n, zoom: zl, z: zz, w, h, tiles, cam, h_floor: hf_ });
            }
        }
    }
    out
}

/// Script (ii) and the margins of AG11.
fn story_json() -> (String, String) {
    let frames = story_frames();
    let mut h_of: std::collections::BTreeMap<u8, f64> = std::collections::BTreeMap::new();
    for f in &frames {
        let e = h_of.entry(f.scene).or_insert(0.0);
        *e = e.max(f.h_floor);
    }
    let margins: Vec<String> = h_of.iter().map(|(s, h)| format!("{{\"scene\":{},\"h_plus\":{},\"margin_px\":{}}}", s, hf(h + 1.5), hf(h + 1.5))).collect();
    let mut story = Vec::new();
    for f in &frames {
        let margin = h_of[&f.scene] + 1.5;
        let wf = ((f.cam.m[12] * f.cam.focus[0] + f.cam.m[13] * f.cam.focus[1]) + f.cam.m[14] * f.cam.focus[2]) + f.cam.m[15];
        let tiles_tab: Vec<(u64, [f64; 3])> = f.tiles.iter().map(|t| (t.0, t.1)).collect();
        let cam = AcuCam::from_camera(&f.cam, wf * 0.02, 1.0, margin, 1, &tiles_tab);
        let ins: Vec<holon_kernel_ref::draw::TileIn> = f.tiles.iter().map(|t| TileIn { tile: t.0, coarse: false, marks: &t.3 }).collect();
        let mut d = Draw::new();
        let b = d.build(&ins);
        let tj: Vec<String> = f.tiles.iter().map(|t| format!("{{\"id\":{},\"origin\":[{},{},{}],\"coarse\":{},\"n\":{}}}", hd(t.0), hf(t.1[0]), hf(t.1[1]), hf(t.1[2]), t.2 as u8, t.3.len() / RECORD)).collect();
        let recs: String = f.tiles.iter().map(|t| hex(&t.3)).collect::<Vec<_>>().join("");
        let run = format!("{{\"eps\":{},\"cull\":1,\"a\":{},\"ag4\":{},\"ag5\":{}}}", hf(1.0), apply_json(&cam, &b, false), ag4_json(&cam, &b), ag5_json(&cam, &b));
        story.push(format!(
            "{{\"scene\":{},\"zoom\":\"{}\",\"z\":{},\"width\":{},\"height\":{},\"count\":{},\"tiles\":[{}],\"records\":\"{}\",\"block\":\"{}\",\"band_idx\":{},\"runs\":[{}]}}",
            f.scene,
            f.zoom,
            hf(f.z),
            hf(f.w),
            hf(f.h),
            b.count,
            tj.join(","),
            recs,
            hex(&cam.block()),
            band_json(&cam, &b),
            run
        ));
    }
    println!("{} story frames", story.len());
    (format!("[{}]", story.join(",")), format!("[{}]", margins.join(",")))
}

fn write_pins() {
    let t = tables();
    let frag = table_fragment(&t);
    let wat_path = concat!(env!("CARGO_MANIFEST_DIR"), "/../../kernel/wip/kernel-d1/ba_table_acu.wat");
    std::fs::write(wat_path, &frag).expect("write ba_table_acu.wat");
    println!("wrote {}", wat_path);

    let mut sink = AcuSink::default();
    pindraw::run_scripts(&mut sink);
    println!("{} scripts, {} applies, {} refused", sink.scripts.len(), sink.applies, sink.refused);

    let (story, margins) = story_json();
    let mut syn = Vec::new();
    for &eps in &EPS_LIST {
        for s in synthetic(eps) {
            syn.push(synth_json(&s, eps));
        }
    }
    for s in refusals() {
        syn.push(synth_json(&s, 1.0));
    }
    println!("{} synthetic vectors", syn.len());

    let json = format!(
        "{{\"constants\":{},\"tables\":{},\"ladder\":{},\"scripts\":[{}],\"story\":{},\"margins\":{},\"synthetic\":[{}]}}\n",
        constants_json(),
        tables_json(&t, &frag),
        ladder_json(),
        sink.scripts.join(","),
        story,
        margins,
        syn.join(",")
    );
    let path = concat!(env!("CARGO_MANIFEST_DIR"), "/../../kernel/pinsacu.json");
    std::fs::write(path, json).expect("write pinsacu.json");
    println!("wrote {}", path);
}

// ---- AG0 ---------------------------------------------------------------------------------------------------------------------

fn gate_ag0() -> bool {
    let mut ok = true;
    let mut check = |what: String, pass: bool| {
        println!("  {} {}", if pass { "ok  " } else { "FAIL" }, what);
        ok &= pass;
    };
    let t = tables();
    let frag = table_fragment(&t);
    let path = concat!(env!("CARGO_MANIFEST_DIR"), "/../../kernel/wip/kernel-d1/ba_table_acu.wat");
    let disk = std::fs::read_to_string(path).unwrap_or_default();
    check("fragment on disk equals acuity::table_fragment(tables())".to_string(), disk == frag);
    let pi = std::f64::consts::PI;
    let bar = 2.0f64.powi(-49);
    let mut libm = [[0.0f64; 4]; 4];
    for l in 0..4 {
        libm[0][l] = 2.0 * (pi / (2.0 * TUBE_N[l] as f64)).sin().powi(2);
        libm[1][l] = 2.0 * (2f64.sqrt() * pi / (2.0 * SPHERE_N[l] as f64)).sin().powi(2);
        libm[2][l] = 2.0 * (pi / (2.0 * DISC_N[l] as f64)).sin().powi(2);
        let x = ((pi / TUBE_N[l] as f64).powi(2) + (pi / (4.0 * CAP_RINGS[l] as f64)).powi(2)).sqrt();
        libm[3][l] = 2.0 * (x / 2.0).sin().powi(2);
    }
    for c in 0..4 {
        for l in 0..4 {
            let ds = ((t.s[c][l] - libm[c][l]) / libm[c][l]).abs();
            let dt = ((t.t[c][l] - 2.0 / libm[c][l]) / (2.0 / libm[c][l])).abs();
            check(format!("class {} level {}: s {:.6e} rel diff {:.2e}, T {:.5} rel diff {:.2e}", c, l, t.s[c][l], ds, t.t[c][l], dt), ds <= bar && dt <= bar);
            let n = match c {
                0 => TUBE_N[l],
                1 => SPHERE_N[l],
                2 => DISC_N[l],
                _ => TUBE_N[l],
            };
            let h = hull_shortfall(c as u8, n, CAP_RINGS[l]);
            check(format!("class {} level {}: hull shortfall {:.6e} <= s {:.6e} (1 + 2^-49)", c, l, h, t.s[c][l]), h <= t.s[c][l] * (1.0 + bar));
        }
    }
    ok
}

fn main() {
    let arg = std::env::args().nth(1);
    let ok = std::thread::Builder::new()
        .stack_size(256 << 20)
        .spawn(move || match arg.as_deref().map(|a| a.to_uppercase()) {
            None => {
                write_pins();
                true
            }
            Some(a) if a == "AG0" => {
                let ok = gate_ag0();
                println!("AG0 {}", if ok { "PASS" } else { "FAIL" });
                ok
            }
            Some(other) => {
                eprintln!("unknown gate {} (AG0)", other);
                std::process::exit(2);
            }
        })
        .expect("spawn")
        .join()
        .expect("pinacu");
    if !ok {
        std::process::exit(1);
    }
}
