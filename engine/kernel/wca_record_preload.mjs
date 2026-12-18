// WA3's record script with the insertion (SPEC_WC_AMEND1.md section 6, "record"): loaded with `node --import` ahead of the
// frozen gatewc.mjs, which runs unedited. Every instance's `wc_init` becomes `wc_init(); wc_axis(N0, N2); wc_wscale(1.0)`.
// The frozen script calls `wc_init` in exactly two places, wclib.mjs's `setup` and the refuse block, so the insertion lands
// immediately after every `wc_init` of those and nowhere else. N0, N2 are the record's bits from wca_rows.json.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const rows = JSON.parse(readFileSync(process.env.WCA_ROWS ?? join(here, 'wca_rows.json'), 'utf8'));
const fromHex = (s) => { const d = new DataView(new ArrayBuffer(8)); d.setBigUint64(0, BigInt(s), true); return d.getFloat64(0, true); };
const N0 = fromHex(rows.record[1]), N2 = fromHex(rows.record[2]);
const desc = Object.getOwnPropertyDescriptor(WebAssembly.Instance.prototype, 'exports');
let inserted = 0, scaled = true;
class Inserting extends WebAssembly.Instance {
  get exports() {
    if (!this._wca) {
      const ex = desc.get.call(this);
      const w = Object.assign({}, ex);
      w.wc_init = () => {
        ex.wc_init();
        if (ex.wc_axis(N0, N2) !== 1) throw new Error('wc_axis(N0, N2) refused');
        if (typeof ex.wc_wscale === 'function') { if (ex.wc_wscale(1.0) !== 1) throw new Error('wc_wscale(1.0) refused'); } else scaled = false;
        inserted++;
      };
      this._wca = w;
    }
    return this._wca;
  }
}
WebAssembly.Instance = Inserting;
process.on('exit', () => console.log(`wca_record_preload: wc_axis(N0, N2)${scaled ? ' and wc_wscale(1.0)' : ' (wc_wscale not yet built)'} inserted after ${inserted} wc_init calls`));
