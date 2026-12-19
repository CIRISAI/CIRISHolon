# RATCHET's independent producer and native run, for lane GW's first pin read

RATCHET's session sent these on 2026-12-08, after step 1 (fe0e288c). They are recorded here before any pin of lane GW is taken.

- **S32, produced independently.** RATCHET generated it from SPEC_GOLDWORM §9's rule and §8's SplitMix in numpy, checked it against the published GW-SM vector, and used RATCHET's `layout(32, 192)`. It shares no code with `gwcore.rs`. Result: 1,209,216 f32, sha256 `3068d47c9243e4250246270486f2707410cb6752ab4a8868443915012ad8a755`. That equals this referee's S32, byte for byte (`logs/plant_GWP12r.log`).
- **T2** (256 bytes): sha256 `79fda864b037c833ef88f32097e0739845e5ff2afe1699f3de2904ea6fd75edf`.
- **Native logits.** RATCHET built `trace_engine` from `git archive d60123e7` and ran `trace S32 32 192 T2 256 out`. The output is every step's 256 logits: 65,536 f32, 262,144 bytes, sha256 `be3b9838cefe0f21565f5bb796a945d22c75852e61275a9c3f80f7b895cb3c41`.

The first pin run after GW0's ruling compares the R-N, H-R and H-W gw-logits for (S32, T2) against `be3b9838…3c41`.
