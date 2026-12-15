# PARTNER-READ-1: note beside the frozen stake

2026-12-14, on the research lead's ruling. The stake (`PARTNER_READ1_TREE_STAKE.md`, frozen at ddf70773) is unchanged.

- Its forecast, DEGENERATE (`K_W = 2 cos Phi 1`, `R = 1` at every mode and strength), is now a theorem:
  `CIRISHolon.PartnerTraceWord.partner_eq_word`, `partner_frame_cos`, `ratio_one` (`lean/CIRISHolon/PartnerTraceWord.lean`;
  the page `conformance/unify/PARTNER_TRACE.md`).
- The tier `kernel_pread` of `engine/kernel/SPEC_PARTNER_READ1.md` (e90399c0) is not built; no gate and no read of
  this stake has run.
- Moved whole on the merge of `unify/partner-scale` (3a569197): this stake was frozen at ddf70773 as
  `PARTNER_READ1_STAKE.md`, the same path as the other lane's PARTNER-READ-1 (the partner's one-loop shift, frozen at
  c1b25b6a and read: D-ZERO). That stake was run and its amendments and results cite the path, so it keeps it; this
  one, not run, is here byte for byte (`PARTNER_READ1_TREE_STAKE.md`, its review in `partner_read1_tree_prefreeze/`).
  Its Lean file is `PartnerTraceWord.lean` (namespace `CIRISHolon.PartnerTraceWord`), for the same reason.
