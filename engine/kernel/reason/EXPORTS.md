# The exporter's files (`f2r export`, R52)

What `f2r export` writes, file by file, so that a reader can be made from this page alone. It holds no value read on
any model. The command is `examples/f2r.rs` of `engine/crates/holon-reason-train`; the code is `src/exports.rs`; the
tests are `tests/exports.rs`; the planted faults are `plants_exports.sh`; `build.rs` and `src/gitstate.rs` bake the
checkout the binary is built from into it. It serves the files RATCHET's plans BEATQ-1
(section 2 and section 9) and BEATQ-3 (section 2) name. The writers' `f2r logp`, `set`, `score`, `split` and `table`
are unchanged; `split` also reads a set's `windows.ctx` (below).

## The command

```
f2r export --arm a|b|c|d|e --seed S (--weights W | --start PATH) --text PATH --sha256 HEX --windows RULE --out DIR
           --logp full|target|full,target [--logp64] [--stages a,b,.. [--stages-first K]] [--ctx]
```

Every flag once. `--logp64` and `--ctx` take no value; every other flag takes one.

- `--arm`: the arm. Arm (f) and v6 are refused (arm (f) predicts on its read path and holds no 128 rows of 256 a
  window).
- `--seed S`: the model's seed, written to the manifest. A weights file named `arm_<tag>.s<N>.<steps>.bin` with
  `N != S` is refused; so is a name `arm_<tag>.…` whose tag is not the arm's.
- `--weights W`: an HRT1 file ("HRT1", u32 count of tensors, then for each tensor a u32 length and that many f32,
  little-endian), its tensors in the order of `beat.rs` `tensors` for the arm; counts or lengths that differ are refused.
  That order: `wte` (256 x 192, row `v` the 192 numbers of byte `v`), `wpe` (256 x 64 for an arm of five sets used in
  each of the three frames; 256 x 192 for an arm of fifteen sets), then for each set `s` in turn four tensors, an attention set
  `set<s>.attn.ln.weight` (192), `set<s>.attn.ln.bias` (192), `set<s>.attn.qkv` (576 x 192), `set<s>.attn.proj`
  (192 x 192), a feed-forward set `set<s>.mlp.ln.weight` (192), `set<s>.mlp.ln.bias` (192), `set<s>.mlp.fc`
  (768 x 192), `set<s>.mlp.proj` (192 x 768); then `ln_f.weight` (192), `ln_f.bias` (192); then `group_scale` (3)
  for an arm that turns or scales its groups, and `theta` (6) for an arm that rotates. RATCHET's sheet
  (`beatq1_sheet.md` section 3.4) gives the same table.
- `--start PATH`, in place of `--weights`: the arm's untrained net, drawn as the trainer draws it
  (`Net::new(arm, SplitMix64(stream_seed(S, "init")))`, `stream_seed(s, name) = (s << 32) + the sum of the name's
  bytes`), is written to `PATH` as HRT1, and the export reads it. The name of `PATH` must be `arm_<tag>.s<S>.0.bin`,
  the name the trainer gives its own start (`f2 train ... --save-start`). If a file is at `PATH` already it is kept
  when it equals the drawn start byte for byte, and the export is refused when it does not. A `PATH` inside `--out`
  is refused (both made absolute against the working directory, `.` and `..` taken by their text, no link followed),
  so that the output directory holds the listed files alone. The start file and its folder are made only after every
  check has passed.
- `--text PATH --sha256 HEX`: the text, refused when its sha256 is not `HEX`. ORIGIN-1's scoring text (sha256
  `325732e6a1c58f4ddb8df8ce5e7243a6b49adb2cef6c8b35aa3caee1d10d7144`) is placed at byte 80,000,000 of
  `TinyStories-train.txt`; every other text is a file of its own from byte 0.
- `--windows RULE`, one of:
  - `score400`: ORIGIN-1's 400 scoring starts, NumPy's `default_rng(20261208).choice(len - 130, 400, replace=False)`
    in the order returned, `len` the text's length (at least 20,130 bytes);
  - `stride:START:STRIDE:COUNT`: window `j` at `START + STRIDE j`, `j = 0 .. COUNT - 1`; the first window that leaves
    the text is found in 128-bit arithmetic before any start is held, so a stride whose windows pass 2^64 is refused
    and never wraps;
  - `train:SEED:FIRST:COUNT`: the training stream's draws `FIRST .. FIRST + COUNT - 1`, draw `i` the `i`-th call
    (from 0) of `below(len - 516)` on the stream `SplitMix64(stream_seed(SEED, "windows"))`, taken in order (a
    training run takes 16 draws a step: draw index = step x 16 + slot). `FIRST + COUNT` past 2^64 is refused. The
    generator, every operation modulo 2^64:

    ```
    stream_seed(S, NAME) = S * 2^32 + (the sum of the bytes of NAME)     ("windows": 779; "init": 436)
    next():   state = state + 0x9E3779B97F4A7C15
              z = state
              z = (z XOR (z >> 30)) * 0xBF58476D1CE4E5B9
              z = (z XOR (z >> 27)) * 0x94D049BB133111EB
              return z XOR (z >> 31)
    below(n): (next() * n) >> 64, the product taken exactly in 128 bits
    ```

  - `list:PATH`: the starts in the file `PATH`, u64 little-endian, no header, at least one, in the file's order.
  A count whose starts (8 bytes each) cannot be held in memory is refused, not aborted. A window is the 129 bytes
  from its start. A window that leaves the text, or whose bytes meet the sealed range
  (bytes 84,000,000 to 89,999,999 of `TinyStories-train.txt`) at the text's place in its file, is refused.
