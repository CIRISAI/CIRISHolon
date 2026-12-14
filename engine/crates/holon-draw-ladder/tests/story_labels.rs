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
use holon_draw_ladder::{is_figure, label_rect, mark_rect, story, Label, Ladder, SAY_TOP};

fn ladder() -> Ladder {
    Ladder::standard(Band { z_lo: 0.0, z_hi: 0.0, clamp: false })
}

fn overlap(a: &[f32; 4], b: &[f32; 4]) -> bool {
    a[0] < b[0] + b[2] && b[0] < a[0] + a[2] && a[1] < b[1] + b[3] && b[1] < a[1] + a[3]
}

/// Plays every told scene on a `w` by `h` device-pixel window at ratio `dpr` and returns every
/// fault found, each named by scene, time and the two texts.
fn faults(w: f64, h: f64, dpr: f64, laid: bool) -> (Vec<String>, usize) {
    let mut l = ladder();
    let mut text = holon_draw_atoms::HostText::new(dpr as f32);
    let mut out = Vec::new();
    let mut looked = 0;
    for i in 0..l.story_len() {
        let (n, z0) = l.story_home(i);
        let home = story::scene(n).home;
        let hold = l.story_hold(i);
        l.story_begin(i);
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
                let pic = if laid { l.picture_overlays(&mut text, z, yaw, pitch, w, h, dpr) } else { l.overlays(z, yaw, pitch, w, h, dpr) };
                let marks: Vec<[f32; 4]> = pic.iter().flat_map(|(_, o)| o.marks.iter()).filter(|m| is_figure(m, dpr)).map(mark_rect).collect();
                let mut labels: Vec<Label> = pic.into_iter().flat_map(|(_, o)| o.labels).collect();
                for m in &marks {
                    if m[1] < SAY_TOP * dpr as f32 || m[1] + m[3] > h as f32 + 1.0 {
                        out.push(format!("scene {n} t {t:.2}: a mark of the picture's overlay at {m:?} enters the controls' band or leaves the window"));
                    }
                }
                let say = l.say_labels(&mut text, z, yaw, pitch, w, h, dpr);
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
                    if let Some(m) = l.drawn_marks.iter().find(|m| m[0] + m[2] > r[0] && m[0] - m[2] < r[0] + r[2] && m[1] + m[2] > r[1] && m[1] - m[2] < r[1] + r[3]) {
                        out.push(format!("scene {n} t {t:.2}: the sentence's line {:?} lies on the drawing, a mark at {m:?}", s.text));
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
    }
    (out, looked)
}

#[test]
fn no_label_overlaps_another_on_a_phone() {
    let (bad, looked) = faults(720.0, 1600.0, 2.0, true);
    eprintln!("phone 360 x 800: {looked} looks, {} faults", bad.len());
    for b in bad.iter() {
        eprintln!("  {b}");
    }
    assert!(looked > 200 && bad.is_empty(), "{} faults on the phone; first: {:?}", bad.len(), bad.first());
}

#[test]
fn no_label_overlaps_another_on_a_desk() {
    let (bad, looked) = faults(1440.0, 900.0, 1.0, true);
    eprintln!("desk 1440 x 900: {looked} looks, {} faults", bad.len());
    for b in bad.iter() {
        eprintln!("  {b}");
    }
    assert!(looked > 200 && bad.is_empty(), "{} faults on the desk; first: {:?}", bad.len(), bad.first());
}

/// A plant: two labels placed on one spot are caught.
#[test]
fn the_overlap_test_catches_two_labels_on_one_spot() {
    let mut text = holon_draw_atoms::HostText::new(2.0);
    let a = Label { text: "a thing, read".into(), x: 200.0, y: 600.0, align: -1, style: holon_draw::ui::HEADING, colour: [255; 4] };
    let b = Label { text: "turned around, in white".into(), x: 260.0, y: 604.0, align: -1, style: holon_draw::ui::HEADING, colour: [255; 4] };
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
