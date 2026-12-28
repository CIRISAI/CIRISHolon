# The list's shares

The list of line ice (`../REPORT.md`, `../../../briefs/ICE.md`) is 2,320 solves. 346 stand in `../runs/solves.jsonl`.
The 1,970 left are laid into five shares, `share_0.list` to `share_4.list`, that no two overlap in. A line is a unit:
a place's name and a tier, `ID TIER`. A tier's units are dealt round robin in the list's own order, so each share
holds every tier, every kind of place and its part of the turning's blocks.

| share | units | d_pair (n) | h_pair (h) | w_third (w) | deep third (c) | its machine |
|---|---|---|---|---|---|---|
| 0 | 396 | 127 | 134 | 123 | 12 | machine 9 |
| 1 | 395 | 127 | 134 | 122 | 12 | |
| 2 | 393 | 126 | 133 | 122 | 12 | |
| 3 | 393 | 126 | 133 | 122 | 12 | |
| 4 | 393 | 126 | 133 | 122 | 12 | |

## How a machine runs share K

From the branch's root, with Node 22 and nothing else:

```
cd engine/kernel/water_runs/ice
mkdir -p logs
nohup nice -n 19 node ice9.mjs solve --share K --jobs 4 --gb 13 >> logs/share_K.txt 2>&1 &
```

- The scheduler runs four units at once, each one thread under `nice -n 19`, and keeps their summed memory under
  13 GB. A machine of less memory lowers `--gb`. A process takes 1.6 GB (h), 3.6 GB (n), 1.0 GB (w), 1.8 GB (c).
- A unit takes about 75 s (h), 300 s (n), 55 s (w), 253 s (c) of one processor. A share is about 17 hours of one
  processor.
- A stopped share goes on where it stood: the same command reads what stands and runs the rest.
- `node shares.mjs stand` prints how many of each share's units stand.

## The modules it needs

All are in the tree of main, and nothing is built: `kernel_s4h.wasm` (h), `kernel_s4n.wasm` (n), `kernel_s4w.wasm`
(w), `kernel_s4c.wasm` (c), with their hosts `scripts4h.mjs`, `scripts4n.mjs`, `scripts4w.mjs` in `engine/kernel/`.
The places are `../places.json` and `../spring.json`. A line holds its module's digest, and the reading keeps a line
only where the digest is the tree's own.

## Where a unit's result goes

A unit appends one line to `shares/K/solves.jsonl`: `{id, tier, module, why, said, seconds}`. That file is the share's
whole result. A machine commits and pushes `engine/kernel/water_runs/ice/shares/K/` on its own branch, every ten
minutes while the share runs, and nothing else of this folder.

## How a reading takes another machine's folder in

`ice9.mjs read`, `spring.mjs read` and `shares.mjs stand` read `runs/solves.jsonl` and every
`shares/*/solves.jsonl` that stands. Machine 9 fetches a branch by name and takes the share's folder alone:

```
git fetch origin claude/water-runs-22
git checkout FETCH_HEAD -- engine/kernel/water_runs/ice/shares/1
```

No two shares write one file, so the folders never meet.

## Folder 8

`shares/8/` is machine 31's: 24 strained second neighbours' steps, solved ahead of the list's order, and then
`share_8.list`, what share 0 had left when machine 9 had pushed nothing for half an hour (02:20 UTC, 28 December).
A unit that another machine solves too is read once.
