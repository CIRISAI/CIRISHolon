// The demo of tier Q1 (engine/kernel/briefs/CHARGE.md, Q8's script `demo`): two opposite charges, their string of
// field, and eight frames. The walk is the kernel's: kernel_q1.wasm beside this file is engine/kernel/kernel_q1.wasm
// byte for byte. This file calls it, reads its arrays in place and draws them. smoke.mjs runs the first half in Node.

export const KERNEL = { file: 'kernel_q1.wasm', size: 9000, sha256: 'b26ca6361cd9ebbc55d44c53fb182f2b9846d06cddda9d9bfe4ad7b821163af2' };

// ---- the script -------------------------------------------------------------------------------------------------
export const L = 32, FRAMES = [0, 1, 2, 0, 1, 2, 0, 1], NINTH = 2, EVERY = 250; // a frame every quarter second
const site = (x, y, z) => x + L * (y + L * z);
export const LAYING = [
  ['the + charge is put down', q => q.q_lay(0, 3, site(15, 16, 16), 0)],
  ['the − charge is put down', q => q.q_lay(1, -3, site(18, 16, 16), 0)],
  ['the line of field is laid', q => q.q_string(0, site(15, 16, 16), 3, 3)],
  ['the turn on the links is set', q => q.q_flux(0, 2, 1)],
];

// what the kernel says of itself, by its own calls
export const ask = q => ({ code: q.q_last(), open: q.q_gauss(), W: q.q_w(), emax: q.q_emax(), norm: [q.q_norm(0), q.q_norm(1)] });

// lay the demo; one record a call
export function lay(q) {
  const log = [], done = (name, code) => { if (code !== 0) throw new Error(`the kernel refused "${name}" with code ${code}`); };
  done('a clean box', q.q_reset(L));
  for (const [name, call] of LAYING) { done(name, call(q)); log.push({ name, ...ask(q) }); }
  return log;
}

// ---- the picture's numbers, read from the kernel's memory (src_q1/00_memory.wat) ----------------------------------
// The picture looks along axis 1, so each place (x, z) adds up the 32 sites behind it. `rho` is a charge's share there,
// `right` and `up` the field on the links to the next x and the next z, where 1 is the whole line laid at the start.
// `sum` is the whole density, exact.
const QX = 0x1E00000, QE = 0x26E0000, N = L * L * L;
export function look(q) {
  const buf = q.memory.buffer, rho = [], sum = [];
  for (const s of [0, 1]) {
    const X = new Int32Array(buf, QX + s * 0x80000, 4 * N), col = new Array(L * L).fill(0n);
    for (let i = 0; i < N; i++) {
      let d = 0n;
      for (let c = 4 * i; c < 4 * i + 4; c++) if (X[c]) { const v = BigInt(X[c]); d += v * v; }
      if (d) col[(i % L) + L * Math.floor(i / (L * L))] += d;
    }
    const whole = q.q_norm(s);
    sum.push(col.reduce((a, b) => a + b, 0n));
    rho.push(col.map(d => Number(d) / Number(whole)));
  }
  const flat = a => {
    const E = new BigInt64Array(buf, QE + a * 0x40000, N), col = new Array(L * L).fill(0n), one = 3 * Number(q.q_norm(0));
    for (let i = 0; i < N; i++) if (E[i]) col[(i % L) + L * Math.floor(i / (L * L))] += E[i];
    return col.map(e => Number(e) / one);
  };
  return { rho, sum, right: flat(0), up: flat(2) };
}

// ---- the page ---------------------------------------------------------------------------------------------------
if (typeof document !== 'undefined') start().catch(e => {
  document.getElementById('frame').textContent = 'The page could not start';
  document.getElementById('say').textContent = e.message;
});

