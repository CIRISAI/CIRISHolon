#!/usr/bin/env python3
"""The audit is a gate, and gates prove they can fire.

`prereg_audit.py` refuses a freeze that CONTACTS a registered misfit's shape without
citing it. That refusal had never been demonstrated for a single keyword — the table was
believed, not tested — and on 2026-08-30 the registry had grown five ids past the table
entirely, so those entries were decoration.

This file demonstrates the refusal **for every entry in `CONTACT`, derived from `CONTACT`
itself**. That derivation is the point: a future keyword added to the table without a
failing case is impossible, because the case is generated from the table. Adding a
keyword automatically adds its test.

Each keyword gets the split pair the mutation discipline requires:

  * a synthetic freeze that CONTACTS the shape and does NOT cite the id  -> must be REFUSED
  * the same freeze WITH the citation                                     -> must be ADMITTED

Without the second half, "refuses everything" would pass. Without the first, the gate
could be a no-op.

Run: python3 Audit/test_prereg_audit.py
"""
import pathlib
import sys
import tempfile

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import prereg_audit as A  # noqa: E402


def skeleton(body: str, cite: str = "") -> str:
    """A minimal ADMISSIBLE freeze, with `body` spliced in.

    It has to clear every OTHER check or a refusal would be ambiguous — that is the whole
    difficulty of testing one rule inside a gate that applies several. Gate rows carry a
    digit; the witness is `none` with a reason on the same line; a `misfits:` line exists.
    """
    return f"""# Synthetic freeze

misfits: contacts nothing else {cite}

- **G1 — a gate with a numeric criterion**: the measured value is within 1e-3.
  witness: none (measured, no Lean object)

{body}
"""


def run(text: str):
    with tempfile.NamedTemporaryFile("w", suffix=".md", delete=False) as f:
        f.write(text)
        path = f.name
    try:
        return A.audit(path)
    finally:
        pathlib.Path(path).unlink(missing_ok=True)


