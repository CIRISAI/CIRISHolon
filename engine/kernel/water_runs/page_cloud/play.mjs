// plays scenes of the page's engine to their ends and PAST s past the start of the last step, from the root of a checkout:
//   node play.mjs WATER N PAST [SCENE,SCENE...]     WATER is own or real, N the cells a side
import fs from 'node:fs';
const P = process.env.SITE || new URL('docs/water-cube/', `file://${process.cwd()}/`).pathname;
const W = (await import(P + 'waters.js')).default, OS = await import(P + 'own-scenes.js'), OF = OS.scenesOf(W), SIDE = await import(P + 'beat-side.js');
const [which, n = 9, past = 60, list] = process.argv.slice(2), N = Number(n), text = fs.readFileSync(P + 'beat-engine.js', 'utf8'), kernel = fs.readFileSync(process.env.KERNEL || (P + SIDE.KERNEL.file)), sheet = fs.readFileSync(P + W[which].sheet.file);
const turn = (ms = 0) => new Promise((d) => setTimeout(d, ms)), SHOVE = 0.3, [px, py, pz] = OS.PUSH.map((x) => x * SHOVE);
for (const name of list ? list.split(',') : Object.keys(OF[which])) {
  const root = {}, asks = new Map(), scope = {}; let error = null, id = 0; new Function('self', text)(root);
  const tell = (m) => scope.onmessage({ data: m });
  root.walkEngine((m) => { if (m.t === 'frame') tell({ t: 'buf', cells: m.cells }); else if (m.t === 'error') error = m.msg; else if (asks.has(m.id)) { asks.get(m.id)(m); asks.delete(m.id); } }, scope);
  const ask = (t) => new Promise((d) => { asks.set(++id, d); tell({ t, id }); });
  tell({ t: 'init', kernel, sheet, water: W[which], n: N, T: 300, slice: 1e6 }); tell({ t: 'shove', ax: px, ay: py, az: pz });
  const steps = OF[which][name].steps, ends = [], T0 = Date.now(); let s = null, began = 0, why = '', most = 0;
  try {
    do {
      const st = steps[ends.length]; tell({ t: 'set', faces: st.faces, tempK: st.T, ...(st.p !== undefined ? { pressAtm: st.p } : {}) }); tell({ t: 'pause', on: false }); tell({ t: 'add', dt: 1 });
      do { await turn(); if (error) throw new Error(error); s = await ask('state'); if (error) throw new Error(error); } while (s.time < s.goal); tell({ t: 'pause', on: true }); most = Math.max(most, s.s.pMax ?? 0);
      if (OS.stepDone(st, s.s)) ends.push(began = Math.round(s.time)); else if (st.until && s.time > began + 120) throw new Error(`step ${ends.length + 1} does not end in 120 s`);
    } while (ends.length + 1 < steps.length || s.time < began + Number(past) - 1e-6);
  } catch (e) { why = String(e.message).split('\n')[0]; }
  const x = s ? s.s : {}, c = s ? s.counts : {};
  console.log(`${why || c.bad || c.neg || (s && s.ledgers.some((q) => q !== 0)) ? 'BAD' : 'ok '} ${which} ${N} ${name}: ${s ? s.time.toFixed(1) : 0} s, ends at ${ends.join(', ') || '-'}; ice ${(100 * x.ice).toFixed(1)}%, T ${x.tMin?.toFixed(1)} to ${x.tMax?.toFixed(1)} K, most ${(most / 1e9).toFixed(3)} GPa; refused ${c.bad}, under none ${c.neg}, off ${c.off}, guard ${c.guard}, ledgers ${s ? s.ledgers.join(' ') : ''}; ${s ? s.beats : 0} beats, ${((Date.now() - T0) / 1000).toFixed(0)} s of the clock${why ? '; ' + why : ''}`);
  scope.onmessage = () => {};
}
process.exit(0);
