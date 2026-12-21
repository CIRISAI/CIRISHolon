import { readFileSync, writeFileSync } from 'node:fs';
const p = process.argv[2];
let s = readFileSync(p, 'utf8');
const reps = [
  [
    "`K2 rho g h (readers 2 and 4). Reader 2 gives FSD-W3's live readout as ${f(1000 * 9.81 * 500, 4)} Pa (1000 kg/m^3, 9.81, 500 m: km_world's depth); reader 4 gives",
    "`K2 rho g h (readers 2 and 4). FSD-W3 holds the cube's hydrostatic readout LIVE as rho g h with no number (WORKBENCH_FSD.md:646). Reader 2 evaluates it at km_world's 500 m: ${f(1000 * 9.81 * 500, 4)} Pa (1000 kg/m^3, 9.81); reader 4 at 1 km:",
  ],
  [
    "Readers 3 and 4 agree that the designed page fits the desktop; only the load model differs.`",
    "Reader 3 calls the slab page VIABLE at 5.77 ms a drawn frame and gives side 54 33.2 ms, past a 16.67 ms frame; reader 4 calls the designed page viable on the desktop, side 54 included. At the page's own rates side 54 fits: ${f((8 * STEP + HOP54_4) * 1e3, 4)} ms the worst drawn frame, ${f(top54 * 1e3, 4)} ms of kernel a wall second.`",
  ],
  [
    "`K8 which fluid element. Reader 2 measures 1 km against RESPONSE-1's cell, ${f(R1CELL_A, 5)} Å (${f(1e13 / R1CELL_A, 5)} cells, ${f(log10(1e13 / R1CELL_A), 5)} decades, ${f(log3(1e13 / R1CELL_A), 5)} tiers); readers 3 and 4 against S5a's element,",
    "`K8 which fluid element. Reader 2's fluid element is the register's, read on RESPONSE-1's cell, ${f(R1CELL_A, 5)} Å (1 km is ${f(1e13 / R1CELL_A, 5)} cells, ${f(log10(1e13 / R1CELL_A), 5)} decades, ${f(log3(1e13 / R1CELL_A), 5)} tiers), and it gives S5a's E apart (12.21 decades, 25.58 tiers); readers 3 and 4 call S5a's E the fluid element,",
  ],
  [
    "(reader 4, \"viable as the free walk\")",
    "(reader 4, \"viable as the free walk; not a water cube\")",
  ],
  [
    "Both name the phone's frame time owed (S8, O7).`",
    "Reader 3 names the phone's frame time owed as S8's; reader 4 as S8's and O7's.`",
  ],
];
for (const [a, b] of reps) {
  const n = s.split(a).length - 1;
  if (n !== 1) { console.error(`expected 1 match, found ${n}: ${a.slice(0, 80)}`); process.exit(1); }
  s = s.replace(a, () => b);
}
writeFileSync(p, s);
console.log('ok', reps.length);
