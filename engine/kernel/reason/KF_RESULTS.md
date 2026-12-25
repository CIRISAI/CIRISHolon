# KF: the phone's table in WebAssembly (R50)

**Both bars are met, by the plain build's own readings on a loaded machine and again on an idle one.** KR's table at 8
bytes of context (4,400,216 bytes in two files, 1.2563829097 bits a character), read by Kneser and Ney's reading under
KQ's place rule, gives its whole 256-way distribution at every byte at a median of **108,891 bytes a second** (lowest
89,895, highest 153,073; load near 8; 0.58 of a core), a call a byte from the host. The bar is 100,000. From the
module's bytes and the two files' bytes in memory to the first 2,000 bytes scored takes a median of **39.95 ms** (31.19
to 49.09; load 8.63). The bar is 100 ms. Before any timing the module's bits equalled the native build's bit for bit at
400 of 400 windows, plain and `simd128`.

```text
KF bar: KR's table at 8 bytes of context, Kneser and Ney's reading, the whole distribution in WebAssembly (plain, a call a byte): median 108891 bytes a second (lowest 89895, highest 153073; load 8.1 8.17 8.17 8.08 8.08 8.15 8.15; the processor's share 0.58); bar (at or over 100,000): MET
KF bar: KR's table at 8 bytes of context, Kneser and Ney's reading, the whole distribution in WebAssembly (simd128, a call a byte): median 142903 bytes a second (lowest 120190, highest 164803; load 8.72 8.74 8.74 8.68 8.68 8.68 8.63; the processor's share 0.63); bar (at or over 100,000): MET
KF cold bar (plain): first 2,000 bytes from the bytes in memory: median 39.95 ms (31.19, 49.09); bar (inside 100 ms): MET
KF cold bar (simd128): first 2,000 bytes from the bytes in memory: median 46.68 ms (42.78, 75.36); bar (inside 100 ms): MET
KF bar: MET (the plain build: the whole distribution a call a byte from the host MET, the cold time MET)
```

`/home/user/runs/kf/bar.txt`. The regime: 2026-12-25, 01:56 to 02:06 UTC, Intel(R) Xeon(R) Processor @ 2.10GHz, 4 cores
shared with other lanes, one thread, not pinned, `nice` 19, Node v22.24.0, rustc 1.95.0, release, no `wasm-opt`.

**On the idle machine.** The container restarted at 02:11 UTC on another processor (Intel(R) Xeon(R) Processor @
2.80GHz, model 85, stepping 7). The orchestrator ran the same commands on the same modules there with nothing beside
them, load near 1, the processor's share 1.00: `/home/user/runs/quiet/1225/kf_bar2.txt`, `kf_time2.txt`, `kf_cold.txt`.

| on the idle machine | the whole distribution, a call a byte | cold, first 2,000 bytes |
|---|---|---|
| plain | 123,249 (121,056 to 124,372) | 20.50 ms (19.97 to 21.55) |
| simd128 | 126,290 (72,195 to 148,130) | 21.93 ms (20.17 to 23.15) |

The two sets are readings on two processors: the second stands beside the first and replaces nothing.

## The rates

Bytes a second, the median (lowest to highest) of seven readings of 300,000 bytes after 100,000 thrown away; the stream
reads at 1.2081 bits a byte in every one. Loaded, the first processor, load 8.1 to 8.9 (`time_c8.txt`):

| rate | build | a call a byte | inside the module | native, just after |
|---|---|---|---|---|
| one probability | plain | 259,540 (207,215 to 449,573) | 314,021 (221,127 to 377,614) | 339,009 (299,516 to 402,775) |
| | simd128 | 274,085 (228,864 to 317,649) | 255,899 (214,819 to 343,247) | 356,574 (319,915 to 472,382) |
| whole distribution | plain | 108,891 (89,895 to 153,073) | 115,509 (105,003 to 141,186) | 230,618 (213,501 to 291,329) |
| | simd128 | 142,903 (120,190 to 164,803) | 153,147 (111,949 to 186,779) | 260,055 (182,821 to 319,988) |

