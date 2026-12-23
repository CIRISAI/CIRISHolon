## Amendment 23, S5m after the referee's first run: L0 (b)'s record, and the kernel's links (2026-12-22)

**What was seen** before it. The referee ran every S5m script once (`examples/pin5m.rs`) and wrote
`pins5m.json`. No script halts. `fence5m`, `lone5` and `refuse6` read §15.7's and Amendment 22's hand counts.
`mesh6`'s ratio at 16 frames reads 0.5481 and 0.4426 against `free6`, and `rest5`'s 0.5444 and 0.4417 against
`free5`. The reach from frame 17 reads 19.145 and 18.982 Å against a `far_reach` of 24.993 Å, with far sets of
269 and 250 molecules. `|m_work|` after the box opens reads 7.3e-11 and 5.1e-11 kJ/mol against `B` of 3.8e-4
and 3.9e-4. L0 ran once: (a), (c), (d), (e), (f) and (g) hold, and (b) is red at its first comparison, "after
the init: R5 is not WaterMd's r". No kernel line of S5m is written and no gate of `gate5m.mjs` has run. Made
on the research lead's word of 2026-12-22, "go autonomous from here".

1. **L0 (b)'s record is handed the scene's bits.** §15.7 reads L0 (b) against "`WaterMd::from_sites` of the
   same 1,296 molecules". `from_sites` (`tip3p.rs:114`) projects each molecule it is handed onto the rigid
   geometry with one call of `shake`, and a pass of `shake` corrects every constraint before it tests its
   stop, so sites already on the geometry leave it with other last bits. Scene 6's sites are SHAKEn and then
   moved to their tile (Amendment 21 item 3), and no input gives those bits back: handed the scene's sites
   `from_sites` projects them a second time, and handed the rows moved to their tiles it projects other
   numbers. The test built the record from `Mirror`'s `R5` and compared at once, so it read the second
   projection. L0 (b) reads this way: the record is `WaterMd::from_sites(side5, R5, V5, floor5, ceil5)`;
   `Mirror`'s `R5` is then written over the record's `r`, and the record's `forces()` is called, which keeps
   or rebuilds its pair list by its own rule; from that state `Mirror` and the record are compared after the
   init and after each of 64 steps with the bath off: `r`, `v`, the site forces, `epot` and `ekin`, by bits.
   REPORTED: the largest distance the second projection moved a site.

2. **The kernel's links, in bytes no gate reads.** Three scratch values of the hand-written kernel live in
   rows §2 lays out. The referee holds none of them and no pin holds them; `gate5.mjs`, `gate5b.mjs` and
   `gate5r.mjs` read MOL5 at 0, 8 and 24, ELEM5 at 0 and 4, and CAND5 and ORDER5 at `m_alloc`'s return, and
   none of the bytes below.
   - MOL5 @28, §2's `done`, is `next`: one more than the next member above it of the molecule's element, and
     0 for an element's last member and for a molecule in no element. The close writes it where it writes
     `grp`: a birth links the cell's molecules ascending, a death zeroes its members'. The inits' clear
     zeroes it.
   - ELEM5 @8 is `first`: the element's lowest member, written at its birth.
   - Under rule 3, while a force pass runs, the upper 16 bits of a DEG5 entry hold the row's hop: the next
     molecule above it that is fine now or was at the last pass, and `n5` when there is none. The pass zeroes
     them before it reads `maxdeg5`; an entry's count stays below `n5`, under 2^16.

   With `next` and `first`, §5's composite of `m` is walked from its lowest member: the same molecules in the
   same order as "every molecule `m'` ascending with `grp[m'] = grp[m]`". "For `m` ascending, not done" is
   "for `m` ascending, the lowest member of its composite", and the refresh writes no mark. With the hop a
   row at rest now and at the last pass tests the molecules on its chain and no other (Amendment 21 item 4:
   a pair of two molecules at rest is not visited); every other row tests every molecule above it, as
   before. Each tested pair is formed by the pair test's own text, so every bit the pins hold is the
   referee's.
