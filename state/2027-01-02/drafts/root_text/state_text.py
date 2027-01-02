#!/usr/bin/env python3
"""Exact replacements for the root documents on the state branch. It changes files only in the folder it is given.

  python3 state_text.py apply <every|full> <folder>      replace, each old text found exactly once
  python3 state_text.py page  <every|full> <out.md>      write the page that shows each old and new text

every: HAND-9's prices are one at no strength of the kept reader.  full: read at full strength only.
"""
import os
import sys

ACT, VARIANT, TARGET = sys.argv[1:4]
assert VARIANT in ("every", "full")
NONE = VARIANT == "every"
BASE = os.path.join(os.path.dirname(os.path.abspath(__file__)), "bundle_apply.py")


def pick(every, full):
    return every if NONE else full


# ---------------------------------------------------------------- HAND-9's result
HAND9 = []


def h(path, where, old, new):
    HAND9.append((path, where, old, new))


h("CLAUDE.md", "The stance, the line on the reader",
  "**The read's reader is forced.** It is one reader, kept across the beat and turned at every hop: a third of the quarter turn a frame, one whole bit a beat. Three thirds make the whole only on one kept reader (`ReadStack.lean`). Light's price and the electron's can be one only if every massless thing moves at light's speed. With the read inside the frame light is the only massless thing; with one read a frame the seven other corners stay massless at a third of light's speed, and light's price runs from the electron's (`KeptLeak.lean`, `KEPT_HAND_NOTE.md`). On that reader the walk takes the third pattern that moves with the read, by `1.12e-3` a beat (HOP-READ-1).",
  "**The read's reader, and the two things asked of it.** One reader, kept across the beat and turned at every hop, writes the beat's whole bit: a third of the quarter turn a frame, one whole bit a beat. Three thirds make the whole only on one kept reader (`ReadStack.lean`). With the read inside the frame light is the only massless thing; with one read a frame the seven other corners stay massless at a third of light's speed (`KeptLeak.lean`, `KEPT_HAND_NOTE.md`). On that reader the walk takes the third pattern that moves with the read, by `1.12e-3` a beat (HOP-READ-1). The second thing is one speed for light and the electron. For one thing alone on that reader light's price at full strength is `-1.1630` and the electron's `-0.0404`, light the cheaper (HAND-9)"
  + pick(", and at no strength in `(0, 1]` are the two one. ", ". ")
  + "A fresh reader after every hop gives one price on the first-order carrier, at the strength `0.946455` (HAND-6). *The campaign:* one speed with one bit a beat, for things that meet (44, A14).")

h("CLAUDE.md", "What is derived in part, one top speed",
  "the read's reader is forced, one reader kept across the beat and turned at every hop, `ReadStack.lean`, `KeptLeak.lean`, and the difference at full strength on its carrier is HAND-9's, 44)",
  "one reader kept across the beat and turned at every hop writes the beat's whole bit, `ReadStack.lean`, and on it light is the only massless thing, `KeptLeak.lean`, and the cheaper by `1.1226` at full strength, HAND-9"
  + pick(", with no strength of one price", "")
  + "; one speed with one bit a beat is owed to things that meet, 44)")

h("CLAUDE.md", "The owed edges, the hand",
  "HAND-9 on the forced reader's carrier, `KeptLeak.lean`)",
  "HAND-9 on one kept reader: `-1.1226` at full strength" + pick(", and zero at no strength)", ")"))

h("STEELMAN.md", "The reader, its first sentence",
  "**The read's reader is ruled.** It is one reader, kept across the beat and turned at every hop, banked until HAND-9 reads: a third of the quarter turn a frame, one whole bit a beat.",
  "**The read's reader.** One reader, kept across the beat and turned at every hop, writes the beat's whole bit: a third of the quarter turn a frame, one whole bit a beat.")

h("STEELMAN.md", "The reader, the prices on it",
  "and light's price runs from the electron's (`KeptLeak.lean`, `KEPT_HAND_NOTE.md`). On that reader the walk takes",
  "and light's price runs from the electron's (`KeptLeak.lean`, `KEPT_HAND_NOTE.md`). For one walker alone on the reader turned at every hop, light's price at full strength is `-1.1630` and the electron's `-0.0404`, light the cheaper; `-1.157` of light's comes from the beat's 35 slow places, which the read lifts by little (HAND-9, `HAND9_RESULTS.md`)"
  + pick("; the two are one at no strength in `(0, 1]`", "")
  + ". A fresh reader after every hop has one price on the first-order carrier at the strength `0.946455` (HAND-6). Owed: one speed with one bit a beat, for things that meet (44, A14). On that reader the walk takes")

