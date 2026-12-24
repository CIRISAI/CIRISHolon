//! The reasoning tier's reference (`engine/kernel/briefs/REASON.md`, part 5, T2) and its files (`engine/kernel/reason/SHEET.md`,
//! sections 2 and 7.4). The first tests need no file: they run on the control model DS and a text drawn here. The `t2_`
//! tests read the model and the text from the files that GWD_WEIGHTS and GWD_TEXT name, and print that they are skipped
//! when either is unset.

use holon_kernel_ref::goldworm::{sha256, synthetic_core};
use holon_kernel_ref::goldworm_dense::*;
use holon_kernel_ref::reason::Mix;
use holon_unify::splitmix::at;
use std::path::{Path, PathBuf};
use std::sync::OnceLock;
use trace_engine::{exp_, gelu, ln, sum_dot, CTX, D, FF, HD, NH, NL, VOC};

fn drawn() -> &'static Tensors {
    static T: OnceLock<Tensors> = OnceLock::new();
    T.get_or_init(control)
}

fn model() -> &'static Model {
    static M: OnceLock<Model> = OnceLock::new();
    M.get_or_init(|| Model::from_safetensors(&safetensors(drawn())).unwrap())
}

fn bytes(n: usize) -> Vec<u8> {
    let mut m = Mix(5);
    (0..n).map(|_| m.next() as u8).collect()
}

fn same(a: &[f32], b: &[f32]) -> bool {
    a.len() == b.len() && a.iter().zip(b).all(|(x, y)| x.to_bits() == y.to_bits())
}

/// `k` orthonormal rows from drawn ones, by Gram and Schmidt in f64, twice over.
fn rows(k: usize, seed: u64) -> Vec<f64> {
    let mut m = Mix(seed);
    let mut q: Vec<Vec<f64>> = Vec::new();
    while q.len() < k {
        let mut v: Vec<f64> = (0..D).map(|_| m.unit()).collect();
        for _ in 0..2 {
            for r in &q {
                let c: f64 = r.iter().zip(&v).map(|(a, b)| a * b).sum();
                v.iter_mut().zip(r).for_each(|(a, b)| *a -= c * b);
            }
        }
        let n = v.iter().map(|a| a * a).sum::<f64>().sqrt();
        q.push(v.iter().map(|a| a / n).collect());
    }
    q.concat()
}

/// A chart file of these rows, its own mean a row of ones.
fn chart_bytes(q: &[f64]) -> Vec<u8> {
    q.iter().chain(&[1.0; D]).flat_map(|v| v.to_le_bytes()).collect()
}

fn chart(q: &[f64]) -> Chart {
    Chart::from_bytes(&chart_bytes(q)).unwrap()
}

/// 256 rows of 192, no two alike.
fn means() -> Vec<f64> {
    let mut m = Mix(9);
    (0..CTX * D).map(|_| m.unit()).collect()
}

#[test]
fn the_shapes() {
    assert_eq!(drawn().len(), TENSORS);
    assert_eq!(TENSORS, 53);
    assert_eq!(STAGES, 13);
    for n in [1, 7, CTX] {
        let r = model().forward(&bytes(n), None);
        assert_eq!((r.len, r.states.len(), r.logp.len()), (n, STAGES, n * VOC));
        assert!(r.states.iter().all(|s| s.len() == n * D));
        for row in r.logp.chunks_exact(VOC) {
            let z: f64 = row.iter().map(|v| (*v as f64).exp()).sum();
            // each log-probability is rounded to f32, by at most 2^-24 of its size
            let slack = row.iter().fold(0f64, |m, v| m.max(v.abs() as f64)) * 2f64.powi(-24) + 1e-12;
            assert!((z - 1.0).abs() <= slack, "the probabilities add to {z}");
        }
    }
}

