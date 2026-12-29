//! The clock of the picture.
//!
//! An engine reaches the water's times unevenly: a second of the water costs it more while the surface passes a
//! layer of cells than while it lies still. A page that draws each state as it comes shows that unevenness as a stop
//! and a leap. [`Play`] shows the water a little behind the engine instead, at a speed that changes slowly. It is the
//! play-out buffer of sound and video over a network: the delay follows the unevenness it meets.
//!
//! * The speed it aims at is the pace asked for, or what the engine kept up over its last [`WINDOW`] seconds of
//!   work, whichever is less.
//! * `lag` is how far the engine would have fallen behind that speed had it run at it: the length of the queue.
//!   The longest of late, times 1.2, is the wait: between [`LEAST`] and [`MOST`] seconds of the clock.
//! * With water in hand for [`SPARE`] of the wait up to the whole of it, the picture runs at that speed. With less,
//!   the speed falls with the root of what is in hand; with more, it rises, by [`MORE`] at most.
//!
//! No call here reads a clock or a library's exponential, so the browser's module and the native build give the same
//! bits.
use std::collections::VecDeque;

/// Seconds of the engine's work over which its speed is read.
pub const WINDOW: f64 = 3.0;
/// The least and the most wait, seconds of the clock.
pub const LEAST: f64 = 0.1;
pub const MOST: f64 = 0.6;
/// The engine may run ahead of the picture by this many waits.
pub const AHEAD: f64 = 1.5;
/// The most by which the speed passes the one aimed at while water is in hand.
pub const MORE: f64 = 1.3;
/// The part of the wait that may be spent before the speed falls.
pub const SPARE: f64 = 0.7;
const UP: f64 = 0.4;
const DOWN: f64 = 0.2;
const FADE: f64 = 10.0;
/// What is in hand never plays out faster than in this many seconds.
const LAST: f64 = 0.08;
/// Seconds of the water the engine may always run ahead.
const FIRST: f64 = 0.12;
/// States a second of the clock.
const STATES: f64 = 30.0;

#[derive(Clone, Debug)]
pub struct Play {
    /// The water's time on the screen, s, and its speed, seconds of the water a second of the clock.
    pub at: f64,
    pub speed: f64,
    newest: f64,
    work: f64,
    pace: f64,
    lag: f64,
    need: f64,
    past: VecDeque<(f64, f64)>,
}

impl Play {
    /// A clock that starts at the water's time `at`.
    pub fn new(at: f64) -> Play {
        Play { at, speed: 0.0, newest: at, work: 0.0, pace: 1.0, lag: 0.0, need: 0.0, past: VecDeque::new() }
    }

    /// The engine reached the water's time `time` with `work` seconds of work in all.
    pub fn got(&mut self, time: f64, work: f64) {
        if self.past.is_empty() {
            self.past.push_back((work, time));
            self.newest = time;
            self.work = work;
            return;
        }
        let aim = self.aim();
        self.lag = (self.lag + (work - self.work) - (time - self.newest) / aim).max(0.0);
        self.need = self.need.max(self.lag);
        self.newest = time;
        self.work = work;
        self.past.push_back((work, time));
        while self.past.len() > 2 && self.past[1].0 <= work - WINDOW {
            self.past.pop_front();
        }
    }

    /// The engine's own speed over its last seconds of work. A hundredth of a second at speed 1 is counted beside
    /// them, so that the first states give a number too.
    pub fn reach(&self) -> f64 {
        const BEFORE: f64 = 0.01;
        match self.past.front() {
            Some(&(w, t)) => ((self.newest - t + BEFORE) / (self.work - w + BEFORE)).max(1e-3),
            None => 1.0,
        }
    }

    fn aim(&self) -> f64 {
        self.pace.min(self.reach()).max(1e-3)
    }

    /// How far behind the engine the picture is kept, seconds of the clock.
    pub fn wait(&self) -> f64 {
        (1.2 * self.need).clamp(LEAST, MOST)
    }

    /// The clock goes on by `dt` seconds under the pace asked for (infinite for as fast as it goes). Gives the
    /// water's time to draw.
    pub fn tick(&mut self, dt: f64, pace: f64) -> f64 {
        let dt = dt.clamp(0.0, 0.1);
        self.pace = pace.max(0.0);
        self.need /= 1.0 + dt / FADE;
        let have = self.newest - self.at;
        let aim = self.aim();
        if have <= 1e-6 * aim {
            self.at = self.newest;
            self.speed /= 1.0 + dt / DOWN;
            return self.at;
        }
        let x = have / (aim * self.wait());
        let part = if x < SPARE { (x / SPARE).sqrt() } else { (1.0 + 0.5 * (x - 1.0)).clamp(1.0, MORE) };
        let ask = (aim * part).min(self.pace).min(have / LAST);
        let tau = if ask > self.speed { UP } else { DOWN };
        self.speed += (ask - self.speed) * (dt / (tau + dt));
        self.at += (self.speed * dt).min(have);
        self.at
    }

    /// The water's time the engine may run to.
    pub fn goal(&self) -> f64 {
        self.at + (AHEAD * self.aim() * self.wait()).max(FIRST)
    }

    /// The water's time from one state to the next that the picture asks for.
    pub fn step(&self) -> f64 {
        self.aim() / STATES
    }
}
