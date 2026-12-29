# Places of pressed water for the kernel's own solvers

1. Put this folder at `engine/kernel/water_runs/presslaw` of a checkout of `claude/water-bench-row`. Node 22 is all it wants. Of the run branches 31, 36, 46 and 53 to 60 will do; the others lack `kernel_s4i.wasm`.
2. First `node press.mjs known`, 13 minutes: three places whose numbers the project holds. If it does not end with "this machine solves as the project's runs did", do not run the lists there.
3. `node press.mjs run N` runs N solves at a time, a process each. A `step` solve takes 3.2 GB, so fewer run at once where memory is short.
4. On several machines add `--share 1/3`, `--share 2/3`, `--share 3/3`: the shares take equal time.
5. For `water_runs/go.sh` a list is one line: `node water_runs/presslaw/press.mjs run 4 --share 1/3`.
6. Stage 1, the short parts of all 288 places, takes 6.5 hours of a processor and gives the first answer; stage 2, the moved places, 5 hours, for the push; stage 3, the long parts, 26 hours, to make both sure.
7. The stages come in that order; `--stages 1` runs one alone. The head of every list is an even draw, so a list cut short still answers.
8. Stop it at any time and start it by the same line again: what stands is not solved again. `node press.mjs left` tells what is left.
9. Bring back every `runs/*.jsonl` into one folder and read them with `python3 read.py --runs FOLDER`, which wants `places.json` and `law.json` beside it.
10. Do not draw again once machines run: a line belongs to its place by the coordinates, and a new draw passes the old lines over.