h("STEELMAN.md", "The fair table, one top speed",
  "with the reader turned at every hop light is the only massless thing; owed: the difference of the two prices at full strength on that carrier (HAND-9), line D of PARTNER-SPEED-1, and HAND-8's read of the difference on the compounded carrier (campaign 44) |",
  "with the reader turned at every hop light is the only massless thing, and at full strength its price is `-1.1630` against the electron's `-0.0404`, light the cheaper by `1.1226` (HAND-9)"
  + pick(", with no strength of one price", "")
  + "; on the compounded carrier with a fresh reader light is the cheaper by `0.0597` and `0.1151` at full strength (HAND-8); owed: one price with one bit written a beat, for things that meet (campaign 44, A14), and line D of PARTNER-SPEED-1 |")

h("STEELMAN.md", "The fair table, the early universe",
  "so the one-price strength is owed again at one bit a beat on one kept reader (campaigns 117, 44, 133) |",
  "and on one kept reader "
  + pick("the two prices are one at no strength", "the two prices are `1.1226` apart at full strength")
  + " for one thing alone (HAND-9), so one price at one bit a beat, and what holds it from the last move on, are owed to things that meet (campaigns 117, 44, 133) |")

h("STEELMAN.md", "What would end the frame, the reader (your ruling: the old end has come)",
  """- **The forced reader.** The read's reader is one reader, kept across the beat and turned at every hop. It ends if
  HAND-9 reads the two prices apart at full strength on its carrier beyond the bar (44). Its neutrino test is read: on
  three stacked frames with the reader turned at every hop the walk takes the third pattern that moves with the read
  (HOP-READ-1, 118).""",
  """- **One speed with one bit a beat.** One reader, kept across the beat and turned at every hop, writes the beat's whole
  bit, and for one thing alone on it light is the cheaper by `1.1226` (HAND-9). The frame needs the two prices one, with
  the bit written once a beat, for things that meet. A read of the many-walker walk that leaves them apart beyond its bar
  ends it (44, A14). The reader's neutrino test is read: on three stacked frames with the reader turned at every hop the
  walk takes the third pattern that moves with the read (HOP-READ-1, 118).""")

h("GANTT.md", "The lanes, Speed",
  "| Speed | HAND-8 · HAND-9 · PARTNER-SPEED-1 · local turn mechanism | Price difference on each named carrier |",
  "| Speed | One price with one bit a beat, for things that meet (A14) · PARTNER-SPEED-1 · local turn mechanism | Price difference on each named carrier |")

h("GANTT.md", "B2",
  "Owed: the read. **Part done.** Against: G-K2's twelve-digit clause and G-Z0 missed as staked and were changed after the look (G-Z0 removed by the research lead), so reads under the amended rules count as sealed after; G-K0's 200 ball modes, G-K3's electron clause, G-BALL with P-BALL and the origin's window are unfinished. Next: those gates and a review of the amended survey text, then the read under rules sealed before it; it waits on B1 on main for the instrument. |",
  "**Read on 2027-01-02, LIGHT-FASTER, the forecast met** (`conformance/unify/HAND9_RESULTS.md`, under amendments 1 to 4): light `-1.162995`, the electron `-0.040428`, the difference `-1.122567` with errors of `1.0e-7` and `3.2e-7` against a bar of `2e-5`. The beat's 35 slow places give `-1.157` of light's. Every gate stood green and every plant convicted before the first line. "
  + pick("At weaker strengths too: no strength in `(0, 1]` gives one price (the results' section \"The other strengths\"). ", "")
  + "Against: G-K2's twelve-digit clause and G-Z0 missed as staked and were changed after the look (G-Z0 removed by the research lead). Beside it, deciding nothing: forms 10 and 11. |")

h("GANTT.md", "B4a, the every-hop reader",
  "and one kept and turned at every hop (HAND-9's, banked as forced), and the interior placements",
  "and one kept and turned at every hop (HAND-9's), and the interior placements")

