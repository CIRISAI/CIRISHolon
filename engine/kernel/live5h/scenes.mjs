// The scenes of the page's buttons, played by the page's own engine past their ends: what each cube comes to, how
// hard its water is pressed on the way, and whether anything is lost.
//   node scenes.mjs WATER N [PAST] [SCENE,SCENE...]     WATER is own or real, N the cells a side. PAST is how many
//                                seconds of the water are played past the start of the last step, 60 if left out. All
//                                seven scenes are played where none is named
// Each scene begins with a fresh pool and the page's start push. A step ends where the page ends it (own-scenes.js,
// stepDone), and a step that does not end within 120 s is a red run. A scene is one line: the water's time, when its
// steps ended, how much of the mass is ice, the coldest and the warmest cell, the most that a cell is pressed with at
// a whole second, and the kernel's counts. Those are amounts refused, cells that hold less than nothing, reads that
// left the table, acts of the guards, and the five ledgers. The exit code is 1 where an amount is refused, a cell
// holds less than nothing or a ledger is not 0. The page's check plays the scenes at 9 cells a side, and the own
// water's two pressed ices at 15 too (docs/water-cube/smoke-waters.mjs, W6). This plays them at any size that the
// page offers.
import { readFileSync } from 'node:fs';
const SITE = process.env.SITE ? new URL(process.env.SITE.replace(/\/?$/, '/'), 'file:///') : new URL('../../../docs/water-cube/', import.meta.url), read = (f) => readFileSync(new URL(f, SITE));
const WATERS = (await import(new URL('waters.js', SITE))).default, OS = await import(new URL('own-scenes.js', SITE)), SIDE = await import(new URL('beat-side.js', SITE)), SCENES = OS.scenesOf(WATERS);
const [water, n, past = 60, list] = process.argv.slice(2), N = Number(n); if (!WATERS[water] || !(N > 0)) { console.log('node scenes.mjs own|real N [PAST] [SCENE,SCENE...]'); process.exit(2); }
const W = WATERS[water], text = read('beat-engine.js').toString(), kernel = read(SIDE.KERNEL.file), sheet = read(W.sheet.file), WHOLE = 1e6, SHOVE = 0.3, [px, py, pz] = OS.PUSH.map((x) => x * SHOVE), turn = () => new Promise((d) => setTimeout(d, 0)); let bad = 0;
for (const name of list ? list.split(',') : Object.keys(SCENES[water])) {
  const root = {}, scope = {}, asks = new Map(), steps = SCENES[water][name].steps, ends = [], T0 = Date.now(); let error = null, id = 0, s = null, began = 0, why = '', most = 0;
  new Function('self', text)(root); const tell = (m) => scope.onmessage({ data: m }), ask = (t) => new Promise((d) => { asks.set(++id, d); tell({ t, id }); });
  root.walkEngine((m) => { if (m.t === 'frame') tell({ t: 'buf', cells: m.cells }); else if (m.t === 'error') error = m.msg; else if (asks.has(m.id)) { asks.get(m.id)(m); asks.delete(m.id); } }, scope);
  tell({ t: 'init', kernel, sheet, water: W, n: N, T: 300, slice: WHOLE }); tell({ t: 'shove', ax: px, ay: py, az: pz });
  try {
    do {
      const st = steps[ends.length]; tell({ t: 'set', faces: st.faces, tempK: st.T, ...(st.p !== undefined ? { pressAtm: st.p } : {}) }); tell({ t: 'pause', on: false }); tell({ t: 'add', dt: 1 });
      do { await turn(); if (error) throw new Error(error); s = await ask('state'); if (error) throw new Error(error); } while (s.time < s.goal); tell({ t: 'pause', on: true }); most = Math.max(most, s.s.pMax ?? 0);
      if (OS.stepDone(st, s.s)) ends.push(began = Math.round(s.time)); else if (st.until && s.time > began + 120) throw new Error(`step ${ends.length + 1} does not end in 120 s`);
    } while (ends.length + 1 < steps.length || s.time < began + Number(past) - 1e-6);
  } catch (e) { why = String(e.message).split('\n')[0]; }
  const x = s ? s.s : {}, c = s ? s.counts : {}, red = !!why || !s || c.bad > 0 || c.neg > 0 || s.ledgers.some((q) => q !== 0); if (red) bad++;
  console.log(`${red ? 'BAD' : 'ok '} ${water} ${N} ${name}: ${s ? s.time.toFixed(1) : 0} s, ends at ${ends.join(', ') || '-'}; ice ${(100 * x.ice).toFixed(1)}%, T ${x.tMin?.toFixed(1)} to ${x.tMax?.toFixed(1)} K, most ${(most / 1e9).toFixed(3)} GPa; refused ${c.bad}, under none ${c.neg}, off ${c.off}, guards ${c.guards}, ledgers ${s ? s.ledgers.join(' ') : ''}; ${s ? s.beats : 0} beats, ${((Date.now() - T0) / 1000).toFixed(0)} s of the clock${why ? '; ' + why : ''}`);
  scope.onmessage = () => {};
}
process.exit(bad ? 1 : 0);
