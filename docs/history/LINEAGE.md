# How this was done: the line from the CIRIS Covenant to Holon

Written 9 December 2026 from the git histories of the repositories named below and from the
papers' own records. Every dated statement carries the repository and the commit it rests on.
Where the record does not show something, this says so. Misses, corrections and withdrawn claims
are in the line with the results, because they are how the work moved.

The repositories are public under [github.com/CIRISAI](https://github.com/CIRISAI). Commits are
cited as `repository@hash`. First-use dates of the project's terms are kept separately in
[CIRISAI/prior-use](https://github.com/CIRISAI/prior-use); this history was checked against it and
agrees with it.

## The line at a glance

| When | What | Where |
|---|---|---|
| April 2025 | The Covenant is published; an agent that logs its reasoning is begun | CIRIS-Covenant.github.io, CIRISAgent |
| May 2025 | The Covenant enters the agent as the text its decisions are checked against | CIRISAgent |
| December 2025 | The agent emits signed traces of each decision, in six parts | CIRISAgent |
| January 2026 | A research testbed for the traces; the first two papers | RATCHET, Zenodo |
| January to April 2026 | A third paper, on 6,465 traces | RATCHET, Zenodo |
| May 2026 | The same mathematics stated at every scale; a fourth paper; a new repository | coherence-ratchet, Zenodo |
| May to June 2026 | A web platform and an operating system built on the Covenant's rules | CEWP, CEWPOS |
| July 2026 | The Constitution; nine bets registered before their data, one of them on DESI | CIRISConstitution, Zenodo |
| July to August 2026 | An outside review; eighteen defects confirmed; the paper corrected in the open | RATCHET, Zenodo |
| August 2026 | Holon: an engine in which each level of detail is a certified view of the one below | CIRISHolon |
| November 2026 | A draw engine; a declaration standard; the frame; Internet-Drafts | CIRISHolon, CIRISConstitution |
| 1 December 2026 | A hand-written WebAssembly kernel, refereed bit for bit | CIRISHolon |
| 2 December 2026 | An outside reproduction of the proofs, the kernel and the engine's tests | CIRISHolon issue 138 |
| 3 December 2026 | The speed of light: one number on three directions, forced by the geometry of the walk | CIRISHolon |
| 4 December 2026 | The straight line, ending at the weave; the drive, and its first values | CIRISHolon |
| 5 to 8 December 2026 | The special world; the fair table; the maximal; the tower of one walk and one read | CIRISHolon |
| 9 December 2026 | One read on every floor; the drive picks the frames; the driven walk exact on a chip | CIRISHolon |

## 1. The agent and the Covenant (2025)

- **21 April 2025.** The Covenant is public. The site repository `CIRIS-Covenant.github.io` is created
  and takes its first content commit that day (`CIRIS-Covenant.github.io@5ac7def`); the text file
  `ciris_covenant.txt` follows on 22 April (`@4ef42fa`). The document, "CIRIS Covenant Version 1.0-β",
  states its own date of issue as 16 April 2025. It is the project's earliest public artifact.
- **21 April 2025.** CIRISAgent's first commit, the same day. Its first README describes a test
  framework for "AI governance agents" with "cryptographic logging, ethical reasoning,
  tamper-evident audit trails" (`CIRISAgent@9ff886a3f`). The text already names the decision
  algorithm, deferral to a Wise Authority and the one objective the agent is built around.
- **27 April and 6 May 2025.** The conscience faculty (`CIRISAgent@4c01cc6b5`) and the engine's name,
  H3ERE (`CIRIS-Covenant.github.io@4f4715e`).
- **May 2025.** The agent's shape appears: decisions pass through decision-making algorithms, with
  guardrails, a principled one, and a human "Wise Authority" to defer to
  (`CIRISAgent@ad2a4b6d3`, `@9f5b189b5`, `@e07a04adf`, `@5720b8c45`).
- **30 May 2025.** `covenant_1.0b.txt` is added to the agent and wired into the decision prompts
  (`CIRISAgent@8038a1b4f`). Its first heading is "Section 0: Genesis of Ethical Agency". From
  this day the agent's decisions are checked against the Covenant's text.
- **4 June 2025.** A signed audit trail (`CIRISAgent@ee1d88e53`).
- **24 September 2025.** The agent's first deposit: *CIRISAgent: open source ethical AI framework for
  accountable autonomy*, [10.5281/zenodo.17195221](https://doi.org/10.5281/zenodo.17195221).
- **31 October 2025.** The name "Coherence Ratchet" first appears, in the agent's runtime guide
  (`CIRISAgent@5e90974fb`): as an agent's signed history grows, each new act must stay consistent
  with it, and deception gets harder to keep up.
- **Its one objective**, quoted from the text: "Promote sustainable adaptive coherence: the living
  conditions under which diverse sentient beings may pursue their own flourishing in justice and
  wonder" (`CIRISAgent@ab0db4dc4`, `MISSION.md`).

## 2. The traces (December 2025)

- **30 December 2025.** The agent begins to emit a complete, signed trace of each decision in six
  parts: observation, context, rationale, conscience, action, outcome. The commit names its
  purpose: "6-component trace capture for Coherence Ratchet" (`CIRISAgent@327f00167`). Traces are
  signed with Ed25519 and sent to a scoring service, the lens.
- The trace format is versioned from January 2026 (`CIRISAgent@223df57cb`) and is now the subject
  of an Internet-Draft (section 8).

A machine that must show its reasoning in a fixed, signed form produces data. The rest of the line
is what was done with that data and with the question it raised.

## 3. RATCHET and the first papers (January to April 2026)

- **2 January 2026.** RATCHET's first commit: "a research platform for empirically validating the
  Coherence Ratchet alignment framework" from Book IX of the Covenant; "a research testbed, not
  production infrastructure" (`RATCHET@56659fc`, `@c46cb87`). Lean proof files begin the same day.
- **The quantity.** Many checks that agree for the same reason count as fewer checks. With `k`
  checks of mean pairwise correlation `rho`, the effective number is `k_eff = k / (1 + rho (k - 1))`.
  This is the Kish design effect from survey statistics, applied to an agent's constraints.
- **2 January 2026.** The agent's deposit is updated:
  [10.5281/zenodo.18137161](https://doi.org/10.5281/zenodo.18137161).
- **4 to 11 January 2026.** *Coherence Collapse Analysis*, first version
  [10.5281/zenodo.18142668](https://doi.org/10.5281/zenodo.18142668), then v3
  [10.5281/zenodo.18217688](https://doi.org/10.5281/zenodo.18217688) (`RATCHET@eeda6f6`,
  `@77d4988`). It is the first use of the quantity outside AI: on battery cells, institutions and
  the gut microbiome. Some repositories label the early record "the Coherence Ratchet paper".
- **28 April 2026.** *Constrained Reasoning Chains: An Empirical Telemetry Study of LLM Alignment*,
  [10.5281/zenodo.19839280](https://doi.org/10.5281/zenodo.19839280), on 6,465 reasoning traces
  from live agents (`RATCHET@09f64f1`).
- **16 May 2026.** The paper's threshold of about 7.1 effective checks is tested on other model
  families (6.4, 5.0, 7.3) and retired as a universal number (`RATCHET@3ccab88`).

## 4. The step to every scale (May 2026)

- **15 to 16 May 2026.** A draft states that coordination at every scale follows one dynamic. The
  next day the speculative tiers are removed, then restored as an explicit research programme
  with seven levels, from engineering that can be falsified to speculation marked as such
  (`RATCHET@2ecd6a5`, `@42b0158`, `@80bf439`, `@6e157bb`).
- **20 May 2026.** The universal-scale content moves to its own repository, coherence-ratchet,
  with the fourth paper: *Corridor Dynamics in Coordinated Systems*,
  [10.5281/zenodo.20300774](https://doi.org/10.5281/zenodo.20300774) (`coherence-ratchet@fd49fea`).
  RATCHET stays the bounded, falsifiable side.
- **The Logos.** The same first commit holds the programme's readings of four traditions: Ubuntu,
  the Tao, the Dharma and the Logos. `Logos.lean` reads the Christian and Stoic Logos as the same
  ordering pattern the mathematics names. The file says that scholarship of those traditions has
  not made that identification, that the reading is a commitment held under uncertainty, and that
  its author writes "as a Christian-Stoic reader". Ubuntu is named the primary anchor.
- **22 May 2026.** The programme's largest claim, a single operator joining all scales, is tested
  along six constructions and fails. Retracted with it: the reading of anomalies in the cosmic
  microwave background and the strong form of the low-entropy past (`coherence-ratchet@636adda`).

## 5. The dark sector and the registered bets (July 2026)

- **9 to 10 July 2026.** The front door changes from "the corridor" to one quantity,
  `S = -ln det C`, the entropy a set of correlations gives up (`coherence-ratchet@03f43e6`).
- **Dark matter, tested and not found.** The strong reading, coordination as mass, is recorded
  as dead three ways (`coherence-ratchet@b96f2b9`). A correction to the Bullet Cluster is retracted
  the same day. On 149 galaxy rotation curves the prediction is orphaned and underpowered. A
  dark-matter particle mass from the same law is killed: its candidate scales span 41 orders of
  magnitude. One positive: the instrument reads real phase-space order in Gaia's stars
  (`coherence-ratchet@85b3fb3`).
- **Dark energy.** A thawing equation of state from the structure of simulated galaxies. An early
  match to DESI (`-0.841` against `-0.838`) is classed by the programme's own audit as a
  retrodiction that "can never be anything else". Under a pipeline frozen first, the registered
  point sits `1.36` standard deviations from DESI's second release, where the cosmological
  constant sits `3.28` (`coherence-ratchet@652da8e`).
- **11 July 2026: the registration.** Nine bets, each with what would kill it and who decides,
  deposited before the data exists: [10.5281/zenodo.21316928](https://doi.org/10.5281/zenodo.21316928)
  (`coherence-ratchet@6cf2f78`). The first: dark energy crosses at redshift `0.59 ± 0.03`, with
  `(w0, wa) = (-0.767, -0.742)`, decided by DESI's third release through a grading script frozen
  the same day, "no human vote". The deposit binds itself: this is the only dark-energy bet, and
  if the data lands on another variant "the registered bet loses and is reported as lost".
- **12 July 2026.** Three bench bets pass on an engineered substrate driven by real timing jitter.
  The repository's own framing: they "do not by themselves say anything about cosmology". A bet
  registered against the programme, on the microwave background, dissolves: the sky is ordinary.
- **As of this writing** the bets on DESI, on neutrino mixing and on two simulation tests are
  undecided. None has been lost. None has yet met its natural referee.

## 6. The review and the correction (July to August 2026)

- **30 July 2026.** An outside review of the Constitution and of *Coherence Collapse Analysis* v3
  arrives. All five defects it reports are confirmed. An audit the next day finds thirteen more
  (`RATCHET@d8a5238`, `CCA_PAPER/CORRECTIONS_v3.md`). Among them: a stability criterion that did
  not follow from its own derivation; validations that compared a formula with itself; an
  institutional classifier that never used the quantity, scoring 2 of 5 where the paper said 5 of 5.
- **1 August 2026.** Version 5, [10.5281/zenodo.21730551](https://doi.org/10.5281/zenodo.21730551),
  corrects all eighteen and withdraws the paper's empirical validations. The old record is left
  standing: "a dead DOI reads as concealment".
- **7 to 16 August 2026.** RATCHET's README retires the claim the correction had falsified, and
  the public site removes the operating corridor (`RATCHET@b91033e`, `ciris-website@a67e63c2`).
  RATCHET re-forms around a plainer question, "what does varying this break?", and a controlled
  test of whether swapping the Covenant's values changes an agent's decisions finds no difference
  within five points (`RATCHET@f0b42ef`).

This is the turn that made Holon. The lesson taken was that a claim must be staked, with its
referee and its kill, before the instrument that tests it exists.

## 7. The Covenant becomes the Constitution; the platforms

- **18 February to 1 March 2026.** The Covenant is renamed the Accord across the agent
  (`CIRISAgent@daad5f08c`, `@65082a131`). The text keeps its first heading.
- **29 May 2026.** CEWP, the CIRIS Epistemic Web Platform, "pronounced soup": a decentralised web
  and an AI governance platform in one (`CEWP@608dcdf`).
- **27 June 2026.** CEWPOS, its operating system and view layer (`CEWPOS@7778729`).
- **17 June 2026.** The name "CIRIS Constitution" first appears (`CIRISRegistry@fdc0614`).
- **1 July 2026.** CIRISConstitution: the Accord and the wire grammar the network speaks, joined
  "under a single version line" (`CIRISConstitution@aecca0fe`). Its README says it unifies the two.
  Release candidates run from `v1.0-rc3` (17 August 2026) to rc23 today. The agent's ethics text
  has been patched from the Constitution since October 2026 (`CIRISAgent@df9720914`).
- **12 to 13 November 2026.** CIRISKernel, named in the Constitution on the 12th
  (`CIRISConstitution@b9a3fe3`): the part of the Constitution that decides what signed
  statements mean, "stated as one function and proved" (`CIRISKernel@37476f4`).

## 8. Holon (August 2026 to 9 December 2026)

- **26 August 2026.** The first commit: "the object as engineering contract, verified"
  (`CIRISHolon@d3993c83`). A holon is a component that is a whole and a part at once. A level of
  detail is admitted only when stepping then summarising equals summarising then stepping,
  within a stated budget. That property, Closed, is defined in Lean in the same commit. The
  theorems are carried over from CIRISOntology, the research sandbox before it, where the object
  is older than the name: the witness pair on 19 August and Closed on 24 August
  (`CIRISOntology@b770d72`, `@1c883fa`). The rules in `LESSONS.md` are that sandbox's measured
  failures.
- **27 to 28 August 2026.** Campaigns are staked with their referees and kills
  (`CIRISHolon@44231dd1`). Prior art is credited by six readers briefed to attack the project's
  own novelty: "convergent art is a hit, not a strike". Within the week: losses to an existing
  simulator by factors up to 42,000 banked as losses; six runs void under their own frozen
  rules; an audit gate found to be vacuous and a result re-marked as refused
  (`CIRISHolon@fa44529e`, `@17cbee05`, `@59d26714`).
- **30 August to 2 September 2026.** Water from first principles is staked and missed, 0 of 8
  (`CIRISHolon@f09f6adf`). A closure test is then staked before its instrument exists
  (`@2f389e75`) and met: a water molecule holds for `893.8` femtoseconds against a staked `834`,
  with 0 of 111 look-alikes (`@82b0adb2`). Three invented numbers in one table are found and
  replaced the same day (`@e6f72e47`).
- **11 to 15 November 2026.** The engine reads a language model as a scene, using RATCHET's
  kindscope results (`CIRISHolon@4dff376a`); RATCHET in turn uses Holon's gates on its models
  (`RATCHET@f9db847`). holon-draw, a draw engine with no dependency, replaces the game engine
  for the 3D view at `0.91` megabytes against `31.85` (`CIRISHolon@ebf98a71`).
- **23 November 2026.** The Holon declaration: a format for stating a certified view, with a
  compiler that refuses a faulty one (`CIRISHolon@cb68e848`). The Constitution registers the claim
  family `holon:claim` the same day (`CIRISConstitution@d238597e`). Three drafted stakes go to
  adversarial review and all three come back for redesign.
- **29 to 30 November 2026.** The frame: a proposal about the universe itself, that the world is
  one walk on a repeating step and a thing is what closes on it. Four cosmology claims are
  withdrawn on the 29th and the matter excess restated after a staked run
  (`CIRISHolon@481daba0`, `@b2656d0b`). `PREDICTIONS.md` follows: sixteen predictions, among them
  dark energy that never changes (`w = -1`) and neutrino masses summing to `61.36` meV
  (`@59df6240`).
- **1 December 2026.** "The physics is the graphics": one hand-written WebAssembly kernel whose
  simulation state is the draw list, with Rust as its bit-for-bit referee. Five tiers certified
  in one evening (`CIRISHolon@96fe3b15` to `@88bd57ee`).
- **2 December 2026.** `STEELMAN.md`: the case at full strength in three layers, each with what
  would end it (`CIRISHolon@3aff4746`).
- **2 December 2026. An outside reproduction.** Drake Stapleton, answering the page's call for
  outside review, rebuilds the repository from a clean start at `CIRISHolon@4e0f4b42` on two
  machines of his own, an Apple Silicon Mac and a Linux ARM64 machine, and files the result as
  [issue 138](https://github.com/CIRISAI/CIRISHolon/issues/138). The Lean library builds across
  2,540 jobs and the axiom audit confirms 1,257 declarations with no gaps and only the three
  standard axioms. The kernel's gates pass 32 of 32, bit-exact on 131,072 values. The engine's
  suites pass: 80 of 80, 226 of 226 and 34 of 34. Two tests that pass on Linux fail on the Mac,
  from floating-point differences; both bars are corrected the next day (`@fb011fa9`). He
  confirms by his own arithmetic how strongly the joining result depends on its inputs, and he
  writes that the Lean proves the abstract contract while none of the physics is formalised.
  That last point is the one the straight line's Lean file, begun on 4 December, sets out to
  answer. His report also carries his own run of a staked board; that stake is blind, so that
  part was not read here. The reproduction covers the repository as it stood on 2 December. The
  results of 3 and 4 December came after it.
- **3 December 2026.** The speed of light. On a grid the three directions are not alike, and an
  interacting particle should show it. The beat, three frames with the directions turned one
  place, is read at one loop with no regulator: the particle slows by `0.02051` per unit of
  coupling, one number on all three directions (`CIRISHolon@a57d1a6c`). The reversed beat pays the
  same price (`@e63487f9`). The same day the speed of each returning pattern is staked alone and
  read: patterns that return after 8, 16 or 32 frames move at light's speed, those that return
  after 3 or 6 at the square root of two thirds (`@6f49019d`, `@92859afa`). Patterns held between
  two reads are staked and found: 108 of them, free between the words and none at them
  (`@31f9c6b2`, `@fa45399e`).
- **4 December 2026, before dawn.** The charge of a held pattern is the share of its own turn it
  has finished, exact: `1/8`, `(4 - sqrt 2)/32`, `(4 + sqrt 2)/32`. None of the lattice's 108 held patterns holds a
  third by itself; the groups of three do (`CIRISHolon@99d41da9`, `@f5fc591d`). The beat is cut in other
  places and the price changes with the cut while the directions stay alike: `0.020470`,
  `0.018619`, `0.018403`, `0.018175` (`@d9473c49`). Every cut and offset of the beat is then
  staked as a census: the same walk, read as 2,048 different worlds on the grid searched
  (`@7618568d`).
- **4 December 2026, morning. The drive.** The question is put plainly: if the speed limit is a
  setting of the walk, what happens when the setting is turned? The stake is frozen alone, with
  its theorems (`CIRISHolon@c6f60d37`, `@737eeee6`). Turn the walk a fraction further along one
  direction and the limit on that direction becomes one plus that fraction. The first values, 17
  of 17 gates green at two lattice sizes: every one of 300 patterns covers more ground per frame,
  by `0.091683` to `0.666550` of light's speed per unit of turn, with its momentum unchanged.
  Switched on everywhere at once, the turn reflects part of a pattern back along its own path;
  light itself does not reflect at all; a ramp of three beats is already too slow to reflect
  (branch `omega/drift1`, `CIRISHolon@fafcfe74`). Four of the stake's twelve predictions were not
  met and are in that record with the eight that were.
- **The jump.** The stake says what the drive is in real space, and it is not a push. A turn by
  one plus a fraction is a hop of one cell and that fraction more. At a twentieth of a cell the
  extra hop puts `0.9959` of the amplitude on the cell it aims at and the rest along the row,
  falling off with distance (`conformance/omega/DRIFT1_STAKE.md`). Nothing accelerates. The
  pattern is where it was, and then it is further on. A whole extra cell has no spread at all.
- **4 December 2026, midday. The straight line and the weave.** The case is written from the
  ground up in twelve steps, each starting from something anyone can observe, in the manner of
  Eratosthenes and his two shadows: light has one speed; space has three directions and they are
  alike; charge comes in thirds; and so on, to the speed limit as a setting and the sky's edge
  (`CIRISHolon@935358bb`). Its last step names the larger thing: the same beat can be cut in more
  than one way, every cut is the same walk and a different world, and this reality is one of
  them. The larger process is called the weave. An outside review received that day asks first
  for the speed of light; the page answers it with the beat, and the public wording is fixed:
  the geometry of the walk forces what is observed (`@f1c4e5b2`). Two questions are called open,
  the neutrino masses and the temperatures.
- **4 December 2026, afternoon.** What a read is, is staked alone: inside the walk the only
  thing that touches the amplitudes is the coin, and the read is applied from outside; seven
  candidate rules are to be scored against the read the engine has banked (branch `omega/read1`,
  `CIRISHolon@f266b48e`). The draft of the next drive stake carried a lemma saying that no region
  of one lattice can run faster than its surroundings. The reviewer briefed to break it did: a
  slab whose hops are twice as long, with a rule at its walls, is an exact rearrangement of the
  same lattice; signals cross it at two cells per frame against one outside; momentum holds
  inside and the walls take the difference. The lemma is gone and the slab is an arm of the
  stake. The price found so far is a wall that reflects about a sixth of what arrives. Whether a
  wall can be built that reflects nothing is the question the stake asks. That review and stake
  are not yet in the repository; the staked run is owed.
- **4 December 2026, later. The Holon Situation Language.** The declaration format is renamed
  and extended. A claim now names its cut, the context it was made in, by digest. A read names a
  set of readers and their order, and must say what the set holds that no member holds: the
  joint. A stake is a statement of its own, frozen before its run. The reason is the physics of
  the same week: content can be held by a set and by no member of it, so nothing about a set is
  read from silence. The 67 declarations convert by one rule and each answers as before
  (`standard/HSL-DRAFT.md`, spec string `ciris/hsl/0`, not frozen).

- **5 and 6 December 2026.** Step 12 is restated: among the cuts of the beat read from their own
  start, ours is the coarsest and pays the highest price, and it is the special one
  (`CIRISHolon@11568ebc`). The case is counted against a smooth universe fairly, shared
  confirmations counting for every column, and `STEELMAN.md` is written as a tower of seven papers
  (`@bd30d365`, `@c65abac2`). ARRAY-DRIVE-1 is staked: the walk laid on a graphics card's 38
  processor pairs, the array of January's ossicle (`@28f36192`).
- **7 December 2026. The maximal.** After a session scored the frame below its own record, the
  research lead rules the stance: the frame has no free parameter and assumes nothing; an
  observable is derived or a derivation is owed; the fair table uses five words, the same for
  every column, and reads 14.5 of 18 against 7 and 2 (`@ad5f4dc1`, `@87e92690`). The same day the
  reading of the sixteen is forced by the walk, 1 of 65,536 (`@0ae96f11`); the loop closes on the
  measured horizon at tan beta `51.9` (`@7e4ae4ae`); and `0.0205` is stated as computed and
  converged, its closed form a hypothesis until a run decides it, after paper 4's blind review
  (`@bd4e9da6`). A stake that read the lone word where the spine names the group of three is
  refused, and the audit gains the rule (`@ead02eff`).
- **8 December 2026. One walk and one read.** The tower is rebuilt on its ground: the read, one
  operation `R_n(e) = e I + (1 - e) n n^T`, with twenty-two theorems in `Read.lean`; ten forced
  floors in nine papers; paper 0 blind-reviewed, twenty items applied. A backpass over the words
  finds one running against its sense, the read's "strength" for what it keeps, and renames it
  the keep (`@e833d0e0`).
- **9 December 2026, morning. What the ground can compute.** The BARRINGTON line lands
  (`@13bad2a8`, `@d6341e02`): one thing with frames chosen from outside computes `NC^1`; two
  things in contact through the read's reversible form compute BQP, by Born's rule and not by
  postselection, inside the light cone. So `n` things cost `2^n` amplitudes on silicon, as for
  any quantum computer. With the walk's capability known to be no more than that, the research
  lead lifts the holds that had been kept on the computing line since 4 December.
- **9 December 2026. One read on every floor.** ONE-READ-1, staked on 7 December, fires its branch
  ONE: every floor's banked number reproduced through one shared function for the read, 4,307
  sessions and 353,508,704 calls on five certified kernels, none differing from its referee in
  any bit (`@74af55da`). One tier's rows had been read before their binding was written; they
  were read again in order and came out byte for byte (`@42c2d948`). Paper 0's one pending mark
  is filled (`@1589a890`).
- **9 December 2026. The drive picks the frames.** A thing held at mode `k` and driven by whole
  hops `m` feels exactly the undriven frame at mode `m k`: 524,288 of 524,288 on a kernel tier,
  and a theorem for any group whose turns add their angles (`@74af55da`,
  `lean/CIRISHolon/DriveProgram.lean`, `@8dd0176e`). With the drive's setting as the only input
  per frame the NAND trees of BARRINGTON-1 run exactly, 70,738 of 70,738 values. A thing at rest
  feels nothing under any setting. The drive buys distance per frame, not inputs per frame.
- **9 December 2026. The driven walk on a chip.** ARRAY-DRIVE-1's first medium for a driven block
  is found by blind review to have a wall that is not a bijection; it is rebuilt from
  `Drive.lean`'s own rule. On the card the walk is then bit-equal to its twin in every arm over
  378 captures, eleven planted faults caught, and run 200 steps forward and 200 back it returns
  within `8.9e-15` of where it began. In the chip's own cycles an extra step inside a driven block
  costs `0.81` of a plain tick, so a fully driven run at four steps a tick reaches the same front
  in `0.852` of the undriven run's time. Two of the four predictions staked that day held and two
  missed, and all four branches are in the record
  (`conformance/omega/array_drive1/discover/DIAL_FIRST.md`). The gain is the tick's fixed work
  shared over more steps: subcycling, Berger and Oliger's, credited. Asked whether this was
  computing faster than a classical machine, the session answered that both arms were one program
  on one classical chip; the precedent is 25 July, when "first measured super-classical share"
  was withdrawn as convergent art before it reached the stance (`CIRISOntology@4a89913`).
- **9 December 2026. Rank one against the join.** RANK-JOIN-1 is read and fires the branch its
  stake forecast: rank one's Dirac mass, `104.6` GeV, does not close the join anywhere on the
  grid, `g > 0` at 37 of 37 points. The value that closes it at the band's edge is `181.0` GeV, a
  factor `1.731`, inside the join's own band and `1.4 %` above the top at the join, `178.5` GeV
  (`@0ad66fd5`). The forecast's three figures did not come out.
- **9 December 2026, afternoon.** The research lead asks for every old reviewer's item to be found
  and answered, a blind review of the whole tower, and the Lean checked file by file. Those lines
  are running as this is written. The tower's own list stands at 11 of 24 tasks
  (`papers/tower/NEW_TOWER.md`).

**Two dark-energy positions stand on the record, and they disagree.** The July registration bets
on a dark energy that thaws. Holon's frame says it never changes. DESI's third release decides
between them and against the cosmological constant or for it. Neither has been edited to match
the other. Holon's own number at which the frame counts as ruled out is owed before that release
(campaign 65).

## 9. The Internet-Drafts

In CIRISConstitution, `ietf/`:

- *Signed Attestation Rows of the CIRIS Epistemic Grammar and Their Relationship to SCITT*,
  `draft-moore-scitt-ciris-ceg`, committed 21 October 2026 and posted on the IETF Datatracker as
  version 00 on 23 October; version 04 was posted on 25 November and version 05 is built. Review was asked of the `scitt@ietf.org` list on
  17 November, with the white paper *CIRIS Web4 Constitutional Mesh* attached.
- *Signed Reasoning Traces of CIRIS Agents*, `draft-moore-scitt-ciris-trace`, committed 19 November 2026 and posted on the 20th.
- *Context Manifests: Prompt Context Provenance for AI Agent Decision Traces*,
  `draft-moore-scitt-ciris-trace-context`, the same dates.

In CIRISHolon, `ietf/`:

- *The Holon Situation Language*, `draft-moore-ciris-hsl-00`, 4 December 2026. Not submitted;
  the format is not frozen. It replaces *The Holon Declaration*,
  `draft-moore-ciris-holon-decl-00` of 2 December, which was never submitted
  (`archive/2026-12-04h/ietf/`).

## 10. The method, as it grew

1. **Make the machine show its work.** A fixed, signed trace of every decision (2025).
2. **Count agreement honestly.** Checks that agree for one reason are one check (January 2026).
3. **Say what would end the claim, and who decides.** Kill conditions and referees (May 2026).
4. **Register before the data.** A dated deposit with a frozen grader (July 2026).
5. **Correct in the open.** The faulty record stays, with its correction beside it (August 2026).
6. **Stake before the instrument.** The stake is committed alone, reviewed by an adversary, and
   run with planted faults that must be caught (August 2026 on).
7. **Credit convergence.** Arriving at another programme's result is a finding, and is credited.
8. **Certify the engine, not the picture.** A hand-written kernel that a referee matches bit for
   bit (December 2026).

Each step was added after the one before it failed to be enough.

## 11. How it was written

One person, Eric Moore, directed all of it. Most of the code, proofs and prose were written with
AI models under his direction, and the commits carry their trailers. The adversarial reviewers
were also models, briefed to find faults and kept away from the answers. The human decisions were
the questions, the stakes, the rulings on what stands, and every act that leaves the repository.

## 12. What the record does not show

- Where the Covenant came from. Its earliest public copy is dated 21 April 2025 and the text gives
  16 April 2025 as its date of issue.
- The CIRISAccord repository, which was not available when this was written.
- Why a fourth record of *Coherence Collapse Analysis*, `21326851`, was deposited on 12 July 2026.
  The repository calls it an accident; the record still stands.
- The results of two registered simulation bets (5 and 6), which the record does not report.
- The issue threads the commits cite, which were not read, except issue 138, read on 4 December
  apart from its section on a blind stake.

## Scale, 3 December 2026

| Repository | First commit | Commits |
|---|---|---|
| CIRISAgent | 21 April 2025 | 6,645 |
| RATCHET | 2 January 2026 | 624 |
| coherence-ratchet | 20 May 2026 | 259 |
| CEWP | 29 May 2026 | 57 |
| CEWPOS | 27 June 2026 | 31 |
| CIRISConstitution | 1 July 2026 | 1,630 |
| CIRISHolon | 26 August 2026 | 2,467 on main |
| CIRISKernel | 13 November 2026 | 94 on main |

Holon holds 2,866 conformance records, 105 listed campaigns, 37 Lean files and 66 declarations.

One day later, on 4 December 2026, CIRISHolon stands at 2,627 commits on main, 3,544 conformance
records, 110 listed campaigns, 37 Lean files and 67 declarations. The other rows were not
recounted.