The processor's share of the wall time and the same medians a processor second:

| rate | build | a call a byte | inside the module | native |
|---|---|---|---|---|
| one probability | plain | 0.61; 423,481 | 0.66; 435,068 | 0.57; 606,363 |
| | simd128 | 0.65; 414,891 | 0.59; 435,273 | 0.60; 599,872 |
| whole distribution | plain | 0.58; 194,095 | 0.65; 179,165 | 0.68; 350,406 |
| | simd128 | 0.63; 226,187 | 0.63; 229,239 | 0.70; 343,245 |

Idle, the second processor, share 1.00 (`/home/user/runs/quiet/1225/kf_time2.txt`):

| rate | build | a call a byte | inside the module | native, just after |
|---|---|---|---|---|
| one probability | plain | 216,744 (112,514 to 238,603) | 234,781 (169,435 to 236,450) | 371,922 (271,611 to 390,544) |
| | simd128 | 235,222 (218,052 to 249,327) | 239,942 (141,774 to 245,786) | 233,015 (229,626 to 354,638) |
| whole distribution | plain | 123,249 (121,056 to 124,372) | 114,581 (94,363 to 122,178) | 206,161 (183,291 to 215,400) |
| | simd128 | 126,290 (72,195 to 148,130) | 102,613 (73,675 to 145,436) | 210,454 (161,628 to 218,972) |

The median inside the module lies under the median a call a byte in three of the eight pairs of the two tables, so the
host's share of a call a byte is under the readings' own scatter.

**What the timed stream reads.** The place rule reads the second file at 0 to 3 bytes of history alone: the first 4
places of a stream, which lie in the 100,000 bytes thrown away. Every timed rate is the first file's; the second serves
a stream's or a window's first places. The cold time opens both files and reads the second at 4 of its 2,000 places; the
400 windows read it at 1,200 of their 51,200.

## The cold time

Seven instances, each in a Node process of its own; ms, the median (lowest to highest).

| machine | build | in all | compile | instantiate | copy the two files in | open | 2,000 bytes scored |
|---|---|---|---|---|---|---|---|
| loaded, first processor | plain | 39.95 (31.19 to 49.09) | 1.486 | 0.235 | 1.906 | 13.162 | 20.393 |
| | simd128 | 46.68 (42.78 to 75.36) | 5.163 | 0.263 | 2.017 | 13.557 | 25.522 |
| idle, second processor | plain | 20.50 (19.97 to 21.55) | 0.806 | 0.350 | 2.540 | 5.938 | 11.091 |
| | simd128 | 21.93 (20.17 to 23.15) | 0.755 | 0.350 | 2.745 | 6.011 | 11.471 |

The 2,000 bytes are scored by one byte's probability, a call a byte, as KW's are. Opening makes one pass over the
counts, which forms the three discounts of each length: 5.9 ms of the idle 20.5. The files do not carry the discounts;
27 numbers of f64 in the first file and 12 in the second take that pass away.

## Equal bits

`check.txt`: on ORIGIN-1's 400 windows (sha256 de937a05c65d9b3fa2684761dd4f28e91e890d84a9d03c04d9c2590bfae89d29) both
modules equal the native build bit for bit at 400 of 400 window means, 51,200 of 51,200 probabilities and 51,200 of
51,200 of their bits; the mean is 1.2563829097. The files read back give KR's per-window file byte for byte (sha256
132ca4bf81565b7168032bbc446a2af61a7d4d12e9827cec81d64105eec54661, `pack.txt`), and the native build made for the second
processor gives the first one's bits file byte for byte (`native_again.txt`). Every timed sum inside the module is the
native build's bit for bit. The logarithm is `libm::log2` on both builds, as KW settled it. At 2,000 places the largest
|sum - 1| of the distribution is 7.550e-15, bound 3.431e-14, and its entry for the byte that came is the one-byte
probability bit for bit at 2,000 of 2,000.

