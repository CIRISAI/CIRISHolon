//! R22: the f2r tool's commands as the tool runs them ([`f2rcmd::run`], which `examples/f2r.rs` calls), and the
//! `manifest.json` each writes, read back member by member against the test's own terms. Made texts written to
//! scratch files; nets at their start values. No TinyStories is needed.

use holon_reason_train::armio::{self, jstr, Rule};
use holon_reason_train::beat::{Arm, Net};
use holon_reason_train::data::{Source, SCORE_SHA256, VALID_SHA256};
use holon_reason_train::rng::{stream_seed, SplitMix64};
use holon_reason_train::train::Model;
use holon_reason_train::{f2rcmd, logp, sha256, split, stageset, table, train};
use std::path::{Path, PathBuf};

fn scratch(name: &str) -> PathBuf {
    let d = PathBuf::from(env!("CARGO_TARGET_TMPDIR")).join(format!("f2rcmd-{}-{name}", std::process::id()));
    let _ = std::fs::remove_dir_all(&d);
    std::fs::create_dir_all(&d).unwrap();
    d
}

fn made_text(seed: u64, len: usize) -> Vec<u8> {
    let mut r = SplitMix64(seed);
    (0..len)
        .map(|_| {
            let k = r.below(100);
            if k < 75 {
                b"etaoinshrdlucmfwyp"[r.below(18) as usize]
            } else if k < 90 {
                b' '
            } else {
                b".,\nETA"[r.below(6) as usize]
            }
        })
        .collect()
}

fn args(v: &[&str]) -> Vec<String> {
    std::iter::once("f2r").chain(v.iter().copied()).map(String::from).collect()
}

fn s(p: &Path) -> String {
    p.display().to_string()
}

/// A manifest's members, `name -> value` with the value as written (one member a line, as `Manifest::json` writes).
fn members(dir: &Path) -> Vec<(String, String)> {
    let j = std::fs::read_to_string(dir.join("manifest.json")).unwrap();
    let body = j.strip_prefix("{\n  ").unwrap().strip_suffix("\n}\n").unwrap();
    body.split(",\n  ")
        .map(|m| {
            let (k, v) = m.split_once(": ").unwrap();
            (k.trim_matches('"').to_string(), v.to_string())
        })
        .collect()
}

fn member<'a>(m: &'a [(String, String)], k: &str) -> &'a str {
    &m.iter().find(|(a, _)| a == k).unwrap_or_else(|| panic!("the manifest has no member {k}")).1
}

/// Writes arm `arm` at start values to `dir/name`; returns the path and its sha256.
fn weights(arm: Arm, dir: &Path, name: &str) -> (PathBuf, String) {
    let mut net = Net::new(arm, &mut SplitMix64(stream_seed(5, "init")));
    let p = dir.join(name);
    train::save(&p, net.params());
    let sha = sha256::hex(&std::fs::read(&p).unwrap());
    (p, sha)
}

fn text_file(dir: &Path, seed: u64, len: usize) -> (PathBuf, String, Vec<u8>) {
    let b = made_text(seed, len);
    let p = dir.join(format!("text{seed}.txt"));
    std::fs::write(&p, &b).unwrap();
    (p, sha256::hex(&b), b)
}

