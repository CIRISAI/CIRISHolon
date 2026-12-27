#!/bin/bash
# fill.sh ONERUN ONEPASS PLANTRUN FINALNOTE : assemble REPORT.md with the state of the whole final file's run.
B=/tmp/claude-0/s/584917408965/scratchpad/tmp/gap/build/lean
cat $B/report_head.md $B/report_gate.md $B/table.md $B/report_tail.md > $B/REPORT.new
python3 -I - "$B/REPORT.new" "$@" <<'PY'
import sys
p, onerun, onepass, plantrun, final = sys.argv[1:6]
t = open(p, encoding="utf-8").read()
for k, v in (("ONERUN", onerun), ("ONEPASS", onepass), ("PLANTRUN", plantrun), ("FINALNOTE\n", final + "\n" if final else "")):
    assert t.count(k) == 1, k
    t = t.replace(k, v)
open(p, "w", encoding="utf-8").write(t)
PY
mv $B/REPORT.new $B/REPORT.md
wc -l $B/REPORT.md
grep -n "ONERUN\|ONEPASS\|PLANTRUN\|FINALNOTE\|AUDITTIME\|SWEEPN" $B/REPORT.md | head
