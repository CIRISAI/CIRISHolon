//! The read commands, by arm: `rm` (mode arm, B1 to B10), `rl` (line and slab arms), `rr` (ramp and bench, sections 13 to 17), `ra`
//! (amendment 1: echo, frozen region, entry, symmetry).
use super::*;

pub fn table(c: &Ctx) {
    rm::table(c)
}
pub fn sup(c: &Ctx) {
    rm::sup(c)
}
pub fn fronts(c: &Ctx, only: Option<&str>) {
    rl::fronts(c, only)
}
pub fn slab(c: &Ctx) {
    rl::slab(c)
}
pub fn wall(c: &Ctx) {
    rl::wall(c)
}
pub fn search(c: &Ctx) {
    rl::search(c)
}
pub fn ramp(c: &Ctx) {
    rr::ramp(c)
}
pub fn bench(c: &Ctx) {
    rr::bench(c)
}
pub fn echo(c: &Ctx) {
    ra::echo(c)
}
pub fn frozen(c: &Ctx) {
    ra::frozen(c)
}
pub fn entry(c: &Ctx) {
    ra::entry(c)
}
pub fn sym(c: &Ctx) {
    ra::sym(c)
}
