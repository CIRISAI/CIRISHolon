//! The reasoning tier's reference (`engine/kernel/briefs/REASON.md`, part 5, T2). The first tests need no file: they
//! run on weights drawn here. The last three read the model and the text from the files that GWD_WEIGHTS and GWD_TEXT
//! name, and print that they are skipped when either is unset.

use holon_kernel_ref::goldworm_dense::{cal1, in_order, score, window_bits, window_start, Chart, Model, Run, STAGES, TENSORS, WEIGHTS_BYTES};
use holon_kernel_ref::reason::Mix;
use std::collections::BTreeMap;
use std::sync::OnceLock;
use trace_engine::{exp_, gelu, ln, sum_dot, CTX, D, FF, HD, NH, NL, VOC};

type Tensors = BTreeMap<String, (Vec<usize>, Vec<f32>)>;

/// The model's shape with every weight drawn, at the scales a trained model has.
fn drawn() -> &'static Tensors {
    static T: OnceLock<Tensors> = OnceLock::new();
    T.get_or_init(|| {
        let mut m = Mix(20261224);
        let mut t = Tensors::new();
        Model::from_tensors(|name, shape| {
            let (mid, half) = if name.contains("ln") && name.ends_with("weight") { (1.0, 0.3) } else { (0.0, 0.15) };
            let n = shape.iter().product();
            let v: Vec<f32> = match name {
                "head.weight" => t["wte.weight"].1.clone(),
                _ => (0..n).map(|_| mid + half * m.unit() as f32).collect(),
            };
            t.insert(name.into(), (shape.to_vec(), v.clone()));
            Ok(v)
        })
        .unwrap();
        t
    })
}

fn model() -> &'static Model {
    static M: OnceLock<Model> = OnceLock::new();
    M.get_or_init(|| Model::from_tensors(|name, _| Ok(drawn()[name].1.clone())).unwrap())
}

fn bytes(n: usize) -> Vec<u8> {
    let mut m = Mix(5);
    (0..n).map(|_| m.next() as u8).collect()
}

fn same(a: &[f32], b: &[f32]) -> bool {
    a.len() == b.len() && a.iter().zip(b).all(|(x, y)| x.to_bits() == y.to_bits())
}

/// `k` orthonormal rows from drawn ones, by Gram and Schmidt in f64, twice over.
fn rows(k: usize, seed: u64) -> Vec<f32> {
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
    q.concat().iter().map(|a| *a as f32).collect()
}

fn mean() -> Vec<f32> {
    let mut m = Mix(9);
    (0..D).map(|_| m.unit() as f32).collect()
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
    Chart::new(vec![], mean()).unwrap().remove(&mut y);
    assert!(same(&x, &y));
}

#[test]
fn every_direction_removed_is_the_mean() {
    let mut m = Mix(31);
    for q in [(0..D * D).map(|i| if i % (D + 1) == 0 { 1.0 } else { 0.0 }).collect(), rows(D, 3)] {
        let mu = mean();
        let mut x: Vec<f32> = (0..D).map(|_| 4.0 * m.unit() as f32).collect();
        // what is left is (I - Q^T Q)(x - mu): at most the size of I - Q Q^T times the size of x - mu
        let mut gap = 0f64;
        for (i, a) in q.chunks_exact(D).enumerate() {
            for (j, b) in q.chunks_exact(D).enumerate() {
                let dot: f64 = a.iter().zip(b).map(|(a, b)| *a as f64 * *b as f64).sum();
                gap += (dot - if i == j { 1.0 } else { 0.0 }).powi(2);
            }
        }
        let far = x.iter().zip(&mu).map(|(a, b)| (*a as f64 - *b as f64).powi(2)).sum::<f64>().sqrt();
        let bound = gap.sqrt() * far + 2f64.powi(-24) + 1e-12;
        assert!(bound < 1e-4, "the bound is {bound}");
        Chart::new(q, mu.clone()).unwrap().remove(&mut x);
        for (a, b) in x.iter().zip(&mu) {
            assert!((*a as f64 - *b as f64).abs() <= bound, "{a} for {b}, bound {bound}");
        }
    }
}

/// A part of the directions removed: the chart's coordinates are the mean's, the state's others stay.
#[test]
fn a_chart_removed_leaves_the_others() {
    let q = rows(12, 8);
    let (out, kept) = q.split_at(5 * D);
    let mu = mean();
    let x: Vec<f32> = bytes(D).iter().map(|b| *b as f32 / 64.0 - 2.0).collect();
    let mut y = x.clone();
    Chart::new(out.to_vec(), mu.clone()).unwrap().remove(&mut y);
    let at = |r: &[f32], v: &[f32]| -> f64 { r.iter().zip(v).map(|(a, b)| *a as f64 * *b as f64).sum() };
    for r in out.chunks_exact(D) {
        assert!((at(r, &y) - at(r, &mu)).abs() < 1e-5);
        assert!((at(r, &x) - at(r, &mu)).abs() > 1e-2, "the plant is zero");
    }
    for r in kept.chunks_exact(D) {
        assert!((at(r, &y) - at(r, &x)).abs() < 1e-5);
    }
}

