# Brief: write the second instrument `second.mjs` (SO10-FORCED-1, gate G5)

You are the separate author of a second instrument. Work from TWO files only (the sheet, and its addendum, which rules where they differ):

    /Users/macmini/CIRISHolon-wt/fwd-base/conformance/unify/so10_forced_runs/SECOND_SPEC.md
    /Users/macmini/CIRISHolon-wt/fwd-base/conformance/unify/so10_forced_runs/SECOND_SPEC_AMEND2.md

Read it end to end. It defines every quantity, and it lists the paths you may not open (its section
"What you may not read"): obey that list exactly, in every branch and worktree. Do not open this brief's
folder for anything but this file and your RETURN.md. Do not look up any expected value anywhere; the sheet
has none on purpose. Do not ask another agent for numbers.

What to write (Node, ES module, no dependencies outside Node's standard library; Node is v26 here):

1. `/Users/macmini/CIRISHolon-wt/fwd-base/conformance/unify/so10_forced_runs/second.mjs`, computing every
   output the sheet names (the readings, the four sums, census and chirality, compare, the 16 sum subsets,
   the code plants and the hyper12 check, the reachable plant, the rule classes BE and BN, the prefix maps
   (96 and 1,000 random with a printed seed), the affine prefix maps, the charge under the 96 maps, and the
   group part with its controls; WIDE is optional, as the sheet says). Take an argument `--order forward`
   or `--order reversed` for the state order, and print every output as `name<TAB>value`.
   It must also accept `--plant drop-chirality`: the plant the addendum defines in its section 3 (ignore the rest of this sentence: 
   the 32 words counts as allowed wherever "allowed" enters). This plant is run by the gate, not by you
   only; give it the same output names.
2. `/Users/macmini/CIRISHolon-wt/fwd-base/conformance/unify/so10_forced_runs/opened.log`: (first line: this BRIEF.md path, marked `# assignment, not a source`) then every file path
   you opened while writing the instrument (SECOND_SPEC.md and anything else), one per line, and the
   instrument itself must append every file it reads when run (it should read none but itself).
3. Run it: forward, reversed, and with `--plant drop-chirality` (forward). Save the outputs as
   `second_forward.tsv`, `second_reversed.tsv`, `second_plant.tsv` beside second.mjs, and a
   `second_run.log` with the exact commands, `node --version`, and wall times. Run under `nice -n 19`,
   single process. Keep any run under one hour; stop and report what was not run otherwise.

Do not commit, do not push, do not edit any other file in the repository. Do not open the rest of
`conformance/unify/`, `lean/`, `study/`, or the forward study's scratch folders.

What to return: write `RETURN.md` beside this brief
(`/private/tmp/claude-501/s/948155736116/scratchpad/so10-second-2/RETURN.md`, i.e. in the same folder as this
file) with: the paths you wrote; the sha256 of second.mjs and of SECOND_SPEC.md as you read it; node
version; the commands and wall times; whether forward and reversed outputs are byte-identical; any
definition in the sheet you found ambiguous and how you read it; the full contents of opened.log; and
anything you could not compute. No interpretation of the numbers is wanted.

Added for this assignment: the plant is the addendum's `--plant drop-chirality`, exactly as its section 3 defines
it; where any sentence above describes a plant differently, the addendum rules. Follow the addendum's section 1 first:
before anything else, record in opened.log every file your harness loaded into your context at start. Never list a
folder under conformance/unify/ (no ls, no find): write your files by name. Stay in your starting directory; do not cd
into the repository.
