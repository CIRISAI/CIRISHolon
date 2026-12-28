#!/bin/bash
# state9.sh's line with the walks that still run alone, then the fresh solves past second order and the basic thirds, read
S=/tmp/claude-0/s/584917408965/scratchpad; bash $S/tmp/machines/state9.sh | tr ' ' '\n' | grep -v ':done' | tr '\n' ' ' | cut -c1-420; echo; bash $S/tmp/own/past/fetch.sh
export OPENBLAS_NUM_THREADS=1; P=$S/tmp/next/basis/venv/bin/python
$P $S/tmp/own/past/pastread.py 2>/dev/null | grep "solved less"; $P $S/tmp/own/past/secondread.py 2>/dev/null | grep "solved less"
