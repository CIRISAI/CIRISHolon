//! Stage 0: the cheap conditions on the whole census (both kinds, `N = 12`: 2,048 worlds), K1 to K6, Z, `shift_invariant` on the `2^21` masks,
//! the overlap matrix and the shared sets (on `m <= 9`). No band integral. One file per cut (`stage0_cut_<hex>.txt`), so the stage resumes by cut.

use crate::faults::Faults;
use crate::formula;
use crate::util::*;
use holon_closure::held_reads as hr;
use holon_unify::lorentz3::*;
use std::f64::consts::PI;

/// The read index of the diagonal `(1,1,1)/sqrt3` in `census_reads()`.
pub const DIAG: usize = 3;

/// Everything about a cut that its worlds share.
pub struct CutInfo {
    pub cut: Cut,
    pub m: usize,
    pub base: CutList,
    pub aq: Vec<(usize, f64)>,
    /// the carrier's TIME-order list of the base (`SUBS` for P)
    pub subs: Vec<(usize, f64)>,
    /// `F` of the base carrier at places `0 ..= 3m` (kind R's W4a reads this, differenced; `w_o` is made from it)
    pub fb: Vec<f64>,
    /// RULING 2: the Richardson disagreement of the base carrier's thirds
    pub frem: f64,
    /// the survey of every rotation of the base list, six reads (a place `p` is the start of the product `list[p..] list[..p]`)
    pub ft: hr::FreeTable,
}

pub fn cut_info(cut: Cut, f: &Faults, threads: usize) -> CutInfo {
    let base = beat_cut_list_plant(cut, 0, Kind::C, &f.cut);
    let a = aq(&base.list);
    let subs = hr::subs_from_matrix_list(&a);
    let (fb, frem) = cut_fr(cut, f, threads);
    let reads: Vec<[f64; 3]> = hr::census_reads().into_iter().map(|(_, n)| n).collect();
    let ft = hr::survey_rotations(&a, 32, &reads, threads);
    CutInfo { cut, m: cut.m(), base, aq: a, subs, fb, frem, ft }
}

/// `w_o = 3 (F(o+1) - F(o))`, `o = 0 .. m-1`, from the cut's own base carrier (plant 13: without the 3).
pub fn weights_from_f(fb: &[f64], m: usize, raw: bool) -> Vec<f64> {
    (0..m).map(|o| (if raw { 1.0 } else { 3.0 }) * (fb[o + 1] - fb[o])).collect()
}

/// W4a: `(F at the first word place + m, + 2m)` measured from the reading's first word place, and whether the stake's bars hold.
/// Kind C: the world's own carrier `f`, places `m` and `2m` from its place 0. Kind R: the base carrier `f`, differenced at `o + m j` from `o`
/// (plant 24: not differenced).
pub fn w4a(kind: Kind, f: &[f64], m: usize, o: usize, abs_from_base_zero: bool, bar: f64) -> (f64, f64, bool) {
    let n3 = 3 * m;
    let (a, b) = match kind {
        Kind::C => (f[m], f[2 * m]),
        Kind::R => {
            if abs_from_base_zero {
                (f[o + m], f[o + 2 * m])
            } else {
                (f[o + m] - f[o], f[o + 2 * m] - f[o])
            }
        }
    };
    let ok = (a - 1.0 / 3.0).abs() <= bar && (b - 2.0 / 3.0).abs() <= bar && f[0].abs() <= 1e-12 && (f[n3] - 1.0).abs() <= 1e-12;
    (a, b, ok)
}

/// W4b places (matrix places of the base list): the world's words `o, o+m, o+2m`; plant 25: the base words `0, m, 2m`.
pub fn w4b_places(o: usize, m: usize, base_words: bool) -> [usize; 3] {
    let n = 3 * m;
    if base_words { [0, m % n, (2 * m) % n] } else { [o % n, (o + m) % n, (o + 2 * m) % n] }
}

/// Free modes of read `ri` at the three places: the counts and the union (sorted).
pub fn free_at(ft: &hr::FreeTable, ri: usize, pl: [usize; 3]) -> ([usize; 3], Vec<u32>) {
    let mut u: Vec<u32> = Vec::new();
    let mut c = [0usize; 3];
    for j in 0..3 {
        c[j] = ft.free[ri][pl[j]].len();
        u.extend_from_slice(&ft.free[ri][pl[j]]);
    }
    u.sort();
    u.dedup();
    (c, u)
}

