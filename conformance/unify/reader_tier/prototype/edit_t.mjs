import { readFileSync, writeFileSync } from 'node:fs';
const W = '/tmp/claude-0/s/139123152730/scratchpad/work/tier-and-stake';
const once = (text, a, b) => { const n = text.split(a).length - 1; if (n !== 1) throw new Error(`anchor matched ${n} times: ${a.slice(0, 70)}`); return text.replace(a, () => b); };
let s = readFileSync(`${W}/t_reader.mjs`, 'utf8');
// G-RD8: the count of lit sites
s = once(s, `if (w > 1e-8) rows.push({ s, w, c, kept, fine, lost }); }
    rows.sort(`, `if (w > 1e-8) rows.push({ s, w, c, kept, fine, lost }); }
    litWant = rows.length;
    rows.sort(`);
s = once(s, `const L = 18; let bad = 0; const notes = [];
  const marks =`, `const L = 18; let bad = 0, litWant = 0, litBad = 0; const notes = [];
  const marks =`);
s = once(s, `for (let i = 0; i < Math.min(got.length, exp.length); i++) if (!same(got[i], exp[i])) d++; bad += d; notes.push(\`\${label}:\${n}\`); return got; };`, `for (let i = 0; i < Math.min(got.length, exp.length); i++) if (!same(got[i], exp[i])) d++; bad += d; const lit = hdr(e).getUint32(16, true); if (lit !== litWant) litBad++; notes.push(\`\${label}:\${n}/\${lit}\`); return got; };`);
s = once(s, `const none = e.rd_marks(10, 3, 0, 1) + e.rd_marks(10, 0, 1, 1) + e.rd_marks(10, 1, 3, 1);`, `const none = e.rd_marks(10, 3, 0, 1) + e.rd_marks(10, 0, 1, 1) + e.rd_marks(10, 1, 3, 1) + hdr(e).getUint32(16, true);`);
s = once(s, `say('G-RD8', \`the marks against the rule (\${notes.join(' ')}): wrong marks, marks from a tier or a kind that does not exist, marks from an empty field; first tags \${g0.slice(0, 7).map((m) => m.tag).join(',')}\`, bad === 0 && none === 0 && empty === 0, \`\${bad} \${none} \${empty}\`);`, `say('G-RD8', \`the marks against the rule (written/lit: \${notes.join(' ')}): wrong marks, wrong counts of lit sites, marks from a tier or a kind that does not exist, marks from an empty field; first tags \${g0.slice(0, 7).map((m) => m.tag).join(',')}\`, bad === 0 && litBad === 0 && none === 0 && empty === 0, \`\${bad} \${litBad} \${none} \${empty}\`);`);
// G-RD9: the header without the read's own words (16..19 lit, 32..63 results)
s = once(s, `const parts = [u8(e, 0x300000, 32), u8(e, 0x300040, 192)];`, `const parts = [u8(e, 0x300000, 16), u8(e, 0x300014, 12), u8(e, 0x300040, 192)];`);
// G-RD11: the read and the table
s = once(s, `e.rd_field_ptr(4), e.rd_view_ptr(4), e.rd_view_ptr(0)];
  const want3 = [1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2, 0, 0, 0];`, `e.rd_field_ptr(4), e.rd_view_ptr(4), e.rd_view_ptr(0), e.rd_read(4, 1, 1, 1, 0.1), e.rd_read(0, 0, 0, 0, 0.1), e.rd_read(0, 1e101, 0, 0, 0.1), e.rd_read(0, NaN, 0, 1, 0.1), e.rd_read(0, 1, 0, 0, 1e7), e.rd_read(3, 1, 1, 1, 0.1), e.rd_hopcode(15), e.rd_hopcode(-1)];
  const want3 = [1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2, 0, 0, 0, 1, 2, 2, 2, 2, 0, -1, -1];
  const table = Array.from({ length: 15 }, (_, p) => e.rd_hopcode(p)), tableBad = table.filter((c, p) => c !== 4 * R.HOPS[p][0] + R.HOPS[p][1]).length;`);
