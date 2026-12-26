# S5l results: the kernel's own law of water, six of its seven columns

Built in build mode from its brief, `engine/kernel/briefs/LAW.md`; no stake. The module
`engine/kernel/kernel_s5l.wasm` (`build_s5l.sh`; 157,859 bytes, 0 imports, 1,344 pages, sha256
`22507043890be7c037f16b16637399cd0ffd0041fa48661e1248a92c893c19ff`) is the bench's module with a fork of S5's water
text, the count of `src_s3c/95c_closed3.wat` and one hand-written fragment, `src_s5l/9k_law5.wat`.

## The finding

**The kernel runs a law of water that is not TIP3P's.** Its water is a record in a bank, and one call lays a record
into the tables the step reads. Record 0 is TIP3P, and the module boots on it. Record 1 is the molecule from the tiers
below: masses 16, 1 and 1 by the count of closed sets (`S3C_RESULTS.md`), the shape and the charge of ten electrons
solved exactly in STO-3G, and six columns between two molecules, one of charges, three walls and two contacts.

**Its molecule is the kernel's own, by bits.** `kernel_s4e.wasm` takes the three nuclei from closed sets of words and
finds where they stand: an arm of 1.943574011 bohr, an angle of 96.75789° and a charge of 0.231380357 e on a hydrogen
(`S4E_RESULTS.md`). The bank holds those doubles. The engine's own solve of the same water stands 1.7e-7 bohr,
1.9e-5° and 1.5e-8 e from them.

**It gives the engine's columns again.** Over the engine's 65 pairs of waters the six columns are 390 numbers. Each
lies within the bar that its print's last figure and the rounding allow, at most 0.811 of it. The kernel's own force
is the slope of its own energy at 1,058 placements.

**Record 0 comes back whole.** After record 1 and then record 0 are laid, the whole memory is the boot's.

**It is fast.** A step of 1,200 molecules takes 19.2 ms under record 1 on one thread, 2.24 times TIP3P's, the median
of three processes beside other work (`s5l_runs/out/cost.txt`): 1.80 times the pairs of sites stand inside its longer
cut, and each reads exponentials.

**Six columns hold no hydrogen bond, and that is owed upward.** Their lowest over the 65 pairs is −3.897 kJ/mol, where
the exact answer in the same basis is −18.597. The seventh column, an electron crossing from one molecule to the
other, is record 2's (`S5X_RESULTS.md`). No property of water is read under record 1.

## The tests

`PATH` holds `wasm-tools`. `node gate5l.mjs`, 9 of 9. L0 is
`cargo test --release -p holon-kernel-ref --test kernel5l_ref`, 5 of 5.

| test | reading |
|---|---|
| L0 the referee | the pins and the table are what it computes; the engine's own `Sim` gives its five seam columns by bits at 390 readings; the pins of S5, S5b, S5r and S5k, written again, keep their bytes |
| L1 bits | equal to the referee's pins at 1,205 records of six scripts, 23,167 words |
| L2 nothing moved | the older modules and fragments are the listed bytes; the fork leaves 100 of S5's 114 forms as they are; the bench's gate on this module is green but for K8, which holds the bench's own memory and exports |
| L3 law 0 comes back | the whole memory and the law's digest are the boot's, and the bench's column reads the same after it |
| L4 the law's words | every word of 15 laid laws is the gate's own arithmetic on the record, and the bank's charge and shape are the bits that `kernel_s4e.wasm` solves in the gate |
| L5 the reprint | 390 numbers; on the map's 64 rows at most 0.811 of the bar, on the row held out 0.103 |
| L6 the pass again | the gate's own pass gives the energy and eighteen forces by bits at 1,058 dimers, 317 of them with a pair in the switch's band; the slope lies within 0.075 of its bar |
| L7 the refusals | 47 of 57 calls are refused as listed, and each leaves the state as it was |
| L8 regime | hand-written text, no import, no relaxed or fused instruction |
| L9 cost | on a quiet machine the step under record 0 takes 1.009 of the bench's, the median of five processes, against a bar of 1.05 (`s5l_runs/out/cost_quiet.txt`) |

## The planted faults

`node plants5l.mjs`, 56 of 56 caught: 18 in the call's words, 10 in the refusals, 14 in the pass, 5 in the rules, 5 in
the dimer and 4 in the files.

## The drift

`node law5l.mjs drift`, FM3: 600 molecules, 20 ps free after 20 in a bath, a step of 2.5 fs
(`s5l_runs/out/drift.txt`). Under record 1 the energy a molecule moves by 5.8e-6 kJ/mol a ps at 60 K and by 1.0e-4 at
300 K. These are 0.04 and 0.60 of the bars, which are record 0's slopes on trial. The step stands.

## Not claimed

Nothing of water. The basis is minimal and declared, and the record's 65 pairs are the ones its law was made from but
for one. The walls and the contacts of record 1 are the engine's, kept DECLARED; record 2's come from pairs that the
kernel solved itself. The molecule is rigid, with one fixed charge a site. The cut, its band and the step are
declared.
