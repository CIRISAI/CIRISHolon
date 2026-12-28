# Laying tier S5e on the working branch

DRAFT, beside `engine/kernel/S5E_RESULTS.md`. From `claude/water-runs-53`. The places marked `·` wait for the sheet.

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
| `kernel/water_runs/sheet/final/` | · (1.1 M at 37 of 59 units) | the pass's records; **some 2 MB when whole**, by the units' sizes |
| `kernel/water_runs/sheet/final/out/sheet5v.bin` | 4,195,932 in the rehearsal | **over 1 MB**; the page takes it |
| `kernel/water_runs/sheet/final/out/sheet5v.json`, `readings.json` | 158,983 and 11,099 in the rehearsal | |

`final/kernel.wasm` is on no branch: `node law5e.mjs stand water_runs/sheet/final` lays it from `final/law.bin`, and its
sha256 is `law.json`'s. No file of an earlier tier changes but `spread5g.rs`.

## 2. The CI block, a draft

The gate's whole run with `--no-cost` walks for several minutes, so its lines are chosen by `--only`. The time is not yet
measured on a quiet machine.

```
# S5e (2026-12-28, build mode; kernel/briefs/KEPT.md): the kept sheet. The spread walk's fourth edition keeps 17 words
# more, from which the host forms the whole energy, the free energy and the widths' own springs, and the page's sheet
# is read from such walks alone. A build, with no stake (kernel/S5E_RESULTS.md; standard/registry/kernel.kept_sheet.json):
# S5g's module, sources and pins stand byte for byte, and with the referee's flag clear its file is S5g's by bits. The
# referee's own test is in the holon-kernel-ref tests above. pin5e writes pins5e.json again; pins5e.sha256 holds it, the
# three texts of kernel/src_s5e and the modules. gate5e.mjs reads seventeen tests; S8, the cost, is a quiet-machine run.
# The pass is 54 processor hours on many machines and is not walked here: its records stand in
# kernel/water_runs/sheet/final, and settled5e.mjs reads whether the liquid stood still in them.
cargo run -q --release -p holon-kernel-ref --example pin5e 2>/dev/null >/dev/null \
  && (cd kernel && sha256sum -c --quiet pins5e.sha256 >/dev/null 2>&1) \
  && { _ci_skipped || ! command -v node >/dev/null 2>&1 || ! command -v wasm-tools >/dev/null 2>&1 \
       || { e_out=$(cd kernel && node gate5e.mjs --only E0,S4g,H1,N1,N2,N3,N4,N5,N6 --no-cost 2>/dev/null || true); \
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
  law is a record of 25,376 bytes, and three commands make its sheet. ·
- **status** measured; **standing** rung
- **carrier** up to 1,200 rigid waters, 72 bytes a molecule, each with its own four widths and the walk's kept sums
- **step** computed, `engine/kernel/kernel_s5e.wasm`
- **below** `kernel.water_fine`, `kernel.motion_count`, `kernel.spread_walk`, `tiers.chemistry`, each as context
- **source** `S5E_RESULTS.md`, its finding ·
- **views and their readers**: `state` against the referee's pins, 632 records; `spring` against the closed form, 0.030%
  under a bar of 1%; `older_walk`, S5g's bits over 40 steps; `book`, the fork's bits under the walls' book

`holonc.py` has not read this entry.
