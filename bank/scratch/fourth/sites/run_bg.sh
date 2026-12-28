#!/bin/bash
cd /tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/fourth/sites; export OPENBLAS_NUM_THREADS=1 OMP_NUM_THREADS=1 MKL_NUM_THREADS=1; PY=/tmp/claude-0/s/584917408965/scratchpad/tmp/next/basis/venv/bin/python
while pgrep -f "lend.py lend.jsonl" >/dev/null; do sleep 1; done
nice -n 15 $PY beta_own.py -1 0 130 250 > beta_own.log 2>&1
nice -n 15 $PY lend.py lend9.jsonl 9 > lend9.log 2>&1