#[test]
fn a_set_names_its_terms_and_its_turns() {
    let d = scratch("set");
    let (tp, tsha, _) = text_file(&d, 41, 30_000);
    for (arm, turned) in [
        (Arm::Beat, vec![0usize, 0, 0, 0, 0, 1, 1, 1, 1, 1, 2, 2, 2, 2, 2, 0]),
        (Arm::Plain, vec![0usize; 16]),
    ] {
        let (wp, wsha) = weights(arm, &d, &format!("arm_{}.s5.0.bin", arm.tag()));
        let out = d.join(format!("set-{}", arm.tag()));
        let a = args(&[
            "set", "--arm", arm.tag(), "--weights", &s(&wp), "--text", &s(&tp), "--sha256", &tsha, "--windows",
            "stride:1:257:32", "--out", &s(&out),
        ]);
        let printed = f2rcmd::run(&a).unwrap();
        assert!(printed.starts_with(&format!("set arm {} windows stride:1:257:32 N 32 stages 16: ", arm.tag())), "{printed}");
        let m = members(&out);
        assert_eq!(member(&m, "tool"), "\"f2r\"");
        assert_eq!(member(&m, "command"), format!("[{}]", a.iter().map(|x| jstr(x)).collect::<Vec<_>>().join(", ")));
        assert_eq!(member(&m, "arm"), jstr(arm.tag()));
        assert_eq!(member(&m, "weights"), jstr(&s(&wp)));
        assert_eq!(member(&m, "weights_sha256"), jstr(&wsha));
        assert_eq!(member(&m, "text"), jstr(&s(&tp)));
        assert_eq!(member(&m, "text_sha256"), jstr(&tsha));
        assert_eq!(member(&m, "windows"), "\"stride:1:257:32\"");
        assert_eq!(member(&m, "n"), "32");
        assert_eq!(member(&m, "starts_first"), "1");
        assert_eq!(member(&m, "positions"), "128");
        assert_eq!(member(&m, "width"), "192");
        let want: Vec<String> = turned
            .iter()
            .enumerate()
            .map(|(st, t)| format!("{{\"stage\": {st}, \"file\": \"stage_{st:02}.f32\", \"turned\": {t}}}"))
            .collect();
        assert_eq!(member(&m, "stages"), format!("[{}]", want.join(", ")), "arm {}", arm.tag());
        // the files the manifest names are there, at their sizes
        for st in 0..16 {
            assert_eq!(std::fs::metadata(out.join(stageset::stage_name(st))).unwrap().len(), 32 * 128 * 192 * 4);
        }
        assert_eq!(std::fs::metadata(out.join("windows.ctx")).unwrap().len(), 32 * 130);
    }
    // a chosen list of stages: the manifest lists those stages alone
    let (wp, _) = weights(Arm::Beat, &d, "arm_a.s5.0.bin");
    let out = d.join("set-chosen");
    f2rcmd::run(&args(&[
        "set", "--arm", "a", "--weights", &s(&wp), "--text", &s(&tp), "--sha256", &tsha, "--windows", "stride:3:300:32",
        "--out", &s(&out), "--stages", "4,5,10,15",
    ]))
    .unwrap();
    let m = members(&out);
    assert_eq!(
        member(&m, "stages"),
        "[{\"stage\": 4, \"file\": \"stage_04.f32\", \"turned\": 0}, {\"stage\": 5, \"file\": \"stage_05.f32\", \"turned\": 1}, \
         {\"stage\": 10, \"file\": \"stage_10.f32\", \"turned\": 2}, {\"stage\": 15, \"file\": \"stage_15.f32\", \"turned\": 0}]"
    );
    assert!(!out.join("stage_00.f32").exists());
    println!("set manifests: arm, weights, text, rule, N, command and the turned places read back");
}

#[test]
fn a_refused_set_leaves_no_directory() {
    let d = scratch("refused");
    let (tp, tsha, _) = text_file(&d, 42, 30_000);
    let (wp, _) = weights(Arm::Beat, &d, "arm_a.s5.0.bin");
    for (rule, stages, what) in [
        ("stride:0:100:32", None, "start"),
        ("stride:1:100:33", None, "multiple of 32"),
        ("score400", None, "stride"),
        ("stride:1:100:32", Some("16"), "stage 16"),
        ("stride:1:100:32", Some("x"), "stage x"),
    ] {
        let out = d.join(format!("o-{}", what.replace(' ', "_")));
        let mut v = vec![
            "set", "--arm", "a", "--weights", &s(&wp), "--text", &s(&tp), "--sha256", &tsha, "--windows", rule, "--out",
        ]
        .into_iter()
        .map(String::from)
        .collect::<Vec<_>>();
        v.push(s(&out));
        if let Some(st) = stages {
            v.push("--stages".into());
            v.push(st.into());
        }
        let a: Vec<String> = std::iter::once("f2r".to_string()).chain(v).collect();
        let e = f2rcmd::run(&a).err().unwrap_or_else(|| panic!("{rule} {stages:?} is refused"));
        assert!(e.contains(what), "{e}");
        assert!(!out.exists(), "a refused set ({e}) left {} behind", out.display());
    }
    // logp and score refusals
    let out = d.join("o-digest");
    let e = f2rcmd::run(&args(&[
        "logp", "--arm", "a", "--weights", &s(&wp), "--text", &s(&tp), "--sha256", VALID_SHA256, "--windows", "stride:1:1:1",
        "--out", &s(&out),
    ]))
    .unwrap_err();
    assert!(e.contains("refused") && !out.exists(), "{e}");
    let (sp, ssha, _) = text_file(&d, 43, 20_129);
    let e = f2rcmd::run(&args(&["score", "--arm", "a", "--weights", &s(&wp), "--text", &s(&sp), "--sha256", &ssha])).unwrap_err();
    assert!(e.contains("20,130"), "{e}");
    let e = f2rcmd::run(&args(&["score", "--arm", "b", "--weights", &s(&wp), "--text", &s(&tp), "--sha256", &tsha])).unwrap_err();
    assert!(e.contains("names arm a"), "{e}");
    println!("refused sets leave no directory; logp and score refusals");
}

