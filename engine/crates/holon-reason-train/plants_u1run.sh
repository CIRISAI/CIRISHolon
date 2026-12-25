#!/usr/bin/env bash
# Planted faults for U1's command (src/u1run.rs; plan row R29). One scratch copy of this crate; the copy with no
# plant runs first and must be green; then each plant changes one text of src/u1run.rs (matching exactly once), the
# test tests/u1run.rs runs through the slot wrapper (each plant takes the slot once), and the file is restored. A
# plant is caught when any test is red or the copy does not build.
# usage: plants_u1run.sh [scratch dir]   (cargo target: $PLANT_TARGET, default /home/user/targets/d1u1; PLANTS_FROM=k
# runs the control and plants k onward alone, for a plant added after a run of the earlier ones)
set -uo pipefail
CRATE="$(cd "$(dirname "$0")" && pwd)"
ENGINE="$(cd "$CRATE/../.." && pwd)"
SCRATCH="${1:-$(mktemp -d)}"
TARGET="${PLANT_TARGET:-/home/user/targets/d1u1}"
SLOT="${SLOT:-/home/user/sched/bin/slot}"
FILE=src/u1run.rs

# name ~ text ~ planted text
PLANTS=(
  "utf8 windows aligned to 3~train::draw_window(&self.text, rng, self.wlen, 1).0~train::draw_window(&self.text, rng, self.wlen, 3).0"
  "code3 windows drawn as utf8's, off a character~Code::Code3 => u1::draw_code(&self.text.bytes, self.wlen, rng),~Code::Code3 => train::draw_window(&self.text, rng, self.wlen, 1).0,"
  "the code's stream is the text's bytes~Code::Code3 => code3::encode_str(text),~Code::Code3 => text.as_bytes().to_vec(),"
  "utf8 characters taken as three symbols~Code::Utf8 => u1::utf8_lens(text),~Code::Utf8 => u1::code_lens(text),"
  "a block read to the held text's end~let block = &held[b.offset..b.offset + b.bytes];~let block = &held[b.offset..];"
  "the layout cut for one prediction fewer~let windows = u1::layout(&code.lens(block), w, stream.len());~let windows = u1::layout(&code.lens(block), w - 1, stream.len());"
  "a window's characters counted one too many~tally.c.push(win.chars.len());~tally.c.push(win.chars.len() + 1);"
  "bits over windows in place of characters~self.b.iter().sum::<f64>() / self.chars() as f64~self.b.iter().sum::<f64>() / self.windows() as f64"
  "the standard error without n over n - 1~(n / (n - 1.0) * ss).sqrt()~(ss / (n - 1.0)).sqrt()"
  "a prediction read at the symbol it reads~(0..w).map(|j| -(p[j * V + win[j + 1] as usize] as f64).ln()).collect()~(0..w).map(|j| -(p[j * V + win[j] as usize] as f64).ln()).collect()"
  "(f)'s prediction read one symbol late~-(self.pred_probs(j + 1)[win[j + 1] as usize] as f64).ln()~-(self.pred_probs((j + 2).min(w))[win[j + 1] as usize] as f64).ln()"
  "the windows from another stream~let mut wr = SplitMix64(stream_seed(seed, \"windows\"));~let mut wr = SplitMix64(stream_seed(seed, \"window\"));"
  "the recipe's cosine over the run's own steps~train::train(&mut m, &RECIPE, &mut adam, 0, steps, draw,~train::train(&mut m, &train::recipe_at(steps.max(101)), &mut adam, 0, steps, draw,"
  "the training drawn on the held text~let drawer = Drawer::new(spec.code, &train, wlen);~let drawer = Drawer::new(spec.code, &held, wlen);"
  "the training text's digest unchecked~let train = utf(read_checked(&spec.train, u1::TRAIN_SHA256)?, &spec.train)?;~let train = utf(read_checked(&spec.train, &sha256::hex(&std::fs::read(&spec.train).unwrap()))?, &spec.train)?;"
  "held blocks not checked to follow each other~if b.offset != at {~if false {"
  "a window's bits written to six decimals~t.push_str(&format!(\"{} {} {}\\n\", w.start, c, b));~t.push_str(&format!(\"{} {} {:.6}\\n\", w.start, c, b));"
  "the join leaves English out~for s in &u1::SCRIPTS {~for s in u1::SCRIPTS.iter().skip(1) {"
  "(f)'s prediction read after its own symbol~-(self.pred_probs(j + 1)[win[j + 1] as usize] as f64).ln()~-(self.pred_probs((j + 1 + 3).min(w))[win[j + 1] as usize] as f64).ln()"
  "the command's training stream with John appended~let mut net = train_on(spec.arm, spec.seed, spec.steps, &p.drawer, &mut |_| {}, say);~let mut net = train_on(spec.arm, spec.seed, spec.steps, &Drawer::new(spec.code, &(String::from_utf8(std::fs::read(&spec.train).unwrap()).unwrap() + &p.held), p.drawer.wlen), &mut |_| {}, say);"
  "u1run score writes no windows' file~let win = get(\"--win\").map(PathBuf::from);~let win: Option<PathBuf> = None;"
  "u1run join reads the files of another step count~join(&lab, &dir, say)~join(&Label { steps: 1500, ..lab }, &dir, say)"
)

