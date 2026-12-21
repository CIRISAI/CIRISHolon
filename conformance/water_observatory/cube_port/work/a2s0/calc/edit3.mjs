import fs from 'node:fs';
const f = process.argv[2]; let s = fs.readFileSync(f, 'utf8');
const rep = (a, b) => { const n = s.split(a).length - 1; if (n !== 1) { console.error('match count', n, 'for', JSON.stringify(a.slice(0, 60))); process.exit(1); } s = s.replace(a, b); };
rep("`rows5`'s 64 steps rounds differently, at about one step in 500 over its temperatures (f64 arithmetic in\n     Node at `dt/τ = 0.0025/0.3`, 280 to 305 K).",
    "`rows5`'s 64 steps rounds differently, at one step in 514 over its temperatures (f64 arithmetic in Node at\n     `dt/τ = 0.0025/0.3` on a uniform grid of 2,000,000 temperatures from 280 to 305 K).");
rep("from −4,463.5 to +366,945 kJ/mol, about 2,580 kJ/mol a molecule against",
    "from −4,463.5 to +366,945 kJ/mol, 2,579 kJ/mol a molecule against");
rep("   - M3, M4, M6, M7 and M11 for `MOL5` placed over `VB5` (`:562`): §3's step writes `VB5 ← V5` and its kick\n     reads `coarse` in every step (lines 124 and 125), so from the first step every script's kick reads velocity\n     bytes as coarse flags.",
    "   - M3 and M11 for `MOL5` placed over `VB5` (`:562`), and M4, M6 and M7 read its runs with a wrong kick: §3's\n     step writes `VB5 ← V5` and its kick reads `coarse` in every step (lines 124 and 125), so from the first step\n     every script's kick reads velocity bytes as coarse flags, nonzero from the start in `quench5` and `rows5`.");
rep("     the sites that trade `RELV` have equal masses and share the element's velocity, so `q2 = −q1` to rounding\n     and every count M6 reads is unchanged; M1 sees it.",
    "     the sites that trade `RELV` have equal masses and share the element's velocity, so `q2 = −q1` to rounding,\n     and every count M6 reads is unchanged: by arithmetic the trade turns A's and B's parting, 1.906 Å/ps each,\n     into a closing and moves each oxygen's x at the closes after it by at most 0.152 Å, against 0.646 Å or more\n     to every face of the cell and of the frame's box (shifted-force Coulomb alone, rigid translation,\n     `Math.sin`: a scale). M1 sees it.");
fs.writeFileSync(f, s); console.log('ok');
