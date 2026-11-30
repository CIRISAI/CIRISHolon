# T5 — provenance of the vendored record

*Vendored 2026-11-23 on the lead's word ("yes vendor and prove baryogenesis on our engine").
Nothing in this folder was run, built or re-computed here: the files are copies, and this
note is the only file written in this repository.*

## What was copied, and from where

- **Source.** `/home/emoore/CIRISOntology/scratchpad/lockdown/t5_baryo/` on the lead's
  machine (the sibling seed, CIRISAI/CIRISOntology).
- **State of the source at copy time.** UNTRACKED there: `git status` on that folder read
  `?? scratchpad/lockdown/t5_baryo/`, and `git log` on it is empty. So there is no commit
  to cite, and the provenance of this copy is the sha256 of each file as copied, below.
  File times in the source run from 2026-11-15 21:26 to 22:22 local.
- **Copied unmodified** (`cp -p`, each compared with its source by sha256 after the copy):
  the two record documents, every `.py`, every `.json`, every `.log`, and `RESUME.md` (two
  lines, kept because it holds the run command). **Not copied:** `__pycache__/` and
  `arms.done` (a five-byte marker reading `done`).
- **Licence.** Both repositories carry the GNU Affero General Public License, version 3
  (`LICENSE` at each root), and have one owner. The copies stay under it.

## The freeze hashes, re-checked on the copies

`RESULTS.md` quotes three sha256 values at its head. Each was recomputed on the copied file:

| file | quoted in `RESULTS.md` | recomputed here | |
|---|---|---|---|
| `PREREG.md` | `eab24e7ee356492c91b9f9f558ac7ae7339e06239c7f827a1373174c46b1a19c` | the same | MATCH |
| `predictions.json` | `46fbbf52a5132c298a14357a633ecc20591b930ba0cf72e523608f1bd79ec7d2` | the same | MATCH |
| `gauge_summary.log` | `71f395c1938b579d83c40ce8ff5f1bfb7b35639ab7787d6fa4ca691d38957286` | the same | MATCH |

What that does and does not show: the three files are the ones `RESULTS.md` names. It does
NOT show that they were frozen before the arms ran; that rests on the source's own statement
("frozen 2026-11-16T03:38:53Z before run_arms.py existed") and on file times, with no commit
behind either.

## What T5 is, and is not

T5 is a preregistered numerical study of ONE question on the literature's own two-flavour
density-matrix equation for leptogenesis: where, in the charged-lepton reading rate `κ`,
the final asymmetry crosses from its unflavoured to its fully flavoured value. It is not a
theory of the matter–antimatter asymmetry, and its own verdict line says so: "**The
framework does not solve the matter/antimatter asymmetry and adds nothing to its size.**"
Of its five arms, three passed (the first-order slope, the crossover midpoint, its slope in
`K`) and two were KILLED (the upper edge on one row; monotone interpolation on fourteen
curves of fifteen), and both the passes and the kills are what this folder preserves.

No file here, and no file that cites this folder, may say that baryogenesis was proved,
derived or reproduced. What can be reproduced is T5's arithmetic.

## sha256 of every file as copied

| file | sha256 |
|---|---|
| `analyze.log` | `23671656641b4937614ccf3bb8f81bff179257693a3d016c1f34cc19cafb367c` |
| `analyze.py` | `27b3bdaf39cbfea83eacd3100c7fac36ea4bd5f92645bdcffcca5b79bb191f55` |
| `arms.json` | `1c45d7be87eec67a1573f4ac53df9525c3f9bf2dab099f1f813b40c4cb2750e2` |
| `arms.log` | `8b3c3145c3468fd256a414633a88aef6ae998ea40212eda4add68ac24805e74a` |
| `crossover.py` | `d6ae10b0c8843370c3ea9c72a1557c4fe684e8a924e9978045e5050e5132852e` |
| `gauge2.json` | `6be6a512baa3275c385900a581540d4d8f7cddbd58e91885e90c064770dfc78f` |
| `gauge2.log` | `ff0344d6a8eb43774c898765ea947e7fb8fa07221bfc087eb3ce625cfc571363` |
| `gauge2.py` | `c5d5c30b74e1c8ebd7de2b8476d5064ea35b0a953d707eeac0a21f5fff4a7a2d` |
| `gauge.json` | `18d551b6ba4db1fb02ad180689e702398499988dfb301d7e132d305a6fdb3bc8` |
| `gauge.log` | `8a6f777fc62d258cb8ab88e08739f8a992c24127133d6797cef56e51d97835c5` |
| `gauge.py` | `a21fed838261643c796c1db14584832f660a40bbdd89d1679c16d148423b78ea` |
| `gauge_summary.log` | `71f395c1938b579d83c40ce8ff5f1bfb7b35639ab7787d6fa4ca691d38957286` |
| `lepto.py` | `37a8e627d4e1baf79e609ca3905ec2af2da7b2a485e50a91e546b9113131d3ca` |
| `posthoc_overshoot.json` | `39f613c88708a1638a1b63d2f12f3886d9f360793da9e8a3f3a67f0ec863f5aa` |
| `posthoc_overshoot.py` | `3b7db86360490a1a7313f781e2aa34c44308285c79cd069f65bd3941627547e2` |
| `predictions.json` | `46fbbf52a5132c298a14357a633ecc20591b930ba0cf72e523608f1bd79ec7d2` |
| `predict.log` | `2c91acce3c4d705af4bd63c0b3e3f8078fe0b30ad8c0a1d41b60761e1fabd460` |
| `predict.py` | `88b14aa5199b3b6444e807df059998343bf18987a71eab6ae5cd741c806a0d11` |
| `PREREG.md` | `eab24e7ee356492c91b9f9f558ac7ae7339e06239c7f827a1373174c46b1a19c` |
| `RESULTS.md` | `c2f54b4096f40de6c6e1fbe719625d935e8f15f234fd9bc3ea9038373313b7e7` |
| `RESUME.md` | `7f84355a3222fd3ef67c4e3c5a8d3ad03d4eb4b00b6adf9223e248c0b4573ecb` |
| `run_arms.py` | `2b20558a41057771f4b71e932b0056a089775a5dd9610cf8d56cb476430296ea` |
| `verdicts.json` | `81f965999c306654aaa092c3fe3e210cde545921502753ce2beab8314039a17c` |
