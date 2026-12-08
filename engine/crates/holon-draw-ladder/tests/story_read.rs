//! Story scene 3, what a read does: the engine's own held state, run live.
//!
//! Each gate has one planted fault it must convict, as the other scenes' tests do:
//!
//! * the held state is the record's (`conformance/omega/RENT_CUT1_RESULTS.md`, the row
//!   `rent_run(HalfOffset16, One(Place(0.0)), None, 0.01, 0.01, 0.0)`): `rho` within 1e-9 of
//!   0.113704892949 and the rent within 0.001 of 7.873 % (plant: the read's strength 1 % off);
//! * with the pump cut the share first reaches one half at beat 41 (plant: the pump left on);
//! * the pattern that never turns stays on the line to 1e-12 through a thousand beats, and no other
//!   drawn pattern does (plant: the read's axis tilted 1e-3 from the drawn line);
//! * no read changes the part along the line (`Read.lean` `dot_read`) for the drawn patterns, to
//!   1e-12, between the turn and the pump (plant: a read that also scales the part along the line);
//! * the drawn sub-steps end on the engine's state, the marks are a pure function of the state and
//!   the clock, and the scene is told as story scene 3 at its home.
use holon_closure::held_reads::{dot3, rent_run, Lattice, Place, Reads, HREAD};
use holon_draw::ladder::Band;
use holon_draw_ladder::scenes::frame::{Phase, Read, ReadParams, BEATS_PER_S, DRAWN, HELD_BEATS, LET_GO_BEATS, READ_HI, READ_LO};
use holon_draw_ladder::{story, Ladder, Scene};

const RHO: f64 = 0.113704892949;
const RENT_PCT: f64 = 7.873;

fn held_ok(r: &Read) -> bool {
    (r.settled_rho() - RHO).abs() <= 1e-9 && (100.0 * r.settled_rent() - RENT_PCT).abs() <= 0.001
}

#[test]
fn the_held_state_is_the_records() {
    let r = Read::new();
    eprintln!("held rho {:.12}, rent {:.4} % a beat", r.settled_rho(), 100.0 * r.settled_rent());
    assert!(held_ok(&r), "rho {:.12}, rent {:.5} %", r.settled_rho(), 100.0 * r.settled_rent());
    // the record's own run agrees with the scene's state
    let rec = rent_run(Lattice::HalfOffset16, Reads::One(Place(0.0)), None, 0.01, 0.01, 0.0);
    assert!((rec.rho_ss - r.settled_rho()).abs() <= 1e-12, "{} vs {}", rec.rho_ss, r.settled_rho());
    assert!((rec.rent_frac() - r.settled_rent()).abs() <= 1e-12);
    // plant: the read's strength changed by 1 %
    let bad = Read::with(ReadParams { h: HREAD * 1.01, ..ReadParams::default() });
    assert!(!held_ok(&bad), "a read 1 % strong passed: rho {:.12}", bad.settled_rho());
}

/// Beats from the cut to the first beat at or below half the held share, as the scene runs on rails.
fn half_after_cut(r: &mut Read) -> Option<u64> {
    r.begin(3);
    for _ in 0..(HELD_BEATS + LET_GO_BEATS) {
        r.step_beat();
        if r.phase() == Phase::LetGo && r.share() <= 0.5 {
            return r.since_cut();
        }
    }
    None
}

#[test]
fn let_go_it_falls_to_half_at_beat_41() {
    let mut r = Read::new();
    let k = half_after_cut(&mut r);
    eprintln!("half left {k:?} beats after the cut");
    assert_eq!(k, Some(41));
    // and the record's cut curve says the same
    let rec = rent_run(Lattice::HalfOffset16, Reads::One(Place(0.0)), None, 0.01, 0.01, 0.0);
    assert_eq!(rec.fall_to(0.5), Some(41));
    // plant: the pump left on
    let mut bad = Read::with(ReadParams { pump_in_cut: true, ..ReadParams::default() });
    let kb = half_after_cut(&mut bad);
    assert_ne!(kb, Some(41), "the pump left on still fell to half at 41");
}