def main() -> int:
    failures = []

    # ---- 0. The table must not name an id the registry lacks. A typo here disables that
    #         keyword's gate forever and no freeze could ever reveal it.
    unknown = A.contact_table_is_sound()
    if unknown:
        failures.append(f"CONTACT maps to unregistered id(s): {unknown}")

    # ---- 1. The skeleton itself must be ADMITTED, or every refusal below is ambiguous.
    base = run(skeleton("Nothing here contacts a registered shape."))
    if base:
        failures.append(f"the empty skeleton was refused, so no test below isolates anything: {base}")

    # ---- 2. THE SPLIT PAIR, for every keyword in the table.
    checked = 0
    for kw, mid in sorted(A.CONTACT.items()):
        body = f"The design's approach to {kw} is described here at length."

        uncited = run(skeleton(body))
        hit = [e for e in uncited if "keyword contact" in e and mid in e]
        if not hit:
            failures.append(
                f"NOT REFUSED: a freeze contacting '{kw}' without citing {mid} was admitted "
                f"— that entry is decoration"
            )

        cited = run(skeleton(body, cite=mid))
        still = [e for e in cited if "keyword contact" in e and mid in e]
        if still:
            failures.append(
                f"REFUSED ANYWAY: citing {mid} did not clear the '{kw}' contact — the gate "
                f"cannot be satisfied, which is a gate people switch off"
            )
        checked += 1

    # ---- 2b. THE DATE RULE, both directions. "Refuses forward, never backward" is two
    #          claims and only the pair is evidence: a rule that never refuses is vacuous,
    #          and one that refuses backward is the absurdity the ruling removed.
    dated = [(m, d) for m, d in A.REG_DATES.items() if m in A.CONTACT.values()]
    if not dated:
        failures.append("no dated misfit is armed, so the date rule cannot be exercised")
    for mid, mdate in dated[:3]:
        kw = next(k for k, v in A.CONTACT.items() if v == mid)
        body = f"The design's approach to {kw} is described here at length."

        # BACKWARD: a freeze frozen the SAME DAY must NOT be refused. Same-day is the
        # motivating case -- M-DEVICE-CLASS was registered from SATURATION-3's own result
        # on SATURATION-3's own freeze date -- so "on or after" would not have resolved it.
        same_day = run(skeleton(body).replace("# Synthetic freeze", f"# Synthetic freeze\n\nFrozen {mdate}"))
        if [e for e in same_day if "keyword contact" in e and mid in e]:
            failures.append(
                f"REFUSED BACKWARD: a freeze frozen {mdate}, the same day {mid} was "
                f"registered, was refused for not citing it — an audit refuses forward only"
            )

        # A freeze from well before it: likewise untouched.
        before = run(skeleton(body).replace("# Synthetic freeze", "# Synthetic freeze\n\nFrozen 2020-01-01"))
        if [e for e in before if "keyword contact" in e and mid in e]:
            failures.append(f"REFUSED BACKWARD: a 2020 freeze was refused for not citing {mid}")

        # FORWARD: a freeze dated after it MUST still be refused, or the cutoff has
        # disabled the gate rather than bounded it.
        after = run(skeleton(body).replace("# Synthetic freeze", "# Synthetic freeze\n\nFrozen 2099-01-01"))
        if not [e for e in after if "keyword contact" in e and mid in e]:
            failures.append(
                f"NOT REFUSED FORWARD: a freeze dated after {mid}'s registration contacted "
                f"'{kw}' uncited and was admitted — the date cutoff disabled the gate"
            )

    # ---- 6. THE FOUR TEXT CHECKS registered 2026-11-29 (M-CONTROL-CANNOT-FAIL,
    #         M-BASELINE-STARVED, M-BOUND-HYPOTHESIS-UNMET, M-VERDICT-DROPS-A-STAKE).
    #         Each is shown to REFUSE the omission and to ADMIT the statement, on a freeze
    #         dated after the registration; and shown NOT to refuse a freeze dated on or
    #         before it (an audit refuses forward only), nor an undated one.
    def dated(body, d="2026-12-01"):
        return skeleton(body).replace("# Synthetic freeze", f"# Synthetic freeze\n\nFrozen {d}")

    def has(errs, tag):
        return [e for e in errs if tag in e]

    cases = [
        ("M-CONTROL-CANNOT-FAIL",
         "Plant P1 is injected into the carrier and the control C1 is run on a shuffled copy.",
         "Plant P1 is injected into the carrier and the control C1 is run on a shuffled copy. "
         "Plant P1 FAILS if the recovered amplitude is under 0.5 of the injected one; "
         "control C1 FAILS if it reads above 0.1."),
        ("M-BASELINE-STARVED",
         "The baseline is the conserved-variable model, fitted on the same rows.",
         "The baseline is the conserved-variable model, fitted on the same rows, "
         "and is allowed 2 lags of its own history."),
        ("M-BOUND-HYPOTHESIS-UNMET",
         "By Theorem 3 the symmetry holds, so the gate follows from it.",
         "By Theorem 3 the symmetry holds; the experiment constructs hypothesis (b) of the "
         "theorem by building the group action explicitly."),
    ]
    for tag, bad, good in cases:
        if not has(run(dated(bad)), tag):
            failures.append(f"NOT REFUSED: the omission behind {tag} was admitted on a 2026-12-01 freeze")
        if has(run(dated(good)), tag):
            failures.append(f"REFUSED ANYWAY: the statement that discharges {tag} did not clear it")
        if has(run(dated(bad, "2026-11-29")), tag):
            failures.append(f"REFUSED BACKWARD: a same-day (2026-11-29) freeze was refused by {tag}")
        if has(run(skeleton(bad)), tag):
            failures.append(f"REFUSED an UNDATED freeze on {tag}; frozen history must keep passing")
        if not has(A.audit_text(skeleton(bad), all_dates=True), tag):
            failures.append(f"the survey mode (all_dates) did not report {tag}")

    # 6d. a results file must give every stake of its prereg a verdict.
    pre = ("# P\n\nFrozen 2026-12-01\n\n- **S1 — a**: reads under 0.5.\n"
           "- **S2 — b**: reads under 0.6.\n- **G1 — c**: within 1e-3.\n")
    ok_res = "S1: PASS (0.4)\nS2: FAIL (0.569 against 0.60)\nG1: PASS\n"
    drop_res = "S1: PASS (0.4)\nG1: PASS\nS2 was discussed at length but never graded.\n"
    if A.results_omissions(pre, ok_res):
        failures.append("a results file grading every stake was reported as omitting one")
    if A.results_omissions(pre, drop_res) != ["S2"]:
        failures.append(f"the omitted failed sub-stake was not found: {A.results_omissions(pre, drop_res)}")

    # ---- 3. M-VACUOUS-SUCCESS: this file must have done work proportional to the table.
    if checked != len(A.CONTACT):
        failures.append(f"checked {checked} keywords against a table of {len(A.CONTACT)}")
    if checked == 0:
        failures.append("the contact table is empty, so this suite proved nothing")

    # ---- 4. The five ids registered on 2026-08-30, named explicitly. The loop above
    #         covers them, but naming them makes their absence a RED TEST rather than a
    #         silently smaller loop — which is exactly how they went missing in the first
    #         place.
    owed = {
        "M-DEVICE-CLASS",
        "M-PROBE-THE-RESOURCE",
        "M-PROVENANCE-OVERREACH",
        "M-MAINTENANCE-LENS",
        "M-IDLE-CALIBRATED-TIMEOUT",
    }
    missing = sorted(owed - set(A.CONTACT.values()))
    if missing:
        failures.append(f"registered but NOT grep-armed: {missing}")

    # ---- 4b. The six ids armed on 2026-11-23, named for the same reason: three drafts
    #          were sent back by review that day, and an arm that silently drops out of
    #          the table would put the next one back in front of a reviewer.
    owed_1123 = {
        "M-NAMED-POINT-SHIFTED",
        "M-RESERVE-BREACHED",
        "M-REFEREE-FIT-FORM",
        "M-RETRODICTION-AS-PREDICTION",
        "M-KILL-DISSOLVED",
        "M-SCREEN-SCOPE-UNSTATED",
    }
    missing = sorted(owed_1123 - set(A.CONTACT.values()))
    if missing:
        failures.append(f"registered 2026-11-23 but NOT grep-armed: {missing}")
    # A row's FIRST date is its registration date. M-PLANT-OBS carries none and must keep
    # none: annotating it with a date would exempt every earlier freeze from citing it.
    if A.REG_DATES.get("M-PLANT-OBS") is not None:
        failures.append("M-PLANT-OBS's row gained a date; every freeze before it is now exempt")
    for mid in sorted(owed_1123):
        if A.REG_DATES.get(mid) != "2026-11-23":
            failures.append(f"{mid} reads registration date {A.REG_DATES.get(mid)}, not 2026-11-23 "
                            f"(an earlier date in its row would refuse backward)")

    # ---- 5. Every registry id should eventually be reachable. Reported, not enforced:
    #         some misfits are about process rather than about a word a freeze would use,
    #         and forcing a keyword for those would manufacture false refusals.
    unarmed = sorted(A.REG_IDS - set(A.CONTACT.values()))

    print(f"contact keywords checked: {checked}  (ids armed: {len(set(A.CONTACT.values()))})")
    print(f"registry ids with no contact keyword: {len(unarmed)}")
    for u in unarmed:
        print(f"    unarmed: {u}")

    if failures:
        print("\nFAILED")
        for f in failures:
            print(f"    - {f}")
        return 1
    print("\nPASSED: every contact keyword refuses uncited and admits cited")
    return 0


if __name__ == "__main__":
    sys.exit(main())
