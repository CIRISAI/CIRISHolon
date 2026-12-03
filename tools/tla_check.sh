#!/usr/bin/env bash
# Model-check every spec in formal/tla/ with TLC: each <Spec>.cfg must pass and each <Spec>_plant.cfg (the
# same spec with its planted break switched on) must be caught. Exits 1 on any failure. Needs Java 11 or
# later. TLC is the pinned tla2tools v1.7.4: $TLA2TOOLS_JAR, or a copy cached under
# ${XDG_CACHE_HOME:-$HOME/.cache}/ciris-kernel (shared with the kernel project), fetched once and checked
# against its SHA-256.
set -u
root="$(cd "$(dirname "$0")/.." && pwd)"
sha="936a262061c914694dfd669a543be24573c45d5aa0ff20a8b96b23d01e050e88"
jar="${TLA2TOOLS_JAR:-${XDG_CACHE_HOME:-$HOME/.cache}/ciris-kernel/tla2tools-1.7.4.jar}"
if [ ! -f "$jar" ]; then
  mkdir -p "$(dirname "$jar")"
  curl -sSfL -o "$jar.part" https://github.com/tlaplus/tlaplus/releases/download/v1.7.4/tla2tools.jar || { echo "cannot fetch tla2tools"; exit 1; }
  mv "$jar.part" "$jar"
fi
echo "$sha  $jar" | sha256sum -c --status || { echo "tla2tools.jar does not match its pinned SHA-256"; exit 1; }
work="$(mktemp -d)"; trap 'rm -rf "$work"' EXIT
cd "$root/formal/tla" || exit 1
bad=0
for spec in $(ls *.tla | sed 's/\.tla$//' | sort); do
  java -cp "$jar" tlc2.TLC -workers 2 -metadir "$work/$spec" -config "$spec.cfg" "$spec.tla" > "$work/$spec.log" 2>&1
  if grep -q "No error has been found" "$work/$spec.log"; then
    echo "PASS  $spec: $(grep -o '[0-9]* distinct states found' "$work/$spec.log" | tail -1)"
  else echo "FAIL  $spec"; tail -20 "$work/$spec.log"; bad=1; fi
  for p in $(ls ${spec}_plant*.cfg 2>/dev/null); do
    java -cp "$jar" tlc2.TLC -workers 2 -metadir "$work/$p" -config "$p" "$spec.tla" > "$work/$p.log" 2>&1
    v=$(grep -o "Invariant [A-Za-z]* is violated" "$work/$p.log" | head -1)
    if [ -n "$v" ]; then echo "PASS  $p caught: $v"; else echo "FAIL  $p: the plant was not caught"; bad=1; fi
  done
done
exit $bad