/// The forward written again, plainly: one position at a time by rows, the stored table's own shape, no cache of
/// states but the keys' and values'. The order of each sum is the same, so the bits are.
#[test]
fn the_forward_written_again() {
    let t = drawn();
    let g = |n: &str| &t[n].1;
    let b = |l: usize, n: &str| &t[&format!("blocks.{l}.{n}")].1;
    let map = |w: &[f32], x: &[f32]| -> Vec<f32> { w.chunks_exact(x.len()).map(|r| sum_dot(r, x)).collect() };
    let text = bytes(40);
    let run = model().forward(&text, None);
    let mut kv: Vec<Vec<Vec<f32>>> = vec![vec![]; NL];
    for (p, &byte) in text.iter().enumerate() {
        let mut x: Vec<f32> = (0..D).map(|i| g("wte.weight")[byte as usize * D + i] + g("wpe.weight")[p * D + i]).collect();
        assert!(same(&x, &run.states[0][p * D..][..D]), "stage 0 at {p}");
        for l in 0..NL {
            kv[l].push(map(b(l, "attn.qkv.weight"), &ln(&x, b(l, "ln1.weight"), b(l, "ln1.bias"))));
            let mut o = vec![0f32; D];
            for h in 0..NH {
                let s: Vec<f32> = kv[l].iter().map(|e| sum_dot(&kv[l][p][h * HD..][..HD], &e[D + h * HD..][..HD]) * (1.0 / (HD as f32).sqrt())).collect();
                let top = s.iter().copied().fold(f32::NEG_INFINITY, f32::max);
                let e: Vec<f32> = s.iter().map(|v| exp_(v - top)).collect();
                let z: f32 = e.iter().sum();
                for i in 0..HD {
                    for (w, past) in e.iter().zip(&kv[l]) {
                        o[h * HD + i] += w / z * past[2 * D + h * HD + i];
                    }
                }
            }
            for (a, w) in x.iter_mut().zip(map(b(l, "attn.proj.weight"), &o)) {
                *a += w;
            }
            assert!(same(&x, &run.states[2 * l + 1][p * D..][..D]), "stage {} at {p}", 2 * l + 1);
            let h: Vec<f32> = map(b(l, "mlp.fc.weight"), &ln(&x, b(l, "ln2.weight"), b(l, "ln2.bias"))).into_iter().map(gelu).collect();
            assert_eq!(h.len(), FF);
            for (a, w) in x.iter_mut().zip(map(b(l, "mlp.proj.weight"), &h)) {
                *a += w;
            }
            assert!(same(&x, &run.states[2 * l + 2][p * D..][..D]), "stage {} at {p}", 2 * l + 2);
        }
        let lg = map(g("wte.weight"), &ln(&x, g("ln_f.weight"), g("ln_f.bias")));
        let z = lg.iter().map(|v| (*v as f64).exp()).sum::<f64>().ln();
        for (v, l) in lg.iter().zip(&run.logp[p * VOC..][..VOC]) {
            assert!((*v as f64 - z - *l as f64).abs() <= 1e-6 * (1.0 + l.abs() as f64), "the log-probabilities at {p}");
        }
    }
}

/// A later byte changes no earlier position.
#[test]
fn the_window_is_causal() {
    let a = bytes(48);
    let mut b = a.clone();
    b[30] ^= 1;
    let (ra, rb) = (model().forward(&a, None), model().forward(&b, None));
    assert!(same(&ra.logp[..30 * VOC], &rb.logp[..30 * VOC]));
    assert!(!same(&ra.logp[30 * VOC..31 * VOC], &rb.logp[30 * VOC..31 * VOC]));
}

#[test]
fn no_direction_removed_is_the_identity() {
    let mut x: Vec<f32> = (0..D).map(|i| (i as f32 - 90.0) * 0.37).collect();
    (x[3], x[4], x[5]) = (-0.0, f32::MIN_POSITIVE / 8.0, 3e30);
    let mut y = x.clone();
    chart(&[]).remove(&mut y, &means()[..D]);
    assert!(same(&x, &y));
}

/// All 192 directions removed: at position `p` the state is row `p` of the position means.
#[test]
fn every_direction_removed_is_the_position_mean() {
    let mut m = Mix(31);
    let mt = means();
    for q in [(0..D * D).map(|i| if i % (D + 1) == 0 { 1.0 } else { 0.0 }).collect(), rows(D, 3)] {
        let mut x: Vec<f32> = (0..CTX * D).map(|_| 4.0 * m.unit() as f32).collect();
        chart(&q).remove_all(&mut x, &mt);
        for (a, b) in x.iter().zip(&mt) {
            // f64 sums of 192 terms of size at most 5, twice, and one rounding to f32
            let bound = 2.0 * 192.0 * 192.0 * 5.0 * 2f64.powi(-52) + 2f64.powi(-24);
            assert!((*a as f64 - b).abs() <= bound, "{a} for {b}");
        }
    }
}

