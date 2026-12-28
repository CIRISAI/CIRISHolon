#!/bin/bash
# What the queue's last job of this line adds to REPORT.md when it ends: every cheap reading again on what stands, the table, the gate.
D=/tmp/claude-0/s/584917408965/scratchpad/tmp/gap/build/pieces; cd $D
bash $D/finish.sh > $D/finish_late.out 2>&1
names=$(ls four/*.npy 2>/dev/null | xargs -n1 basename | sed 's/\.npy$//' | tr '\n' ' ')
{
  echo
  echo "## Read after the report: the queue's last job of this line ended at $(date -u +%H:%M) UTC"
  echo "The job heard 1,440 more waters (the inner 150 of the two end sets) for the arms all at once, the arms' words on the six"
  echo "boxes of the second batch, and the forming's doubt on its last four boxes. The lines below are the programs' own prints:"
  echo "no one has read them against the text above. The text above stands as it was written. A row here is on more places."
  echo
  node $D/table.mjs | grep '^|'
  echo
  echo "The arms all at once, the reader's own lines (four_read.mjs $names):"
  echo
  node $D/four_read.mjs $names 2>&1 | cut -c1-420 | sed 's/^/    /'
  echo
  echo "The forming's doubt, the reader's own lines (doubt_read.mjs):"
  echo
  node $D/doubt_read.mjs 2>&1 | grep -v "ten pushes" | cut -c1-420 | sed 's/^/    /'
  echo
  echo "The gate after it: $(node $D/gate.mjs 2>&1 | tail -1)"
} >> $D/REPORT.md
