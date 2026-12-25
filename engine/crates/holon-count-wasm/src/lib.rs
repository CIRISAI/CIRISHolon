//! REASON R44, KW: the packed counted table's reader compiled to WebAssembly from the trainer's Rust
//! (`holon-reason-train`, `ntable::Packed`), to read what a counted table costs on part 6.3's scale of
//! `engine/kernel/briefs/REASON.md`: bytes a second in WebAssembly on one core. It is not the kernel: the kernel is
//! hand-written WebAssembly; this is `ntable`'s own `prob` and `dist`, compiled unchanged.
//!
//! The exports are plain functions, no bindgen:
//!
//! - `cw_alloc(n) -> ptr`: `n` bytes the host fills. Every pointer the host passes comes from here.
//! - `cw_open(ptr, len) -> i32`: the KNT1 file in the `len` bytes at `ptr`, read in place: the module takes the
//!   allocation and copies nothing. 1 when open, and the stream starts; otherwise the negative code of [`Refusal`],
//!   the bytes stay the host's and the table held before stands. The header and the directory are checked against the
//!   layout `ntable::layout` gives; no pass is made over the arrays.
//! - `cw_reset()`: a stream starts, with no context.
//! - `cw_prob(byte) -> f64`: the probability the table gives `byte` at this place; then the byte joins the context.
//! - `cw_dist(out)`: the 256 probabilities at this place, f64, written to `out`; the stream does not move.
//! - `cw_push(byte)`: the byte joins the context.
//! - `cw_window_bits(win) -> f64`: a window of 129 bytes read as KN scores it: 128 predictions, the context cut at the
//!   window's first byte, the mean bits. The stream does not move.
//! - `cw_window_bits_std(win) -> f64`: the same by `ntable::window_bits` itself, whose `log2` is the build's own
//!   (glibc's natively, the compiler's port of musl's here).
//! - `cw_stream_prob(ptr, len) -> f64` and `cw_stream_dist(ptr, len) -> f64`: `len` bytes read from this place with no
//!   call a byte, the sum of their bits; the second forms the whole distribution at every byte and takes the byte's
//!   probability from it. The bytes join the context.
//! - `cw_bits(p) -> f64`: `-log2 p` as the functions above take it.
//! - `cw_order() -> i32`: the longest context, -1 with no table. `cw_seen() -> f64`: the bytes that have joined a
//!   stream's context since the module started, never set back: the host holds the bytes it prints against it.
//!
//! With no table open the probabilities are `NaN`.
//!
//! Row KF's reader of a table of two files (Kneser and Ney's reading) stands beside these in [`two`], its exports `kf_`.
//!
//! **The logarithm.** The probabilities are sums, products and quotients of f64, each correctly rounded on both
//! builds, so they are equal bit for bit. `f64::log2` is a library call: on this machine glibc's and musl's differ in
//! their bits at 17,403 of the scoring text's 2,000,000 bytes on the 5-byte table. The bits here take `libm::log2`
//! (FreeBSD's `e_log2.c`, as musl carries it) on both builds.

use holon_reason_train::ntable::{self, LevelShape, Packed, Predict, CMAX};
use holon_reason_train::train::T;
use std::cell::RefCell;

pub mod two;

/// Why a file is refused. The code is what `cw_open` returns.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Refusal {
    /// The bytes do not open with `KNT1`.
    Magic = -1,
    /// The size, or an offset or a width of the directory, is not the one the header's shapes give.
    Size = -2,
    /// The context's length is over [`CMAX`], 8.
    Context = -3,
    /// The pointer and the length are not one allocation of `cw_alloc`.
    Buffer = -4,
}