/// A part of the directions removed: the chart's coordinates are the mean's, the state's others stay.
#[test]
fn a_chart_removed_leaves_the_others() {
    let q = rows(12, 8);
    let (out, kept) = q.split_at(5 * D);
    let mt = means();
    let mu = &mt[7 * D..8 * D];
    let x: Vec<f32> = bytes(D).iter().map(|b| *b as f32 / 64.0 - 2.0).collect();
    let mut y = x.clone();
    chart(out).remove(&mut y, mu);
    let wide = |v: &[f32]| v.iter().map(|a| *a as f64).collect::<Vec<f64>>();
    let at = |r: &[f64], v: &[f64]| -> f64 { r.iter().zip(v).map(|(a, b)| a * b).sum() };
    let (x, y) = (wide(&x), wide(&y));
    for r in out.chunks_exact(D) {
        assert!((at(r, &y) - at(r, mu)).abs() < 1e-5);
        assert!((at(r, &x) - at(r, mu)).abs() > 1e-2, "the plant is zero");
    }
    for r in kept.chunks_exact(D) {
        assert!((at(r, &y) - at(r, &x)).abs() < 1e-5);
    }
}

/// At each stage: no direction changes no bit; a chart leaves every earlier stage, changes its own and what follows;
/// and the forward resumed at the stage is the forward.
fn removal_at_every_stage(model: &Model, window: &[u8]) {
    let (none, some, mt) = (chart(&[]), chart(&rows(8, 77)), means());
    let base = model.forward(window, None);
    let all = |r: &Run| r.states.iter().zip(&base.states).all(|(a, b)| same(a, b)) && same(&r.logp, &base.logp);
    for stage in 0..STAGES {
        assert!(all(&model.forward(window, Some((&none, &mt, stage)))), "0 directions at stage {stage} changed a bit");
        assert!(same(&model.resume(stage, base.states[stage].clone()), &base.logp), "resumed at stage {stage}");
        let r = model.forward(window, Some((&some, &mt, stage)));
        for s in 0..STAGES {
            assert_eq!(same(&r.states[s], &base.states[s]), s < stage, "stage {s} with the chart removed at {stage}");
        }
        let mut x = base.states[stage].clone();
        for (p, row) in x.chunks_exact_mut(D).enumerate() {
            some.remove(row, &mt[p * D..][..D]);
        }
        assert!(same(&x, &r.states[stage]), "stage {stage} is not the stream with the chart removed");
        assert!(!same(&r.logp, &base.logp), "the removal at stage {stage} did not reach the output");
        assert!(same(&model.resume(stage, x), &r.logp), "resumed at stage {stage} with the chart removed");
    }
}

#[test]
fn removal_on_the_control_model() {
    removal_at_every_stage(model(), &bytes(24));
}

#[test]
fn a_file_that_does_not_fit_is_refused() {
    let q = rows(3, 4);
    let file = chart_bytes(&q);
    assert_eq!(Chart::from_bytes(&file).unwrap().k(), 3);
    assert_eq!(Chart::from_bytes(&file[3 * 8 * D..]).unwrap().k(), 0);
    assert!(Chart::from_bytes(&file[8..]).is_err());
    assert!(Chart::from_bytes(&[]).is_err());
    assert!(Chart::from_bytes(&chart_bytes(&q.iter().map(|v| v * 1.01).collect::<Vec<_>>())).is_err());
    let mut nan = file.clone();
    nan[3 * 8 * D..][..8].copy_from_slice(&f64::NAN.to_le_bytes());
    assert!(Chart::from_bytes(&nan).is_err(), "a chart's mean that is not finite");
    let mt: Vec<u8> = means().iter().flat_map(|v| v.to_le_bytes()).collect();
    assert_eq!(position_means(&mt).unwrap(), means());
    assert!(position_means(&mt[8 * D..]).is_err());
}

