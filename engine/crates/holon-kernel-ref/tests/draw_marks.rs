//! The kernel's marks through `holon_draw::kernel`, on the referee.
//!
//! The referee writes its marks with `holon_draw::Instance::pack_as` (`kernel/SPEC.md`
//! section 7). This test runs the scripts `straight` and `zoom` of SPEC section 10, takes the
//! mark bytes after every frame, decodes them with `holon_draw::kernel::decode`, packs them
//! again and asserts the bytes are equal. It asserts the digests the pin writer
//! (`examples/pin.rs`) puts in `engine/kernel/pins.json`, whose SHA-256 is pinned in
//! `engine/kernel/pins.sha256` (bf71fa38...); the four values below are copied from that
//! file: the digest after frame 300 of `straight` and after the last step of `zoom`, for
//! each coin. On the fine steps it also asserts that a `Scene` holding the kernel's tile
//! packs the same bytes: the kernel's quads come before its holon disc, and none of its marks
//! has detail, so the core's own packing is the kernel's.

use holon_draw::kernel::{batches, decode, pack, tile};
use holon_draw::{Camera, Ring, Scene, PARAMS_NEUTRAL};
use holon_kernel_ref::Kernel;

/// pins.json: straight[coin].frames[299].digest and zoom[coin].steps[201].digest.
const PINNED: [(f64, u64, u64); 2] = [(1.0, 0xfce021f9525ae63c, 0xc1d59104aac9539e), (0.9, 0x979ecea16f0ccd9d, 0x291325dea087d0af)];

const FNV_OFFSET: u64 = 0xcbf29ce484222325;
const FNV_PRIME: u64 = 0x100000001b3;

fn fnv(mut h: u64, bytes: &[u8]) -> u64 {
    for &b in bytes {
        h = (h ^ b as u64).wrapping_mul(FNV_PRIME);
    }
    h
}

/// Decode, re-pack, compare; the tile and the batches give the same bytes; and the digest as
/// SPEC section 7 defines it, FNV-1a over the marks then the ledger, is the referee's.
fn check(k: &Kernel, what: &str) {
    let bytes = k.marks_bytes();
    let marks = decode(bytes).unwrap_or_else(|e| panic!("{what}: {e}"));
    assert_eq!(pack(&marks), bytes, "{what}: re-packed bytes");
    let t = tile(bytes, 1, [0.0; 3], 0, 0, PARAMS_NEUTRAL).unwrap();
    assert_eq!(t.pack(), bytes, "{what}: tile bytes");
    let joined: Vec<u8> = batches(bytes, 1, [0.0; 3], PARAMS_NEUTRAL).unwrap().into_iter().flat_map(|b| b.bytes).collect();
    assert_eq!(joined, bytes, "{what}: batch bytes");
    let h = fnv(fnv(FNV_OFFSET, bytes), &k.ledger_bytes());
    assert_eq!(h, k.digest(), "{what}: FNV-1a of marks then ledger");
    let last = marks.last().expect("the holon mark");
    assert_eq!((last.0.tag, last.0.kind as u8, last.0.pin, last.1), (1, 4, true, k.state() == 1), "{what}: the holon mark");
    if k.state() == 0 {
        let scene = Scene { tiles: vec![t.tile], modal: None };
        let cam = Camera::map([0.0; 3], 1.0, 601.0, 64.0);
        let f = scene.frame(&cam, 0, &Ring, 0).unwrap();
        let core: Vec<u8> = f.batches.into_iter().flat_map(|b| b.bytes).collect();
        assert_eq!(core, bytes, "{what}: the core's packing of the kernel tile");
    }
}

#[test]
fn the_referees_marks_decode_and_repack_to_the_same_bytes_and_the_pinned_digests() {
    let mut records = 0usize;
    let mut coarse_steps = 0usize;
    for &(a, straight_300, zoom_end) in &PINNED {
        let mut k = Kernel::new(a);
        for f in 1..=300 {
            k.frame(1);
            check(&k, &format!("straight a={a} frame {f}"));
            records += k.marks_bytes().len() / 52;
        }
        assert_eq!(k.digest(), straight_300, "straight a={a}: pinned digest at frame 300");

        let mut k = Kernel::new(a);
        let mut step = 0;
        let mut go = |k: &mut Kernel, n: i32| {
            k.frame(n);
            step += 1;
            check(k, &format!("zoom a={a} step {step}"));
            records += k.marks_bytes().len() / 52;
            coarse_steps += (k.state() == 1) as usize;
        };
        for _ in 0..100 {
            go(&mut k, 1);
        }
        k.set_view(2.0, 300);
        go(&mut k, 50);
        k.set_view(8.0, 75);
        go(&mut k, 50);
        k.set_view(1.0, 601);
        for _ in 0..100 {
            go(&mut k, 1);
        }
        assert_eq!(k.ledger_count(), 2, "zoom a={a}: two ledger rows");
        assert_eq!(k.digest(), zoom_end, "zoom a={a}: pinned digest after the last step");
    }
    // 1004 frames read; the coarse steps are the two of each zoom (cpp 2 and 8)
    assert_eq!(coarse_steps, 4);
    println!("records decoded and re-packed: {records}");
}
