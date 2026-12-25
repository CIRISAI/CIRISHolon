# KW: the counted table's speed in WebAssembly (R44)

**The bar is met, on both builds.** The 5-byte table (3,056,704 bytes, 1.5121 bits a character) gives its whole
256-way distribution at every byte at a median of **233,141 bytes a second** with `simd128` (lowest 223,571, highest
330,616) and **204,539** plain (137,344 to 269,485), a call a byte from the host, the host's logarithm and sum
included. The bar is 100,000. From the module's bytes and the table's bytes in memory to the first 2,000 bytes scored,
each by one byte's probability, takes a median of **16.94 ms** with `simd128` (13.48 to 30.81) and **18.13 ms** plain
(9.22 to 26.76). The bar is 100 ms. With the whole distribution formed at each of the 2,000 bytes, which carries no bar,
the same page takes 39.75 ms plain and 32.86 ms with `simd128` at load 15.7 to 15.9 (the attack's reading), and 13.48
and 12.59 ms on the quiet machine below. Before any timing the module's bits equal the native build's bit for bit on every table: 400 of 400 window
means and 51,200 of 51,200 predictions.

```text
KW bar: the 5-byte table's whole distribution in WebAssembly (plain, a call a byte): median 204539 bytes a second (lowest 137344, highest 269485; load 11.09 11.09 11.32 11.32 11.32 11.32 11.37); bar (at or over 100,000): MET
KW bar: the 5-byte table's whole distribution in WebAssembly (plain, inside the module): median 156461 bytes a second (lowest 145179, highest 238853; load 11.37 11.26 11.26 11.26 10.92 10.92 10.92); bar (at or over 100,000): MET
KW cold bar (plain): first 2,000 bytes from the bytes in memory: median 18.13 ms (9.22, 26.76); bar (inside 100 ms): MET
KW bar: the 5-byte table's whole distribution in WebAssembly (simd128, a call a byte): median 233141 bytes a second (lowest 223571, highest 330616; load 10.02 10.02 10.02 10.34 10.34 10.34 10.4); bar (at or over 100,000): MET
KW bar: the 5-byte table's whole distribution in WebAssembly (simd128, inside the module): median 277188 bytes a second (lowest 221974, highest 469801; load 10.4 10.4 10.4 10.36 10.36 10.36 10.36); bar (at or over 100,000): MET
KW cold bar (simd128): first 2,000 bytes from the bytes in memory: median 16.94 ms (13.48, 30.81); bar (inside 100 ms): MET
KW bar: MET (plain and simd128, a call a byte from the host)
```

**The regime of the bar's readings.** 2026-12-25, 00:10 to 00:20 UTC. Intel Xeon at 2.10 GHz (`/proc/cpuinfo`: "Intel(R) Xeon(R) Processor @
2.10GHz"), 4 cores shared, one thread of work, not pinned, `nice` 19, Node v22.24.0, load 9.6 to 11.4. The builds,
tests, trainings and readers of other lanes ran beside every reading, and this line's own readings of the other two
tables; each record names what held over a fifth of a core when it began. The readings got 0.46 to 0.63 of a core
(processor time over wall time), so a rate below is what about half of this machine's core gives. The module is the
trainer's Rust compiled, not the kernel.

## The rates

Bytes a second by the clock: the median of seven readings of 300,000 bytes after 100,000 thrown away, (lowest to
highest). The native rate is read straight after the two WebAssembly ways, by the same procedure, on this processor's
own build. The ratio is the call-a-byte median over the native one.

| table | rate | build | a call a byte | inside the module | native, just after | ratio |
|---|---|---|---|---|---|---|
| 3 bytes, 239,576 bytes | one probability | plain | 1,717,773 (1,286,891 to 1,784,722) | 1,804,629 (1,601,395 to 1,974,103) | 3,028,371 (2,057,646 to 3,791,650) | 0.567 |
| | | simd128 | 1,888,298 (1,743,194 to 1,980,921) | 1,913,322 (1,766,787 to 2,615,590) | 3,275,367 (2,810,233 to 5,303,340) | 0.577 |
| | whole distribution | plain | 307,247 (290,018 to 385,631) | 426,444 (245,525 to 462,447) | 566,961 (411,747 to 1,075,790) | 0.542 |
| | | simd128 | 434,037 (406,196 to 636,678) | 528,493 (411,204 to 594,278) | 605,449 (461,538 to 730,562) | 0.717 |
| 5 bytes, 3,056,704 bytes | one probability | plain | 624,831 (579,191 to 1,167,719) | 787,239 (570,857 to 1,105,542) | 771,332 (612,824 to 943,271) | 0.810 |
| | | simd128 | 889,191 (690,668 to 1,096,328) | 782,464 (694,885 to 934,065) | 1,073,026 (996,504 to 1,178,144) | 0.829 |
| | whole distribution | plain | 204,539 (137,344 to 269,485) | 156,461 (145,179 to 238,853) | 267,935 (250,153 to 378,838) | 0.763 |
| | | simd128 | 233,141 (223,571 to 330,616) | 277,188 (221,974 to 469,801) | 370,582 (354,097 to 541,936) | 0.629 |
| 7 bytes cut, 4,400,224 bytes | one probability | plain | 319,030 (312,459 to 407,383) | 398,013 (359,298 to 743,202) | 512,146 (395,976 to 897,309) | 0.623 |
| | | simd128 | 394,112 (360,569 to 484,979) | 441,078 (390,241 to 561,337) | 646,763 (512,321 to 685,145) | 0.609 |
| | whole distribution | plain | 117,807 (108,996 to 163,132) | 151,201 (108,921 to 208,936) | 237,163 (197,741 to 248,722) | 0.497 |
| | | simd128 | 219,626 (165,631 to 304,548) | 193,475 (162,086 to 200,883) | 235,476 (209,000 to 370,867) | 0.933 |

By the clock the host's share is under the load's own scatter: at 5 bytes the whole distribution reads faster a call a
byte than inside on the plain build and slower on `simd128`. The processor's time a byte, over the same readings:

| table | rate | plain: a call a byte, inside | simd128: a call a byte, inside |
|---|---|---|---|
| 3 bytes | one probability | 280, 262 ns | 254, 242 ns |
| 3 bytes | whole distribution | 1,865, 1,730 ns | 1,180, 1,153 ns |
| 5 bytes | one probability | 763, 727 ns | 660, 678 ns |
| 5 bytes | whole distribution | 2,807, 3,092 ns | 1,931, 1,871 ns |
| 7 bytes cut | one probability | 1,431, 1,315 ns | 1,232, 1,175 ns |
| 7 bytes cut | whole distribution | 4,180, 4,212 ns | 2,770, 2,754 ns |

A call a byte less the way inside the module runs from -285 to +135 ns over the twelve rows, and three of the twelve are
under zero, so the cost of the host's call is under the scatter of this reading and no bound on it is read here. `simd128` takes the whole
distribution in 0.61 to 0.69 of the plain build's processor time: that build holds the two-wide f64 product and quotient and the plain
one holds neither. KN's own native readings, at load 4.3 with 200,000 bytes thrown away and 1,800,000 read, were 599,687 whole
distributions and 1,840,666 probabilities a second at 5 bytes.

## The cold time

Seven instances, each in a Node process of its own, medians in ms (lowest to highest). The 2,000 bytes are scored by one
byte's probability a byte, which is what scoring asks; no distribution is formed.

| table | build | in all | compile | instantiate | copy the table in | open | 2,000 bytes scored |
|---|---|---|---|---|---|---|---|
| 3 bytes | plain | 11.53 (6.35 to 16.19) | 5.903 | 0.115 | 0.422 | 0.219 | 1.515 |
| | simd128 | 11.72 (2.53 to 18.91) | 8.646 | 0.116 | 0.367 | 0.231 | 1.376 |
| 5 bytes | plain | 18.13 (9.22 to 26.76) | 7.610 | 0.119 | 1.418 | 0.275 | 9.074 |
| | simd128 | 16.94 (13.48 to 30.81) | 5.959 | 0.108 | 1.619 | 0.283 | 8.497 |
| 7 bytes cut | plain | 23.65 (8.72 to 26.80) | 3.584 | 0.121 | 2.004 | 0.258 | 16.308 |
| | simd128 | 24.74 (19.17 to 37.87) | 3.312 | 0.123 | 2.186 | 0.281 | 19.572 |

The table is opened in place: the header and the directory are checked and no pass is made over the arrays.

The same page with the whole distribution formed at each of the 2,000 bytes, no bar. The attack read the 5-byte table at
load 15.7 to 15.9 on the 2.10 GHz processor, with its own host, both ways in the same minutes: plain 39.75 ms (38.32 to
49.09) against 24.97 (19.25 to 43.27) by one probability, `simd128` 32.86 ms (27.87 to 41.67) against 24.89 (19.49 to
32.56). `cold` prints both ways now; its quiet reading of the three tables is in the next section.

## The quiet machine, another processor

The container restarted at 02:11 UTC on 2026-12-25 on another processor. The orchestrator then ran this line's own
commands at 9338884e4 on the idle machine: Intel Xeon at 2.80 GHz (model 85, stepping 7), 4 cores, one thread, not
pinned, Node v22.24.0, load 0.61 to 1.56, processor time over wall time 1.00 for every WebAssembly rate. The modules and the tables are the same
bytes. These readings stand beside the ones above and replace none; the two processors' numbers are not compared. The
bar is met here as well.

```text
KW bar: the 5-byte table's whole distribution in WebAssembly (plain, a call a byte): median 264060 bytes a second (lowest 252339, highest 267632; load 1.48 1.48 1.48 1.48 1.44 1.44 1.44); bar (at or over 100,000): MET
KW bar: the 5-byte table's whole distribution in WebAssembly (plain, inside the module): median 256057 bytes a second (lowest 251688, highest 257966; load 1.44 1.4 1.4 1.4 1.4 1.4 1.37); bar (at or over 100,000): MET
KW cold bar (plain): first 2,000 bytes from the bytes in memory: median 8.33 ms (7.78, 8.49); bar (inside 100 ms): MET
KW bar: the 5-byte table's whole distribution in WebAssembly (simd128, a call a byte): median 384599 bytes a second (lowest 370747, highest 390257; load 1.29 1.29 1.29 1.29 1.29 1.26 1.26); bar (at or over 100,000): MET
KW bar: the 5-byte table's whole distribution in WebAssembly (simd128, inside the module): median 385396 bytes a second (lowest 380674, highest 390789; load 1.26 1.26 1.26 1.26 1.24 1.24 1.24); bar (at or over 100,000): MET
KW cold bar (simd128): first 2,000 bytes from the bytes in memory: median 8.22 ms (7.23, 12.04); bar (inside 100 ms): MET
KW bar: MET (plain and simd128, a call a byte from the host)
```

| table | rate | build | a call a byte | inside the module | native, just after |
|---|---|---|---|---|---|
| 5 bytes | one probability | plain | 564,775 (557,545 to 1,026,059) | 964,607 (693,299 to 1,076,990) | 1,245,958 (1,223,158 to 1,276,206) |
| 5 bytes | one probability | `simd128` | 1,031,994 (998,339 to 1,064,860) | 1,044,728 (735,801 to 1,095,334) | 1,269,737 (1,219,434 to 1,298,262) |
| 5 bytes | whole distribution | plain | 264,060 (252,339 to 267,632) | 256,057 (251,688 to 257,966) | 288,430 (264,986 to 390,296) |
| 5 bytes | whole distribution | `simd128` | 384,599 (370,747 to 390,257) | 385,396 (380,674 to 390,789) | 386,595 (364,239 to 389,321) |
| 7 bytes cut | one probability | plain | 615,569 (604,381 to 632,631) | 623,049 (416,198 to 631,248) | 763,263 (731,358 to 774,117) |
| 7 bytes cut | one probability | `simd128` | 610,568 (451,921 to 644,882) | 658,580 (643,672 to 693,152) | 760,558 (711,053 to 804,777) |
| 7 bytes cut | whole distribution | plain | 188,351 (121,744 to 192,796) | 194,127 (122,259 to 198,517) | 278,053 (274,593 to 279,827) |
| 7 bytes cut | whole distribution | `simd128` | 273,833 (148,740 to 280,168) | 282,684 (272,096 to 285,803) | 268,757 (261,076 to 277,604) |

| table | build | 2,000 bytes by one probability a byte, ms | by the whole distribution at each byte, ms |
|---|---|---|---|
| 3 bytes | plain | 4.72 (4.35 to 5.24) | 9.89 (8.65 to 17.50) |
| 3 bytes | `simd128` | 4.92 (4.67 to 5.67) | 10.34 (8.53 to 12.13) |
| 5 bytes | plain | 8.33 (7.78 to 8.49) | 13.48 (12.82 to 18.77) |
| 5 bytes | `simd128` | 8.22 (7.23 to 12.04) | 12.59 (10.96 to 17.57) |
| 7 bytes cut | plain | 10.27 (9.09 to 11.37) | 18.28 (15.87 to 20.19) |
| 7 bytes cut | `simd128` | 11.68 (10.58 to 14.28) | 15.76 (14.47 to 20.92) |

The 3-byte table's rates were not read on this machine. Records: `/home/user/runs/quiet/1225/kw_time2.txt`,
`kw_time7b.txt`, `kw_cold.txt`, `kw_bar2.txt` and their JSON files.

## What it means for the phone

The goal is 20,000 bytes a second steady and 2,000 bytes inside 100 ms. Here the 5-byte table gives a whole
distribution at every byte at 11.7 times that speed (10.2 plain). It scores its first page by one byte's probability a
byte in a sixth of that time (16.94 and 18.13 ms), and with the whole distribution at every byte of the page in 32.86 to
39.75 ms at the attack's load, two fifths of it at most. The
7-byte table in 4.4 MB, 1.3723 bits a character, holds 5.9 times the speed on the plain build and 11.0 with
`simd128`, and a phone's own reading is the page's.

## Equal bits

| table | bytes | sha256 | native mean bits | window means equal | predictions equal |
|---|---|---|---|---|---|
| 3 bytes, first 3,072,000 bytes | 239,576 | 9cee04ef843298d6bf6e891cf58faabdbb9eb74c4a450d53a49f8d47f5feb469 | 1.883846777 | 400 of 400, both builds | 51,200 of 51,200 |
| 5 bytes, first 3,072,000 bytes | 3,056,704 | 1710218bd8620cb6aa22c07d9b9f12eb885cd4b8f658bf101d3b5a72316e88d3 | 1.512135718 | 400 of 400, both builds | 51,200 of 51,200 |
| 7 bytes, whole file, cut by whole contexts within 4,400,248 bytes | 4,400,224 | 4ac34c3515f71e796d842e900784af4f4dd0c82b1805c6eaa025c568eaea5500 | 1.372291528 | 400 of 400, both builds | 51,200 of 51,200 |

The first two files are KN's byte for byte. The third gives KN's 1.3723 at KN's 4,400,224 bytes and 781,538 entries.
The probabilities are sums, products and quotients of f64 and are equal on both builds. The logarithm is a library
call: `f64::log2` is glibc's natively and musl's in the module, and they part at 423, 432 and 351 of the 51,200
predictions of the 3-, 5- and 7-byte tables (`native_table bits` prints the counts: `/home/user/runs/kw/mend/check.txt`). Read by `ntable::window_bits` with each build's own `log2`, the window means are
equal on 399, 400 and 399 of 400 windows. The crate takes `libm::log2` on both builds, and with it every one is
equal. In every timed reading the module's sum of bits inside equals the native build's bit for bit (84 readings).

## Commands and commits

Modules: `count_plain.wasm`, 91,852 bytes, sha256 f32848059e4f4636508d575555c16dd747f600c017b753b39ac2be62d0e14ea2;
`count_simd128.wasm`, 101,332 bytes, sha256 6be759a2269bdd48d54a697fe575fc2944dbdca71a5c902f59dc01589da7daa5; rustc
1.95.0, no `wasm-opt`. Built at 70c063592; the crate's `src`, its example and the host are the same at cea6312f4, the
commit of the reads. Each record under `/home/user/runs/kw/` carries its command and commit above it.

```text
engine/kernel/reason/table_build.sh /home/user/targets/kw /home/user/targets/kw/out
native_table pack c3|c5|c7cut <training text> <table.knt>;  native_table bits <table.knt> <windows.u8> <table.knw>
node table_time.mjs check <module> <table.knt> <table.knw> <windows.u8> <scoring text> <mean bits>
node table_time.mjs time  <module> plain|simd128 <table.knt> <scoring text> <native_table> <time.json>
node table_time.mjs cold  <module> plain|simd128 <table.knt> <scoring text> <cold.json>
node table_time.mjs bar   <time plain> <cold plain> <time simd128> <cold simd128>
```

The records: `tables.txt`, `check_*.txt`, `time_*.txt`, `cold_*.txt`, `bar.txt`, `cpu.txt`; `reads.sh` and `cpu.mjs`
there made them. After the attack: `mend/check.txt` (the native bits and the six checks again, made by `mend/owed.sh`),
`mend/reproduce.txt` (the attack's three faults passing the earlier host), and the quiet machine's records above.

## Choices the row left

- The stream needs 2,200,000 bytes and the scoring text holds 2,000,000: after its last byte the stream goes on at its
  first. The seven readings are seven consecutive stretches.
- A fresh instance is a fresh Node process: V8 keeps a compiled module's code for the life of a process.
- The rate that stands for the bar is the one with a call a byte from the host. The cold bar is read on the 5-byte table.
- The 7-byte table's 4,400,248 bytes are the cut's budget; the file is 4,400,224.
- One core is one thread of work, not pinned to a core.
- The native rates are read on a build for this processor (`target-cpu=native`), as KN's were.

## Tests and plants

Native (`cargo test -p holon-count-wasm`), 4 of 4: a window's bits are the count table's with no byte before the
window; the distribution sums to one within `g(3L + 255)` and its entry holds `prob` within `2 g(3L) / (1 - g(3L))`,
`g(k) = k u / (1 - k u)`, `u = 2^-53`, `L` the lengths read (the derivation stands at the test); each refusal by its
name; a stream inside the module equals the same stream by calls. Through Node (`check`), the same on the three tables
and both builds, 6 of 6 green: the largest |sum - 1| is 8.660e-15 (bound 3.031e-14) and the largest difference of
`dist` and `prob` 3.039e-16 of `prob` (bound 3.997e-15), both on the 5-byte table. `time` holds every count it prints
against the module's own count of the bytes it read, and every sum against the native build's.

The printed times are held too, since the attack found that no test read them. Every timed reading, WebAssembly's and the
native build's, and every cold total lies between two brackets read by clock calls of their own, one opened before the
clock and closed after it, one inside it; the slack is one nanosecond, the clock's step. Every median, lowest and highest
is held by what it is, with no sort: one of the readings, none outside the range, more than half at or under the median and
more than half at or over it. A cold total equals the sum of its five parts to the same step. The cold page's two ways
read the same bits within the bound derived at `cold`. The bar's own readings were printed before these checks stood; the
modules and the arithmetic are the same, and the quiet machine's readings passed them.

`table_plants.sh`: the unmutated copy green on every test (three times), then 21 of 21 planted faults caught, each by a red
test and none by a broken build, at cea6312f4. Two of the first run's were not caught, and each named a missing test: the logarithm's
plant changed the module alone, where the two libraries are one, and changes both builds now; and a refused file's bytes
stay the host's, which is tested now.

After the attack the script holds 33 plants, and each of the 33 is caught by a red test. The twelve new ones include the
attack's three (the median is the highest; the seconds halved; the compile left out of the cold time), which the earlier
host passed as green. They ran in two ways on the 2.80 GHz processor: the 17 that change Rust through the script, one slot
an item, its unmutated copy green in each of three parts (`mend/plants1.txt` to `plants3.txt`, `plant26.txt`); the 16 that
change the host alone by the script's own lines on the built module (`mend/hostplants.sh`, `hostplants.txt`). The queue's
three parts were stopped once their Rust plants were done, so no single run of the script holds all 33. The native tests
are 4 of 4 green and `check` 6 of 6 on that processor, and both modules rebuilt from the mended tree are the timed
modules byte for byte.

## Not claimed

- No phone has run it.
- Kneser and Ney's reading is not timed here; it is read once KQ's reader of its two files stands.
- The bar's own readings were taken on a loaded machine that gave each about half a core. The quiet readings are another
  processor's, so no reading says what the first processor gives when quiet.
- No reading resolves what the host's call a byte costs.
- The whole distribution at each byte of the cold page carries no bar.
