# every fork of the trial from the tree's copy, one after another, and the module trial_all.wasm
export PATH=/tmp/claude-0/s/584917408965/scratchpad/bin:$PATH; cd /tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/fourth/kernel
for f in fork fork2 fork4 fork5; do python3 -I $f.py || exit 1; done; cp tree/src_s5a/9n_numbers5.wat over/
nice -n 15 bash tree/build_s5a.sh $PWD/${1:-trial_all.wasm} $PWD/over
