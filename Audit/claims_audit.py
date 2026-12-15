#!/usr/bin/env python3
"""Claims audit: every formal claim in the tower has a row, and every row says what Lean holds.

The ledger is papers/CLAIMS.tsv. It covers the six-paper series, archived papers 0 to 8, STEELMAN.md's
floors and CLAUDE.md's straight line. The method is FormalGen's review (Marom and Buehler,
arXiv 2611.41809) applied by hand and then frozen into a gate: the statement of a claim is
compared with the statement of the theorem that backs it, and a claim may be called proved
only where the theorem says what the claim says.

Columns (tab-separated; lines starting with '#' are comments):
  id       a short unique id
  source   file:line of the claim (the line is a hint; the anchor fixes the place)
  anchor   an exact substring of that source line, so the row follows the text when lines move
  claim    the claim in a few words
  kind     forced | derived | run | owed
  lean     the backing Lean names, comma-separated, or '-' (a run row puts its record path here)
  status   PROVED | NARROWER | ABSENT | RUN | OWED
  note     for NARROWER: what is missing; for ABSENT: the candidate; for OWED: the campaign.
           `candidate: a, b` names the theorems that would close the row.
  finding  the FormalGen finding number (F1..F12) or '-'

Allow list, in comment lines of the ledger:   # allow: <row id> F<n> <why>
An allowed row may keep "proved" wording at its source until its theorem lands; remove the
entry then. A stale entry (unknown row, or a row no longer NARROWER/ABSENT) fails the gate.

Checks (exit 1 on any failure):
  1. every name in a row's `lean` column resolves in lean/CIRISHolon/ (prereg_audit's rule);
  2. every Lean-looking name cited in the numbered sources, series, STEELMAN.md and CLAUDE.md resolves and
     appears in some row's `lean` column;
  3. a PROVED row cites at least one theorem;
  4. no source sentence holding a row's anchor says "proved" (or "proved in Lean") when the row
     is NARROWER or ABSENT, unless allowed;
  5. every RUN row names a file that exists;
  6. every anchor occurs in its source file.

  python3 Audit/claims_audit.py              the gate
  python3 Audit/claims_audit.py --report     the NARROWER and ABSENT rows: the to-do list
  python3 Audit/claims_audit.py --self-test  plant faults and require each to be convicted
"""
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
LEDGER = ROOT / "papers" / "CLAIMS.tsv"
LEAN = ROOT / "lean" / "CIRISHolon"
STATUSES = {"PROVED", "NARROWER", "ABSENT", "RUN", "OWED"}
KINDS = {"forced", "derived", "run", "owed"}
COLS = ["id", "source", "anchor", "claim", "kind", "lean", "status", "note", "finding"]

# prereg_audit.lean_resolves, indexed once: the same declaration keywords, any file under lean/CIRISHolon.
DECL = re.compile(r"\b(?:theorem|lemma|def|abbrev|structure|inductive|class|instance)\s+([^\s:({\[]+)")
PROVED_WORD = re.compile(r"\bproved\b|\bproven\b", re.I)


def lean_index(lean_dir=LEAN):
    idx = {}
    for f in sorted(lean_dir.rglob("*.lean")):
        for m in DECL.finditer(f.read_text()):
            idx.setdefault(m.group(1).split(".")[-1], set()).add(f.stem)
    return idx


def resolves(name, idx):
    """Last component resolves anywhere; a qualifier that names a module must hold it."""
    parts = name.replace("CIRISHolon.", "", 1).split(".")
    files = idx.get(parts[-1])
    if not files:
        return False
    if len(parts) > 1 and parts[0] in MODULES and parts[0] not in files:
        return False
    return True


MODULES = {p.stem for p in LEAN.glob("*.lean")}

# --- citations in the sources ----------------------------------------------------------------
TEXTT = re.compile(r"\\(?:texttt|leanref)\{((?:[^{}]|\{[^{}]*\})*)\}")
BACKTICK = re.compile(r"`([^`\n]+)`")
NAME = re.compile(r"^(?:CIRISHolon\.)?(?:[A-Z][A-Za-z0-9]*\.)*[A-Za-z][A-Za-z0-9_']*$")


