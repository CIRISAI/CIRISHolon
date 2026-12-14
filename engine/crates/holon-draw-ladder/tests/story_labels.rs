//! Every word on the picture can be read on a phone. Each told scene is played on rails as the
//! page plays it, on a 360 by 800 phone (device pixels 720 by 1600 at a ratio of 2) and on a
//! desk (1440 by 900), and four times a second through its hold:
//!
//! * no two labels' boxes overlap: the scene's own labels and the lines of the story's sentence,
//!   each box placed as `hl_view` places it ([`holon_draw_ladder::label_rect`]), measured by the
//!   provider the tests use;
//! * every box lies inside the window and below the band the page keeps for its controls
//!   ([`holon_draw_ladder::SAY_TOP`]);
//! * the sentence on show is the scene's sentence for that beat, and it is drawn.
use holon_draw::ladder::Band;
use holon_draw_ladder::{is_figure, label_backings, label_reach, label_rect, mark_rect, story, LEADER_CSS, Label, Ladder, SAY_TOP};

fn ladder() -> Ladder {
    Ladder::standard(Band { z_lo: 0.0, z_hi: 0.0, clamp: false })
}

fn overlap(a: &[f32; 4], b: &[f32; 4]) -> bool {
    a[0] < b[0] + b[2] && b[0] < a[0] + a[2] && a[1] < b[1] + b[3] && b[1] < a[1] + a[3]
}

/// Plays every told scene on a `w` by `h` device-pixel window at ratio `dpr` and returns every
/// fault found, each named by scene, time and the two texts.
/// What one play of every scene counts per scene: looks, looks where the sentence had to stand on
/// the picture (no clear band in the window), labels that had to lie on the drawing, looks with a
/// spotlight (a ring or an outline), and the widest the drawing was across the window.
#[derive(Default, Clone, Debug)]
struct Count {
    looks: usize,
    say_on_picture: usize,
    labels_forced: usize,
    spotlit: usize,
    ringed: usize,
    /// each label's distance to the thing it names, CSS pixels
    reach: Vec<f32>,
    /// labels farther than the leader bound, each drawn with its leader line
    leaders: usize,
    widest: f32,
    /// the most label backings on one look
    backings: usize,
}

fn faults(w: f64, h: f64, dpr: f64, laid: bool) -> (Vec<String>, usize) {
    let (out, looked, _) = play(w, h, dpr, laid);
    (out, looked)
}