/// The share k beats after the cut, and the count the live line gives with it, for each k asked.
fn cut_curve(r: &mut Read, ks: &[u64]) -> Vec<(u64, f64, String)> {
    r.begin(3);
    let mut out = Vec::new();
    for _ in 0..(HELD_BEATS + LET_GO_BEATS) {
        r.step_beat();
        if r.phase() != Phase::LetGo {
            continue;
        }
        // the engine's own count of beats since the cut, not the scene's
        let k = r.beats() - HELD_BEATS;
        if ks.contains(&k) {
            out.push((k, r.share(), r.line_text()));
        }
    }
    out
}

#[test]
fn let_go_the_share_and_its_count_are_the_records_cut_curve() {
    let rec = rent_run(Lattice::HalfOffset16, Reads::One(Place(0.0)), None, 0.01, 0.01, 0.0);
    let ks = [1u64, 9, 10, 41, 50];
    let check = |r: &mut Read| -> Result<(), String> {
        for (k, share, line) in cut_curve(r, &ks) {
            let want = rec.share(k as usize);
            eprintln!("k = {k}: scene {share:.10}, record {want:.10}; line {line:?}");
            if (share - want).abs() > 1e-9 {
                return Err(format!("k = {k}: share {share} against the record's {want}"));
            }
            let says = format!("let go {k} beat{} ago · {:.0}% is left", if k == 1 { "" } else { "s" }, 100.0 * want);
            if !line.contains(&says) {
                return Err(format!("k = {k}: the line {line:?} does not say {says:?}"));
            }
        }
        Ok(())
    };
    let mut r = Read::new();
    if let Err(e) = check(&mut r) {
        panic!("{e}");
    }
    // plant: the count of beats since the cut off by one
    let mut bad = Read::with(ReadParams { count_off: 1, ..ReadParams::default() });
    assert!(check(&mut bad).is_err(), "a count off by one passed");
}

fn off_line(f: [f64; 3], n: [f64; 3]) -> f64 {
    let d = dot3(f, n);
    let c = [f[0] - d * n[0], f[1] - d * n[1], f[2] - d * n[2]];
    dot3(c, c).sqrt()
}

/// The largest distance from the drawn line over `beats` beats: of the one that never turns, and the least over the others of their largest.
fn still_and_others(r: &mut Read, beats: usize) -> (f64, f64) {
    r.begin(3);
    r.set_control(1.0);
    let n = r.line();
    let mut still = 0.0f64;
    let mut others = vec![0.0f64; DRAWN];
    for _ in 0..beats {
        r.step_beat();
        let s = r.drawn_state();
        still = still.max(off_line(s[DRAWN], n));
        for j in 0..DRAWN {
            others[j] = others[j].max(off_line(s[j], n));
        }
    }
    (still, others.iter().cloned().fold(f64::INFINITY, f64::min))
}

#[test]
fn the_pattern_that_never_turns_stays_on_the_line() {
    let mut r = Read::new();
    let (still, others) = still_and_others(&mut r, 1000);
    eprintln!("never turns: {still:e} off the line; every other drawn pattern leaves it by at least {others:e}");
    assert!(still <= 1e-12, "{still:e}");
    assert!(others > 1e-12, "a drawn pattern other than the still one stayed on the line: {others:e}");
    // plant: the read's axis tilted 1e-3 from the drawn line
    let mut bad = Read::with(ReadParams { tilt: 1e-3, ..ReadParams::default() });
    let (bs, _) = still_and_others(&mut bad, 1000);
    assert!(bs > 1e-12, "a tilted axis left the still pattern on the line: {bs:e}");
}

