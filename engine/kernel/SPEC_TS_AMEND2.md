# SPEC_TS amendment 2: device plant TP17 restaked on a word that reaches a returned bit

Status: committed 2026-12-14, alone, on the research lead's ruling of 2026-12-13/14 ("yes on all", on the tower review's
question R7: TS's device plant TP17 is replaced). It changes one plant and nothing else: no gate, bar, pin, kernel line,
translator row or outcome rule moves. Nothing is built or run under it in this commit.

## 0. What was already seen

- TP17 as built (`gate_ts/build_tsd.sh`, `--plant TP17`) adds one to the bits of `TAB_EXP4[45]` in the translated `.cuh`.
  Its comment calls that "the table's `j = 37`". The table's layout is eight constants, then two words per row `j`
  (`T`, then `Tlo`; `$a_exp` in `src/97_atom4.wat` reads `EXP4 + 64 + 16 j`). Index 45 is `Tlo` of row `j = 18`,
  `5.266e-17`, whose ulp is `7.7e-33`.
- `$a_exp` forms `y = T + ((T p) + Tlo)` with `T = 1.1024` for `j = 18`, so a move of `7.7e-33` lies far below half an ulp
  of the result (`1.1e-16`) and reaches no returned bit.
- TP17's read (`TS_RESULTS.md`, "The device plants' reads", grace-sched `105953-7a6de3`): TSG0e **missed**, 0 of 9,046,429
  arguments differing at every shape, twice. TS's letter is (c) on that miss (section 14), and ONE-READ-1 reads TS on the
  kernel `06805289f41893112783271144a4a70871bec4987170d4c1d6a8219a36e95a24`.
- This amendment is written after that read, and says so: it restakes a plant after its read, which is the research
  lead's to rule, and the ruling is made.

## 1. The plant, restaked

Section 10's row for TP17 is replaced by:

| plant | what it does | gate that must convict it | where it shows |
|---|---|---|---|
| TP17 | `TAB_EXP4[82]`, the `T` word of row `j = 37` (`8 + 2 x 37`), moved one ulp up in the device's table: its bits plus one, `T = 2^(37/128) = 1.2218460329727576` to the next double above | TSG0e | every argument whose `j` is `37` |

`build_tsd.sh`'s TP17 line changes only its index, `45` to `82`, and its comment to "the `T` word of row `j = 37`".

## 2. Why it reaches a returned bit, and its failing number

- Row 37's `T` lies in `[1, 2)`, where one ulp is `2^-52 = 2.220446e-16`. For every argument with `j = 37`, `|p| <=
  ln 2 / 256 = 0.0027`, so `y = T + ((T p) + Tlo)` lies in `[1, 2)`, in `T`'s binade.
- Adding one ulp to `T`, an exact operand of the last sum, moves the exact sum by `2^-52`, one ulp of `y`, and so moves
  the rounded `y` by exactly one ulp. The scaling by `2^e` is exact for every normal result.
- **The failing number:** every argument of TSG0e whose `j` is `37` and whose result is normal returns `y` one ulp
  above the kernel's. In TSG0e's sweep of `2^22` arguments over `[-64, 0]`, `j = ki and 127` cycles through all 128 rows,
  so about `2^22 / 128 = 32,768` arguments have `j = 37`; the sweep over `[-708, 0]` adds its share. TSG0e is EXACT:
  one differing argument turns it RED. The plant is convicted when TSG0e reads RED with at least one differing argument,
  every one of them at `j = 37`, at each of the three launch shapes, twice. The count is read when the plant is built.

## 3. What follows from it

- Section 14 is unchanged. The letter moves from (c) to (a) only if, with this TP17, every device gate reads green on the
  unplanted build and every device plant, TP14 to TP18 and TP25 to TP28, is caught.
- ONE-READ-1's rows on TS stand as read on the kernel; this amendment moves none of them.
- The build is the landing agent's, through the scheduler as section 14 states.
