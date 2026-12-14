//! The four scenes drawn from the kernel's tier LADDER (3 what a read does, 4 what mass is, 14
//! three copies, 15 one read shared), played as the page plays them.
//!
//! * every sentence of each card has its own beat in the picture: the marks at the middle of each
//!   beat differ from those at the middle of the beat before, and none is empty;
//! * the picture is the tier's: the marks drawn are the referee's bytes decoded, record for record;
//! * the page's path: the calls the scene in view puts on the bus, made again on a second run of
//!   the tier (the kernel's stand-in here; `docs/ladder/smoke.mjs` makes them on
//!   `kernel_ladder.wasm`), give bytes and a digest that the scene draws and calls the kernel's,
//!   bit for bit; a digest off by one bit, or one byte changed, and it draws its referee's and
//!   says so (plants);
//! * what each scene says it shows is what the tier read out: light never turns and goes one cell
//!   a frame, matter turns and is slower, heavier slower still; the two copies the read does not
//!   sit on never turn and go three cells a frame; a spread thing is read by a third, a thing on
//!   the read's copy whole, and the three thirds make the whole.
use holon_draw::ladder::Band;
use holon_draw_ladder::tier::{self, Call, Ref, Source};
use holon_draw_ladder::{story, Ladder};

pub fn ladder() -> Ladder {
    Ladder::standard(Band { z_lo: 0.0, z_hi: 0.0, clamp: false })
}

pub fn told(l: &Ladder, n: u8) -> usize {
    (0..l.story_len()).find(|&i| l.story_home(i).0 == n).unwrap_or_else(|| panic!("scene {n} is told"))
}

/// A stand-in for the page's kernels: a second run of each slot's kernel, given every call the
/// bus carries for it (slots 0 and 4 the tier LADDER, slots 1 to 3 the base kernel's 3D walk, slot 5
/// the tier COPIES, slot 6 the tier LANDSCAPE).
pub struct Page {
    pub kernels: Vec<Ref>,
    pub calls: usize,
    /// A fault to plant in what the page hands back: flip this bit of the digest, or this byte of the marks.
    pub flip_digest: u64,
    pub flip_byte: Option<usize>,
}

impl Page {
    pub fn new() -> Page {
        tier::reset();
        Page { kernels: (0..tier::SLOTS as u32).map(Ref::for_slot).collect(), calls: 0, flip_digest: 0, flip_byte: None }
    }
    /// What the page does between `hl_advance` and `hl_view`: each slot's calls on its kernel,
    /// and its bytes and digests handed back, for every slot that had calls.
    pub fn relay(&mut self) {
        let w = tier::bus_words();
        let mut touched = [false; tier::SLOTS];
        for c in w.chunks_exact(tier::WORDS) {
            let (slot, call) = Call::from_words(c).expect("a call");
            self.kernels[slot as usize].apply(&call);
            touched[slot as usize] = true;
            self.calls += 1;
        }
        for slot in 0..tier::SLOTS {
            if !touched[slot] {
                continue;
            }
            let k = &self.kernels[slot];
            let mut bytes = k.marks_bytes().to_vec();
            if let Some(i) = self.flip_byte {
                if i < bytes.len() {
                    bytes[i] ^= 1;
                }
            }
            let cells = k.cells_digest();
            tier::attach_bytes(slot, &bytes, k.digest() ^ self.flip_digest, cells);
        }
    }
}