/// DS against lane GW's own cores, whose first ten tensors have the same index, scale and count, and against the rule
/// written out at tensors past them.
#[test]
fn the_control_model_is_the_lanes_draw() {
    let lane = synthetic_core(32, 192);
    let mut from = 0;
    let first = ["ln1.weight", "ln1.bias", "attn.qkv.weight", "attn.proj.weight", "ln2.weight", "ln2.bias"].map(|n| format!("blocks.0.{n}"));
    for name in ["wte.weight", "wpe.weight", "ln_f.weight", "ln_f.bias"].map(String::from).iter().chain(&first) {
        let v = &drawn()[name].1;
        assert!(same(v, &lane[from..from + v.len()]), "{name}");
        from += v.len();
    }
    let u = |k: u64, i: u64| (at(SEED_GW, k << 32 | i) >> 40) as f64 / 8_388_608.0 - 1.0;
    let end = |name: &str| *drawn()[name].1.last().unwrap() as f64;
    assert_eq!(end("blocks.0.mlp.fc.weight"), u(10, 147_455) / 8.0);
    assert_eq!(end("blocks.0.mlp.proj.weight"), u(11, 147_455) / 8.0);
    assert_eq!(end("blocks.1.ln1.weight"), (1.0 + u(12, 191) / 8.0) as f32 as f64);
    assert_eq!(end("blocks.5.ln2.bias"), u(49, 191) / 32.0);
    assert_eq!(end("blocks.5.mlp.proj.weight"), u(51, 147_455) / 8.0);
    assert!(same(&drawn()["head.weight"].1, &drawn()["wte.weight"].1));
    assert_eq!(sha256(&safetensors(drawn())), "8d060840f57a69a796c552e917008a38f9b46c0fed463a818019232539dfae50");
}

/// The control model's file has v6's own size and count, and a spoiled file is refused.
#[test]
fn the_weights_file_is_read() {
    let file = safetensors(drawn());
    assert_eq!((drawn().len(), file.len()), (TENSORS, WEIGHTS_BYTES));
    assert_eq!(u64::from_le_bytes(file[..8].try_into().unwrap()), 4656);
    let read = Model::from_tensors(|name, _| Ok(drawn()[name].1.clone())).unwrap();
    assert!(same(&read.forward(&bytes(9), None).logp, &model().forward(&bytes(9), None).logp));
    assert!(Model::from_safetensors(&file[..file.len() - 4]).is_err());
    assert!(Model::from_safetensors(&file[..100]).is_err());
    let mut t = drawn().clone();
    t.get_mut("head.weight").unwrap().1[0] += 1.0;
    assert!(Model::from_safetensors(&safetensors(&t)).err().unwrap().contains("tied"));
    t.remove("head.weight");
    assert!(Model::from_safetensors(&safetensors(&t)).is_err());
}

/// The sheet's table file of positions: row `t` is the row `wpe` adds at position `t`.
#[test]
fn the_position_table() {
    let file = model().position_table();
    let wpe = &drawn()["wpe.weight"].1;
    assert_eq!(file.len(), 256 * 192 * 4);
    for (t, c) in [(0, 0), (0, 191), (1, 0), (255, 191)] {
        assert_eq!(file[(t * 192 + c) * 4..][..4], wpe[t * 192 + c].to_le_bytes());
    }
}

/// The removal lines, character for character, on numbers whose text JavaScript's `String` was asked for.
#[test]
fn the_removal_lines() {
    let charts = [("S2".to_string(), chart(&rows(2, 1))), ("m.chart_7".to_string(), chart(&[]))];
    let r = Removed { resumed: true, windows: 16..32, base: 1.5, bits: vec![1.75, 1.5] };
    let want = "{\"cmd\":\"remove\",\"kind\":\"base\",\"stage\":6,\"bits\":{\"d\":1.5,\"x\":\"3ff8000000000000\"}}\n\
        {\"cmd\":\"remove\",\"kind\":\"chart\",\"stage\":6,\"name\":\"S2\",\"k\":2,\"bits\":{\"d\":1.75,\"x\":\"3ffc000000000000\"},\"rise\":{\"d\":0.25,\"x\":\"3fd0000000000000\"},\"sha256\":\"aa\"}\n\
        {\"cmd\":\"remove\",\"kind\":\"chart\",\"stage\":6,\"name\":\"m.chart_7\",\"k\":0,\"bits\":{\"d\":1.5,\"x\":\"3ff8000000000000\"},\"rise\":{\"d\":0,\"x\":\"0000000000000000\"},\"sha256\":\"bb\"}\n";
    assert_eq!(removal_lines(6, &charts, &["aa".into(), "bb".into()], &r), want);
    for (v, d) in [
        (-0.0, "0"), (1.0, "1"), (0.1 + 0.2, "0.30000000000000004"), (-0.000001, "-0.000001"), (0.00001234, "0.00001234"), (1.5e-7, "1.5e-7"), (-1e-7, "-1e-7"),
        (1e20, "100000000000000000000"), (1e21, "1e+21"), (f64::NAN, "\"NaN\""), (f64::NEG_INFINITY, "\"-Infinity\""), (f64::INFINITY, "\"Infinity\""),
    ] {
        assert_eq!(real(v), format!("{{\"d\":{d},\"x\":\"{:016x}\"}}", v.to_bits()));
    }
}

