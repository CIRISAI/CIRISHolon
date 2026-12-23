//! Story scene 20, a read takes two (the research lead's, 2026-12-20), told on the mesh between a read
//! along one line (18) and what mass is (4).
//!
//! * the needles and the overlaps at each frame's end are the record's: on the kept reader each
//!   needle 0, 30, 60 and 90 degrees from blank, the two in opposite senses, the overlap 1, 0.866,
//!   0.5 and 0 (`ReadWidth.record_overlap`, `ReadStack.kept_stack`, `kept_three_thirds`); on a new
//!   reader each frame each opens to 30 degrees and stops, the joint overlap 0.866, 0.75 and
//!   `3 sqrt 3 / 8 = 0.6495`, never 0 (`ReadStack.fresh_two`, `fresh_three_thirds`); read through the
//!   ladder, as the page reads them, and from the scene's own state;
//! * only reads turn the needles; the thing's steps turn its spin, and every frame gives it back
//!   (`k = (pi, pi, 0)`, `WordCost.two_frames_return`);
//! * at the beat's end the thing alone holds no spin and the reader alone no answer;
//! * two things are on the screen at every moment, and each value's needle is as thick as its weight;
//! * the scene is told right after scene 18 and before scene 4, at a home between theirs.
use holon_draw::ladder::Band;
use holon_draw::{Instance, Kind};
use holon_draw_ladder::scenes::frame::mesh;
use holon_draw_ladder::scenes::frame::takes_two::{self, beat_span, needle, phase_at, record, Layout, Phase, State, READ_TURN, SCENE, VALUES};
use holon_draw_ladder::{story, Ladder, Readout};

const SQRT3: f64 = 1.732_050_807_568_877_2;

fn ladder() -> Ladder {
    Ladder::standard(Band { z_lo: 0.0, z_hi: 0.0, clamp: false })
}

fn told(l: &Ladder, n: u8) -> usize {
    (0..l.story_len()).find(|&i| l.story_home(i).0 == n).unwrap_or_else(|| panic!("scene {n} is told"))
}

fn close(a: f64, b: f64, tol: f64, what: &str) {
    assert!((a - b).abs() <= tol, "{what}: got {a}, want {b}");
}

/// The times just after each frame's read: the beat's start, and the ends of frames 1, 2 and 3.
fn frame_ends() -> [f64; 4] {
    let (t0, t1) = beat_span();
    [0.5 * t0, t0 + (t1 - t0) / 3.0 + 1e-9, t0 + 2.0 * (t1 - t0) / 3.0 + 1e-9, t1 + 1e-9]
}

/// The scene on rails at `t` seconds into its hold, as the page drives it: the rail's time, a view at
/// home, a tick. Returns the readouts and the live line the page would show.
fn on_rails(l: &mut Ladder, i: usize, t: f64) -> (Vec<Readout>, String) {
    let (_, z) = l.story_home(i);
    let h = story::scene(SCENE).home;
    l.story_zoom(i, t);
    l.passes(z, h.1, h.2, 1280.0, 800.0, 1.0, t);
    l.advance(1.0 / 60.0);
    (l.readouts(z, 1280.0), l.story_status(z, 1280.0))
}

fn value(r: &[Readout], label: &str) -> f64 {
    r.iter().find(|x| x.label == label).unwrap_or_else(|| panic!("no readout {label:?}")).value
}