/// The largest change of the part along the axis across the drawn read, over every drawn pattern and `beats` beats.
fn along_change(r: &mut Read, beats: usize) -> f64 {
    r.begin(3);
    let n = r.axis();
    let mut worst = 0.0f64;
    for _ in 0..beats {
        r.step_beat();
        for j in 0..=DRAWN {
            let before = r.mote_at(j, 0.0);
            let read = r.read_step(before, 1.0);
            worst = worst.max((dot3(n, read) - dot3(n, before)).abs());
            // and the drawn read ends where the turn starts
            let at_turn = r.mote_at(j, 0.30);
            worst = worst.max((dot3(n, at_turn) - dot3(n, before)).abs());
        }
    }
    worst
}

#[test]
fn no_read_changes_the_part_along_the_line() {
    let mut r = Read::new();
    let w = along_change(&mut r, 200);
    eprintln!("the part along the line moves by at most {w:e} at a read");
    assert!(w <= 1e-12, "{w:e}");
    // plant: a read that also scales the part along the line
    let mut bad = Read::with(ReadParams { along: 0.99, ..ReadParams::default() });
    assert!(along_change(&mut bad, 200) > 1e-12, "a read that scales the part along the line passed");
}

#[test]
fn the_drawn_sub_steps_end_on_the_engines_state() {
    let mut r = Read::new();
    r.begin(3);
    let mut worst = 0.0f64;
    for _ in 0..(HELD_BEATS + LET_GO_BEATS + 10) {
        r.step_beat();
        let s = r.drawn_state();
        for j in 0..=DRAWN {
            let m = r.mote_at(j, 1.0);
            for q in 0..3 {
                worst = worst.max((m[q] - s[j][q]).abs());
            }
        }
    }
    assert!(worst <= 1e-12, "{worst:e}");
}

#[test]
fn the_marks_are_a_pure_function_of_the_state_and_the_clock() {
    let mut a = Read::new();
    let mut b = Read::new();
    a.begin(3);
    b.begin(3);
    let z = story::scene(3).home.0;
    for k in 0..200 {
        let dt = 1.0 / 60.0;
        a.advance(dt);
        b.advance(dt);
        let ta = a.tiles(z, k as f64, 1.0);
        let tb = b.tiles(z, 999.0 - k as f64, 1.0);
        assert_eq!(ta, tb, "frame {k}: two scenes on one clock drew differently (or the host's clock moved a mark)");
        assert_eq!(ta, a.tiles(z, k as f64, 1.0), "frame {k}: drawing changed the state");
    }
    // the clock moves the picture
    let before = a.tiles(z, 0.0, 1.0);
    a.advance(0.1);
    assert_ne!(before, a.tiles(z, 0.0, 1.0));
}

