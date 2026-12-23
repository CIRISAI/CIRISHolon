#!/bin/sh
# Every check of the phases' reference on the packed sheet, one after another; a log each in out5/.
#   sh run5.sh <path to engine/kernel/sheet5.bin>
# The two long ones: t_exh.mjs (every read searched twice, once over every element) and t_struct.mjs.
set -e
here=$(cd "$(dirname "$0")" && pwd); bin=$(cd "$(dirname "$1")" && pwd)/$(basename "$1")
cd "$here" && mkdir -p out5
node unpack5.mjs "$bin" sheet5.json > out5/unpack.txt
node t_facts.mjs sheet5.json > out5/facts.txt
node t_fold.mjs sheet5.json > out5/fold.txt
node t_struct.mjs sheet5.json > out5/struct.txt
node t_exh.mjs sheet5.json 20000 > out5/exh.txt
node t_fluid.mjs sheet5.json > out5/fluid.txt
node t_clap.mjs sheet5.json > out5/clap.txt
node t_tmid.mjs sheet5.json > out5/tmid.txt
node t_rho.mjs sheet5.json > out5/rho.txt
node t_c2hist.mjs sheet5.json > out5/c2hist.txt
node t_c2low.mjs sheet5.json > out5/c2low.txt
node t_seam.mjs sheet5.json > out5/seam.txt
node t_demo.mjs sheet5.json > out5/demo.txt
node scripts5p.mjs "$bin" > out5/scripts5p.txt
node t_bars.mjs "$bin" > out5/bars.txt
echo done