#[test]
fn the_needles_and_the_overlaps_at_each_frames_end_are_the_records() {
    let kept_angle = [0.0, 30.0, 60.0, 90.0];
    let kept_overlap = [1.0, SQRT3 / 2.0, 0.5, 0.0];
    let fresh_overlap = [1.0, SQRT3 / 2.0, 0.75, 3.0 * SQRT3 / 8.0];
    let mut l = ladder();
    let i = told(&l, SCENE);
    l.story_begin(i);
    for (f, &t) in frame_ends().iter().enumerate() {
        // the scene's own state
        let st = State::at_time(t);
        let theta = f as f64 * READ_TURN;
        close(st.kept_theta(), theta, 1e-15, "the kept reader's turn");
        close(st.kept_angle(), kept_angle[f], 1e-9, &format!("frame {f}: each kept needle from blank, degrees"));
        close(st.kept_overlap(), kept_overlap[f], 1e-12, &format!("frame {f}: the kept reader's overlap"));
        close(st.fresh_overlap(), fresh_overlap[f], 1e-12, &format!("frame {f}: the fresh readers' joint overlap"));
        // each needle is (0, -a sin 2 theta, cos 2 theta), the two in opposite senses
        let recs = st.kept_records();
        for (k, a) in VALUES.iter().enumerate() {
            let n = holon_draw_ladder::scenes::frame::takes_two::spin_of(recs[k]);
            let want = [0.0, -a * (2.0 * theta).sin(), (2.0 * theta).cos()];
            for c in 0..3 {
                close(n[c], want[c], 1e-12, &format!("frame {f}: the needle for a = {a}"));
            }
            assert_eq!(needle(theta, *a).map(|x| (x * 1e12).round()), want.map(|x| (x * 1e12).round()));
            assert_eq!(recs[k].map(|x| (x * 1e12).round()), record(theta, *a).map(|x| (x * 1e12).round()), "turn_step: n reads are one read of n theta");
        }
        // a fresh reader each frame: the ones already read stand at 30 degrees, the rest blank
        for k in 0..3 {
            close(st.fresh_angle(k), if k < f { 30.0 } else { 0.0 }, 1e-9, &format!("frame {f}: fresh dial {k}"));
        }
        // and through the ladder, as the page reads them
        let (r, line) = on_rails(&mut l, i, t);
        close(value(&r, "the kept reader: each needle from blank"), kept_angle[f], 1e-9, "readout: kept needle");
        close(value(&r, "the kept reader: overlap of its two records"), kept_overlap[f], 1e-12, "readout: kept overlap");
        close(value(&r, "the fresh readers: overlap of their joint records"), fresh_overlap[f], 1e-12, "readout: fresh overlap");
        let want = format!("kept: needles {:.0}° each, overlap {:.4} · fresh: overlap {:.4}", kept_angle[f], kept_overlap[f], fresh_overlap[f]);
        assert!(line.ends_with(&want), "frame {f}: the live line {line:?} does not end with {want:?}");
    }
    // the bit is whole on the kept reader, the needles opposite; the fresh readers never get there
    let end = State::at(Phase::End);
    let [p, m] = end.kept_records().map(holon_draw_ladder::scenes::frame::takes_two::spin_of);
    close(p[1] + m[1], 0.0, 1e-15, "opposite ways");
    close(p[1], -1.0, 1e-15, "the up needle points one way");
    let mut least = f64::INFINITY;
    let hold = story::reading_hold(SCENE);
    let mut t = 0.0;
    while t <= hold {
        least = least.min(State::at_time(t).fresh_overlap());
        t += 0.01;
    }
    close(least, 3.0 * SQRT3 / 8.0, 1e-12, "the fresh readers' least overlap over the hold");
    assert!(least > 0.649, "never 0: {least}");
}

#[test]
fn only_reads_turn_the_needles_and_the_steps_turn_the_spin_and_give_it_back() {
    for f in 0..3 {
        // every frame gives the corner back: the thing's turn over a frame is +1
        let q = takes_two::frame_turn(f);
        close(q[0], 1.0, 1e-12, "frame turn");
        // through the frame's hops the readers stand still and the thing's spin turns
        let before = State::at(Phase::Hops { f, tau: 0.0 });
        let mut turned = 0.0f64;
        for k in 0..=60 {
            let st = State::at(Phase::Hops { f, tau: 6.0 * k as f64 / 60.0 });
            assert_eq!(st.kept_records(), before.kept_records(), "frame {f}: a step turned the kept reader");
            for d in 0..3 {
                assert_eq!(st.fresh_records(d), before.fresh_records(d), "frame {f}: a step turned a fresh reader");
            }
            let n = st.thing_kept();
            let len0 = before.thing_kept()[0];
            turned = turned.max((n[0] - len0).abs() + n[2].abs());
        }
        assert!(turned > 0.5, "frame {f}: the thing's spin did not turn during its hops ({turned})");
        // and at the frame's end it is back where it started, along +x
        let after = State::at(Phase::Read { f, s: 0.0 });
        let n = after.thing_kept();
        close(n[1], 0.0, 1e-12, "y");
        close(n[2], 0.0, 1e-12, "z");
        // the read moves the needles, and leaves the thing's turn at +1
        let read = State::at(Phase::Read { f, s: 1.0 });
        assert_ne!(read.kept_records(), after.kept_records(), "frame {f}: the read did not turn the kept reader");
        assert_eq!(read.turn, after.turn);
    }
}

#[test]
fn at_the_beats_end_neither_the_thing_nor_its_reader_holds_the_bit_alone() {
    let len = |n: [f64; 3]| (n[0] * n[0] + n[1] * n[1] + n[2] * n[2]).sqrt();
    // all through the beat the thing's own spin is as long as the overlap of what its readers hold
    let hold = story::reading_hold(SCENE);
    let mut t = 0.0;
    while t <= hold {
        let st = State::at_time(t);
        close(len(st.thing_kept()), st.kept_overlap().abs(), 1e-12, &format!("t = {t:.2}: the kept thing's spin"));
        close(len(st.thing_fresh()), st.fresh_overlap().abs(), 1e-12, &format!("t = {t:.2}: the fresh thing's spin"));
        t += 0.01;
    }
    let end = State::at(Phase::End);
    close(len(end.thing_kept()), 0.0, 1e-12, "the kept thing alone points nowhere");
    // the kept reader alone is an even mix of its two needles: its spin is their mean
    let [p, m] = end.kept_records().map(holon_draw_ladder::scenes::frame::takes_two::spin_of);
    let mean = [0, 1, 2].map(|k| takes_two::weight(1.0) * p[k] + takes_two::weight(-1.0) * m[k]);
    close(len(mean), 0.0, 1e-12, "the kept reader alone points nowhere");
    // the fresh pair's thing keeps part of its spin: no whole bit
    close(len(end.thing_fresh()), 3.0 * SQRT3 / 8.0, 1e-12, "the fresh thing keeps its spin's 0.6495");
}

