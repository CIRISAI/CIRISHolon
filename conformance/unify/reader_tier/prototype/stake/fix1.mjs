import { readFileSync, writeFileSync } from 'node:fs';
const p = '/tmp/claude-0/s/139123152730/scratchpad/work/tier-and-stake/stake/TAGGED_RETURN1_STAKE.md';
const once = (text, a, b) => { const n = text.split(a).length - 1; if (n !== 1) throw new Error(`anchor matched ${n} times: ${a.slice(0, 70)}`); return text.replace(a, () => b); };
let s = readFileSync(p, 'utf8');
s = once(s, "`lean/CIRISHolon/LocalState.lean` gives the labelled two-walker state (`walker_N2`) and that pairs of walkers see what pairs of sites do not (`walker_pairs_see`).", "`lean/CIRISHolon/LocalState.lean` holds the labelled control at N = 2 (`walker_N2`: two different pairs of eigenvalues leave orthogonal joint records, at pi/12).");
s = once(s, "witness: `CIRISHolon.LocalState.walker_N2` (G-TR3: the labelled pair)", "witness: none (G-TR3: with the contact off the step is a product over the two walkers, so walker 1's step commutes with every read of walker 0; two lines of algebra, no Lean counterpart)\nwitness: `CIRISHolon.LocalState.walker_N2` (section 2: the labelled pair as a control, not a state of the set)");
writeFileSync(p, s);
