// A stand-in for a browser, for the page's own check (smoke.mjs, part page): as much of one as game.js asks for, so that the
// page runs in Node with its worker and its kernel. Time goes when the check says so, a message takes as long as the check's
// die gives it, and the graphics take every call and draw nothing.
import fs from 'node:fs';
import path from 'node:path';
import { resolveObjectURL } from 'node:buffer';
import { pathToFileURL } from 'node:url';

/// The browser's sound: it takes every call and refuses what a browser refuses, a number that is not one, a ramp to nought, a time before nought. In `odd` it keeps what a browser takes and nobody wants: a tone that is too high, and a noise that breaks off.
function audio(clock) {
  const ear = { notes: 0, wrong: [], odd: [], made: 0, context: null }, no = w => { ear.wrong.push(w); throw new TypeError(w); }, num = (w, ...n) => { if (!n.every(v => Number.isFinite(v))) no(`${w}(${n.join(', ')})`); };
  const param = name => { let v = 0; const set = (w, least) => (n, t, c = 0) => { num(`${name} ${w}`, n, t, c); if (t < 0 || c < 0 || least > n) no(`${name} ${w}: ${n} at ${t}`); if (name === 'frequency' && n > 22050) ear.odd.push(`a tone of ${n.toFixed(0)} Hz`); v = n; }; return { get value() { return v; }, set value(n) { num(name, n); v = n; }, setValueAtTime: set('is'), linearRampToValueAtTime: set('goes to'), exponentialRampToValueAtTime: set('ramps to', 1e-30), setTargetAtTime: set('nears') }; };
  const node = (...names) => ({ connect(to) { if (!to) no('connected to nothing'); return to; }, ...Object.fromEntries(names.map(n => [n, param(n)])), start(...n) { num('start', ...n); if (n.some(v => v < 0)) no(`start(${n})`); if (this.buffer && !this.loop && n[1] + n[2] > this.buffer.long) ear.odd.push(`a noise that breaks off after ${(this.buffer.long - n[1]).toFixed(1)} s of ${n[2].toFixed(1)}`); ear.notes++; }, stop(t) { num('stop', t); } });
  ear.Ear = class { state = 'suspended'; sampleRate = 48000; destination = node(); constructor() { ear.made++; ear.context = this; } get currentTime() { return clock(); } async resume() { this.state = 'running'; } async suspend() { this.state = 'suspended'; } createGain() { return node('gain'); } createBiquadFilter() { return node('frequency', 'Q'); } createOscillator() { return node('frequency'); } createBufferSource() { return node(); } createDynamicsCompressor() { return node('threshold', 'ratio'); } createConvolver() { return node(); } createStereoPanner() { return node('pan'); } createBuffer(c, n, r) { num('a buffer', c, n, r); const d = Array.from({ length: c }, () => new Float32Array(n)); return { long: n / r, getChannelData: i => d[i] }; } }; return ear;
}

