//! Scene 13, the first frame: the gates on the object's ladder of blocks, each with a planted
//! fault it convicts. The object is RIPPLES-1's candidate C6 and line R and RIPPLES-2's line L
//! (`conformance/omega/`, frozen); the numbers checked are the record's.
use holon_draw_ladder::scenes::frame::first::{self, beat_bounds, noise_rect, noise_rect_with, pow3, reach, tier_sum, up, First, Phase, Plants, Spectrum, Window, LAST_FRAME, Z_END, Z_HOME};
use holon_draw_ladder::story;
use holon_draw_ladder::view::View;
use holon_draw::ladder::Band;
use holon_draw_ladder::{Ladder, Scene};

/// The nine squares of level `r - 1` that make up square `(x, y)` of level `r`.
fn children(x: i64, y: i64) -> impl Iterator<Item = (i64, i64)> {
    (0..9).map(move |k| (3 * x + k % 3 - 1, 3 * y + k / 3 - 1))
}

#[test]
fn squares_nest_about_the_middle_cell() {
    for r in 1..6u32 {
        for x in -40..40i64 {
            for (cx, _) in children(x, 0) {
                assert_eq!(up(cx, 1), x, "child {cx} of {x}");
            }
            assert_eq!(up(x * pow3(r), r), x);
        }
    }
}

/// The field over a square is the exact mean of the field over its nine children, at every
/// level, for every tier: nothing is dropped below a pixel. The plant drops every tier finer than
/// a square, as a drawing that keeps only what a pixel resolves would; the gate convicts it.
#[test]
fn a_square_is_the_mean_of_its_nine() {
    let check = |f: &First| -> f64 {
        let mut worst: f64 = 0.0;
        for r in 1..5u32 {
            for (x, y) in [(0i64, 0i64), (1, -2), (-5, 7), (13, 4)] {
                let v = f.field_value(5, r, x, y, false);
                let m: f64 = children(x, y).map(|(cx, cy)| f.field_value(5, r - 1, cx, cy, false)).sum::<f64>() / 9.0;
                worst = worst.max((v - m).abs());
            }
        }
        worst
    };
    assert!(check(&First::new()) < 1e-12, "the field over a square is the mean of its nine");
    let planted = First::with(Plants { drop_fine: true, ..Plants::default() });
    assert!(check(&planted) > 0.05, "the plant (fine tiers dropped) is convicted");
    // and the sums are exact counts: level r squares of tier j hold 9^(r - j) blocks
    for (j, r) in [(1u32, 1u32), (1, 2), (1, 3), (2, 5), (3, 4)] {
        let (s, n) = tier_sum(first::SEED, j, r, 2, -1);
        assert_eq!(n, if r <= j { 1 } else { 9i64.pow(r - j) });
        assert_eq!((s + n) % 2, 0, "a sum of n signs has n's parity");
    }
}

/// Every tier adds the same: the fixed point of the closure price, forced (RIPPLES-1). Over a
/// patch of 3^8 by 3^8 cells, each tier's field at the cell has variance one; a tier's
/// sample variance over its own blocks is one within the sampling error. The plant draws tier 3
/// at size 1.2; the gate convicts it.
#[test]
fn every_tier_adds_the_same() {
    let var_of = |f: &First, j: u32| -> f64 {
        // the tier's blocks in a patch of 81 by 81 of them: their pushes' mean square
        let mut s = 0.0;
        let mut n = 0.0;
        for y in -40..=40i64 {
            for x in -40..=40i64 {
                let v = f.tier_value(j, j, x, y, false);
                s += v * v;
                n += 1.0;
            }
        }
        s / n
    };
    let f = First::new();
    for j in 1..=7 {
        assert!((var_of(&f, j) - 1.0).abs() < 1e-12, "tier {j}: two-valued pushes, variance one");
    }
    // and a tier's pushes are balanced: their mean over 6,561 blocks within four sigma of zero
    for j in 1..=7u32 {
        let m: f64 = (-40..=40i64).flat_map(|y| (-40..=40i64).map(move |x| (x, y))).map(|(x, y)| f.tier_value(j, j, x, y, false)).sum::<f64>() / 6561.0;
        assert!(m.abs() < 4.0 / 81.0, "tier {j}: mean {m}");
    }
    let planted = First::with(Plants { tier3_size: 1.2, ..Plants::default() });
    assert!((var_of(&planted, 3) - 1.0).abs() > 0.4, "the plant (tier 3 at 1.2) is convicted");
}

/// Light's reach after frame n is (3^n - 1)/2 cells, a tier-n block's half side (P-TRIPLE), so
/// tier j closes at frame j. The plant doubles the reach a frame instead; the gate convicts it.
#[test]
fn tier_j_closes_at_frame_j() {
    for n in 1..=8u32 {
        assert!((reach(n, 1.0) - pow3(n) as f64 / 2.0).abs() < 1e-12, "frame {n} ends at a tier-{n} block's edge");
        assert!((reach(n, 0.0) - pow3(n - 1) as f64 / 2.0).abs() < 1e-12, "frame {n} starts at a tier-{} block's edge", n - 1);
        assert_eq!(First::new().closed_tier(n), n);
    }
    let planted = First::with(Plants { doubling: true, ..Plants::default() });
    assert!((1..=8).any(|n| planted.closed_tier(n) != n), "the plant (doubling) is convicted");
}

