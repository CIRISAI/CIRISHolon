# S1X amendment 7, step 1: the referee (lanes C and D)

`SPEC_S1X_AMEND7.md` section 10, step 1: `ripples_c.rs`, `ripples_d.rs`, `walkc.rs`, `pinc.rs`, `pind.rs`, certified by XC0 (the
referee's half), XC2 and XD2, with plants XC-P3, XC-P4, XC-P5 and XD-P2. Rulings 1, 2 and 3 bind (`splitmix.rs` is ruling 2's
one SplitMix64; `ripples_c::red` is ruling 3's repeated reduction). Every build and run through grace-sched, low priority:
`build_step1.sh` (`--peak 4`, 72 s, memory peak 1.22 GB), `run_step1.sh none` with `NOBUILD=1` (`--peak 1`, 3 s),
`plants_step1.sh` (`--peak 4`). Logs: `build.log`, `gates_none.log`, `plants.log`, `plant_<P>.log`.

## The gates (`gates_none.log`)

- XC0 (referee half): `ln_fdlibm` against Rust's `ln` on 8,201 points, 0 ulp on 7,861 and 1 ulp on 340, worst 1. GREEN.
- XC2 (T): the cascade against the tree in bits, lengths 1 to 3,000, 4,097, 110,592 and 2^20, 0 differ; the tree against
  `exact_sum` within `(gamma_h + u) sum |a_i|`, worst ratio 0.029. GREEN.
- XC2 (J): Jacobi against `cell.rs`'s `eig_herm` on 147 chain matrices up to `n = 128`, largest difference `3.442e-15`, largest
  difference over the bar `4.371e-5`. GREEN.
- XC2 (F): `fft3_cube` at `N = 27` against the direct sum `8.999e-16` relative, the round trip `2.665e-15` (bar `1e-13`). GREEN.
- XC2 (W): the five windows' continuum and lattice forms printed side by side at `b = 9`, `k = 0.05`, along `(1,0,0)` and
  `(1,1,1)/sqrt 3`.
- XC2 (M): `ripples_c`'s beat, `omega_of` and `eig_plus` against `walkx` in kernel mode, 4,096 momenta on 2 carriers, 0 differ.
  GREEN.
- XD2: `KTAB` (rule 0) against the exact build, IEEE equality, 0 differ; `KBLD` equals `KTAB` in bits; every frame 18 slots,
  14 nonzero, the four at `(+-1, 0, +-1)` vanishing; `sum A A^dagger = I` and `sum A^dagger A = I` exactly on every frame; the
  turn clause on 54 slots exactly; rule 1 is the mover. GREEN.
- holon-unify's `splitmix::published_vector` (`at(0, 1) = 0xE220A8397B1DCDAF`): passed.

Pins (kernel mode): `pinsc.json` sha256 `306213934a820b357439acdb58d7df5f8cb9f21be1b8c467c4ebd3f7ae777544`, `pinsd.json`
sha256 `38f27f931caf205010f588208a8834626e9fe543f4c434adca08e43eda0e06dc`.

## The plants (`plants.log`)

- XC-P3 (`Lg1` moved `1e-12` relative): XC0 RED (worst 61 ulp; 2,350 points above 2 ulp). Caught.
- XC-P5 (the transform's `c1` and `c2` exchanged): XC2 (F) RED (`1.478` relative against the direct sum). Caught.
- XD-P2 (`KTAB` with `P_1^+-` conjugated): XD2 RED (28 entries differ from the exact build; KBLD against KTAB RED; the turn
  clause 28 differ). Caught.
- XC-P4 (Jacobi's `A_kp` update with `e` in place of its conjugate): on the initial run (`f4430742`), the planted rotation gave
  NaN eigenvalues and `gatec_ref` panicked at `gatec_ref.rs:95` (`partial_cmp(..).unwrap()`, exit `101`) before XC2 (J) printed.
  Gate fix committed alone at `52f7c67f` (check finiteness first, sort with `f64::total_cmp`, count and print non-finite
  eigenvalues as RED rows; no bar or green result changed). Rerun through `grace-sched`: unplanted gates GREEN and line-for-line
  identical to `gates_none.log`, both pin SHA-256 digests unchanged; XC-P4 turns XC2 (J) RED (73 RED rows of 147, largest finite
  diff `7.024e-1`, largest diff/bar `1.275e10`, 1 non-finite eigenvalue at `L=144 R=64 axis=0 state=2 rule=0 drop=-1 (72,3)`
  sweeps 64; `XC2 RED`, exit `1`). Caught. XC-P3 (`XC0 RED`), XC-P5 (`XC2 RED`) and XD-P2 (`XD2 RED`) rerun on the fixed gate
  all convict with the same numbers.

Step 1's outcome: **CERTIFIED.** Every gate GREEN on the unplanted referee (identical after `52f7c67f`), and all four plants
(XC-P3, XC-P4, XC-P5, XD-P2) caught by their gate's RED line.

## The binding reading of XC2 (T)'s bar

Amendment 7, section 8, verbatim: "**(T)** the tree against `exact_sum`, `|tree - exact| <= (gamma_h + u) sum |a_i|`,
`h = ceil(log2 n)`, `gamma_h = h u / (1 - h u)` (the tree's error bound plus the reference's one rounding)". The text does not
say how `sum |a_i|` is formed. The gate forms it as `exact_sum(|a_i|)`, correctly rounded, with no margin, before any run; this is
the binding reading (the research lead's word, 2026-12-08).

## Where the referee departs from the letter (each read by a gate)

- The `Tx` trait carries the four transcendentals only; the frame, the beat and `eig_plus` are written in `ripples_c` with
  `walkx`'s arithmetic, and XC2 (M) checks them in bits against `walkx`.
- `sc_int` reduces a signed `n` in full (`n mod N` taken non-negative first).
- fn 3 packs `I15 = b + 32 skip0 + 64 block`; fn 5 takes the `dzero` flags; fn 9 takes the axis at `I4` (a no-op, the grid is a
  product) and `L` at `I0`; fns 8 and 9 take `L` at `I0` (the pins use `L = 81`).
- Lane C's slot scratch sits at `HEADC + 0xC00 .. 0xF80`, lane D's at `HEADD + 0xC00 .. 0xD80`. A device record of 512 bytes does
  not fit the 0x1000-byte slot of section 5 beside them; step 3 places it (no output bit depends on the address).

## What step 1 found that moved the text

The float reduction left `|r| >= 64` at `y` above about `4.5e17`, so 874,031 of G-WIN's 1,280,000 W-SHARP ladder records refused;
ruling 3 (`ca0abd68`) repeats the reduction while `|r| >= 64`, and lane D's unreduced lattice sine became a domain line with two
edge pins. The kernel's SplitMix seed constant was wrong in the uncommitted WAT; ruling 2 (`61876a47`) bound the shared fragment.
