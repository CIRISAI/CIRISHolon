// try/pins.mjs NAME [kernel]: a script of pins4i.json on the kernel, the first fields that differ
import { readFileSync } from 'node:fs';
const K = '/tmp/claude-0/s/584917408965/scratchpad/wt/b_w15/engine/kernel';
const { FIELDS, bits, f64, load, record, upTo, used } = await import(`${K}/scripts4l.mjs`);
const pins = JSON.parse(readFileSync(`${K}/pins4i.json`, 'utf8'));
const name = process.argv[2], path = process.argv[3] ?? `${K}/kernel_s4i.wasm`;
const X = load(path), Y = { ...X, l_part: X.i_part };
const fields = [...FIELDS, 'light 0', 'light 1'];
const rec = (ret) => [...record(Y, ret), ...bits(upTo(2, (k) => X.e_light(k)))];
let bad = 0;
for (const [i, call] of pins.calls[name].entries()) {
  const [f, ...a] = call, from = used();
  const ret = X[f](...a.map((x) => (typeof x === 'string' ? f64(x) : x)));
  const got = rec(ret), pin = pins[name][i];
  const off = fields.map((g, j) => (got[j] !== pin[j] ? g : null)).filter(Boolean);
  if (off.length || got.length !== pin.length) {
    bad++;
    const j = fields.indexOf(off[0]);
    const show = (v) => (typeof v === 'string' && v.length === 18 && j >= 10 && j < 79 ? f64(v) : v);
    console.log(`${name} call ${i} ${f}(${a.length > 3 ? '...' : a}): ${off.length} off of ${pin.length}/${got.length}: `
      + `${off.slice(0, 12).join(', ')}; first ${show(got[j])} against ${show(pin[j])}`);
    if (bad > 6) break;
  } else if (/solve|pair|bend|bent/.test(f)) console.log(`${name} call ${i} ${f}: equal, ${(used() - from).toFixed(2)} s`);
}
console.log(`${name}: ${bad} calls differ of ${pins.calls[name].length}`);