/// The header and the directory of a KNT1 file against the layout its own shapes give.
pub fn check(b: &[u8]) -> Result<(), Refusal> {
    if b.len() < 4 || &b[..4] != b"KNT1" {
        return Err(Refusal::Magic);
    }
    if b.len() < 16 {
        return Err(Refusal::Size);
    }
    let u = |o: usize| u32::from_le_bytes([b[o], b[o + 1], b[o + 2], b[o + 3]]);
    let c = u(4) as usize;
    if c > CMAX {
        return Err(Refusal::Context);
    }
    let h = ntable::LAYOUT.len();
    let d = (16 + h + 7) & !7;
    if u(8) as usize != h || u(12) as usize != d || b.len() < d + 40 * (c + 1) {
        return Err(Refusal::Size);
    }
    let widest = |w: u32| match w {
        1 => Ok(0u64),
        2 => Ok(1 << 8),
        4 => Ok(1 << 16),
        _ => Err(Refusal::Size),
    };
    // The arrays' bytes in u64 first, so that no size below wraps in 32 bits.
    let mut least = 0u64;
    let mut shapes = Vec::with_capacity(c + 1);
    for l in 0..=c {
        let e = |k: usize| u(d + 40 * l + 4 * k);
        let (nctx, npairs, tw, cw) = (e(0) as u64, e(1) as u64, e(3), e(4));
        shapes.push(LevelShape { nctx: nctx as usize, npairs: npairs as usize, max_total: widest(tw)?, max_count: widest(cw)? });
        least += nctx * (ntable::key_width(l) as u64 + 4 + tw as u64) + npairs * (1 + cw as u64);
        if least > b.len() as u64 {
            return Err(Refusal::Size);
        }
    }
    let (dir, size) = ntable::layout(&shapes);
    let same = dir.iter().enumerate().all(|(l, e)| e.iter().enumerate().all(|(k, &v)| v == u(d + 40 * l + 4 * k)));
    if size != b.len() || !same {
        return Err(Refusal::Size);
    }
    Ok(())
}

/// The last `min(n, 8)` bytes of a stream, right-aligned.
#[derive(Clone, Copy, Debug)]
pub struct Stream {
    h: [u8; CMAX],
    n: usize,
}

impl Stream {
    pub const fn new() -> Stream {
        Stream { h: [0; CMAX], n: 0 }
    }
    #[inline]
    pub fn hist(&self) -> &[u8] {
        &self.h[CMAX - self.n..]
    }
    #[inline]
    pub fn push(&mut self, b: u8) {
        self.h = ((u64::from_le_bytes(self.h) >> 8) | ((b as u64) << 56)).to_le_bytes();
        self.n = (self.n + 1).min(CMAX);
    }
}

impl Default for Stream {
    fn default() -> Self {
        Stream::new()
    }
}

/// `-log2 p`, the same function on both builds (the module's text).
#[inline]
pub fn bits(p: f64) -> f64 {
    -libm::log2(p)
}

/// An open table and the stream read on it.
pub struct Counted {
    pub pk: Packed,
    pub st: Stream,
    pub seen: u64,
}

