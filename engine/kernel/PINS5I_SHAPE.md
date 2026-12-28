# kernel/pins5i.json: the shape (written by `crates/holon-kernel-ref/examples/pin5i.rs`)

One JSON object written by hand (no serde). Every f64 is the string `"0x"` + 16 lowercase hex digits of its IEEE
bits, and the digest is the same form over its u64. Other integers are JSON numbers. `pin5i` runs under `--release`
only, one script on one new ring of the referee (`ring5i.rs`). The contract is `engine/kernel/briefs/RING.md`, B2 to
B9. `gate5i.mjs` reads this file itself and plays it on the module (I0). `pins5i.sha256` lists this file, the module
and the two fragments of `src_s5i/`.

```
{ "tier": "S5i", "brief": "engine/kernel/briefs/RING.md", "calls": [ CALL x 181 ] }
```

## A call

A call is `[name, args, result]`, in the script's order.

- `name` is an export of the module, or one of the gate's own two: `poke` writes an f64 and `peek` reads one.
- `args` holds a JSON number for an i32 and a string of bits for an f64.
- `result` is `null` where the export gives nothing and for `poke`, a JSON number for an i32, and a string of bits
  for an f64 and for the digest.
- `poke [w, s, k, x]` writes `x` at 8·k bytes into region `w` of copy `s`, and `peek [w, s, k]` reads there. Region
  0 is the places (`i_r(s)`), 1 the velocities (`i_v(s)`), 2 the forces (`i_f(s)`), 3 the copies' potentials
  (`i_e()`, `s` unread) and 4 the copy laid for the push (`i_w()`, `s` unread).

## What the script walks

1. A step and a start before a law, and a law with no arm: each refused, with its code.
2. The law's numbers of the control's molecule, and the constants 0 to 7.
3. Starts that are refused: 2, 1, 0 and 17 copies; no molecule; a temperature under 0; three inner steps.
4. A ring of four copies of 8 molecules at 240 K in a known spring: the constants 8 to 13, 40 steps, the digest,
   every reading, the copy laid for the push, a push, forces, the hold, 10 steps more.
5. A free ring of three copies of 5 molecules at 300 K: 30 steps, the springs and the two kinetic readings.
6. A ring of sixteen copies with eight inner steps in a stiffer spring: 20 steps and six readings.
7. One copy of 4 molecules with six velocities written: a ring's walk refused, six steps, places and velocities.
8. The count's parts at five values of ħω/kT for 3, 4, 8 and 16 copies, the whole, and the ends: a small and a
   large ħω/kT, two copies, a kind that is not there.
