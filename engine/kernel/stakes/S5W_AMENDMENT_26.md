## Amendment 26, S5w before its first build: the fold, the generator's record, the bank, the placement and the counts (2026-12-23)

**The word.** The research lead's, 2026-12-22: "Update campaigns and push everything, then proceed please, go
autonomous from here, should be viable and a short path to the water cube on the walk"; and 2026-12-23: "Yes
resume, then stake the coarse clock with heat and phase after the cube placement stake is done/built/read and
reflecting as such in the tooling on main." This amendment is the session's under those words. Its stake is
`engine/SCAFFOLD.md` §15.8; the two are committed alone, before any S5w line of the referee, the pins or the
kernel exists.

**What was seen** before it: `S5M_RESULTS.md`, `pins5m.json` (the counts of coarse molecules and of live
elements a frame, the reach) and the text of `src_s5/99_water5.wat` (the minimum image, the box, the hand-over,
the close, the pair kinds, the hops, the frame's exports, the marks). No S5w gate, pin, referee line or kernel
line has run, and no scratch read was taken.

1. **A third module from the same text.** `kernel_s5w.wasm` is `src_s5w/00_memory.wat`, `src_s5/99_water5.wat`,
   `src_s5/9a_table5.wat`, `src_s5/9b_table5b.wat` and `src_s5w/9c_walk5.wat`, built by `build_s5w.sh` as
   `build_s5m.sh` builds the mesh module. `99_water5.wat` and the tables are not changed. The memory fragment,
   hand-written: memory `558 558`; `$HEAD0`, `$LEDGER` and the tables where S5 has them; `N_MAX` 1440,
   `SITE_BYTES` 103680, `MOL_BYTES` 46080, `CELLS_MAX` 324, `ELEM_BYTES` 10368, `CAND_BYTES` 69120, `IDX_BYTES`
   5760, `MARK_BYTES` 302848; `$R5` 0x1E90000, `$V5` 0x1EAA000, `$F5` 0x1EC4000, `$RELV5` 0x1EDE000, `$VB5`
   0x1EF8000 (0x1A000 each), `$MOL5` 0x1F12000, `$ELEM5` 0x1F1E000, `$CAND5` 0x1F21000, `$ORDER5` 0x1F32000,
   `$ROW5` 0x1F34000, `$DEG5` 0x1F35000, `$MTYPE5` 0x1F37000, `$SCR5` 0x1F39000, `$MARKS5` 0x1F3A000; and the
   walk's four regions, `$WALK5` 0x1F84000 (its header and tables, 8,192 bytes), `$GEN5` 0x1F86000 (1,296 rows
   of 320 bytes), `$NEXT5` 0x1FEC000 (1,440 rows of 320 bytes), `$BANK5` 0x205D000 (256 records of 10,288
   bytes), ending at 0x22E0000. A *row* is a molecule's `R5` (72 bytes), `V5`, `RELV5`, `F5` and its `MOL5`
   record (32 bytes), in that order. With no walk begun every export of `99_water5.wat` does on this module
   what it does on the mesh module, to the bit.

2. **The header.** `walk5`, i32 at 932, the four bytes between `rule5` and `guard5`: 0, and 1 once a walk is
   begun. `m_boot` and every init zero it with the rest of the header. Every other value the walk holds is in
   `$WALK5`: the focus, three i64; `gen_closes`, i64; `cz`, f64; the walk's totals `walk_work` and three
   `walk_jg`, f64; `legs`, `cap`, the bank's count, `wrefusals` and `why`, i32; the table `G_3` to `G_27`, two
   i64 each; the record's first row and count for each of 81 columns and its count for each of 324 cells; and
   the placement's scratch. `m_walk_begin` sets all of it but `wrefusals` and `why`, which nothing sets back: they
   count from the module's instantiation.

