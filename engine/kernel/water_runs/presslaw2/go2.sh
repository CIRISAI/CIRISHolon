#!/bin/bash
# bash water_runs/presslaw2/go2.sh K OF [N]: share K of OF of the second draw, N solves at a time. First the short parts of
# every place and of the moved ones, then the pairs' long step. What stands is not solved again.
cd "$(dirname "$0")/../.." || exit 1
k=${1:?a share}; of=${2:?of how many}; n=${3:-4}
node water_runs/presslaw2/press.mjs run "$n" --share "$k/$of" --stages 1,2 --parts ccsd,limit,inner,wide
node water_runs/presslaw2/press.mjs run "$n" --share "$k/$of" --stages 3 --parts step
echo "both lists done"
