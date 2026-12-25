//! R39, line KM of REASON.md part 6.3: the 5-byte counted table and arm (a) at seed 9 read together (`src/mix.rs`).
//!
//! ```text
//! km dev    [--out DIR]   draw the 400 held-out windows and write them (held_starts.txt, held_win.u8)
//! km read   [--out DIR]   the reproduction, the weights, both bars, the gate's table, the reads with no bar
//! km export [--out DIR]   arm (a)'s f32 rows on the scoring and the held-out windows, and the two window files
//! ```
//! Texts: `--train PATH` (TinyStories-valid, checked by digest), `--score PATH` (ORIGIN-1's scoring text, checked by
//! digest); weights `--arm-a PATH`, `--arm-b PATH`. DIR defaults to /home/user/runs/km.

use holon_reason_train::beat::{Arm, Net, V};
use holon_reason_train::data::Text;
use holon_reason_train::mix::{self, Fit, Reads, ArmPart, TablePart, GATES, KMAX, NBIN, WIN, EDGES};
use holon_reason_train::ntable::{self, Mode};
use holon_reason_train::rng::{stream_seed, SplitMix64};
use holon_reason_train::train::{score_starts, RECIPE};
use holon_reason_train::{armio, sha256};
use std::path::PathBuf;
use std::time::Instant;

const TRAIN: &str = "/home/user/data/tinystories-valid/TinyStories-valid.txt";
const SCORE: &str = "/home/user/data/tinystories-score/TinyStories-train.80000000-82000000.bin";
const ARM_A: &str = "/home/user/runs/explore/arm_a.s9.1500.bin";
const ARM_B: &str = "/home/user/runs/explore/arm_b.s9.1500.bin";
const OUT: &str = "/home/user/runs/km";
const FIRST: usize = 3_072_000;
const SEED: u64 = 9;
const STEPS: usize = 1_500;
const LN2: f64 = std::f64::consts::LN_2;

fn arg(a: &[String], name: &str) -> Option<String> {
    a.iter().position(|x| x == name).and_then(|i| a.get(i + 1).cloned())
}

fn die(msg: &str) -> ! {
    eprintln!("km: {msg}");
    std::process::exit(2)
}

struct Ctx {
    train: Text,
    score: Text,
    starts: Vec<usize>,
    held: mix::Draw,
    out: PathBuf,
    arm_a: PathBuf,
    arm_b: PathBuf,
}

fn ctx(a: &[String]) -> Ctx {
    let score = Text::score(&PathBuf::from(arg(a, "--score").unwrap_or(SCORE.into())));
    let train = Text::valid(&PathBuf::from(arg(a, "--train").unwrap_or(TRAIN.into())));
    let starts: Vec<usize> = score_starts(score.bytes.len(), 400).into_iter().map(|s| s as usize).collect();
    let out = PathBuf::from(arg(a, "--out").unwrap_or(OUT.into()));
    std::fs::create_dir_all(&out).unwrap_or_else(|e| die(&e.to_string()));
    let used = mix::training_starts(train.bytes.len(), SEED, STEPS);
    let drawn = ntable::drawn_windows(&train, SEED, STEPS);
    let same = used.iter().zip(&drawn).filter(|(s, w)| train.window(**s, WIN) == w.as_slice()).count();
    println!("training windows of seed {SEED}, {STEPS} steps: {} starts; {same} of {} equal ntable::drawn_windows", used.len(), drawn.len());
    if same != drawn.len() || used.len() != drawn.len() || drawn.len() != STEPS * RECIPE.batch {
        die("the training windows are not the trainer's: STOP");
    }
    drop(drawn);
    let held = mix::draw_heldout(train.bytes.len(), FIRST, &used, &mut SplitMix64(stream_seed(SEED, "km dev")), 400);
    assert!(held.starts.iter().all(|&s| s >= FIRST), "a held-out byte inside the counted bytes");
    Ctx {
        train,
        score,
        starts,
        held,
        out,
        arm_a: PathBuf::from(arg(a, "--arm-a").unwrap_or(ARM_A.into())),
        arm_b: PathBuf::from(arg(a, "--arm-b").unwrap_or(ARM_B.into())),
    }
}

