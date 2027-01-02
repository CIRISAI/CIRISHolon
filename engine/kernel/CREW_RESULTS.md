# Crew results: the ruled walk of many walkers runs

Built in build mode from its brief, `engine/kernel/briefs/CREW.md` (brief 52); no stake. No kernel is new. The certified
many-walker kernel `engine/kernel/kernel_walkers_simd.wasm` keeps its bytes (15,285 bytes, sha256
`40908bcdb86fd179636f23b6d7d721f62f225104c64c478dae768202aecb63a8`), and the host `engine/kernel/crew.mjs` writes the ruled
rule into its tables.

## The finding

**One rule now carries one to six walkers, and it is fixed to the bit.** At every hop each walker goes its way. Then the
walkers that share a place are turned once: each is read by its reader, and each pair reads each other. A walker alone is
read by its own reader and by nothing else.

**Three writings of it agree.** The referee, in Rust, and the host have two authors, neither of whom saw the other's code, and
agree in every bit on 1,432 digests. A third writing, from the Lean statements and by another route, agrees with the host to
rounding on one to six walkers.

**It gives the record back.** Every row of ENCOUNTER-1 and ENCOUNTER-2 that this rule can hold comes out within its own
bar: 224 of 224 and 900 of 900.

**Nothing leaks.** Of 1,751,552 numbers outside the reach of two walkers' beat, 0 are not zero. A walker with the other out
of reach is what it is alone, to `1.2e-16`. The charge at every place changes by what came less what went, to `1.5e-16`. A
beat run back returns the start, to `6.3e-15`.

**For `GANTT.md` A14, `U_RCA` is two digests:** the kernel's above, and the tables' of the law of the words,
`ad89090cc166d0da071a8c8a61ac3b53bd9de1c39505d2340c31d3e79ebd9532`.

## The demo

Two electrons start six half-cells either side of the middle, run into each other and pass. The page `docs/crew/` draws them
frame by frame, beside how much of the pair is missed when each is described alone, `1 - tr rho_1^2`.

| frame 6 of two beats, side 24 | the number |
|---|---|
| with the meeting | `3.61e-4` |
| with opposite charges | `3.47e-4` |
| with the meeting off | at most `4.0e-29`, its bar `1.1e-12` |

## The tests

`node gate_crew.mjs`, from `engine/kernel/`: 14 of 14. The thirteen besides the cost were run three times with `--no-cost`, twice
by the host's author and once by the session that joined the parts, and the three outputs are the same bytes. The cost was
read by itself, with `--only G13`, on four cores. The numbers are 2-norms of whole states where no other
word stands.

| test | reading | its bar |
|---|---|---|
| G1 bits | 1,432 digests: the rule's; nine scripts' tables, groups, starts and every state after every operation, out and back; two scripts again on one, two and four workers; the addresses of five crews. 0 differ | 0 |
| G2 rule | beside the second writing, 18 beats, 54,334,260 amplitudes, one law, the words' and fifteen. One to six walkers: `2.8e-15`, `3.6e-15`, `5.2e-15`, `8.7e-15`, `1.3e-14`, `1.5e-14`. The two share 0 lines | `4.6e-14` to `1.0e-11` |
| G3 record | 224 of 224 and 900 of 900 rows; the largest differences of one, two and three walkers `3.0e-15`, `3.3e-13`, `6.6e-14` | `2.2e-12`, `1.0e-11`, `2.7e-11` |
| G4 links | a field that differs at every link and every hop, one to five walkers: at most `1.6e-15` from the second writing; links and walkers turned together, at most `2.4e-15`. One link left unturned reads `1.2e-1` and more | `7.2e-14` to `7.2e-12` |
| G5 held three ways | the class equals the box at 4,601,184 doubles, 0 differ; at a total momentum at most `2.2e-15` from the box | 0; `9.4e-14` to `8.6e-13` |
| G6 contact | the record's contact at its own strength on each kind, two and three walkers: at most `6.6e-16`. At the other kind's strength `4.0e-2` and more | `2.6e-13`, `7.5e-13` |
| G7 current | the charge at 550 places against what came and went: at most `1.5e-16` | `1.2e-13` to `2.6e-12` |
| G8 reach | 1,751,552 doubles outside two half-cells a frame on an axis, read after every frame: 0 are not 0. Past a reach of five 816,192 are not | 0 |
| G9 unfelt | 941,192 entries of the first walker with the second out of reach: `1.2e-16` from the first alone. In reach `4.0e-5` | `1.8e-13` |
| G10 alike | two alike walkers exchanged before the beat or after it: `8.4e-16`. With marks unlike `8.1e-1` | `8.2e-13` |
| G11 whole | out and back, two to five walkers, on a box, in a field, at a momentum, on a class: at most `6.3e-15` from the start | `3.4e-13` to `7.0e-12` |
| G12 refusals | the eight refusals at 25 calls, 14 calls that are allowed, 6 runs: 0 went wrong, no memory was made by a refused call, and a crew beside them kept every byte | 0 |
| G13 cost | a beat of three walkers on the class of side 8, four workers, on a machine with nothing else of the session's running: `533` ms, the median of five processes (`533, 480, 434, 832, 546`); read again, `448` ms. On one worker `1,723` ms | 700 ms |
| G14 words | 32 words, their pairs and the three frames, 6,361 rows against the table that the gate forms from the bits: 0 differ | 0 |