fn play(w: f64, h: f64, dpr: f64, laid: bool) -> (Vec<String>, usize, Vec<(u8, Count)>) {
    let mut l = ladder();
    let mut text = holon_draw_atoms::HostText::new(dpr as f32);
    let mut out = Vec::new();
    let mut looked = 0;
    let mut counts: Vec<(u8, Count)> = Vec::new();
    for i in 0..l.story_len() {
        let (n, z0) = l.story_home(i);
        let home = story::scene(n).home;
        let hold = l.story_hold(i);
        l.story_begin(i);
        let mut c = Count::default();
        let dt = 1.0 / 60.0;
        l.passes(z0, home.1, home.2, w, h, dpr, 0.0);
        l.advance(dt);
        let mut t = 0.0;
        let mut next = 0.0;
        while t <= hold {
            let z = l.story_zoom(i, t);
            let (yaw, pitch) = l.story_pose(i, t).unwrap_or((home.1, home.2));
            l.say = Some((i, t));
            l.passes(z, yaw, pitch, w, h, dpr, t);
            if t >= next {
                next += 0.25;
                looked += 1;
                c.looks += 1;
                if let Some(b) = l.drawn_box {
                    c.widest = c.widest.max((b[2] - b[0]) / w as f32);
                }
                let (pic, forced) = if laid { l.picture_overlays_forced(&mut text, z, yaw, pitch, w, h, dpr) } else { (l.overlays(z, yaw, pitch, w, h, dpr), Vec::new()) };
                c.labels_forced += forced.iter().filter(|x| **x).count();
                // every label on the picture is backed, and a stack of them shares one backing
                if laid && forced.iter().any(|f| *f) {
                    let ls: Vec<Label> = pic.iter().flat_map(|(_, o)| o.labels.iter().cloned()).collect();
                    let backs = label_backings(&ls, &forced, &mut text, w, h, dpr);
                    for (x, f) in ls.iter().zip(&forced) {
                        if *f {
                            let r = label_rect(x, &mut text, w, h, dpr);
                            if !backs.iter().any(|b| b[0] <= r[0] && b[1] <= r[1] && b[0] + b[2] >= r[0] + r[2] && b[1] + b[3] >= r[1] + r[3]) {
                                out.push(format!("scene {n} t {t:.2}: {:?} lies on the picture with no backing", x.text));
                            }
                        }
                    }
                    c.backings = c.backings.max(backs.len());
                }
                for x in pic.iter().flat_map(|(_, o)| o.labels.iter()) {
                    if let Some((_, _, far)) = label_reach(x, &mut text, w, h, dpr) {
                        let css = far / dpr as f32;
                        c.reach.push(css);
                        if css > LEADER_CSS {
                            c.leaders += 1;
                            // its leader line is drawn
                            let has = pic.iter().flat_map(|(_, o)| o.marks.iter()).any(|m| m.kind == holon_draw::Kind::Line && (m.size[0] - 1.2 * dpr as f32).abs() < 1e-3);
                            if laid && !has {
                                out.push(format!("scene {n} t {t:.2}: {:?} is {css:.0} CSS px from its mark with no leader line", x.text));
                            }
                        }
                    }
                }
                // a label on a drawn mark is a fault unless no place in the window was clear of the drawing
                {
                    let ls: Vec<&Label> = pic.iter().flat_map(|(_, o)| o.labels.iter()).collect();
                    for (k, x) in ls.iter().enumerate() {
                        let r = label_rect(x, &mut text, w, h, dpr);
                        let on = l.drawn_marks.iter().any(|m| m[0] + m[2] > r[0] && m[0] - m[2] < r[0] + r[2] && m[1] + m[2] > r[1] && m[1] - m[2] < r[1] + r[3]);
                        if laid && on && !forced.get(k).copied().unwrap_or(false) {
                            out.push(format!("scene {n} t {t:.2}: {:?} lies on the drawing where a clear place was", x.text));
                        }
                    }
                }
                let explicit = l.spotlight_marks(z, yaw, pitch, w, h, dpr, t).len();
                let generic = l.outline_marks(&mut text, z, yaw, pitch, w, h, dpr, t).len();
                if explicit + generic > 0 {
                    c.spotlit += 1;
                }
                // a ring on the thing (the scene's own, or on the point its label knows); an outline round a label is 4 lines
                if explicit > 0 || generic > 4 {
                    c.ringed += 1;
                }
                let marks: Vec<[f32; 4]> = pic.iter().flat_map(|(_, o)| o.marks.iter()).filter(|m| is_figure(m, dpr)).map(mark_rect).collect();
                let mut labels: Vec<Label> = pic.into_iter().flat_map(|(_, o)| o.labels).collect();
                for m in &marks {
                    if m[1] < SAY_TOP * dpr as f32 || m[1] + m[3] > h as f32 + 1.0 {
                        out.push(format!("scene {n} t {t:.2}: a mark of the picture's overlay at {m:?} enters the controls' band or leaves the window"));
                    }
                }
                let (say, on_picture) = l.say_layout(&mut text, z, yaw, pitch, w, h, dpr);
                c.say_on_picture += on_picture as usize;
                let beat = l.story_beat(i, t);
                let words: String = say.iter().map(|x| x.text.as_str()).collect::<Vec<_>>().join(" ");
                if words != story::scene(n).sentences[beat] {
                    out.push(format!("scene {n} t {t:.2}: the sentence drawn is {words:?}"));
                }
                for s in &say {
                    let r = label_rect(s, &mut text, w, h, dpr);
                    if let Some(m) = marks.iter().find(|m| overlap(&r, m)) {
                        out.push(format!("scene {n} t {t:.2}: the sentence's line {:?} covers a mark of the overlay at {m:?}", s.text));
                    }
                }
                labels.extend(say);
                for x in &labels {
                    if laid && x.text.chars().any(|c| c.is_ascii_digit()) {
                        out.push(format!("scene {n} t {t:.2}: a number on the picture on rails: {:?}", x.text));
                    }
                }
                let rects: Vec<[f32; 4]> = labels.iter().map(|x| label_rect(x, &mut text, w, h, dpr)).collect();
                // no label lies on the spotlight's ring
                let ring: Vec<[f32; 4]> = l.spotlight_marks(z, yaw, pitch, w, h, dpr, t).iter().map(mark_rect).collect();
                for (x, r) in labels.iter().zip(&rects) {
                    if ring.iter().any(|g| overlap(r, g)) {
                        out.push(format!("scene {n} t {t:.2}: {:?} lies on the spotlight's ring", x.text));
                    }
                }
                for (a, ra) in rects.iter().enumerate() {
                    let la = &labels[a].text;
                    if ra[1] < SAY_TOP * dpr as f32 || ra[1] + ra[3] > h as f32 || ra[0] < 0.0 || ra[0] + ra[2] > w as f32 {
                        out.push(format!("scene {n} t {t:.2}: {la:?} at {ra:?} leaves the window or enters the controls' band"));
                    }
                    for (b, rb) in rects.iter().enumerate().skip(a + 1) {
                        if overlap(ra, rb) {
                            out.push(format!("scene {n} t {t:.2}: {la:?} {ra:?} overlaps {:?} {rb:?}", labels[b].text));
                        }
                    }
                }
            }
            l.advance(dt);
            t += dt;
        }
        l.say = None;
        counts.push((n, c));
    }
    (out, looked, counts)
}

