//! The boundary to the browser: plain `extern "C"` numbers and buffers, one cube of water a module.
//!
//! A call may grow the module's memory, which ends every view a host holds on it. Take `memory.buffer` after the call
//! that gives the address, never before.
use crate::Fluid;
use std::cell::RefCell;

thread_local! {
    static CUBE: RefCell<Option<Fluid>> = const { RefCell::new(None) };
}

fn with<T>(none: T, f: impl FnOnce(&mut Fluid) -> T) -> T {
    CUBE.with(|c| c.borrow_mut().as_mut().map_or(none, f))
}

/// A fresh cube of `n` cells a side, each `deep` metres deep. Every state of the one before is gone.
#[no_mangle]
pub extern "C" fn fd_begin(n: u32, deep: f32) {
    CUBE.with(|c| *c.borrow_mut() = (2..=64).contains(&n).then(|| Fluid::new(n as usize, deep)));
}

/// Where the next state's numbers go: `LANES` times n x n x n floats.
#[no_mangle]
pub extern "C" fn fd_next() -> *mut f32 {
    with(std::ptr::null_mut(), |f| f.next.as_mut_ptr())
}

/// The state written is the water's at `time`, after `work` seconds of the engine's work. Gives the states held.
#[no_mangle]
pub extern "C" fn fd_put(time: f64, work: f64) -> u32 {
    with(0, |f| f.put(time, work) as u32)
}

/// The page's clock goes on by `dt` seconds under a pace (infinite: as fast as it goes). Gives the time to draw.
#[no_mangle]
pub extern "C" fn fd_tick(dt: f64, pace: f64) -> f64 {
    with(0.0, |f| f.tick(dt, pace))
}

/// The water's time that the engine may run to, the time between two states, the speed shown, and how far behind the
/// engine the picture is kept, seconds of the clock.
#[no_mangle]
pub extern "C" fn fd_goal() -> f64 {
    with(0.0, |f| f.play.goal())
}
#[no_mangle]
pub extern "C" fn fd_step() -> f64 {
    with(0.0, |f| f.play.step())
}
#[no_mangle]
pub extern "C" fn fd_speed() -> f64 {
    with(0.0, |f| f.play.speed)
}
#[no_mangle]
pub extern "C" fn fd_wait() -> f64 {
    with(0.0, |f| f.play.wait())
}

/// Draws the picture at the time shown. `one`: liquid and vapour are one fluid. Gives 1 for the water's picture, and
/// 2 more where the air's changed.
#[no_mangle]
pub extern "C" fn fd_draw(one: u32) -> u32 {
    with(0, |f| f.draw_now(one != 0))
}

/// The two pictures, 512 x 512 x 4 half floats each.
#[no_mangle]
pub extern "C" fn fd_phase() -> *const u32 {
    with(std::ptr::null(), |f| f.phase.as_ptr())
}
#[no_mangle]
pub extern "C" fn fd_air() -> *const u32 {
    with(std::ptr::null(), |f| f.over.as_ptr())
}

/// The wet share at which the picture's surface stands: the drawer's shader looks for the same number.
#[no_mangle]
pub extern "C" fn fd_level() -> f32 {
    crate::picture::LEVEL
}
