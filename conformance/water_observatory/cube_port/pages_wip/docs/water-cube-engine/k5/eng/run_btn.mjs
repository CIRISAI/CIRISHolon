// Scratch: a button's run (t_buttons.mjs) on the phases model, then how its reads were answered.
await import('./t_buttons.mjs');
const { sheet } = await import('./flow3.mjs'); const M = sheet.M, all = M.nHint + M.nNb + M.nSearch;
console.log(`reads: ${all}; by the hint ${M.nHint} (${(100 * M.nHint / all).toFixed(2)}%), by a neighbour ${M.nNb} (${(100 * M.nNb / all).toFixed(2)}%), searched ${M.nSearch} (${(100 * M.nSearch / all).toFixed(3)}%), of them at the second width ${M.nPass2}, off the sheet ${M.nMiss}; elements tried a read ${(M.nTests / all).toFixed(2)}`);
