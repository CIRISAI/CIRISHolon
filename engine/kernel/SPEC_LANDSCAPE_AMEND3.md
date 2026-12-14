# SPEC_LANDSCAPE amendment 3: the scene's view, its style, and the ladder's cut rule

This amendment is committed after the scene. Scene 17 was committed at `3ed3c681` with the three departures below already
in it. This amendment puts them on the record, as COPIES' amendment 1 did for its tier. It changes no gate, no bar, no
fragment and no referee line. The tier's gates (`LANDSCAPE_RESULTS.md`) are unaffected: they read the kernel's
exports, and none of these departures reaches them.

**What had been seen when they were made.** The tier's gates were all green at `812df734`, and its nine plants were
caught. The scene was built to section 11 as frozen:
- unit −19, home −21.07, pose `(-pi/2, 0.85)`;
- STYLE at its defaults: HMAX 2.0, FLASH 0.35, CONE 0.25.

Desk shots of every beat were taken at those values. In them:
- the land ran off the top of the view;
- its walls rose higher than the face was wide;
- at `lambda = 0` the 35 flashes were white discs about 100 px across, covering the pits they mark.

The holon-draw-ladder test `the_picture_is_the_tiers_bytes_and_on_the_page_the_kernels` was red for scene 4. With a
page attached, the kernel's bytes were drawn on 47 of 383 frames.

1. **The home and the pitch.** Section 11's home `-21.07` becomes **`-20.95`** (inside the span `-21.25 .. -20.9`), and
   its pitch `0.85` becomes **`1.0`**; the yaw stays `-pi/2` and the unit stays `-19`. At the home a face cell is
   `10^(1.95) x 2 pi / 60 = 9.3` device pixels and the face `560` across, so the whole land and its labels fit a desk
   view (1440 by 900) and a phone (390 by 844 at a pixel ratio of 2) above the card. The steeper pitch reads the land as a
   relief seen from above. M5's ruling was on the unit, `-19`, which is kept.
2. **The scene's STYLE.** The scene's preamble sets three STYLE slots through `ls_style` after `ls_style_reset`:
   **HMAX `0.8`** (slot 1), **FLASH `0.06`** (slot 3), **CONE `0.1`** (slot 4). Section 11 lists the scene's calls as
   `ls_set_lambda`, `ls_frame` and `ls_marks`; `ls_style` is a fourth, an export section 9 provides for exactly this. It
   moves no mark: the kernel still writes every record, and the referee is given the same calls, so the page's bit
   check is unchanged. The defaults of section 8 stay the tier's defaults. At `lambda = 0` the flashes now read as
   small white beads over the 35 node rows, which are all closed there (every node of the massless beat is massless).
3. **The ladder's cut rule** (`engine/crates/holon-draw-ladder/src/lib.rs`, `Ladder::keep_uncut`, used by the passes and
   by the overlays). Before: at a cut, only when exactly two rungs were visible, only the rung holding `z` was drawn.
   With scene 17's span of 0.35 decades, three rungs are visible at scene 4's home: 3, 4 and 17. The two-rung rule did
   not fire. Scene 3's run and scene 4's matter run both claimed slot 0, and each claim cleared the bytes the page had
   handed back for it. That is the 47 of 383 frames. Now any number of visible rungs is cut the same way: a rung is
   kept only if no cut lies between it and the rung whose span holds `z`, and a rung left alone is drawn at full
   weight. With two rungs this is the old rule. It is a change to the shared story, not to scene 17 alone. The scenes
   it touches are those whose home has three or more rungs within the fade, across a cut. The shots and the record of
   what each now draws are in the scene's report.
