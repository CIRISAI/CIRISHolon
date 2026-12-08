// SPEC_WC amendment 2, WB0's second run (section 5, "record"): loaded with `node --import` ahead of the frozen gatewc.mjs or
// amendment 1's gatewca.mjs, which run unedited. Every instance's `wc_init` becomes `wc_init(); wc_kind(0)`, so `wc_kind(0)` lands
// immediately after every `wc_init` of those scripts and nowhere else.
const desc = Object.getOwnPropertyDescriptor(WebAssembly.Instance.prototype, 'exports');
let inserted = 0;
class Inserting extends WebAssembly.Instance {
  get exports() {
    if (!this._wcb) {
      const ex = desc.get.call(this);
      const w = Object.assign({}, ex);
      w.wc_init = () => {
        ex.wc_init();
        if (ex.wc_kind(0) !== 1) throw new Error('wc_kind(0) refused');
        inserted++;
      };
      this._wcb = w;
    }
    return this._wcb;
  }
}
WebAssembly.Instance = Inserting;
process.on('exit', () => console.log(`wcb_kind0_preload: wc_kind(0) inserted after ${inserted} wc_init calls`));