s = once(s, `const bad = codes.filter((c, i) => c !== want2[i]).length + more.filter((c, i) => c !== want3[i]).length;`, `const bad = codes.filter((c, i) => c !== want2[i]).length + more.filter((c, i) => c !== want3[i]).length + tableBad;`);
// G-RD13: the read
s = once(s, `// ---------------------------------------------------------------- G-RD12: the cost`, `// ---------------------------------------------------------------- G-RD13: the read as one reader branch sees it
gate('G-RD13', () => {
  const U = 2 ** -53, L = 12, V = L ** 3; e.rd_init(L, 1, 0, 1, 0, Q, 0); const f0 = randomState(L, 130); field(e, 0).set(f0);
  const n = [0.3, -1.1, 0.7], ang = 0.37; const code = e.rd_read(0, n[0], n[1], n[2], ang); const got = field(e, 0).slice();
  // (a) bit for bit against the contract's order, the table's cosine, sine and axis taken as data
  const tb = f64(e, 0x301000, 5), co = tb[0], si = tb[1], ax = tb[2], ay = tb[3], az = tb[4]; const twin = new Float64Array(f0.length);
  const cmul = (a, b) => [a[0] * b[0] + (-a[1]) * b[1], a[1] * b[0] + a[0] * b[1]];
  for (let o = 0; o < f0.length; o += 12) for (let k = 0; k < 3; k++) { const u = [f0[o + 2 * k], f0[o + 2 * k + 1]], d = [f0[o + 6 + 2 * k], f0[o + 7 + 2 * k]];
    const du = cmul(d, [ax, -ay]), ud = cmul(u, [ax, ay]); const au = [u[0] * az + du[0], u[1] * az + du[1]], ad = [ud[0] - d[0] * az, ud[1] - d[1] * az];
    twin[o + 2 * k] = u[0] * co - (-au[1]) * si; twin[o + 2 * k + 1] = u[1] * co - au[0] * si; twin[o + 6 + 2 * k] = d[0] * co - (-ad[1]) * si; twin[o + 7 + 2 * k] = d[1] * co - ad[0] * si; }
  const bytes = diffBytes(new Uint8Array(got.buffer), new Uint8Array(twin.buffer));
  // (b) the table against the host's cosine and sine and the unit axis; the field against the closed form
  const r = Math.hypot(...n), tabErr = Math.max(Math.abs(co - Math.cos(ang)), Math.abs(si - Math.sin(ang)), Math.abs(ax - n[0] / r), Math.abs(ay - n[1] / r), Math.abs(az - n[2] / r)) / U;
  let amp = 0, worst = 0; const c = Math.cos(ang), sn = Math.sin(ang), bx = n[0] / r, by = n[1] / r, bz = n[2] / r;
  for (let o = 0; o < f0.length; o += 12) for (let k = 0; k < 3; k++) { const ur = f0[o + 2 * k], ui = f0[o + 2 * k + 1], dr = f0[o + 6 + 2 * k], di = f0[o + 7 + 2 * k]; amp = Math.max(amp, Math.hypot(ur, ui) + Math.hypot(dr, di));
    const aur = bz * ur + bx * dr + by * di, aui = bz * ui + bx * di - by * dr, adr = bx * ur - by * ui - bz * dr, adi = bx * ui + by * ur - bz * di;
    const w = [c * ur + sn * aui, c * ui - sn * aur, c * dr + sn * adi, c * di - sn * adr], g = [got[o + 2 * k], got[o + 2 * k + 1], got[o + 6 + 2 * k], got[o + 7 + 2 * k]];
    for (let i = 0; i < 4; i++) worst = Math.max(worst, Math.abs(w[i] - g[i])); }
  const closed = worst / (U * amp);
  // (c) undone by the opposite angle; four quarter turns about (1,1,1)
  e.rd_read(0, n[0], n[1], n[2], -ang); const undo = R.maxdiff(field(e, 0), f0) / (U * amp);
  for (let k = 0; k < 4; k++) e.rd_read(0, 1, 1, 1, Math.PI / 2); const four = R.maxdiff(field(e, 0), f0) / (U * amp);
  // (d) the reader's record on two branches, the read-walk explorer's independent program: 0.885684 + 0.045337 i and the three spreads
  const S = 28, mid = 14, th = Math.PI / 60; const br = (spin, eps) => { e.rd_init(S, 1, 0, 1, 0, Q, 0); field(e, 0)[12 * (mid + S * (mid + S * mid)) + 6 * spin] = 1; for (let h = 0; h < 15; h++) { e.rd_hop(1); e.rd_read(0, 1, 1, 1, eps * th); } return field(e, 0).slice(); };
  const acc = [0, 0, 0, 0]; let rec = null;
  for (const spin of [0, 1]) { const p = br(spin, 1), q = br(spin, -1); if (spin === 0) { let re = 0, im = 0; for (let k = 0; k < p.length; k += 2) { re += p[k] * q[k] + p[k + 1] * q[k + 1]; im += p[k] * q[k + 1] - p[k + 1] * q[k]; } rec = [re, im]; }
    for (const g of [p, q]) for (let z = 0; z < S; z++) for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { let w = 0; const o = 12 * (x + S * (y + S * z)); for (let k = 0; k < 12; k++) w += g[o + k] * g[o + k]; acc[0] += w / 4; acc[1] += w * ((x - mid) / 2) ** 2 / 4; acc[2] += w * ((y - mid) / 2) ** 2 / 4; acc[3] += w * ((z - mid) / 2) ** 2 / 4; } }
  const seen = Math.max(Math.abs(rec[0] - 0.885684), Math.abs(rec[1] - 0.045337), Math.abs(acc[1] - 1.280761), Math.abs(acc[2] - 2.088295), Math.abs(acc[3] - 1.253129));
  say('G-RD13', \`the read: differing bytes against the contract's order; table error, closed-form error, undo and four quarter turns in units of u times the largest amplitude (bars 2, 12, 12, 48); the record \${rec[0].toFixed(6)} + \${rec[1].toFixed(6)} i and spreads \${acc.slice(1).map((v) => v.toFixed(6)).join(' ')} against the explorer's (bar 5e-7)\`, code === 0 && bytes === 0 && tabErr <= 2 && closed <= 12 && undo <= 12 && four <= 48 && seen < 5e-7, \`\${bytes} \${tabErr.toFixed(2)} \${closed.toFixed(2)} \${undo.toFixed(2)} \${four.toFixed(2)} \${seen.toExponential(2)}\`);
});

// ---------------------------------------------------------------- G-RD12: the cost`);
writeFileSync(`${W}/t_reader.mjs`, s);
