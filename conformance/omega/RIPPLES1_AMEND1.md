# RIPPLES-1 amendment 1: the pivot's tier, from `1/k*`, and P-FACTOR derived from the beat

Committed alone, 2026-12-08, after RIPPLES-1's freeze (#313, `0eaaf168`) and before any instrument of RIPPLES-1 is
built or any read taken. It corrects one number of the record as RIPPLES-1 carried it, and every line that uses it,
and it moves P-FACTOR from the premises to what the beat derives.

## The correction

RIPPLES-1 set the pivot at the first frame to `k* = 2 pi a / 1.3e27` per cell. That reads the record's "wavelength
`1.3e27` Planck lengths" (`FIRST_HEAT2_RESULTS_PART2.md`) as a full wavelength, and holds it fixed in Planck lengths at
both cell widths. The record's number is `1/k*`, and it scales with the width. From `FIRST_HEAT3_STAKE.md`:

- `k*/T_g,0 = 5.2855e-27` (the number from H0);
- `T(1) = M_Pl / sqrt(2 h a)`, with `h = 25.1067`;
- `g*s` held from the first frame to decoupling.

So at the first frame:

- `1/k*` is `1.3407e27` Planck lengths at `a = 1` and `2.519e27` at `a = 3.53` **[arithmetic]**.
- In cells, that is `K1 = 1.3407e27` and `7.136e26`.

There are two corrections:

- the factor `2 pi`;
- the width: cells are `a` Planck lengths, and `T(1)` goes as `a^(-1/2)`.

RIPPLES-2's line H derived the corrected value. Its blind review checked it against the record (item S8: "RIPPLES-2 is
right on the record").

## The corrected numbers, line by line

| RIPPLES-1 line | quantity | was (`a = 1`, `a = 3.53`) | now (`a = 1`, `a = 3.53`) |
|---|---|---|---|
| 18, 254 | the pivot at the first frame | "wavelength `1.3e27` Planck lengths" | `1/k* = 1.34e27` Planck lengths (`a = 1`), `2.52e27` (`a = 3.53`) |
| 118-119, 411 | `k*` per cell | `4.83e-27`, `1.71e-26` | `7.459e-28`, `1.401e-27` |
| 119, 539 | `(k*)^3` | `1.13e-79`, `4.97e-78` | `4.15e-82`, `2.75e-81` |
| 123 | Pauli cap, count | `1.3e-81`, `5.6e-80` | `4.8e-84`, `3.1e-83` |
| 124 | Pauli cap, energy | `6.9e-75`, `1.3e-75` | `2.5e-77`, `7.2e-79` |
| 129, 741, 755 | "every row at most `1e-74`" | `1e-74` | holds; every row is now at most `2.5e-77` |
| 292 | the pivot's tier, integer | `55` (`3^55 = 1.7e26` cells) | `57` (`3^57 = 1.57e27` cells) |
| 295 | frame at which the unturned cone catches the pivot | `n ~ 1.7e54` | `4.49e53`, `1.27e53` (H0, `2 sqrt(n) - 1.46 = K1`) |
| 324, 692, 717 | the pivot's tier, `ln(1/k*) / ln 3` | `55.2`, `54.0` | `56.86`, `56.28` |
| 325, 425, 716, 739 | C6's transferred slope | `0` to `O(3^-54) = 2e-26` | `0` to `O(3^-56) = 1.9e-27` |
| 430-432 | `ln(1/k*)` | `60.59`, `59.33` ("sixty e-folds") | `62.46`, `61.83` |
| 434, 487 | `(k*)^2` | `2.3e-53` | `5.56e-55` (`a = 1`), `1.96e-54` (`a = 3.53`) |
| 442 | `s = -p / ln(1/(k* ell))` | `-0.0165 p`; `p = 2` gives `-0.033` | `-0.0160 p`; `p = 2` gives `-0.032` |

All entries are **[arithmetic]** on the record's numbers. With RIPPLES-2's constant, the forced bound on C6's
transferred slope is `4.7e-27` (`a = 1`) and `8.7e-27` (`a = 3.53`). Both sit at the same order as the corrected
`O(3^-56)`.

## No branch changes

Each line that uses the tier or `k*` was checked:

- **Line F, C0 to C3.** Every Pauli cap scales as `(k*)^3` and falls, by a factor of `3.7e-3` (`a = 1`) and `5.5e-4`
  (`a = 3.53`). NONE by the Pauli bound stands.
- **Line F, C6.** The transferred slope stays `0` to `1.9e-27`, far inside every edge (`0.50` for ZERO, and line F's
  HIT window). The prediction ZERO(C6) stands.
