// Exact f64 -> WAT hex float, and the round trip check. Usage: node hexf.mjs <decimal> ...
const buf = new DataView(new ArrayBuffer(8));
export function bits(x) { buf.setFloat64(0, x); return buf.getBigUint64(0); }
export function hexf(x) {
  if (x === 0) return Object.is(x, -0) ? '-0x0p+0' : '0x0p+0';
  const b = bits(x); const sign = b >> 63n ? '-' : '';
  let e = Number((b >> 52n) & 0x7ffn); let m = b & ((1n << 52n) - 1n);
  if (e === 0) { // subnormal
    return `${sign}0x0.${m.toString(16).padStart(13,'0')}p-1022`;
  }
  return `${sign}0x1.${m.toString(16).padStart(13,'0').replace(/0+$/,'') || '0'}p${e-1023>=0?'+':''}${e-1023}`.replace('0x1.0p','0x1p');
}
export function f32hex(x) { const f = Math.fround(x); return hexf(f); }
if ((process.argv[1]||'').endsWith('hexf.mjs')) {
  for (const s of process.argv.slice(2)) {
    const x = Number(s); const h = hexf(x);
    // round trip: parse the hex float back
    const m = h.match(/^(-?)0x([01])\.?([0-9a-f]*)p([+-]?\d+)$/);
    const back = (m[1]?-1:1) * (parseInt(m[2]+ (m[3]||''),16) / 2**(4*(m[3]||'').length)) * 2**Number(m[4]);
    console.log(s, h, '0x'+bits(x).toString(16).padStart(16,'0'), back === x ? 'roundtrip-ok' : 'ROUNDTRIP-FAIL', x);
  }
}
