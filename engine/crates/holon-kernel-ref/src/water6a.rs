//! S6a's scripts (`engine/kernel/briefs/TOW.md`, T4) on the referee's beat with the tow on, `water5::beat5`, and the
//! text that `examples/pin6a.rs` writes as `kernel/pins6a.json`, in the shape of `kernel/PINS5H_SHAPE.md`.
//!
//! The scripts are S5h's by their own names (`water5h`) and four more, in which steam rises and denser water sinks
//! while the layers move: S5f's `boil5` and `triple5`, pushed along x and y from their first beat to their sixtieth.

use crate::water5f::{self, Step};
use crate::water5h::{self, Medium, Run};

/// A pushed script's name, and the scene of S5f that it opens.
pub const PUSHED: [(&str, &str); 2] = [("boilp", "boil5"), ("triplep", "triple5")];
/// The ticks of a beat they are held at, and 0 for the pick.
pub const HELD: [i32; 2] = [3, 0];
/// The push along x and along y, m/s², and the beat at whose end it is let go.
pub const PUSH: [f64; 2] = [2.4, 1.5];
pub const LET_GO: i32 = 60;
/// The beats at whose end a pushed script takes a record. The one at the 60th stands under the push.
pub const RECORDS: [i32; 5] = [50, LET_GO, 100, 150, 200];

/// Every script in the pins' order.
pub fn names() -> Vec<String> {
    let pushed = PUSHED.iter().flat_map(|(name, _)| HELD.iter().map(move |m| format!("{name}.{m}")));
    water5h::names().into_iter().chain(pushed).collect()
}

/// The script of the run's name, on the run's beat as it stands: with the tow off it is S5h's.
pub fn go(r: &mut Run) {
    let name = r.name.clone();
    let pushed = name.split_once('.').and_then(|(own, m)| PUSHED.iter().find(|p| p.0 == own).map(|p| (p.1, m)));
    match pushed {
        Some((scene, m)) => push(r, water5f::steps(scene), m.parse().expect("the ticks of a beat")),
        None => r.go(),
    }
}

/// A scene's opening, which ends at its first ticks, then its beats under the push and without it.
pub(crate) fn push(r: &mut Run, scene: impl IntoIterator<Item = Step>, m: i32) {
    let (mut medium, mut dz, mut made) = (Medium::still(), 0.0, 0);
    r.hand();
    for s in scene.into_iter().take_while(|s| !matches!(s, Step::Ticks(..))) {
        r.step(s, &mut medium, &mut dz);
    }
    r.step(Step::Push(PUSH[0], PUSH[1]), &mut medium, &mut dz);
    for at in RECORDS {
        r.beats(at - made, m, &mut medium);
        made = at;
        r.rec(format!("beat {made}"));
        if made == LET_GO {
            r.step(Step::Push(0.0, 0.0), &mut medium, &mut dz);
        }
    }
}

/// A script run with the tow on.
pub fn script<'a>(name: &str, sheet: &'a [u8]) -> Run<'a> {
    let mut r = Run::new(name, sheet);
    r.cells.tow = true;
    go(&mut r);
    r
}

/// `pins6a.json`'s text.
pub fn pins_json(sheet: &[u8], runs: &[Run]) -> String {
    water5h::pins_text("S6a", "TOW.md", sheet, runs)
}