def clean_tex(s):
    s = s.replace("\\allowbreak", "").replace("\\_", "_").replace("{}", "")
    return re.sub(r"\s+", "", s) if "\\allowbreak" in s else s.strip()


def looks_like_lean(tok, notlean):
    """A theorem-shaped token: an identifier with an underscore, or qualified by a module name."""
    if tok in notlean or not NAME.match(tok) or tok.endswith(".lean"):
        return False
    parts = tok.replace("CIRISHolon.", "", 1).split(".")
    if len(parts) > 1:
        return parts[0] in MODULES
    return "_" in tok


def sources():
    out = sorted((ROOT / "archive" / "2026-12-15f" / "papers").glob("[0-9]*/*.tex"))
    out += sorted((ROOT / "papers").glob("*.md"))
    out += sorted((ROOT / "papers").rglob("*.tex"))
    return out + [ROOT / "STEELMAN.md", ROOT / "CLAUDE.md"]


def citations(paths, notlean, root=ROOT):
    """(relpath, line, name) for every Lean-looking name cited in the sources."""
    found = []
    for p in paths:
        if not p.exists():
            continue
        rel = p.relative_to(root).as_posix() if p.is_relative_to(root) else p.as_posix()
        for i, line in enumerate(p.read_text().splitlines(), 1):
            toks = []
            if p.suffix == ".tex":
                toks = [clean_tex(t.replace("\\allowbreak", "")) for t in TEXTT.findall(line)]
            else:
                for t in BACKTICK.findall(line):
                    toks += [x.strip() for x in re.split(r"[,\s]+", t) if x.strip()]
            for t in toks:
                t = t.strip().rstrip(".,;:")
                if looks_like_lean(t, notlean):
                    found.append((rel, i, t))
    return found


# --- the ledger ------------------------------------------------------------------------------
def load(path=LEDGER):
    rows, allow, notlean, errs = [], {}, set(), []
    for n, raw in enumerate(path.read_text().splitlines(), 1):
        if not raw.strip():
            continue
        if raw.startswith("#"):
            m = re.match(r"#\s*allow:\s*(\S+)\s+(F\d+)\s*(.*)", raw)
            if m:
                allow[m.group(1)] = (m.group(2), m.group(3))
            m = re.match(r"#\s*notlean:\s*(.*)", raw)
            if m:
                notlean |= {t for t in re.split(r"[,\s]+", m.group(1)) if t}
            continue
        f = raw.split("\t")
        if f[0] == "id":
            continue
        if len(f) != len(COLS):
            errs.append(f"ledger line {n}: {len(f)} columns, want {len(COLS)}")
            continue
        r = dict(zip(COLS, f))
        r["_line"] = n
        rows.append(r)
    return rows, allow, notlean, errs


def lean_names(r):
    if r["lean"] in ("-", ""):
        return []
    return [x.strip() for x in r["lean"].split(",") if x.strip()]


def sentences_with(text_line, anchor):
    """The sentences of a source line that hold the anchor (a tex paragraph is one line)."""
    parts = re.split(r"(?<=[.;])\s+(?=[A-Z\\(*])", text_line)
    hit = [s for s in parts if anchor in s]
    return hit or [text_line]


def candidates(note):
    m = re.search(r"candidate:\s*([^;]+)", note)
    return [x.strip().rstrip(".") for x in m.group(1).split(",")] if m else []