/// The marks of the two pairs at `t`, laid out for a phone and for a desk.
fn pictures(t: f64) -> Vec<takes_two::Marks> {
    [Layout::fit(720.0, 1600.0, 2.0, 0.0, 0.0), Layout::fit(1440.0, 900.0, 1.0, 0.0, 0.0)].iter().map(|lay| takes_two::marks(lay, &State::at_time(t))).collect()
}

#[test]
fn two_things_are_always_on_screen_and_each_needle_is_as_thick_as_its_weight() {
    assert_eq!(takes_two::weight(1.0), takes_two::weight(-1.0), "the thing weighs the same on both values");
    close(takes_two::weight(1.0) + takes_two::weight(-1.0), 1.0, 1e-15, "the two weights");
    let thing = [224u8, 122, 95];
    let up = [212u8, 154, 54];
    let down = [106u8, 155, 204];
    let hold = story::reading_hold(SCENE);
    let mut t = 0.0;
    while t <= hold {
        for m in pictures(t) {
            let things = m.solid.iter().filter(|x| x.kind == Kind::Sphere && x.rgba[..3] == thing).count();
            assert_eq!(things, 2, "t = {t:.2}: {things} things on the screen");
            // four dials' needles, one of each value on each, the two equally thick
            let rods = |c: [u8; 3]| m.solid.iter().filter(|x: &&Instance| x.kind == Kind::Rod && x.rgba[..3] == c).map(|x| x.size[0]).collect::<Vec<f32>>();
            let (u, d) = (rods(up), rods(down));
            assert_eq!((u.len(), d.len()), (4, 4), "t = {t:.2}: one needle of each value on each of the four dials");
            for (a, b) in u.iter().zip(d.iter()) {
                assert!(*b > 0.0 && (a - b).abs() <= 1e-6 * b, "t = {t:.2}: needles of equal weight drawn {a} and {b} thick");
            }
            assert!(m.thin.iter().all(|x| x.kind == Kind::Line) && m.solid.iter().all(|x| matches!(x.kind, Kind::Sphere | Kind::Rod)));
        }
        t += 0.1;
    }
}

#[test]
fn a_read_takes_two_is_told_right_after_a_read_along_one_line() {
    let l = ladder();
    let order: Vec<u8> = (0..l.story_len()).map(|i| l.story_home(i).0).collect();
    let at = |n: u8| order.iter().position(|&x| x == n).unwrap();
    assert_eq!(at(SCENE), at(18) + 1, "{order:?}");
    assert_eq!(at(4), at(SCENE) + 1, "{order:?}");
    assert_eq!(story::TOLD.iter().position(|&x| x == SCENE), Some(story::told_rank(18) + 1));
    // its home lies between scene 18's and scene 4's, on the mesh, and the mesh tells it there
    let (_, z) = l.story_home(at(SCENE));
    assert!(story::scene(18).home.0 < z && z < story::scene(4).home.0, "{z}");
    assert_eq!(z, mesh::TWO_HOME);
    assert_eq!(mesh::mode_at(z), mesh::Mode::Two);
    assert_eq!(l.story_at(z), Some(SCENE));
    assert_eq!(l.rungs[l.dominant(z).unwrap()].name, "the walk on the mesh");
    // the neighbours keep their own homes
    assert_eq!(mesh::mode_at(mesh::LINE_HOME), mesh::Mode::Line);
    assert_eq!(mesh::mode_at(mesh::MASS_HOME), mesh::Mode::Mass);
}

#[test]
fn the_beat_ends_while_its_sentence_is_on_the_card() {
    let hold = story::reading_hold(SCENE);
    let (t0, t1) = beat_span();
    assert!(0.0 < t0 && t0 < t1 && t1 < hold);
    // blank readers while the first sentence is read, the three frames done while the third is on
    assert_eq!(phase_at(0.0), Phase::Start);
    assert_eq!(story::beat_at(SCENE, t0, hold), 0, "the beat starts during the first sentence");
    assert_eq!(story::beat_at(SCENE, t1, hold), 2, "the beat ends during 'After three frames ...'");
    // each frame is five hops and then a read, in order
    let mut seen: Vec<(usize, bool)> = Vec::new();
    let mut t = 0.0;
    while t <= hold {
        let key = match phase_at(t) {
            Phase::Hops { f, .. } => Some((f, false)),
            Phase::Read { f, .. } => Some((f, true)),
            _ => None,
        };
        if let Some(k) = key {
            if seen.last() != Some(&k) {
                seen.push(k);
            }
        }
        t += 0.005;
    }
    assert_eq!(seen, [(0, false), (0, true), (1, false), (1, true), (2, false), (2, true)]);
    assert_eq!(phase_at(hold), Phase::End);
}