impl Counted {
    pub fn open(buf: Vec<u8>) -> Result<Counted, Refusal> {
        check(&buf)?;
        let pk = Packed::open(buf).map_err(|_| Refusal::Magic)?;
        Ok(Counted { pk, st: Stream::new(), seen: 0 })
    }
    pub fn order(&self) -> usize {
        self.pk.order()
    }
    #[inline]
    pub fn push(&mut self, b: u8) {
        self.st.push(b);
        self.seen += 1;
    }
    #[inline]
    pub fn prob(&mut self, b: u8) -> f64 {
        let p = self.pk.prob(self.st.hist(), b, CMAX);
        self.push(b);
        p
    }
    #[inline]
    pub fn dist(&self, out: &mut [f64; 256]) {
        self.pk.dist(self.st.hist(), CMAX, out);
    }
    /// The mean bits of the 128 predictions of `win` (129 bytes), the context cut at its first byte.
    pub fn window_bits(&self, win: &[u8]) -> f64 {
        assert_eq!(win.len(), T + 1);
        let mut st = Stream::new();
        st.push(win[0]);
        let mut s = 0.0;
        for &b in &win[1..] {
            s += bits(self.pk.prob(st.hist(), b, CMAX));
            st.push(b);
        }
        s / T as f64
    }
    /// The same by `ntable::window_bits` and `ntable::mean`, the build's own `log2`.
    pub fn window_bits_std(&self, win: &[u8]) -> f64 {
        ntable::mean(&ntable::window_bits(&self.pk, win, 0, CMAX))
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

/// What the exports hold: the open table, and the allocations of `cw_alloc` the module has not taken.
struct Module {
    table: Option<Counted>,
    given: Vec<(usize, usize)>,
    /// The bytes read on tables opened before the one held.
    before: u64,
}

thread_local! {
    static M: RefCell<Module> = const { RefCell::new(Module { table: None, given: Vec::new(), before: 0 }) };
}

#[inline]
fn with<R>(none: R, f: impl FnOnce(&mut Counted) -> R) -> R {
    M.with(|m| match m.borrow_mut().table.as_mut() {
        Some(t) => f(t),
        None => none,
    })
}

#[no_mangle]
pub extern "C" fn cw_alloc(n: usize) -> *mut u8 {
    let mut v = std::mem::ManuallyDrop::new(vec![0u8; n].into_boxed_slice());
    let p = v.as_mut_ptr();
    M.with(|m| m.borrow_mut().given.push((p as usize, n)));
    p
}

/// # Safety
/// The `len` bytes at `ptr` are the host's to give: no other use of them is under way.
#[no_mangle]
pub unsafe extern "C" fn cw_open(ptr: *mut u8, len: usize) -> i32 {
    M.with(|m| {
        let m = &mut *m.borrow_mut();
        let Some(at) = m.given.iter().position(|&g| g == (ptr as usize, len)) else { return Refusal::Buffer as i32 };
        // The allocation `cw_alloc` made with exactly this length: capacity and length are both `len`.
        if let Err(r) = check(std::slice::from_raw_parts(ptr, len)) {
            return r as i32;
        }
        m.given.swap_remove(at);
        match Counted::open(Vec::from_raw_parts(ptr, len, len)) {
            Ok(t) => {
                m.before += m.table.as_ref().map_or(0, |t| t.seen);
                m.table = Some(t);
                1
            }
            Err(r) => r as i32,
        }
    })
}

#[no_mangle]
pub extern "C" fn cw_reset() {
    with((), |t| t.st = Stream::new())
}

#[no_mangle]
pub extern "C" fn cw_prob(byte: u32) -> f64 {
    with(f64::NAN, |t| t.prob(byte as u8))
}

/// # Safety
/// `out` points to 2,048 writable bytes on a multiple of 8.
#[no_mangle]
pub unsafe extern "C" fn cw_dist(out: *mut f64) {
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
pub extern "C" fn cw_push(byte: u32) {
    with((), |t| t.push(byte as u8))
}

/// # Safety
/// `win` points to 129 readable bytes.
#[no_mangle]
pub unsafe extern "C" fn cw_window_bits(win: *const u8) -> f64 {
    let w = std::slice::from_raw_parts(win, T + 1);
    with(f64::NAN, |t| t.window_bits(w))
}

/// # Safety
/// `win` points to 129 readable bytes.
#[no_mangle]
pub unsafe extern "C" fn cw_window_bits_std(win: *const u8) -> f64 {
    let w = std::slice::from_raw_parts(win, T + 1);
    with(f64::NAN, |t| t.window_bits_std(w))
}

/// # Safety
/// `ptr` points to `len` readable bytes.
#[no_mangle]
pub unsafe extern "C" fn cw_stream_prob(ptr: *const u8, len: usize) -> f64 {
    let b = std::slice::from_raw_parts(ptr, len);
    with(f64::NAN, |t| t.stream_prob(b))
}

/// # Safety
/// `ptr` points to `len` readable bytes.
#[no_mangle]
pub unsafe extern "C" fn cw_stream_dist(ptr: *const u8, len: usize) -> f64 {
    let b = std::slice::from_raw_parts(ptr, len);
    with(f64::NAN, |t| t.stream_dist(b))
}

#[no_mangle]
pub extern "C" fn cw_bits(p: f64) -> f64 {
    bits(p)
}

#[no_mangle]
pub extern "C" fn cw_order() -> i32 {
    with(-1, |t| t.order() as i32)
}

#[no_mangle]
pub extern "C" fn cw_seen() -> f64 {
    M.with(|m| {
        let m = m.borrow();
        (m.before + m.table.as_ref().map_or(0, |t| t.seen)) as f64
    })
}
