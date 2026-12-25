//! REASON R50, KF: Kneser and Ney's reading on a table of two files, compiled to WebAssembly from the trainer's Rust.
//! The reader is `nprune::KqFiles` itself (reading K by KQ's place rule on two KNT1 files, read in place), called
//! unchanged as `ntable::Packed` is for row KW: one source on both builds, the same operations in the same order. With
//! the crate's feature `tree` the same exports stand for `ntree::TreeKq` (KZ's two KNT2 trees) under `kt_`.
//!
//! The exports, beside KW's and sharing `cw_alloc` and `cw_bits`:
//!
//! - `kf_open(first, len, second, len) -> i32`: the two files at two allocations of `cw_alloc`, read in place, nothing
//!   copied: 1 when open, and the stream starts. Opening forms the discounts from the files' own counts of counts, one
//!   pass over the counts. Otherwise a negative code and nothing is taken: the first file's code is [`Refusal`]'s; the
//!   second's is the same less 10; [`NO_SECOND`] when the second file is missing (no bytes); [`NOT_A_PAIR`] when the
//!   second file's longest context is not `min(C, 3)`. The table held before stands.
//! - `kf_reset`, `kf_prob`, `kf_dist`, `kf_push`, `kf_window_bits`, `kf_window_bits_std`, `kf_stream_prob`,
//!   `kf_stream_dist`, `kf_order`, `kf_seen`: as the `cw_` exports of the same names. A place's history is the stream
//!   since its reset, its last 8 bytes, so a stream's first places are read by the place rule as a window's are.
//!
//! `prob` and `dist` do the same operations on the byte's entry in the same order, so they are equal bit for bit.

use crate::{bits, check, Refusal, Stream, M};
use holon_reason_train::nprune::{KqFiles, PLAIN_MAX};
use holon_reason_train::ntable;
use holon_reason_train::train::T;
use std::cell::RefCell;

/// The second file is missing: no bytes were given for it.
pub const NO_SECOND: i32 = -5;
/// The two files are not the two of one cut: the second's longest context is not `min(C, 3)`.
pub const NOT_A_PAIR: i32 = -6;
/// What a refusal of the second file is less than the first's.
pub const SECOND: i32 = -10;

/// A reading on two files, as the trainer has it.
pub trait Two: Sized {
    /// 1, or the code of the refusal, before anything is taken.
    fn check(first: &[u8], second: &[u8]) -> Result<(), i32>;
    fn open(first: Vec<u8>, second: Vec<u8>) -> Result<Self, i32>;
    fn order(&self) -> usize;
    fn prob(&self, hist: &[u8], b: u8) -> f64;
    fn dist(&self, hist: &[u8], out: &mut [f64; 256]);
    /// The bits of a window's 128 predictions by the trainer's own function, whose `log2` is the build's.
    fn window(&self, win: &[u8]) -> Vec<f64>;
}

impl Two for KqFiles {
    fn check(first: &[u8], second: &[u8]) -> Result<(), i32> {
        check(first).map_err(|r| r as i32)?;
        if second.is_empty() {
            return Err(NO_SECOND);
        }
        check(second).map_err(|r| r as i32 + SECOND)?;
        // The checks above hold the length of a header.
        if second[4] as usize != (first[4] as usize).min(PLAIN_MAX) {
            return Err(NOT_A_PAIR);
        }
        Ok(())
    }
    fn open(first: Vec<u8>, second: Vec<u8>) -> Result<KqFiles, i32> {
        KqFiles::open(first, second).map_err(|_| Refusal::Magic as i32)
    }
    fn order(&self) -> usize {
        self.c
    }
    #[inline]
    fn prob(&self, hist: &[u8], b: u8) -> f64 {
        KqFiles::prob(self, hist, b)
    }
    #[inline]
    fn dist(&self, hist: &[u8], out: &mut [f64; 256]) {
        KqFiles::dist(self, hist, out)
    }
    fn window(&self, win: &[u8]) -> Vec<f64> {
        self.window_bits(win, 0)
    }
}

