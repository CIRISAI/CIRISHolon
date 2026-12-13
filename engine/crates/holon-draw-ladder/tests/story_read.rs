//! Story scene 3, what a read does: two things meet on the kernel's tier LADDER (MEET,
//! `engine/kernel/SPEC_LADDER.md` section 4; `lean/CIRISHolon/Meeting.lean`).
//!
//! * what the thing holds along the read's line is kept whole, bit for bit, through every meeting
//!   of the hold (Meeting.lean: each side keeps what it holds along the line);
//! * what it holds across shrinks at each meeting by `c2` exactly, the partner holding nothing
//!   along the line (the tier's own `c^2 + s^2 w^2` with `w = 0`): the scene's beats 1 to 4 take
//!   four meetings, the pump pays it back in beat 5, and with the pump off it fades below a fifth
//!   of where it started by the end of the hold;
//! * the numbers the fine print quotes for the record's own regime are the record's: RENT-CUT-1's
//!   held state pays 7.873 % a beat, and let go, half is left after 41 beats.
use holon_closure::held_reads::{rent_run, Lattice, Place, Reads};
use holon_draw_ladder::scenes::frame::{Meet, C2, THING};
use holon_draw_ladder::{story, Scene};

fn drive(s: &mut Meet, until: f64, mut each: impl FnMut(&Meet, f64)) {
    let dt = 1.0 / 60.0;
    s.begin(3);
    let mut t = 0.0;
    loop {
        s.tiles(0.0, 0.0, 1.0);
        s.zoom_at(t);
        s.advance(dt);
        each(s, t);
        if t >= until {
            break;
        }
        t = (t + dt).min(until);
    }
}

#[test]
fn along_the_line_is_kept_and_across_fades_by_the_read_at_each_meeting() {
    let hold = story::reading_hold(3);
    let mut m = Meet::new();
    // (meetings, across) each time the count of meetings moves
    let mut seen: Vec<(u32, f64, usize)> = Vec::new();
    let mut along_ok = true;
    drive(&mut m, hold, |m, _| {
        along_ok &= m.along() == THING[2];
        if seen.last().map_or(true, |s| s.0 != m.meetings()) {
            seen.push((m.meetings(), m.across(), m.player.seg()));
        }
    });
    assert!(along_ok, "what lies along the line changed");
    eprintln!("{seen:?}");
    // the first meeting is at the start of beat 1
    // in beats 1 to 4 the pump is off and each meeting takes c2 of what lay across
    let first: Vec<&(u32, f64, usize)> = seen.iter().filter(|s| s.2 == 1 && s.0 >= 1).collect();
    assert!(first.len() >= 3, "{first:?}");
    for w in first.windows(2) {
        let k = w[1].1 / w[0].1;
        assert!((k - C2).abs() < 1e-12, "a meeting took {k} of what lay across, not {C2}");
    }
    let start = (THING[0] * THING[0] + THING[1] * THING[1]).sqrt();
    let paid = seen.iter().filter(|s| s.2 == 2).map(|s| s.1).fold(0.0, f64::max);
    assert!(paid > start * C2 - 1e-12, "the pump pays it back: {paid}");
    let end = seen.last().unwrap();
    assert!(end.1 < 0.2 * start && end.0 >= 15, "let go, it fades to the line: {end:?}");
}

#[test]
fn the_fine_prints_numbers_are_the_records() {
    let rec = rent_run(Lattice::HalfOffset16, Reads::One(Place(0.0)), None, 0.01, 0.01, 0.0);
    assert!((100.0 * rec.rent_frac() - 7.873).abs() < 0.001, "{}", 100.0 * rec.rent_frac());
    assert_eq!(rec.fall_to(0.5), Some(41));
    let fine = story::scene(3).fine.join(" ");
    assert!(fine.contains("7.873 %") && fine.contains("41 beats") && fine.contains("Meeting.lean"));
}