def audit(root=ROOT, ledger=None, srcs=None, lean_dir=None):
    """Returns (errors, notes, rows)."""
    rows, allow, notlean, errs = load(ledger or LEDGER)
    idx = lean_index(lean_dir or LEAN)
    notes = []
    ids = set()
    for r in rows:
        where = f"row {r['id']}"
        if r["id"] in ids:
            errs.append(f"{where}: duplicate id")
        ids.add(r["id"])
        if r["status"] not in STATUSES:
            errs.append(f"{where}: status {r['status']!r} is not one of {sorted(STATUSES)}")
        if r["kind"] not in KINDS:
            errs.append(f"{where}: kind {r['kind']!r} is not one of {sorted(KINDS)}")
        names = lean_names(r)
        if r["status"] == "RUN":
            if not names:
                errs.append(f"{where}: RUN row names no record")
            for p in names:
                if not (root / p.split(":")[0]).exists():
                    errs.append(f"{where}: run record {p} does not exist")
        else:
            for nm in names:
                if not resolves(nm, idx):
                    errs.append(f"{where}: Lean name {nm} does not resolve in lean/CIRISHolon")
        if r["status"] == "PROVED" and not names:
            errs.append(f"{where}: PROVED with no theorem cited")
        # the anchor, and the wording at it
        src = r["source"].rsplit(":", 1)[0]
        sp = root / src
        if not sp.exists():
            errs.append(f"{where}: source {src} does not exist")
            continue
        lines = sp.read_text().splitlines()
        if r["anchor"] in ("-", ""):
            errs.append(f"{where}: no anchor")
            continue
        at = [i for i, l in enumerate(lines, 1) if r["anchor"] in l]
        if not at:
            errs.append(f"{where}: anchor {r['anchor']!r} not found in {src}")
            continue
        hint = int(r["source"].rsplit(":", 1)[1]) if ":" in r["source"] else 0
        if hint not in at:
            notes.append(f"{where}: anchor moved, {src}:{hint} -> {src}:{at[0]}")
        if r["status"] in ("NARROWER", "ABSENT"):
            for i in at:
                for s in sentences_with(lines[i - 1], r["anchor"]):
                    if PROVED_WORD.search(s):
                        if r["id"] in allow:
                            notes.append(f"{where}: allowed ({allow[r['id']][0]}) 'proved' at {src}:{i}")
                        else:
                            errs.append(f"{where}: {src}:{i} says proved; the row is {r['status']}")
            for c in candidates(r["note"]):
                if resolves(c, idx):
                    notes.append(f"{where}: candidate {c} now resolves; move it to `lean`, "
                                 f"re-read the claim, drop the allow entry")
    for a, (fid, _) in allow.items():
        hit = [r for r in rows if r["id"] == a]
        if not hit:
            errs.append(f"allow: {a} is not a row")
        elif hit[0]["status"] not in ("NARROWER", "ABSENT"):
            errs.append(f"allow: {a} is {hit[0]['status']}; remove the entry")
    # every cited name resolves and has a row
    cited_in_rows = {n.replace("CIRISHolon.", "", 1).split(".")[-1]
                     for r in rows if r["status"] != "RUN" for n in lean_names(r)}
    for rel, i, t in citations(srcs if srcs is not None else sources(), notlean, root):
        last = t.replace("CIRISHolon.", "", 1).split(".")[-1]
        if not resolves(t, idx):
            errs.append(f"{rel}:{i}: cites {t}, which does not resolve in lean/CIRISHolon")
        elif last not in cited_in_rows:
            errs.append(f"{rel}:{i}: cites {t}, which has no ledger row")
    return errs, notes, rows


def counts(rows):
    c = {s: 0 for s in ["PROVED", "NARROWER", "ABSENT", "RUN", "OWED"]}
    for r in rows:
        c[r["status"]] = c.get(r["status"], 0) + 1
    return c


def report(rows):
    for st in ("NARROWER", "ABSENT"):
        sel = [r for r in rows if r["status"] == st]
        print(f"== {st} ({len(sel)})")
        for r in sel:
            f = "" if r["finding"] == "-" else f" [{r['finding']}]"
            print(f"  {r['id']}{f}  {r['source']}  {r['claim']}")
            print(f"      lean: {r['lean']}")
            print(f"      {r['note']}")


