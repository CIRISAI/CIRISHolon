#!/bin/bash
# waits for my own run of the 5s to reach its end, then the 17s with the push, then fours
cd /tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/fourth/hartree
PY=/tmp/claude-0/s/584917408965/scratchpad/tmp/next/basis/venv/bin/python
while pgrep -f "run2.py own 0,0.5,0.7,0.9 5:0:90" >/dev/null; do sleep 1; done
nice -n 15 $PY run2.py own 0.7 17:0:36 > run2_17a.log 2>&1
nice -n 15 $PY run2.py own 0,0.7 star drawn:0:240 9 > run2_4.log 2>&1
nice -n 15 $PY run2.py own 0.7 17:36:143 > run2_17b.log 2>&1
nice -n 15 $PY run2.py own 0,0.7 path > run2_p.log 2>&1
