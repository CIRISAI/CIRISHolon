# Line warm (machine 20): law 7's liquid at 320, 340 and 360 K, and the pull of its face at 300 K

28 December 2026. The note is `notes/VALUES.md`, part "warm". Every walk has 600 molecules of law 7, a step of
5 fs, coins, each molecule's own widths over 200 steps and four baths held over 1 ps. A group is four slabs with hot
starts of 10, 11, 12 and 13 ps and seeds 1001 to 1004. A walk's second half is read. An error is over the four
slabs. No real value is set beside a row here.

## What is built
- `face5g.mjs`: a copy of `walk5g.mjs`'s walk that forms the push on the slab's sides for the liquid. It imports
  the tier's modules and changes no file of the tier.
- `read.mjs`: a group's row, its two halves, its quarters, the potential's slope and whether it is at rest.
- `liquid.sh` and `face.sh`: the queues, four walks at once under `nice -n 19`.
- `walks/`: every walk's lines. `walks/b1/`: the first short walks.

## The editions
- The tree began with the second edition, sha256 `78735eee…`. The classical walks at 320 and 340 K ran on it.
- At 00:12 UTC on 28 December the line took edition 3b from `claude/water-runs-15` at commit `97254e567`:
  `kernel_s5g.wasm` of sha256 `a29303dca3890320859f57f627a683eb2bb73e21ec525fe2d05829174346f68e`, with
  `walk5g.mjs`, `scripts5g.mjs`, `pins5g.json`, `pins5g.sha256` and `src_s5g`. `sha256sum -c pins5g.sha256` reads
  six files OK.
- The classical walks at 360 K and the classical face walks began after that, on edition 3b with rates of zero.
  Their first line says "the baths' noise 0 and 0 a ps".
- Check: 120 waters at 300 K, 2 ps past 1 ps hot, seed 1001, classical. Edition 3b's four lines equal the second
  edition's in every digit printed (`walks/b1/w3bclassical_1.txt` beside `walks/b1/wclassical_1.txt`).
- Every spread walk of this line is on edition 3b, with the baths' noise at 10 and 40 a ps.

## First things
- B1: `node walk5g.mjs s300n120_1 300 2 1 --count 120 --every 0.5` runs to its end in 4.0 s (second edition).
- The cost on this machine, one walk alone, 600 molecules, 2 ps past 1 ps hot and 1 ps at the bath, second edition:
  26 s for the classical walk and 36 s for the spread walk. A classical walk of 100 ps, four at once, ends in
  14 minutes.

## Part 1: the liquid at 320, 340 and 360 K

The bar, written in the note before any walk: the density's error over the four slabs is at most 0.0010 g/cm3.

Commands, from `engine/kernel`: `bash water_runs/values/warm/liquid.sh classical`, which runs for each bath `K`
and each slab `i` of 1 to 4

    node walk5g.mjs cK_i K 100 (9+i) --mode classical --kind 1 --widths own --seed (1000+i) --out DIR

and `node water_runs/values/warm/read.mjs` for the rows.

### The classical walk: 100 ps a walk, 50 ps left out, 50 ps read

| bath, K | module | density, g/cm3 | potential, kJ/mol | `V_s − V`, kJ/mol | slope, J/mol a ps | at rest | bar |
|---|---|---|---|---|---|---|---|
| 320 | `78735eee` | 1.0032 ± 0.0018 | −42.951 ± 0.039 | 2.3486 ± 0.0031 | −2.89 ± 1.89 | yes | missed |
| 340 | `78735eee` | 0.9956 ± 0.0016 | −41.512 ± 0.016 | 2.1233 ± 0.0013 | −0.04 ± 1.94 | yes | missed |
| 360 | `a29303dc`, rates 0 | 0.9823 ± 0.0012 | −40.082 ± 0.010 | 1.9209 ± 0.0008 | −0.15 ± 1.15 | yes | missed |

| bath, K | heats: travel and three turnings, K | places at, K | widths: Å, then three in rad |
|---|---|---|---|
| 320 | 320.02 ± 0.02, 320.00 ± 0.07, 320.00 ± 0.04, 319.97 ± 0.01 | 315.88 ± 0.07 | 0.0263, 0.1334, 0.0808, 0.0985 |
| 340 | 340.00 ± 0.01, 340.00 ± 0.03, 339.98 ± 0.10, 339.97 ± 0.05 | 335.92 ± 0.04 | 0.0256, 0.1305, 0.0789, 0.0964 |
| 360 | 359.99 ± 0.02, 359.99 ± 0.02, 360.02 ± 0.05, 360.00 ± 0.07 | 356.04 ± 0.06 | 0.0249, 0.1277, 0.0770, 0.0944 |

| bath, K | density by walk, g/cm3 | first and second half of the part read, g/cm3 |
|---|---|---|
| 320 | 1.0076, 1.0041, 1.0016, 0.9995 | 1.0043 ± 0.0016, 1.0021 ± 0.0036 |
| 340 | 0.9928, 0.9983, 0.9929, 0.9985 | 0.9935 ± 0.0026, 0.9977 ± 0.0013 |
| 360 | 0.9857, 0.9800, 0.9823, 0.9813 | 0.9822 ± 0.0017, 0.9825 ± 0.0019 |

- Every group is at rest by the note's two tests.
- The bar is missed at each bath: the errors are 0.0018, 0.0016 and 0.0012 g/cm3 over 50 ps read.
- A width's error over the four slabs is under 0.00005 in its unit.

### The spread walk

Not walked yet: the walks are queued behind the classical face walks.

## Part 2: the pull of the liquid's face at 300 K

The bar, written in the note before any walk: the pull's error over the four slabs is at most 3 mN/m.

How it is formed. At every look of 0.05 ps the host lays the slab's molecules in two twins whose two sides are
strained by 0.002 either way, the heights held, each water carried whole by its middle's centre (`g_side`). The
push on the sides is `P = (2 R T − de/dε) / (2 v)`, with `e` the potential a molecule, `T` the bath's kelvin and
`v` a molecule's volume at the slab's inner density. Under the spread walk `e` is the mean of the two sides'. The
slab's thickness is `t = N v / A`. The pull of a face is `−P t / 2`, and 1 MPa Å is 0.1 mN/m. The inner density
leaves the product `P t`.

Checks on 120 waters at 300 K, 2 ps, seed 1001 (`walks/b1/`):
- The face host's walk equals `walk5g.mjs`'s in every digit of the density, the potential, the temperature and the
  springs, under both walks and on both editions. Forming the push does not move the walk.
- The twins' strain moves the reading. On the same looks the pull at a strain of 0.002 reads 2.2 to 2.9 mN/m over
  the pull at 0.001, and the pull at 0.004 reads 1.0 to 1.3 mN/m over it, under both walks. So the face walks
  form the pull at 0.001 and 0.004 too, at every fifth look, and the row tells the three.

Not walked yet: the classical face walks are under way.

## Not done
- The spread rows of part 1 and both rows of part 2.
- The rows on the fourth edition, which the leading session has not named.
