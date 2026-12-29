#!/usr/bin/env bash
# The page's long runs on a new sheet of the kernel's own water, shared over machines. Call it from the root of a
# checkout that holds the sheet.
#   bash cloud.sh first|then|page [I N]     the I-th of N shares of a part, 0 to N - 1; all of it where none is named
#   bash cloud.sh first|then|page list [N]  names the runs, with their minutes and their share; starts none
#   bash cloud.sh join FILE...              lays walked states of the molecules (runs/*.txt) into the checkout's own_runs.txt
#   first   the molecules' states that the sheet still asks for, the engine's check, both waters' falls, the hardest
#           falls of real water between faces at ten cold ends, both waters' scenes past their ends at 15, 18 and 27
#           cells a side, and the dives into the two ices of both. Three of the falls stop, as they should, and end with
#           1: falls_cold/205_push, 205_bare and 208_push_400
#   page    the page in Chromium: browser.cjs on a server and on the one file, the other dives, the kept pictures
#   then    after join: the smoke test and the planted faults. The faults called rest read no molecules' states, so
#           ONLY=plants_rest runs them with the first two parts
# The logs and the pictures go to cloud_out/ in the root (OUT names another folder); sheet.txt there says which sheet
# and which commit they are of, times.txt how each run ended. A run that has its log is not made again: take the log
# away to make it once more. The runs go CORES side by side (all cores where it is not set), those in Chromium half as
# many. ONLY='...' picks the runs whose log fits a pattern. It ends with 1 where one of its runs is red, and it has
# made the others all the same.
set -uo pipefail
here="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"; root="$PWD"; site="$root/docs/water-cube"; live="$root/engine/kernel/live5h"; page="$root/engine/kernel/water_runs/page"
[ -f "$site/waters.js" ] && [ -f "$page/own_runs.mjs" ] || { echo "call it from the root of the checkout"; exit 2; }
part="${1:?first, then, page or join}"; I="${2:-0}"; N="${3:-1}"; OUT="$(realpath -m "${OUT:-cloud_out}")"; CORES="${CORES:-$(nproc)}"; port="${PORT:-8765}"; url="http://127.0.0.1:$port/"
if [ -z "${NODE_PATH:-}" ]; then for d in /usr/local/lib/node_modules_global "$(npm root -g 2>/dev/null)"; do [ -d "$d/playwright" ] && { export NODE_PATH="$d"; break; }; done; fi
if [ -z "${PLAYWRIGHT_BROWSERS_PATH:-}" ] && [ -d /opt/pw-browsers ]; then export PLAYWRIGHT_BROWSERS_PATH=/opt/pw-browsers; fi
export OUT SITE="$site/"
if [ "$part" = join ]; then shift; exec node "$page/own_runs.mjs" --join "$page/own_runs.txt" "$@"; fi
if [ "$part" = run ]; then   # one run, called from below: its log, then its command, parted by tabs
  IFS=$'\t' read -r -a a <<< "$2"; f="$OUT/${a[0]}"; [ -s "$f" ] && exit 0; mkdir -p "$(dirname "$f")"; TIMEFORMAT='%0R %0U'
  t="$( { time nice -n 10 node "${a[@]:1}" < /dev/null > "$f.part" 2>&1 || echo $?; } 2>&1 | tr '\n' ' ')"; read -r wall cpu x <<< "$t"; mv "$f.part" "$f"
  [[ "${a[1]}" == *.cjs ]] && cpu="" || cpu=", $cpu s of processor"   # Chromium's own processes are not in that count
  echo "exit ${x:-0} after $wall s$cpu: ${a[0]}" | tee -a "$OUT/times.txt"; exit 0
fi

# the runs: minutes by the clock, how many cores one holds, its log, its command. Those in Chromium hold two and keep
# 1.6 of them busy (whole.cjs: 239 s of processor in 150 s)
list=(); go() { local m="$1" c="$2" f="$3" IFS=$'\t'; shift 3; [[ "${f##*/}" =~ ${ONLY:-.} ]] && list+=("$m"$'\t'"$c"$'\t'"$f"$'\t'"$*"); return 0; }
dive() { local m="$1" f="$2"; shift 2; go "$m" 2 "shots/$f.txt" "$page/dive.cjs" "$url" "$OUT/shots" "$@"; }
case "$part" in
first)
  while IFS= read -r name; do case "$name" in "ice V"*light) m=2.5;; "ice V"*) m=1.5;; ice*) m=1;; steam*) m=0.5;; water*) m=4.5;; *) m=6;; esac; go $m 1 "runs/${name// /_}.txt" "$page/own_runs.mjs" --only "$name"; done < <(node "$page/own_runs.mjs" --left)
  go 1 1 check.txt "$live/check.mjs"; for w in own real; do go 3 1 "falls_$w.txt" "$live/falls.mjs" --water $w; done
  for k in 205 208 209 210 212 214 215 216 218 220; do go 1.8 1 "falls_cold/${k}_push.txt" "$live/falls.mjs" 200 --water real --cold $k; go 1.8 1 "falls_cold/${k}_bare.txt" "$live/falls.mjs" 200 --water real --cold $k --no-push; done
  for k in 208 209; do go 3.6 1 "falls_cold/${k}_push_400.txt" "$live/falls.mjs" 400 --water real --cold $k; go 3.6 1 "falls_cold/${k}_bare_400.txt" "$live/falls.mjs" 400 --water real --cold $k --no-push; done
  for r in "15 60 0.2" "18 60 0.35" "27 40 1.1"; do read -r n past m <<< "$r"; for w in own real; do for s in water freeze boil triple ice6 ice7 sc; do go "$m" 1 "scenes/${w}_${n}_$s.txt" "$live/scenes.mjs" $w "$n" "$past" "$s"; done; done; done
  for w in own real; do for s in ice6 ice7; do for z in phone wide; do go 1.5 2 "dives/${s}_${w}_$z.txt" "$page/dive.cjs" "$url" "$OUT/dives" --scene "$s" --part ice --only $w --sizes "$z"; done; done; done ;;
