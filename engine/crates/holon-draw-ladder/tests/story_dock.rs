//! The story's one card (the dock): the live line the engine gives it, the beats of a scene's
//! sentences, and the view moved up out from under it.
//!
//! The page (`docs/ladder/index.html`) draws one text box and nothing else carries words; every
//! word in the box is asked of the engine. These hold what the engine answers.

use holon_draw::ladder::Band;
use holon_draw_ladder::{story, Ladder};
use std::collections::BTreeSet;

fn standard() -> Ladder {
    Ladder::standard(Band { z_lo: 0.0, z_hi: 0.0, clamp: false })
}

/// The story on rails, played as the page plays it: every drawn frame the view is built at the
/// scene's zoom for this moment of its hold and the engine advanced a sixtieth of a second; the
/// live line is read every quarter second.
fn lines_over_the_hold(l: &mut Ladder, i: usize) -> Vec<String> {
    let (n, _) = l.story_home(i);
    let home = story::scene(n).home;
    let hold = l.story_hold(i);
    let (w, h, dpr) = (1081.0, 2402.0, 2.625);
    let mut out = Vec::new();
    let (mut t, mut next) = (0.0, 0.0);
    l.advance(1.0 / 60.0); // the frame before the scene is on screen
    while t <= hold {
        let z = l.story_zoom(i, t);
        l.passes(z, home.1, home.2, w, h, dpr, t);
        l.advance(1.0 / 60.0);
        if t >= next {
            out.push(l.story_status(z, w));
            next += 0.25;
        }
        t += 1.0 / 60.0;
    }
    out
}

/// The scenes whose rung says what it is doing from its own live state (`Scene::action_line`).
/// The rungs of scenes 9 and 10 give the count of cells across the view until their scenes say more.
const LIVE: [u8; 3] = [2, 11, 12];

#[test]
fn every_told_scene_has_a_live_line_and_it_changes_across_the_hold() {
    let mut l = standard();
    for i in 0..l.story_len() {
        let (n, _) = l.story_home(i);
        let lines = lines_over_the_hold(&mut l, i);
        assert!(lines.len() >= 20, "scene {n}: {} readings", lines.len());
        for s in &lines {
            assert!(!s.trim().is_empty(), "scene {n}: an empty line");
            assert!(s.chars().count() <= 96, "scene {n}: a line of {} characters: {s}", s.chars().count());
            assert!(!s.ends_with('.') && !s.contains("NaN") && !s.contains("inf"), "scene {n}: {s}");
        }
        let distinct: BTreeSet<&String> = lines.iter().collect();
        eprintln!("scene {n}: {} lines, {} distinct; first {:?}, last {:?}", lines.len(), distinct.len(), lines.first().unwrap(), lines.last().unwrap());
        if LIVE.contains(&n) {
            // it changes: at least once a second on average, and no reading stays for two seconds
            assert!(distinct.len() as f64 >= l.story_hold(i).floor(), "scene {n}: {} distinct lines in a hold of {} s", distinct.len(), l.story_hold(i));
            let longest = lines.chunk_by(|a, b| a == b).map(|c| c.len()).max().unwrap();
            assert!(longest <= 8, "scene {n}: one line stayed {} quarter seconds", longest);
        }
    }
}

#[test]
fn the_live_lines_say_what_the_engine_computed() {
    let mut l = standard();
    let at = |l: &Ladder, n: u8| (0..l.story_len()).find(|&i| l.story_home(i).0 == n).unwrap();
    // scene 1: the frame the walk is on, its beat, and the front one cell per frame, from the kernel's reach
    let i = at(&l, 1);
    let lines = lines_over_the_hold(&mut l, i);
    for s in &lines {
        let nums: Vec<u64> = s.split(|c: char| !c.is_ascii_digit()).filter(|x| !x.is_empty()).map(|x| x.parse().unwrap()).collect();
        assert!(s.starts_with("frame ") && nums.len() == 3 && nums[0] == nums[2] && nums[1] == nums[0].div_ceil(3), "{s}");
    }
    assert!(lines.iter().any(|s| s.starts_with("frame 9 ")), "{lines:?}");
    // scene 11: the age climbs, the share written climbs, it says now at 13.8 billion years
    let i = at(&l, 11);
    let lines = lines_over_the_hold(&mut l, i);
    assert!(lines.contains(&"13.8 billion years · now · 69% of the record is written".to_string()), "{lines:?}");
    let ages: Vec<f64> = lines.iter().map(|s| s.split(' ').next().unwrap().parse().unwrap()).collect();
    assert!(ages.windows(2).all(|w| w[1] >= w[0]) && ages[0] < 2.0 && *ages.last().unwrap() > 30.0, "{ages:?}");
    assert!(lines.last().unwrap().contains("after now") && lines.last().unwrap().ends_with("still growing"));
    // scene 12: the two rings, by name, and the ratio the engine gives
    let i = at(&l, 12);
    let lines = lines_over_the_hold(&mut l, i);
    assert!(lines.iter().all(|s| s.ends_with("billion years · the engine's size is 0.98 times the measured size")), "{lines:?}");
    assert!(lines.iter().all(|s| !s.contains("ring")), "the line is not a colour legend: the rings are named on the picture");
}

#[test]
fn the_sentences_are_beats_shown_one_at_a_time_in_order() {
    let l = standard();
    for i in 0..l.story_len() {
        let (n, _) = l.story_home(i);
        let count = story::scene(n).sentences.len();
        let hold = l.story_hold(i);
        let mut shown = vec![0.0f64; count];
        let (mut t, mut last) = (0.0, 0);
        while t < hold {
            let k = l.story_beat(i, t);
            assert!(k < count && k >= last, "scene {n}: beat {k} after {last}");
            shown[k] += 0.05;
            last = k;
            t += 0.05;
        }
        // every sentence gets its turn, none under a second and a half
        assert!(shown.iter().all(|s| *s >= 1.5), "scene {n}: seconds per sentence {shown:?}");
        assert_eq!((l.story_beat(i, 0.0), l.story_beat(i, 10.0 * hold)), (0, count - 1));
    }
}

#[test]
fn a_card_at_the_bottom_moves_the_view_up_by_half_its_height() {
    let mut l = standard();
    let (w, h) = (1081.0, 2402.0);
    for i in 0..l.story_len() {
        let (n, z) = l.story_home(i);
        let home = story::scene(n).home;
        l.inset = 0.0;
        let a = l.passes(z, home.1, home.2, w, h, 2.625, 0.0);
        l.inset = 600.0;
        let b = l.passes(z, home.1, home.2, w, h, 2.625, 0.0);
        // the scene's own origin, on the screen, with and without the card
        let (p0, p1) = (a[0].camera.project([0.0; 3]).unwrap(), b[0].camera.project([0.0; 3]).unwrap());
        assert!((p0[0] - 0.5 * w).abs() < 1e-6 && (p0[1] - 0.5 * h).abs() < 1e-6, "scene {n}: {p0:?}");
        assert!((p1[0] - 0.5 * w).abs() < 1e-6, "scene {n}: {p1:?}");
        // within the perspective of the tilt, 300 pixels higher
        assert!((p0[1] - p1[1] - 300.0).abs() < 45.0, "scene {n}: moved {} px", p0[1] - p1[1]);
    }
}