/// Plays the told scene `n` on rails from its start, as the page does (the zoom asked, a view, an
/// advance, the relay if there is a page), calling `each` after every view with the rail time.
pub fn play(l: &mut Ladder, n: u8, page: Option<&mut Page>, dt: f64, mut each: impl FnMut(&mut Ladder, f64)) {
    let i = told(l, n);
    let (_, z) = l.story_home(i);
    let h = story::scene(n).home;
    let hold = l.story_hold(i);
    l.story_begin(i);
    let mut page = page;
    // the first view brings the scene into view; the next advance starts its run
    l.passes(z, h.1, h.2, 780.0, 1688.0, 2.0, 0.0);
    l.advance(dt);
    if let Some(p) = page.as_deref_mut() {
        p.relay();
    }
    let mut t = 0.0;
    while t <= hold {
        let zt = l.story_zoom(i, t);
        // every scene but the three copies and the first frame's shake is held at its home; those two zoom inside their spans
        assert!((zt - z).abs() < 1e-12 || ([14, 16].contains(&n) && l.scenes[l.dominant(zt).unwrap()].story() == [n]), "scene {n} is held at its home");
        l.passes(zt, h.1, h.2, 780.0, 1688.0, 2.0, t);
        each(l, t);
        l.advance(dt);
        if let Some(p) = page.as_deref_mut() {
            p.relay();
        }
        t += dt;
    }
}

/// The world marks of the dominant rung at `z`, as drawn.
pub fn drawn(l: &mut Ladder, n: u8) -> Vec<holon_draw::Instance> {
    let i = told(l, n);
    let (_, z) = l.story_home(i);
    let h = story::scene(n).home;
    let r = l.dominant(z).unwrap();
    let view = holon_draw_ladder::View::posed(z, l.rungs[r].unit, h.1, h.2);
    l.scenes[r].tiles_in(z, 0.0, 1.0, &view).into_iter().flat_map(|t| t.marks).collect()
}

#[test]
fn every_sentence_has_its_own_beat_in_the_picture() {
    for n in [1u8, 3, 18, 4, 17, 14, 15, 16] {
        let mut l = ladder();
        let i = told(&l, n);
        let hold = l.story_hold(i);
        let count = story::scene(n).sentences.len();
        // the middle of each beat, on the page's own beat clock
        let mids: Vec<f64> = (0..count)
            .map(|k| {
                let ts: Vec<f64> = (0..=(hold * 100.0) as usize).map(|j| j as f64 / 100.0).filter(|&t| l.story_beat(i, t) == k).collect();
                0.5 * (ts[0] + ts[ts.len() - 1])
            })
            .collect();
        let mut pics: Vec<Vec<holon_draw::Instance>> = Vec::new();
        let mut lines: Vec<String> = Vec::new();
        let mut next = 0;
        play(&mut l, n, None, 1.0 / 60.0, |l, t| {
            if next < mids.len() && t >= mids[next] {
                pics.push(drawn(l, n));
                let z = l.story_home(i).1;
                lines.push(l.story_status(z, 780.0));
                next += 1;
            }
        });
        assert_eq!(pics.len(), count, "scene {n}");
        for (k, p) in pics.iter().enumerate() {
            // light is one cell and its holon: two marks; every other beat draws more
            // scenes 1, 3 and 18 open on one cell: one mark
            assert!(p.len() >= if n == 1 || n == 3 || n == 18 { 1 } else { 2 }, "scene {n} beat {k}: {} marks", p.len());
            if k > 0 {
                assert_ne!(p, &pics[k - 1], "scene {n}: beat {k} shows the picture of beat {}", k - 1);
            }
        }
        eprintln!("scene {n}: {:?}", lines);
    }
}