then)
  go 6.3 1 smoke.txt "$site/smoke.mjs"
  for i in 0 1 2; do go 8 1 "plants_w7_$i.txt" "$live/plants.mjs" --share "$i/3" W7; go 3.5 1 "plants_rest_$i.txt" "$live/plants.mjs" --share "$i/3" rest; done ;;
page)
  go 8 2 shots/browser_served.txt "$live/browser.cjs" "$url" "$OUT/shots"
  go 4 2 shots/browser_file.txt "$live/browser.cjs" "$OUT/shots/water-cube.html" "$OUT/shots/file" --only frame,phone
  dive 6 dive; dive 6 dive_sc --scene sc; dive 3 dive_ice --scene freeze --part ice --only own; dive 3 dive_steam --scene boil --part steam --only own; dive 3 dive_air --part air --only own
  go 2.5 2 shots/whole.txt "$page/whole.cjs" "$url" "$OUT/shots" ;;
*) echo "first, then, page or join"; exit 2 ;;
esac
[ ${#list[@]} -gt 0 ] || { echo "nothing to run"; exit 0; }
# the shares: the longest first, each to the machine that has the least to do so far
shares="$(printf '%s\n' "${list[@]}" | LC_ALL=C sort -t$'\t' -k1,1nr -k3,3 | LC_ALL=C awk -F'\t' -v n="$([ "$I" = list ] && echo "${3:-1}" || echo "$N")" '{ b = 0; for (i = 1; i < n; i++) if (did[i] + 0 < did[b] + 0) b = i; did[b] += $1 * $2; print b "\t" $0 }')"
if [ "$I" = list ]; then LC_ALL=C awk -F'\t' -v n="${3:-1}" '{ printf("share %s  %5.1f min  %s%s\n", $1, $2, $4, ($3 > 1 ? "  (Chromium)" : "")); m = $2 * ($3 > 1 ? 1.6 : 1); t += m; s[$1] += m } END { printf("%.0f minutes of one core in all; the shares:", t); for (i = 0; i < n; i++) printf(" %.0f", s[i]); print "" }' <<< "$shares"; exit 0; fi

mkdir -p "$OUT/shots/file" "$OUT/dives" "$OUT/scenes" "$OUT/runs" "$OUT/falls_cold"
echo "sheet $(sha256sum < "$site/sheet6b.bin" | cut -d' ' -f1), commit $(git -c gc.auto=0 -c maintenance.auto=false rev-parse HEAD 2>/dev/null || echo none)" > "$OUT/sheet.txt"
mine() { awk -F'\t' -v i="$I" -v c="$1" '$1 == i && $3 == c' <<< "$shares" | cut -f4-; }
side() { local w; w="$(mine "$1")"; [ -z "$w" ] || printf '%s\n' "$w" | xargs -d '\n' -P "$2" -n 1 bash "$here/cloud.sh" run; }
side 1 "$CORES"
if [ -n "$(mine 2)" ]; then
  nice -n 10 node "$page/serve.mjs" "$site" "$port" > /dev/null 2>&1 & server=$!; trap 'kill "$server" 2>/dev/null || true' EXIT; sleep 2
  curl -s "${url}waters.js" | cmp -s - "$site/waters.js" || { echo "port $port shows another page: set PORT"; exit 1; }
  if [ "$part" = page ]; then (cd "$live" && node build_live.mjs "$OUT/shots/water-cube.html" --page "$site/index.html"); fi
  side 2 $((CORES > 1 ? CORES / 2 : 1))
fi
# each run by its last line in times.txt
awk -F'\t' -v i="$I" '$1 == i { print $4 }' <<< "$shares" | LC_ALL=C awk -v s="share $I of $N of the part $part" 'NR == FNR { x[$NF] = $2; next } { n++; if (x[$1] == "0") ok++; else red = red " " $1 } END { printf("%s: %d of %d runs ended with exit 0%s\n", s, ok, n, red ? "; red:" red : ""); exit(red ? 1 : 0) }' "$OUT/times.txt" -