3. **Addresses, homes and columns.** `E = side5 / 9.0`. A stack's address is `(X, Y, Z)`, three i64. The cube
   is `0 ≤ X, Y < 3^26` and `0 ≤ Z < 3^25`; its *interior* is `4 ≤ X, Y ≤ 3^26 − 5` and `0 ≤ Z ≤ 3^25 − 1`. A
   molecule's *home* is its element's cell, `grp`, when `grp ≥ 0`, and its own `cell` when it is in no
   element. Its *column* is `c = home mod 81`, which is `9·iy + ix` of that cell. Under the focus
   `(FX, FY, FZ)` the column `c` holds the stack `(FX + d(c mod 9, FX), FY + d(c div 9, FY), FZ)` with
   `d(a, F) = ((a − (F mod 9) + 13) mod 9) − 4`, an offset from −4 to 4. A column *changes* at a placement
   when its stack under the new focus is not its stack under the old.

4. **The order.** The window *in order* is its molecules by column ascending, a column's molecules in the
   order they had in memory. Putting the window in order moves each molecule's row; `MOL5`'s `next` and
   `ELEM5` are rebuilt from `grp` (item 7 c); `DEG5` is zeroed whole; `VB5`, `CAND5`, `ORDER5`, `MTYPE5` and
   the marks are not moved (the fold carries type 0 alone and no allocator state; the step rewrites `VB5` and a
   frame the marks).

5. **`m_walk_begin(X, Y, Z) → i32`** (export). Refused with code 1 unless `scene5 = 6`, `n5 = 1296`,
   `rule5 = 3`, `guard5 > 0.0`, `framed5 = 0`, `steps5 = 0` and `walk5 = 0`; with code 3 unless the address is
   in the interior. A refusal here and in every `m_walk_*` function returns −1 (`m_walk_count`: 0), adds 1 to
   `wrefusals`, stores the code in `why` and changes nothing else. Otherwise, in this order: `m_frame(3)`,
   unframed, at whose third close the cells bear their elements; `m_set_frame(0.0, 0.0, 1.0e6, side5 / 12.0)`
   and `m_frame(1)`, at whose first step every element is handed up whole and every molecule in no element
   alone, after which every molecule is coarse, `steps5 = 32` and `closes5 = 4`; the window is put in order;
   the record: `$GEN5` takes the 1,296 rows as they stand, with each column's first row and count and each
   cell's count of homes, and `gen_closes ← closes5`; `cz ←` the sum of the record's oxygens' z, left to
   right from 0.0, over 1296.0; the focus; `G_3 ← 3888` and `G_(L+1) ← 27·G_L` to `G_27`, each product three
   triplings in two unsigned words with carry; the bank empty and `cap ← 256`; `legs ← 0`, the walk's totals
   0.0; `work5 ← 0.0`, the three `jg5` 0.0, `epot5 ← 0.0`, `ledger_count ← 0`; `walk5 ← 1`. Returns 1.

6. **The frame on the fold.** `m_walk_look(ox, oy, cz, half) → i32` (export): refused with code 1 unless
   `walk5 = 1`, and with code 8 unless `0.0 ≤ ox < E`, `0.0 ≤ oy < E` and `0.0 < half ≤ side5 / 12.0` each hold
   (a NaN holds none); otherwise `m_set_frame((rx·E) + ox, (ry·E) + oy, cz, half)` with `rx`, `ry` the focus's
   `X mod 9`, `Y mod 9` as f64, and 0. `m_walk_away() → i32` (export): refused with code 1 unless `walk5 = 1`;
   otherwise `fcz ← 1.0e6` and 0. `m_set_frame` itself stays an export; a frame it sets outside the focus's
   stack is the caller's breach and no gate reads one.