- **Line T.** T-GEOMETRIC and T-HARMONIC are decided on `|s_5|` against `|s_4| / 2`, which does not use the tier. If
  T-HARMONIC fires, its printed transfer `5 s_5 / j*` now divides by `56.86` and `56.28` instead of `55.2` and `54.0`.
  That scales the value by `0.971` and `0.959`, and the corrected divisors are the staked ones from this commit on.
  The transfer then feeds line F. Line F's branch for C6 changes only in one case: T-HARMONIC fires and its transfer
  lands within that factor of an edge (`0.50`, or line F's HIT window). The predicted branch, T-GEOMETRIC, is
  unchanged.
- **The horizon term `-0.016 p`.** Its value is arithmetic on the form, and `p` is read. No branch uses it.
- **Line R.** `A_1` depends on the window's shape alone. `g_4` is printed at `J - j* = 1` to `5`, relative to the
  pivot's tier. The lattice's `O((k*)^2)` falls to `5.6e-55`. No branch changes.
- **Line I.** C0's uncorrelated isocurvature carries `(k*)^3`, which falls. The thermal candidates and C6 do not use
  `k*`. I-ADIABATIC stands.
- **Line P and C4.** Line P reads Fourier slopes on the carrier. C4 is C4-OWED. Neither uses the pivot's tier.

## P-FACTOR = 3, derived from the beat

RIPPLES-1 (line 310) states P-FACTOR as a premise: the block factor `3`, "the smallest factor for which every
tier-frame of `3^j` frames is a whole number of beats". The derivation, on the spine:

1. **A tier that ends mid-beat reads the axes unequally.** One frame gives two axes two unit hops and the third one
   double hop (`frame_axes_differ`). Two frames give double hops to two axes and none to the third (`frame_turn`
   carries the double hop one axis on). A whole beat gives every axis four unit hops and one double hop
   (`beat_axes_alike`), six half-cells on every axis (`span_beat`), and turning the axes carries it to itself up to
   where it starts (`beat_turn`).
2. **So an isotropic tier needs a whole number of beats.** C6's tier `j` runs `f^j` frames for a block factor `f`
   (`cone_frames`: `f^j` frames over `f^j` cells is one tier-frame over one tier-cell). That is a whole number of
   beats for every `j >= 1` exactly when `3` divides `f`. The factor is `3`, `6`, `9`, and so on, and `3` is the
   smallest.
3. **The sky decides among them.**
   - For `|W|^2 = exp(-x^beta)`, `A_1 = 2 |Gamma((3 + i omega)/beta)| / Gamma(3/beta)` at `s = 0`.
   - It falls strictly as `omega` rises, for every `beta > 0`. The reason is
     `|Gamma(x + i y)|^2 = Gamma(x)^2 prod_(n >= 0) (1 + y^2/(x + n)^2)^(-1)`.
   - W-SHARP's quadrature is also monotone on `1 <= omega <= 5.72` **[arithmetic]**.
   - A larger factor gives a smaller `omega = 2 pi / ln f`, and so a larger ripple.

| factor | `omega` | `log10 omega` | Fig. 28, 95 % top | W-SHARP | W-GAUSS | W-POISSON | W-ROOT |
|---|---|---|---|---|---|---|---|
| `3` | `5.719` | `0.757` | `0.0034` | `0.281` | `0.184` | `0.0265` | `5.3e-4`, ALLOWED |
| `6` | `3.507` | `0.545` | `0.0029` | `0.481` | `0.657` | `0.280` | `0.0498`, `17` times over |
| `9` | `2.860` | `0.456` | `0.0037` | `0.572` | `0.907` | `0.502` | `0.151`, `41` times over |

The factor-`6` column is read from Fig. 28's left panel. It is the same 600 dpi raster and the same calibration that
gives RIPPLES-1's `0.0034` and `0.0037`. One pixel is `6.3e-5`. The top falls steeply there: from `0.0031` to `0.0027`
across one pixel either side. Read column by column, every multiple of `3` from `6` to `534` is excluded for every
staked window, and factor `6` is the closest **[arithmetic]**. These are the factors whose `omega` lies in Planck's
prior, `omega >= 1`. A factor above `535` puts its period outside that prior. Its read against the spectrum's shape
over the observed range is owed.

**The finding: the beat forces the factor into the multiples of `3`; `3` is the smallest; the sky's log-oscillation
bound allows only `3`, with a window as broad as W-ROOT.** P-FACTOR leaves C6's premise list and becomes a result,
derived from the beat with the witnesses above. The P-FACTOR `9` column of line R stays as printed, a read of a
factor the beat allows and the sky excludes.

This changes no branch. Line R's verdicts are the same at both factors. Line F's ZERO(C6) now stands under P-LADDER,
P-DELTA-N and P-PRICE, with the factor derived. RIPPLES-2 derives the same `3` a second way, from the frame's three
digit values per axis (`span_frame`).

## What was already seen

- RIPPLES-2's draft and line H: the pivot in cells, the turned reach, `K1`.
- RIPPLES-2's blind review (item S8).
- Fig. 28's left panel as RIPPLES-1's review rastered it, read again at `log10 omega = 0.545` and across the factor
  scan.
- The record lines cited above.

No read of RIPPLES-1 has been taken, and no instrument of RIPPLES-1 has been built.

witness: frame_axes_differ (one frame reads the three axes unequally); beat_axes_alike, span_beat, beat_turn (a whole beat reads them alike, 6 half-cells each); the pivot-tier correction is arithmetic on the record's `1/k*` and carries witness none (no Lean statement names the pivot).
misfits: M-VOLUME-SCALE (the word lattice here names the walk's own cells at the pivot's tier, where the correction is `O((k*)^2) = 5.6e-55`; no grid is chosen against a coupling, so the misfit's scaling rule has nothing to bind); M-SPINE-UNREAD (the derivation of the factor reads the spine's step 2 first).
