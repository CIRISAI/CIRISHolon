cd /tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/fourth/kernel
T=/tmp/claude-0/s/584917408965/scratchpad/wt/tip/engine/kernel
while pgrep -f "walk.mjs $PWD/walk3.wasm" > /dev/null; do sleep 1; done
for i in 1 2 3 4 5; do nice -n 15 node $T/step_time5g.mjs $PWD/walk3.wasm --one --older $T/kernel_s5a.wasm --kind 1 --bath 0,0 --second; done
date -u