pub struct W5 {
    /// max `|v_a|` over the 32-lattice and the 1000 random `k`
    pub vmax: f64,
    /// max over the three axis waves of `| |v_a| - 1 |`
    pub axis_dev: f64,
    pub z: usize,
}

/// W5 / G-SPEED-ALL on one list: `max |v_a| <= 1 + 1e-6` on the 32-lattice and 1000 random `k` (central difference `h = 1e-5`) and `| max - 1 | < 1e-6` at the
/// axis waves. Plant 9 leaves the division by `N` out; plant 27 loosens the bar to 1.5 and (the fault it would hide) makes the speeds 25% too large.
pub fn w5_list(list: &[Sub], f: &Faults) -> W5 {
    let mut vmax = 0.0f64;
    let mut z = 0usize;
    let scale = if f.speed_cap_loose { 1.25 } else { 1.0 };
    for idx in 0..32 * 32 * 32 {
        let k = hr::mode_k(idx, 32);
        let q = walk_quat(list, k);
        if (q[1] * q[1] + q[2] * q[2] + q[3] * q[3]).sqrt() < hr::Z_BAR {
            z += 1;
        }
        let v = speed_vec(list, k, 1e-5, !f.speed_per_beat);
        vmax = vmax.max(v.iter().fold(0.0f64, |a, x| a.max(x.abs())) * scale);
    }
    for k in fixed_k(0x5eed5, 1000, 3.1) {
        let v = speed_vec(list, k, 1e-5, !f.speed_per_beat);
        vmax = vmax.max(v.iter().fold(0.0f64, |a, x| a.max(x.abs())) * scale);
    }
    let mut axis_dev = 0.0f64;
    for a in 0..3 {
        let mut k = [0.0; 3];
        k[a] = 0.3;
        let v = speed_vec(list, k, 1e-5, !f.speed_per_beat);
        axis_dev = axis_dev.max((v[a].abs() * scale - 1.0).abs());
    }
    W5 { vmax, axis_dev, z }
}

pub fn w5_ok(w: &W5, f: &Faults) -> bool {
    let bar = if f.speed_cap_loose { 1.5 } else { 1.0 + 1e-6 };
    w.vmax <= bar && w.axis_dev < 1e-6
}

pub fn s_of(list: &[Sub], k: [f64; 3]) -> f64 {
    vs_of(walk_matrix(list, k)).1
}

/// W1a at the list level for one world (`list` against the base list of its cut): the numbers.
pub struct W1a {
    pub du: f64,
    pub ds: f64,
    pub screw: f64,
    pub ward: f64,
    pub shift: bool,
    pub ok: bool,
}

pub fn w1a_world(base: &CutList, m: usize, w: World, cl: &CutList) -> W1a {
    let p = beat_list();
    let ks = fixed_k(0xbea7, 1000, 3.1);
    let qs = fixed_k(0xbea8, 1000, 1.0);
    let (mut du, mut ds, mut screw, mut ward) = (0.0f64, 0.0f64, 0.0f64, 0.0f64);
        for (i, &k) in ks.iter().enumerate() {
        let u_o = walk_matrix(&cl.list, k);
        if w.o == 0 {
            du = du.max(maxnorm(u_o.sub(walk_matrix(&p, k))));
        } else {
            let u = walk_matrix(&base.list, k);
            let v = walk_matrix(&base.list[..w.o], k);
            du = du.max(maxnorm(u_o.sub(v.adj().mul(u).mul(v))));
        }
        ds = ds.max((vs_of(u_o).1 - s_of(&p, k)).abs());
        screw = screw.max(screw_residual_list(&cl.list, k));
        ward = ward.max(ward_residual_l(&cl.list, qs[i], k));
    }
    let _ = m;
    let shift = shift_invariant(&cl.list, &cl.slots);
    let ok = du < 1e-14 && ds < 1e-13 && screw < 1e-12 && ward < 1e-12 && shift;
    W1a { du, ds, screw, ward, shift, ok }
}

