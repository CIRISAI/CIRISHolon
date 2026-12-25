# Scratch runs behind `briefs/PRICE.md`

Node programs that drive the committed flow module (`../../kernel_s5f.wasm`) through its exports and memory.
Nothing here is a referee or a test: these runs set the brief's estimates and settle its design questions. Run
each from this directory; `KDIR` names another kernel directory. All of them read scene 1 with the bath off, but
`e9_scene5.mjs`.

`lib.mjs` loads the module and reads its regions. `q_emul.mjs` is `q_alloc` as the brief's §4 states it, formed by
the host on `m_alloc`'s candidate rows: the two energies, the units, the held, the order, the spend, the marks.

## The protocol (the brief's `worth5`), on the scratch starts

| program and command | log | what it reads |
|---|---|---|
| `node e10_protocol.mjs 1 216,288,360 10 per extra` | `e10_rule1.log` | rule 1: the price against `read = 1` at the marks `read = 1` spends, 20 starts `10 + 40·i`, frames 1 to 32; the worth in marks; the arms `D` (distance alone), `Pe` (the whole energy), `Po` (the oxygens' part), `Pb` (the price at the plain budget) |
| `node e10_protocol.mjs 3 144,216,288 10 per extra` | `e10_rule3.log` | the same under rule 3 with the guard 1.0e-6 |

The program refuses any first start but frame 10. The build's first read is the starts `810 + 40·i`; no program
here reads an allocation there. `e12_long.mjs` runs the unframed run alone through those frames.

## The design questions

| program and command | log | question, and what it showed |
|---|---|---|
| `node e2b_price_vs_loss.mjs 1 0`, `... 3 1e-6` | `e2b_rule1.log`, `e2b_rule3.log` | each composite alone not taken for 32 frames: how well its dropped energy orders its loss, and how the loss passes to the other molecules |
| `node e7_growth.mjs` | `e7_growth.log` | the growth of a 1.0e-10 Å difference: 1.27 to 1.38 a frame |
| `node e9_scene5.mjs` | `e9_scene5.log` | scene 5 carries elements from its third close and runs a frame under the allocator and rule 3; `m_fhalf` is 0 after `m_set_focus` |
| `node e11_ledger.mjs` | `e11_ledger.log` | under rule 0 the hand-over's ledger row is the sum of `ke` to rounding; `ke = kt + kr` |
| `node e12_long.mjs` | `e12_long.log` | the unframed run to frame 1,642: energy, elements, molecules in no element |
| `node e13_unit.mjs` | `e13_unit.log` | ties in price a mark against the unit, 1 to 2^−25 kJ/mol |

## The earlier comparison of forms

Twenty starts (frames 3 to 30 by 3, two positions of the focus), every arm at the same budget, the held charged
first. These chose the form of the price before the protocol was fixed; the brief quotes them for the forms it
leaves out.

| program and command | log | arms |
|---|---|---|
| `node e4_batch.mjs 1 0 216` | `e4_r1_216_forms.log` | size, ring, the oxygens' form, the whole energy, description lengths at 0.01, 0.03, 0.1 Å, thresholded squares |
| `node e4_batch.mjs 1 0 216 4 one,relK`, `... 1000 one,relK` | `e4_r1_216_every4.log`, `e4_r1_216_once.log` | the allocation renewed every fourth close, and made once |
| `node e5_batch.mjs 1 0 216 a` | `e5_r1_216_a.log` | the measured displacement of the last 1, 2 and 4 frames against the banked velocity |
| `node e5_batch.mjs 3 1e-6 216 k` | `e5_r3_216_k.log` | rule 3: the price about the ground against the price about the composite's own centre |
| `node e6_contrast.mjs 1 0 216 0.5` | `e6_contrast.log` | the velocities of the slab's lower half halved at the scene's start: its kinetic energy a molecule is back at 0.94 of the other half's 64 frames after a start |

`alloc_lib.mjs` and `alloc2_lib.mjs` are the arms of `e4` and `e5`.