These are the reading before KE's mend of the discounts out of range (lane/ke 94726a7dd), the reading the row names. The
mended rule reads the same two files at 1.2563856195; this lane does not hold it.

| file | bytes | sha256 |
|---|---|---|
| `kr_c8_first.knt` | 3,895,864 (698,492 entries) | 6496476e220219caa5e5ba7790844c194d723fa73cb5def862cd4b40894d27a6 |
| `kr_c8_plain.knt` | 504,352 (67,115 entries) | e1a721f8c331940e48dabb968ea45cf0e2d62ec1abda1af682c801c0ec22d30d |
| `count_plain.wasm` | 104,796 | dc01f3382c22f79799b831f80cd9759adecc538b5e60429cf4ec5b40ca15250c |
| `count_simd128.wasm` | 114,099 | 20e49798c0deb30e621a65cf7e22e103d12097ecac0fdf7463ae9ee268441d88 |

KW's modules without this reader are 91,852 and 101,332 bytes. KW's reader in these modules gives what it gave: the
three tables' means and all bits equal, both builds (`check_kw.txt`), and KW's bar lines print again from KW's readings.

## No bar

- **Beside KN's reading at 7 bytes (KW, 4,400,224 bytes, 1.3723 bits a character), plain, a call a byte.** Idle, the
  second processor: one byte's probability 216,744 against 615,569, a ratio of 0.352; the whole distribution 123,249
  against 188,351, 0.654. Loaded, the first processor, each at its own load: 259,540 against 319,030 and 108,891 against
  117,807. KW's pursuit row asks for half of KN's rate: the whole distribution holds it on the plain build and
  `simd128` reads 0.461; one byte's probability does not hold it.
- **KQ's two files (1.3211056221), the same reader** (`time_kq8.txt`): the bits equal the native build's at 400 of 400
  windows on both builds and KQ's per-window file byte for byte. Timed on the second processor at load 14 to 19 with a
  third to a half of a core, the whole distribution a call a byte reads 22,866 bytes a second plain (19,648 to 36,295;
  69,505 a processor second) and 49,286 with `simd128` (45,734 to 56,467; 109,584). KR's files, plain, read
  194,095 a processor second at load near 8 on the first processor and 123,259 idle on the second: two processors, so
  no ratio is drawn between them. KR's files were not timed by the procedure under load on the second processor, and no
  reading here sets KQ's files against KR's at one load.
- **The tree's reader.** `ntree::TreeKq` is not timed. lane/kz's worktree was not clean when the bar's timings
  were done, so lane/kz is not merged here, by the lane's rule; its head has since taken KE's mended discounts, which
  move the bits this row names.
  The crate holds the exports for it (`kt_`, feature `tree`) and the scripts take the word `tree`; without
  `src/ntree.rs` that feature does not build on this branch, and nothing here has compiled or tested it.
- **Memory:** the node process's largest resident size is 70,840,320 bytes plain and 70,934,528 `simd128`, the scoring
  text and the stream in it; the module's memory is 7,798,784 bytes, 2,200,000 of them the timing's stream.

`nobar.txt` holds every one of these with its load.

## Choices the row left

- The rate that stands for the bar is the plain build's, a call a byte from the host, with the host's logarithm and sum.
- A place's history is the stream since its reset, so the first 8 places of a stream or a window use the place rule.
- The cold time scores by one byte's probability, KW's procedure. The row names no rate for it.
- The stream needs 2,200,000 bytes and the scoring text holds 2,000,000: it goes on at its first byte, as KW's does.
- One core is one thread, not pinned.

## Tests and plants

