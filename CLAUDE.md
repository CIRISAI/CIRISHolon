# CLAUDE.md

Working rules for AI sessions in this repository. Read `README.md`, `STANCE.md`, `STEELMAN.md` and `GANTT3.md` first: they say what Holon is, what it claims, the strongest case against it, and where the live fronts stand.

## Where things are

| path | what |
|---|---|
| `engine/` | the Rust workspace: instruments, referees, gates, tests (`engine/crates/holon-*`) |
| `engine/crates/holon-draw*`, `docs/holon-draw/` | the drawing engine and its browser backends |
| `conformance/<area>/` | the record: stakes, amendments, rulings, results, run outputs |
| `standard/` | the holon declaration standard and `tools/holonc.py`; `ciris/holon-decl/0` is not frozen |
| `ietf/` | the Internet-Draft; submission is the research lead's |
| `docs/` | the pages (ladder, unified, explorers) |
| `archive/<date>/` | root documents that were replaced, whole, with `SHA256SUMS` and a row in `archive/README.md` |
| `GANTT.md`, `GANTT2.md`, `GANTT3.md` | the graph, the log, where we stand (rewrite GANTT3, do not append) |

## How a campaign runs

1. **Stake first.** Write the stake (carrier, views, gates, plants, kills, branches, the bar) and commit it alone, before any code. Thresholds sit on table cell edges; exactly one branch fires per line.
2. **Review once.** One adversarial review of the stake by a fresh agent, fixes applied in one pass, then freeze. The reviewer's numerical checks stay off the staked parameter point.
3. **Instrument.** Rust in the engine crates, so the engine grows. No Python campaign scripts in the repository; Node `.mjs` and bash are fine for harnesses.
4. **Gates before reads.** Run the gates; a red gate means no staked read is taken. A fault in a gate or an underived bar is fixed by a ruling or an amendment, committed alone before the rerun, saying what was already seen. Tolerances are derived, never widened by hand.
5. **Plants.** Every gate has a planted fault that it must convict.
6. **Results.** Lead with the finding and its numbers. Record every branch that fired, met or not, in the conformance record.

The recurring fault of this programme: a constant is a price in a regime. State the regime with every number.

## Kernel and referee

The shipped engine is hand-written WebAssembly text. Rust is the bit-for-bit referee, plus stakes, tests and gates. A kernel tier ships only when it matches the referee and beats it on the staked benchmark.

## Writing

- Plain statements. State a discovery as a discovery; open questions are campaigns, not caveats.
- A review opens a run. It does not withdraw a claim. Do not drop or downgrade a prediction, relabel a met stake, remove a claim or reverse a position without asking the research lead.
- Misses live in git history and the conformance records, not in code, Lean, the site or root documents.
- Root documents are not appended to with dated notes: move the file whole to `archive/<date>/` and write it fresh.
- Arriving at another programme's result is a convergent finding, credited to them. A hit is our own stake met.
- Reports teach: smallest piece first, in words that can be retold. Captions on the pages are middle-school English.
- No durations for proposed work; enumerate the tasks.

## Building and running

From `engine/`, one target directory per worktree, and share the machine:

```
RUSTC_WRAPPER= CARGO_TARGET_DIR=<your target dir> CARGO_BUILD_JOBS=4 CARGO_INCREMENTAL=0 nice cargo build --release -p <crate>
```

Run long jobs under `nice -n 19` with a bounded thread count. Keep 30 GB of disk free. Stop a subagent on its first resource breach.

Work in a git worktree, not the main checkout: other sessions keep work in progress there.

## Before a merge

From `engine/`:

```
python3 ../standard/tools/holonc.py --check --vectors
cargo run -q --release -p holon-draw-ladder --example rungs_dump > rungs.tsv
python3 ../standard/tools/holonc.py --ladder rungs.tsv --vectors --check
node ../docs/ladder/end_smoke.mjs
```

plus the builds, tests and gates of every crate touched. Declarations quote root documents verbatim, so run `holonc` after any root-document edit. Files pinned by a declaration (for example `holon-baryo/src/walk.rs`) stay byte-identical unless the declaration is updated with them.

Merge on local checks; do not wait on CI. Batch work into one pull request, push once, and cancel superseded runs. Push only on the research lead's word.

The CI gate forbids the string of a session scratch path in committed `*.py`, `*.sh`, `*.rs` under `conformance/`. Shell deletions with variables use the `"${VAR:?}"` form.

## What is the research lead's alone

Freezing or signing the declaration standard, a new family or kind, the Internet-Draft submission, any outward post (issues, pull requests or messages to other projects, registrations), rulings on blind stakes, and publishing to the website. Blind stakes stay blind: do not open a sealed record to check a number.

Never create accounts, enter credentials, or put private details into requests to outside services.
