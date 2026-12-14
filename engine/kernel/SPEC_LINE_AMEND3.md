# SPEC_LINE amendment 3: the plain words put back, and the audit's two checks answered

Committed alone. It changes no gate, bar, plant or staked number.

witness: none (a wording and provenance amendment; the gates keep their witnesses in SPEC_LINE section 3).

**What happened.** Before the first draft was committed, two true words were reworded so that the prereg audit
would not contact two registered misfits:
- "after the site loop" became "after the pass over the sites";
- "sha256 digests" became "digests".

The research lead ruled on 2026-12-14 that the words go back, and that the contract answers what each check asks.
Both words are restored in section 2 and in G-LN1, and the `misfits:` line now cites both ids.

What was already seen when this was written: tier LINE built and certified (`LINE_RESULTS.md`, `b02a48da`) and
scene 3 built (`86a65357`).

## M-LOOP-BLIND

**What it asks.** A loop-class or holonomy marginal can be blind to the branch difference a stake claims to read.
A stake must show that its observable separates the branches.

**The answer.** The only loop in this contract is the kernel's site loop, a program loop over the 54,872 sites in
index order. No quantity this tier stakes is a loop-class marginal or a holonomy. Each staked read is one of these:
- a direct per-copy sum of local bilinears: `B_v`, and the count `n_v`;
- a bit comparison with the referee or with COPIES' pins.

Each branch difference the contract claims to read has a plant on the carrier of record that turns it red:
- the line read against the plain read is P-LN3, which fails G-LN3 with 720 failing component checks over its 360 reads;
- the right copy against the next one is P-LN5, which fails G-LN5 on 360 reads;
- the scene's strength against another is P-LN8, which fails G-LN8 with across `0.534` against `0.842`.

The one shape the law is blind to is the sign of a single component flipped in both readings, which amendment 2
records. G-LN1 reads that shape bit for bit (970 calls differing).

## M-PROVENANCE-OVERREACH

**What it asks.** A pin names what it measured, never a relation inferred beside it. Any inferred field is labelled
inferred.

**The answer.** The sha256 digests in `pins_line.sha256` prove one thing only: the four pin files on disk are the
bytes the referee example `pin_line` wrote, and it exited 0. They do not prove three things:
- that the kernel under test was built from the committed fragments;
- that the referee at a later commit writes the same bytes;
- that the page's copy of the kernel is the certified one.

Each of those three is carried by its own reading, and nothing is inferred between them:
- **the kernel.** It is named by its own sha256. `build_line.sh` prints it when it exits 0 (`94d95fb5...14d39`), and
  a build that does not exit 0 writes no binary the gates read.
- **the referee.** It is named by a fresh run of `pin_line`, whose output digests are compared with the committed
  ones. COPIES' pins were rewritten this way for G-LN2, and all four matched `pins_copies.sha256`.
- **the page.** Its copy of the kernel is checked by the page itself: each tick, the kernel's `cp_digest` and bytes
  are compared with the referee's, and smoke reads scene 3 drawn by the kernel on 720 of 720 frames. Any statement
  that the page's file equals the certified binary is labelled inferred unless its sha256 is printed beside it.

misfits: M-LOOP-BLIND and M-PROVENANCE-OVERREACH, answered above; M-PLANT-OBS and M-PLANT-SECTOR (the plants named here
are SPEC_LINE's, each a fault in the kernel or the scene, each nonzero in the sector it acts on as SPEC_LINE section 3
states); M-HOMOG (the word "local" here means a per-site product of one site's reals; no locality claim is staked).