/// The strip's ladder carries the record's wiggle for every staked window (RIPPLES-1 line R,
/// A_1 at omega = 2 pi / ln 3), and the cube's second harmonic; the cube's M(0) is 2 pi^2. The
/// plant builds the ladder with a factor of nine; the gate convicts it.
#[test]
fn the_strip_reproduces_the_records_wiggle() {
    let sp = Spectrum::new();
    let m0 = sp.m0(Window::Sharp);
    assert!((m0 / (2.0 * std::f64::consts::PI.powi(2)) - 1.0).abs() < 5e-3, "M(0) of the cube {m0}");
    // the three closed forms (Gamma functions) to the record's printed figures: 0.184, 0.0265 to
    // three, 5.3e-4 to two (a half unit in the last place is 1 %)
    for w in [Window::Gauss, Window::Poisson, Window::Root] {
        let a1 = sp.a_n(w, 1);
        let rec = w.a1_record();
        assert!((a1 / rec - 1.0).abs() < 0.0101, "{}: A_1 {a1:.4e} against the record's {rec:.4e}", w.name());
    }
    for w in Window::STAKED {
        assert!((sp.ladder_mean(w) - 1.0).abs() < 1e-3, "{}: the mean is one", w.name());
    }
    // the cube: the engine's direction average (Gauss-Legendre, 64 by 64 on the octant) gives
    // A_1 = 0.27 and A_2 = 0.11; the record prints 0.281 and 0.116 from 2e4 directions; the
    // engine's is converged in its nodes, and moves in the third figure with where the smooth
    // fall 12 pi / x^4 takes over (a wiggle in x, not in ln x)
    let a1 = sp.a_n(Window::Sharp, 1);
    eprintln!("the cube: A_1 {a1:.5}, A_2 {:.5}; W-GAUSS {:.5}, W-POISSON {:.5}, W-ROOT {:.4e}", sp.a_n(Window::Sharp, 2), sp.a_n(Window::Gauss, 1), sp.a_n(Window::Poisson, 1), sp.a_n(Window::Root, 1));
    let a1_fine = Spectrum::with_nodes(96).a_n(Window::Sharp, 1);
    assert!((a1 - a1_fine).abs() < 1e-6, "converged in the nodes: {a1} against {a1_fine}");
    assert!((a1 / 0.281 - 1.0).abs() < 0.03, "the cube's A_1 {a1:.4} against the record's 0.281");
    let a2 = sp.a_n(Window::Sharp, 2);
    assert!((a2 / 0.116 - 1.0).abs() < 0.03, "the cube's A_2 {a2:.4}");
    // the record's verdict: only W-ROOT under the sky's bar
    for w in Window::STAKED {
        assert_eq!(sp.a_n(w, 1) < first::SKY_BAR, w == Window::Root, "{}", w.name());
    }
    let planted = sp.a_n_at(Window::Sharp, 1, 9.0);
    assert!((planted / 0.281 - 1.0).abs() > 0.3, "the plant (factor 9) is convicted: {planted}");
}

/// The smooth start is white noise: a square is exactly the mean of its nine, so its variance
/// falls nine times a level, from the shake per cell. The plant leaves the nine children
/// uncentred (each its parent plus fresh noise); the gate convicts it on the mean.
#[test]
fn the_smooth_start_falls_nine_times_a_level() {
    let worst = |centred: bool| -> f64 {
        let mut w: f64 = 0.0;
        for r in 1..4u32 {
            for (x, y) in [(0i64, 0i64), (2, -1), (-7, 5)] {
                let p = noise_rect_with(r, x, y, 1, 1, centred)[0];
                let c = noise_rect_with(r - 1, 3 * x - 1, 3 * y - 1, 3, 3, centred);
                w = w.max((p - c.iter().sum::<f64>() / 9.0).abs());
            }
        }
        w
    };
    assert!(worst(true) < 1e-12, "a square is its nine's mean");
    assert!(worst(false) > 1e-3, "the plant (uncentred) is convicted");
    let n = 60usize;
    let ms = |v: &[f64]| v.iter().map(|x| x * x).sum::<f64>() / v.len() as f64;
    let (v1, v2) = (ms(&noise_rect(1, -30, -30, n, n)), ms(&noise_rect(2, -30, -30, n, n)));
    assert!((v1 / (first::NOISE_VAR / 9.0) - 1.0).abs() < 0.08, "a three-cell square of noise: {v1}");
    assert!((v1 / v2 / 9.0 - 1.0).abs() < 0.12, "nine times a level: {}", v1 / v2);
}

