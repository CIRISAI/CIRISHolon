// The memory of kernel S8a (briefs/SPLASH.md, part 4): every array, its address, the bytes of one entry, what counts its
// entries, and its number in the referee's w_at. The text of the kernel holds the same addresses as plain numbers.
// `node map8a.mjs` prints the table.
export const NCMAX = 196608, NPMAX = 98304, JMAX = 32768, HMAX = 512, QMAX = 128, WMAX = 16, SMAX = 16, TMAX = 4, BMAX = 8, NMOV = 64, ICE0 = 25;
// ---- the numbers: name, address, type, number in the referee's w_num
export const NUMBERS = [
  ['n', 0x400, 'i32', 0], ['nrows', 0x404, 'i32', 1], ['nblocks', 0x408, 'i32', 2], ['njv', 0x40c, 'i32', 3], ['nhits', 0x410, 'i32', 4], ['npairs', 0x414, 'i32', 5], ['nblows', 0x418, 'i32', 6], ['nworld', 0x41c, 'i32', 7],
  ['nice', 0x420, 'i32', 8], ['nsteam', 0x424, 'i32', 9], ['hot', 0x428, 'i32', 10], ['cells', 0x42c, 'i32', 11], ['it', 0x430, 'i32', 12], ['itv', 0x434, 'i32', 13], ['res', 0x438, 'f32', 14], ['vmax', 0x43c, 'f32', 15],
  ['t', 0x440, 'f64', 16], ['frame', 0x448, 'i32', 17], ['rng', 0x44c, 'u32', 18], ['nx', 0x450, 'i32', 19], ['ny', 0x454, 'i32', 20], ['nz', 0x458, 'i32', 21], ['sz', 0x45c, 'i32', 23], ['nc', 0x460, 'i32', 24], ['closed', 0x464, 'i32', 25], ['ppc', 0x468, 'i32', 26],
  ['v0', 0x46c, 'f32', 22], ['rp', 0x470, 'f32', 27], ['ici', 0x474, 'f32', 28], ['icw', 0x478, 'f32', 29], ['ics', 0x47c, 'f32', 30], ['lm', 0x480, 'i32', 31], ['lv', 0x484, 'i32', 32], ['hb', 0x488, 'i32', 33], ['gs', 0x48c, 'f32', 34],
  ['pull0', 0x490, 'f32', 35], ['pull1', 0x494, 'f32', 36], ['pull2', 0x498, 'f32', 37], ['pull3', 0x49c, 'f32', 38],
];
// ---- the arrays: name, bytes of an entry, kind of number in it, what counts it, number in w_at
const cell = (name, at, size = 4, type = 'f32') => ({ name, size, type, count: 'nc', max: NCMAX, at });
const LIST = [
  { name: 'law', size: 4, type: 'f32', count: 40, max: 40, at: 74, addr: 0x4c0 }, { name: 'books', size: 80, type: 'i64', count: 1, max: 1, at: 75, addr: 0x580 }, { name: 'tools', size: 32, type: 'mix', count: TMAX, max: TMAX, at: 73, addr: 0x600 },
  // 0x700 the boil table (12 pairs of f32), 0x780 the lattice of parcels in a cell (8 then 4, sixteen bytes each)
  { name: 'world', size: 32, type: 'mix', count: 'nworld', max: WMAX, at: 72, addr: 0x900 }, { name: 'blows', size: 32, type: 'mix', count: 'nblows', max: BMAX, at: 70, addr: 0xc00 },
  { name: 'mv', size: 384, type: 'mix', count: NMOV, max: NMOV, at: 71, addr: 0x8000 }, { name: 'shapes', size: 272, type: 'mix', count: SMAX, max: SMAX, at: 77, addr: 0xe000 }, { name: 'hits', size: 80, type: 'mix', count: 'nhits', max: HMAX, at: 68, addr: 0x10000 }, { name: 'pairs', size: 96, type: 'mix', count: 'npairs', max: QMAX, at: 69, addr: 0x1a000 },
  // 0x1d000 to 0x24000 is scratch: nothing there outlives a call
  ...['rl', 'rr', 'al', 'ar', 'ul', 'ur', 'hl', 'hr'].map((name, k) => ({ name, size: 1, type: 'u8', count: 'nr', max: 16384, at: [60, 61, 62, 63, 82, 83, 84, 85][k], addr: 0x24000 + k * 0x4000 })),
  { name: 'rows', size: 8, type: 'u32', count: 'nrows', max: 16384, at: 64, addr: 0x44000 }, { name: 'blocks', size: 4, type: 'u32', count: 'nblocks', max: 49152, at: 65, addr: 0x64000 }, { name: 'ji', size: 16, type: 'u32', count: 'njv', max: JMAX, at: 67, addr: 0x94000 }, { name: 'jv', size: 32, type: 'f32', count: 'njv', max: JMAX, at: 66, addr: 0x114000 },
  // the parcels, and room for their copy when they are put in order
  ...[['px', 16, 'f32', 0], ['pv', 16, 'f32', 1], ['ph', 4, 'i32', 2], ['pt', 4, 'f32', 3], ['pk', 1, 'u8', 4], ['pl', 1, 'u8', 5]].map(([name, size, type, at]) => ({ name, size, type, count: 'n', max: NPMAX, at })), { name: 'look', size: 8, type: 'u16', count: 'looked', max: NPMAX, at: 76 },
  ...[['px2', 16], ['pv2', 16], ['ph2', 4], ['pt2', 4], ['pk2', 1], ['pl2', 1]].map(([name, size]) => ({ name, size, type: 'scratch', count: 0, max: NPMAX, at: -1 })),
  // the cells
  cell('wn', 17, 1, 'u8'), cell('ty', 24, 1, 'u8'), cell('lc', 25, 1, 'u8'), cell('ln', 26, 1, 'u8'), cell('nm', 27, 2, 'u8'), cell('cc', 9, 16), cell('fu', 6, 8), cell('fv', 7, 8), cell('fw', 8, 8), cell('hq', 53, 8, 'i64'), cell('ex', 57, 8, 'i64'),
  ...[['su', 18], ['sv', 19], ['sw', 20], ['kx', 28], ['ky', 29], ['kz', 30], ['ax', 31], ['ay', 32], ['az', 33], ['dg', 34], ['di', 35], ['p', 36], ['e', 37], ['r', 78], ['z', 79], ['s', 80], ['q', 81], ['ma0', 38], ['ma1', 39], ['ma2', 40], ['mb0', 41], ['mb1', 42], ['mb2', 43], ['mc0', 44], ['mc1', 45], ['mc2', 46], ['du0', 47], ['du1', 48], ['du2', 49], ['vu0', 50], ['vu1', 51], ['vu2', 52], ['wu', 10], ['wv', 11], ['ww', 12], ['wc', 13], ['gu', 14], ['gv', 15], ['gw', 16], ['iu', 21], ['iv', 22], ['iw', 23], ['ts', 56]].map(([n, at]) => cell(n, at)),
  cell('hs', 54, 4, 'i32'), cell('cn', 55, 4, 'i32'), cell('up', 58, 4, 'i32'), cell('un', 59, 4, 'i32'),
];
// each big array starts five cache lines later in its page than the one before, so that they do not push one another out
let next = 0x214000; for (const a of LIST) if (a.addr === undefined) { a.addr = next; next = (a.addr + a.size * a.max + 0x140 + 15) & ~15; }
export const ARRAYS = LIST, END = next, PAGES = Math.ceil(next / 65536);
export const AT = Object.fromEntries(LIST.map(a => [a.name, a.addr])), NUM = Object.fromEntries(NUMBERS.map(a => [a[0], a[1]]));
/// Read or write a number of the state in a kernel's memory.
export const getNum = (dv, [, a, t]) => t === 'i32' ? dv.getInt32(a, true) : t === 'u32' ? dv.getUint32(a, true) : t === 'f32' ? dv.getFloat32(a, true) : dv.getFloat64(a, true);
export const setNum = (dv, [, a, t], v) => t === 'i32' ? dv.setInt32(a, v, true) : t === 'u32' ? dv.setUint32(a, v >>> 0, true) : t === 'f32' ? dv.setFloat32(a, v, true) : dv.setFloat64(a, v, true);
if (typeof process !== 'undefined' && process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop())) { const h = x => '0x' + x.toString(16).padStart(7, '0'); for (const [n, a, t] of NUMBERS) console.log(`${n.padEnd(8)} ${h(a)}  ${t}`); for (const a of LIST) console.log(`${a.name.padEnd(8)} ${h(a.addr)}  ${String(a.size).padStart(3)} bytes each  ${a.type.padEnd(7)} ${typeof a.count === 'number' ? a.count || 'scratch' : 'count ' + a.count}`); console.log('end', h(END), PAGES, 'pages'); }
