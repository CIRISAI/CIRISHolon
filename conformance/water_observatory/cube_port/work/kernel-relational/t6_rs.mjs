import { readFileSync } from 'node:fs';
const bytes = readFileSync('/home/user/cirisai/cirisholon/engine/kernel/kernel_relational_simd.wasm');
const e = new WebAssembly.Instance(new WebAssembly.Module(bytes), {}).exports;
const mem = e.memory; const dv = () => new DataView(mem.buffer);
const hdr = () => { const d = dv(); return { n: d.getInt32(0,true), pair: d.getInt32(4,true), hop: d.getInt32(8,true), pulses: d.getInt32(12,true), marks: d.getInt32(16,true), cap: d.getInt32(20,true), events: d.getInt32(24,true), mask: '0x'+d.getInt32(28,true).toString(16), turn: d.getFloat64(32,true), blocks: d.getInt32(40,true), beats: d.getInt32(44,true), nhits: d.getInt32(48,true), nodes: d.getInt32(52,true), source: d.getInt32(56,true) }; };
const amp = (i, c) => { const d = dv(); const p = 0x5800 + c*0x3000 + 8*i; return [d.getFloat64(p,true), d.getFloat64(p+6144,true)]; };
const pos = i => { const d = dv(); return [d.getFloat64(0x1000+8*i,true), d.getFloat64(0x2800+8*i,true), d.getFloat64(0x4000+8*i,true)]; };
console.log('masks: A bits', [...Array(16).keys()].filter(h => e.rs_hit(0,h)), ' B bits', [...Array(16).keys()].filter(h => e.rs_hit(1,h)), ' rs_hit(0,16)=', e.rs_hit(0,16));
console.log('rs_kept_turn(6)=', e.rs_kept_turn(6), ' pi/4=', Math.PI/4, ' THETA==pi/24:', e.rs_kept_turn(1) === Math.PI/24, ' cos/sin(pi/24)=', Math.cos(Math.PI/24), Math.sin(Math.PI/24), ' 1/sqrt27=', 1/Math.sqrt(27));
console.log('rs_completed(-1,0.5,3.9,15,99,NaN)=', [-1,0.5,3.9,15,99,NaN].map(x => e.rs_completed(x)), ' rs_prefix_pulses(1,pair,hop) pairA hop0..15:', [...Array(16).keys()].map(h => e.rs_prefix_pulses(1,0,h)).join(','), ' pairB:', [...Array(16).keys()].map(h => e.rs_prefix_pulses(1,1,h)).join(','), ' phase0:', e.rs_prefix_pulses(0,0,9), ' phase2:', e.rs_prefix_pulses(2,0,0));
console.log('rs_init codes: n=0', e.rs_init(0,0), 'n=730', e.rs_init(730,0), 'pair=2', e.rs_init(2,2));
for (const pair of [0, 1]) {
  console.log('rs_init(2,' + pair + ')=', e.rs_init(2, pair), JSON.stringify(hdr()));
  const d = dv(); const cube = [], hits = [];
  for (let h = 0; h < 16; h++) cube.push('(' + [0,4,8].map(o => d.getInt32(0x100 + 12*h + o, true)).join(',') + ')');
  for (let i = 0; i < 6; i++) hits.push('h' + d.getInt32(0x1c0+16*i,true) + '@(' + [4,8,12].map(o => d.getInt32(0x1c0 + 16*i + o, true)).join(',') + ')');
  console.log(' CUBE:', cube.join(' ')); console.log(' HITS:', hits.join(' '));
  e.rs_amplitude(0, 0, 1, 0); e.rs_amplitude(1, 0, 0, 0); // channel 0: walker0=1, walker1=0
  console.log(' begin', e.rs_begin(0));
  const tr = []; let h; do { h = e.rs_step(); tr.push(`${h}:${pos(0).join(',')}|p${e.rs_pulses()}`); } while (h < 15);
  console.log(' steps:', tr.join('  '));
  console.log(' after beat:', JSON.stringify(hdr()), 'ch0 w0', amp(0,0), 'w1', amp(1,0), 'ch1 w0', amp(0,1), 'coincident', e.rs_coincident(0,1), 'step again->', e.rs_step());
}
// non-coincident pair
e.rs_init(2, 1); console.log('rs_origin(1,3,0,0)=', e.rs_origin(1, 3, 0, 0)); e.rs_beat(0); console.log('separated pair: events', e.rs_events(), 'pulses', e.rs_pulses(), 'turn', e.rs_turn(), 'ch0', amp(0,0), amp(1,0), ' rs_origin after stepping ->', e.rs_origin(1,0,0,0));
// 729 walkers on the 9^3 grid: no contacts
e.rs_init(729, 1); let t = process.hrtime.bigint(); const st = e.rs_beat(0); const ms = Number(process.hrtime.bigint() - t)/1e6;
console.log('n=729 rs_beat(0)=', st, 'ms', ms.toFixed(3), JSON.stringify(hdr()), 'pos[0]', pos(0), 'pos[728]', pos(728));
const node = i => { const d = dv(), p = 0x14000 + 128*i; const g = o => d.getFloat64(p+o, true); return { ch0: [g(0), g(8), g(16), g(24)], ch1: [g(32), g(40), g(48), g(56)], ch2: [g(64), g(72), g(80), g(88)], probe_m: [g(96), g(104)], probe_l: [g(112), g(120)] }; };
console.log(' node0', JSON.stringify(node(0))); console.log(' node1', JSON.stringify(node(1))); console.log(' node27 (parent)', JSON.stringify(node(27)));
console.log(' rs_beat(27) [source out of range] ->', e.rs_beat(27), ' rs_beat(5)->', e.rs_beat(5), 'probe node5', JSON.stringify(node(5).probe_m), 'node0 probe', JSON.stringify(node(0).probe_m), 'beats', hdr().beats, 'pos[0]', pos(0));
// 27 walkers all coincident: all-pairs sequential encounters
e.rs_init(27, 0); for (let i = 0; i < 27; i++) e.rs_origin(i, 0, 0, 0); e.rs_amplitude(0, 0, 1, 0); for (let i = 1; i < 27; i++) e.rs_amplitude(i, 0, 0, 0);
t = process.hrtime.bigint(); e.rs_beat(0); console.log('n=27 all coincident: events', e.rs_events(), '(=6*351 pairs?', 6*351, ') ms', (Number(process.hrtime.bigint()-t)/1e6).toFixed(3)); let s = 0; for (let i = 0; i < 27; i++) { const a = amp(i,0); s += a[0]**2 + a[1]**2; } console.log(' ch0 norm after', s, ' node0', JSON.stringify(node(0).ch0), 'residual = total-|a|^2');
// 729 all coincident timing
e.rs_init(729, 0); for (let i = 0; i < 729; i++) e.rs_origin(i, 1, 1, 1); t = process.hrtime.bigint(); e.rs_beat(0); console.log('n=729 all coincident: events', e.rs_events(), '(6*265356=', 6*265356, ') ms', (Number(process.hrtime.bigint()-t)/1e6).toFixed(2));
// scene marks
console.log('rs_scene_marks without style ready ->', e.rs_scene_marks(2048, 7));
const S = e.rs_style_ptr(), P = e.rs_points_ptr(); const d = dv();
d.setInt32(S+0, 1, true); d.setInt32(S+12, 2, true); d.setInt32(S+16, 3, true); d.setInt32(S+20, 0xff0000ff|0, true); d.setInt32(S+24, 0xff00ff00|0, true); d.setInt32(S+28, 0xffff0000|0, true); d.setInt32(S+32, 0xffaaaaaa|0, true); d.setInt32(S+36, 0xff00ffff|0, true); d.setInt32(S+40, 0xffffffff|0, true); d.setInt32(S+44, 1, true);
e.rs_init(2, 1);
for (let side = 0; side < 2; side++) for (let h = 0; h < 16; h++) for (let k = 0; k < 3; k++) dv().setFloat64(P + 384*side + 24*h + 8*k, dv().getInt32(0x100 + 12*h + 4*k, true) / 6, true);
for (const mode of [1, 2, 4, 7]) { const c = e.rs_scene_marks(2048, mode); const kinds = {}; for (let i = 0; i < c; i++) { const k = dv().getUint8(0x20000 + 52*i + 48); kinds[k] = (kinds[k]||0)+1; } console.log(' rs_scene_marks mode', mode, '->', c, 'kinds', JSON.stringify(kinds)); }
