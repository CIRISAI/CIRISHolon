#!/usr/bin/env bash
# ONE-READ-1 amendment 7, section 2.2: the check of TS_NOT_D.md, the binding that excludes TS's outcome (d).
# Reads TS_RESULTS.md and kernel.wasm from git at a commit of kernel/ts-build (or TS_RESULTS.md from a file, with the bound
# commit's kernel), and exits nonzero unless:
#   - every bound line of TS_NOT_D.md is present in TS_RESULTS.md, byte for byte;
#   - no table row of TS_RESULTS.md records any of TSG1 to TSG6 red, or any of the nineteen plants (TP1 to TP13, TP19 to TP24)
#     missed (a gate row: first cell TSGn or "true referee, TSGn", n in 1..6, with RED, FAIL or "red" as its verdict; a plant row:
#     first cell TPn, n among the nineteen, with "missed" or "not caught"); the superseded reads the binding names (TSG3 and TSG4
#     before ruling 3's fix) read GREEN and are not red;
#   - the kernel's bytes have the bound sha256;
#   - TS's referee (engine/crates/holon-kernel-ref/src/two_sector.rs) on omega/one-read1-hosts has the bound sha256.
# usage: oneread_ts_notd.sh <commit of kernel/ts-build> | --file <TS_RESULTS.md>
set -uo pipefail
here="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
NOTD="$here/../../conformance/omega/one_read1/TS_NOT_D.md"
[ -f "$NOTD" ] || { echo "TS_NOT_D: $NOTD not found"; exit 2; }
field() { awk -v k="$1" -F'\t' '/^```bound$/{b=1;next} /^```$/{b=0} b && $1==k {print $2}' "$NOTD"; }
BCOMMIT=$(field COMMIT); BKERNEL=$(field KERNEL); BREF=$(field REFEREE)
tmp=$(mktemp -d); trap 'rm -rf "${tmp:?}"' EXIT
if [ "${1:-}" = --file ]; then
  cp "$2" "$tmp/results.md"; src="file $2"; kcommit=$BCOMMIT
else
  c="${1:?usage: oneread_ts_notd.sh <commit> | --file <path>}"
  git -C "$here" show "$c:engine/kernel/TS_RESULTS.md" > "$tmp/results.md" 2>/dev/null || { echo "TS_NOT_D RED: no TS_RESULTS.md at $c"; exit 1; }
  src="commit $c"; kcommit=$c
fi
kd=$(git -C "$here" show "$kcommit:engine/kernel/kernel.wasm" 2>/dev/null | sha256sum | cut -d' ' -f1)
rd=$(git -C "$here" show "omega/one-read1-hosts:engine/crates/holon-kernel-ref/src/two_sector.rs" 2>/dev/null | sha256sum | cut -d' ' -f1)
node --input-type=module - "$NOTD" "$tmp/results.md" "$kd" "$BKERNEL" "$rd" "$BREF" "$src" <<'JS'
import { readFileSync } from 'node:fs';
const [notd, resPath, kd, bk, rd, br, src] = process.argv.slice(2);
const N = readFileSync(notd, 'utf8').split('\n'); const R = readFileSync(resPath, 'utf8').split('\n');
const have = new Set(R);
const bad = [];
let inB = false; let nb = 0;
for (const l of N) {
  if (l === '```bound') { inB = true; continue; } if (l === '```') { inB = false; continue; }
  if (!inB) continue;
  const t = l.indexOf('\t'); const k = l.slice(0, t), v = l.slice(t + 1);
  if (['COMMIT', 'KERNEL', 'REFEREE'].includes(k)) continue;
  nb++;
  if (!have.has(v)) bad.push(`${k}: its bound line is not present byte for byte`);
}
const NINETEEN = new Set([...Array(13).keys()].map((i) => i + 1).concat([19, 20, 21, 22, 23, 24]));
for (const l of R) {
  if (!l.startsWith('| ')) continue;
  const cells = l.split(' | '); const first = cells[0].slice(2).trim(); const rest = cells.slice(1).join(' | ');
  const g = first.match(/^(?:true referee, )?TSG([1-6])\b/);
  if (g && (/\bRED\b|\bFAIL\b/.test(rest) || /^red\b/i.test(rest.trim()))) bad.push(`TSG${g[1]}: a row records it red: ${l.slice(0, 100)}`);
  const p = first.match(/^TP(\d+)\b/);
  if (p && NINETEEN.has(+p[1]) && /\bmissed\b|not caught/i.test(rest)) bad.push(`TP${p[1]}: a row records it missed: ${l.slice(0, 100)}`);
}
if (kd !== bk) bad.push(`kernel: sha256 ${kd}, bound ${bk}`);
if (rd !== br) bad.push(`referee: two_sector.rs sha256 ${rd}, bound ${br}`);
if (bad.length) { console.log(`TS_NOT_D RED (${src}): ${bad.length} failure(s)`); for (const b of bad) console.log('  ' + b); process.exit(1); }
console.log(`TS_NOT_D PASS (${src}): ${nb} bound lines present byte for byte; no TSG1 to TSG6 row red and none of the nineteen plants missed; kernel ${kd}; referee ${rd}`);
JS
