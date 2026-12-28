cd /tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/fourth/kernel
export OPENBLAS_NUM_THREADS=1 OMP_NUM_THREADS=1 MKL_NUM_THREADS=1
nice -n 15 node form.mjs $PWD/trial.wasm eight --c 1,1,1,1,1,1,1,1,1 --test
nice -n 15 node form.mjs $PWD/trial.wasm rd33 --rd 3.3
nice -n 15 node form.mjs $PWD/trial.wasm rs36 --rs 3.6
nice -n 15 node slab.mjs $PWD/trial.wasm shipped,three,eight,rd33,rs36,three@2 --frames 0,6,12,18,24,30
date -u
