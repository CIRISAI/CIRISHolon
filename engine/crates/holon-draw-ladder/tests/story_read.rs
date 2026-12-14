//! Story scene 18, a read looks along one line, told on the mesh since 2026-12-14; its fine print keeps the
//! read's line (`lean/CIRISHolon/Meeting.lean`) and the record's numbers.
//!
//! * the numbers the fine print quotes for the record's own regime are the record's: RENT-CUT-1's
//!   held state pays 7.873 % a beat, and let go, half is left after 41 beats.
use holon_closure::held_reads::{rent_run, Lattice, Place, Reads};
use holon_draw_ladder::story;

#[test]
fn the_fine_prints_numbers_are_the_records() {
    let rec = rent_run(Lattice::HalfOffset16, Reads::One(Place(0.0)), None, 0.01, 0.01, 0.0);
    assert!((100.0 * rec.rent_frac() - 7.873).abs() < 0.001, "{}", 100.0 * rec.rent_frac());
    assert_eq!(rec.fall_to(0.5), Some(41));
    let fine = story::scene(18).fine.join(" ");
    assert!(fine.contains("7.873 %") && fine.contains("41 beats") && fine.contains("Meeting.lean"));
}