/// `max |s_world(l) - s_P(l)|` over 1000 `l` (G-F same).
pub fn gf_same(list: &[Sub]) -> f64 {
    let p = beat_list();
    fixed_k(0x5ee1, 1000, 1.2).iter().map(|l| (s_of(list, [0.5 * l[0], 0.5 * l[1], 0.5 * l[2]]) - s_of(&p, [0.5 * l[0], 0.5 * l[1], 0.5 * l[2]])).abs()).fold(0.0, f64::max)
}

/// The record of one world (a line `W name=... `), all columns of the descriptive record that stage 0 owns.
pub fn world_record(ci: &CutInfo, w: World, f: &Faults, threads: usize) -> String {
    let t0 = std::time::Instant::now();
    let cl = beat_cut_list_plant(w.cut, w.o, w.kind, &f.cut);
    let m = ci.m;
    let name = w.name();
    let w1 = w1a_world(&ci.base, ci.m, w, &cl);
    // W2
    let ctx = formula::make_ctx(&name, None, false, None);
    let (mut d1, mut d3, mut core) = formula::e1_values(&ctx);
    if f.e1_blind {
        d1 = [0.0; 3];
        d3 = [0.0; 3];
        core = [0.0; 3];
    }
    let e1ok = formula::e1_ok(d1, d3, core);
    let gfs = gf_same(&cl.list);
    let w2 = e1ok && gfs < 1e-13 && frame_count(&cl.list) == 3 && (formula::make_ctx(&name, None, false, None).j - 3.0).abs() < 1e-12;
    // W4a
    let own: Vec<f64>;
    let (fref, frem): (&[f64], f64) = match w.kind {
        Kind::C => {
            if w.o == 0 {
                (&ci.fb, ci.frem)
            } else {
                let (mut v, r) = carrier_f_rem(&hr::subs_from_matrix_list(&aq(&cl.list)), threads);
                if f.thirds_linear {
                    let n = v.len() - 1;
                    for p in 0..=n {
                        v[p] = p as f64 / n as f64;
                    }
                }
                own = v;
                (&own, r)
            }
        }
        Kind::R => (&ci.fb, ci.frem),
    };
    let w4bar = thirds_bar(frem);
    let (fa, fb2, w4a_ok) = w4a(w.kind, fref, m, w.o, f.rel_from_base_zero, w4bar);
    let q: Vec<f64> = vec![0.0 - 0.0, 1.0 / 3.0 - fa, 2.0 / 3.0 - fb2];
    // W4b
    let pl = w4b_places(w.o, m, f.w4b_base_words);
    let mut cnt: Vec<Vec<usize>> = Vec::new();
    let mut lists = String::new();
    for ri in 0..6 {
        let (c, u) = free_at(&ci.ft, ri, pl);
        cnt.push(c.to_vec());
        if ri == DIAG {
            lists = if u.is_empty() { "-".to_string() } else { u.iter().map(|x| x.to_string()).collect::<Vec<_>>().join(",") };
        }
    }
    let (cd, ud) = free_at(&ci.ft, DIAG, pl);
    let w4b_ok = ud.is_empty();
    // W5
    let w5 = w5_list(&cl.list, f);
    let w5ok = w5_ok(&w5, f);
    let wts = weights_from_f(&ci.fb, m, f.w_raw);
    let words = word_bits(&cl.list, f.w3a_from_m);
    let b_pass = w1.ok && w2 && w4a_ok;
    let mut s = String::new();
    s += &format!("W name={} kind={} cut={:02x} m={} o={} x={}", name, w.kind.letter(), w.cut.0, m, w.o, fl(w.x()));
    s += &format!(" w1a={} w1a_du={} w1a_ds={} w1a_screw={} w1a_ward={} w1a_shift={}", w1.ok as u8, fl(w1.du), fl(w1.ds), fl(w1.screw), fl(w1.ward), w1.shift as u8);
    s += &format!(" w2={} e1_d1={} e1_d3={} e1_core={} gf_same={}", w2 as u8, fv(&d1), fv(&d3), fv(&core), fl(gfs));
    s += &format!(" w4a={} w4a_a={} w4a_b={} w4a_rem={} w4a_bar={} f={} q={}", w4a_ok as u8, fl(fa), fl(fb2), fl(frem), fl(w4bar), fv(fref), fv(&q));
    s += &format!(" w4b={} w4b_union={} w4b_counts={}", w4b_ok as u8, ud.len(), uv(&cd));
    for (ri, (rn, _)) in hr::census_reads().iter().enumerate() {
        s += &format!(" fr_{}={}", rn, uv(&cnt[ri]));
    }
    s += &format!(" fl_diag={}", lists);
    s += &format!(" w5={} vmax={} axis_dev={} z={}", w5ok as u8, fl(w5.vmax), fl(w5.axis_dev), w5.z);
    s += &format!(" wo={} w3a={} w3b={} slots={} frames={}", fl(wts[w.o % m]), words.0, words.1, uv(&cl.slots), frame_count(&cl.list));
    s += &format!(" b={} secs={:.1}", b_pass as u8, t0.elapsed().as_secs_f64());
    s
}

