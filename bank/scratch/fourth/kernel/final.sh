cd /tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/fourth/kernel
bash make.sh trial_all.wasm
M=$PWD/trial_all.wasm
echo "== rounds"; nice -n 15 node check.mjs $M --double
echo "== the forming, no word laid"; nice -n 15 node form.mjs $M again | head -1
echo "== the near fourth"; nice -n 15 node check4.mjs $M --field
echo "== the bending by contacts"; nice -n 15 node check_bend.mjs $M
echo "== a module that holds its words"; python3 -I lay_walk.py three && export PATH=/tmp/claude-0/s/584917408965/scratchpad/bin:$PATH && nice -n 15 bash tree/build_s5a.sh $PWD/walk3.wasm $PWD/walk; nice -n 15 node walk.mjs $PWD/walk3.wasm --steps 400 | head -5
echo "== the cost of the bending by contacts, its gathering made twice"; for i in 1 2 3; do nice -n 15 node cost_bend.mjs $M; done
date -u