h("GANTT.md", "B4a, what is next",
  "then line C is run again under a rule sealed first; reads 2, 4 and 5 wait on B2, B1b and the K15 ladder. |",
  "then line C is run again under a rule sealed first. Read 2 is HAND-9's: the every-hop reader does not hold at the whole bit"
  + pick(", and read 5 is closed, since no strength below it gives one price on that reader. Read 4 waits on B1b. |",
         ". Read 4 waits on B1b, and read 5 on the K15 ladder. |"))

h("CAMPAIGNS.md", "44, HAND-9",
  "light's speed runs from the electron's, `W(1) = -32/9`; the forced reader is turned at every hop, light alone massless.\n  HAND-9 frozen (`conformance/unify/HAND9_STAKE.md`, on `unify/one-speed`); its instrument on branch `hand1/hand9`.",
  "light's speed runs from the electron's, `W(1) = -32/9`; with the reader turned at every hop light alone is massless.\n  HAND-9 (2027-01-02, `conformance/unify/HAND9_RESULTS.md`, stake `HAND9_STAKE.md` with amendments 1 to 4): at full\n  strength on that reader light's price is `-1.162995` and the electron's `-0.040428`, LIGHT-FASTER, the forecast met; the\n  beat's 35 slow places give `-1.157` of light's."
  + pick(" No strength in `(0, 1]` gives one price.", "")
  + " Owed: one price with one bit written a\n  beat, for things that meet (GANTT A14).")

h("CAMPAIGNS.md", "WATER-WALK-1",
  "the viscosity at the forced reader's floor", "the viscosity at the kept reader's floor")

h("papers/III.md", "The kept reader's identification",
  "That the walk's reader is one, kept across the beat and turned at every hop, is the identification that the reader is forced, tested by HAND-9 (B2, B4a).",
  "That the walk's reader is one, kept across the beat and turned at every hop, is an identification. For one thing alone on it light is the cheaper by `1.1226` at full strength (HAND-9, B2); one speed on it is owed to things that meet (A14).")

h("papers/V.md", "The prices on the kept reader",
  "The difference of the two prices on the kept carrier is owed to HAND-9.",
  "With the reader turned at every hop the difference of the two prices is read: $-1.1226$ at full strength, light the cheaper (HAND-9).")

h("papers/VI.md", "The tilt's test",
  "Test what holds the read's strength at the one-price strength from the last move on, at one bit a beat on one reader kept across the beat (E1; campaigns 117, 44, 133), and the full transfer to the sky.",
  "Test what gives light and matter one price at one bit a beat, and what holds it from the last move on (E1; campaigns 117, 44, 133), and the full transfer to the sky.")

h("papers/CLAIMS.tsv", "SLF",
  "STEELMAN.md:78\tThe read's reader is ruled\tone reader kept across the beat and turned at every hop; with the read inside the frame",
  "STEELMAN.md:78\tThe read's reader\tone reader kept across the beat and turned at every hop writes the beat's whole bit; with the read inside the frame")

h("papers/CLAIMS.tsv", "SLF, its evidence",
  "the research lead's ruling, 2026-12-15 (KEPT_HAND_NOTE.md, head); the two prices' difference on that carrier is HAND-9 (44)",
  "the research lead's ruling, 2026-12-15 (KEPT_HAND_NOTE.md, head); for one thing alone on that carrier light is the cheaper by 1.1226 at full strength (HAND-9); one speed with one bit a beat is 44's")

# ---------------------------------------------------------------- the ruling of 2 January on balanced sets
SILENCE = []


def q(path, where, old, new):
    SILENCE.append((path, where, old, new))


q("STEELMAN.md", "The reader, after the sentence on shared readers",
  "so three hold what no pair holds. The engine's read is HAND-9's reader;",
  "so three hold what no pair holds. Nothing reads a balanced set, and that covers the reader (ruled 2027-01-02, `SILENCE_RULING_2027-01-02.md`). So where the electric charge is read one reader reads every word, and a word's read is its charge times one number; the charge counts the frames of the beat in which the word is read, whole or not at all; and two words meet in the frames in which both are read, at the read's own turn (`ReadCharge.lean`, `READ_CHARGE_NOTE.md`). Owed: whether the reader reads the electric charge alone, which leaves a neutrino unread, the weak one beside it, or which beat a word is on. The engine's read is HAND-9's reader;")

q("PRIOR_ART.md", "Row C132, one sentence more", None, None)
SILENCE.pop()

