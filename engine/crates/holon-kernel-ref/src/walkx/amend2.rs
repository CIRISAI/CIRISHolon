//! DRIFT-2 amendment 2's mode arms (SPEC_S1X section 2, functions 20 to 22), written over the referee's mode switch. Built at steps 7
//! and 8; until then no function is held here.
use super::record::{Dec, Funcs, Out};
use super::trig::Mode;

pub fn outputs<F: Funcs>(_fx: &F, _mode: Mode, _f: u32, _d: &Dec, _lams: &[f64]) -> Option<Out> {
    None
}