7. **`m_walk_place(X, Y, Z) → i32`** (export). Refused, by the first that applies: code 1 unless `walk5 = 1`;
   code 2 unless `steps5 = 8·closes5`; code 3 unless the address is in the interior; code 4 if a changing
   column holds a molecule with `coarse = 0`, `cprev = 0` or `DEG5 ≠ 0`; code 6 if a changing column holds
   more than 32 molecules; code 5 if the changing columns that are not their generated form number more than
   `cap` less the bank's count; code 7 if the new window would hold more than `N_MAX` molecules. A column is
   *its generated form* when it holds as many molecules as the record's column and, for each `k`, its `k`-th
   molecule's `R5`, `V5` and `RELV5` are the record's `k`-th row's by bits, its `grp` and its `cell` are the
   row's, and its `dwell` is `min(255, d + (closes5 − gen_closes))` with `d` the row's. Otherwise:
   (a) columns ascending, each changing column not its generated form is written to the bank's lowest free
   record under its old stack's address: `X`, `Y`, `Z` (i64 at 0, 8, 16), `n` (i32 at 24), in use (i32 at 28),
   `closes5` (i64 at 32), and from 48 its molecules' rows in the window's order.
   (b) the new window is built in `$NEXT5`, columns ascending: a column that does not change gives its
   molecules' rows as they stand, in order; a changing column gives the rows of the bank's record of its new
   stack, which is then freed, or with no such record the generator's rows of that column. An arriving row's
   `MOL5` is `coarse` 1, `cprev` 1, `grp` and `cell` the row's, `ins` 0, `afine` 0, `next` 0 and `dwell`
   `min(255, d + (closes5 − c))`, `d` the row's and `c` the record's `closes` or `gen_closes`.
   (c) `$NEXT5` is copied over `R5`, `V5`, `RELV5`, `F5` and `MOL5`; `n5` is its count; `ELEM5` is zeroed and
   rebuilt, molecules ascending: a molecule with `grp = g ≥ 0` makes row `g` alive, adds 1 to its count, is its
   `first` if the row was not alive, and otherwise is linked from the member before it (`next` of that member
   one more than this molecule's index); every `next` not so written is 0; `live5` is the rows alive; `DEG5` is
   zeroed whole.
   (d) the leg closes: `walk_work ← walk_work + work5`; each `walk_jg ← walk_jg + jg5`; `legs + 1`;
   `work5 ← 0.0`, the three `jg5 ← 0.0`, `epot5 ← 0.0`.
   (e) the focus is the new address. Returns the number of changing columns.

8. **The bank.** 256 records; `cap`, the number of them open to a placement, is 256 after `m_walk_begin`.
   `m_walk_cap(k) → i32` (export): refused with code 1 unless `walk5 = 1` and with code 9 unless
   `1 ≤ k ≤ 256` and `k` is at least the bank's count; otherwise `cap ← k` and 0. A record holds at most 32
   molecules. The bank holds no stack that is in the window.

9. **The counts.** Levels: 1 a cell; 2 a slab, the stacks `(3i + sx, 3j + sy, k)`, `sx, sy` 0 to 2; a
   composite of level `L` from 2 to 27 has the index `(X div 3^(L−1), Y div 3^(L−1), Z div 3^(L−2))` of its
   stacks; level 27 is the cube. `m_walk_count(L, j, w) → i64` (export): refused with code 1 unless
   `walk5 = 1`, and with code 9 unless `w` is 0 or 1 and (`L = 1` and `0 ≤ j < 36`) or (`2 ≤ L ≤ 26` and
   `0 ≤ j < 27`) or (`L = 27` and `j = 0`). `L = 1`: cell `j = (iz·3 + sy)·3 + sx` of the focus's slab, the
   number of the window's molecules whose home is the cell `(iz·9 + b)·9 + a`, with `(a, b)` the column of the
   slab's stack `(sx, sy)`. `2 ≤ L ≤ 26`: child `j = (jz·3 + jy)·3 + jx` of the focus's ancestor at level
   `L + 1`, the composite of level `L` with index `(3·ax + jx, 3·ay + jy, 3·az + jz)`, `a` that ancestor's
   index. `L = 27`: the cube. A composite's count is `gen + Σ (n − g)` over the bank's records and the
   window's 81 columns whose stack is inside it: `n` a record's members or a column's molecules now, `g` the
   record's count of that column, `gen` `G_L` for `L ≥ 3` and for `L = 2` the record's counts of the slab's
   nine columns added. The sum is two unsigned 64-bit words with carry and borrow; `w = 0` gives the low
   word and `w = 1` the high.

10. **The readings** (exports). `m_walk_digest() → i64`: FNV-1a 64 over, molecule by molecule below `n5`, its
    72 bytes of `R5`, of `V5`, of `RELV5`, of `F5` and its `coarse`, `cprev`, `grp`, `cell` and `dwell` (five
    i32). `m_walk_bank() → i32`: the records in use. `m_walk_bank_digest() → i64`: the sum, wrapping, over the
    records in use of FNV-1a 64 over the record's `X`, `Y`, `Z` and `n` and, member by member, the row's first
    288 bytes, its `grp`, its `cell` and `min(255, dwell + (closes5 − closes))` as i32. `m_walk_touched() →
    i32`: the window's columns that are not their generated form. `m_walk_span(k) → f64`, `k` 0 for x and 1
    for y: over the molecules with `coarse = 0` or `DEG5 ≠ 0`, `p = (d·E) + (u − (a·E))` with `u` the oxygen's
    coordinate on that axis folded as `$m_close` folds it, `u = o − (side5·floor(o / side5))`, `a` the index
    `$m_close` takes from it, `trunc(u / E)` held to 0 to 8, and `d = d(a, F)` of item 3 on that axis; the
    result is the greatest `p` less the least, 0.0 with no such molecule, and 0.0 for any other `k`.
    `m_walk_addr(c) → i64`: the focus's `X`, `Y`, `Z` for `c` = 0, 1, 2, and 0 for any other. `m_walk_legs() →
    i32`. `m_walk_work() → f64`. `m_walk_ground(c) → f64`: `walk_jg` for `c` = 0, 1, 2, and 0.0 for any other.
    `m_walk_cz() → f64`. `m_walk_refusals() → i32`: `wrefusals`. `m_walk_why() → i32`: the last refusal's
    code, 0 with none. Each but `m_walk_digest`, `m_walk_refusals` and `m_walk_why` returns 0 (0.0) with no
    walk begun and changes nothing.

11. **The scripts.** Each script runs on a module instantiated for it. Every script but `refuse` begins
    `m_boot; m_init_m(6, fnv1); m_set_rule(3); m_set_guard(side5 / 9.0); m_walk_begin(A)` and then reads
    `E = m_side() / 9.0`, `cz = m_walk_cz()` and `half = m_side() / 12.0`. A *look at* `(u, v)`, integers from
    0 to 1023, is `m_walk_look((u / 1024.0)·E, (v / 1024.0)·E, cz, half)`. A *frame* is `m_frame(1)`, the
    records of item 12 and `m_drain`. Addresses: `A0 = (4, 4, 0)`; `A1 = (13, 4, 0)`; `A0z = (4, 4, 1)`;
    `A4 = (4 + 9·2^32, 4, 0)`; `A2 = (3^25 + 4, 3^25 + 4, 423,644,304,721)`;
    `A3 = (3^26 − 5, 3^26 − 5, 3^25 − 1)`; `A3w = (3^26 − 14, 3^26 − 5, 3^25 − 1)`; `E0 = (8, 4, 0)`;
    `E2 = (3^25 − 1, 4, 0)`.
    - `home(A)`, at `A0`, `A1`, `A2`, `A3`: a look at (512, 512); 64 frames.
    - `walk(A)`, at `A0`, `A2`, `A3w`: for `h` = 1 to 512, `u = 512 + 6·(h − 1)`; when `u div 1024` is above
      its value at the frame before, `m_walk_place(A + (u div 1024, 0, 0))`; a look at (`u mod 1024`, 512); a
      frame. The placements fall before frames 87, 257 and 428.
    - `cross(A)`, at `A0`, `A2`: for `h` = 1 to 64, `u = 928 + 12·(h − 1)` and `v = 784 + 12·(h − 1)`; a
      placement by one stack in x when `u div 1024` rises (before frame 9) and by one in y when `v div 1024`
      rises (before frame 21); a look at (`u mod 1024`, `v mod 1024`); a frame.
    - `hop(A, B)`, at `(A0, A1)`, `(A0, A0z)`, `(A0, A4)`, `(A0, A3)`, `(A3, A0)`, `(A0, A0 + (3, 0, 0))`,
      `(A2, A2 + (3, 0, 0))`: a look at (512, 512); 24 frames; `m_walk_away`; a frame; `m_walk_place(B)`; a look
      at (512, 512); 16 frames; `m_walk_away`; a frame; `m_walk_place(A)`; a look at (512, 512); 24 frames.
    - `stay(A)`, at `A0`, `A3`: `hop(A, A)` without its second look: the frame stays away through the 16
      frames.
    - `edge(A)`, at `E0`, `E2`: a look at (942, 512); the counts; 128 frames, the counts after each eighth.
    - `refuse`: `m_boot`; `m_walk_begin(A0)` (−1, why 1); `m_init_m(6, fnv1)`; `m_walk_begin(A0)` (−1, 1);
      `m_set_rule(3)`; `m_walk_begin(A0)` (−1, 1); `m_set_guard(side5 / 9.0)`; `m_walk_begin` at `(3, 4, 0)`,
      `(3^26 − 4, 4, 0)`, `(4, 4, 3^25)` and `(4, 4, −1)` (each −1, 3); `m_walk_place(A0)` (−1, 1);
      `m_walk_look(0.5·E, 0.5·E, 0.0, half)` (−1, 1); `m_walk_away` (−1, 1); `m_walk_count(2, 0, 0)` (0, 1);
      `m_walk_cap(8)` (−1, 1); `m_walk_begin(A0)` (1); `m_walk_begin(A0)` (−1, 1); `m_walk_place(3, 4, 0)`
      (−1, 3); `m_walk_look(E, 0.5·E, cz, half)` (−1, 8); `m_walk_look(−1.0e-9, 0.5·E, cz, half)` (−1, 8);
      `m_walk_look(0.5·E, 0.5·E, cz, 1.0000001·half)` (−1, 8); `m_walk_look(NaN, 0.5·E, cz, half)` (−1, 8);
      `m_walk_count(0, 0, 0)`, `(1, 36, 0)`, `(2, 27, 0)`, `(27, 1, 0)`, `(28, 0, 0)` and `(2, 0, 2)` (each
      0, 9); `m_walk_cap(0)` and `m_walk_cap(257)` (each −1, 9); a look at (512, 512) (0); 4 frames;
      `m_walk_place(A1)` (−1, 4); `m_walk_place(A0)` (0: no column changes, so no column is tested);
      `m_advance(1)`; `m_walk_place(A0)` (−1, 2). Then, on the same module, the beginning of every other
      script with `A0`; `m_walk_cap(1)` (0); a look at (512, 512); 24 frames; `m_walk_away`; a frame;
      `m_walk_place(A1)` (−1, 5); `m_walk_cap(256)` (0); `m_walk_place(A1)` (81). `m_walk_refusals` reads 28
      before the second beginning, each refusal having added one, and 29 after the last call. After each
      call: its return, `m_walk_why`, `m_walk_refusals`, `m_walk_digest`.

12. **The records.** After each frame: `m_state_digest`, `m_walk_digest`, `m_marks_digest`, `m_work`, the
    three `m_ground`, `m_e_kin`, `m_e_pot`, `m_n`, `m_live`, `m_fine`, `m_skip`, `m_transitions`,
    `m_refusals`, `m_across`, `m_walk_span(0)`, `m_walk_span(1)`, `m_walk_touched`, and the drained rows' count
    and FNV-1a. After
    each placement: its return, `m_n`, `m_walk_bank`, `m_walk_bank_digest`, `m_walk_touched`, `m_walk_digest`,
    `m_walk_legs`, `m_walk_work` and the three `m_walk_ground`. At a script's end, and where `edge` says: the
    counts, which are every `m_walk_count(L, j, w)` of item 9 in the order `L`, `j`, `w`. The three addresses
    by `m_walk_addr` after `m_walk_begin` and after each placement. `m_fine`, `m_skip`, `m_transitions`,
    `m_refusals` and `m_across` are compared across scripts (W3, W4) by their change over a frame.

13. **The referee.** `Mirror` gains the walk as items 3 to 10 give it, with the cube held whole in place of
    the bank: a map from an address to a stack's rows and the `closes5` at which it left, entered for every
    stack that leaves the window; a stack is handed back from that map, and is the record's rows only at its
    first arrival. The test of the generated form serves the refusals of item 7 and the readings
    `m_walk_touched`, `m_walk_bank` and `m_walk_bank_digest` (the stacks outside the window that are not their
    generated form) and nothing else. `examples/pin5w.rs` writes `kernel/pins5w.json`;
    `tests/kernel5w_ref.rs` is W0. The referee's readings: `r` of §15.8, over every framed pass of a script;
    the sites coarse before and after a step that moved (0); inside a leg, the returned pairs whose `u_in` is
    not `u_out` by bits (0); the pair records are emptied at a placement.
    *W0 (b).* The second run is a plain `Mirror` on scene 6: `m_boot; m_init_m(6, fnv1); m_set_rule(3);
    m_set_guard(side5 / 9.0); m_frame(3); m_set_frame(0.0, 0.0, 1.0e6, side5 / 12.0); m_frame(1)`, and then
    for each look of the fold's script `m_set_frame` with the four values the fold's `m_walk_look` hands it,
    for each `m_walk_away` `fcz ← 1.0e6`, a frame for a frame, and nothing for a placement. For `edge(E0)` the
    second run's looks are `3·E` less in x. A molecule is named by its copy and row of scene 6 at the scene's
    start, `(t, q)`; the referee carries the name through every order and placement, an arriving generated
    row taking its record row's. The fold's molecule `(t, q)` that has stood in the window since the walk
    began is paired with the second run's `(t, q)`, and for `edge(E0)` with the copy one slab back in x. The
    distance is between the two oxygens, x and y by the minimum image on `side5` (the fold's x less `3·E` for
    `edge(E0)`), z as it stands. *A look at a new place* is a script's first look and, in a `hop`, each look
    after a placement. At such a look the set is the second run's molecules with every site inside the box;
    at a compared frame the set is the last such look's. The floor's run is the second run with, for each
    look at a new place, the oxygen of the lowest molecule of its set (taken on the second run) moved
    `1e-10` Å in x before the script's first look. *W0 (c)* is the fold's run with 0.01 Å added to the x of
    every site of every arriving generated row.

14. **The cost's programs (W10).** `step_time5w.mjs`: `home(A3)`'s calls on `kernel_s5w.wasm` through frame
    48; the `m_frame(1)` of each of frames 17 to 48 is timed alone and the frame's records and `m_drain` are
    not; the 32 times summed, over 256. The record's number is `examples/step_time5m.rs`, unchanged.
    `gate5w.mjs` runs the two in turn, each in a process of its own, the kernel's first, five times; W10 is a
    HIT when the median of the kernel's five is under the median of the record's five. REPORTED: the ten
    numbers, the medians and their quotient; `home(A0)`'s number by the same program; each placement of
    `walk(A0)` and of `hop(A0, A1)` timed alone in one process, the least and the median of five processes;
    the module's bytes.

15. **What a placement does not carry.** `wander5`, `mom_peak5`, `asum5`, `bsum5`, `l0_5` and `p0` are not
    set by a placement: `m_wander`, `m_mom_peak`, `m_mom_bound` and `m_energy` are not read on the fold.
    `m_alloc` and `m_use_alloc` are not read on the fold. `m_e_pot` reads 0.0 between a placement and the
    next step. Codes 6 and 7 are reached by no script: a stack holds 16 molecules on the mean and the window
    1,296.