# ---------------------------------------------------------------- the list of 1 January, for the state branch
ns = {}
exec(open(BASE, encoding="utf-8").read().split('\nif WHICH == "rest":')[0].replace("WHICH, ROOT = sys.argv[1], sys.argv[2]", ""), ns)
EARLIER = ([("GANTT.md", o, n) for o, n in ns["REST_GANTT"]] + [("GANTT.md", o, n) for o, n in ns["LADDER_GANTT"]]
           + [("CLAUDE.md", o, n) for o, n in ns["REST_CLAUDE"]] + [("CAMPAIGNS.md", o, n) for o, n in ns["REST_CAMPAIGNS"]]
           + [("PRIOR_ART.md", o, n) for o, n in ns["REST_PRIOR"]])

# the changes to that list
CHANGED = []


def again(where, old, new):
    global EARLIER
    hits = [i for i, (p, o, n) in enumerate(EARLIER) if old in n]
    assert len(hits) == 1, (where, len(hits))
    i = hits[0]
    p, o, n = EARLIER[i]
    assert n.count(old) == 1
    EARLIER[i] = (p, o, n.replace(old, new))
    CHANGED.append((where, old, new))


again("A11: no ruling is asked", "**Blocked** on A14 and on the research lead's ruling of where the reader goes at the beat's end for the state at rest. Next, after both: the state,",
      "**Blocked** on A14. Next, after it: the state,")
again("A14: what the ruling of 2 January settles", "Owed: the meeting's strength and its charge dependence (A9b), whether walkers of two words share a reader, brief 52's host with its referee, gate and pins, its tables as the rule in Lean, and the four operators' reads at the ruled table.",
      "Its tables are the rule, in Lean (`CrewTables.program_is_walk`). Where one charge is read, one reader reads every word and two words meet at the read's own turn, frame by frame (`ReadCharge.lean`, on the ruling of 2027-01-02). Owed: which charge the reader reads, brief 52's host with its referee, gate and pins, and the four operators' reads at the ruled table.")
again("153: the meeting's strength", "Owed: the meeting's strength and its charge dependence; a density; a run that reads the rule\n  against a measured value.",
      "The meeting's strength and its charge dependence follow from the ruling that nothing reads a balanced set (2027-01-02,\n  `SILENCE_RULING_2027-01-02.md`, `ReadCharge.lean`): the read's own turn, in the frames in which both words are read.\n  Owed: which charge the reader reads; a density; a run that reads the rule against a measured value.")


def swap(tree, path, pairs):
    p = f"{tree}/{path}"
    s = open(p, encoding="utf-8").read()
    for where, old, new in pairs:
        n = s.count(old)
        if n != 1:
            raise SystemExit(f"{path}: {n} matches for: {where}: {old[:90]!r}")
        s = s.replace(old, new)
    open(p, "w", encoding="utf-8").write(s)
    return len(pairs)


ALL = [(p, w, o, n) for p, w, o, n in HAND9] + [(p, w, o, n) for p, w, o, n in SILENCE] + [(p, "1 January", o, n) for p, o, n in EARLIER]

if ACT == "apply":
    total = 0
    for path in dict.fromkeys(p for p, *_ in ALL):
        k = swap(TARGET, path, [(w, o, n) for p, w, o, n in ALL if p == path])
        total += k
        print(f"{path}: {k} replacements, each found once")
    print(f"{total} in all")
elif ACT == "page":
    def block(t):
        return "\n".join("> " + l if l else ">" for l in t.strip("\n").split("\n"))

    out = []
    for name, group in (("HAND-9's result", HAND9), ("The ruling of 2 January: nothing reads a balanced set", SILENCE)):
        out.append(f"## {name}\n")
        for path in dict.fromkeys(p for p, *_ in group):
            out.append(f"### `{path}`\n")
            for p, w, o, n in group:
                if p == path:
                    out.append(f"**{w}**\n\nNow:\n\n{block(o)}\n\nProposed:\n\n{block(n)}\n")
    out.append("## Three lines of the list of 1 January that change\n")
    for w, o, n in CHANGED:
        out.append(f"**{w}**\n\nAs shown on 1 January:\n\n{block(o)}\n\nNow proposed:\n\n{block(n)}\n")
    open(TARGET, "w", encoding="utf-8").write("\n".join(out))
    print("written", TARGET)