#[test]
fn no_label_overlaps_another_on_a_phone() {
    let (bad, looked, counts) = play(720.0, 1600.0, 2.0, true);
    eprintln!("phone 360 x 800: {looked} looks, {} faults", bad.len());
    report("phone", &counts);
    for b in bad.iter() {
        eprintln!("  {b}");
    }
    assert!(looked > 200 && bad.is_empty(), "{} faults on the phone; first: {:?}", bad.len(), bad.first());
}

#[test]
fn no_label_overlaps_another_on_a_desk() {
    let (bad, looked, counts) = play(1440.0, 900.0, 1.0, true);
    eprintln!("desk 1440 x 900: {looked} looks, {} faults", bad.len());
    report("desk", &counts);
    for b in bad.iter() {
        eprintln!("  {b}");
    }
    assert!(looked > 200 && bad.is_empty(), "{} faults on the desk; first: {:?}", bad.len(), bad.first());
}

/// A plant: two labels placed on one spot are caught.
#[test]
fn the_overlap_test_catches_two_labels_on_one_spot() {
    let mut text = holon_draw_atoms::HostText::new(2.0);
    let a = Label { at: None, text: "a thing, read".into(), x: 200.0, y: 600.0, align: -1, style: holon_draw::ui::HEADING, colour: [255; 4] };
    let b = Label { at: None, text: "turned around, in white".into(), x: 260.0, y: 604.0, align: -1, style: holon_draw::ui::HEADING, colour: [255; 4] };
    assert!(overlap(&label_rect(&a, &mut text, 720.0, 1600.0, 2.0), &label_rect(&b, &mut text, 720.0, 1600.0, 2.0)));
}

/// A plant: the scenes' labels as the scenes place them, with no layout, overlap on the phone,
/// and the test finds it.
#[test]
fn the_test_finds_the_overlaps_the_layout_removes() {
    let (bad, _) = faults(720.0, 1600.0, 2.0, false);
    eprintln!("unlaid: {} faults", bad.len());
    assert!(!bad.is_empty());
}

fn report(on: &str, counts: &[(u8, Count)]) {
    eprintln!("{on}: scene · looks · sentence on the picture · labels on the drawing (no clear place) · looks spotlit · of them a ring on the thing · widest drawing across the window · label to its mark, CSS px: median, largest · labels with a leader line · most label backings on a look");
    for (n, c) in counts {
        let mut r = c.reach.clone();
        r.sort_by(|a, b| a.total_cmp(b));
        let (med, max) = if r.is_empty() { (0.0, 0.0) } else { (r[r.len() / 2], r[r.len() - 1]) };
        eprintln!("{on}: {n:>2} · {:>3} · {:>3} · {:>3} · {:>3} · {:>3} · {:.2} · {med:>4.0}, {max:>4.0} · {:>3} · {}", c.looks, c.say_on_picture, c.labels_forced, c.spotlit, c.ringed, c.widest, c.leaders, c.backings);
    }
}
