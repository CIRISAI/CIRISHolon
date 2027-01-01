# REST-EDGE: the forms, committed alone before any number

Campaign 118, task C20 of `GANTT.md`. The neutrino rule's middle row, `rest`, sits at `(pi/2, 0, pi/2)` a cell. Its frame's
cosine is `0` exactly, as its beat's is, so "the nearer of quasi-energy `0` and `pi`" has no nearer. The record puts it on the
even side by convention (`WEAK_READ_NOTE.md`, "The edge"; `RowRead.frameEven`, `0 <= frameCos`). The question: does anything
on record fix the side?

## What is computed, and how it is judged

`E_h` is the beat's hop `h` on the wave, `StraightLine.waveSub` at half the momentum. The reader is the engine's (the paper's
Definition 1.11): after every hop a turn `V_+- = exp(-+ i theta A)`, `A` colour's axis `(1, 1, 1)/sqrt 3`, `theta = pi/60`, one
sign on each of the reader's two branches. `c(q)` is half the trace of a turn `q`. The four momenta are the row's four images,
`(+-pi/2, 0, +-pi/2)`.

1. **One thing alone.** Is there a symmetry of the walk that takes the row to itself and its frame to the negative of its frame?
   If there is, every rule that names no direction and turns over with the walk's sign, as the corners' parity does, has no value
   at the row: THE WALK IS SILENT. If there is none, the walk's own terms decide and the next items are beside.
2. **The neighbours.** The sign of the frame's cosine on a small ball round the row. ONE SIDE if it has one sign off a set of no
   volume; BOTH if each sign fills a part, with the two parts' shares.
3. **The thing and its reader.** `c(W_+)` and `c(W_-)` on each of the three frames and on the beat, at `theta = pi/60`.
   - AGREE: both branches have one sign on all three frames. The reader fixes the side, and it is that one.
   - SPLIT: the branches have opposite signs. The reader puts the row on both sides, one a branch.
   - MIXED: anything else.
   Only AGREE fixes the side. The mean of the two branches is printed beside and decides nothing.
4. **The count.** The rule's light rows are four: `1`, `4`, `12 - 6 sqrt 3`, `12 + 6 sqrt 3`. The engine's reader against the
   frame's parity takes the first and the last and leaves the third, whatever the side of the tie. The record derives three copies of
   every word, and one reading in 65,536 gives each copy one family, whose lepton pair has one neutral member. With the rule's light
   rows as those neutral members, the weak force reads three. What side does that need?

The row's side is DERIVED if item 1, 2 or 3 fixes it. It is FORCED BY THE COUNT if item 4 alone does, and then the premise of item 4
is named beside it. It stays OWED if none does.

What is known before the count: the row's frame is a quarter turn, its cosine is `0`, the kept term at the row is `-3`
(`RowRead.keptTerm_rows`), and the reader's whole record at the four images is on, off, off, on (`NU_ROWS_KEPT1_RESULTS.md`).
No sign of `c(W_+-)` at the row has been computed.
