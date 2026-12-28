# Laying tier S5e on the working branch

DRAFT, beside `engine/kernel/S5E_RESULTS.md`. From `claude/water-runs-53`.

## 1. The files

Paths from `engine/`. Sizes are of the files as committed.

| files | bytes | |
|---|---|---|
| `kernel/kernel_s5e.wasm` | 1,819,488 | **over 1 MB** |
| `kernel/water_runs/sheet/kernel_row5e.wasm` | 1,820,743 | **over 1 MB**; the pass walks on it and the gate reads it |
| `kernel/src_s5e/`, `kernel/build_s5e.sh` | 485,303 and 2 K | two of its three texts are `src_s5g/`'s by bytes |
| `kernel/pins5e.json`, `pins5e.sha256` | 116,796 and 1 K | |
| `kernel/kept5e.mjs`, `row5e.mjs`, `law5e.mjs`, `pass5e.mjs`, `melt5e.mjs`, `virial5e.mjs`, `readings5e.mjs`, `sheet5e.mjs`, `settled5e.mjs` | under 60 K each | the hosts |
| `kernel/gate5e.mjs`, `plants5e.mjs`, `scripts5e.mjs`, `step_time5e.mjs` | under 60 K each | the gate, the faults, the cost |
| `crates/holon-kernel-ref/src/water5/spread5g.rs` | | **changed**: 50 lines, S5g's bits with its flag clear |
| `crates/holon-kernel-ref/examples/pin5e.rs`, `tests/kernel5e_ref.rs` | | new |
| `kernel/briefs/KEPT.md`, `kernel/S5E_RESULTS.md` | | the brief with its parts 8 and 9 |
| `kernel/water_runs/sheet/{begin,walk,finish}.sh`, `clock.json`, `places5e.json`, `.gitignore`, `REPORT.md` | under 20 K each | |
| `kernel/water_runs/sheet/pass/` | 22,578 | the gate's own columns |
| `kernel/water_runs/sheet/rehearsal/` | 365,533 | the gate's N1, N2 and N4 read its record of law 9 |
| `kernel/water_runs/sheet/root7/` | 200,706 | law 7's free energies, once for every law |
| `kernel/water_runs/sheet/final/` | 2,478,167 | the pass's 59 records: **over 1 MB**, no file of it |
| `kernel/water_runs/sheet/final/out/sheet5v.bin` | 2,742,544 | **over 1 MB**; the page takes it |
| `kernel/water_runs/sheet/final/out/sheet5v.json`, `readings.json`, `widen.json` | 34,532, 9,944 and 3,882 | |
| `kernel/water_runs/sheet/dense/` | 389,967 | the first ten dense boxes, at 1 a ps, for the record; the gate does not read it |

`final/kernel.wasm` is on no branch: `node law5e.mjs stand water_runs/sheet/final` lays it from `final/law.bin`, and its
sha256 is `law.json`'s. No file of an earlier tier changes but `spread5g.rs`.

## 2. The CI block, a draft

The gate's whole run is 12 minutes on a quiet machine, so the block chooses its lines by `--only`: 1 min 48 s.

```
# S5e (2026-12-28, build mode; kernel/briefs/KEPT.md): the kept sheet. The spread walk's fourth edition keeps 17 words
# more, from which the host forms the whole energy, the free energy and the widths' own springs, and the page's sheet
# is read from such walks alone. A build, with no stake (kernel/S5E_RESULTS.md; standard/registry/kernel.kept_sheet.json):
# S5g's module, sources and pins stand byte for byte, and with the referee's flag clear its file is S5g's by bits. The
# referee's own test is in the holon-kernel-ref tests above. pin5e writes pins5e.json again; pins5e.sha256 holds it, the
# three texts of kernel/src_s5e and the modules. gate5e.mjs reads nineteen tests; S8, the cost, is a quiet-machine run.
# The pass is 54 processor hours on many machines and is not walked here: its records stand in
# kernel/water_runs/sheet/final, and settled5e.mjs reads whether the liquid stood still in them.
cargo run -q --release -p holon-kernel-ref --example pin5e 2>/dev/null >/dev/null \
  && (cd kernel && sha256sum -c --quiet pins5e.sha256 >/dev/null 2>&1) \
  && { _ci_skipped || ! command -v node >/dev/null 2>&1 || ! command -v wasm-tools >/dev/null 2>&1 \
       || { e_out=$(cd kernel && node gate5e.mjs --only E0,S4g,H1,N1,N2,N3,N4,N5,N6,N7,N8 --no-cost 2>/dev/null || true); \
            grep -q '^gate5e: green$' <<<"$e_out"; }; } \
  && ok "the kernel, S5e: the committed kernel_s5e.wasm meets the referee's pins (pins5e.sha256; the gate's lines without the springs' walks, the full box and the cost)" \
  || no "the kernel, S5e: the committed kernel_s5e.wasm meets the referee's pins (cd engine; cargo run --release -p holon-kernel-ref --example pin5e; cd kernel; sha256sum -c pins5e.sha256; node gate5e.mjs --no-cost)"
```

## 3. The register's entry, a draft

`standard/registry/kernel.kept_sheet.json`, by the model of `kernel.ring_copies`.

- **id** `kernel.kept_sheet`
- **name** the page's water, read from walks in which each molecule keeps its nuclei's width
- **plain** S5e walks the boxes, slabs, columns and fronts of the page's water with the nuclei's width in the walk. The
  spread walk keeps 17 words more, and from them come the whole energy, the free energy and the width's own springs. A
  law is a record of 25,376 bytes, and three commands make its sheet. This law's water
  stands at 1.012 ± 0.001 g/cm³ at 300 K, boils at 374.3 ± 0.7 K and freezes at 269 ± 4 K at one atmosphere.
- **status** measured; **standing** rung
- **carrier** up to 1,200 rigid waters, 72 bytes a molecule, each with its own four widths and the walk's kept sums
- **step** computed, `engine/kernel/kernel_s5e.wasm`
- **below** `kernel.water_fine`, `kernel.motion_count`, `kernel.spread_walk`, `tiers.chemistry`, each as context
- **source** `S5E_RESULTS.md`, its finding: "Walked with the nuclei's width in it, this law's water stands at"
- **views and their readers**: `state` against the referee's pins, 632 records; `spring` against the closed form, 0.030%
  under a bar of 1%; `older_walk`, S5g's bits over 40 steps; `book`, the fork's bits under the walls' book

`holonc.py` has not read this entry.
