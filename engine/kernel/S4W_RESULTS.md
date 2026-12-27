# S4w results: three waters in a wider space, and past second order

Built in build mode from its brief, `engine/kernel/briefs/DEEP.md`; no stake. Two modules, each with 0 imports:

| module | built by | bytes | pages | exports | sha256 |
|---|---|---|---|---|---|
| `kernel_s4w.wasm`, squares | `build_s4w.sh` | 82,175 | 12,699 | 81 | `828ac96200e38f11fdbf506757b48f4b0749467a7940d44742fea95ea8084c2d` |
| `kernel_s4c.wasm`, whole integrals | `build_s4c.sh` | 71,476 | 24,537 | 77 | `ca9ebba448c3ec7a3c2863ee89f724aaa3254d2a87eb537149ada06a67cc83c5` |

## The finding

**The wider space moves a ring's third by 0.05 kJ/mol, and what stands past second order moves it by 0.21.** Three
waters hold energy past their pairs. The kernel solves the three, each two and each one in the functions of the three,
so nothing is borrowed. One module does it by second order in two spaces and carries it to the limit. The other does
it by CCSD(T) in the narrower space. A ring of three waters, their oxygens 2.91 Å apart, by `node run4w.mjs show`:

| the third of the ring, kJ/mol | the field's | the correlation's | the two |
|---|---|---|---|
| squares, aug-cc-pVDZ, 123 functions | −6.398 | −0.024 | −6.422 |
| squares, aug-cc-pVTZ, 276 | −6.454 | +0.034 | −6.420 |
| **the limit, by the rule** | −6.454 | +0.077 | **−6.376** |
| whole integrals, aug-cc-pVDZ, second order | −6.398 | −0.024 | −6.422 |
| the same by CCSD | −6.398 | +0.186 | −6.212 |
| **the same by CCSD(T)** | −6.398 | +0.189 | **−6.209** |

One module holds the electrons' repulsion as squares and the other whole, and by second order they meet on the ring
within 1e-4 kJ/mol. Of the 0.213 past second order CCSD gives 0.210 and the triples' part 0.003.

**On 274 triples of the walked liquid the far pull's third takes what CCSD(T) adds from 0.0622 kJ/mol rms to 0.0272.**
Its `C9 = ¾·ᾱ·C6'` has the strength 1 there and no damping. Formed on the 274, the strength is 0.853 and leaves
0.0254.

**The sixth law's far third is somewhat too strong.** 100 of the triples stand at two spreads, so they give the push
of a molecule of the liquid as well as its energy. CCSD(T) adds 0.09 ± 0.14 kJ/mol and 35 ± 19 MPa to second order.
The far third, damped by 2.3 a bohr as the law holds it, gives 0.31 ± 0.11 and 51 ± 18. The first less the second is
−0.22 ± 0.08 kJ/mol and −16 ± 10 MPa, toward a denser liquid.

**No thinning of the liquid is read from the wider space.** 160 triples are drawn from a walk at 300 K as a molecule
meets them, each at two spreads 3% apart. The limit moves a molecule by −0.25 ± 0.19 kJ/mol and its push by −36 ± 27
MPa. That is toward a denser liquid, at 1.3 times its error.

## The tests

`PATH` holds `wasm-tools`. `node gate4w.mjs`, 8 of 8, pins at 119 records of 6 scripts. W0 is
`cargo test --release -p holon-kernel-ref --test kernel4w_ref`, 4 of 4.