fn starts_text(s: &[usize]) -> String {
    s.iter().map(|x| format!("{x}\n")).collect()
}

fn win_bytes(wins: &[&[u8]]) -> Vec<u8> {
    wins.iter().flat_map(|w| w.iter().copied()).collect()
}

fn load(arm: Arm, p: &PathBuf) -> (Net, String) {
    armio::load_net(arm, p).unwrap_or_else(|e| die(&e))
}

fn fmt_k(k: usize) -> String {
    format!("{:.2}", k as f64 / KMAX as f64)
}

fn bin_name(b: usize) -> String {
    let lo = if b == 0 { "0".to_string() } else { format!("{}", EDGES[b - 1]) };
    let hi = if b == NBIN - 1 { "inf".to_string() } else { format!("{}", EDGES[b]) };
    format!("[{lo}, {hi})")
}

/// One block of reads: the weights by bin, the predictors against T, and the gate's table with its kept places and
/// the ties at each `h_f`; the bars, with their verdict, only when `bars` (the row's own two); otherwise the same
/// statistics with no verdict word.
fn report(name: &str, c: usize, fit: &Fit, r: &Reads, held: &mix::Set, score: &mix::Set, bars: bool) {
    let held_kept = held_kept(held, fit);
    let n_held = held.places.len();
    println!("== {name}");
    println!("bin\tH range (bits)\theld-out places\tscoring places\tweight on T");
    for b in 0..NBIN {
        let empty = if fit.held_count[b] == 0 { " (no held-out place: the table alone)" } else { "" };
        println!("{b}\t{}\t{}\t{}\t{}{empty}", bin_name(b), fit.held_count[b], r.count[b], fmt_k(fit.bin_k[b]));
    }
    let t = mix::mean(&r.t);
    println!("predictor\tbits\tT less it\tse\tratio");
    let row = |label: &str, v: &[f64]| {
        let p = mix::paired(&r.t, v);
        println!("{label}\t{:.4}\t{:.4}\t{:.4}\t{:.2}", mix::mean(v), p.mean, p.se, p.ratio);
    };
    row("T (table)", &r.t);
    row("A (arm)", &r.a);
    row("mix by bin", &r.mix);
    row(&format!("mix one weight {}", fmt_k(fit.one_k)), &r.one);
    if let (Some(v), Some((ia, ib))) = (&r.prod, fit.prod) {
        row(&format!("product a={:.2} b={:.2}", ia as f64 / 4.0, ib as f64 / 4.0), v);
    }
    row("floor (lower of T and A a place)", &r.floor);
    let g1 = mix::mean(&mix::gains(r, mix::GATE_ALL));
    println!("f\th_f\tkept held-out\tshare kept held-out\tties at h_f held-out\tkept scoring\tshare kept scoring\tties at h_f scoring\tgate bits\tg(f)\tg(f)/g(1)");
    for (gi, &m) in GATES.iter().enumerate() {
        let gf = mix::mean(&mix::gains(r, gi));
        let (h, th, ts) = match fit.h[gi] {
            Some(h) => (format!("{h:.6}"), mix::ties(&held.places, h).to_string(), mix::ties(&score.places, h).to_string()),
            None => ("none (every place)".into(), "-".into(), "-".into()),
        };
        println!(
            "{:.2}\t{h}\t{}\t{:.4}\t{th}\t{}\t{:.4}\t{ts}\t{:.4}\t{gf:.4}\t{:.4}",
            m as f64 / 1000.0,
            held_kept[gi],
            held_kept[gi] as f64 / n_held as f64,
            r.kept[gi],
            r.kept[gi] as f64 / r.n_places as f64,
            mix::mean(&r.gate[gi]),
            gf / g1
        );
    }
    let gates9: Vec<String> = (0..GATES.len()).map(|gi| format!("{:.9}", mix::mean(&r.gate[gi]))).collect();
    println!("to nine places: T {t:.9}; A {:.9}; mix {:.9}; gate bits at f = 1, 0.5, 0.25, 0.1, 0.05: {}", mix::mean(&r.a), mix::mean(&r.mix), gates9.join(", "));
    let pm = mix::mix_stat(r);
    let pg = mix::gate_stat(r);
    let g25 = mix::mean(&mix::gains(r, mix::GATE_BAR));
    let s25 = r.kept[mix::GATE_BAR] as f64 / r.n_places as f64;
    println!("to nine places: table less mix {:.9} +- {:.9}; gate statistic {:.9} +- {:.9}", pm.mean, pm.se, pg.mean, pg.se);
    let (tm, tg, vm, vg) = if bars {
        ("KM mix bar", "KM gate bar", format!("; bar (ratio over 3): {}", mix::verdict(&pm)), format!("; bar (ratio over 3): {}", mix::verdict(&pg)))
    } else {
        ("beside, no bar: mix", "beside, no bar: gate", String::new(), String::new())
    };
    println!(
        "{tm}: table {c} alone {t:.4} bits; mix {:.4} bits; table less mix {:.4} +- {:.4}; ratio {:.2}{vm}",
        mix::mean(&r.mix),
        pm.mean,
        pm.se,
        pm.ratio
    );
    println!(
        "{tg}: mean of g(0.25) - 0.5 g(1) = {:.4} +- {:.4}; ratio {:.2}{vg}; g(1) = {g1:.4}, g(0.25) = {g25:.4}, share kept at 0.25 on the scoring windows = {s25:.4}",
        pg.mean,
        pg.se,
        pg.ratio
    );
}

