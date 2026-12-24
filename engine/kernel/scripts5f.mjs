// The flow's scripts (engine/kernel/briefs/FLOW.md, B13): each is a list of steps on the flow's calls, run the same way
// on the JavaScript reference, on the referee and on the kernel. Every number a script computes is one IEEE operation
// at a time, as written here.
export const ATM = 101325.0, G0 = 9.80665, A24 = 94143178827.0 * 6.210328e-10;
export const cube = (n) => { const dx = 27.0 * A24 / n, dz = dx * 4.0 / 3.0; return [n, n, n, dx, dx, dz]; };
const HEAT = 2.0e10, ALL = '111111', TOP = '000001', FLOOR = '000010', NONE = '000000';
const start = (box, T, layers) => [['box', ...box], ['pool', T, layers], ['settle', 300, 1700.0]];
const c5 = cube(5), c9 = cube(9), c15 = cube(15);
export const SCRIPTS = {
  // the short scripts: every path of the build, 5 a side
  rest5: [...start(c5, 300.0, 2.5), ['ticks', 200, 50]],
  freeze5: [...start(c5, 300.0, 2.5), ['heat', HEAT], ['faces', TOP, 213.0], ['ticks', 1500, 250], ['faces', FLOOR, 640.0], ['ticks', 1500, 250]],
  boil5: [...start(c5, 300.0, 2.5), ['heat', HEAT], ['faces', FLOOR, 640.0], ['ticks', 2500, 250]],
  triple5: [...start(c5, 300.0, 2.5), ['heat', HEAT], ['faces', ALL, 273.16], ['aim', 0.006 * ATM, 1.02], ['ticks', 1500, 250]],
  ice6_5: [...start(c5, 300.0, 2.5), ['heat', HEAT], ['faces', ALL, 310.0], ['aim', 12000.0 * ATM, 1.02], ['ticks', 1500, 250]],
  ice7_5: [...start(c5, 300.0, 2.5), ['heat', HEAT], ['faces', ALL, 450.0], ['aim', 50000.0 * ATM, 1.02], ['ticks', 2000, 250]],
  sc5: [...start(c5, 300.0, 2.5), ['heat', HEAT], ['faces', ALL, 665.0], ['aim', 260.0 * ATM, 1.02], ['ticks', 1500, 250]],
  slosh5: [...start(c5, 300.0, 2.5), ['push', 0.5, 0.3], ['ticks', 300, 100], ['push', 0.0, 0.0], ['ticks', 900, 150]],
  pull5: [...start(c5, 300.0, 2.5), ['pull', 0.0], ['ticks', 300, 100], ['pull', G0], ['ticks', 300, 100], ['pull', 4.0], ['ticks', 200, 100]],
  vent5: [...start(c5, 300.0, 2.5), ['lid', 2], ['aim', 0.006 * ATM, 1.02], ['ticks', 800, 200]],
  seal5: [...start(c5, 300.0, 2.5), ['lid', 0], ['heat', HEAT], ['faces', FLOOR, 640.0], ['ticks', 1500, 250]],
  walls5: [...start(c5, 300.0, 2.5), ['heat', HEAT], ['face', 0, 1, 213.0], ['face', 1, 1, 400.0], ['face', 2, 1, 250.0], ['face', 3, 1, 350.0], ['ticks', 1200, 200], ['face', 0, 0, 0.0], ['ticks', 300, 100]],
  hot5: [...start(c5, 300.0, 2.5), ['lid', 0], ['heat', HEAT], ['faces', FLOOR, 799.0], ['ticks', 2500, 250]],
  cold5: [...start(c5, 300.0, 2.5), ['heat', HEAT], ['faces', TOP, 201.0], ['ticks', 6000, 500]],
  odd: [['box', 3, 4, 6, 100.0, 130.0, 90.0], ['pool', 300.0, 3.3], ['settle', 300, 1700.0], ['heat', HEAT], ['push', 0.4, -0.3], ['face', 1, 1, 230.0], ['face', 4, 1, 500.0], ['ticks', 600, 100], ['push', 0.0, 0.0], ['ticks', 600, 100]],
  bench: [['box', 1, 1, 9, 0.01, 0.01, 0.01], ['pool', 300.0, 3.0], ['settle', 300, 1700.0], ['lid', 2], ['aim', 300.0, 1.02], ['ticks', 3000, 500]],
  off5: [...start(c5, 300.0, 2.5), ['aim', 7.0e9, 1.5], ['ticks', 150, 50], ['aim', ATM, 1.5], ['ticks', 150, 50]],
  clip5: [...start(c5, 300.0, 2.5), ['push', 5.0, 3.0], ['ticks', 100, 50], ['push', 0.0, 0.0], ['tick', 8.0], ['ticks', 200, 50]],
  // a deep pool with every face held, laid again half a layer deep: the layers the water left are at rest with the
  // heat their last tick left in the scratch, and the held floor touches a shared composite
  shallow5: [['box', ...c5], ['pool', 300.0, 4.5], ['settle', 300, 1700.0], ['heat', HEAT], ['faces', ALL, 350.0], ['ticks', 40, 0], ['pool', 300.0, 0.5], ['settle', 300, 1700.0], ['ticks', 60, 20]],
  // a tall bench column under a rising medium: water is left at the lid over empty layers, so a layer at rest has a
  // layer over it that is not
  aloft: [['box', 1, 1, 18, 0.01, 0.01, 0.01], ['pool', 274.0, 1.5], ['settle', 300, 1700.0], ['heat', HEAT], ['faces', ALL, 450.0], ['aim', 10.0 * ATM, 1.05], ['ticks', 300, 100]],
  // the bench column under a falling medium and a cold top: water reaches the second layer past the layers that
  // are not still within one tick
  rise: [['box', 1, 1, 9, 0.01, 0.01, 0.01], ['pool', 274.0, 1.0], ['settle', 300, 1700.0], ['heat', HEAT], ['faces', TOP, 201.0], ['aim', 0.5, 1.05], ['ticks', 300, 100]],
  big5: [...start(c5, 300.0, 2.5), ['heat', HEAT], ['faces', FLOOR, 640.0], ['ticks', 1500, 500], ['tick', 8.0], ['ticks', 200, 50]],
  resettle5: [...start(c5, 300.0, 2.5), ['push', 2.0, 1.0], ['ticks', 300, 100], ['push', 0.0, 0.0], ['settle', 60, 1700.0], ['ticks', 100, 50]],
  vacuum5: [...start(c5, 300.0, 2.5), ['lid', 2], ['heat', HEAT], ['faces', TOP, 260.0], ['aim', 0.5, 1.05], ['ticks', 3000, 500]],
  sc5b: [...start(c5, 300.0, 2.5), ['heat', HEAT], ['faces', ALL, 700.0], ['aim', 260.0 * ATM, 1.02], ['ticks', 3000, 500]],
  repool5: [...start(c5, 300.0, 2.5), ['push', 1.0, 0.5], ['ticks', 100, 50], ['pool', 350.0, 5.0], ['ticks', 100, 50], ['guard', 0.0, 0.0], ['pool', 280.0, 0.0], ['ticks', 3, 0], ['push', 0.0, 0.0], ['pool', 300.0, 1.2], ['heat', HEAT], ['faces', FLOOR, 500.0], ['ticks', 300, 100]],
  // the scenes: 9 a side, the water's time in seconds
  rest9: [...start(c9, 300.0, 4.5), ['ticks', 2000, 500]],
  wave9: [...start(c9, 300.0, 4.5), ['push', 0.5, 0.0], ['until', 8.0, 0], ['push', 0.0, 0.0], ['until', 300.0, 2000]],
  freeze9: [...start(c9, 300.0, 4.5), ['heat', HEAT], ['faces', TOP, 213.0], ['until', 30.0, 0], ['until', 60.0, 0], ['until', 90.0, 0], ['until', 120.0, 0], ['faces', FLOOR, 640.0], ['until', 150.0, 0], ['until', 180.0, 0], ['until', 210.0, 0]],
  boil9: [...start(c9, 300.0, 4.5), ['heat', HEAT], ['faces', FLOOR, 640.0], ['until', 90.0, 0], ['until', 120.0, 0], ['until', 150.0, 0]],
  triple9: [...start(c9, 300.0, 4.5), ['heat', HEAT], ['faces', ALL, 273.16], ['aim', 0.006 * ATM, 1.005], ['until', 30.0, 0], ['until', 60.0, 0], ['until', 90.0, 0], ['until', 120.0, 0], ['until', 150.0, 0]],
  ice6_9: [...start(c9, 300.0, 4.5), ['heat', HEAT], ['faces', ALL, 310.0], ['aim', 12000.0 * ATM, 1.005], ['until', 60.0, 0], ['until', 90.0, 0], ['until', 120.0, 0], ['until', 150.0, 0], ['until', 180.0, 0], ['until', 210.0, 0]],
  ice7_9: [...start(c9, 300.0, 4.5), ['heat', HEAT], ['faces', ALL, 450.0], ['aim', 50000.0 * ATM, 1.005], ['until', 30.0, 0], ['until', 60.0, 0], ['until', 150.0, 0]],
  sc9: [...start(c9, 300.0, 4.5), ['heat', HEAT], ['faces', ALL, 665.0], ['aim', 260.0 * ATM, 1.005], ['until', 60.0, 0], ['until', 90.0, 0], ['until', 150.0, 0]],
  wave15: [...start(c15, 300.0, 7.5), ['push', 0.5, 0.0], ['until', 8.0, 0], ['push', 0.0, 0.0], ['until', 300.0, 4000]],
  // the bench column: water that boils until it freezes when its vapour is pumped away (the long run)
  pump: [['box', 1, 1, 9, 0.01, 0.01, 0.01], ['pool', 300.0, 3.0], ['settle', 300, 1700.0], ['lid', 2], ['aim', 300.0, 1.02], ['until', 12.0, 0], ['until', 24.0, 0], ['until', 36.0, 0], ['until', 40.0, 0]],
};
export const SHORT = ['rest5', 'freeze5', 'boil5', 'triple5', 'ice6_5', 'ice7_5', 'sc5', 'sc5b', 'slosh5', 'pull5', 'vent5', 'vacuum5', 'seal5', 'hot5', 'cold5', 'walls5', 'odd', 'bench', 'resettle5', 'repool5', 'big5', 'off5', 'clip5', 'shallow5', 'aloft', 'rise'];
export const SCENES = ['rest9', 'wave9', 'wave15', 'freeze9', 'boil9', 'triple9', 'ice6_9', 'ice7_9', 'sc9', 'pump'];
// Run a script on K, which has the flow's calls. rec(label, K) is called at every record; each(K) after every tick.
export function run(K, script, rec, each) {
  let pamb = ATM, aim = ATM, factor = 1.02, dz = 0;
  const call = (label, r) => { if (r < 0) throw new Error(`${label} is refused with code ${K.f_why()}`); };
  const one = () => {
    if (pamb !== aim) { const r = aim / pamb; pamb = r > factor ? pamb * factor : (r * factor < 1.0 ? pamb / factor : aim); call('f_medium', K.f_medium(pamb)); }
    call('f_ticks', K.f_ticks(1)); if (each) each(K);
  };
  for (const st of script) {
    const [op, a, b, c, d, e, f] = st;
    if (op === 'box') { call('f_begin', K.f_begin(a, b, c, d, e, f, ATM, G0)); call('f_guard', K.f_guard(780.0, 208.0)); dz = f; pamb = aim = ATM; rec('box', K); }
    else if (op === 'pool') { call('f_pool', K.f_pool(a, b * dz)); rec('pool', K); }
    else if (op === 'settle') { call('f_settle', K.f_settle(a, b)); rec('settle', K); }
    else if (op === 'heat') call('f_heat', K.f_heat(a));
    else if (op === 'faces') { for (let s = 0; s < 6; s++) call('f_face', K.f_face(s, a[s] === '1' ? 1 : 0, b)); }
    else if (op === 'face') call('f_face', K.f_face(a, b, c));
    else if (op === 'lid') call('f_lid', K.f_lid(a));
    else if (op === 'guard') call('f_guard', K.f_guard(a, b));
    else if (op === 'push') call('f_push', K.f_push(a, b));
    else if (op === 'pull') call('f_pull', K.f_pull(a));
    else if (op === 'aim') { aim = a; factor = b; }
    else if (op === 'tick') { call('f_tick', K.f_tick(a)); if (each) each(K); rec('tick of ' + a, K); }
    else if (op === 'ticks') { for (let t = 1; t <= a; t++) { one(); if (b > 0 && t % b === 0 && t < a) rec(`tick ${t}`, K); } rec(`ticks ${a}`, K); }
    else if (op === 'until') { let t = 0; while (K.f_time() < a) { one(); t++; if (b > 0 && t % b === 0) rec(`tick ${t}`, K); } rec(`until ${a}`, K); }
    else throw new Error('no step ' + op);
  }
}