#[test]
fn the_picture_is_the_tiers_bytes_and_on_the_page_the_kernels() {
    for n in [1u8, 3, 18, 4, 17, 14, 15, 16] {
        // with no page: the referee's bytes, and the line says so
        let mut l = ladder();
        let i = told(&l, n);
        let z = l.story_home(i).1;
        let mut seen = 0;
        play(&mut l, n, None, 1.0 / 30.0, |l, _| {
            assert_eq!(l.tier_source(z), Some(Source::Referee.code()), "scene {n}");
            seen += 1;
        });
        assert!(seen > 100);
        assert!(l.story_status(z, 780.0).ends_with("drawn by the referee"), "{}", l.story_status(z, 780.0));

        // with the page: its kernel's bytes, every frame, and the marks drawn are those bytes
        let mut l = ladder();
        let mut page = Page::new();
        let mut frames = (0, 0);
        play(&mut l, n, Some(&mut page), 1.0 / 30.0, |l, _| {
            frames.0 += 1;
            if l.tier_source(z) == Some(Source::Kernel.code()) {
                frames.1 += 1;
            }
        });
        assert!(frames.1 >= frames.0 - 1, "scene {n}: the kernel's bytes on {} of {} frames", frames.1, frames.0);
        assert!(page.calls > 3, "scene {n}: {} calls relayed", page.calls);
        assert!(l.story_status(z, 780.0).ends_with("drawn by the kernel, bit for bit"), "{}", l.story_status(z, 780.0));
        let marks = drawn(&mut l, n);
        // the marks drawn are the kernel's records (scenes 1, 4 and 14's are the tier COPIES', slot 5;
        // scene 17's the tier LANDSCAPE's, slot 6; scene 3's the tier LINE's, slot 7)
        let slot = if [1, 4, 14].contains(&n) { tier::COPIES_SLOT as usize } else if n == 17 { tier::LANDSCAPE_SLOT as usize } else if n == 3 || n == 18 { tier::LINE_SLOT as usize } else { 0 };
        let want = holon_draw::kernel::decode(page.kernels[slot].marks_bytes()).unwrap();
        let drawn_set: Vec<&holon_draw::Instance> = marks.iter().collect();
        if [1, 3, 18, 4].contains(&n) {
            // the mesh cuts its tiles from the kernel's block table: every mark drawn is one of the
            // kernel's records, and copy one's thing is drawn whole
            assert!(!marks.is_empty() && marks.iter().all(|m| want.iter().any(|w| w.0 == *m)), "scene {n}: a mark drawn that is not the kernel's");
        } else {
            assert!(want.iter().all(|w| drawn_set.iter().any(|m| **m == w.0)), "scene {n}: the marks drawn are the kernel's records");
        }

        // plants: one bit of the digest, one byte of the marks
        for (fd, fb) in [(1u64 << 17, None), (0, Some(41))] {
            let mut l = ladder();
            let mut page = Page::new();
            page.flip_digest = fd;
            page.flip_byte = fb;
            let mut kernel = 0;
            play(&mut l, n, Some(&mut page), 1.0 / 30.0, |l, _| {
                if l.tier_source(z) == Some(Source::Kernel.code()) {
                    kernel += 1;
                }
            });
            assert_eq!(kernel, 0, "scene {n}: a planted fault ({fd:#x}, {fb:?}) was drawn as the kernel's");
            assert!(l.story_status(z, 780.0).ends_with("the kernel differs"), "{}", l.story_status(z, 780.0));
        }
    }
}

#[test]
fn the_calls_on_the_bus_round_trip_through_their_words() {
    let calls = [
        Call::WalkInit { hop: 3, period: 3, cls: 2, n: 601, order: 1, start: 5, a: 0.8 },
        Call::MeetInit { t: [0.1, -0.2, 0.3], p: [0.4, 0.5, -0.6] },
        Call::MeetSet { c2: 0.85, s2: 0.52, ct: 0.9, st: -0.43, cp: 0.8, sp: 0.6, pump: 0.25, kept: 1 },
        Call::SetLanes(0.5),
        Call::SetCls(1),
        Call::SetA(0.3),
        Call::Frame(12),
        Call::Marks,
        Call::Style(7, 1.4),
        Call::Paint(3, 0xFF8040C0),
        Call::StyleReset,
        Call::SetBudget(16),
    ];
    for (k, c) in calls
        .into_iter()
        .chain([Call::W3Init, Call::W3Cycle(1), Call::W3Frame(3), Call::W3SetBudget(4915, 262144)])
        .chain([Call::CpInit(1), Call::CpSetRead(0, 0.5), Call::CpFrame(3), Call::CpBack(2)])
        .chain([Call::LsTable, Call::LsSetLambda(0.397), Call::LsFrame])
        .chain([Call::LnInit4, Call::LnNow(0, 0.125, 2), Call::LnClear(1)])
        .enumerate()
    {
        let slot = (k % tier::SLOTS) as u32;
        assert_eq!(Call::from_words(&c.words(slot)), Some((slot, c)));
    }
    assert_eq!(Call::from_words(&[0.0, 27.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0]), None);
    assert_eq!(Call::from_words(&[8.0, 7.0, 1.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0]), None, "no slot 8");
}