fn held_kept(set: &mix::Set, fit: &Fit) -> [usize; 5] {
    core::array::from_fn(|gi| set.places.iter().filter(|p| mix::gate_keeps(p, fit, gi)).count())
}

fn main() {
    let a: Vec<String> = std::env::args().collect();
    let cmd = a.get(1).map(|s| s.as_str());
    match cmd {
        Some("dev") => {
            let cx = ctx(&a);
            // the trainer's windows: training_starts against ntable::drawn_windows (the stream run::run draws)
            let used = mix::training_starts(cx.train.bytes.len(), SEED, STEPS);
            let drawn = ntable::drawn_windows(&cx.train, SEED, STEPS);
            let tab0 = ntable::count_mode(&cx.train, Mode::Windows { seed: SEED, steps: STEPS }, 0);
            println!(
                "KN's count on them, length 0: {} entries, n() = {} (KN printed 83 entries for the 24,000 windows of seed 9)",
                tab0.levels[0].entries(),
                tab0.levels[0].total[0]
            );
            for (arm, tag, logged) in [(Arm::Beat, "a", "8.054"), (Arm::Plain, "b", "8.109")] {
                let mut net = Net::new(arm, &mut SplitMix64(stream_seed(SEED, "init")));
                let nats: f64 = drawn[..RECIPE.batch].iter().map(|w| net.forward(w)).sum();
                let bits = nats / RECIPE.batch as f64 / LN2;
                let ok = if format!("{bits:.3}") == logged { "equal" } else { "NOT equal" };
                println!("arm ({tag}) s{SEED} start on the first {} training windows: {bits:.6} bits a byte; its run log's step 0: {logged}: {ok}", RECIPE.batch);
            }
            let h = &cx.held;
            let mut sorted = h.starts.clone();
            sorted.sort_unstable();
            let overl = sorted.windows(2).filter(|p| p[1] < p[0] + WIN).count();
            println!(
                "held-out (stream \"km dev\", seed {SEED}): {} drawn, {} refused under byte {FIRST}, {} refused sharing a byte with a training window, {} kept; least start {}, so no held-out byte is in the first {FIRST} bytes; held-out pairs sharing a byte with each other: {overl}",
                h.drawn,
                h.refused_first,
                h.refused_trained,
                h.starts.len(),
                sorted[0]
            );
            let (arm_all, _) = mix::covered(cx.train.bytes.len(), 0, &used);
            let (_, arm_past_first) = mix::covered(cx.train.bytes.len(), FIRST, &used);
            let mut both = used.clone();
            both.extend_from_slice(&h.starts);
            let (mix_all, _) = mix::covered(cx.train.bytes.len(), FIRST, &both);
            println!(
                "training bytes: the table counts the first {FIRST}; arm (a)'s {} windows ({} predictions) cover {arm_all} distinct bytes, {arm_past_first} of them at or after byte {FIRST}; the held-out windows that set the weights {} bytes; the mix has seen {mix_all} distinct bytes of TinyStories-valid in all",
                used.len(),
                used.len() * (WIN - 1),
                h.starts.len() * WIN
            );
            let wins: Vec<&[u8]> = h.starts.iter().map(|&s| cx.train.window(s, WIN)).collect();
            let st = starts_text(&h.starts);
            let wb = win_bytes(&wins);
            std::fs::write(cx.out.join("held_starts.txt"), &st).unwrap();
            std::fs::write(cx.out.join("held_win.u8"), &wb).unwrap();
            println!("held_starts.txt sha256 {}; held_win.u8 {} bytes sha256 {}", sha256::hex(st.as_bytes()), wb.len(), sha256::hex(&wb));
        }
        Some("export") => {
            let cx = ctx(&a);
            let sw: Vec<&[u8]> = cx.starts.iter().map(|&s| cx.score.window(s, WIN)).collect();
            let hw: Vec<&[u8]> = cx.held.starts.iter().map(|&s| cx.train.window(s, WIN)).collect();
            let (mut net, sha) = load(Arm::Beat, &cx.arm_a);
            println!("arm (a) s{SEED} sha256 {sha}");
            for (name, wins) in [("score", &sw), ("held", &hw)] {
                let ap = mix::arm_part(&mut net, wins);
                let mut buf = Vec::with_capacity(ap.rows.len() * 4);
                for x in &ap.rows {
                    buf.extend_from_slice(&x.to_le_bytes());
                }
                let wb = win_bytes(wins);
                std::fs::write(cx.out.join(format!("{name}_logp_a.f32")), &buf).unwrap();
                std::fs::write(cx.out.join(format!("{name}_win.u8")), &wb).unwrap();
                println!(
                    "{name}_logp_a.f32: 400 x 128 x 256 f32 little-endian ln p (row t of window j predicts win[t+1]), {} bytes, sha256 {}; {name}_win.u8 {} bytes sha256 {}; mean bits {:.9}",
                    buf.len(),
                    sha256::hex(&buf),
                    wb.len(),
                    sha256::hex(&wb),
                    mix::mean(&ap.win)
                );
            }
        }
        Some("read") => {
            let cx = ctx(&a);
            let t0 = Instant::now();
            if let Ok(f) = std::fs::read_to_string(cx.out.join("held_starts.txt")) {
                if f != starts_text(&cx.held.starts) {
                    die("held_starts.txt is not the draw: run km dev again");
                }
            }
            println!(
                "held-out: {} starts drawn, {} refused under byte {FIRST}, {} refused sharing a byte with arm (a)'s 24,000 training windows of seed {SEED} (arm (b) at seed {SEED} draws the same windows: run::run's stream (seed, \"windows\") does not depend on the arm)",
                cx.held.drawn, cx.held.refused_first, cx.held.refused_trained
            );
            let sw: Vec<&[u8]> = cx.starts.iter().map(|&s| cx.score.window(s, WIN)).collect();
            let hw: Vec<&[u8]> = cx.held.starts.iter().map(|&s| cx.train.window(s, WIN)).collect();
            let tab = ntable::count_mode(&cx.train, Mode::First(FIRST), 5);
            let t5s: TablePart = mix::table_part(&tab, 5, &sw);
            let t5h: TablePart = mix::table_part(&tab, 5, &hw);
            let (mut na, sha_a) = load(Arm::Beat, &cx.arm_a);
            let aas: ArmPart = mix::arm_part(&mut na, &sw);
            let aah: ArmPart = mix::arm_part(&mut na, &hw);
            drop(na);
            // the reproduction: T by KN's own window_bits, A by the log-probability path
            let tkn: Vec<f64> =
                cx.starts.iter().map(|&s| ntable::mean(&ntable::window_bits(&tab, &cx.score.bytes, s, 5))).collect();
            let (tm, am) = (mix::mean(&tkn), mix::mean(&aas.win));
            let ok = format!("{tm:.9}") == "1.512135718" && format!("{am:.9}") == "1.637913350";
            println!("table 5 (KN's window_bits) {tm:.9}; arm (a) s{SEED} sha256 {sha_a} {am:.9}; reproduced: {}", if ok { "yes" } else { "no" });
            if !ok {
                println!("STOP");
                std::process::exit(3);
            }
            let s0 = mix::combine(&t5s, &aas, &sw);
            let same = mix::table_places_equal(&s0, &tab, 5, &cx.score.bytes, &cx.starts);
            println!("T's bits a place in the mix equal KN's window_bits bit for bit at {same} of {} places", s0.places.len());
            if same != s0.places.len() {
                die("T's places are not KN's: STOP");
            }
            let arm_check = |name: &str, set: &mix::Set, ap: &ArmPart| {
                let n = mix::arm_windows_equal(set, ap);
                println!("{name}: the places' A bits equal the arm's window bits (logp::window_nats / ln 2) bit for bit in {n} of {} windows", ap.win.len());
                if n != ap.win.len() {
                    die("A's places are not the arm's: STOP");
                }
            };
            arm_check("arm (a), scoring", &s0, &aas);
            println!(
                "sums to one: table 5 largest |sum p - 1| {:.3e} (scoring), {:.3e} (held-out), bound {:.3e}; arm (a) largest |sum exp(row) - 1| {:.3e}, {:.3e}, bound {:.3e}",
                t5s.max_dev, t5h.max_dev, mix::TABLE_SUM_TOL, aas.max_dev, aah.max_dev, mix::ARM_SUM_TOL
            );
            let check = |tp: &TablePart, ap: &ArmPart| {
                if tp.max_dev > mix::TABLE_SUM_TOL || ap.max_dev > mix::ARM_SUM_TOL {
                    die("a distribution does not sum to one within its bound");
                }
                if ap.rows.iter().any(|x| !x.is_finite()) {
                    println!("note: the arm's rows hold a probability that is 0 in f32");
                }
            };
            check(&t5s, &aas);
            check(&t5h, &aah);
            {
                let held = mix::combine(&t5h, &aah, &hw);
                arm_check("arm (a), held-out", &held, &aah);
                let (fit, r) = mix::km(&held, &s0);
                println!("regime: seed {SEED}, 1,500 steps, the table counted on the first {FIRST} bytes of TinyStories-valid read at 5 bytes of context, arm (a); weights and thresholds on the 400 held-out windows (51,200 places), read on ORIGIN-1's 400 scoring windows (51,200 places), one text");
                report("table 5 with arm (a): the row's bars", 5, &fit, &r, &held, &s0, true);
            }
            let (mut nb, sha_b) = load(Arm::Plain, &cx.arm_b);
            let abs = mix::arm_part(&mut nb, &sw);
            let abh = mix::arm_part(&mut nb, &hw);
            drop(nb);
            check(&t5s, &abs);
            check(&t5h, &abh);
            println!("arm (b) s{SEED} sha256 {sha_b}: {:.9} bits on the scoring windows", mix::mean(&abs.win));
            {
                let held = mix::combine(&t5h, &abh, &hw);
                let score = mix::combine(&t5s, &abs, &sw);
                arm_check("arm (b), held-out", &held, &abh);
                arm_check("arm (b), scoring", &score, &abs);
                let (fit, r) = mix::km(&held, &score);
                report("table 5 with arm (b), no bar", 5, &fit, &r, &held, &score, false);
            }
            drop((abs, abh, t5s, t5h));
            let t3s = mix::table_part(&tab, 3, &sw);
            let t3h = mix::table_part(&tab, 3, &hw);
            check(&t3s, &aas);
            check(&t3h, &aah);
            {
                let held = mix::combine(&t3h, &aah, &hw);
                let score = mix::combine(&t3s, &aas, &sw);
                let (fit, r) = mix::km(&held, &score);
                report("table 3 with arm (a), no bar", 3, &fit, &r, &held, &score, false);
            }
            println!("# km read in {:.1} s", t0.elapsed().as_secs_f64());
            let _ = V;
        }
        _ => die("subcommand: dev | read | export"),
    }
}
