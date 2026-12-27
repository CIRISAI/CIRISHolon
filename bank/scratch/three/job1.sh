#!/bin/bash
# line three, job 1: four neighbours, then its spread walk
cd /tmp/claude-0/s/584917408965/scratchpad/tmp/gap/build/three
node /tmp/claude-0/s/584917408965/scratchpad/tmp/gap/build/three/one.mjs /tmp/claude-0/s/584917408965/scratchpad/tmp/gap/build/three/ice5.json 4 /tmp/claude-0/s/584917408965/scratchpad/tmp/gap/build/three/one_n4 > /tmp/claude-0/s/584917408965/scratchpad/tmp/gap/build/three/one_n4.log 2>&1
node /tmp/claude-0/s/584917408965/scratchpad/tmp/gap/build/three/spread1.mjs /tmp/claude-0/s/584917408965/scratchpad/tmp/gap/build/three/one_n4_T240 > /tmp/claude-0/s/584917408965/scratchpad/tmp/gap/build/three/spread_n4_T240.log 2>&1
node /tmp/claude-0/s/584917408965/scratchpad/tmp/gap/build/three/spread1.mjs /tmp/claude-0/s/584917408965/scratchpad/tmp/gap/build/three/one_n4_T300 > /tmp/claude-0/s/584917408965/scratchpad/tmp/gap/build/three/spread_n4_T300.log 2>&1
bash /tmp/claude-0/s/584917408965/scratchpad/tmp/gap/build/three/worker.sh