/// Drives a scene by itself on rails to rail time `until` (a view, the rail's time, an advance).
fn drive<S: holon_draw_ladder::Scene>(s: &mut S, until: f64) {
    let dt = 1.0 / 60.0;
    s.begin(0);
    let mut t = 0.0;
    loop {
        s.tiles(0.0, 0.0, 1.0);
        s.zoom_at(t);
        s.advance(dt);
        if t >= until {
            break;
        }
        t = (t + dt).min(until);
    }
}

/// The middle of beat `k` of scene `n`, on rails.
fn mid(n: u8, k: usize) -> f64 {
    let hold = story::reading_hold(n);
    let ts: Vec<f64> = (0..=(hold * 200.0) as usize).map(|j| j as f64 / 200.0).filter(|&t| story::beat_at(n, t, hold) == k).collect();
    0.5 * (ts[0] + ts[ts.len() - 1])
}

#[test]
fn what_mass_is_light_never_turns_matter_turns_and_is_slower() {
    use holon_draw_ladder::scenes::frame::mass2::Mass2;
    let mut w = Mass2::new();
    drive(&mut w, mid(4, 1));
    let (l, m) = w.speeds().unwrap();
    eprintln!("light {l}, matter {m}, turned {:?}", w.turned());
    assert_eq!(w.turned().0, 0.0, "light turns nothing");
    assert!((l - 1.0).abs() < 1e-12, "light goes one cell a frame: {l}");
    assert!(w.turned().1 > 1e-3 && m < 0.95 && m > 0.0, "matter turns and is slower: {m}");
    drive(&mut w, mid(4, 4));
    let (l2, h) = w.speeds().unwrap();
    eprintln!("light {l2}, heavier {h}");
    assert!((l2 - 1.0).abs() < 1e-12 && h < m, "heavier is slower: {h} against {m}");
    assert!((w.light.run.tier().ld_norm() - 1.0).abs() < 1e-12 && (w.matter.run.tier().ld_norm() - 1.0).abs() < 1e-12);
}

#[test]
fn three_copies_two_never_turn_and_go_three_cells_a_frame() {
    use holon_draw_ladder::scenes::frame::Walk;
    let mut w = Walk::copies();
    drive(&mut w, mid(14, 4));
    // the read sits on class 0: class 1 and 2 hold no part turned, exactly, and move at three cells a frame
    assert_eq!((w.out(8), w.out(9)), (0.0, 0.0), "the two copies the read does not sit on never turn");
    assert!(w.out(7) > 1e-3, "the copy the read sits on turns: {}", w.out(7));
    for k in [1usize, 2] {
        let v = w.speed(k).unwrap();
        assert!((v - 1.0).abs() < 1e-12, "copy {k} goes at light's speed, three cells a frame: {v}");
    }
    let heavy = w.speed(0).unwrap();
    assert!(heavy < 0.95, "the heavy copy is slower: {heavy}");
    // the read moves to class 1: that copy now turns
    drive(&mut w, mid(14, 5) + 1.0);
    assert!(w.out(8) > 1e-3, "the copy the read moved to turns: {}", w.out(8));
    assert_eq!(w.out(9), 0.0);
}

