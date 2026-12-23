// km-viability, senses (a) and (b): unit arithmetic only.
// Cell: 4 sqrt(ln 2) / 3 Planck lengths (lean/CIRISHolon/ClosedGroup.lean cell_sixteen_third;
//   conformance/unify/CLOSED_GROUP.md:85-88).
// Planck length and time: engine/crates/holon-closure/src/frame.rs:40,42 (CODATA 2018).
// One cell a frame is light's speed (StraightLine.step1), so the frame is the cell over c:
//   frame = 4 sqrt(ln 2)/3 Planck times.
// A site of the reader tier is half a cell (engine/kernel/SPEC_READER.md:148).
// Paper's tier j: width 3^j cells and frame 3^j frames (one_walk.tex:881-885, 891;
//   RIPPLES1_STAKE.md:47-48). Reader tier j: blocks of 3^j sites (SPEC_READER.md:7, 178).

const LP = 1.616255e-35, TP = 5.391247e-44, C = 2.99792458e8;
const K = 4 * Math.sqrt(Math.log(2)) / 3;           // cell in Planck lengths
const CELL = K * LP, FRAME = K * TP, SITE = CELL / 2;
const log3 = x => Math.log(x) / Math.log(3);
const e = (x, d = 4) => x.toExponential(d);
const f = (x, d = 3) => x.toFixed(d);

const out = [];
const p = s => { out.push(s); console.log(s); };