The referee has ten tests of its own, `cargo test --release -p holon-kernel-ref --test crew_ref`, 10 of 10. In a browser
(Chromium) the host's web branch gives nine sets of the scripts' digests, 0 differ.

**Planted faults:** `node plants_crew.mjs`, 54 of 54 caught. Each is read by the whole gate and by the one test that it is made
for, alone.

## What the build changed after a run

- **The angle on the way back.** The brief gave a crew on relative places one angle for both ways. With `inv = 1` the kernel
  exchanges its sources and keeps the phase it is given, so a beat back at a momentum missed its start by `1.36`. The
  referee's author and the host's each found it alone. The brief has the sign turned, and G11 holds a crew at a momentum.
- **Two refusals.** A box of side 1, which a hop of two places leaves, is refused. The states' bound is 3 GiB, the pages that the
  module's own memory is bounded at, where the brief had 4 GB.
- **The passes of the way back** run first to last, as the way out's do. The brief said nothing of it.
- **Two tests more, from faults that nothing caught at first:** the barrier between the workers, and the addresses of part 4.
- **One case of the referee's test at a momentum** moved from side 4 to side 6. On the class of side 4 a momentum and its
  opposite are one, so a turned sign does not show there. No bar changed.
- **The demo's start.** The model's two bells stand closer. The page's start six half-cells either side of the middle, so that they
  are apart, meet and pass. Its numbers belong to that start.

No pin changed by any of these.

## Read two ways, and how it was read here

A third writer of the host can read these places of the brief otherwise. Here:

- Two laws are one where every double is one by its bits. So a zero and a zero with a sign are two.
- A set's byte names the crew's walkers, the first the high bit of the crew's number of walkers.
- Marks that are not given are all 0.
- A script's groups are its group words, without the bytes up to the next multiple of 64.
- On relative places the last walker stands at place 0 in the group words.
- The 3 GiB are the whole memory, from address 0.
- G8 is read after every frame, at two half-cells a frame.
- Past part 4 the host also refuses a side that is no whole number of two or more, a law or a list of another crew's size, and
  more than twelve workers. A link's matrix is taken as it comes.

## What is not claimed

No speed, no mass and no force is read here. The demo's number is a tie between two walkers at one strength on one box.
Which charges the reader reads is open: a ruling on it changes the tables that come in, and no line of the host. Every
reading is at the law of the words with the read's turn `pi/60` a hop, but where its row says otherwise.

## Files

| file | sha256 |
|---|---|
| `engine/kernel/crew.mjs` | `a1f373d93b6d76af6772411ba3dd9e9305c60943b3949b464ed7a71a256049a5` |
| `engine/kernel/crew_second.mjs` | `857d36113a1fa65bc22c0392dd8557dbff28e78e51dc47929bf15268a061b1bd` |
| `engine/kernel/gate_crew.mjs` | `d65f113f6b0a409673db80a2f994b3ff20bb4b95023e0889c72b5f7689625614` |
| `engine/kernel/plants_crew.mjs` | `2af4bca13a4f8f29c203c887dc183cafc5b4c6cd72dec6abf52ad5d6bbd062de` |
| `engine/kernel/pins_crew.json` | `1032c76b7e31c4e3034d0379f56a75b2a05048be5624abec732c34ce8eb9b664` |
| `engine/crates/holon-kernel-ref/src/crew.rs` | `275ad320e0b1f814cf1e62843e3d2413efb57843b98dc2ef1c3981d16cf50a1c` |
| `docs/crew/run.js` | `b9631c7a1f9a11170c0b5c2121b329dd99d6fa89e4a14ad246cb7992dc70d36e` |

The Lean side is `lean/CIRISHolon/CrewTables.lean`: the tables are the ruled rule place by place, the program is the crew's
walk at each list of marks, with a law of its own for every step (`program_each_law`), and run back it returns the start
(`back_returns`).

## Credit

Two walkers that meet at a place: Ahlbrecht, Alberti, Meschede, Scholz, Werner and Werner (arXiv:1105.1051); Bisio, D'Ariano,
Perinotti and Tosini (arXiv:1711.03920). A walk's current: Arnault and Debbasch (arXiv:1508.00038). No signal past the reach:
Schumacher and Werner (arXiv:quant-ph/0405174); Arrighi, Nesme and Werner (arXiv:0711.3975). One bath between several: Palma,
Suominen and Ekert (1996); Zanardi and Rasetti (1997).