/// The cut-level record (`K` line): K1 to K6 and the cut's weights.
pub fn cut_record(ci: &CutInfo, f: &Faults) -> String {
    let p = beat_list();
    let ks = fixed_k(0xbea7, 1000, 3.1);
    let qs = fixed_k(0xbea8, 1000, 1.0);
    let (mut k1, mut k1s, mut k2) = (0.0f64, 0.0f64, 0.0f64);
    for (i, &k) in ks.iter().enumerate() {
        let u = walk_matrix(&ci.base.list, k);
        k1 = k1.max(maxnorm(u.sub(walk_matrix(&p, k))));
        k1s = k1s.max((vs_of(u).1 - s_of(&p, k)).abs());
        k2 = k2.max(ward_residual_l(&ci.base.list, qs[i], k));
    }
    let m = ci.m;
    let w = weights_from_f(&ci.fb, m, f.w_raw);
    let sumw = w.iter().sum::<f64>();
    let thirds = thirds_read(&ci.fb, m);
    let (vmin, vsoft, npt) = formula::gv_check(&ci.base.list);
    let zeros = (0..3).map(|a| {
        let mut l = [0.0; 3];
        l[a] = PI / 3.0;
        s_of(&ci.base.list, [0.5 * l[0], 0.5 * l[1], 0.5 * l[2]]).abs()
    }).fold(0.0, f64::max);
    format!(
        "K cut={:02x} m={} k1={} k1s={} k2={} sumw={} thirds={} rem={} bar={} vmin={} vsoft={} npt={} gf_same={} zeros={} w={} fb={} cone={}",
        ci.cut.0, m, fl(k1), fl(k1s), fl(k2), fl((sumw - 1.0).abs()), fl(thirds), fl(ci.frem), fl(thirds_bar(ci.frem)), fl(vmin), fl(vsoft), npt, fl(gf_same(&ci.base.list)), fl(zeros), fv(&w), fv(&ci.fb), ci.ft.cone
    )
}

/// The free-mode lists of a cut at every place, per read (`census_cut<hex>_free.txt`).
pub fn free_file(ci: &CutInfo) -> String {
    let mut s = String::new();
    for (ri, (rn, _)) in hr::census_reads().iter().enumerate() {
        for p in 0..3 * ci.m {
            let l = &ci.ft.free[ri][p];
            s += &format!("FREE cut={:02x} read={} place={} n={} modes={}\n", ci.cut.0, rn, p, l.len(), if l.is_empty() { "-".to_string() } else { l.iter().map(|x| x.to_string()).collect::<Vec<_>>().join(",") });
        }
    }
    s
}

pub fn cut_file(cut: Cut) -> std::path::PathBuf {
    out_dir().join(format!("stage0_cut_{:02x}.txt", cut.0))
}

