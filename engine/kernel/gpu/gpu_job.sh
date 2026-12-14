#!/usr/bin/env bash
# One device job under the machine's rules (CLAUDE.md, "Building and running"): wait until the card is at or below
# 75 C, take the GPU lock (and look again), then run the command in its own process group, held awake (the laptop suspends on its lid).
# The command's own watchdog pauses at 83 C and kills at 85 C (hand5_gdrive.mjs); for others this script polls every
# 10 s and kills the group at 85 C. The lock is released when the command ends.
# usage: gpu/gpu_job.sh <command> [args...]
set -euo pipefail
LOCK=/home/emoore/CIRISHolon/.claude/gpu.lock
temp() { nvidia-smi --query-gpu=temperature.gpu --format=csv,noheader | tr -d ' '; }
# wait for the card at or below 75 C without the lock, take the lock, look again (another job may have heated it)
exec 9>"$LOCK"
while :; do
  while [ "$(temp)" -gt 75 ]; do sleep 10; done
  flock 9
  [ "$(temp)" -le 75 ] && break
  flock -u 9
done
setsid systemd-inhibit --what=sleep:idle --why="HAND-5 device run" "$@" &
pid=$!
rc=0
while kill -0 "$pid" 2>/dev/null; do
  if [ "$(temp)" -ge 85 ]; then echo "gpu_job: the card at 85 C, killing the job" >&2; kill -KILL -- -"$pid" 2>/dev/null || true; rc=85; break; fi
  sleep 10 &
  wait $! || true
done
wait "$pid" || rc=$?
exit "$rc"
