#!/bin/bash
# Snapshot every worktree under a given directory that has uncommitted work into refs/bank/<date>/<branch>, without
# touching its index, branch or files. usage: tools/bank_worktrees.sh <directory holding the worktrees> [repo]
S=$1; D=$(date +%F); cd "${2:-$(git rev-parse --show-toplevel)}"
git worktree list --porcelain | awk '/^worktree /{p=$2} /^branch /{print p, $2}' | grep "^$S/" | while read p b; do
  br=${b#refs/heads/}
  cd "$p" || continue
  files=()
  while IFS= read -r f; do files+=("$f"); done < <(git status --porcelain -uall | sed 's/^...//' | sed 's/.* -> //' | grep -v -E '(^|/)(target[^/]*|\.lake|node_modules|__pycache__|build_[^/]*|build)/' )
  [ ${#files[@]} -eq 0 ] && { cd - >/dev/null; continue; }
  idx=$(mktemp); cp "$(git rev-parse --git-path index)" "$idx"
  n=0; skipped=0
  for f in "${files[@]}"; do
    f=${f#\"}; f=${f%\"}
    if [ -e "$f" ]; then
      sz=$(stat -c %s "$f" 2>/dev/null || stat -f %z "$f" 2>/dev/null || echo 0)
      if [ "$sz" -gt 5000000 ]; then skipped=$((skipped+1)); echo "   skipped (large, $((sz/1000000)) MB): $f"; continue; fi
      GIT_INDEX_FILE=$idx git add -f -- "$f" 2>/dev/null && n=$((n+1))
    else
      GIT_INDEX_FILE=$idx git rm -q --cached -- "$f" 2>/dev/null && n=$((n+1))
    fi
  done
  tree=$(GIT_INDEX_FILE=$idx git write-tree); rm -f "$idx"
  c=$(git commit-tree "$tree" -p HEAD -m "bank snapshot $D of the working tree of $br (uncommitted work, kept off the branch)")
  git update-ref "refs/bank/$D/$br" "$c"
  echo "$br: $n files banked as ${c:0:8}, $skipped skipped"
  cd - >/dev/null
done