let opened = 0;
/// Opens the page of `folder`. `late()`: how many ms the next message is under way. `work`: how many ms a step takes, ten of them where the worker looks how fast the phone is. `links(text)`: whether a program with that text links. `leans`: a phone that says how it is held, `asked`: what it answers when it is asked first, and `alone`: a page in no frame. `shut`: a frame that may start no worker from a file. `sounds`: one that can sound. `lacks()`: takes something away from the browser before the page is read, and gives what puts it back. `old`: one that cannot read the game's scripts.
export async function open_page({ folder, kernel, saved = {}, late = () => 0, work = 0, links = () => true, graphics = true, leans = false, asked = null, alone = true, shut = false, sounds = false, lacks = null, old = false, wide = 390, tall = 844 }) {
  let side = null, clock = 1000, leap = 0, empty = false, blank = 0, pictures = 0, frame = null, timers = [], count = 0; const post = [], due = { page: 0, side: 0 }, told = [], said = [], errors = [], ids = new Map(), dialogs = [], my = ++opened, put = (k, value) => Object.defineProperty(globalThis, k, { value, writable: true, configurable: true });
  class Hears { ears = {}; addEventListener(k, f) { (this.ears[k] ||= []).push(f); } removeEventListener(k, f) { this.ears[k] = this.ears[k]?.filter(g => g !== f); } tell(k, more = {}) { const e = { type: k, target: this, button: 0, pointerId: 1, timeStamp: clock, preventDefault() {}, ...more }; for (const f of this.ears[k] || []) f(e); this[`on${k}`]?.(e); } }
  class Bit extends Hears {
    children = []; dataset = {}; hidden = false; open = false; textContent = ''; attributes = {}; style = { setProperty: (k, v) => { this.style[k] = v; } }; names = new Set(); classList = { add: n => this.names.add(n), remove: n => this.names.delete(n), toggle: (n, on = !this.names.has(n)) => { this.names[on ? 'add' : 'delete'](n); }, contains: n => this.names.has(n) };
    constructor(tag) { super(); this.tag = tag; } get lastChild() { return this.children.at(-1); } get clientWidth() { return wide; } get clientHeight() { return tall; }
    append(...c) { this.children.push(...c); } replaceChildren(...c) { this.children = c; } setAttribute(k, v) { this.attributes[k] = String(v); } getAttribute(k) { return this.attributes[k] ?? null; } scrollIntoView(how) { page.shown = { what: this, how }; } setPointerCapture() {} focus() { document.activeElement = this; } showModal() { this.open = true; } close() { this.open = false; } click() { this.tell('click'); } querySelector() { return this.shut ||= new Bit('button'); }
    getBoundingClientRect() { const [top, height] = this.id === 'view' ? [0, tall] : this.id === 'tray' ? [tall - 185, 185] : this.id === 'dare' ? [62, 44] : [0, 44], width = this.id === 'view' ? wide : 44; return { left: 0, top, width, height, right: width, bottom: top + height }; }
    getContext(kind) { return kind === '2d' ? { putImageData: () => { this.painted = true; } } : graphics ? gl : null; }
  }
  const gl = new Proxy({ lost: false, draws: 0 }, { get(t, k) {
    if (k in t || typeof k !== 'string') return t[k]; if (/^[A-Z]/.test(k)) return k; if (k === 'isContextLost') return () => t.lost; if (k === 'shaderSource') return (o, text) => { o.text = text; }; if (k === 'attachShader') return (p, s) => { p.text = (p.text || '') + s.text; };
    if (k === 'getProgramParameter') return p => !t.lost && links(p.text); if (/InfoLog$/.test(k)) return () => 'refused'; if (/^draw[AE]/.test(k)) return () => { t.draws++; empty = false; }; return /^(create|get)/.test(k) ? () => ({}) : () => {}; } });
  // a canvas is empty from when its size is set until something is drawn
  for (const [, tag, rest] of fs.readFileSync(path.join(folder, 'index.html'), 'utf8').matchAll(/<(\w+)((?:\s[^<>]*)?)>/g)) { const id = rest.match(/\sid="([\w-]+)"/)?.[1]; if (!id) continue; const b = new Bit(tag); b.id = id; b.hidden = /\shidden\b/.test(rest); if (id === 'view') for (const side of ['width', 'height']) { let v = 300; Object.defineProperty(b, side, { get: () => v, set: n => { v = n; empty = true; } }); } ids.set(id, b); if (tag === 'dialog') dialogs.push(b); }
  const window = new Hears(), document = Object.assign(new Hears(), { hidden: false, body: new Bit('body'), documentElement: new Bit('html'), getElementById: id => ids.get(id) || null, createElement: tag => new Bit(tag), querySelectorAll: () => dialogs }), shelf = new Map([['water-game', JSON.stringify(saved)]]);
  put('window', globalThis); put('document', document); put('navigator', {}); put('innerWidth', wide); put('innerHeight', tall); put('devicePixelRatio', 1); put('addEventListener', (k, f) => window.addEventListener(k, f)); put('removeEventListener', (k, f) => window.removeEventListener(k, f)); put('matchMedia', q => ({ matches: leans && /coarse/.test(q) })); put('top', alone ? globalThis : {}); put('DeviceOrientationEvent', leans ? class { static requestPermission = asked && (async () => asked); } : undefined); put('screen', { orientation: { angle: 0 } }); put('localStorage', { getItem: k => shelf.get(k) ?? null, setItem: (k, v) => shelf.set(k, v) });
  // the worker looks at the clock before its steps and after them
  put('performance', { now: () => { const t = clock; clock += leap; leap = 0; return t; } }); put('requestAnimationFrame', f => { frame = f; }); put('setTimeout', (f, ms = 0) => { timers.push({ f, at: clock + ms, id: ++count }); return count; }); put('clearTimeout', id => { timers = timers.filter(t => t.id !== id); }); put('ImageData', class { }); put('ResizeObserver', class { observe() {} }); const heard = new Set(), ear = sounds ? audio(() => clock / 1000) : null; put('AudioContext', ear?.Ear);
  put('fetch', async url => { const b = fs.readFileSync(String(url).endsWith('.wasm') ? kernel : new URL(url)); return { ok: true, arrayBuffer: async () => b.buffer.slice(b.byteOffset, b.byteOffset + b.length), blob: async () => b }; });
  // a map of a large world is a picture. Here it has a size and no dots
  put('createImageBitmap', async b => { if (b.toString('latin1', 0, 4) !== 'RIFF' || b.toString('latin1', 8, 12) !== 'WEBP') throw new Error('no picture'); return { width: 1024, height: 512, close() {} }; });
  // messages go in order each way, and what is moved is gone from where it was, as between a page and its worker
  const send = (to, m, moved) => { const what = structuredClone(m, { transfer: moved || [] }); due[to] = Math.max(due[to], clock + late()); post.push({ to, what, at: due[to] }); }; let worker = null;
  put('postMessage', (m, moved) => send('page', m, moved)); put('onmessage', null); put('Worker', class extends Hears { constructor(url) { if (shut && !/^blob:/.test(url)) throw new Error('no worker from a file here'); super(); worker = this; this.url = url; } postMessage(m, moved) { told.push(m); send('side', m, moved); } });
  const say = console.error; console.error = e => errors.push(String(e?.stack || e));
  const page = {
    $: id => ids.get(id), gl, told, said, errors, window, document, heard, ear, saved: () => JSON.parse(shelf.get('water-game')), get clock() { return clock; }, get blank() { return blank; }, get pictures() { return pictures; }, words: () => ids.get('load').hidden ? '' : ids.get('loadSays').textContent || 'still filling', close() { console.error = say; frame = null; back?.(); },
    /// One picture's time: what is due is handed over, then the page draws. `pictures` counts those it drew, and `blank` those it left empty.
    async tick(ms = 1000 / 60) {
      const end = clock + ms; for (;;) { const i = post.reduce((b, q, i) => q.at <= end && (b < 0 || q.at < post[b].at) ? i : b, -1); if (i < 0) break; const [{ to, what, at }] = post.splice(i, 1); clock = Math.max(clock, at); if (to === 'side') { leap = what.do === 'go' ? work * what.steps : what.do === 'start' || what.do === 'world' ? 10 * work : 0; await side({ data: what }); leap = 0; } else { if (!what.state) said.push(what); else for (const n of what.state.news.noises) heard.add(n.what); worker.onmessage({ data: what }); } }
      clock = Math.max(clock, end); for (const t of timers.filter(t => t.at <= clock)) { timers = timers.filter(o => o !== t); t.f(); } if (!document.hidden) { const f = frame, before = gl.draws; frame = null; f?.(clock); if (gl.draws > before) pictures++; if (empty && page.steps() > 2) blank++; }
    },
    async run(seconds, hz = 60) { const from = page.steps(); for (let i = 0; i < seconds * hz; i++) await page.tick(1000 / hz); return page.steps() - from; },
    /// The phone is turned on its side, or back.
    turn() { [wide, tall] = [tall, wide]; put('innerWidth', wide); put('innerHeight', tall); window.tell('resize'); },
    steps: () => told.reduce((n, m) => n + (m.do === 'go' ? m.steps : 0), 0),
    /// A finger on `on`, `ms` long, that moves by dx, dy.
    async touch(on, x, y, ms = 60, dx = 0, dy = 0) { const b = typeof on === 'string' ? ids.get(on) : on, at = (k, a) => b.tell(k, { clientX: x + dx * a, clientY: y + dy * a }); at('pointerdown', 0); const n = Math.max(1, Math.round(ms * 0.06)); for (let i = 1; i <= n; i++) { await page.tick(ms / n); if (dx || dy) at('pointermove', i / n); } at('pointerup', 1); },
  };
  const back = lacks?.(), small = fs.readFileSync(path.join(folder, 'index.html'), 'utf8').match(/<script>([^]*?)<\/script>/)[1], reads = globalThis.Function; if (old) globalThis.Function = class { constructor() { throw new SyntaxError('Unexpected token'); } }; try { (0, eval)(small); } finally { globalThis.Function = reads; } if (old) return page;
  await import(`${pathToFileURL(path.join(folder, 'game.js'))}?${my}`);
  if (/^blob:/.test(worker?.url)) { // a worker that fetches the file itself. What it is told before that is there has to wait
    let there; globalThis.fetch_side = url => there = import(`${url}?${my}`); (0, eval)(`(() => { ${(await (await resolveObjectURL(worker.url)).text()).replace('import(', 'fetch_side(')} })()`);
    for (const q of post.splice(0).filter(q => q.to === 'side')) globalThis.onmessage({ data: q.what }); await there; await globalThis.onmessage({ data: { do: 'release' } });
  } else if (worker) await import(`${worker.url}?${my}`);
  side = globalThis.onmessage; return page;
}