#[cfg(feature = "tree")]
impl Two for holon_reason_train::ntree::TreeKq {
    /// The missing second file alone: the trainer's `Tree::open` holds every other refusal and takes the bytes to give
    /// it, so a tree refused there is gone from the host.
    fn check(_first: &[u8], second: &[u8]) -> Result<(), i32> {
        if second.is_empty() {
            return Err(NO_SECOND);
        }
        Ok(())
    }
    fn open(first: Vec<u8>, second: Vec<u8>) -> Result<Self, i32> {
        holon_reason_train::ntree::TreeKq::open(first, second).map_err(|_| Refusal::Magic as i32)
    }
    fn order(&self) -> usize {
        self.c
    }
    #[inline]
    fn prob(&self, hist: &[u8], b: u8) -> f64 {
        holon_reason_train::ntree::TreeKq::prob(self, hist, b)
    }
    #[inline]
    fn dist(&self, hist: &[u8], out: &mut [f64; 256]) {
        holon_reason_train::ntree::TreeKq::dist(self, hist, out)
    }
    fn window(&self, win: &[u8]) -> Vec<f64> {
        self.window_bits(win, 0)
    }
}

/// An open table of two files and the stream read on it.
pub struct Held<R> {
    pub r: R,
    pub st: Stream,
    pub seen: u64,
}

impl<R: Two> Held<R> {
    pub fn open(first: Vec<u8>, second: Vec<u8>) -> Result<Held<R>, i32> {
        R::check(&first, &second)?;
        Ok(Held { r: R::open(first, second)?, st: Stream::new(), seen: 0 })
    }
    #[inline]
    pub fn push(&mut self, b: u8) {
        self.st.push(b);
        self.seen += 1;
    }
    #[inline]
    pub fn prob(&mut self, b: u8) -> f64 {
        let p = self.r.prob(self.st.hist(), b);
        self.push(b);
        p
    }
    #[inline]
    pub fn dist(&self, out: &mut [f64; 256]) {
        self.r.dist(self.st.hist(), out);
    }
    /// The probabilities of the 128 predictions of `win` (129 bytes), the context cut at its first byte.
    pub fn window_probs(&self, win: &[u8]) -> [f64; T] {
        assert_eq!(win.len(), T + 1);
        let mut st = Stream::new();
        core::array::from_fn(|j| {
            st.push(win[j]);
            self.r.prob(st.hist(), win[j + 1])
        })
    }
    /// Their mean bits, the crate's `log2`.
    pub fn window_bits(&self, win: &[u8]) -> f64 {
        self.window_probs(win).iter().fold(0.0, |s, &p| s + bits(p)) / T as f64
    }
    /// The same by the trainer's own window, the whole distribution at every place and the build's own `log2`.
    pub fn window_bits_std(&self, win: &[u8]) -> f64 {
        ntable::mean(&self.r.window(win))
    }
    pub fn stream_prob(&mut self, text: &[u8]) -> f64 {
        let mut s = 0.0;
        for &b in text {
            s += bits(self.prob(b));
        }
        s
    }
    pub fn stream_dist(&mut self, text: &[u8]) -> f64 {
        let mut d = [0f64; 256];
        let mut s = 0.0;
        for &b in text {
            self.dist(&mut d);
            s += bits(d[b as usize]);
            self.push(b);
        }
        s
    }
}

/// What the exports of one reader hold: the open table, and the bytes read on tables opened before it.
pub struct Slot<R> {
    held: Option<Held<R>>,
    before: u64,
}

/// The two allocations the host names, taken from the module's list only when both files pass `R::check`.
unsafe fn take<R: Two>(p1: *mut u8, n1: usize, p2: *mut u8, n2: usize) -> Result<Held<R>, i32> {
    let (first, second) = M.with(|m| {
        let g = &mut m.borrow_mut().given;
        let at = |p: *mut u8, n: usize| g.iter().position(|&x| x == (p as usize, n));
        let a = at(p1, n1).ok_or(Refusal::Buffer as i32)?;
        let b = if n2 == 0 { None } else { Some(at(p2, n2).filter(|&b| b != a).ok_or(Refusal::Buffer as i32 + SECOND)?) };
        let second: &[u8] = if b.is_some() { std::slice::from_raw_parts(p2, n2) } else { &[] };
        R::check(std::slice::from_raw_parts(p1, n1), second)?;
        let b = b.ok_or(NO_SECOND)?;
        g.swap_remove(a.max(b));
        g.swap_remove(a.min(b));
        // The allocations `cw_alloc` made with exactly these lengths: capacity and length are the same.
        Ok::<_, i32>((Vec::from_raw_parts(p1, n1, n1), Vec::from_raw_parts(p2, n2, n2)))
    })?;
    Ok(Held { r: R::open(first, second)?, st: Stream::new(), seen: 0 })
}