- `--out DIR`: the output directory; refused when it exists and is not empty.
- `--logp full`: write `logp.f32`; `--logp target`: write `logp_target.f32`; `--logp full,target`: both.
- `--logp64`: write `logp64.f32`; refused when the rule has fewer than 64 windows.
- `--stages a,b,..`: write `stage_SS.f32` for these stages, each once, rising, each in `0 .. 15` for a 15-write arm.
  `--stages-first K`: those files hold the first `K` windows only (`1 <= K <= N`); without it, all `N`.
- `--ctx`: write `windows.win` and `windows.ctx`; refused when a window starts at byte 0 or the byte before a window
  meets the sealed range.

Every refusal is printed as `f2r: <reason>` on standard error with exit status 2, before the output directory or the
start file is made. On success the command prints one line:

```
export arm <tag> s<S> windows <RULE> N <N>: <b, 4 decimals> bits a character (<b, 9 decimals>) from logp; <f, 4 decimals> bits a character (<f, 9 decimals>) from forward's nats; <count> files
```

`b` is the mean over windows of the window's mean of `-logp` at the byte that came, over ln 2, summed in f64; `f` is
the same from the forward pass's own nats (on `score400` it is the trainer's score, bit for bit). The two numbers are
the writers' `f2r logp` line's.

## The files

`N` is the rule's count of windows. Every number is little-endian; no file has a header. Window `j`'s bytes are
`win[j][0 .. 128]`; the net reads bytes 0 to 127 and its row `p` (`p = 0 .. 127`) predicts byte `p + 1`.

