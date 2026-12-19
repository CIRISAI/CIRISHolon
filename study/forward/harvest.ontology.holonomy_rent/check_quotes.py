#!/usr/bin/env python3
"""Check that every quote in quotes.tsv is found, word for word, on the line given.

The files are read from git, at the commit each was read at, in a clone of
CIRISAI/CIRISOntology (default ~/CIRISOntology; give another as the first argument):
  scratchpad/HOLONOMY_RENT_PREREG.md   at 3ae9c9b67c3b79d28aec3479fcf467bce14e5180 (the freeze)
  scratchpad/HOLONOMY_RENT_RESULTS.md  at 6a65ecc961a3da6166e22fc128ae4ef96a07b589 (the report as read)
Exit 0 only if all are found. A quote not found is a fault in the citation, never in the report.
"""
import os, subprocess, sys
here = os.path.dirname(os.path.abspath(__file__))
repo = sys.argv[1] if len(sys.argv) > 1 else os.path.expanduser("~/CIRISOntology")
AT = {"scratchpad/HOLONOMY_RENT_PREREG.md": "3ae9c9b67c3b79d28aec3479fcf467bce14e5180",
      "scratchpad/HOLONOMY_RENT_RESULTS.md": "6a65ecc961a3da6166e22fc128ae4ef96a07b589"}
text = {p: subprocess.check_output(["git", "-C", repo, "show", c + ":" + p]).decode("utf-8").split("\n") for p, c in AT.items()}
rows = open(os.path.join(here, "quotes.tsv"), encoding="utf-8").read().split("\n")[1:]
n = bad = 0
for row in rows:
    if not row: continue
    rid, quote, path, line = row.split("\t")
    n += 1
    lines = text[path]; i = int(line)
    if not (1 <= i <= len(lines) and quote in lines[i - 1]):
        bad += 1
        print("NOT FOUND", rid, path, line, repr(quote))
print("%d of %d quotes found at the file and line given" % (n - bad, n))
# Words that statements say the report does not hold (harvest...specrad_unflagged, ...q1_scope): checked absent.
R = "scratchpad/HOLONOMY_RENT_RESULTS.md"
for phrase in ("instrument-limited", "instrument limited"):
    hits = [i + 1 for i, l in enumerate(text[R]) if phrase in l.lower()]
    if hits: bad += 1; print("FOUND, said absent:", repr(phrase), hits)
import re
q1 = [i + 1 for i, l in enumerate(text[R]) if re.search(r"q ?= ?1([^.0-9]|\.0)|\| 1\.0 \|", l)]
if q1 != [245, 362]: bad += 1; print("q = 1 is quoted at lines", q1, "and the record q1_scope says 245 and 362 only")
print("absence checks: %s" % ("ok" if not bad else "FAULT"))
sys.exit(1 if bad else 0)
