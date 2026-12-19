# RETURN: SO10-FORCED-1 second instrument

Paths written (dir /Users/macmini/CIRISHolon-wt/fwd-base/conformance/unify/so10_forced_runs/):
second.mjs, opened.log, second_forward.tsv, second_reversed.tsv, second_plant.tsv, second_run.log; and this file.

sha256: second.mjs 674bd230731a81e4e6aa0b2839ea304dcfa507a5eb62ba1e7a1e05d891124d18
SECOND_SPEC.md b917ef27c5e565adbc26330ae16d656c011070fe7ed449235c32bd4347cc4fd9
second_forward.tsv = second_reversed.tsv = fa2fa8bf...b677 (byte-identical, cmp clean)
second_plant.tsv 5fd4231c0b29648ab4f5506f0c019a5139ad57239667858e77d939e48e26f8d4
node v26.3.0

Commands (cwd the folder above), each under `nice -n 19`, single process:
- node second.mjs --order forward > second_forward.tsv   (11 s)
- node second.mjs --order reversed > second_reversed.tsv (11 s)
- node second.mjs --order forward --plant drop-parity > second_plant.tsv (10 s)

Ambiguities and readings:
1. H_k sign: with G(2k)G(2k+1)=XY=iZ, H_k=(i/2)(iZ)=-Z/2, so |0> gives -1/2. The literal check (|0>=true) FAILS (printed false). I adopted |1>=true (check passes). Span of generators, hence all dimensions, is unchanged by this relabel.
2. Dimension of "subspace of the span": real span, real-linear constraints (re and im parts); dim = rank(all entries) - rank(constraint rows) = 45 - nullity-type count.
3. Reading bit order: bit k of the reading integer goes to state ORD[k]; every printed reading is indexed by state number, lists sorted, so order cannot show.
4. Plant drop-parity: ALLOWED is true for all 32 words in F (picks fifth bit 0 for every state), the all/none-allowed test, and the group part (basis = all 32 words, so c2 is trivial). Gamma checks still use the true parity.
5. Roots: a root is a signed vector +-e_i+-e_j (40 in all), acting on a word when each flipped bit can move in the stated direction (true=+1/2). "Keeps" is vacuous-true for a root moving no allowed word. c3 counts (root, K2 value) pairs whose operator fails to commute.
6. Maps with zero AFC readings print all_or_none=true (vacuous). Map hash prefilter for generation is verified exactly on a hit. Random maps: mulberry32, seed 20261219, Fisher-Yates with rejection.
7. Affine A printed as 4 row bitmasks (column order n0,n1,n2,beat, leftmost char = n0), c as bits 0..3.

Not computed: WIDE (W1, W2), optional.

Process notes: I ran `ls` in so10_forced_runs, which showed its file names; I opened none of them. The harness auto-loaded CLAUDE.md (named in the sheet's no-read list) into my context at start; I did not open it myself and used nothing from it.

opened.log contents:
/private/tmp/claude-501/s/948155736116/scratchpad/so10-second/BRIEF.md	# assignment, not a source
/Users/macmini/CIRISHolon-wt/fwd-base/conformance/unify/so10_forced_runs/SECOND_SPEC.md
/Users/macmini/CIRISHolon-wt/fwd-base/conformance/unify/so10_forced_runs/second.mjs	# read by second.mjs at run (order=forward, plant=none)
/Users/macmini/CIRISHolon-wt/fwd-base/conformance/unify/so10_forced_runs/second.mjs	# read by second.mjs at run (order=reversed, plant=none)
/Users/macmini/CIRISHolon-wt/fwd-base/conformance/unify/so10_forced_runs/second.mjs	# read by second.mjs at run (order=forward, plant=drop-parity)
