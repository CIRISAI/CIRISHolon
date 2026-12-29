//! S6c's scripts (`engine/kernel/briefs/OPEN.md`, O3) on the referee's beat with the tow on and the two clauses laid
//! in the read, `water5::flow`, and the text that `examples/pin6c.rs` writes as `kernel/pins6c.json`, in the shape of
//! `kernel/PINS5H_SHAPE.md`.
//!
//! The scripts are S6a's by their own names (`water6a`) and four more, in which the air is pressed over a pool that
//! is pushed from its first beat to its sixtieth: S5f's `ice7_5`, its six faces held at 220 K under air that rises
//! towards 50,000 atm, and at 300 K under air that rises towards 12,000.

use crate::water5f::{self, Step, ATM};
use crate::water5h::{self, Run};
use crate::water6a;

/// What a read adds to S6a's: a full composite that is open and whose own push lies under this `part` of the medium's
/// by more than `lack`, Pa, lets the medium in; and one that was not full and for which no read answers `follows` the
/// medium's push.
#[derive(Clone, Copy)]
pub struct Rule {
    pub part: f64,
    pub lack: f64,
    pub follows: bool,
}
/// Ten atmospheres, Pa.
pub const LACK: f64 = 1_013_250.0;
/// S6c's rule, and S6a's read, which has neither clause.
pub const RULE: Rule = Rule { part: 0.98, lack: LACK, follows: true };
pub const NONE: Rule = Rule { part: 1.0, lack: f64::INFINITY, follows: false };

/// A pressed script's name, the temperature of its six faces, K, and the air that it rises towards, atm.
pub const PRESSED: [(&str, f64, f64); 2] = [("coldp", 220.0, 50_000.0), ("coolp", 300.0, 12_000.0)];
/// The ticks of a beat they are held at, 0 for the pick, and the factor that the air rises by a tick. The pick makes
/// beats of a tick or two here. Its air rises by more a tick, so that it comes as far in as many beats.
pub const HELD: [(i32, f64); 2] = [(3, 1.02), (0, 1.05)];

/// Every script in the pins' order.
pub fn names() -> Vec<String> {
    let pressed = PRESSED.iter().flat_map(|(name, ..)| HELD.iter().map(move |(m, _)| format!("{name}.{m}")));
    water6a::names().into_iter().chain(pressed).collect()
}

/// The script of the run's name, on the run's beat as it stands: with no rule and the tow on it is S6a's.
pub fn go(r: &mut Run) {
    let name = r.name.clone();
    let pressed = name.split_once('.').and_then(|(own, m)| PRESSED.iter().find(|p| p.0 == own).map(|p| (*p, m)));
    let Some(((_, faces, air), m)) = pressed else { return water6a::go(r) };
    let m: i32 = m.parse().expect("the ticks of a beat");
    let factor = HELD.iter().find(|h| h.0 == m).expect("a hold of the pressed scripts").1;
    let scene = water5f::steps("ice7_5").into_iter().map(|s| match s {
        Step::Faces(mask, _) => Step::Faces(mask, faces),
        Step::Aim(..) => Step::Aim(air * ATM, factor),
        other => other,
    });
    water6a::push(r, scene, m);
}

/// A run with the tow on and this rule in the read.
pub fn ruled<'a>(name: &str, sheet: &'a [u8], rule: Rule) -> Run<'a> {
    let mut r = Run::new(name, sheet);
    r.cells.tow = true;
    let flow = &mut r.cells.flow;
    (flow.part, flow.bar, flow.follows) = (rule.part, rule.lack, rule.follows);
    r
}

/// A script's run with S6c's rule.
pub fn script<'a>(name: &str, sheet: &'a [u8]) -> Run<'a> {
    let mut r = ruled(name, sheet, RULE);
    go(&mut r);
    r
}

/// The most air of a run, Pa: what its box opens with and what its medium is set to.
pub fn most_air(r: &Run) -> f64 {
    use crate::water5h::Arg::F;
    let air = |row: &water5h::Row| match (row.name, row.args.as_slice()) {
        ("f_begin", [.., F(air), _]) | ("f_medium", [F(air)]) => *air,
        _ => 0.0,
    };
    r.rows.iter().map(air).fold(0.0, f64::max)
}

/// `pins6c.json`'s text.
pub fn pins_json(sheet: &[u8], runs: &[Run]) -> String {
    water5h::pins_text("S6c", "OPEN.md", sheet, runs)
}