| file | written | shape | type | entry |
|---|---|---|---|---|
| `win.u8` | always | `N x 129` | u8 | the window's 129 bytes of the text |
| `starts.u64` | always | `N` | u64 | the window's start, an offset into the text |
| `logp.f32` | `--logp full` | `N x 128 x 256` | f32 | at `(j, p, v)`: the natural log of the net's probability that byte `p + 1` is `v`, `ln` taken in f64 of the f32 probability, stored as f32 |
| `logp_target.f32` | `--logp target` | `N x 128` | f32 | at `(j, p)`: `logp.f32`'s entry at `(j, p, win[j][p + 1])`, the same f32 bits |
| `logp64.f32` | `--logp64` | `64 x 128 x 256` | f32 | `logp.f32`'s entries for windows `0 .. 63` |
| `stage_SS.f32` | `--stages` | `K x 128 x 192` | f32 | at `(j, p, a)`: the stream before write `SS` (stage 0 the embedding, stage 15 the stream the read-out's norm reads), window `j < K`, position `p`, number `a`; two-digit `SS` |
| `windows.win` | `--ctx` | `N x 128` | u8 | the window's bytes 0 to 127 |
| `windows.ctx` | `--ctx` | `N x 130` | u8 | the byte before the window, then its 129 bytes |
| `manifest.json` | always | | JSON | below |

Byte offsets: `logp.f32` entry `(j, p, v)` at `((j * 128 + p) * 256 + v) * 4`; `logp_target.f32` entry `(j, p)` at
`(j * 128 + p) * 4`; `stage_SS.f32` entry `(j, p, a)` at `((j * 128 + p) * 192 + a) * 4`.

In an arm whose groups turn at a frame's close ((a) and (d)), the three groups of 64 numbers stand turned one place at
stages 5 to 9 and two places at stages 10 to 14, and in their first order at stages 0 to 4 and 15; the manifest's
`turned` says it for each stage written.

**One name a file.** `win.u8` (129 bytes a window), `windows.win` (128) and `windows.ctx` (130) are three files. The
reasoning tier's reader (`engine/kernel/reason/SHEET.md`, section 2) reads `windows.win` and `windows.ctx`, as
`f2r set` writes them; RATCHET's plans read `win.u8`. `f2r split --logp DIR` reads `win.u8`; in a directory without
it, it reads the same 129 bytes from each record of `windows.ctx` (bytes 1 to 129), and when both are present and
differ it refuses.

## The manifest

`manifest.json` is one JSON object, one member a line, in this order:

| member | value |
|---|---|
| `tool` | `"f2r"` |
| `command` | every argument of the command as given, the program's name first, as a list of strings |
| `arm` | the arm's tag |
| `seed` | `S`, a number |
| `steps` | the field of the weights file's name after the seed (`"1500"`, `"r500"`, `"0"`), a string; `null` when the name has no such field |
| `start` | `true` for `--start`, else `false` |
| `weights` | the weights file's path as given |
| `weights_sha256` | its sha256 |
| `text` | the text's path as given |
| `text_sha256` | its sha256, lower case |
| `windows` | the rule as given |
| `list`, `list_sha256` | for `list:PATH` alone: the path and the list file's sha256 |
| `n` | `N` |
| `positions` | `128` |
| `commit` | `git rev-parse HEAD` of the checkout the binary was built from, read by `build.rs` at build time in the crate's directory (the directory `HRT_GIT_DIR` names when it is set at build time) and baked into the binary; `null` when it was built outside a checkout. The checkout as it stands when the export runs is not read, so a binary run after its checkout moved names the commit it was built from |
| `commit_clean` | whether `git status --porcelain --untracked-files=no -- .` in that directory printed nothing at build time; `null` when `commit` is |
| `logp` | the forms written: `["full"]`, `["target"]` or `["full", "target"]` |
| `logp64` | `true` or `false` |
| `stages` | a list, one object a stage written: `{"stage": s, "file": "stage_SS.f32", "turned": t, "windows": K}`; `[]` when none |
| `ctx` | `true` or `false` |
| `files` | a list, one object a file the command wrote into the directory other than the manifest, in the order of the table above: `{"name": ..., "bytes": ..., "sha256": ...}` |

The directory holds exactly the files `files` lists and `manifest.json`. The start's HRT1 file is named by `weights`
and `weights_sha256`, not by `files`.

## The commands of RATCHET's plans

BEATQ-1 section 9 lists 60 exports; each is one of these, with `<w>` the trained weights `arm_<tag>.s<S>.1500.bin`
(or `--start .../arm_<tag>.s<S>.0.bin` for a start), `<score>` the scoring text and `<valid>` TinyStories-valid:

```
f2r export --arm <tag> --seed <S> --weights <w> --text <score> --sha256 325732e6a1c58f4ddb8df8ce5e7243a6b49adb2cef6c8b35aa3caee1d10d7144 --windows score400 --logp full,target --stages 11,15 --out <dir>/score400
f2r export --arm <tag> --seed <S> --weights <w> --text <score> --sha256 325732e6a1c58f4ddb8df8ce5e7243a6b49adb2cef6c8b35aa3caee1d10d7144 --windows stride:0:129:15503 --logp target --logp64 --out <dir>/stride
f2r export --arm <tag> --seed <S> --weights <w> --text <valid> --sha256 94e431816c4cce81ff71e4408ff8d3bda9a42e8d2663986697c3954288cb38b4 --windows train:<S>:0:24000 --logp target --logp64 --out <dir>/T
f2r export --arm <tag> --seed <S> --weights <w> --text <valid> --sha256 94e431816c4cce81ff71e4408ff8d3bda9a42e8d2663986697c3954288cb38b4 --windows list:<hlists>/<S>.u64 --logp target --logp64 --out <dir>/H
```

For the exploring arm (a) the stride, T and H exports add `--stages 15 --stages-first 2000` (stride) and
`--stages 15 --stages-first 500` (T and H). Gate C6's trainer file: `f2 train --arm <tag> --seed 9 --valid <valid>
--steps 0 --save-start --out <dir>` writes `arm_<tag>.s9.0.bin`, which `tests/exports.rs` holds equal to the
export's `--start` file.

**Gate R7f's stage 14.** Gate R7f's plant (BEATQ-1 section 6) offers stage 14 as stage 15, so the gate reads a
stage-14 stream; none of the 60 exports writes one (`score400` writes stages 11 and 15). One gate export on the
exploring pair, outside the 60, writes it; the BEATQ-1 driver made it at 06:58 UTC on 2026-12-25 (queue job
`ag-bq1-stage14`, binary built at `39c6490cd`, into `/home/user/runs/beatq1-build/stage14/a.s9.score400`):

```
f2r export --arm a --seed 9 --weights <explore>/arm_a.s9.1500.bin --text <score> --sha256 325732e6a1c58f4ddb8df8ce5e7243a6b49adb2cef6c8b35aa3caee1d10d7144 --windows score400 --logp target --stages 14,15 --out <gate dir>/a.s9.score400
```

Its manifest gives stage 14 `turned` 2, and its `stage_15.f32` (sha256 `c343281807520cba8094073a6408cb992ba0d8710a0a5ea6f24071179d98b5d0`) equals
the `score400` export's in `/home/user/runs/exports/out/a.s9.score400` byte for byte. The frozen plan is not edited.

## What the plans ask that `f2r export` does not write

- Arm (f) (BEATQ-3's F1500 and F500): refused, as above.
- The kernel's process K (BEATQ-3), the counted table T5 (BEATQ-3's gates T5-FAR and T5-MEM), arm (a) with attention
  masked to 16 bytes (BEATQ-3's A16): no exporter here reads KD's tables files, a counted table, or a masked arm.
- BEATQ-3's `swap` rule, whose windows are not the text's bytes at their starts: `f2r export` writes every `win.u8`
  from the text at the rule's starts.
- The H lists (BEATQ-1 section 3.2, BEATQ-3 section 3.6) are RATCHET's: `list:PATH` reads such a list once it is
  written in the format of `starts.u64`.