/// At each stage: no direction changes no bit; a chart leaves every earlier stage, changes its own and what follows.
fn removal_at_every_stage(model: &Model, window: &[u8]) {
    let none = Chart::new(vec![], mean()).unwrap();
    let chart = Chart::new(rows(8, 77), mean()).unwrap();
    let base = model.forward(window, None);
    let all = |r: &Run| r.states.iter().zip(&base.states).all(|(a, b)| same(a, b)) && same(&r.logp, &base.logp);
    for stage in 0..STAGES {
        assert!(all(&model.forward(window, Some((&none, stage)))), "0 directions at stage {stage} changed a bit");
        let r = model.forward(window, Some((&chart, stage)));
        for s in 0..STAGES {
            assert_eq!(same(&r.states[s], &base.states[s]), s < stage, "stage {s} with the chart removed at {stage}");
        }
        let mut x = base.states[stage].clone();
        x.chunks_exact_mut(D).for_each(|row| chart.remove(row));
        assert!(same(&x, &r.states[stage]), "stage {stage} is not the stream with the chart removed");
        assert!(!same(&r.logp, &base.logp), "the removal at stage {stage} did not reach the output");
    }
}

#[test]
fn removal_on_drawn_weights() {
    removal_at_every_stage(model(), &bytes(24));
}

#[test]
fn a_chart_that_is_not_one_is_refused() {
    let q = rows(3, 4);
    assert!(Chart::new(q.iter().map(|v| v * 1.01).collect(), mean()).is_err());
    assert!(Chart::new(q[..D + 1].to_vec(), mean()).is_err());
    assert!(Chart::new(vec![], vec![f32::NAN; D]).is_err());
    let file: Vec<u8> = q.iter().chain(&mean()).flat_map(|v| v.to_le_bytes()).collect();
    assert_eq!(Chart::from_bytes(&file).unwrap().k(), 3);
    assert_eq!(Chart::from_bytes(&file[3 * 4 * D..]).unwrap().k(), 0);
    assert!(Chart::from_bytes(&file[4..]).is_err());
    // the same chart written as f64 is refused, not read as another chart
    let wide: Vec<u8> = q.iter().chain(&mean()).flat_map(|v| (*v as f64).to_le_bytes()).collect();
    assert!(Chart::from_bytes(&wide).is_err());
}

/// The drawn weights written as a safetensors file read back to the same model; a spoiled file is refused.
#[test]
fn the_weights_file_is_read() {
    let write = |t: &Tensors| -> Vec<u8> {
        let (mut head, mut data) = (vec![], vec![]);
        for (name, (shape, v)) in t {
            let from = data.len();
            data.extend(v.iter().flat_map(|x| x.to_le_bytes()));
            head.push(format!("\"{name}\": {{\"dtype\":\"F32\", \"shape\":{shape:?}, \"data_offsets\":[{from}, {}]}}", data.len()));
        }
        let head = format!("{{{}}}", head.join(","));
        [&(head.len() as u64).to_le_bytes()[..], head.as_bytes(), &data].concat()
    };
    let file = write(drawn());
    let read = Model::from_safetensors(&file).unwrap();
    assert!(same(&read.forward(&bytes(9), None).logp, &model().forward(&bytes(9), None).logp));
    assert!(Model::from_safetensors(&file[..file.len() - 4]).is_err());
    assert!(Model::from_safetensors(&file[..100]).is_err());
    let mut t = drawn().clone();
    t.get_mut("head.weight").unwrap().1[0] += 1.0;
    assert!(Model::from_safetensors(&write(&t)).err().unwrap().contains("tied"));
    t.remove("head.weight");
    assert!(Model::from_safetensors(&write(&t)).is_err());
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
    let b = score(model, text, 4).unwrap();
    println!("T2 score {b:.9}, {:+.3e} from {:.9}", b - cal1::TARGET, cal1::TARGET);
    assert!((b - cal1::TARGET).abs() <= cal1::BAR);
}

#[test]
fn t2_removal_on_the_published_weights() {
    let Some((model, text)) = published() else { return };
    let s = window_start(0);
    removal_at_every_stage(model, &text[s..s + CTX]);
}

#[test]
fn t2_no_direction_removed_keeps_the_bits_a_character() {
    let Some((model, text)) = published() else { return };
    let none = Chart::new(vec![], mean()).unwrap();
    let base = window_bits(model, text, None, 0, 2, 2).unwrap();
    let kept = window_bits(model, text, Some((&none, 6)), 0, 2, 2).unwrap();
    assert_eq!(base.to_bits(), kept.to_bits());
    assert!(window_bits(model, text, None, 4095, 2, 1).is_err());
}