p(`cell = ${f(K, 7)} Planck lengths = ${e(CELL)} m; frame = ${e(FRAME)} s; cell/frame = ${e(CELL / FRAME, 9)} m/s (c = ${C})`);
p(`site (half a cell) = ${e(SITE)} m; log3(2) = ${f(log3(2), 4)}`);
p(`engine unit check: frame.rs calls the Planck length 'one CELL'; log3(1/K) = ${f(log3(1 / K), 4)} tiers between the two units`);
p('');
p('--- lengths: cells and tiers by length (paper: log3(L/cell); reader tier: log3(L/site)) ---');
for (const [name, L] of [['1 km', 1e3], ['1 m', 1], ['1 mm', 1e-3], ['0.25 m (1 km / 4,000)', 0.25]]) {
  const cells = L / CELL;
  p(`${name.padEnd(22)} cells ${e(cells)}  paper tier ${f(log3(cells))}  reader-tier index ${f(log3(L / SITE))}  (Planck-length unit: ${f(log3(L / LP))})`);
}
p('');
p('--- whole tiers near 1 km, 1 m, 0.25 m: width of the tier cell in metres ---');
for (const j of [71, 72, 73, 74, 79, 80]) {
  p(`paper tier ${j}: cell 3^${j} cells = ${e(3 ** j * CELL)} m; frame ${e(3 ** j * FRAME)} s; reader tier ${j}: site ${e(3 ** j * SITE)} m`);
}
p('');
p('--- time: a second in frames, its tier by time; a drawn frame at 60 Hz ---');
const fps = 1 / FRAME;
p(`1 s = ${e(fps)} frames; tier by time ${f(log3(fps))}`);
p(`1/60 s = ${e(fps / 60)} frames; tier by time ${f(log3(fps / 60))}`);
p(`light crosses 1 km in ${e(1e3 / C)} s = ${e(1e3 / CELL)} frames (one cell a frame), tier by time ${f(log3(1e3 / CELL))}`);
p(`light crosses 1 km ${f(C / 1e3, 1)} times a second`);
p('');
p('--- (a) the walk run cell by cell ---');
const n = 1e3 / CELL;
const face = n * n, cube = n * n * n;
p(`cells on a 1 km edge: ${e(n)}`);
p(`cells in a 1 km x 1 km face one cell thick: ${e(face)}`);
p(`cells in a 1 km cube: ${e(cube)}`);
p(`cell-frames in one second: face ${e(face * fps)}, cube ${e(cube * fps)}`);
p(`hops (five a frame): face ${e(5 * face * fps)}, cube ${e(5 * cube * fps)}`);
const sitesPerCell = 8; // a cell is 2 x 2 x 2 sites of half a cell
const B = 96;           // bytes a field site, SPEC_READER.md:81
p(`reader-tier sites (8 a cell): face ${e(sitesPerCell * face)}, cube ${e(sitesPerCell * cube)}`);
p(`bytes, two buffers of 96 B a site: face ${e(2 * B * sitesPerCell * face)}, cube ${e(2 * B * sitesPerCell * cube)}`);
// against the reader tier's box and memory
const Lmax = 54, pages = 549, mem = pages * 65536;
p(`reader tier's largest box: side ${Lmax} sites = ${Lmax / 2} cells = ${e(Lmax / 2 * CELL)} m; 1 km over it: ${e(1e3 / (Lmax / 2 * CELL))}`);
p(`reader tier's memory: ${pages} pages = ${mem} bytes; tier 0 two fields at side 54: ${2 * B * 54 ** 3} bytes`);
p(`face bytes over the module's memory: ${e(2 * B * sitesPerCell * face / mem)}`);
// rate measured on the prototype (SPEC_READER.md:355): fifteen hops of side 54, four tiers, pulses on tier 0: 98.4 ms;
// rd_hop(300) at side 24, pulses on tier 0: 166.9 ms. Site-hops counted per tier.
const sh54 = 54 ** 3 * 15 + 18 ** 3 * 5 + 6 ** 3 * 1 + 2 ** 3 * 0;
const r54 = sh54 / 0.0984, r24 = 24 ** 3 * 300 / 0.1669;
p(`prototype rate (binds nothing): side 54 stack ${e(sh54, 4)} site-hops in 98.4 ms = ${e(r54, 3)} /s; side 24 ${e(24 ** 3 * 300, 4)} in 166.9 ms = ${e(r24, 3)} /s`);
const rate = Math.min(r54, r24);
p(`one frame of the face at ${e(rate, 2)} site-hops/s: ${e(5 * sitesPerCell * face / rate)} s; one second of the face: ${e(5 * sitesPerCell * face * fps / rate)} s`);
p('');
p('--- (b) the reader at the acuity that shows 1 km on a screen ---');
for (const px of [1000, 4000]) {
  const pix = 1e3 / px;                  // metres a pixel
  const jp = log3(pix / CELL), jr = log3(pix / SITE);
  const jc = Math.ceil(jp);              // finest whole paper tier whose cell is at least a pixel
  const jf = Math.floor(jp);             // coarsest whole paper tier whose cell is at most a pixel
  const jrc = Math.ceil(jr);
  p(`${px} px across 1 km: ${f(pix, 3)} m a pixel; paper tier ${f(jp)}; reader-tier index ${f(jr)}`);
  p(`   paper tier ${jf}: cell ${e(3 ** jf * CELL)} m = ${f(3 ** jf * CELL / pix, 3)} px; tier ${jc}: cell ${e(3 ** jc * CELL)} m = ${f(3 ** jc * CELL / pix, 3)} px`);
  p(`   reader tier ${jrc}: site ${e(3 ** jrc * SITE)} m = ${f(3 ** jrc * SITE / pix, 3)} px; reader tier ${jrc - 1}: ${f(3 ** (jrc - 1) * SITE / pix, 3)} px`);
  p(`   tiers above the reader tier's top index 3: paper ${f(jp - 3)}, reader ${f(jr - 3)}`);
  p(`   tier frame at paper tier ${jc}: ${e(3 ** jc * FRAME)} s; tier frames in a second ${e(1 / (3 ** jc * FRAME))}; in a 60 Hz drawn frame ${e(1 / 60 / (3 ** jc * FRAME))}`);
  p(`   one pixel's crossing at c: ${e(pix / C)} s = tier by time ${f(log3(pix / C / FRAME))}`);
  // the view at that tier as a field of its own: px sites a side
  const faceS = px * px, cubeS = px ** 3;
  p(`   a field at that tier, ${px} sites a side: face one site thick ${e(faceS, 3)} sites, ${e(2 * B * faceS, 3)} B; cube ${e(cubeS, 3)} sites, ${e(2 * B * cubeS, 3)} B; view records (192 B) cube ${e(192 * cubeS, 3)} B`);
  p(`   one tier frame (five hops) at ${e(rate, 2)} site-hops/s: face ${f(5 * faceS / rate, 3)} s, cube ${e(5 * cubeS / rate, 3)} s`);
  // the stack from tier 0 under it: every tier's field
  p(`   sides above 54: ${f(px / 54, 2)} times the largest side`);
}
p('');
p('--- the MESH_DESIGN acuity claim (visible surface, 3 faces, octree x 4/3), at 144 B a holon ---');
for (const px of [1000, 4000]) {
  const leaves = 3 * px * px, nodes = leaves * 4 / 3;
  p(`${px} px: leaves ${e(leaves, 3)}, nodes ${e(nodes, 3)}, ${e(144 * nodes, 3)} B; as reader-tier sites (96 B, two buffers) ${e(2 * 96 * leaves, 3)} B`);
}
p('');
p('--- the price of the view, free walk, third order (G-RD5 pins, d/r^3 at r = 0.0125) ---');
// d per tier-j frame = coef * r^3, r per site of the tier below; the long wave the page shows
for (const px of [1000, 4000]) {
  for (const lambdaPx of [2, 10, px]) {
    const rj = 2 * Math.PI / lambdaPx;         // per tier-j site (a pixel)
    const rb = rj / 3;                          // per site of the tier below
    p(`${px} px, wavelength ${lambdaPx} px: r per pixel-site ${f(rj, 4)}, per site below ${f(rb, 4)}; 31.2935 r^3 = ${e(31.2935 * rb ** 3, 3)}; 0.0 along an axis`);
  }
}
require_fs: {
  const fs = await import('node:fs');
  fs.writeFileSync(new URL('./units_ab.out', import.meta.url), out.join('\n') + '\n');
}
