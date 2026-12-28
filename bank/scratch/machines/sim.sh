#!/bin/bash
# a trial of turn.sh in a small repository of its own
M=/tmp/claude-0/s/584917408965/scratchpad/tmp/machines; D=$(mktemp -d "$M/sim.XXXX"); cd "$D"
git init -q --bare remote.git; git init -q work; cd work; git config user.name sim; git config user.email sim@example.com; git checkout -q -b claude/water-runs-9
mkdir -p engine/kernel/water_runs; cp $M/go.sh engine/kernel/water_runs/
printf 'echo a1 >> water_runs/one.jsonl; sleep 2 # arms2\necho a2 >> water_runs/one.jsonl; sleep 4 # arms2\nfor i in 1 2 3 4 5 6 7 8 9; do echo b >> water_runs/two.jsonl; sleep 5; done\nfor i in 1 2 3 4 5 6 7 8 9; do echo c >> water_runs/three.jsonl; sleep 5; done\nsleep 60\n' > engine/kernel/water_runs/old.list
git add -A; git commit -q -m start; git remote add origin "$D/remote.git"; git push -q origin HEAD:refs/heads/claude/water-runs-9
cd engine/kernel; (setsid nohup bash water_runs/go.sh old claude/water-runs-9 > "$D/old.log" 2>&1 < /dev/null &)
git clone -q -b claude/water-runs-9 "$D/remote.git" "$D/other"; cd "$D/other"; git config user.name sim; git config user.email sim@example.com
printf 'echo new1 >> water_runs/new.jsonl\necho new2 >> water_runs/new.jsonl\n' > engine/kernel/water_runs/new.list; git add -A; git commit -q -m next; git push -q origin HEAD:refs/heads/claude/water-runs-9
cd "$D/work/engine/kernel"; bash $M/turn.sh old new claude/water-runs-9 arms2 2 > "$D/turn.log" 2>&1
cat "$D/turn.log"; pgrep -af "go.sh old claude/water-runs-9" | grep -v pgrep; cat water_runs/*.jsonl | sort | uniq -c; git log --oneline | head -5; git fetch -q origin; git status -sb | head -5; echo "sim ended"
