#!/bin/bash
# HAND-1 stage 1, the lead session's chains (engine/kernel/SPEC_HAND1_DRIVE_AMEND5.md, section 2: which driver takes
# which integral). Every integral runs under the machine's scheduler with its amendment's cap and limit; a line
# already in an out file is not run again, so a chain that was stopped is started again with the same command.
# usage: stage1_chain.sh d2 [threads]   the single frame's gate integrals (G-H1c) and trans at q = 0.4, 0.2, 0.1, 0.05
#                                        on lists 0 and 1, with the second driver
#        stage1_chain.sh d3 [threads]   trans at q = 0.025, 0.0125 and long at q = 0.1, 0.05 with the third driver
#                                        (I0 once for each list and link field), and long at q = 0.2 with the second
set -u
R="$(cd "$(dirname "$0")" && pwd)"
W="$(cd "$R/../../.." && pwd)"
export HAND1_KERNEL_DIR="$W/engine/kernel" HAND1_THREADS="${2:-16}"
SCHED="$HOME/.local/bin/grace-sched run --owner holon --kind hand1-stage1 --peak 2 --priority low --wait 86400"
case "${1:-}" in
  d2)
    export HAND1_DRIVER=hand1_drive2.mjs HAND1_MAX_EVALS=2000000000 HAND1_TIMEOUT=3000 HAND1_SCHED="$SCHED --timeout 3100 --"
    bash "$R/stage1_lead.sh" 4 trans "$R/G_H1c_frame_list_d2.txt"
    for list in 0 1; do
      HAND1_QS="0.4 0.2 0.1 0.05" bash "$R/stage1_lead.sh" "$list" trans "$R/stage1_d2_list${list}_trans.txt"
    done;;
  d3)
    export HAND1_I0_FILE="$R/stage1_d3_i0.txt" HAND1_SCHED="$SCHED --timeout 7300 --"
    for list in 0 1; do
      HAND1_QS="0.025 0.0125" bash "$R/stage1_lead3.sh" "$list" trans "$R/stage1_d3_list${list}_trans.txt"
      HAND1_QS="0.1 0.05" bash "$R/stage1_lead3.sh" "$list" long "$R/stage1_d3_list${list}_long.txt"
      HAND1_DRIVER=hand1_drive2.mjs HAND1_MAX_EVALS=2000000000 HAND1_TIMEOUT=3000 HAND1_QS="0.2" \
        bash "$R/stage1_lead.sh" "$list" long "$R/stage1_d2_list${list}_long.txt"
    done;;
  *) echo "usage: stage1_chain.sh d2|d3 [threads]" >&2; exit 2;;
esac
echo "CHAIN-DONE $1"
