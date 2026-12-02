# S0 results: cells and photons in the kernel

Stake: `engine/SCAFFOLD.md` §7 with its two amendments. Contract: `SPEC.md`. Kernel:
`src/*.wat`, assembled by `build.sh` into `kernel.wasm` (5,188 bytes, zero imports, four fixed
pages). Referee: `engine/crates/holon-kernel-ref` (6 tests pass); its `examples/pin.rs` writes
`pins.json` (not committed; its digest and the kernel's are in `pins.sha256`). Gates:
`node gate.mjs`. Plants: `bash plants.sh`. Second device class: `gpu/check.mjs`.

## The result

The hand-written kernel reproduces the Rust referee bit for bit, and the exact-integer carrier
is the same on the kernel and on the graphics card.

| gate | result |
|---|---|
| K1 bits: amplitudes at frames 1, 2, 3, 150, 300; norm, second moment, reach at all 300; both coins | PASS |
| K2 light: the photon's reach is `t` at every frame and its norm keeps its frame-0 bits; at `a = 0.9` the reach never passes `t` | PASS |
| K3 the coarse law: second moment over `t²` at frame 300 is `0.564117` against `1 − b = 0.564110` (bound 2 %); the kernel's `atan`, cumulative and bin masses match the Rust mirror through the coarse mark bytes | PASS |
| K4 the ledger: two rows (coarsen at 100, refine at 200); final amplitudes equal the never-coarsened run's bits | PASS |
| K5 marks: every mark byte equals `Instance::pack_as`'s after each of the 202 frames of the zoom script and the 300 of the straight one; 46 marks at eight cells per pixel against 302 fine | PASS |
| K6 nothing from the host: 0 imports, 4 pages before and after | PASS |
| K7 the regime: validates with SIMD, relaxed SIMD, bulk memory, threads and reference types off; no NaN | PASS |
| X1 the exact norm equals `2^(t+1)` at each of 60 frames | PASS |
| X2 the kernel's 484 integers equal the Rust mirror's at every frame | PASS |
| X3 the graphics card's 484 integers at frame 60 equal the kernel's (WebGPU compute, NVIDIA, headless Chrome) | PASS |
| K8 cost | kernel: 5,188 bytes, 9.5 µs per frame with marks (Node, this box). The compiled comparison is the next run. |

Plants: ten of ten turn the gate they name red (`plants.sh`).

## Branch

K1 to K7 and X1 to X3 are green. The branch between (a) and (b) is K8's, and K8's compiled
side is not yet measured.
