#!/bin/sh
# PRICE-FORM-2 amendment 3: the owed cells on the certified WASM kernel (pf2_cpu_run.mjs), one at a time, under nice 19,
# on a machine with no scheduler. The queue runs detached in its own process group; its process id, log, checkpoints and
# the referee binary live in build_cpu/ (not tracked). Each record is committed as it completes, and with PF2_PUSH=1 this
# branch is pushed after each commit. A stopped queue started again resumes inside the cell it was in. The commit trailer is read from
# build_cpu/trailer.
# usage: pf2_cpu.sh start [group ...] | status | stop | read | run <group ...>
#   groups, in the stake's order of work: dirw rowC split ctl_d6 ctl_d7 ctl_d9 (the default: the first three; a control runs when named)
#   env: PF2_THREADS (4), PF2_MIN_FREE_KB (31000000), PF2_PUSH (0)
set -u
cd "$(dirname "$0")"
WT=$(git rev-parse --show-toplevel); ST=$PWD/build_cpu
K=$WT/engine/kernel/certified/f48c20f79387a8f1edc15fb8a053f8d79d3e6f7ff939ccc35165be4cd21c74ac.wasm
T=${PF2_THREADS:-4}; MIN=${PF2_MIN_FREE_KB:-31000000}
mkdir -p "$ST"
alive() { [ -s "$ST/pid" ] && kill -0 "-$(cat "$ST/pid")" 2>/dev/null; }

cell() { # world name rule
  W=$1; C=$2; RULE=$3; D=$WT/conformance/unify/price_form2/runs/$W; OUT=$D/$C.json
  case $W in P) M=0;; d6) M=8;; d7) M=20;; d9) M=85;; *) echo "unknown world $W"; exit 2;; esac
  [ -s "$OUT" ] && { echo "$W $C on disk"; return 0; }
  [ -e "$ST/STOP" ] && { echo "STOP file: halting before $W $C"; exit 9; }
  free=$(df -k / | tail -1 | awk '{print $4}')
  [ "$free" -lt "$MIN" ] && { echo "STOP: $free KB free, under $MIN"; exit 9; }
  mkdir -p "$D"; CK=$ST/ckpt/${W}_$C; mkdir -p "$CK"
  [ -s "$CK/seed" ] || date +%s > "$CK/seed"
  SEED=$(cat "$CK/seed")
  echo "$W $C $RULE" > "$ST/now"; echo "$(date -u +%FT%TZ) begin $W $C $RULE"
  v=$(nice -n 19 node pf2_cpu_run.mjs 0 $M 0 "$RULE" --wasm "$K" --ref "$ST/pf2_audit_ref" --ckpt "$CK" --out "$ST/$W.$C.json" --threads "$T" --seed "$SEED") \
    || { echo "$W $C FAILED"; exit 1; }
  echo "$(date -u +%FT%TZ) $W $C $v"
  case $v in VOID*) echo "red audit: the record is left at $ST/$W.$C.json, nothing committed"; exit 3;; esac
  node -e '
const fs=require("fs");const [f,w,c,rule,meta]=process.argv.slice(1);const r=JSON.parse(fs.readFileSync(f));
fs.writeFileSync(meta,JSON.stringify({world:w,cell:c,rule,mode:"run",finished:new Date().toISOString(),void:r.void,
 stakes:["PRICE-FORM-2 (frozen c71748fd)","PRICE-FORM-2 amendment 3 (the CPU tier)","SPEC_L2 amendment 3 (05efa669)","certification, outcome (g) (676ec4e1)"],
 tier:r.tier,kernel_digest:r.kernel_digest,gpu_digest:null,referee_digest:r.referee_digest})+"\n");' "$ST/$W.$C.json" "$W" "$C" "$RULE" "$D/$C.meta.json" || exit 1
  mv "$ST/$W.$C.json" "$OUT"
  i=0
  until git add "$OUT" "$D/$C.meta.json" && { printf 'PRICE-FORM-2 %s %s (%s), certified WASM kernel on the CPU: %s\n\n' "$W" "$C" "$RULE" "$v"; cat "$ST/trailer"; } | git -c user.name=Claude -c user.email=noreply@anthropic.com commit -q -F - -- "$OUT" "$D/$C.meta.json"; do
    i=$((i + 1)); [ $i -ge 20 ] && { echo "$W $C: commit failed, the record is on disk"; exit 1; }; sleep 15
  done
  echo "committed $(git rev-parse --short HEAD)"
  [ "${PF2_PUSH:-0}" = 1 ] && push
  return 0
}
push() { # this branch only, never forced; a push that fails leaves the commits local and the next record pushes them
  b=$(git branch --show-current)
  for w in 2 4 8 16 0; do
    git push -q -u origin "$b" && { echo "pushed $b"; return 0; }
    sleep $w
  done
  echo "push failed; the commits are local"
}