/// Stage 0 for one cut, both kinds. Writes `stage0_cut_<hex>.txt` (skipped when it exists).
pub fn run_cut(cut: Cut, f: &Faults, threads: usize) {
    let path = cut_file(cut);
    if path.exists() {
        println!("cut {:02x}: record exists, skipped", cut.0);
        return;
    }
    let t0 = std::time::Instant::now();
    let ci = cut_info(cut, f, threads);
    let mut worlds: Vec<World> = Vec::new();
    for kind in [Kind::C, Kind::R] {
        for o in 0..ci.m {
            if kind == Kind::R && o == 0 {
                continue;
            }
            worlds.push(World { kind, cut, o });
        }
    }
    // the worlds' own carriers (kind C, o != 0) run one at a time (each uses all threads); the rest of a world is cheap and runs in parallel after
    let recs: Vec<String> = hr::par_map(&worlds, 1, |&w| world_record(&ci, w, f, threads));
    let mut text = cut_record(&ci, f) + "\n";
    for r in recs {
        text += &r;
        text += "\n";
    }
    std::fs::write(out_dir().join(format!("census_cut{:02x}_free.txt", cut.0)), free_file(&ci)).unwrap();
    for l in text.lines().filter(|l| l.starts_with("W ")) {
        let nm = l.split_whitespace().nth(1).unwrap().trim_start_matches("name=");
        std::fs::write(out_dir().join(format!("census_{nm}.txt")), format!("{l}\n")).unwrap();
    }
    let tmp = path.with_extension("tmp");
    std::fs::write(&tmp, text).unwrap();
    std::fs::rename(&tmp, &path).unwrap();
    println!("cut {:02x} (m = {}): {} worlds, {:.0} s", cut.0, ci.m, worlds.len(), t0.elapsed().as_secs_f64());
}

/// `shift_invariant` over the `2^21` per-frame masks (Q2: exactly 128 pass).
pub fn shift_scan(f: &Faults, threads: usize) -> usize {
    let n: usize = 1 << 21;
    let parts = hr::chunks(n, threads * 8);
    let counts = hr::par_map(&parts, threads, |&(lo, hi)| {
        let mut c = 0usize;
        for mask in lo..hi {
            let cuts = [Cut((mask & 0x7f) as u8), Cut(((mask >> 7) & 0x7f) as u8), Cut(((mask >> 14) & 0x7f) as u8)];
            let l = beat_frames_list(cuts);
            let ok = shift_invariant(&l.list, &l.slots);
            if ok {
                c += 1;
            }
        }
        c
    });
    let _ = f;
    counts.iter().sum()
}

/// The overlap matrix on the kind C worlds with `m <= 9` (kind R shares the matrices of kind C at the same `(cut, o)`), and the shared sets.
/// Writes `census_overlap.txt` (pairs) and `overlap_sets.txt`.
pub fn overlap_stage(f: &Faults, threads: usize) {
    let path = out_dir().join("overlap_sets.txt");
    if path.exists() {
        println!("overlap: record exists, skipped");
        return;
    }
    let worlds = enumerate_worlds(9, Kind::C);
    let lists: Vec<Vec<(usize, f64)>> = worlds.iter().map(|w| world_aq(*w, &f.cut)).collect();
    let xf = vec![hr::AxisXf::None; worlds.len()];
    let a_all: Vec<usize> = (0..worlds.len()).collect();
    let a_p: Vec<usize> = (0..worlds.len()).filter(|&i| worlds[i].cut.0 == 0).collect();
    let mode = if f.z_as_axis { hr::OverlapMode::ZAsAxis } else if f.overlap_signed { hr::OverlapMode::Signed } else if f.overlap_all { hr::OverlapMode::TolAll } else { hr::OverlapMode::Lines };
    let t0 = std::time::Instant::now();
    let ov = hr::overlap_survey(&lists, &xf, &[a_all, a_p], 32, hr::FREE_BAR, mode, threads);
    let mut s = String::new();
    for a in 0..worlds.len() {
        for b in a + 1..worlds.len() {
            s += &format!("O a={} b={} frac={:.9} mean={:.6e} max={:.6e}\n", worlds[a].name(), worlds[b].name(), ov.frac(a, b), ov.mean(a, b), ov.maxsin(a, b));
        }
    }
    std::fs::write(out_dir().join("census_overlap.txt"), s).unwrap();
    let s90 = hr::set_s90(32, &ov.z_modes);
    let s368 = hr::set_s368(32, &ov.z_modes);
    let diff = |a: &[u32], b: &[u32]| -> (usize, usize) {
        let missing = b.iter().filter(|x| a.binary_search(x).is_err()).count();
        let extra = a.iter().filter(|x| b.binary_search(x).is_err()).count();
        (missing, extra)
    };
    let mut aall = ov.group_shared[0].clone();
    aall.sort();
    let mut ap = ov.group_shared[1].clone();
    ap.sort();
    let (m90, e90) = diff(&aall, &s90);
    let (m368, e368) = diff(&ap, &s368);
    let mut out = String::new();
    out += &format!("OV worlds={} outside_z={} z={} z_consistent={} a_all={} a_p={} s90={} s368={}\n", worlds.len(), ov.outside_z, ov.z_modes.len(), ov.z_consistent as u8, aall.len(), ap.len(), s90.len(), s368.len());
    out += &format!("SH a_all_missing_s90={} a_all_extra_over_s90={} a_p_missing_s368={} a_p_extra_over_s368={}\n", m90, e90, m368, e368);
    out += &format!("ZMODES {}\n", ov.z_modes.iter().map(|x| x.to_string()).collect::<Vec<_>>().join(","));
    std::fs::write(&path, out).unwrap();
    println!("overlap: {} worlds, {:.0} s, outside Z {}, |Z| {}; A_all {} (S90 {}), A_P {} (S368 {})", worlds.len(), t0.elapsed().as_secs_f64(), ov.outside_z, ov.z_modes.len(), aall.len(), s90.len(), ap.len(), s368.len());
}

