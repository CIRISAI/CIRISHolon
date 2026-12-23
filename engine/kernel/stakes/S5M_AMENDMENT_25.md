## Amendment 25, S5m after its plants' first run: a fault in one read line of the gate, and one list of S5a's plants on the new text (2026-12-22)

**The word.** The research lead's of 2026-12-22, "go autonomous from here". This amendment is the session's
under that word, committed alone before any rerun.

**What was seen** before it. The staked read was taken on the modules of commit 1c05733f. `gate5m.mjs` ran
whole twice: 9 of 9 gates green each time, and every gate line and read line of the two runs equal but L10's
read and report. L10 reads a mesh step of 1.1669 and 1.1502 ms (the medians of five) against `WaterMd`'s
5.2004 and 5.2840 ms on the same 1,296 molecules, quotients 4.46 and 4.59. Then the four plant files ran
once each on the same source: `plants5b.mjs` 12 of 12, `plants5r.mjs` 12 of 12, `plants5.mjs` 35 of 36 and
`plants5m.mjs` 20 of 22. The three that are not caught:

- `plants5.mjs`, "`MOL5` over `VB5`": M9, its named gate, is red, with M1, M3, M4, M6, M7 and M11 of its
  list, and M2, which its list does not hold. `fence5` traps, "memory access out of bounds".
- `plants5m.mjs`, "scene 6's copy moved by `(t div 3, t mod 3)`" and "the travel's second lane travels again
  on its own turn": `gate5m.mjs` ended on an uncaught error in one read line of L5 before it printed a gate
  line. No verdict was printed for either plant, and the plant file read "red none".

The other 20 of `plants5m.mjs` turn red their first-named gate and no gate outside Amendment 24's lists.

1. **The read line.** L5's first read line prints "the floor's over the same molecules" from the gate's own
   list `ratio0`, formed frame by frame from `floor6` and `free6`. The gate stops that list at the first
   frame whose value is not the pin's, where L1 fails. Under a fault that moves the unframed runs the list
   holds fewer than 16 frames, and the line took its sixteenth. The line prints "unread" when the list holds
   fewer than 16 frames. L5 gates `mesh6`'s ratio at 16 frames and reads no entry of `ratio0`; on the
   unplanted modules the list holds 512 frames, and the two runs' lines stand as printed. `ratio0` is the
   one list of the gate that a failed comparison cuts short. The gate's other lists end early only when a
   run traps, and each line that reads one asks its length first; the horizon's line reads `ratio0` only
   when it holds 512 frames.

2. **"`MOL5` over `VB5`" on the text as it stands: its list gains M2.** Since Amendment 23 item 2 the kernel
   finds a composite's lowest member through its element's `first` (ELEM5 @8), the element the molecule's
   `grp` names. With `MOL5`'s rows laid over `VB5`, `grp` is half of a velocity's double; the element's row
   it names lies outside the memory, and the load traps. Read on the planted module after the run: `fence5`'s
   first `m_frame` traps in the hand-over, where it asks whether a molecule is its composite's lowest
   member. Before S5m's text the fault gave wrong numbers and no trap, and M2 stayed green. M2 takes one of
   its reads from `fence5`. The list is M9; also M1, M2, M3, M4, M6, M7, M11: every gate of S5a. On S5a's
   own source the plant is read as `S5_RESULTS.md` records it; a list is the gates a plant is allowed to
   turn red, and the longer list changes no verdict there.

3. **The rerun.** `gate5m.mjs` whole once more with item 1's line, its gate lines and read lines compared
   with the two runs'; then `plants5.mjs` whole and `plants5m.mjs` whole, once each. `plants5b.mjs` and
   `plants5r.mjs` stand as read: no file they run is changed.
