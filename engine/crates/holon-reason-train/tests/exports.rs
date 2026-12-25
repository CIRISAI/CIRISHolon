//! R52: `f2r export` ([`holon_reason_train::exports`]), the exporter's options RATCHET's plans name, read back against
//! the writers' own `f2r logp` and `f2r set` and against the test's own terms. Nets at their start values on made texts;
//! one test on the exploring pair's trained weights runs when `HRT_SCORE` and `HRT_VALID` are set (as `tests/f2r.rs`
//! does), the weights from `HRT_EXPLORE` (default `/home/user/runs/explore`), and is skipped otherwise.
//!
//! Every comparison is of bits: the export and the writers run the same forward pass and the same `logp::rows`, so
//! there is no tolerance to derive.

use holon_reason_train::armio::{self, jstr, Rule};
use holon_reason_train::beat::{Arm, Net, D, V};
use holon_reason_train::data::{Source, Text};
use holon_reason_train::rng::{stream_seed, SplitMix64};
use holon_reason_train::run::{self, Length, Plan, TrainText};
use holon_reason_train::sha256::{self, Stream};
use holon_reason_train::train::{self, Model, T};
use holon_reason_train::{exports, f2rcmd, gitstate};
use std::path::{Path, PathBuf};

fn scratch(name: &str) -> PathBuf {
    let d = PathBuf::from(env!("CARGO_TARGET_TMPDIR")).join(format!("exports-{}-{name}", std::process::id()));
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

fn weights(arm: Arm, seed: u64, dir: &Path, name: &str) -> PathBuf {
    let mut net = Net::new(arm, &mut SplitMix64(stream_seed(seed, "init")));
    let p = dir.join(name);
    train::save(&p, net.params());
    p
}

fn text_file(dir: &Path, seed: u64, len: usize) -> (PathBuf, String, Vec<u8>) {
    let b = made_text(seed, len);
    let p = dir.join(format!("text{seed}.txt"));
    std::fs::write(&p, &b).unwrap();
    (p, sha256::hex(&b), b)
}

fn f32s(p: &Path) -> Vec<f32> {
    armio::read_f32(p).unwrap()
}

fn u64s(p: &Path) -> Vec<u64> {
    std::fs::read(p).unwrap().chunks_exact(8).map(|c| u64::from_le_bytes(c.try_into().unwrap())).collect()
}

/// The commit the test reads itself, with its own git commands, in the directory `build.rs` read when the crate was
/// built (null when it was built without `build.rs`).
fn my_commit() -> (String, String) {
    let Some(dir) = holon_reason_train::gitstate::BUILT_DIR else {
        return ("null".into(), "null".into());
    };
    let git = |a: &[&str]| {
        std::process::Command::new("git")
            .arg("-C")
            .arg(&dir)
            .args(a)
            .output()
            .ok()
            .filter(|o| o.status.success())
            .map(|o| String::from_utf8_lossy(&o.stdout).trim().to_string())
    };
    match (git(&["rev-parse", "HEAD"]), git(&["status", "--porcelain", "--untracked-files=no", "--", "."])) {
        (Some(h), Some(st)) if h.len() == 40 => (jstr(&h), (st.is_empty()).to_string()),
        _ => ("null".into(), "null".into()),
    }
}

/// Every file the manifest lists is in the directory at its size and digest, and the directory holds no other file.
fn files_match_manifest(dir: &Path) -> Vec<String> {
    let m = members(dir);
    let fl = member(&m, "files");
    let inner = fl.strip_prefix("[{").unwrap().strip_suffix("}]").unwrap();
    let mut names = Vec::new();
    for e in inner.split("}, {") {
        let name = e.split("\"name\": \"").nth(1).unwrap().split('"').next().unwrap().to_string();
        let bytes: u64 = e.split("\"bytes\": ").nth(1).unwrap().split(',').next().unwrap().parse().unwrap();
        let sha = e.split("\"sha256\": \"").nth(1).unwrap().split('"').next().unwrap();
        let b = std::fs::read(dir.join(&name)).unwrap();
        assert_eq!(b.len() as u64, bytes, "{name}: bytes");
        assert_eq!(sha256::hex(&b), sha, "{name}: sha256");
        names.push(name);
    }
    let mut on_disk: Vec<String> =
        std::fs::read_dir(dir).unwrap().map(|e| e.unwrap().file_name().to_string_lossy().to_string()).collect();
    on_disk.sort();
    let mut want = names.clone();
    want.push("manifest.json".into());
    want.sort();
    assert_eq!(on_disk, want, "the directory holds exactly the files the manifest lists");
    names
}

#[test]
fn an_export_writes_what_the_writers_write() {
    let d = scratch("main");
    let (tp, tsha, bytes) = text_file(&d, 71, 30_000);
    let text = Text { bytes: bytes.clone(), source: Source::Valid, offset: 0 };
    let wp = weights(Arm::Beat, 9, &d, "arm_a.s9.1500.bin");
    let wsha = sha256::hex(&std::fs::read(&wp).unwrap());
    let out = d.join("ex");
    let a = args(&[
        "export", "--arm", "a", "--seed", "9", "--weights", &s(&wp), "--text", &s(&tp), "--sha256", &tsha, "--windows",
        "stride:1:300:66", "--out", &s(&out), "--logp", "full,target", "--logp64", "--stages", "0,11,15",
        "--stages-first", "40", "--ctx",
    ]);
    let printed = f2rcmd::run(&a).unwrap();
    // the writers' logp on the same rule
    let lpd = d.join("lp");
    let lp_printed = f2rcmd::run(&args(&[
        "logp", "--arm", "a", "--weights", &s(&wp), "--text", &s(&tp), "--sha256", &tsha, "--windows", "stride:1:300:66",
        "--out", &s(&lpd),
    ]))
    .unwrap();
    let nums = lp_printed.split_once(": ").unwrap().1.trim_end();
    assert_eq!(printed, format!("export arm a s9 windows stride:1:300:66 N 66: {nums}; 10 files\n"));
    assert_eq!(std::fs::read(out.join("win.u8")).unwrap(), std::fs::read(lpd.join("win.u8")).unwrap());
    let full = f32s(&out.join("logp.f32"));
    let lpf = f32s(&lpd.join("logp.f32"));
    assert!(full.iter().zip(&lpf).all(|(x, y)| x.to_bits() == y.to_bits()) && full.len() == lpf.len());
    // the target-only file is the full file's entry at the byte that came
    let win = std::fs::read(out.join("win.u8")).unwrap();
    let tg = f32s(&out.join("logp_target.f32"));
    assert_eq!(tg.len(), 66 * T);
    for j in 0..66 {
        for t in 0..T {
            let y = win[j * 129 + t + 1] as usize;
            assert_eq!(tg[j * T + t].to_bits(), full[(j * T + t) * V + y].to_bits(), "window {j} row {t}");
        }
    }
    // logp64: the full rows of the first 64 windows
    let l64 = f32s(&out.join("logp64.f32"));
    assert_eq!(l64.len(), 64 * T * V);
    assert!(l64.iter().zip(&lpf[..64 * T * V]).all(|(x, y)| x.to_bits() == y.to_bits()));
    // starts.u64: the rule's starts; the text cut there gives win.u8
    let st = u64s(&out.join("starts.u64"));
    let want: Vec<u64> = Rule::parse("stride:1:300:66").unwrap().starts(30_000).unwrap().iter().map(|&x| x as u64).collect();
    assert_eq!(st, want);
    let cut: Vec<u8> = st.iter().flat_map(|&a| bytes[a as usize..a as usize + 129].to_vec()).collect();
    assert_eq!(cut, win);
    // the stages asked for, for the first 40 windows, equal f2r set's; no other stage file
    let setd = d.join("set");
    f2rcmd::run(&args(&[
        "set", "--arm", "a", "--weights", &s(&wp), "--text", &s(&tp), "--sha256", &tsha, "--windows", "stride:1:300:64",
        "--out", &s(&setd), "--stages", "0,11,15",
    ]))
    .unwrap();
    for stg in [0usize, 11, 15] {
        let name = format!("stage_{stg:02}.f32");
        let e = std::fs::read(out.join(&name)).unwrap();
        assert_eq!(e.len(), 40 * T * D * 4, "{name}");
        assert_eq!(e[..], std::fs::read(setd.join(&name)).unwrap()[..40 * T * D * 4], "{name}");
    }
    for stg in (1..11).chain(12..15) {
        assert!(!out.join(format!("stage_{stg:02}.f32")).exists());
    }
    // the sheet's two files: equal to f2r set's on the windows both hold
    let ww = std::fs::read(out.join("windows.win")).unwrap();
    let wc = std::fs::read(out.join("windows.ctx")).unwrap();
    assert_eq!((ww.len(), wc.len()), (66 * 128, 66 * 130));
    assert_eq!(ww[..64 * 128], std::fs::read(setd.join("windows.win")).unwrap()[..]);
    assert_eq!(wc[..64 * 130], std::fs::read(setd.join("windows.ctx")).unwrap()[..]);
    assert_eq!(wc[64 * 130], text.bytes[st[64] as usize - 1]);
    // the manifest: every file with its digest, the command, the commit, the seed
    let names = files_match_manifest(&out);
    assert_eq!(
        names,
        ["win.u8", "starts.u64", "logp.f32", "logp_target.f32", "logp64.f32", "stage_00.f32", "stage_11.f32", "stage_15.f32", "windows.win", "windows.ctx"]
    );
    let m = members(&out);
    assert_eq!(member(&m, "command"), format!("[{}]", a.iter().map(|x| jstr(x)).collect::<Vec<_>>().join(", ")));
    assert_eq!(member(&m, "arm"), "\"a\"");
    assert_eq!(member(&m, "seed"), "9");
    assert_eq!(member(&m, "steps"), "\"1500\"");
    assert_eq!(member(&m, "start"), "false");
    assert_eq!(member(&m, "weights"), jstr(&s(&wp)));
    assert_eq!(member(&m, "weights_sha256"), jstr(&wsha));
    assert_eq!(member(&m, "text_sha256"), jstr(&tsha));
    assert_eq!(member(&m, "windows"), "\"stride:1:300:66\"");
    assert_eq!(member(&m, "n"), "66");
    assert_eq!(member(&m, "positions"), "128");
    let (c, clean) = my_commit();
    assert_eq!(member(&m, "commit"), c);
    assert_eq!(member(&m, "commit_clean"), clean);
    assert_eq!(member(&m, "logp"), "[\"full\", \"target\"]");
    assert_eq!(member(&m, "logp64"), "true");
    assert_eq!(
        member(&m, "stages"),
        "[{\"stage\": 0, \"file\": \"stage_00.f32\", \"turned\": 0, \"windows\": 40}, {\"stage\": 11, \"file\": \"stage_11.f32\", \"turned\": 2, \"windows\": 40}, {\"stage\": 15, \"file\": \"stage_15.f32\", \"turned\": 0, \"windows\": 40}]"
    );
    assert_eq!(member(&m, "ctx"), "true");
    assert!(!m.iter().any(|(k, _)| k == "list"));
    println!("{printed}");
}

/// The trainer's own step-0 file for `arm`, seed `seed`, from `f2 train --save-start --steps 0` as a library call.
fn trainer_start(arm: Arm, seed: u64, dir: &Path) -> Vec<u8> {
    std::fs::create_dir_all(dir).unwrap();
    let tp = dir.join("train.txt");
    let b = made_text(91, 5_000);
    std::fs::write(&tp, &b).unwrap();
    let plan = Plan {
        arm,
        seed,
        length: Length::Cut(0),
        train: TrainText::Named { path: tp.clone(), sha256: sha256::hex(&b) },
        score: None,
        out: Some(dir.join("trainer")),
        score_at: vec![],
        save_start: true,
        align: 1,
    };
    let text = plan.train.load().unwrap();
    run::run(&plan, &text, None, &mut |_| {});
    std::fs::read(dir.join("trainer").join(format!("arm_{}.s{seed}.0.bin", arm.tag()))).unwrap()
}

#[test]
fn a_start_is_the_trainers_step_zero_and_a_list_gives_its_windows() {
    let d = scratch("start");
    let (tp, tsha, bytes) = text_file(&d, 72, 30_000);
    let list = d.join("h.u64");
    let want = [5u64, 1_000, 29_871, 777];
    std::fs::write(&list, want.iter().flat_map(|x| x.to_le_bytes()).collect::<Vec<u8>>()).unwrap();
    for (arm, tag) in [(Arm::Beat, "a"), (Arm::Plain, "b")] {
        let sp = d.join(format!("starts/arm_{tag}.s9.0.bin"));
        let out = d.join(format!("ex-{tag}"));
        let rule = format!("list:{}", s(&list));
        let a = args(&[
            "export", "--arm", tag, "--seed", "9", "--start", &s(&sp), "--text", &s(&tp), "--sha256", &tsha, "--windows",
            &rule, "--out", &s(&out), "--logp", "target",
        ]);
        f2rcmd::run(&a).unwrap();
        let mine = std::fs::read(&sp).unwrap();
        assert_eq!(mine, trainer_start(arm, 9, &d.join(format!("tr-{tag}"))), "arm {tag}: the start equals the trainer's step-0 file");
        let m = members(&out);
        assert_eq!(member(&m, "start"), "true");
        assert_eq!(member(&m, "steps"), "\"0\"");
        assert_eq!(member(&m, "seed"), "9");
        assert_eq!(member(&m, "weights_sha256"), jstr(&sha256::hex(&mine)));
        assert_eq!(member(&m, "list"), jstr(&s(&list)));
        assert_eq!(member(&m, "list_sha256"), jstr(&sha256::hex(&std::fs::read(&list).unwrap())));
        assert_eq!(member(&m, "n"), "4");
        assert_eq!(files_match_manifest(&out), ["win.u8", "starts.u64", "logp_target.f32"]);
        // the list's windows, in its order; starts.u64 is the list's bytes
        assert_eq!(std::fs::read(out.join("starts.u64")).unwrap(), std::fs::read(&list).unwrap());
        let win = std::fs::read(out.join("win.u8")).unwrap();
        let cut: Vec<u8> = want.iter().flat_map(|&x| bytes[x as usize..x as usize + 129].to_vec()).collect();
        assert_eq!(win, cut);
        // a second export of the same start keeps the file; a file of other bytes is refused
        f2rcmd::run(&a.iter().map(|x| if *x == s(&out) { s(&out.with_extension("2")) } else { x.clone() }).collect::<Vec<_>>()).unwrap();
        assert_eq!(std::fs::read(&sp).unwrap(), mine);
        let mut bad = mine.clone();
        bad[100] ^= 1;
        std::fs::write(&sp, &bad).unwrap();
        let o3 = s(&out.with_extension("3"));
        let e = f2rcmd::run(&a.iter().map(|x| if *x == s(&out) { o3.clone() } else { x.clone() }).collect::<Vec<_>>()).unwrap_err();
        assert!(e.contains("other bytes") && !Path::new(&o3).exists(), "{e}");
        // the start's name is the trainer's
        let e = f2rcmd::run(&args(&[
            "export", "--arm", tag, "--seed", "9", "--start", &s(&d.join("start.bin")), "--text", &s(&tp), "--sha256", &tsha,
            "--windows", &rule, "--out", &s(&d.join("o-name")), "--logp", "target",
        ]))
        .unwrap_err();
        assert!(e.contains(&format!("arm_{tag}.s9.0.bin")), "{e}");
    }
    // a list start that leaves the text, an empty list, a list of a broken length
    let text = Text { bytes: bytes.clone(), source: Source::Valid, offset: 0 };
    for (b, what) in [
        (29_872u64.to_le_bytes().to_vec(), "leaves the text"),
        (Vec::new(), "whole count"),
        (vec![0u8; 12], "whole count"),
    ] {
        std::fs::write(&list, &b).unwrap();
        let e = exports::rule_starts(&format!("list:{}", s(&list)), &text).unwrap_err();
        assert!(e.contains(what), "{e}");
    }
    println!("starts of arms a and b equal the trainer's step-0 files; the list's windows read back");
}

#[test]
fn a_window_in_the_sealed_range_is_refused() {
    let d = scratch("sealed");
    // a text at byte 83,990,000 of TinyStories-train: windows from byte 9,872 on meet the sealed range
    let text = Text { bytes: made_text(73, 20_000), source: Source::Train, offset: 83_990_000 };
    let list = d.join("l.u64");
    for (st, ok) in [(100u64, true), (9_871, true), (9_872, false), (12_000, false)] {
        std::fs::write(&list, st.to_le_bytes()).unwrap();
        let r = exports::rule_starts(&format!("list:{}", s(&list)), &text);
        assert_eq!(r.is_ok(), ok, "start {st}: {r:?}");
        if !ok {
            assert!(r.unwrap_err().contains("sealed"));
        }
    }
    assert!(exports::rule_starts("stride:9800:100:2", &text).unwrap_err().contains("sealed"));
    // the byte before a window, past the sealed range's end, is in it
    let past = Text { bytes: made_text(74, 20_000), source: Source::Train, offset: 89_995_000 };
    assert!(exports::ctx_check(&past, &[5_001]).is_ok());
    assert!(exports::ctx_check(&past, &[5_000]).unwrap_err().contains("sealed"));
    assert!(exports::ctx_check(&past, &[0]).unwrap_err().contains("byte 0"));
    println!("windows and bytes before them in the sealed range are refused");
}

#[test]
fn refused_exports_leave_nothing_behind() {
    let d = scratch("refused");
    let (tp, tsha, _) = text_file(&d, 75, 30_000);
    let wp = weights(Arm::Beat, 9, &d, "arm_a.s9.1500.bin");
    let w5 = weights(Arm::Beat, 5, &d, "arm_a.s5.1500.bin");
    let full = |extra: &[&str], arm: &str, w: &Path, rule: &str| -> Vec<String> {
        let tps = s(&tp);
        let mut v = vec!["export", "--arm", arm, "--seed", "9", "--text", tps.as_str(), "--sha256", &tsha, "--windows", rule];
        let ws = s(w);
        v.extend(["--weights", ws.as_str()]);
        v.extend(extra.iter().copied());
        args(&v)
    };
    let full_ok = d.join("busy");
    std::fs::create_dir_all(&full_ok).unwrap();
    std::fs::write(full_ok.join("x"), b"x").unwrap();
    let cases: Vec<(Vec<String>, &str)> = vec![
        (full(&["--logp", "target"], "f", &wp, "stride:1:300:2"), "read path"),
        (full(&["--logp", "target"], "a", &w5, "stride:1:300:2"), "names seed 5"),
        (full(&["--logp", "target", "--start", &s(&d.join("arm_a.s9.0.bin"))], "a", &wp, "stride:1:300:2"), "together"),
        (full(&["--logp", "logits"], "a", &wp, "stride:1:300:2"), "--logp logits"),
        (full(&["--logp", "target,target"], "a", &wp, "stride:1:300:2"), "--logp target"),
        (full(&["--logp", "target", "--logp64"], "a", &wp, "stride:1:300:63"), "first 64"),
        (full(&["--logp", "target", "--stages", "16"], "a", &wp, "stride:1:300:2"), "stage 16"),
        (full(&["--logp", "target", "--stages", "15,11"], "a", &wp, "stride:1:300:2"), "rising"),
        (full(&["--logp", "target", "--stages-first", "1"], "a", &wp, "stride:1:300:2"), "needs --stages"),
        (full(&["--logp", "target", "--stages", "15", "--stages-first", "3"], "a", &wp, "stride:1:300:2"), "--stages-first 3"),
        (full(&["--logp", "target", "--stages", "15", "--stages-first", "0"], "a", &wp, "stride:1:300:2"), "--stages-first 0"),
        (full(&["--logp", "target", "--ctx"], "a", &wp, "stride:0:300:2"), "byte 0"),
        (full(&["--logp", "target", "--bogus", "1"], "a", &wp, "stride:1:300:2"), "unknown flag"),
        (full(&["--logp", "target", "--logp", "full"], "a", &wp, "stride:1:300:2"), "twice"),
        (full(&["--logp", "target"], "a", &wp, "stride:29800:300:2"), "leaves the text"),
        (full(&[], "a", &wp, "stride:1:300:2"), "--logp is needed"),
    ];
    for (i, (mut a, what)) in cases.into_iter().enumerate() {
        let out = d.join(format!("o{i}"));
        a.extend(["--out".to_string(), s(&out)]);
        let e = f2rcmd::run(&a).err().unwrap_or_else(|| panic!("case {i} ({what}) is refused"));
        assert!(e.contains(what), "case {i}: {e}");
        assert!(!out.exists(), "case {i} ({e}) left {} behind", out.display());
    }
    assert!(!d.join("arm_a.s9.0.bin").exists(), "a refused export wrote its start");
    // a start correctly named, refused after it is drawn: no start file and no folder for it
    let start_case = |i: usize, rule: &str, out: &Path, what: &str| {
        let sp = d.join(format!("st{i}")).join("arm_a.s9.0.bin");
        let sp = if what == "lies in" { out.join("arm_a.s9.0.bin") } else { sp };
        let e = f2rcmd::run(&args(&[
            "export", "--arm", "a", "--seed", "9", "--start", &s(&sp), "--text", &s(&tp), "--sha256", &tsha, "--windows", rule,
            "--out", &s(out), "--logp", "target",
        ]))
        .err()
        .unwrap_or_else(|| panic!("start case {i} ({what}) is refused"));
        assert!(e.contains(what), "start case {i}: {e}");
        assert!(!sp.exists() && !sp.parent().unwrap().join("arm_a.s9.0.bin").exists(), "start case {i} ({e}) wrote its start");
        if what != "not empty" {
            assert!(!out.exists(), "start case {i} ({e}) left {} behind", out.display());
        }
        if what != "lies in" {
            assert!(!sp.parent().unwrap().exists(), "start case {i} ({e}) made the start's folder");
        }
    };
    start_case(1, "stride:29800:300:2", &d.join("so1"), "leaves the text");
    start_case(2, "stride:1:300:2", &full_ok, "not empty");
    start_case(3, "stride:1:300:2", &d.join("so3"), "lies in");
    start_case(4, "stride:1:300:2", &d.join("so4").join("..").join("so4"), "lies in");
    let mut a = full(&["--logp", "target"], "a", &wp, "stride:1:300:2");
    a.extend(["--out".to_string(), s(&full_ok)]);
    assert!(f2rcmd::run(&a).unwrap_err().contains("not empty"));
    println!("refused exports leave no directory and no start file");
}

#[test]
fn split_reads_the_sheets_records_in_place_of_win_u8() {
    let d = scratch("names");
    let (tp, tsha, _) = text_file(&d, 76, 30_000);
    let wp = weights(Arm::Plain, 9, &d, "arm_b.s9.1500.bin");
    let x = d.join("x");
    f2rcmd::run(&args(&[
        "export", "--arm", "b", "--seed", "9", "--weights", &s(&wp), "--text", &s(&tp), "--sha256", &tsha, "--windows",
        "stride:1:300:32", "--out", &s(&x), "--logp", "full", "--ctx",
    ]))
    .unwrap();
    let set = d.join("set");
    f2rcmd::run(&args(&[
        "set", "--arm", "b", "--weights", &s(&wp), "--text", &s(&tp), "--sha256", &tsha, "--windows", "stride:1:300:32",
        "--out", &s(&set), "--stages", "15",
    ]))
    .unwrap();
    assert!(!set.join("win.u8").exists());
    let body = |p: &Path| f2rcmd::run(&args(&["split", "--logp", &s(p)])).unwrap().split_once(" N ").unwrap().1.to_string();
    let from_win = body(&x);
    assert_eq!(body(&set), from_win, "a set's windows.ctx reads as win.u8");
    // win.u8 equals the records' bytes 1 to 129
    let ctx = std::fs::read(x.join("windows.ctx")).unwrap();
    let w: Vec<u8> = ctx.chunks_exact(130).flat_map(|r| r[1..].to_vec()).collect();
    assert_eq!(w, std::fs::read(x.join("win.u8")).unwrap());
    // both present and different: refused
    let mut bad = w.clone();
    bad[129 * 3 + 7] ^= 1;
    std::fs::write(x.join("win.u8"), &bad).unwrap();
    assert!(f2rcmd::run(&args(&["split", "--logp", &s(&x)])).unwrap_err().contains("different windows"));
    let e = f2rcmd::run(&args(&["split", "--logp", &s(&d)])).unwrap_err();
    assert!(e.contains("neither"), "{e}");
    println!("split {from_win}");
}

#[test]
fn the_stream_digest_is_the_whole_digest() {
    let mut r = SplitMix64(77);
    for len in [0usize, 1, 55, 56, 63, 64, 65, 127, 128, 1000, 4097] {
        let b: Vec<u8> = (0..len).map(|_| r.below(256) as u8).collect();
        let mut h = Stream::new();
        let mut i = 0;
        while i < len {
            let k = (r.below(70) as usize + 1).min(len - i);
            h.update(&b[i..i + k]);
            i += k;
        }
        assert_eq!(h.finish(), sha256::hex(&b), "length {len}");
    }
    assert_eq!(Stream::new().finish(), "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855");
}

#[test]
fn names_of_weights_files() {
    let p = |x: &str| PathBuf::from(x);
    assert_eq!(exports::name_seed(&p("/r/arm_a.s9.1500.bin")), Some(9));
    assert_eq!(exports::name_seed(&p("arm_b.s12.r500.bin")), Some(12));
    assert_eq!(exports::name_seed(&p("w.bin")), None);
    assert_eq!(exports::name_steps(&p("arm_a.s9.1500.bin")).as_deref(), Some("1500"));
    assert_eq!(exports::name_steps(&p("arm_f.s9.r500.bin")).as_deref(), Some("r500"));
    assert_eq!(exports::name_steps(&p("arm_a.s9.0.bin")).as_deref(), Some("0"));
    assert_eq!(exports::name_steps(&p("w.bin")), None);
}

/// The exploring pair's trained weights on ORIGIN-1's scoring text: the export's bits from the forward pass are the
/// trainer's own score bit for bit, and the target-only file is the full file's target column.
fn explore(arm: Arm) {
    let (Some(_), Some(sc)) = (std::env::var_os("HRT_VALID"), std::env::var_os("HRT_SCORE")) else {
        println!("HRT_VALID and HRT_SCORE not set: skipped");
        return;
    };
    let dir = PathBuf::from(std::env::var("HRT_EXPLORE").unwrap_or_else(|_| "/home/user/runs/explore".into()));
    let wp = dir.join(format!("arm_{}.s9.1500.bin", arm.tag()));
    let d = scratch(&format!("explore-{}", arm.tag()));
    let sp = PathBuf::from(sc);
    let ssha = holon_reason_train::data::SCORE_SHA256;
    let out = d.join("score400");
    let printed = f2rcmd::run(&args(&[
        "export", "--arm", arm.tag(), "--seed", "9", "--weights", &s(&wp), "--text", &s(&sp), "--sha256", ssha, "--windows",
        "score400", "--out", &s(&out), "--logp", "full,target", "--stages", "11,15",
    ]))
    .unwrap();
    let (mut net, _) = armio::load_net(arm, &wp).unwrap();
    let text = Text::score(&sp);
    let b = train::score(&mut net, &text);
    assert!(printed.contains(&format!("{b:.4} bits a character ({b:.9}) from forward's nats")), "{printed} against {b:.9}");
    let win = std::fs::read(out.join("win.u8")).unwrap();
    let full = f32s(&out.join("logp.f32"));
    let tg = f32s(&out.join("logp_target.f32"));
    for j in 0..400 {
        for t in 0..T {
            assert_eq!(tg[j * T + t].to_bits(), full[(j * T + t) * V + win[j * 129 + t + 1] as usize].to_bits());
        }
    }
    files_match_manifest(&out);
    // the stride rule's first 64 windows: logp64 equals the writers' full logp
    let out2 = d.join("stride");
    f2rcmd::run(&args(&[
        "export", "--arm", arm.tag(), "--seed", "9", "--weights", &s(&wp), "--text", &s(&sp), "--sha256", ssha, "--windows",
        "stride:0:129:100", "--out", &s(&out2), "--logp", "target", "--logp64",
    ]))
    .unwrap();
    let lpd = d.join("lp");
    f2rcmd::run(&args(&[
        "logp", "--arm", arm.tag(), "--weights", &s(&wp), "--text", &s(&sp), "--sha256", ssha, "--windows", "stride:0:129:64",
        "--out", &s(&lpd),
    ]))
    .unwrap();
    assert_eq!(std::fs::read(out2.join("logp64.f32")).unwrap(), std::fs::read(lpd.join("logp.f32")).unwrap());
    let tg2 = f32s(&out2.join("logp_target.f32"));
    let l64 = f32s(&lpd.join("logp.f32"));
    let w2 = std::fs::read(out2.join("win.u8")).unwrap();
    for j in 0..64 {
        for t in 0..T {
            assert_eq!(tg2[j * T + t].to_bits(), l64[(j * T + t) * V + w2[j * 129 + t + 1] as usize].to_bits());
        }
    }
    println!("{printed}");
    let _ = std::fs::remove_dir_all(&d);
}

#[test]
fn explore_a() {
    explore(Arm::Beat);
}

#[test]
fn explore_b() {
    explore(Arm::Plain);
}

/// Counts the address space cannot hold, and strides that pass 2^64, are refused before anything is allocated
/// (10^14 starts are 8 x 10^14 bytes, over the 2^47 bytes of an x86-64 process's address space).
#[test]
fn rules_too_large_for_memory_or_past_2_64_are_refused() {
    let len = 30_000usize;
    for (rule, what) in [
        ("stride:0:0:100000000000000", "cannot be held in memory"),
        ("train:9:0:100000000000000", "cannot be held in memory"),
        ("train:9:18446744073709551615:2", "pass 2^64"),
        ("stride:1:18446744073709551615:2", "byte 18446744073709551616 leaves the text"),
        ("stride:1:300:101", "byte 30001 leaves the text"),
        ("stride:29800:300:2", "byte 29800 leaves the text"),
    ] {
        let e = Rule::parse(rule).unwrap().starts(len).unwrap_err();
        assert!(e.contains(what), "{rule}: {e}");
    }
    // the last window that fits is kept, and stride 0 repeats one window
    assert_eq!(Rule::parse("stride:1:300:100").unwrap().starts(len).unwrap().last(), Some(&29_701));
    assert_eq!(Rule::parse("stride:29871:0:3").unwrap().starts(len).unwrap(), vec![29_871; 3]);
    println!("too large or past 2^64: refused");
}

fn git_in(dir: &Path, a: &[&str]) -> String {
    let o = std::process::Command::new("git")
        .arg("-C")
        .arg(dir)
        .args(["-c", "user.name=t", "-c", "user.email=t@t", "-c", "commit.gpgsign=false"])
        .args(a)
        .output()
        .unwrap();
    assert!(o.status.success(), "git {a:?}: {}", String::from_utf8_lossy(&o.stderr));
    String::from_utf8_lossy(&o.stdout).trim().to_string()
}

/// The checkout reader on a made repository: its HEAD, clean, then not clean once a tracked file changes; and the
/// manifest names the commit the binary was built from, not the checkout `HRT_GIT_DIR` names when the export runs.
#[test]
fn the_manifest_names_the_build_and_a_changed_file_is_not_clean() {
    let d = scratch("git");
    let r = d.join("repo");
    std::fs::create_dir_all(&r).unwrap();
    git_in(&r, &["init", "-q"]);
    std::fs::write(r.join("f.txt"), b"one").unwrap();
    git_in(&r, &["add", "f.txt"]);
    git_in(&r, &["commit", "-q", "-m", "one"]);
    std::fs::write(r.join("f.txt"), b"two").unwrap();
    git_in(&r, &["commit", "-q", "-am", "two"]);
    let head = git_in(&r, &["rev-parse", "HEAD"]);
    assert_eq!(gitstate::checkout(&r), Some((head.clone(), true)));
    std::fs::write(r.join("f.txt"), b"three").unwrap();
    assert_eq!(gitstate::checkout(&r), Some((head.clone(), false)));
    assert_eq!(gitstate::checkout(&d), None);
    // an export run with HRT_GIT_DIR on the made repository
    let (tp, tsha, _) = text_file(&d, 78, 30_000);
    let wp = weights(Arm::Plain, 9, &d, "arm_b.s9.1500.bin");
    let out = d.join("ex");
    let before = std::env::var_os("HRT_GIT_DIR");
    std::env::set_var("HRT_GIT_DIR", &r);
    let res = f2rcmd::run(&args(&[
        "export", "--arm", "b", "--seed", "9", "--weights", &s(&wp), "--text", &s(&tp), "--sha256", &tsha, "--windows",
        "stride:1:300:2", "--out", &s(&out), "--logp", "target",
    ]));
    match before {
        Some(v) => std::env::set_var("HRT_GIT_DIR", v),
        None => std::env::remove_var("HRT_GIT_DIR"),
    }
    res.unwrap();
    let m = members(&out);
    let (c, clean) = my_commit();
    assert_eq!(member(&m, "commit"), c);
    assert_eq!(member(&m, "commit_clean"), clean);
    assert_ne!(member(&m, "commit"), jstr(&head));
    let _ = std::fs::remove_dir_all(&d);
    println!("made repository: {head} clean, then not clean; the manifest names the build: {c}");
}
