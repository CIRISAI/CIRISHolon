//! An arm's forward compiled to WebAssembly from the trainer's Rust (`holon-reason-train`, [`beat::Net::forward`]),
//! to read what an arm costs on part 6.3's scale of `engine/kernel/briefs/REASON.md`: bytes a second in WebAssembly on
//! one core. It is not the kernel: the kernel is hand-written WebAssembly (`kernel_rsn.wasm`); this is the trainer's
//! own forward, compiled unchanged.
//!
//! The exports are plain functions, no bindgen:
//!
//! - `rw_alloc(n) -> ptr`: `n` bytes the host fills (an HRT1 file, a tag, a window).
//! - `rw_load(tag_ptr, tag_len, buf_ptr, buf_len) -> i32`: the weights of the arm named by the tag (`a`, `b`, `c`,
//!   `d`, `v6`) from an HRT1 buffer. 1 when loaded; otherwise the negative code of [`Refusal`], and the arm held before
//!   the call stands.
//! - `rw_forward(win_ptr) -> f64`: the forward on one window: the 128 bytes the arm reads and the byte after them,
//!   129 in all. The probabilities depend on the 128 alone; the byte after is read only for the returned mean nats.
//!   `NaN` with no arm loaded.
//! - `rw_probs() -> ptr`: the 128 x 256 probabilities of the last forward, f32, row `p` the next byte's after
//!   `win[..= p]`.
//! - `rw_count() -> u32`: the numbers the loaded arm holds.
//!
//! The same code runs natively through [`Loaded`]; the native example `native_probs` writes the native build's
//! probabilities for the host to hold the WebAssembly build's against.

use holon_reason_train::beat::{self, Arm, Net, V};
use holon_reason_train::rng::SplitMix64;
use holon_reason_train::train::T;
use std::cell::RefCell;

/// Why a load is refused. The code is what `rw_load` returns.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Refusal {
    /// The tag names no arm.
    Tag = -1,
    /// The buffer does not open with `HRT1`.
    Magic = -2,
    /// The buffer holds a count of tensors other than the arm's.
    Count = -3,
    /// A tensor's length is not the arm's.
    Length = -4,
    /// The buffer ends inside a tensor, or bytes stand after the last.
    Size = -5,
    /// A number is not finite.
    Finite = -6,
}

/// The arm a tag names.
pub fn arm_of(tag: &str) -> Result<Arm, Refusal> {
    Ok(match tag {
        "a" => Arm::Beat,
        "b" => Arm::Plain,
        "c" => Arm::Paper,
        "d" => Arm::BeatRamp,
        "v6" => Arm::V6,
        _ => return Err(Refusal::Tag),
    })
}

/// The tensors of an HRT1 buffer (`train.rs` `save`), checked against the arm's own list of tensors.
pub fn read_hrt1(arm: Arm, b: &[u8]) -> Result<Vec<Vec<f32>>, Refusal> {
    if b.len() < 8 || &b[..4] != b"HRT1" {
        return Err(Refusal::Magic);
    }
    let u = |o: usize| u32::from_le_bytes([b[o], b[o + 1], b[o + 2], b[o + 3]]) as usize;
    let spec = beat::tensors(arm);
    if u(4) != spec.len() {
        return Err(Refusal::Count);
    }
    let mut o = 8;
    let mut out = Vec::with_capacity(spec.len());
    for (_, len, _, _) in &spec {
        if o + 4 > b.len() {
            return Err(Refusal::Size);
        }
        if u(o) != *len {
            return Err(Refusal::Length);
        }
        o += 4;
        if o + 4 * len > b.len() {
            return Err(Refusal::Size);
        }
        let w: Vec<f32> = (0..*len).map(|j| f32::from_le_bytes(b[o + 4 * j..o + 4 * j + 4].try_into().unwrap())).collect();
        if w.iter().any(|x| !x.is_finite()) {
            return Err(Refusal::Finite);
        }
        out.push(w);
        o += 4 * len;
    }
    if o != b.len() {
        return Err(Refusal::Size);
    }
    Ok(out)
}

/// An arm with its weights loaded, and the probabilities of its last forward.
pub struct Loaded {
    pub net: Net,
    out: Vec<f32>,
}

impl Loaded {
    /// The arm named by `tag`, its weights from the HRT1 buffer `b`.
    pub fn load(tag: &str, b: &[u8]) -> Result<Loaded, Refusal> {
        let arm = arm_of(tag)?;
        let w = read_hrt1(arm, b)?;
        // the start's draws are overwritten whole; the seed is immaterial
        let mut net = Net::new(arm, &mut SplitMix64(0));
        net.w = w;
        net.sync();
        Ok(Loaded { net, out: vec![0f32; T * V] })
    }
    /// An arm as it is drawn at its start (for the tests: no file needed).
    pub fn drawn(arm: Arm, seed: u64) -> Loaded {
        Loaded { net: Net::new(arm, &mut SplitMix64(seed)), out: vec![0f32; T * V] }
    }
    /// The forward on `win` (129 bytes: the 128 read and the byte after); returns the mean nats.
    pub fn forward(&mut self, win: &[u8]) -> f64 {
        assert_eq!(win.len(), T + 1);
        let nats = self.net.forward(win);
        self.out.copy_from_slice(self.net.probs());
        nats
    }
    /// The probabilities of the last forward, `T x V`.
    pub fn probs(&self) -> &[f32] {
        &self.out
    }
    /// The numbers the arm holds.
    pub fn count(&self) -> usize {
        self.net.count()
    }
}

thread_local! {
    static HELD: RefCell<Option<Loaded>> = const { RefCell::new(None) };
}

/// `n` bytes for the host to fill; never freed (the host allocates a handful).
#[no_mangle]
pub extern "C" fn rw_alloc(n: usize) -> *mut u8 {
    let mut v = vec![0u8; n];
    let p = v.as_mut_ptr();
    std::mem::forget(v);
    p
}

/// # Safety
/// `tag_ptr` and `buf_ptr` point to `tag_len` and `buf_len` readable bytes.
#[no_mangle]
pub unsafe extern "C" fn rw_load(tag_ptr: *const u8, tag_len: usize, buf_ptr: *const u8, buf_len: usize) -> i32 {
    let tag = std::slice::from_raw_parts(tag_ptr, tag_len);
    let buf = std::slice::from_raw_parts(buf_ptr, buf_len);
    let Ok(tag) = std::str::from_utf8(tag) else { return Refusal::Tag as i32 };
    match Loaded::load(tag, buf) {
        Ok(l) => {
            HELD.with(|h| *h.borrow_mut() = Some(l));
            1
        }
        Err(r) => r as i32,
    }
}

/// # Safety
/// `win_ptr` points to 129 readable bytes.
#[no_mangle]
pub unsafe extern "C" fn rw_forward(win_ptr: *const u8) -> f64 {
    let win = std::slice::from_raw_parts(win_ptr, T + 1);
    HELD.with(|h| match h.borrow_mut().as_mut() {
        Some(l) => l.forward(win),
        None => f64::NAN,
    })
}

#[no_mangle]
pub extern "C" fn rw_probs() -> *const f32 {
    HELD.with(|h| match h.borrow().as_ref() {
        Some(l) => l.out.as_ptr(),
        None => std::ptr::null(),
    })
}

#[no_mangle]
pub extern "C" fn rw_count() -> u32 {
    HELD.with(|h| h.borrow().as_ref().map_or(0, |l| l.count() as u32))
}
