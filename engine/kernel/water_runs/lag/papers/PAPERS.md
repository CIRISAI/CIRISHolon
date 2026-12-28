# S4g's papers, for the working branch

The tier's results are `engine/kernel/S4G_RESULTS.md`. The three texts below go into files this line does not
write: `engine/ci-gates.sh`, `standard/registry/` and `CAMPAIGNS.md`.

## The CI block, after S4w's in `engine/ci-gates.sh`

```
# S4g (2026-12-28, build mode; kernel/briefs/LAG.md): the electrons' lag behind the moving nuclei, by the mean
# field's filled orbitals at two places a step apart (kernel_s4g.wasm, on S4w's squares). A build, with no stake
# (kernel/S4G_RESULTS.md; standard/registry/kernel.lag.json). The referee's G0 is in the holon-kernel-ref tests
# above. pin4g writes pins4g.json again; pins4g.sha256 holds it, the fragments and the module, 87,585 bytes, which
# kernel/build_s4g.sh builds. gate4g.mjs reads its tests; --no-cost leaves out the time of a pair's lag.
cargo run -q --release -p holon-kernel-ref --example pin4g 2>/dev/null >/dev/null \
  && (cd kernel && sha256sum -c --quiet pins4g.sha256 >/dev/null 2>&1) \
  && { _ci_skipped || ! command -v node >/dev/null 2>&1 || ! command -v wasm-tools >/dev/null 2>&1 \
       || (cd kernel && node gate4g.mjs --no-cost 2>/dev/null | grep -Eq '^S4g kernel gates: 5/5 \([0-9]+ records\), the cost not read$'); } \
  && ok "the kernel, S4g: the committed kernel_s4g.wasm meets the referee's pins (pins4g.sha256; S4g 5 gates, the cost a quiet-machine run)" \
  || no "the kernel, S4g: the committed kernel_s4g.wasm meets the referee's pins (cd engine; cargo run --release -p holon-kernel-ref --example pin4g; cd kernel; sha256sum -c pins4g.sha256; node gate4g.mjs)"
```

The referee's own test joins the holon-kernel-ref tests' line: `--test kernel4g_ref`, 4 tests.

## The register's entry

`kernel.lag.json` in this folder goes to `standard/registry/kernel.lag.json` as it stands. Under
`standard/tools/holonc.py --check` it fails on one count alone, `gate_not_found`, until the block above is in
`engine/ci-gates.sh`: its certificates name that block's gate. It holds the digest of `S4G_RESULTS.md`, so an edit
of the results asks for the digest again.

## The statement for `CAMPAIGNS.md`

Among the kernel's solves, after the sentence on S4r:

> It reads the electrons' lag behind the moving nuclei from the mean field at two places a step apart (S4g,
> `engine/kernel/S4G_RESULTS.md`): 7.08 kJ/mol for a lone water, and on law 7's walked places a binding of 0.119
> kJ/mol a molecule in the liquid and 0.147 in ice, halved by deuterium.

And the tier's own row, with the branch that holds the work:

> **S4g, the electrons' lag (Brief 37, `engine/kernel/briefs/LAG.md`; build mode, no stake).** Shipped on
> `claude/water-runs-11`: `kernel_s4g.wasm` equals the referee at 120 records, the gate 6 of 6, 18 of 18 planted
> faults caught. Read: a lone water 7.0757 kJ/mol; the pair's part on 24 pairs in two spaces, which differ by 1%;
> three waters' own part 3.2% of their pairs' at the most; the liquid at 300 K −0.119 ± 0.005 kJ/mol a molecule and
> −2.9 ± 0.2 MPa; ice at 240 K −0.147 ± 0.004. Owed: the form as a term of the law, the lag past the mean field.

## The statement for the deltas (`engine/kernel/DELTAS.md`)

> The electrons' lag behind the nuclei, which law 7 leaves out, binds the liquid at 300 K by 0.119 ± 0.005 kJ/mol a
> molecule with hydrogen and 0.058 ± 0.002 with deuterium, and pushes it denser by 2.9 ± 0.2 MPa (S4g, the mean
> field, aug-cc-pVDZ; `S4G_RESULTS.md`). Of the 0.75 kJ/mol that the liquid lacks at 300 K it is 0.12.