macro_rules! exports {
    ($slot:ident, $r:ty, $open:ident, $reset:ident, $prob:ident, $dist:ident, $push:ident, $wbits:ident, $wstd:ident, $sprob:ident, $sdist:ident, $order:ident, $seen:ident) => {
        thread_local! {
            static $slot: RefCell<Slot<$r>> = const { RefCell::new(Slot { held: None, before: 0 }) };
        }
        #[inline]
        fn with<X>(none: X, f: impl FnOnce(&mut Held<$r>) -> X) -> X {
            $slot.with(|s| match s.borrow_mut().held.as_mut() {
                Some(t) => f(t),
                None => none,
            })
        }
        /// # Safety
        /// The bytes at the two pointers are the host's to give: no other use of them is under way.
        #[no_mangle]
        pub unsafe extern "C" fn $open(p1: *mut u8, n1: usize, p2: *mut u8, n2: usize) -> i32 {
            match take::<$r>(p1, n1, p2, n2) {
                Ok(t) => $slot.with(|s| {
                    let s = &mut *s.borrow_mut();
                    s.before += s.held.as_ref().map_or(0, |t| t.seen);
                    s.held = Some(t);
                    1
                }),
                Err(r) => r,
            }
        }
        #[no_mangle]
        pub extern "C" fn $reset() {
            with((), |t| t.st = Stream::new())
        }
        #[no_mangle]
        pub extern "C" fn $prob(byte: u32) -> f64 {
            with(f64::NAN, |t| t.prob(byte as u8))
        }
        /// # Safety
        /// `out` points to 2,048 writable bytes on a multiple of 8.
        #[no_mangle]
        pub unsafe extern "C" fn $dist(out: *mut f64) {
            assert!(out as usize % 8 == 0);
            let out = &mut *(out as *mut [f64; 256]);
            if !with(false, |t| {
                t.dist(out);
                true
            }) {
                out.fill(f64::NAN);
            }
        }
        #[no_mangle]
        pub extern "C" fn $push(byte: u32) {
            with((), |t| t.push(byte as u8))
        }
        /// # Safety
        /// `win` points to 129 readable bytes.
        #[no_mangle]
        pub unsafe extern "C" fn $wbits(win: *const u8) -> f64 {
            let w = std::slice::from_raw_parts(win, T + 1);
            with(f64::NAN, |t| t.window_bits(w))
        }
        /// # Safety
        /// `win` points to 129 readable bytes.
        #[no_mangle]
        pub unsafe extern "C" fn $wstd(win: *const u8) -> f64 {
            let w = std::slice::from_raw_parts(win, T + 1);
            with(f64::NAN, |t| t.window_bits_std(w))
        }
        /// # Safety
        /// `ptr` points to `len` readable bytes.
        #[no_mangle]
        pub unsafe extern "C" fn $sprob(ptr: *const u8, len: usize) -> f64 {
            let b = std::slice::from_raw_parts(ptr, len);
            with(f64::NAN, |t| t.stream_prob(b))
        }
        /// # Safety
        /// `ptr` points to `len` readable bytes.
        #[no_mangle]
        pub unsafe extern "C" fn $sdist(ptr: *const u8, len: usize) -> f64 {
            let b = std::slice::from_raw_parts(ptr, len);
            with(f64::NAN, |t| t.stream_dist(b))
        }
        #[no_mangle]
        pub extern "C" fn $order() -> i32 {
            with(-1, |t| t.r.order() as i32)
        }
        #[no_mangle]
        pub extern "C" fn $seen() -> f64 {
            $slot.with(|s| {
                let s = s.borrow();
                (s.before + s.held.as_ref().map_or(0, |t| t.seen)) as f64
            })
        }
    };
}

pub mod kf {
    use super::*;
    exports!(KF, KqFiles, kf_open, kf_reset, kf_prob, kf_dist, kf_push, kf_window_bits, kf_window_bits_std, kf_stream_prob, kf_stream_dist, kf_order, kf_seen);
}

#[cfg(feature = "tree")]
pub mod kt {
    use super::*;
    use holon_reason_train::ntree::TreeKq;
    exports!(KT, TreeKq, kt_open, kt_reset, kt_prob, kt_dist, kt_push, kt_window_bits, kt_window_bits_std, kt_stream_prob, kt_stream_dist, kt_order, kt_seen);
}
