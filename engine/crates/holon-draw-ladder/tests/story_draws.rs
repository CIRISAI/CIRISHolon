//! Every scene the story tells draws something in the world at its home: a pass whose frame has
//! no batches is a scene the reader sees as an empty screen behind its caption. The renderer
//! refuses a frame that holds a non-finite number, and the ladder draws nothing for it, so this
//! also says which tile and which mark were refused.
use holon_draw::ladder::Band;
use holon_draw::{Acuity, Scene as DrawScene};
use holon_draw_ladder::{story, Ladder};

#[test]
fn every_scene_told_draws_in_the_world_at_its_home() {
    let mut l = Ladder::standard(Band { z_lo: 0.0, z_hi: 0.0, clamp: false });
    let mut empty = Vec::new();
    for i in 0..l.story_len() {
        let (n, z) = l.story_home(i);
        let h = story::scene(n).home;
        let passes = l.passes(z, h.1, h.2, 1280.0, 800.0, 1.0, 0.0);
        let drawn: usize = passes.iter().map(|p| p.frame.batches.len()).sum();
        if drawn == 0 {
            // say why: rebuild each visible rung's frame and keep the refusal
            let why: Vec<String> = passes
                .iter()
                .map(|p| {
                    let tiles = l.scenes[p.rung].tiles(z, 0.0, p.weight);
                    match (DrawScene { tiles, modal: None }).frame(&p.camera, 1, &Acuity { eps_px: 1.0 }, u64::MAX) {
                        Ok(f) => format!("rung {} draws {} batches", p.rung, f.batches.len()),
                        Err(e) => format!("rung {} refused: {:?}", p.rung, e),
                    }
                })
                .collect();
            empty.push(format!("scene {n} at z = {z}: {}", why.join("; ")));
        }
    }
    assert!(empty.is_empty(), "scenes drawn empty:\n{}", empty.join("\n"));
}


/// The story on rails holds each scene for its own reading time: a short caption is not left
/// on screen as long as a long one, and none is held past the time it takes to read.
#[test]
fn each_scene_is_held_for_its_reading_time() {
    let l = Ladder::standard(Band { z_lo: 0.0, z_hi: 0.0, clamp: false });
    let n = l.story_len();
    let holds: Vec<f64> = (0..n).map(|i| l.story_hold(i)).collect();
    for (i, h) in holds.iter().enumerate() {
        assert!((6.0..=18.0).contains(h), "scene {} held {h:.1} s", l.story_home(i).0);
    }
    let at = |sc: u8| holds[(0..n).find(|&i| l.story_home(i).0 == sc).unwrap()];
    assert!(at(12) < at(11), "the two ends, three sentences, are held shorter than the record's five: {holds:?}");
    assert_eq!(at(2), holon_draw_ladder::scenes::frame::GAP_RUN_S, "the counted gap is a journey, held for as long as it takes: {holds:?}");
    eprintln!("holds: {holds:?}");
}
