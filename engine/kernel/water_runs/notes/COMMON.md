# Notes for the lines of machines 4, 5 and 6 (27 December 2026)

Read this whole, then CLAUDE.md and BUILD_MODE.md at the root, then your line's note beside this file.

## The task
The research lead's words: "use subagents to explore the deltas and upgrade the kernel with the findings until it
matches real water, then upgrade the .io page to use the new kernel". And: "if this is reality it is simple, so what
is the obvious answer that collapses 2 things into one and solves the delta?"; "we are dealing with residuals from
this, handled theoretically by the same DRY math just at a different tier"; "It always has to be at least 3".
Earlier: "move properly to build mode please, you are way over-validating". So: build, one gate with planted
faults, report. No rounds of checking.

Issues: #545 tracks; #546 the count's step, #547 the kept spread, #548 ice's reading, #549 the ring, #550 heavy
water, #551 the electrons' remainders, #552 the critical point, #553 law 8. Read yours:
  gh api repos/CIRISAI/CIRISHolon/issues/552 --jq .body

## Your machine and your branch
You work alone on this machine, in this checkout, on your own branch (claude/water-runs-4, -5 or -6). It starts at
main (aba3622151) plus these notes. Another session leads; it fetches your branch and takes your work into the
working branch itself. So:
- Commit and push to your own branch often, with plain messages. Never push to any other branch. No force-push. No
  pull request. No writes to issues.
- Your results, programs and your REPORT.md live under engine/kernel/water_runs/<line>/ (hot, heavy, arms). Keep
  REPORT.md current: what is built, each test with its bar, its reading and pass or miss, each number with how it
  was got, what is not done and why. Push after every result worth keeping; the machine is reclaimed when idle.
- New kernel work (a fork of a src_* directory, a referee file, hosts, a brief) goes where the tree keeps such
  files, on your branch.
- No Python in the branch. Node (.mjs) and bash for hosts. Rust for the referee. WebAssembly text by hand for the
  kernel.
- Long jobs under nice -n 19, one thread a job, at most four jobs at once. Keep 30 GB of disk free.

## Rules that bind
- Build mode (BUILD_MODE.md): the brief first; the referee first and the kernel equals it by bits; earlier modules,
  sources and pins stay byte for byte (fork into a new directory); every test has a planted fault; a bar is written
  before the run, and a bar moved after it was read is stated openly; a cost is the median of five processes.
- Nothing is tuned to measured water. No number is chosen against real water or heavy water. A real number is
  looked at once, when the walked number is final, and reported met or missed, of either sign.
- Do not build or run any outside water model's library.
- arxiv.org and nist.gov are not reachable from these machines. A published number read in a search summary is
  said to be so.
- Text for the tree: present tense, one fact a sentence, "a" for "per", every number with its unit and regime. None
  of: may, might, suggests, appears, if correct, toy, not yet, still to be, indicative. Lines of at most 118
  characters. No durations for proposed work. No name of an AI model anywhere.

## What is established (on trial, nothing tuned)
1. The count on main reads the walk's 5 fs step as quantum motion: 5% of its free energy, 9 to 10% of its push. A
   leapfrog of step t swings a spring w at W, w = (2/t) sin(W t/2), and draws places hotter by tan(y)/y, y = W t/2.
   At a bath of 260, 300, 350, 400 K the places stand at 255.2, 294.7, 344.2, 393.8 K; ice at 240 K at 235.6 K.
2. The count is read on the classical walk and added. The truth is the mean of the count at the two ends of the
   road from classical to quantum. With the step's 0.95 and the far end's 0.93, 0.88 +- 0.02 of the count as read
   on main stands.
3. The spread walk: one copy that keeps its spread. Each step every molecule is laid off its place and its turning
   by its own widths, once to each side, and moves under the mean of the two pushes. Exact for a spring. On a
   published ice it meets rings of copies within its error at twice the classical cost. It is being built into the
   kernel as S5g on the leading machine, with a ring of copies (S5i) as its referee and the count with its step
   right as S5c.
4. At least three: a molecule's springs and pulls are sums over its neighbours, and neither the count's weight nor
   an arm's level is a straight line in them. No table of pairs holds such a word. Tests use three waters or more.
5. What is left when the nuclei are right is the law's: the liquid bound too weakly by some 0.75 kJ/mol a molecule
   in free energy at 300 K; ice 0.4 kJ/mol more and 2.5 to 2.7% too light from 10 to 265 K; in steam the second
   virial coefficient 2.5 to 3.0% short from 400 to 600 K. The electrons' missing pieces (inner electrons, light's
   speed, the lag, past CCSD(T)) sum to -0.32 +- 0.08 kJ/mol a molecule of the liquid on trial.