#[test]
fn the_scene_is_told_as_scene_3_at_its_home_and_cycles_on_rails() {
    let mut l = Ladder::standard(Band { z_lo: 0.0, z_hi: 0.0, clamp: false });
    let home = story::scene(3).home;
    assert!(home.0 > READ_LO && home.0 < READ_HI);
    assert_eq!(l.story_at(home.0), Some(3));
    let i = (0..l.story_len()).find(|&i| l.story_home(i).0 == 3).expect("scene 3 is told");
    assert_eq!(l.story_home(i - 1).0, 2);
    assert_eq!(l.story_home(i + 1).0, 6);
    let r = l.rungs.iter().position(|r| r.name == "what a read does").unwrap();
    assert_eq!(l.rungs[r - 1].name, "the counted gap");
    assert_eq!(l.rungs[r + 1].name, "the three phase beat");
    // the three phases on the clock, and the live line changes across them
    l.story_begin(i);
    let mut lines = Vec::new();
    let secs = 30.0;
    let mut t = 0.0;
    let mut k = 0;
    while t < secs {
        // the page advances a frame at a time; a step is never over a tenth of a second
        l.advance(0.05);
        t += 0.05;
        k += 1;
        let s = l.story_status(home.0, 1000.0);
        assert!(!s.is_empty() && s.chars().count() <= 96, "{s}");
        lines.push(s);
    }
    for (k, x) in lines.iter().enumerate().step_by(100) {
        eprintln!("{:5.2} s  {x}", (k + 1) as f64 * 0.05);
    }
    let _ = k;
    let distinct: std::collections::HashSet<_> = lines.iter().collect();
    assert!(distinct.len() as f64 >= secs, "{} lines in {secs} s", distinct.len());
    assert!(lines.iter().any(|x| x.contains("· held ·")) && lines.iter().any(|x| x.contains("let go")) && lines.iter().any(|x| x.contains("held again")));
    // the line says more than half is left 40 beats after the cut, and half or less at 41
    let pct = |k: u64| lines.iter().find(|x| x.contains(&format!("let go {k} beats ago · "))).and_then(|x| x.split(" · ").nth(2)).and_then(|x| x.split('%').next()).and_then(|x| x.parse::<u32>().ok());
    let (p40, p41) = (pct(40), pct(41));
    eprintln!("let go 40 beats ago: {p40:?}% left; 41: {p41:?}% left");
    assert!(p40.is_some_and(|p| p >= 50) && p41.is_some_and(|p| p <= 50), "{p40:?} {p41:?}");
    assert_eq!(BEATS_PER_S, 4.0);
    // the control is the card's button
    let c = l.scenes[r].control().unwrap();
    assert!(c.button && c.label == "Hold it or let it go");
}

#[test]
#[ignore = "timing: run with --release -- --ignored --nocapture"]
fn read_scene_frame_cost() {
    let t0 = std::time::Instant::now();
    let r = Read::new();
    let _ = r.settled_rho();
    let settle = t0.elapsed().as_secs_f64() * 1e3;
    let mut r = r;
    r.begin(3);
    let z = story::scene(3).home.0;
    let n = 600;
    let t0 = std::time::Instant::now();
    for _ in 0..n {
        r.advance(1.0 / 60.0);
        std::hint::black_box(r.tiles(z, 0.0, 1.0));
    }
    let per = t0.elapsed().as_secs_f64() * 1e3 / n as f64;
    let mut stepped = Read::new();
    let _ = stepped.settled_rho();
    let t0 = std::time::Instant::now();
    for _ in 0..100 {
        stepped.step_beat();
    }
    let beat = t0.elapsed().as_secs_f64() * 1e3 / 100.0;
    println!("scene 3: settle {settle:.1} ms once; {beat:.3} ms a beat; {per:.3} ms per drawn frame at {BEATS_PER_S} beats a second");
    let s = stepped.drawn_state();
    let mut lens: Vec<f64> = s.iter().map(|f| dot3(*f, *f).sqrt()).collect();
    lens.sort_by(|a, b| a.partial_cmp(b).unwrap());
    println!("drawn |f|: min {:.3} median {:.3} max {:.3}", lens[0], lens[lens.len() / 2], lens[lens.len() - 1]);
}

/// The windows the scene is looked at in: width, height, device pixel ratio, the dock's height.
const WINDOWS: [(f64, f64, f64, f64); 3] = [(1280.0, 800.0, 1.0, 204.0), (390.0, 844.0, 1.0, 244.0), (412.0 * 2.625, 915.0 * 2.625, 2.625, 250.0 * 2.625)];