async function load() {
  const r = await fetch(KERNEL.file);
  if (!r.ok) throw new Error(`the kernel's file did not arrive (${r.status})`);
  const bytes = await r.arrayBuffer();
  if (globalThis.crypto?.subtle) {
    const h = [...new Uint8Array(await crypto.subtle.digest('SHA-256', bytes))].map(b => b.toString(16).padStart(2, '0')).join('');
    if (h !== KERNEL.sha256) throw new Error("the kernel's file here is not the repository's: its digest differs");
  }
  return (await WebAssembly.instantiate(bytes, {})).instance.exports;
}

async function start() {
  const $ = id => document.getElementById(id), view = $('view'), css = getComputedStyle(document.documentElement);
  const ink = n => css.getPropertyValue(n).trim(), q = await load();
  let frame = 0, log = [], seen = null, timer = 0, refused = 0;
  const big = n => n.toLocaleString('en-US');

  // a dot's area goes as the square root of the share, so that a thousandth is still seen; the scale never changes
  const radius = (share, cell) => 1.05 * cell * share ** 0.25;
  const paper = (c, w, h) => { const k = devicePixelRatio || 1; c.width = Math.round(w * k); c.height = Math.round(h * k); const g = c.getContext('2d'); g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, w, h); return g; };

  function draw() {
    if (!seen) return;
    const w = view.clientWidth, cell = w / L, g = paper(view, w, w), at = i => (i + 0.5) * cell, down = z => w - at(z);
    g.fillStyle = ink('--line');
    for (let z = 0; z < L; z++) for (let x = 0; x < L; x++) g.fillRect(at(x) - 0.75, down(z) - 0.75, 1.5, 1.5);
    const dots = (s, colour) => {
      g.fillStyle = colour;
      seen.rho[s].forEach((v, i) => { if (v) { g.beginPath(); g.arc(at(i % L), down(Math.floor(i / L)), radius(v, cell), 0, 7); g.fill(); } });
    };
    if ($('showPlus').checked) dots(0, ink('--plus'));
    if ($('showMinus').checked) dots(1, ink('--minus'));
    if ($('showField').checked) {
      g.fillStyle = ink('--field');
      const wedge = (v, i, dx, dz) => {
        if (!v) return;
        const s = Math.sign(v), h = Math.min(0.3, 0.3 * Math.sqrt(Math.abs(v))) * cell, x = at(i % L), y = down(Math.floor(i / L));
        const [ax, ay, bx, by] = s > 0 ? [x, y, x + dx * cell, y - dz * cell] : [x + dx * cell, y - dz * cell, x, y];
        g.beginPath(); g.moveTo(ax + dz * h, ay + dx * h); g.lineTo(bx, by); g.lineTo(ax - dz * h, ay - dx * h); g.fill();
      };
      seen.right.forEach((v, i) => wedge(v, i, 1, 0));
      seen.up.forEach((v, i) => wedge(v, i, 0, 1));
    }
    const c = $('sizes'), k = paper(c, c.clientWidth, c.clientHeight);
    k.font = '12px system-ui, sans-serif'; k.textBaseline = 'middle';
    [[1, 'all'], [0.1, '1/10'], [0.01, '1/100'], [0.001, '1/1000']].reduce((x, [v, name]) => {
      const r = radius(v, cell); k.fillStyle = ink('--soft'); k.beginPath(); k.arc(x + r, 22, r, 0, 7); k.fill(); k.fillText(name, x + 2 * r + 4, 22);
      return x + 2 * r + 4 + k.measureText(name).width + 12;
    }, 1);
  }

  const WORDS = [
    'The start. The + charge sits on one spot. The − charge sits three spots to its right. The line of field runs from + to −, over the three links between them.',
    'One frame later. Each charge has moved up to two spots each way, and it is in many places at once. Field now lies on the links it crossed.',
    'Each charge keeps spreading, two more spots each way at most. The field changes only on links that charge has crossed.',
    "Three frames make a beat, the walk's whole cycle. Each of the three took the directions of the box in another order.",
    'Look at the count. The picture gets busy, and still no spot breaks the rule.',
    'What crossed each link has been taken off its field, five small steps in every frame.',
    'Two beats are done. Add up all the dots of one colour and you still have one whole charge.',
    'The last frame but one. Each charge can now have reached nearly every side of the box.',
    'Eight frames, and the count is still 0. The numbers have grown so big that a ninth frame would not fit. Ask the kernel for one and see.',
  ];
  function show() {
    const now = log[log.length - 1], last = frame === FRAMES.length;
    seen = look(q); draw();
    $('frame').textContent = `Frame ${frame} of ${FRAMES.length}`;
    $('say').textContent = refused ? `The kernel said no, with code ${refused}. A ninth frame would make numbers too big to keep exactly. So it refuses, and changes nothing.` : WORDS[frame];
    $('open').textContent = big(now.open); $('spots').textContent = big(N);
    $('next').textContent = last ? 'Ask for a ninth' : 'Next frame'; $('next').disabled = !!refused;
    $('play').textContent = timer ? 'Stop' : last ? 'Play again' : 'Play';
    $('log').replaceChildren(...log.map((r, i) => {
      const tr = document.createElement('tr'); if (i === log.length - 1) tr.className = 'now';
      for (const v of [r.name, big(r.open), r.W, big(r.emax), big(r.norm[0]), big(r.norm[1])]) { const td = document.createElement('td'); td.textContent = v; tr.append(td); }
      return tr;
    }));
  }
  function again() {
    stop(); frame = 0; refused = 0; log = lay(q);
    $('proof').textContent = `The count is a real test. While the page was still setting up, it read ${log.map(r => r.open).slice(0, 3).join(', then ')}: one charge, two charges, then the line between them.`;
    show();
  }
  function step() {
    if (refused) return;
    if (frame === FRAMES.length) { stop(); refused = q.q_frame(NINTH); log.push({ name: 'frame 9: refused', ...ask(q) }); return show(); }
    const code = q.q_frame(FRAMES[frame]);
    if (code !== 0) { stop(); throw new Error(`the kernel refused frame ${frame + 1} with code ${code}`); }
    frame++; log.push({ name: `frame ${frame}`, ...ask(q) });
    if (frame === FRAMES.length) stop();
    show();
  }
  function stop() { clearInterval(timer); timer = 0; }
  function play() {
    if (timer) { stop(); return show(); }
    if (frame === FRAMES.length) again();
    timer = setInterval(step, EVERY); show();
  }

  $('next').onclick = step; $('play').onclick = play; $('again').onclick = again;
  for (const id of ['showPlus', 'showMinus', 'showField']) $(id).onchange = draw;
  addEventListener('resize', draw);
  addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const act = { ArrowRight: step, p: play, P: play, r: again, R: again }[e.key];
    if (act) { e.preventDefault(); act(); }
  });
  const pct = v => v ? (v < 0.0001 ? 'under 0.01%' : `${(100 * v).toFixed(2)}%`) : 'none';
  view.onpointermove = e => {
    const b = view.getBoundingClientRect(), x = Math.floor((e.clientX - b.left) / b.width * L), z = L - 1 - Math.floor((e.clientY - b.top) / b.height * L), i = x + L * z, tip = $('tip');
    if (x < 0 || x >= L || z < 0 || z >= L) return;
    tip.innerText = `+ charge here: ${pct(seen.rho[0][i])}\n− charge here: ${pct(seen.rho[1][i])}`;
    tip.style.display = 'block';
    tip.style.left = `${Math.max(0, Math.min(e.clientX - b.left + 14, b.width - tip.offsetWidth))}px`; tip.style.top = `${Math.max(0, e.clientY - b.top - tip.offsetHeight - 10)}px`;
  };
  view.onpointerleave = () => { $('tip').style.display = 'none'; };

  $('module').textContent = `${KERNEL.file} (${big(KERNEL.size)} bytes, SHA-256 ${KERNEL.sha256})`;
  again();
  $('play').disabled = $('again').disabled = false;
  window.charge = { kernel: q, look: () => look(q), frame: () => frame, log: () => log }; // for the checks
}