#[test]
fn one_read_shared_a_third_the_whole_and_three_thirds() {
    use holon_draw_ladder::scenes::frame::Walk;
    let mut w = Walk::shared();
    drive(&mut w, mid(15, 0));
    assert!((w.caught() - 1.0 / 3.0).abs() < 1e-12, "the spread thing: {} on the read's copy", w.caught());
    drive(&mut w, mid(15, 1));
    assert_eq!(w.caught(), 1.0, "the thing on the read's copy is read whole");
    drive(&mut w, mid(15, 2));
    let s = w.shares();
    for v in s {
        assert!((v - 1.0 / 3.0).abs() <= 1e-15, "{s:?}");
    }
    assert!((s[0] + s[1] + s[2] - 1.0).abs() <= 1e-15, "{s:?}");
    drive(&mut w, mid(15, 5));
    let line = w.line_text();
    assert!(line.contains("top quark: engine 173.27 GeV, measured 172.57"), "{line}");
}

#[test]
fn three_copies_in_3d_are_one_kernel_with_one_digest_then_one_read_copy() {
    use holon_draw_ladder::scenes::frame::copies3::{Copies3, BUDGET_3D, FRAMES_3D, POSE_3D};
    use holon_draw_ladder::Scene;
    let mut c = Copies3::new();
    // beat 2, the three together at frame 3: alike in every bit, and each copy's thing is S1P's
    // walk (its cells digest at frame 3 is the base kernel's pin, engine/kernel/pins3p.json, taken
    // on the 64-cube: the copy's 38-box is compared site by site with it by gate G-C2)
    drive(&mut c, mid(14, 2) + 1.4);
    eprintln!("{}", c.line_text());
    assert_eq!(c.frame(), FRAMES_3D);
    let d = c.digests();
    assert!(d.iter().all(|x| x.is_some() && *x == d[0]), "three copies, one cells digest: {d:?}");
    assert_eq!(c.out(10), 1.0, "alike");
    let k = c.player.run.copies().unwrap();
    assert!(k.mark_count() < BUDGET_3D - 8, "the budget never cuts a mark: {}", k.mark_count());
    assert!(c.line_text().contains("three copies, one digest"), "{}", c.line_text());
    assert_eq!(c.pose_at(0.0), Some(POSE_3D));
    // beat 4: the read has sat on copy 0 for its beat's two ends; copy 0 holds a mirror, the other
    // two none, and each keeps its weight
    drive(&mut c, mid(14, 4));
    let k = c.player.run.copies().unwrap();
    eprintln!("{} at frame {}", c.line_text(), c.frame());
    assert!(c.out(3) > 1e-3, "the read copy's mirror: {}", c.out(3));
    assert_eq!((c.out(4), c.out(5)), (0.0, 0.0), "the other two hold no mirror");
    for v in 0..3 {
        assert!(((c.out(v) + c.out(3 + v)) - 1.0).abs() < 1e-12, "copy {v} keeps its weight");
    }
    assert_eq!(k.cp_cells_digest(1, 0), k.cp_cells_digest(2, 0), "copies two and three run on alike");
    assert!(c.line_text().contains("read on copy one · mirror 0."), "{}", c.line_text());
    // the mirror block is drawn: a tile of its own, from the kernel's block table
    let tiles = c.tiles(0.0, 0.0, 1.0);
    assert!(tiles.iter().any(|t| t.id == 0x5300_1460 && !t.marks.is_empty()), "the mirror's block is drawn");
    // the hold: the run taken back to its start from the tier's log; the two copies no read
    // touched are their start in every bit
    drive(&mut c, story::reading_hold(14) - 0.05);
    assert_eq!(c.frame(), 0, "back to the start");
    let k = c.player.run.copies().unwrap();
    let mut fresh = holon_draw_ladder::copies::Copies::new();
    fresh.cp_init(1);
    for v in [1, 2] {
        assert_eq!(k.cp_cells_digest(v, 0), fresh.cp_cells_digest(v, 0), "copy {v} returns in every bit");
    }
}

