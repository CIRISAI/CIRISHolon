# SPEC_LINE amendment 4: scene 2 reads once every frame

Committed alone, before any build of scene 2's new stream. Ruled (b) by the research lead on 2026-12-14.

witness: `CIRISHolon.Read.read_mixture`, `dot_read`, `count_kept`, `Meeting.meet_across_thing` (the first read);
`count_kept`, `dot_read` (each later read, along and count only).

**Where the cadence comes from.** Eric asked, on 2026-12-14, what "read" means in the scene. The research lead put
it as "once every frame, the world checks each thing". That wording was checked against CLAUDE.md's own definition:
"A frame is a travel and then a read." One read a frame is that statement. The approved sentences are:
- "Once every frame, the world checks each thing."
- "Each check turns part of it around."
- "The part that turns shows in white."
- "A check like this is called a read."

**What does not change.**
- Tier COPIES' schedule is unchanged. It reads at the two ends of each beat, and it still drives the mass scene
  (scene 4) and the three copies (scene 14).
- The line scene ("A read looks along one line.") keeps its single read and G-LN8 exactly as frozen at `e1e8e8d8`,
  with amendments 1 to 3.
- No kernel export, bar or existing gate changes.

## The new stream: scene 2, "what a read does"

Scene 2 runs on tier LINE, slot 7, at the scene's strength `u = 1/8` about `z` (`cc = 63/65`, `ss = 16/65`). Its
stream, in order:
1. `cp_init(4)`, then `ln_clear(0)`;
2. the first read, `ln_now(0, 0.125, 2)`, on start 4 itself (frame 0);
3. nine frames, each a travel and then a read: `cp_frame(1)` then `ln_now(0, 0.125, 2)`.

That is ten reads in all, one at each frame `t = 0` to `9`. The scene's source holds the stream's three numbers as
constants that the gate reads: `LINE_U = 0.125`, `LINE_AXIS = 2`, and `READ_EVERY = 1` (frames between reads).

**What is claimed, and what is not.**
- **The first read** is on an emptied mirror, where `read_mixture`'s law holds (`meet_across_thing` with nothing on
  the partner's side). Its before and after are start 4's, exactly G-LN8's numbers: along `0.285714` and
  `0.285714`, across `0.958315` and `0.842183`, the keep `3713 / 4225`.
- **Each later read** lands on a mirror the earlier reads have filled. There the across part picks up the partner's
  cross term (`B_b' = e B_b + sin 2 theta eps_{b a c} C_c`, section 1), so the empty-mirror law is NOT claimed for
  it, and no number "across" is stated for it. Two things are claimed for each later read, from before that
  `ln_now` to after it:
  - the count over both lanes is kept (`count_kept`: the step is unitary on the two lanes);
  - the part along `z` over both lanes is kept (`dot_read`: `sigma_z (x) 1` commutes with the step).
- **The compounded values** are the kernel's own numbers. They are the flavour vector and the count after each of
  the ten reads, and the turned share `cp_out(3)` over the count. They are gated bit for bit against the referee on
  the same stream, and against no law.

## The gate and its plant

**G-LN10, scene 2's stream.** witness: `read_mixture` (the first read), `count_kept` and `dot_read` (each later read).
- The scene's constants read from `mesh.rs` are `LINE_U = 0.125`, `LINE_AXIS = 2` and `READ_EVERY = 1`. G-LN10 fails
  if any one differs.
- The first read: before and after within `2e-12` of the four G-LN8 values.
- Each of the nine later reads: the count and the along part over both lanes, after against before, each within
  `2e-12`. That is the G-LN3 bar, derived in section 3 for one step.
- The compounded values: after each of the ten reads, `cp_out(k)` for `k = 0` to `63` equals the referee's on the
  same stream, EXACT. The referee's values are pinned by the example `pin_line_scene` in `pins_line_scene.json`, with
  its sha256 digest committed beside it in `pins_line_scene.sha256`. Per amendment 3, that digest names only the pin
  file's bytes as written by a run that exited 0.
- G-LN10 fails if any one of these is false.

**P-LN10:** the scene reads every second frame (`READ_EVERY = 2`). Its stream then makes five reads, not ten, and the
turned share after frame 9 is not the staked stream's. G-LN10 fails on the constant `READ_EVERY`. The plant is nonzero in the sector it acts on: copy 0's mirror
lane, which holds weight from the first read on.

**P-LN10b:** `ln_now` stores `ss <- ss x 1.5` (P-LN6's fault), on scene 2's stream. The step is then not unitary,
and G-LN10 fails on the count kept at the second read. This is nonzero wherever copy 0 is lit, which is from
`cp_init(4)` on.

misfits: M-PLANT-OBS (each plant is a fault in the scene or the kernel, named against the gate that reads it);
M-PLANT-SECTOR (each plant's sector stated beside it, nonzero at the staked stream); M-PROVENANCE-OVERREACH (the
sha256 of `pins_line_scene.json` names its bytes and nothing inferred beside them, as amendment 3); M-LOOP-BLIND (no
quantity here is a loop or holonomy read: each gated number is a per-copy sum or a bit comparison, and the cadence's
difference is shown red by P-LN10).