copy="$SCRATCH/holon-reason-train"
rm -rf "${copy:?}"
mkdir -p "$copy"
cp -r "$CRATE/Cargo.toml" "$CRATE/ORIGIN.sha256" "$CRATE/src" "$CRATE/tests" "$copy/"
cp "$ENGINE/rust-toolchain.toml" "$copy/" 2>/dev/null || true
printf '\n[workspace]\n' >>"$copy/Cargo.toml"
runtest() {
  (cd "$copy" && SLOTS=2 "$SLOT" env RUSTC_WRAPPER= CARGO_TARGET_DIR="$TARGET" CARGO_BUILD_JOBS=2 CARGO_INCREMENTAL=0 \
    RUSTFLAGS="-C target-cpu=native" cargo test --release --test u1run -- --test-threads=1) >"$1" 2>&1
}
if runtest "$SCRATCH/plant_0.log"; then echo "control green"; else echo "CONTROL RED: see $SCRATCH/plant_0.log"; exit 2; fi
caught=0
idx=0
from="${PLANTS_FROM:-1}"
for p in "${PLANTS[@]}"; do
  IFS='~' read -r name old new <<<"$p"
  if [ $((idx + 1)) -lt "$from" ]; then idx=$((idx + 1)); continue; fi
  n=$(grep -cF -- "$old" "$copy/$FILE")
  if [ "$n" -ne 1 ]; then echo "PLANT TEXT MATCHES $n TIMES: $name"; exit 2; fi
  body="$(cat "$CRATE/$FILE"; printf x)"; body="${body%x}"
  printf '%s' "${body/"$old"/"$new"}" >"$copy/$FILE"
  if cmp -s "$CRATE/$FILE" "$copy/$FILE"; then echo "PLANT NOT APPLIED: $name"; exit 2; fi
  idx=$((idx + 1))
  log="$SCRATCH/plant_$idx.log"
  runtest "$log"
  rc=$?
  cp "$CRATE/$FILE" "$copy/$FILE"
  if [ "$rc" -ne 0 ]; then
    red=$(grep -E '^test .* FAILED$' "$log" | sed 's/^test //; s/ \.\.\. FAILED$//' | tr '\n' ' ')
    [ -z "$red" ] && red="(does not build)"
    echo "caught: $name -- red: $red"
    caught=$((caught + 1))
  else
    echo "MISSED: $name"
  fi
done
ran=$(( ${#PLANTS[@]} - from + 1 ))
echo "$caught of $ran plants caught (plants $from to ${#PLANTS[@]})"
[ "$caught" -eq "$ran" ]