# --- plants ----------------------------------------------------------------------------------
def self_test():
    import tempfile
    tmp = pathlib.Path(tempfile.mkdtemp())
    (tmp / "lean" / "CIRISHolon").mkdir(parents=True)
    (tmp / "lean" / "CIRISHolon" / "Toy.lean").write_text(
        "theorem toy_bound : True := trivial\ntheorem toy_exact : True := trivial\n")
    (tmp / "rec.md").write_text("run record\n")
    (tmp / "p.tex").write_text(
        "The bound holds, proved in Lean (\\texttt{toy\\_bound}).\n"
        "The exact form is proved for every k (\\texttt{toy\\_exact}).\n"
        "A ghost lemma is cited here (\\texttt{toy\\_ghost}).\n"
        "The number 0.5 was computed.\n")
    head = "\t".join(COLS)
    good = [
        ["B", "p.tex:1", "The bound holds", "the bound", "forced", "toy_bound", "PROVED", "-", "-"],
        ["E", "p.tex:2", "The exact form", "exact for every k", "forced", "toy_exact", "NARROWER",
         "only k = 0; candidate: toy_all", "F99"],
        ["N", "p.tex:4", "The number 0.5", "the number", "run", "rec.md", "RUN", "-", "-"],
    ]
    real_sources = None

    def run(rows_, extra="", srcs_lines=(1, 2, 4)):
        led = tmp / "CLAIMS.tsv"
        led.write_text(extra + head + "\n" + "\n".join("\t".join(r) for r in rows_) + "\n")
        src = tmp / "p_cut.tex"
        all_lines = (tmp / "p.tex").read_text().splitlines()
        src.write_text("\n".join(all_lines[i - 1] for i in srcs_lines) + "\n")
        return audit(root=tmp, ledger=led, srcs=[src], lean_dir=tmp / "lean" / "CIRISHolon")[0]

    allow = "# allow: E F99 until toy_all lands\n"
    cases = []
    base = run(good, allow)
    cases.append(("control: the clean ledger with its allow entry passes", base == [], base))
    e = run(good, allow, srcs_lines=(1, 2, 3, 4))
    cases.append(("plant 1: a cited name that does not resolve",
                  any("toy_ghost" in x and "does not resolve" in x for x in e), e))
    e = run(good, "")
    cases.append(("plant 2: 'proved' at the source of a NARROWER row, no allow entry",
                  any("says proved" in x for x in e), e))
    bad = [r[:] for r in good]
    bad[0][5] = "-"
    e = run(bad, allow)
    cases.append(("plant 3: a PROVED row with no theorem", any("PROVED with no theorem" in x for x in e), e))
    bad = [r[:] for r in good]
    bad[2][5] = "missing.md"
    e = run(bad, allow)
    cases.append(("plant 4: a RUN row whose record does not exist", any("does not exist" in x for x in e), e))
    bad = [r[:] for r in good]
    bad[0][5] = "toy_gone"
    e = run(bad, allow)
    cases.append(("plant 5: a ledger Lean name that does not resolve",
                  any("toy_gone does not resolve" in x for x in e), e))
    e = run(good[1:], allow)
    cases.append(("plant 6: a cited name with no ledger row", any("has no ledger row" in x for x in e), e))
    bad = [r[:] for r in good]
    bad[2][6] = "PROVED"
    bad[2][5] = "toy_bound"
    e = run(bad, allow + "# allow: N F98 stale\n")
    cases.append(("plant 7: a stale allow entry", any("allow: N is PROVED" in x for x in e), e))
    bad = [r[:] for r in good]
    bad[0][2] = "The bound fails"
    e = run(bad, allow)
    cases.append(("plant 8: an anchor that left its source", any("not found" in x for x in e), e))
    ok = True
    for label, passed, e in cases:
        tag = ("OK      " if passed else "BROKEN  ") if label.startswith("control") else \
            ("CAUGHT  " if passed else "MISSED  ")
        print(tag + label)
        if not passed:
            ok = False
            for x in e:
                print("    " + x)
    print(f"self-test: {sum(p for _, p, _ in cases)} of {len(cases)}")
    return 0 if ok else 1


def main(argv):
    if "--self-test" in argv:
        return self_test()
    errs, notes, rows = audit()
    if "--report" in argv:
        report(rows)
        return 0
    c = counts(rows)
    print("claims ledger: " + ", ".join(f"{k} {v}" for k, v in c.items()) + f", rows {len(rows)}")
    for n in notes:
        print("note: " + n)
    for e in errs:
        print("FAIL: " + e)
    print("claims audit: " + ("REFUSED" if errs else "ADMITTED") + f" ({len(errs)} failures)")
    return 1 if errs else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
