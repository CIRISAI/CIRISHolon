const K = process.argv[2];
const S = await import(`${K}/scripts5c.mjs`), G7 = await import(`${K}/grow5s.mjs`);
const g = S.globals(process.argv[3]);
console.log(['R5', 'V5', 'F5', 'MOLTYPE5', 'UW5', 'HEAD0', 'LW5'].map((k) => `${k}=0x${(g[k] ?? -1).toString(16)}`).join(' '));
console.log('MELT', G7.MELT, 'HOT', G7.HOT, 'TAU', G7.TAU, 'scripts5k R5', S.R5?.toString(16), 'F5', S.F5?.toString(16), 'MOLTYPE5', S.MOLTYPE5?.toString(16));