#[test]
fn logp_prints_bits_and_split_reads_its_directory() {
    let d = scratch("logp");
    let (tp, tsha, bytes) = text_file(&d, 44, 30_000);
    let (wp, wsha) = weights(Arm::Plain, &d, "w_plain.bin");
    let out = d.join("lp");
    let a = args(&[
        "logp", "--arm", "b", "--weights", &s(&wp), "--text", &s(&tp), "--sha256", &tsha, "--windows", "stride:100:333:8",
        "--out", &s(&out),
    ]);
    let printed = f2rcmd::run(&a).unwrap();
    // the test's own run of the same windows
    let (mut net, _) = armio::load_net(Arm::Plain, &wp).unwrap();
    let text = holon_reason_train::data::Text { bytes, source: Source::Valid, offset: 0 };
    let starts = Rule::parse("stride:100:333:8").unwrap().starts(text.bytes.len()).unwrap();
    let mut nf = 0.0f64;
    for &st in &starts {
        nf += net.forward(text.window(st, 129));
    }
    let bf = nf / 8.0 / std::f64::consts::LN_2;
    let r = logp::write(&mut net, &text, &starts, &d.join("mine")).unwrap();
    assert_eq!(r.bits_forward.to_bits(), bf.to_bits());
    let want = format!(
        "logp arm b windows stride:100:333:8 N 8: {:.4} bits a character ({:.9}) from logp; {bf:.4} bits a character ({bf:.9}) from forward's nats\n",
        r.bits_logp, r.bits_logp
    );
    assert_eq!(printed, want);
    let m = members(&out);
    assert_eq!(member(&m, "command"), format!("[{}]", a.iter().map(|x| jstr(x)).collect::<Vec<_>>().join(", ")));
    assert_eq!(member(&m, "arm"), "\"b\"");
    assert_eq!(member(&m, "weights_sha256"), jstr(&wsha));
    assert_eq!(member(&m, "text_sha256"), jstr(&tsha));
    assert_eq!(member(&m, "windows"), "\"stride:100:333:8\"");
    assert_eq!(member(&m, "n"), "8");
    assert_eq!(member(&m, "files"), "[\"win.u8\", \"logp.f32\"]");
    // split on the directory: the tool's lines are split::split's numbers
    let win = std::fs::read(out.join("win.u8")).unwrap();
    let lp = armio::read_f32(&out.join("logp.f32")).unwrap();
    let sp = split::split(&win, &lp, 8).unwrap();
    let printed = f2rcmd::run(&args(&["split", "--logp", &s(&out)])).unwrap();
    let mut want = format!("split {} N 8: overall {:.4} bits a character over {} predictions\n", s(&out), sp.overall(), sp.n);
    for c in 0..3 {
        want.push_str(&format!("  {:<6} {:>9} predictions {:.4} bits a character\n", split::NAMES[c], sp.count[c], sp.mean(c)));
    }
    assert_eq!(printed, want);
    assert_eq!(sp.n, 8 * 128);
    println!("{printed}");
}

#[test]
fn table_reads_its_window_argument() {
    let d = scratch("table");
    let (trp, trsha, trb) = text_file(&d, 61, 30_000);
    let (scp, scsha, scb) = text_file(&d, 62, 22_000);
    let tr = holon_reason_train::data::Text { bytes: trb, source: Source::Valid, offset: 0 };
    let sc = holon_reason_train::data::Text { bytes: scb, source: Source::Valid, offset: 0 };
    let base = ["table", "--train", &s(&trp), "--sha256", &trsha, "--text", &s(&scp), "--text-sha256", &scsha];
    for win in [None, Some((4u64, 3usize))] {
        let mut v: Vec<&str> = base.to_vec();
        let w;
        if let Some((a, b)) = win {
            w = format!("{a}:{b}");
            v.extend(["--windows", w.as_str()]);
        }
        let printed = f2rcmd::run(&args(&v)).unwrap();
        let k = table::k0(&tr, win, &sc);
        for (name, r) in [("byte", &k.byte), ("pair", &k.pair)] {
            let line = format!("  {name} table: {:.4} bits a character ({:.9}) over {}; ", r.mean(), r.mean(), r.n);
            assert!(printed.contains(&line), "{win:?}: {line} not in {printed}");
        }
        assert!(printed.contains(&format!("{} pairs", k.tables.n)));
        if win.is_some() {
            assert_eq!(k.tables.n, 48 * 128);
        }
    }
    for bad in ["4", "4:x", "4:3:2"] {
        let mut v: Vec<&str> = base.to_vec();
        v.extend(["--windows", bad]);
        assert!(f2rcmd::run(&args(&v)).unwrap_err().contains("SEED:STEPS"));
    }
    let (shp, shsha, _) = text_file(&d, 63, 20_129);
    let v = ["table", "--train", &s(&trp), "--sha256", &trsha, "--text", &s(&shp), "--text-sha256", &shsha];
    assert!(f2rcmd::run(&args(&v)).unwrap_err().contains("20,130"));
    assert_eq!(f2rcmd::parse_seed_steps("1:1500"), Ok((1, 1500)));
    println!("table: the window argument read, short texts refused");
}

#[test]
fn the_scoring_text_sits_at_its_offset() {
    // ORIGIN-1's scoring text is read as bytes 80,000,000 on of TinyStories-train, under the sealed-range check
    assert_eq!(armio::source_of(SCORE_SHA256), (Source::Train, 80_000_000));
    assert_eq!(armio::source_of(VALID_SHA256), (Source::Valid, 0));
    assert_eq!(armio::source_of(&sha256::hex(b"any other text")), (Source::Valid, 0));
    println!("the scoring text's digest maps to TinyStories-train at 80,000,000");
}
