# KW: the counted table's speed in WebAssembly (R44)

**The bar is met, on both builds.** The 5-byte table (3,056,704 bytes, 1.5121 bits a character) gives its whole
256-way distribution at every byte at a median of **233,141 bytes a second** with `simd128` (lowest 223,571, highest
330,616) and **204,539** plain (137,344 to 269,485), a call a byte from the host, the host's logarithm and sum
included. The bar is 100,000. From the module's bytes and the table's bytes in memory to the first 2,000 bytes scored
takes a median of **16.94 ms** with `simd128` (13.48 to 30.81) and **18.13 ms** plain (9.22 to 26.76). The bar is
100 ms. Before any timing the module's bits equal the native build's bit for bit on every table: 400 of 400 window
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

**The regime.** 2026-12-25, 00:10 to 00:20 UTC. Intel Xeon at 2.10 GHz (`/proc/cpuinfo`: "Intel(R) Xeon(R) Processor @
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
byte than inside on the plain build and slower on `simd128`. The processor's time a byte, over the same readings, parts them:

| table | rate | plain: a call a byte, inside | simd128: a call a byte, inside |
|---|---|---|---|
| 3 bytes | one probability | 280, 262 ns | 254, 242 ns |
| 3 bytes | whole distribution | 1,865, 1,730 ns | 1,180, 1,153 ns |
| 5 bytes | one probability | 763, 727 ns | 660, 678 ns |
| 5 bytes | whole distribution | 2,807, 3,092 ns | 1,931, 1,871 ns |
| 7 bytes cut | one probability | 1,431, 1,315 ns | 1,232, 1,175 ns |
| 7 bytes cut | whole distribution | 4,180, 4,212 ns | 2,770, 2,754 ns |

A call a byte costs at most 135 ns of processor time beside the module's own work. `simd128` takes the whole
distribution in 0.61 to 0.69 of the plain build's processor time: that build holds the two-wide f64 product and quotient and the plain
one holds neither. KN's own native readings, at load 4.3 with 200,000 bytes thrown away and 1,800,000 read, were 599,687 whole
distributions and 1,840,666 probabilities a second at 5 bytes.

## The cold time

Seven instances, each in a Node process of its own, medians in ms (lowest to highest).

| table | build | in all | compile | instantiate | copy the table in | open | 2,000 bytes scored |
|---|---|---|---|---|---|---|---|
| 3 bytes | plain | 11.53 (6.35 to 16.19) | 5.903 | 0.115 | 0.422 | 0.219 | 1.515 |
| | simd128 | 11.72 (2.53 to 18.91) | 8.646 | 0.116 | 0.367 | 0.231 | 1.376 |
| 5 bytes | plain | 18.13 (9.22 to 26.76) | 7.610 | 0.119 | 1.418 | 0.275 | 9.074 |
| | simd128 | 16.94 (13.48 to 30.81) | 5.959 | 0.108 | 1.619 | 0.283 | 8.497 |
| 7 bytes cut | plain | 23.65 (8.72 to 26.80) | 3.584 | 0.121 | 2.004 | 0.258 | 16.308 |
| | simd128 | 24.74 (19.17 to 37.87) | 3.312 | 0.123 | 2.186 | 0.281 | 19.572 |

The table is opened in place: the header and the directory are checked and no pass is made over the arrays.

## What it means for the phone

The goal is 20,000 bytes a second steady and 2,000 bytes inside 100 ms, and here the 5-byte table gives a whole
distribution at every byte at 11.7 times that speed (10.2 plain) and its first page in a sixth of that time. The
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
call: `f64::log2` is glibc's natively and musl's in the module, and they part in the last place at 432 of the 51,200
predictions of the 5-byte table. Read by `ntable::window_bits` with each build's own `log2`, the window means are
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
there made them.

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

`table_plants.sh`: the unmutated copy green on every test (three times), then 21 of 21 planted faults caught, each by a red
test and none by a broken build, at cea6312f4. Two of the first run's were not caught, and each named a missing test: the logarithm's
plant changed the module alone, where the two libraries are one, and changes both builds now; and a refused file's bytes
stay the host's, which is tested now.

## Not claimed

- No phone has run it.
- Kneser and Ney's reading is not timed here; it is read once KQ's reader of its two files stands.
- The machine was loaded and gave each reading about half a core; no reading was taken on a quiet one.