/// The marks are a pure function of the state, the clock and the view.
#[test]
fn marks_are_pure() {
    let home = story::scene(13).home;
    let v = View::new([0.0; 3], home.1, home.2, 1280.0, 800.0, 10f64.powf(Z_HOME - first::FIRST_UNIT as f64), 1.0, 1.0);
    for t in [0.5, 5.0, 9.0, 13.0, 16.0] {
        let mut a = First::new();
        a.set_clock(t);
        let mut b = First::new();
        // b walks through earlier clocks first: the cache must not show
        for s in [1.0, 3.0, 7.0] {
            b.set_clock(s);
            let _ = b.marks(&v);
        }
        b.set_clock(t);
        let (sa, la) = a.marks(&v);
        let (sb, lb) = b.marks(&v);
        assert_eq!(sa.len(), sb.len(), "t {t}");
        assert!(sa.iter().zip(&sb).all(|(p, q)| p.pos == q.pos && p.rgba == q.rgba), "t {t}: squares");
        assert_eq!(la.len(), lb.len(), "t {t}: lines");
    }
}

/// The story returns to the first frame before the shake; it holds through frame 4, pulls back three
/// times wider a frame through frame 7, and ends at Z_END, all within its reading time.
#[test]
fn the_journey_runs_on_its_frames() {
    let l = Ladder::standard(Band { z_lo: 0.0, z_hi: 0.0, clamp: false });
    let told: Vec<u8> = (0..l.story_len()).map(|i| l.story_home(i).0).collect();
    // the opening on the mesh and the land, then the first frame and its shake told last
    assert_eq!(told[..7], [19, 1, 3, 18, 20, 4, 17]);
    assert_eq!(told[told.len() - 2..], [13, 16]);
    let i = told.iter().position(|&n| n == 13).unwrap();
    let hold = l.story_hold(i);
    assert!((hold - story::reading_hold(13)).abs() < 1e-12 && hold <= 18.0, "hold {hold}");
    let b = beat_bounds();
    assert_eq!(b.len(), 6);
    assert!((b[5] - hold).abs() < 1e-9);
    assert!((l.story_zoom(i, 0.0) - Z_HOME).abs() < 1e-12);
    assert!((l.story_zoom(i, b[2]) - Z_HOME).abs() < 1e-12, "held through frame 4");
    assert!((l.story_zoom(i, hold) - Z_END).abs() < 1e-12);
    assert!((Z_END - Z_HOME - 3.0 * 3f64.log10()).abs() < 1e-12);
    for k in 0..=100 {
        let t = hold * k as f64 / 100.0;
        assert_eq!(l.story_at(l.story_zoom(i, t)), Some(13), "t {t}");
    }
    // the frames: 1 to 4 in beat 1, 5 to 7 in beat 2, all seven lit at the end
    assert_eq!(Phase::at(0.5 * b[1]).lit, 0);
    assert_eq!(Phase::at(b[1] + 1e-6).running.map(|r| r.0), Some(1));
    assert_eq!(Phase::at(b[2] - 1e-6).running.map(|r| r.0), Some(4));
    assert_eq!(Phase::at(b[3] - 1e-6).running.map(|r| r.0), Some(LAST_FRAME));
    assert_eq!(Phase::at(hold).lit, LAST_FRAME);
    // the newest tier stands the same size on the screen through the pull-back: a tier-n block
    // at the zoom where frame n ends spans the same pixels for n = 4 to 7
    let px = |n: u32| {
        let t = if n <= 4 { b[2] } else { b[2] + (b[3] - b[2]) * (n - 4) as f64 / 3.0 };
        pow3(n) as f64 * first::cell_units() / 10f64.powf(Phase::zoom(t) - first::FIRST_UNIT as f64)
    };
    for n in 5..=7 {
        assert!((px(n) / px(4) - 1.0).abs() < 1e-9, "tier {n} at {} px", px(n));
    }
}

/// The live line is short, changes with light's reach, and the scene draws at home.
#[test]
fn the_live_line_and_the_tiles() {
    let mut f = First::new();
    let b = beat_bounds();
    let mut lines = Vec::new();
    for k in 0..=60 {
        f.set_clock(b[5] * k as f64 / 60.0);
        let s = f.line_text();
        assert!(!s.is_empty() && s.chars().count() <= 96 && !s.ends_with('.'), "{s}");
        lines.push(s);
    }
    lines.dedup();
    assert!(lines.len() > 10, "the line moves: {}", lines.len());
    f.set_clock(b[2]);
    let tiles = f.tiles(Z_HOME, 0.0, 1.0);
    assert_eq!(tiles.len(), 2);
    assert!(tiles[0].marks.len() > 1000, "squares {}", tiles[0].marks.len());
    f.set_soft(true);
    f.set_clock(b[5]);
    let tiles = f.tiles(Z_END, 0.0, 1.0);
    assert!(tiles[0].marks.len() > 1000);
}