run() {
  for g in "$@"; do
    case $g in
      dirw) cell P W10_18 18,6,0.25,6,18,10,5,0;;
      rowC) for m in 12 15 18 21; do cell P C$m $m,10,0.125,10,$m,10,5,2; done;;
      split) cell P SPLIT15_18 15,6,0.25,6,18,6,5,0; cell P SPLIT18_15 18,6,0.25,6,15,6,5,0;;
      ctl_*)
        w=${g#ctl_}
        for m in 9 12 15 18 21; do cell $w A$m $m,6,0.25,6,$m,6,6,0; done
        for m in 9 12 15 18 21; do cell $w B$m $m,8,0.25,12,$m,8,5,1; done
        for m in 15 18; do cell $w C$m $m,10,0.125,10,$m,10,5,2; done
        cell $w As12 12,6,0.25,6,12,6,5,0
        for k in 3 4 5; do cell $w CORE4_$k 12,6,0.125,10,12,6,$k,2; done
        for f in 1 2 3; do cell $w ST$((1 << f)) 12,6,0.25,6,12,6,5,$f; done;;
      *) echo "unknown group $g"; exit 2;;
    esac
  done
  echo "$(date -u +%FT%TZ) queue done: $*"
}

case ${1:-} in
  start)
    shift; alive && { echo "already running, process group $(cat "$ST/pid")"; exit 1; }
    [ -x "$ST/pf2_audit_ref" ] && [ -s "$ST/trailer" ] || { echo "build_cpu/pf2_audit_ref or build_cpu/trailer absent"; exit 1; }
    rm -f "$ST/STOP"; [ $# -eq 0 ] && set -- dirw rowC split
    setsid nohup sh ./pf2_cpu.sh run "$@" >> "$ST/log" 2>&1 < /dev/null &
    sleep 2; echo "started, process group $(cat "$ST/pid"), log $ST/log";;
  run) shift; ps -o pgid= -p $$ | tr -d ' ' > "$ST/pid"; run "$@";;
  status)
    alive && echo "running, process group $(cat "$ST/pid")" || echo "not running"
    if [ -s "$ST/now" ]; then
      read -r W C R < "$ST/now"; P=$ST/ckpt/${W}_$C/progress
      [ -s "$P" ] && node -e '
const p=JSON.parse(require("fs").readFileSync(process.argv[1]));const r=p.points_done_here/p.secs_here;
const left=(p.chunks-p.on_disk)*(p.points_done_here/Math.max(1,p.done_here));
console.log(`${process.argv[2]} ${p.rule}: ${p.on_disk} of ${p.chunks} chunks (${(100*p.on_disk/p.chunks).toFixed(1)} %), ${r.toFixed(0)} points a second over ${(p.secs_here/3600).toFixed(2)} h, ${(left/r/3600).toFixed(2)} h left in this cell`)' "$P" "$W $C"
    fi
    tail -n 6 "$ST/log" 2>/dev/null; df -h / | tail -1;;
  stop)
    alive || { echo "not running"; exit 0; }
    kill -TERM "-$(cat "$ST/pid")"; sleep 2; alive && echo "still running" || echo "stopped; start resumes from the last chunk on disk";;
  read) node pf2_cpu_read.mjs "$ST/price_form2";;
  *) sed -n '2,13p' pf2_cpu.sh; exit 2;;
esac