/// Pass-set tables (`census_passsets.txt`): for each kind the sets `B` and `B & W4b` by `(cut, offset)` with `m`, and the counts by `m`. W1b (price level) is added by `families`;
/// here `B` is W1a, W2 and W4a.
pub fn passsets(recs: &[Rec]) -> String {
    let mut s = String::new();
    for kind in ["C", "R"] {
        let ws: Vec<&Rec> = recs.iter().filter(|r| r.tag == "W" && r.s("kind") == kind).collect();
        s += &format!("KIND {kind}: {} worlds\n", ws.len());
        for set in ["B", "B&W4b"] {
            let mut by_m: std::collections::BTreeMap<usize, usize> = std::collections::BTreeMap::new();
            let mut names = Vec::new();
            for r in &ws {
                let inb = r.b("w1a") && r.b("w2") && r.b("w4a");
                let ok = if set == "B" { inb } else { inb && r.b("w4b") };
                if ok {
                    *by_m.entry(r.u("m")).or_insert(0) += 1;
                    names.push(format!("{}(m={})", r.s("name"), r.u("m")));
                }
            }
            s += &format!("SET {set} kind {kind}: {} worlds; by m {:?}\n", names.len(), by_m);
            s += &format!("  {}\n", names.join(" "));
        }
    }
    s
}

pub fn load_stage0() -> Vec<Rec> {
    let mut v = Vec::new();
    for cut in enumerate_cuts(12) {
        v.extend(read_recs(&cut_file(cut)));
    }
    v
}

pub fn run(args: &[String]) {
    let threads = nthreads();
    let f = Faults::default();
    let mut max_m = 12usize;
    let mut only: Option<Vec<u8>> = None;
    let mut i = 0;
    while i < args.len() {
        match args[i].as_str() {
            "--max-m" => {
                max_m = args[i + 1].parse().unwrap();
                i += 2;
            }
            "--cuts" => {
                only = Some(args[i + 1].split(',').map(|h| u8::from_str_radix(h, 16).unwrap()).collect());
                i += 2;
            }
            _ => i += 1,
        }
    }
    let cuts: Vec<Cut> = enumerate_cuts(max_m).into_iter().filter(|c| only.as_ref().map_or(true, |o| o.contains(&c.0))).collect();
    println!("stage 0: {} cuts, threads {}", cuts.len(), threads);
    for c in &cuts {
        run_cut(*c, &f, threads);
    }
    let all_present = enumerate_cuts(12).iter().all(|c| cut_file(*c).exists());
    let m9_present = enumerate_cuts(9).iter().all(|c| cut_file(*c).exists());
    if m9_present && only.is_none() {
        overlap_stage(&f, threads);
    }
    let sh = out_dir().join("shift_scan.txt");
    if !sh.exists() && only.is_none() && max_m == 12 {
        let t0 = std::time::Instant::now();
        let n = shift_scan(&f, threads);
        std::fs::write(&sh, format!("SHIFT masks=2097152 pass={} secs={:.0}\n", n, t0.elapsed().as_secs_f64())).unwrap();
        println!("shift_invariant over 2^21 masks: {n} pass (Q2: 128)");
    }
    let recs = load_stage0();
    let ps = passsets(&recs);
    std::fs::write(out_dir().join("census_passsets.txt"), &ps).unwrap();
    let w: Vec<&Rec> = recs.iter().filter(|r| r.tag == "W").collect();
    let n = |k: &str| w.iter().filter(|r| r.b(k)).count();
    println!("stage 0 record: {} worlds (all present: {}); W1a {}, W2 {}, W4a {}, W4b {}, W5 {}, B {}", w.len(), all_present, n("w1a"), n("w2"), n("w4a"), n("w4b"), n("w5"), n("b"));
}