#[test]
fn the_whole_picture_and_its_words_fit_the_window_above_the_dock_and_keep_clear_of_each_other() {
    use holon_draw::ui::FakeText;
    for (w, h, dpr, dock) in WINDOWS {
        let mut l = Ladder::standard(Band { z_lo: 0.0, z_hi: 0.0, clamp: false });
        l.inset = dock;
        let home = story::scene(3).home;
        let i = (0..l.story_len()).find(|&i| l.story_home(i).0 == 3).unwrap();
        l.story_begin(i);
        let mut t = 0.0f64;
        let mut extent = [f64::MAX, f64::MAX, f64::MIN, f64::MIN];
        while t < 30.0 {
            l.advance(0.05);
            t += 0.05;
            if ((t * 20.0).round() as i64) % 20 != 0 {
                continue;
            }
            let pass = l.passes(home.0, home.1, home.2, w, h, dpr, t).into_iter().next().expect("scene 3 is drawn");
            assert_eq!(l.rungs[pass.rung].name, "what a read does");
            let unit = l.rungs[pass.rung].unit;
            let mut view = holon_draw_ladder::view::View::new(pass.camera.focus, home.1, home.2, w, h, 10f64.powf(home.0 - unit as f64), dpr, 1.0);
            view.inset_bottom = dock;
            for tile in l.scenes[pass.rung].tiles_in(home.0, t, 1.0, &view) {
                for m in &tile.marks {
                    let ends = if matches!(m.kind, holon_draw::Kind::Rod | holon_draw::Kind::Line) { vec![m.pos, m.aux] } else { vec![m.pos] };
                    for e in ends {
                        let s = pass.camera.project([0, 1, 2].map(|k| tile.origin[k] + e[k] as f64)).expect("in front of the eye");
                        extent = [extent[0].min(s[0]), extent[1].min(s[1]), extent[2].max(s[0]), extent[3].max(s[1])];
                        assert!(s[0] >= 0.0 && s[0] <= w && s[1] >= 0.0 && s[1] <= h - dock, "{w}x{h} at {t:.1} s: a mark at {s:?} is outside the window above the dock");
                    }
                }
            }
            // the words: one style, inside the window, none running into another
            let mut ft = FakeText { dpr: dpr as f32, placed: 0 };
            let mut ui = holon_draw::ui::Ui::new(&mut ft, dpr as f32);
            let mut boxes: Vec<(String, [f64; 4])> = Vec::new();
            for (_, o) in l.overlays(home.0, home.1, home.2, w, h, dpr) {
                for lab in &o.labels {
                    assert_eq!(lab.style, holon_draw::ui::HEADING, "{:?}", lab.text);
                    let tw = ui.measure(&lab.text, lab.style) as f64;
                    let x = lab.x as f64 - if lab.align == 0 { 0.5 * tw } else if lab.align > 0 { tw } else { 0.0 };
                    boxes.push((lab.text.clone(), [x, lab.y as f64, x + tw, lab.y as f64 + ui.line(lab.style) as f64]));
                }
            }
            let names: Vec<&str> = boxes.iter().map(|b| b.0.as_str()).collect();
            for want in ["on the line, never turns", "how much there is", "the line the read looks along", "held"] {
                assert!(names.contains(&want), "{w}x{h} at {t:.1} s: {names:?}");
            }
            assert!(names.contains(&"off the line") || names.contains(&"fading"));
            for (k, (name, r)) in boxes.iter().enumerate() {
                assert!(r[0] >= 0.0 && r[2] <= w && r[1] >= 0.0 && r[3] <= h - dock, "{w}x{h} at {t:.1} s: {name:?} at {r:?} is outside the window above the dock");
                for (other, q) in &boxes[k + 1..] {
                    assert!(!(r[0] < q[2] && q[0] < r[2] && r[1] < q[3] && q[1] < r[3]), "{w}x{h} at {t:.1} s: {name:?} {r:?} runs into {other:?} {q:?}");
                }
            }
        }
        eprintln!("{w}x{h}: the picture spans {:.0} to {:.0} across, {:.0} to {:.0} down (free window {w} by {})", extent[0], extent[2], extent[1], extent[3], h - dock);
        // and it is not a speck: the picture spans at least half the free window's shorter way
        assert!((extent[2] - extent[0]).max(extent[3] - extent[1]) > 0.5 * w.min(h - dock), "{w}x{h}: {extent:?}");
    }
}
