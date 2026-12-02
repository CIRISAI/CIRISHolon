#!/bin/bash
# The packages a pull request touches, for ci-gates.sh's PR scope. Run from engine/.
#
#   ./ci-affected.sh <base-commit>
#
# Prints one line:
#   ALL                 a change under engine/ outside any crate (Cargo.toml, Cargo.lock, a gate
#                       script, .cargo/), or under .github/: every gate runs
#   NONE                no crate is touched: every cargo gate is skipped, every other gate runs
#   <pkg> <pkg> ...     the crates changed, the crates whose sources name a changed file outside
#                       engine/ (a test that reads FRAME.md, a record a crate includes), and every
#                       workspace package that depends on any of them, transitively
#
# A crate is matched by its directory, engine/crates/<dir>/, whether or not it is a workspace
# member, so a --manifest-path crate is matched as well.
set -u
base="${1:?base commit}"
changed=$(git diff --name-only "$base"...HEAD)
[ -z "$changed" ] && { echo NONE; exit 0; }

dirs=""
while IFS= read -r f; do
  case "$f" in
    .github/*) echo ALL; exit 0 ;;
    engine/crates/*/*) d=${f#engine/crates/}; dirs="$dirs ${d%%/*}" ;;
    engine/*) echo ALL; exit 0 ;;
    *)
      # a file outside engine/: any crate whose sources name it by its base name
      b=$(basename "$f")
      for hit in $(git grep -l -F -- "$b" -- 'crates/*/src' 'crates/*/tests' 'crates/*/examples' 'crates/*/build.rs' 2>/dev/null); do
        d=${hit#crates/}; dirs="$dirs ${d%%/*}"
      done ;;
  esac
done <<< "$changed"
dirs=$(printf '%s\n' $dirs | sort -u | tr '\n' ' ')
[ -z "${dirs// /}" ] && { echo NONE; exit 0; }

meta=$(cargo metadata --format-version 1 --no-deps 2>/dev/null) || { echo ALL; exit 0; }
# package name for each touched directory (non-members: the name in its own Cargo.toml)
pkgs=""
for d in $dirs; do
  [ -f "crates/$d/Cargo.toml" ] || continue
  p=$(grep -m1 '^name = ' "crates/$d/Cargo.toml" | sed -E 's/^name = "(.*)"$/\1/')
  pkgs="$pkgs ${p:-$d}"
done
# close over reverse dependencies inside the workspace
edges=$(jq -r '.packages[] | .name as $n | .dependencies[] | select(.path != null) | "\(.name) \($n)"' <<< "$meta")
set_now=" $(printf '%s ' $pkgs)"
while :; do
  added=0
  while read -r dep user; do
    [ -z "$dep" ] && continue
    case "$set_now" in *" $dep "*) case "$set_now" in *" $user "*) ;; *) set_now="$set_now$user "; added=1 ;; esac ;; esac
  done <<< "$edges"
  [ $added -eq 0 ] && break
done
echo $set_now