/// `F(p)`, `p = 0 .. 3m`, of a cut's base carrier, and its `rem` (RULING 2 R1). Cached per cut in `carrier_f_<hex>.txt` when the constructor has no fault
/// (a cache without `rem` is recomputed); the plant `thirds_linear` (8) replaces `F` by `p / 3m` after the load, so the cache stays clean.
pub fn cut_fr(cut: Cut, f: &Faults, threads: usize) -> (Vec<f64>, f64) {
    let clean = format!("{:?}", f.cut) == format!("{:?}", CutPlants::default());
    let path = out_dir().join(format!("carrier_f_{:02x}.txt", cut.0));
    let mut v: Vec<f64> = Vec::new();
    let mut rem = f64::NAN;
    if clean {
        if let Some(r) = read_recs(&path).into_iter().next() {
            if r.m.contains_key("rem") {
                v = r.vf("f");
                rem = r.f("rem");
            }
        }
    }
    if v.is_empty() {
        let base = beat_cut_list_plant(cut, 0, Kind::C, &f.cut);
        let (fv_, r) = carrier_f_rem(&hr::subs_from_matrix_list(&aq(&base.list)), threads);
        v = fv_;
        rem = r;
        if clean {
            std::fs::write(&path, format!("F cut={:02x} m={} rem={} f={}\n", cut.0, cut.m(), fl(rem), fv(&v))).unwrap();
        }
    }
    if f.thirds_linear {
        let n = v.len() - 1;
        for p in 0..=n {
            v[p] = p as f64 / n as f64;
        }
    }
    (v, rem)
}

pub fn cut_f(cut: Cut, f: &Faults, threads: usize) -> Vec<f64> {
    cut_fr(cut, f, threads).0
}

/// The largest `|F(p+m) - F(p) - 1/3|` over `p = 0 ..= 2m`.
pub fn thirds_read(fb: &[f64], m: usize) -> f64 {
    (0..=2 * m).map(|p| (fb[p + m] - fb[p] - 1.0 / 3.0).abs()).fold(0.0, f64::max)
}

/// `shared-extra`: list the modes of `A_P` (the shared set of P's offsets) that are not in `S368`, as lattice
/// integers `(n1, n2, n3)` with `k = 2 pi n / 32`. A listing only: it recomputes the `A_P` group and changes no record.
pub fn shared_extra(f: &Faults, threads: usize) {
    let worlds: Vec<World> = enumerate_worlds(9, Kind::C).into_iter().filter(|w| w.cut.0 == 0).collect();
    let lists: Vec<Vec<(usize, f64)>> = worlds.iter().map(|w| world_aq(*w, &f.cut)).collect();
    let xf = vec![hr::AxisXf::None; worlds.len()];
    let a_p: Vec<usize> = (0..worlds.len()).collect();
    let ov = hr::overlap_survey(&lists, &xf, &[a_p], 32, hr::FREE_BAR, hr::OverlapMode::Lines, threads);
    let s368 = hr::set_s368(32, &ov.z_modes);
    let mut ap = ov.group_shared[0].clone();
    ap.sort();
    println!("P's offsets: {:?}; A_P {} modes, S368 {}", worlds.iter().map(|w| w.name()).collect::<Vec<_>>(), ap.len(), s368.len());
    for i in ap.iter().filter(|x| s368.binary_search(x).is_err()) {
        println!("extra mode {} n = {:?}", i, hr::mode_m(*i as usize, 32));
    }
    let zs: Vec<_> = ov.z_modes.iter().map(|&i| hr::mode_m(i as usize, 32)).collect();
    println!("Z: {:?}", zs);
}
