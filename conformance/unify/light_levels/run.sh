#!/usr/bin/env bash
# LIGHT-LEVELS: the exact law and the second order of the six copies' light levels, then every planted fault, into RUN.txt
set -uo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")"; bad=0
{ echo "== the exact law"; node levels.mjs law || bad=1
  echo "== the second order on the record's 27 cells"; node levels.mjs cells || bad=1
  for p in "cells plant=coth" "cells plant=spin" "cells plant=sign" "cells plant=second" "cells plant=heavy" "law plant=share" "law plant=half"; do
    if out="$(node levels.mjs $p)"; then echo "PLANT $p: MISSED"; bad=1; else echo "PLANT $p: convicted; $(tail -n 1 <<< "$out")"; fi
  done; echo "node $(node --version)"; } > RUN.txt
tail -n 9 RUN.txt; exit "$bad"