#[test]
fn the_first_frame_shake_moves_like_light_and_the_view_pulls_back() {
    use holon_draw_ladder::scenes::frame::shake::{Shake, Z_FAR, Z_NEAR};
    use holon_draw_ladder::Scene;
    let mut s = Shake::new();
    drive(&mut s, mid(16, 1));
    let f = s.frames();
    assert!(f >= 3 && (s.out() - f as f64).abs() < 1e-12, "one cell a frame: {} cells after {f} frames", s.out());
    for p in [&s.one, &s.two] {
        assert_eq!(p.run.tier().ld_out(2), 0.0, "a massless pulse never turns");
        assert!((p.run.tier().ld_norm() - 1.0).abs() < 1e-12);
    }
    assert_eq!(s.zoom_at(0.0), Some(Z_NEAR));
    let end = story::reading_hold(16);
    assert!((s.zoom_at(end).unwrap() - Z_FAR).abs() < 1e-12, "the view has pulled back by the end of beat 3");
    assert!(s.line_text().starts_with(&format!("frame {f} · the shake is {f} cell{} out", if f == 1 { "" } else { "s" })), "{}", s.line_text());
}

#[test]
fn why_light_keeps_one_speed_sets_each_closing_exactly_and_ends_with_light_alone() {
    use holon_draw_ladder::landscape::{closings, node_rows};
    use holon_draw_ladder::scenes::frame::onespeed::{strengths, OneSpeed, SCENE};
    use holon_draw_ladder::Scene as _;
    // the script sets each closing strength exactly, in rising order, and ends at one
    let st = strengths();
    let ls: Vec<f64> = st.iter().map(|x| x.1).collect();
    assert!(ls.windows(2).all(|w| w[1] >= w[0]) && st.windows(2).all(|w| w[1].0 > w[0].0), "the strength rises with time");
    for (_, _, l) in closings() {
        assert!(ls.iter().any(|x| x.to_bits() == l.to_bits()), "the closing at {l} is set exactly");
    }
    assert_eq!(*ls.last().unwrap(), 1.0);
    let hold = story::reading_hold(SCENE);
    assert!(st.last().unwrap().0 < holon_draw_ladder::scenes::frame::kwalk::beat_start(SCENE, 4), "the rise ends by beat 4");
    // driven on rails, the tier's own reads: each closing's rows close there and nowhere between
    let rows = node_rows();
    let mut s = OneSpeed::new();
    let dt = 1.0 / 60.0;
    s.begin(0);
    let (mut t, mut seen) = (0.0, Vec::new());
    while t <= hold {
        s.tiles(0.0, 0.0, 1.0);
        s.zoom_at(t);
        s.advance(dt);
        let n = s.nclose();
        // at zero every node of the massless beat is closed; past zero only a closing closes one
        if n > 0 && s.lam() > 0.0 {
            let lam = s.lam();
            let c = closings().into_iter().find(|c| c.2.to_bits() == lam.to_bits()).expect("closed only at a closing strength");
            let want = rows.iter().filter(|r| r.orbit as usize == c.0 || (c.0 == 6 && r.orbit == 7)).count();
            assert_eq!(n as usize, want, "at {lam}: {n} rows closed");
            if !seen.contains(&c.2.to_bits()) {
                seen.push(c.2.to_bits());
            }
        }
        t += dt;
    }
    assert_eq!(seen.len(), 6, "all six closings are shown");
    let k = s.player.run.landscape().unwrap();
    assert_eq!((k.lam(), k.ls_h0()), (1.0, 0.0), "at the full strength light's own node is massless");
    assert!(k.ls_hmin() > 0.1 && (0..60).all(|i| (0..60).all(|j| k.ls_h(i, j) > 0.0)), "and every other cell is lit: {}", k.ls_hmin());
    assert!(s.line_text().starts_with("strength 1.000 · lowest square 0.149"), "{}", s.line_text());
}
