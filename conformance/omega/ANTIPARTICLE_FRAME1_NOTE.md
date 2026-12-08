# ANTIPARTICLE-FRAME-1: the antilepton takes the other order (campaign 138)

2026-12-07. A derivation, checked in Lean (`lean/CIRISHolon/Locks.lean`, section 6: `frame_reversed`,
`inv_conj_reverses`, `antiparticle_frame`; checked alone with `lake env lean`, zero errors, no `sorry`) and
numerically on a finite system with an explicit bath (`antiparticle_frame1/cpt_frame.mjs`, output `cpt_frame.txt`).

## The statement

A frame is a travel `F` then a read. A read that damps the system is, underneath, a reversible joint step `U` of the
system and a bath `B` in a state `sigma_B`, with the bath then traced: `R(rho) = Tr_B[U (rho x sigma_B) U^+]`. The
lepton's frame on the system is `R . F`.

An antiparticle moving forward in time is the particle moving backward, conjugated (Feynman and Stueckelberg): the
antiunitary `Theta` of CPT applied to the inverse of the step. For one frame, `W = U (F x 1)`, that is
`Theta W^{-1} Theta^{-1}`.

**Theorem.** If each step's generator is CPT-invariant (`Theta exp(-i H t) Theta^{-1} = exp(+i H t)`, for the travel's
and for the read's generator) and the bath's state is (`Theta sigma_B Theta^{-1} = sigma_B`, as a thermal state of a
CPT-invariant bath is), then
- `Theta W^{-1} Theta^{-1} = (F x 1) U`: the antiparticle's frame is **the read, then the travel**, with **the same
  read `U`**, not its inverse;
- on the system, the antilepton's frame is `F . R`, with the same damping `R`.

**Proof.** `X -> Theta X^{-1} Theta^{-1}` reverses products: `Theta (U F)^{-1} Theta^{-1} = (Theta F^{-1} Theta^{-1})
(Theta U^{-1} Theta^{-1})`. By the invariance of the generators each factor is the step itself, so the product is
`F U` (`antiparticle_frame`). Tracing the bath, with `sigma_B` fixed by `Theta`, gives `F . R`.

This is premise (c) of paper 6: leptons take travel-then-read and antileptons read-then-travel, with the same read.
It follows from CPT invariance of each step, applied within a frame, with the frames' own sequence (the expansion,
the bath's arrow) kept as the background. CPT theorem: every local, Lorentz-invariant quantum field theory is
CPT-invariant, so each step's generator is. The step order is the frame's; the background's arrow is what lets the two
orders give a net excess, as in baryogenesis from a time-odd background (Cohen and Kaplan, credited).

Paper 6's Theorem 1 is the same algebra with a unitary mirror in place of the antiunitary `Theta`; that is why it
gave the inverted read. The antiunitary returns the read to itself.

## The numbers

System of dimension 2, bath of dimension 3, generators real symmetric (invariant under `Theta = K`), bath state
`diag(0.6, 0.3, 0.1)`:

| | value |
|---|---|
| `Theta W^{-1} Theta^{-1}` against `(F x 1) U` | `1.1e-16` |
| the antilepton frame's reduced map against `F . R` | `1.1e-16` |
| lepton `R . F` against antilepton `F . R` (the excess's source) | `1.7e-2` |
| plant: the read's generator given a T-odd part of size 0.3 | the identity fails, `3.1e-1`; the reduced maps differ by `7.3e-2` |

## What it rests on

Premise (a), frames, stands as the frame's premise. CPT invariance of each step's generator is the CPT theorem's.
That the frames' sequence is background, not conjugated, is what "time is stepped" means: the clock is the
universe's. The two-sector walk on the dilated read with the bath explicit, against the toy's numbers, is run
(`ANTIPARTICLE_FRAME1_RUN.md`, branch `frame/join-tb52`): it reproduces the toy to `1.6e-9`.