/// A directory of this process's own, taken away at the end.
struct Dir(PathBuf);

impl Dir {
    fn new(name: &str) -> Dir {
        let d = std::env::temp_dir().join(format!("gwd_ref_{}_{name}", std::process::id()));
        std::fs::create_dir_all(&d).unwrap();
        Dir(d)
    }
}

impl Drop for Dir {
    fn drop(&mut self) {
        let _ = std::fs::remove_dir_all(&self.0);
    }
}

fn file(path: &Path) -> Vec<f32> {
    std::fs::read(path).unwrap().chunks_exact(4).map(|c| f32::from_le_bytes(c.try_into().unwrap())).collect()
}

/// The sheet's section 3.1: the mean over the fit's windows at each position.
fn posmean(states: &[f32]) -> Vec<f64> {
    let half = states.len() / (CTX * D) / 2;
    (0..CTX * D).map(|a| (0..half).fold(0.0, |s, w| s + states[w * CTX * D + a] as f64) / half as f64).collect()
}

/// A set of 32 windows of a drawn text, and the removal read on it: resumed or not, the same bits.
#[test]
fn a_set_and_the_removal_on_it() {
    let (n, stage) = (32, 5);
    let mut m = Mix(12);
    let text: Vec<u8> = (0..window_start(n)).map(|_| 97 + (m.next() >> 60) as u8).collect();
    let dir = Dir::new("set");
    let set = dir.0.join("DS");
    let text_of = |w: usize| &text[window_start(w)..][..CTX + 1];

    write_set(model(), &text, &set, n, &[0, stage], true, 2).unwrap();
    let mut names: Vec<_> = std::fs::read_dir(&set).unwrap().map(|e| e.unwrap().file_name().into_string().unwrap()).collect();
    names.sort();
    assert_eq!(names, ["logp.f32", "stage_00.f32", "stage_05.f32"]);
    let (states, logp) = (file(&stage_file(&set, stage)), file(&logp_file(&set)));
    assert_eq!((states.len(), logp.len()), (n * CTX * D, n * CTX * VOC));
    for w in [0, 17, n - 1] {
        let r = model().forward(&text_of(w)[..CTX], None);
        assert!(same(&r.states[0], &file(&stage_file(&set, 0))[w * CTX * D..][..CTX * D]));
        assert!(same(&r.states[stage], &states[w * CTX * D..][..CTX * D]));
        assert!(same(&r.logp, &logp[w * CTX * VOC..][..CTX * VOC]));
    }
    // one stage alone, without the log-probabilities: the same file
    let alone = dir.0.join("alone");
    write_set(model(), &text, &alone, n, &[stage], false, 1).unwrap();
    assert!(!logp_file(&alone).exists());
    assert!(same(&file(&stage_file(&alone, stage)), &states));
    for (n, stages, logp) in [(31, vec![0], true), (0, vec![0], true), (4128, vec![0], true), (32, vec![13], true), (32, vec![], false)] {
        assert!(write_set(model(), &text, &alone, n, &stages, logp, 1).is_err());
    }

    let mt = posmean(&states);
    let charts = || vec![("none".to_string(), chart(&[])), ("c4".to_string(), chart(&rows(4, 6)))];
    let out = dir.0.join("out");
    let read = |set: &Path, stage, mt: &[f64], range, out: Option<&Path>| remove(model(), &text, set, stage, mt, &charts(), range, out, 2);
    let r = read(&set, stage, &mt, None, Some(&out)).unwrap();
    assert!(r.resumed && r.windows == (n / 2..n));
    assert_eq!(r.base.to_bits(), r.bits[0].to_bits());
    assert_ne!(r.base.to_bits(), r.bits[1].to_bits());
    // the files hold the read's half at its own place, and the sheet's bits formed from them are the ones returned
    for (name, bits) in [("none", r.bits[0]), ("c4", r.bits[1])] {
        let f = file(&out.join(format!("{name}.logp.f32")));
        assert_eq!(f.len(), logp.len());
        let (fit, half) = f.split_at(f.len() / 2);
        assert!(fit.iter().all(|v| v.to_bits() == 0));
        assert_eq!(same(half, &logp[f.len() / 2..]), name == "none");
        let mut total = 0.0;
        for w in n / 2..n {
            let mut s = 0.0;
            for t in 0..CTX - 1 {
                s += -(f[(w * CTX + t) * VOC + text_of(w)[t + 1] as usize] as f64);
            }
            total += s;
        }
        assert_eq!(((total / (n / 2 * 255) as f64) / std::f64::consts::LN_2).to_bits(), bits.to_bits());
        let w = n - 3;
        let c = &charts()[(name == "c4") as usize].1;
        assert!(same(&f[w * CTX * VOC..][..CTX * VOC], &model().forward(&text_of(w)[..CTX], Some((c, &mt, stage))).logp));
    }
    // what must be refused: another stage's means, another stage's file, a range outside the set
    assert!(read(&set, 0, &mt, None, None).err().unwrap().contains("position means"));
    assert!(read(&set, stage, &mt, Some(20..33), None).is_err());
    assert!(read(&set, stage, &mt, Some(4..4), None).is_err());
    std::fs::copy(stage_file(&set, stage), stage_file(&set, 7)).unwrap();
    assert!(read(&set, 7, &mt, None, None).err().unwrap().contains("not this model's"));
    assert!(remove(model(), &text, &set, stage, &mt, &[charts().remove(0), charts().remove(0)], None, None, 1).is_err());
    // with no stage file the forward runs from the bytes
    std::fs::remove_file(stage_file(&set, stage)).unwrap();
    let again = read(&set, stage, &mt, None, None).unwrap();
    assert!(!again.resumed);
    assert_eq!((again.base.to_bits(), again.bits[1].to_bits()), (r.base.to_bits(), r.bits[1].to_bits()));
}

