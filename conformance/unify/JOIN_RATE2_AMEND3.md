# JOIN-RATE-2, amendment 3: finished integrals are kept, so a stopped run goes on

Committed alone, before the gates are run again. The code it describes has run on the checks below and on nothing else. It changes no
gate, no bar, no plant and no branch. An independent reader was asked whether it changes a criterion; it does not. Items 4 and 6 and the
last part of item 1 come from that reading.

## What was seen before this amendment

Two values on record were computed again to time the program on this machine: `fe_full(0.2)` at the outer rule's level 2
(`1.033520034e-3`; `join_rate2_runs/PROBES.txt` holds levels 2 to 5) and G-LPM's `5.252469e-4`. Two values are new: `fe_full(0.2)` at
levels 1 and 0, `1.048290570e-3` and `1.003275546e-3`. The coupling `0.2` is no gate's point. No gate has been run since `GATES2.txt`, and
no line of the read has ever been computed.

## Why

The gates take about 90 integrals of one and a half to five minutes each, and the read about 220 more. The machine they run on is one that
stops when it is left alone. Under amendment 2 a stop loses the whole stage.

## The change

1. **A store** (`holon_unify::join_rate2_store`). Each finished value of `fe_full`, of the Higgs exchange `gamma_phi`, of the LPM totals
   `gamma_n_phi` and of the referee's rule is written to a file as it comes. A value is found again only under the exact bits of all it was
   computed from: the arguments, the plants' faults, the outer level, the inner tolerance, its budget and depth, and the LPM start's bound;
   for the referee, the integrand, the rule and the coupling. With it come back the counters of its own evaluation, so the lines that print
   panels, budget hits, zeroed values and starts at the ceiling are the same lines. The system's library picks its code for `exp`, `ln` and
   their like by the processor, and another choice returns another last bit; so what those functions return at fixed points is part of the
   key too.
2. **The plants' green baseline** is the gate run's own values, read from the store, where amendment 2 computed them a second time. Each
   plant's own integrals are computed under its own fault.
3. **The read is made twice, as the stake asks, and the second shares nothing with the first.** It has a store of its own that starts
   empty, and the gates are computed again in it. The two prints are compared byte for byte.
4. **The run's script** (`join_rate2_runs/run.sh`) takes the stages in order: gates, plants, read, the read again. It goes on past the
   gates only on `GATES GREEN` with P-CM convicted, past the plants only when all convict, and past a read only when it has printed its
   line P. Every stage runs one copy of the program, and the copy and its stores are named by the program's own digest, so a build made
   while the run goes on is not picked up. Started again with the same line, it goes on.
5. **No timeout.** Amendment 2's timeouts guarded a run whose stop lost everything. Now a stop costs one integral.
6. **Masses that cannot be predicted are P-NOT-READ,** as the stake's table has it: "a gate red, or an `Err` from `predict`". The program
   counted such a multiplier as MET. Now it prints the stake's first branch. The lines printed beside follow the same table.

## How it is checked

- The program before the change and the one after it print the same value and the same panel count for `fe_full(0.2)` at levels 1 and 2 and
  for G-LPM's total.
- With a store: the first run writes, the second prints the same line in no time and leaves the file as it was.
- Another level is another value. Another choice of the library's code, made by hiding the processor's fused product from it, is another
  key: the value is computed again, with two panels fewer.
- A line cut short by a stop is passed over and computed again, to the same bits. A test cuts it at every byte.
- A test reads the program's branches against the stake's table on eleven cases.

misfits: M-IDLE-CALIBRATED-TIMEOUT, M-CACHE-KIND, M-CONTROL-CANNOT-FAIL, M-PLANT-OBS, M-PLANT-SECTOR

- **M-IDLE-CALIBRATED-TIMEOUT.** No timeout is left.
- **M-CACHE-KIND.** A key opens with the integral's kind and holds every argument, fault, rule and function it was computed under.
- **M-CONTROL-CANNOT-FAIL.** The second read computes every integral anew, so its comparison can fail.
- **M-PLANT-OBS, M-PLANT-SECTOR.** No plant changes: each acts on its gate's own observable and is nonzero in the sector it acts on, as
  frozen. A plant's fault inside an integral is part of the key, so that integral is never the unplanted one. P-PHIB's fault acts on the
  finished value, and its integral is the same with and without it.

witness: `CIRISHolon.StraightLine.step5_no_change_no_matter`