| test | reading, kJ/mol where no unit stands |
|---|---|
| W0 the referee | S4l's and S4b's records are what they were; the two solvers meet on three H2 within 6.1e-9 hartree, bar 1e-7; a limit one short refuses with its code |
| W1 bits | each module is its pins, 89 fields a record wide and 79 deep; the older tiers' pins hold at 476 records of 17 scripts, and one record is past the older limits |
| W1 refusals, regime | 16 refused calls, each with its code; no imports, no relaxed SIMD, 64 and 98 regions apart, a memory that does not grow |
| W2 two ways | the ring 6.3e-5 apart by the field and 7.9e-5 by second order, three H2 1.3e-5 and 1.7e-6, bar 1e-3; the words of `w_third` in aug-cc-pVDZ are those of `l_third` by bits |
| W3 known answers | three waters 200 bohr apart hold 8.5e-8 wide and 2.5e-8 deep; a kept three in another order is 6.5e-5 off wide and 1.3e-9 deep; bar 1e-3 |
| W4 the runs | 278 deep lines and 323 wide are their module's; one of each kind solved again to its bits |
| W5 handed up | the far third leaves 0.0254 rms of 274 triples, bar 0.05 |

## First measurements

| number | before any run | bar | read |
|---|---|---|---|
| FW1 `w_third` of the ring, the median of three processes | 60 s | 90 s | 49 s, 49 to 50 |
| FW2 `w_solve` of it by CCSD(T), the same | 256 s | 360 s | 223 s, 217 to 225 |
| FW3 the shift, rms, under 3.3 Å and past 4.6 Å | 0.05; under 0.005 | 0.1; 0.01 | 0.0545 over 153 triples; 0.0046 over 102 |
| FW4 CCSD(T) past second order: the strength; what the far third leaves, rms | 0.87; 0.03 | none; 0.05 | 274 triples: 0.853; 0.0254 |

Times are a processor's, on 4 processors under other work at a load of 9 to 11. `node run4w.mjs read` prints the last
two rows and what the shift and CCSD(T) move in the liquid, by `twins.json` and `twins_deep.json` of `s4w_runs/`. By
shell of the middle side, to 3.0, 3.3, 3.8, 4.6, 5.6 Å and past, the shift moves a molecule by −0.04, −0.03, −0.01,
−0.13, −0.08 and +0.05 kJ/mol. 80 of the 240 twins are owed, and 22 triples of the first draw by CCSD(T).

## The planted faults

`node plants4w.mjs`. **Every planted fault is caught**: 14 of 14, the two texts without a fault green.

| faults | red |
|---|---|
| a pair in its own functions, in each module; the 3/4 on the field; the 3/4 left out; the spaces exchanged; a water's level taken off twice | W1 bits, W2 |
| the reach left at second order; the space left standing after the call | W1 bits; W1 refusals too on the space |
| a region on its neighbour, in each module | W1 bits, W1 older, W1 regime; W2 in the wide one |
| a page more, in each module; a limit one short, in each module | W1 regime; W1 refusals |

The first run missed `empty_one_short`. W1 now lays three waters within 0.04 bohr, which end in code 7, and in 11 with
that limit one short. The wide module's limit of 271 empty has no plant, for only a solve of three waters meets it.

## The files

The texts are `src_s4w/`, with `97w_third4.wat` new, and `src_s4c/`, with `97bz_deep4.wat` new, which the brief first
named `97x_deep4.wat`. `pin4w.rs` writes `pins4w.json` (`PINS4W_SHAPE.md`), and `pins4w.sha256` lists the pins, the
modules and the fragments. `scripts4w.mjs` is what the three hosts share, and `s4w_runs/` holds the lines.

## What this tier owes upward

- **The runs**: 80 more twins in the wider space, and the last 22 triples of the first draw by CCSD(T).
- **To the law's map**, the shift of a triple. **To the law's head**, the strength and the damping of the far third:
  the law's next edition takes them.
- **The costs** by five processes on a quiet machine.

## What is not claimed

The third past CCSD(T), CCSD(T)'s limit and a triple's answer by its arms are not here. The rule's 3/4 is declared.
The ring's two corrections are not added to one another. No constant of liquid water or ice is read. The wide module
holds the factor of the motion between two f shells that `S4L_RESULTS.md` names, and a third's share of it is not
sized.
