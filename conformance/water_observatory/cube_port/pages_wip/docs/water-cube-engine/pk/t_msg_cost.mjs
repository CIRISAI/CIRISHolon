// The page's engine timed as the page runs it: the built engine (docs/water-cube/walk-engine.js) with the kernel's
// flow module, driven by the page's messages, with pictures going out.
//   node pk/t_msg_cost.mjs <cells a side> [seconds timed after a scene's steps: 150] [scenes, comma-separated]
// Each scene of docs/water-cube/cube-scenes.js starts from a fresh pool and is played by its own steps and the page's
// own rule for a step's end. Then the engine is asked for the whole span in one message and runs on as it does on
// the page, a picture going out every 66 ms of the host. Each picture's arrival is written down with the cube's
// time it shows; the host's seconds for a span of the cube's time are read between pictures, along a straight line.
// Reported for each scene: the host's seconds for one second of the water over the whole span and in the worst
// window of 10 s, the engine's own count of a tick's work and of a picture's work, and the kernel's counts.
// A quiet machine: nothing else running. Exit code 1 when an amount is refused or a mass reads under 0.
import fs from 'node:fs';
const DOCS = new URL('../../../../../../../docs/water-cube/', import.meta.url);
const n = Number(process.argv[2] || 15), SPAN = Number(process.argv[3] || 150), WIN = 10;
const SC = await import(new URL('cube-scenes.js', DOCS));
const names = (process.argv[4] || Object.keys(SC.SCENES).join(',')).split(',');
const engineText = fs.readFileSync(new URL('walk-engine.js', DOCS), 'utf8'), sheet = fs.readFileSync(new URL('sheet5.bin', DOCS)), kernel = fs.readFileSync(new URL('kernel_s5f.wasm', DOCS));
const ab = (b) => b.buffer.slice(b.byteOffset, b.byteOffset + b.length);
(0, eval)(engineText);
const nap = (ms = 1) => new Promise((r) => setTimeout(r, ms));
function engine() {
  const scope = {}, e = { err: null, frames: [], states: new Map(), ids: 0, asked: 0, s: null };
  globalThis.walkEngine((m) => { if (m.t === 'frame') { e.frames.push([performance.now(), m.s.time, m.s.tickMs, m.s.fillMs]); e.fs = m.s; scope.onmessage({ data: { t: 'buf', a: m.a, b: m.b } }); } else if (m.t === 'error') e.err = m.msg; else if (m.t === 'state') e.states.set(m.id, m); }, scope);
  e.send = (m) => scope.onmessage({ data: m });
  e.state = async () => { const id = ++e.ids; e.send({ t: 'state', id }); while (!e.states.has(id) && !e.err) await nap(); const st = e.states.get(id); e.states.delete(id); return st; };
  e.stride = async (t) => { e.send({ t: 'pause', on: false }); e.send({ t: 'add', dt: t - e.asked }); e.asked = t; for (;;) { const st = await e.state(); if (!st || e.err) break; e.s = st.s; if (st.time >= t) break; await nap(); } };
  e.send({ t: 'init', n, T: 300, sheet: ab(sheet), kernel: ab(kernel) });
  return e;
}
let bad = 0, worstAll = 0;
console.log(`the page's engine through its messages, ${n} cells a side, ${SPAN} s timed after each scene's steps, windows of ${WIN} s`);
for (const name of names) {
  const e = engine();
  for (const st of SC.SCENES[name].steps) { e.send({ t: 'set', tempK: st.T, faces: st.faces, ...(st.p !== undefined ? { pressAtm: st.p } : {}) }); if (!st.until) break;
    let num = (await e.state()).s, k = 0; while (!e.err && !SC.stepDone(st, num) && k < 600) { await e.stride(e.asked + 1); num = e.s; k++; } }
  if (e.err) { console.log(`${name.padEnd(7)} the engine stopped in its steps: ${String(e.err).split('\n')[0]}`); bad++; continue; }
  // the timed span: one ask, pictures as the page gets them. The engine runs to its goal, the time asked so far and
  // the span more, and stands at its first tick at or past it: the span is timed from the cube's time now to there.
  const t0 = (await e.state()).time, end = e.asked + SPAN, w0 = performance.now(); e.frames.length = 0; e.frames.push([w0, t0, 0, 0]);
  e.send({ t: 'pause', on: false }); e.send({ t: 'add', dt: SPAN });
  while (!e.err && e.frames[e.frames.length - 1][1] < end) await nap(2);
  const F = e.frames, wallAt = (t) => { for (let i = 1; i < F.length; i++) if (F[i][1] >= t) { const [wa, ta] = F[i - 1], [wb, tb] = F[i]; return tb > ta ? wa + (wb - wa) * (t - ta) / (tb - ta) : wb; } return F[F.length - 1][0]; };
  const whole = (wallAt(end) - w0) / 1000 / (end - t0); let worst = 0;
  for (let k = 0; t0 + k + WIN <= end; k += WIN) worst = Math.max(worst, (wallAt(t0 + k + WIN) - wallAt(t0 + k)) / 1000 / WIN);
  const tk = F.filter((f) => f[2] > 0).map((f) => f[2]), fl = F.filter((f) => f[3] > 0).map((f) => f[3]), mean = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0);
  const st = await e.state(), c = st.counts; worstAll = Math.max(worstAll, worst);
  if (e.err || c.bad > 0 || c.neg > 0) bad++;
  console.log(`${name.padEnd(7)} steps to ${t0.toFixed(0).padStart(3)} s  whole ${whole.toFixed(3)}  worst ${WIN} s ${worst.toFixed(3)}  pictures ${F.length - 1}  a tick ${mean(tk).toFixed(3)} ms  a picture ${mean(fl).toFixed(2)} ms  ticks ${st.ticks}  off ${c.off} isoFail ${c.isoFail} refused ${c.bad} under0 ${c.neg} guards ${c.guards}  ledgers ${st.ledgers.join(',')}` + (e.err ? `  STOPPED: ${String(e.err).split('\n')[0]}` : ''));
}
console.log(`${n} a side: the worst window of ${WIN} s over these scenes takes ${worstAll.toFixed(3)} of the water's time` + (bad ? `; ${bad} scene(s) refused an amount, read a mass under 0 or stopped` : '; no amount refused, no mass under 0'));
process.exit(bad ? 1 : 0);