#[test]
fn the_threads_keep_the_order() {
    assert_eq!(in_order(100, 4, |i| i * i), (0..100).map(|i| i * i).collect::<Vec<_>>());
}

/// The protocol's own closing numbers, and the build's windows inside the region.
#[test]
fn the_windows_close() {
    assert_eq!(cal1::FIRST + cal1::STRIDE * (cal1::POSITIONS - 1), 19_447_269);
    assert!(cal1::FIRST + cal1::STRIDE * cal1::POSITIONS >= cal1::REGION.1);
    assert_eq!(window_start(0), 17_764_697);
    assert!(window_start(4095) + CTX < cal1::REGION.1);
}

fn published() -> Option<&'static (Model, Vec<u8>)> {
    static P: OnceLock<Option<(Model, Vec<u8>)>> = OnceLock::new();
    let p = P.get_or_init(|| {
        let (w, t) = (std::env::var_os("GWD_WEIGHTS")?, std::env::var_os("GWD_TEXT")?);
        let w = std::fs::read(w).expect("GWD_WEIGHTS names a file that is not read");
        assert_eq!(w.len(), WEIGHTS_BYTES);
        Some((Model::from_safetensors(&w).unwrap(), std::fs::read(t).expect("GWD_TEXT names a file that is not read")))
    });
    if p.is_none() {
        println!("SKIPPED: GWD_WEIGHTS and GWD_TEXT are not both set");
    }
    p.as_ref()
}

#[test]
fn t2_the_score() {
    let Some((model, text)) = published() else { return };
    let b = score(model, text, 2).unwrap();
    println!("T2 score {b:.9}, {:+.3e} from {:.9}", b - cal1::TARGET, cal1::TARGET);
    assert!((b - cal1::TARGET).abs() <= cal1::BAR);
}

#[test]
fn t2_removal_on_the_published_weights() {
    let Some((model, text)) = published() else { return };
    let s = window_start(0);
    removal_at_every_stage(model, &text[s..s + CTX]);
}

/// v6's file written again from its own tensors is v6's file: the layout DS is written in is v6's by bytes.
#[test]
fn t2_the_file_layout_is_v6s() {
    if published().is_none() {
        return;
    }
    let file = std::fs::read(std::env::var_os("GWD_WEIGHTS").unwrap()).unwrap();
    let data = &file[8 + 4656..];
    let mut from = 0;
    let mut t = Tensors::new();
    for (name, (shape, _)) in drawn() {
        let to = from + 4 * shape.iter().product::<usize>();
        t.insert(name.clone(), (shape.clone(), data[from..to].chunks_exact(4).map(|c| f32::from_le_bytes(c.try_into().unwrap())).collect()));
        from = to;
    }
    assert!(safetensors(&t) == file);
}