Native (`cargo test -p holon-count-wasm --test two`), 6 of 6: the reading against this crate's own statement of the row
on counts it forms itself, at every place, the first 8 included; the bits of the trainer's `Kq` on cuts; the sum of the
distribution inside `g(6L + 255)`, `g(k) = k u / (1 - k u)`, `u = 2^-53`, `L = C + 1`, derived at the test, and `prob` its
entry bit for bit; each refusal by its code with the bytes left to the host; a stream inside equal to the stream by
calls; the logarithm. `table_time.mjs check` holds the same through Node. `table_time.mjs again` forms every median,
lowest and highest again from the printed readings and holds each bar line to them (`again.txt`, green).

`barkf` refuses a time file that is not 100,000 thrown away, 300,000 a reading and seven readings, and a cold file that is
not seven fresh instances (one load is written for each) of 2,000 bytes. `cold` writes the count of bytes since the mend;
the bar's own cold files were written before it and have no such count, and their printed lines name seven instances and
2,000 bytes. On the bar's files `barkf` prints the five lines above unchanged.

`plants_kf.sh`: 30 planted faults, 13 run and 13 caught; **17 are not run**, and five of the six native tests have no
conviction for this reader's Rust. The unmutated tree was green on its ten items at 401163ddd, its module equal byte for
byte to the timed `count_plain.wasm`; the crates' sources have not changed since. After the mend the host's six timed and
bar items are green again and its twelve plants are caught again (`plants_mend_host.txt`, fbab2fac8). Caught: the second
file read at 8 bytes of history (by the native test and by the module's check, `plants.txt`), and twelve on the host:
fewer bytes timed, fewer scored cold, the verdict by the inside rate, by the `simd128` build, without the cold time,
silent on the share, a cold file of three instances let through, one of 1,900 bytes let through, the count of bytes not
written, a median off by one, the lowest taken as the first, a bar line held to nothing. Not run, each needing a build:
the place rule at `C` and at 3, the second file ignored, the discount of the shorter length in `dist` and in `prob`, the
raw count for the continuation count, the last byte skipped, a history of seven bytes, each build's own `log2` (native
and module), the window not cut, the stream that does not move, four on the refusals, and fewer bytes read by the native
example. `plants.txt` holds their names and the command; `tools/mend_build.sh` runs those 17 alone. No build slot came
in 3 h 56 min before the check. The mend's
job for them stood in the queue from 12:07 to 12:44 UTC, did not start, and was withdrawn: it edits this worktree.

## Commands and commits

The builds are of the sources of 68fe72dfe; they were started from the uncommitted tree that became
that commit, so `pack.txt` names its binaries, `kr` and `native_two`, as f57c087b9 CHANGED. The two files have the digests
above, and `native_two` built again at eb6964b89 gives the bits file byte for byte. The bar was read at eb6964b89, `again`
at 401163ddd, the plants at 401163ddd, cfead4d28 and fbab2fac8. Records under
`/home/user/runs/kf/`, each under its command, commit and load.

```text
engine/kernel/reason/two_build.sh <target> <out>;  engine/kernel/reason/table_build.sh <target> <out>
kr pack --c 8 --budget 4400248 --out <dir>
native_two bits <first>,<second> <windows.u8> <out.knw> <per-window file>
node table_time.mjs check <module> <first>,<second> <out.knw> <windows.u8> <scoring text> 1.2563829097
node table_time.mjs time|cold <module> plain|simd128 <first>,<second> <scoring text> [native_two] <out.json>
node table_time.mjs barkf <time plain> <cold plain> <time simd128> <cold simd128>
```

## Owed

- A phone's reading: no phone has run it.
- The tree's reader compiled, checked (1.2706577472 on KZ's trees) and timed the same way, on KZ's trees and KY's.
- KQ's files and KR's timed at one load.
- The 17 planted faults not run (`/home/user/runs/kf/tools/mend_build.sh`, one slot an item).
- A timing by a second hand: the independent check got no slot for one.
- The same reading under KE's mended discounts, at integration.
