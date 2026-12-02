# kernel/pins4.json: the shape (written by `crates/holon-kernel-ref/examples/pin4.rs`)

One JSON object, written by hand (no serde). Conventions: every f64 is the string `"0x"` + 16 lowercase hex digits
of its IEEE bits (`f64::to_bits`); every digest/FNV is the same form over its u64; integers (i32, i64, counts) are
JSON numbers; `H` below means such a string. Arrays keep the order given.

```
{
  "table_fnv":  H,        // FNV-1a 64 over the 18496 bytes of the generated segments: CURVE4 (16384) then EXP4 (2112)
  "curve4_fnv": H,        // FNV-1a 64 over the 16384 bytes of CURVE4 (slot 0 then slot 1)
  "exp4_fnv":   H,        // FNV-1a 64 over the 2112 bytes of EXP4
  "curve_flags": [1, 0],  // the i32 at slot offset 4: slot 0 DECLARED (1), slot 1 (0)
  "acuity4": [ A0, A1 ],  // acuity4(0), acuity4(1): index = the curve
  "fence4":  [ F, F, F, F, F, F, F, F ],   // 8 records, see below
  "sweep4":  { ... }
}
```

## A (one per curve)

Script: `a_boot; a_init(c,1,1,0); 32 x a_frame(1); a_snapshot; a_init(c,1,1,0); a_set_frame(20,20,20,10); 32 x a_frame(1)`.

```
{
  "init_ret":    [1, 1],          // the two a_init returns
  "snapshot_ref_peak": H,         // a_ref_peak right after a_snapshot
  "frames": [ R x 64 ],           // after every a_frame: frames[0..32) the unframed run, frames[32..64) the framed run
  "end": {                        // read after the last a_frame (frames[63])
     "rms": H, "peak": H, "ref_peak": H, "d_e": H,
     "ledger_count": int,
     "ledger": "hex"              // lowercase hex of ledger_count x 32 bytes (SPEC.md section 6 rows), no separators
  },
  "drift_bound": [H, H]           // the referee Sim's drift_bound() at the end of the unframed run, then of the framed run
}
```

R (record after one `a_frame(1)`):

```
{ "ret": int,                 // a_frame's return, the mark count
  "dt": H, "atoms": H,        // a_dt; a_atoms_digest
  "e_kin": H, "e_pair": H, "work": H, "drift_peak": H, "mom_peak": H, "mom_bound": H,
  "live": int, "fine": int, "skip": int, "transitions": int, "refusals": int,   // a_live; a_fine, a_skip, a_transitions (i64); a_refusals
  "marks": H,                 // a_marks_digest
  "count": int,               // mark_count4 (== ret)
  "ledger_count": int }
```

## F (fence4: one record after each call that RETURNS: the four `a_init`s, then the four `a_frame`s; `a_set_frame` returns nothing and is not recorded)

Order: `a_init(0,1,2,1)`, `a_init(0,2,4,1)`, `a_init(0,92,238,1)`, `a_init(0,1,1,1)`, `a_frame(3)`, `a_frame(1)` (box `19.25,20,20,0.5`),
`a_frame(1)` (box `0,0,0,0.5`), `a_frame(1)` (box `0,0,0,+inf`).

```
{ "ret": int, "n": int, "live": int, "init_refusals": int, "refusals": int,
  "fine": int, "skip": int, "transitions": int, "ledger_count": int, "atoms": H, "marks": H,
  "count": int }              // mark_count4 (for an init, the value left by it, 0 on a refusal before any scene)
```

Siblings at the top level: `"fence4_ledger"`: lowercase hex of the ledger bytes (`ledger_count` x 32) after the last fence call.

## sweep4

```
{ "args": [ H x 4101 ],       // the argument bits: k = 0..=4096 of -700.0 + f64(k)*0.172119140625, then -708.0, -707.5, 708.9, 709.0
  "y":    [ H x 4101 ],       // exp_k's bits at each (the kernel's a_exp must equal these)
  "trap_arg": H,              // the bits of 709.5: a_exp must trap here (exp_k panics; recorded, not evaluated)
  "differs_from_host": int,   // of the 4100 arguments other than -708.0: how many have exp_k's bits != f64::exp's
  "max_ulp": int }            // the largest |ulp difference| to f64::exp over those 4100 (-708.0 gives 0.0 by the law's cut-off)
```

The table pins: `98_table4.wat` is `;; comment` then `(data (i32.const 0x1E30000) "...")` (CURVE4, 16384 bytes) and
`(data (i32.const 0x1E34000) "...")` (EXP4, 2112 bytes), every byte `\hh` lowercase.
