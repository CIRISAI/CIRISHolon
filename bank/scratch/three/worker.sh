#!/bin/bash
# line three's worker: takes the next task of tasks.txt that no worker of this line has taken, one at a time
cd /tmp/claude-0/s/584917408965/scratchpad/tmp/gap/build/three
n=$(wc -l < /tmp/claude-0/s/584917408965/scratchpad/tmp/gap/build/three/tasks.txt)
for i in $(seq 1 $n); do
  if mkdir /tmp/claude-0/s/584917408965/scratchpad/tmp/gap/build/three/claims/$i 2>/dev/null; then
    cmd=$(sed -n "${i}p" /tmp/claude-0/s/584917408965/scratchpad/tmp/gap/build/three/tasks.txt)
    echo "$(date -u +%H:%M:%S) task $i begins: $cmd" >> /tmp/claude-0/s/584917408965/scratchpad/tmp/gap/build/three/worker.log
    bash -c "$cmd"
    echo "$(date -u +%H:%M:%S) task $i ends with $?" >> /tmp/claude-0/s/584917408965/scratchpad/tmp/gap/build/three/worker.log
  fi
done
