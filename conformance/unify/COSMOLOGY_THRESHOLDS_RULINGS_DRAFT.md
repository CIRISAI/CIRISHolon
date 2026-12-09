# Cosmology's two thresholds: rulings for the research lead (draft, 2026-12-09)

Nothing here is ruled. `STEELMAN.md` owes two numbers before the next survey release: public question 2 ("the number
at which the frame counts as ruled out", for dark energy), and what "two independent combinations of data" means in
the neutrino clause. Each item below gives the clause as it stands, the choices, and what each choice says of the
data published today. The figures are from the sources listed at the end, read on 2026-12-09; three of them are
from 2025 and one identifier could not be confirmed.

## What the frame says, with nothing added

`w = -1`; the organised portion of dark energy is `1e-4` to `1e-11.8` of the whole (`TIERS.md`, "Two portions"), so
growth is the standard one; the neutrino sum is `61.37` meV, alive from `60.6` to `62.1`. A fit that assumes a fixed
dark energy and standard growth therefore applies to the frame as it stands.

## Ruling 1: the neutrino sum

**The clause** (`STEELMAN.md`, "What would end the frame"): "a measured sum outside `60.6` to `62.1` meV, an upper
bound below `60.6` meV in two independent combinations of data ... ends the join."

**Published upper bounds at 95 %, fixed dark energy:**

| bound | data | statistic |
|---|---|---|
| `53` meV | DESI's second-release distances, Planck PR4, CMB lensing | frequentist |
| `53.7` meV | DESI Lyman-alpha, a combined CMB set, DESI distances | Bayesian |
| `59.2` meV | the bound already listed in the steelman | |
| `64` meV | DESI's second-release distances, CMB | Bayesian, the collaboration's own |
| `77` meV | DESI's second-release distances, ACT's sixth release | Bayesian |

With the measured gaps and a massless lightest neutrino the sum cannot be below `58.75` meV, for any theory.

**To rule:**

- **1a. What makes two combinations independent.**
  (i) No shared distance survey and no shared CMB data. Today: every bound below `60.6` uses DESI's distances, so
  the clause is not met.
  (ii) A different data set on at least one side. Today: `53` and `53.7` differ in their CMB data and one adds
  Lyman-alpha, so the clause is met and the join ends.
- **1b. Which statistic counts.** The collaboration's Bayesian bound (`64`), which keeps the frame alive, or a
  frequentist bound (`53`), which does not.
- **1c. A bound below the floor.** Whether a bound under `58.75` meV, which no theory with the measured gaps can
  meet, counts against the frame alone or is set aside as pressure on every column until its cause is known.

## Ruling 2: dark energy that changes

**The clause:** "The frame has `w = -1`. An evolving `w` established in two independent combinations ends it."

**Published preference for a changing `w` over `w = -1`:** `3.1` sigma from DESI's second-release distances with the
CMB; `2.8`, `3.8` and `4.2` sigma with each of three supernova samples added; no combination above `4.2`. Independent
re-analyses read `1.1` to `2.3` sigma and trace part of the preference to one supernova sample's nearest objects.

**To rule:**

- **2a. The number.** The preference, in sigma, at which "established" is met: for example 5 sigma in each of two
  combinations.
- **2b. Independence.** As 1a. Today every figure above uses DESI's distances.
- **2c. Whose figure.** The collaboration's own, or the lower of it and a published re-analysis.

## What the frame cannot use

Letting dark energy vary relaxes the neutrino bound to `160` meV. The frame holds `w = -1`, so that relaxation is not
available to it. The organised portion is 4 to 12 orders too small to change growth by the percent that would move
an apparent sum from `61` to `53` meV.

## A row for the table

`STEELMAN.md` lists "dark energy with `w = -1`" as shared with smooth theories and so not a test. A changing `w`
separates in one direction: a smooth theory can absorb it and the frame cannot. Whether it becomes a sixth row of
"Where the frame and a smooth universe disagree" is the research lead's.

## Sources

DESI DR2 Results II, arXiv:2503.14738; "Constraints on Neutrino Physics from DESI DR2 BAO and DR1 Full Shape",
arXiv:2503.14744; "Cosmological neutrino mass: a frequentist overview in light of DESI", arXiv:2507.12401; the DESI DR1
Lyman-alpha 1D power spectrum analysis, arXiv:2601.21432; "Evidence for evolving dark energy from DESI DR2 BAO and
Pantheon+, DES-Dovekie, and Union3", arXiv:2508.10514; JUNO's first oscillation result, arXiv:2511.14593, and its
later measurement, listed by the search as arXiv:2609.37895 (identifier not confirmed).
