import fs from 'node:fs';
const F = '/tmp/claude-0/s/139123152730/scratchpad/digests/paper-define-derive.md';
let t = fs.readFileSync(F, 'utf8');
const reps = [
// header
["(Eric Moore, 19 December 2026, tag `one-walk`). Marks (L71-86): Lean (proved and checked in Lean 4; a definition: stated in Lean and checked), computed, open, principle; the paper-proof mark (L35) is never used. [LEAN] = read from",
 "(Eric Moore, 19 December 2026, tag `one-walk`). Marks (L71-86): Lean (proved and checked in Lean 4; a definition: stated and checked), computed, open, principle; the paper-proof mark (L35) is never used. [LEAN] = from"],
// 2.1
["the mover (all forward) gives (F_r psi)(x) = psi(x-(2,2,2)).", "the mover gives (F_r psi)(x)=psi(x-(2,2,2))."],
// 2.4
["- 2.4 Three copies: turns whose angles add, with turn_1(32)=turn_2(32)=z central, z^2=1, turn_3(64)=1, give U(q+32j(1,1,1))=U(q), j=0,1,2; the walk has z=-1.",
 "- 2.4 Three copies: for turns whose angles add, with turn_1(32)=turn_2(32)=z central, z^2=1, turn_3(64)=1: U(q+32j(1,1,1))=U(q), j=0,1,2; the walk's z=-1."],
// 2.9
["- 2.9 Antimatter's order: with R_theta the read on the colour axis and T the travel, the walk's CPT map sends (R_theta T)^-1 to T R_theta: \"travel then read\" becomes \"read then travel\".",
 "- 2.9 Antimatter's order: the walk's CPT map sends (R_theta T)^-1 to T R_theta (R_theta the read on the colour axis, T the travel): \"travel then read\" becomes \"read then travel\"."],
// 2.13
["[LEAN `BeatNodes.orbitCodes`; CHK] in that order: origin (+); (+-pi/3)e_a (-); (+-2pi/3)e_a (+); pi e_a (-); (pi,pi,0) type (+); (pi,pi,pi) (-); (+-pi/2)^3 with sign product +1 (+), -1 (-); eps*theta_g and eps*(pi-theta_g) with eps_1eps_2eps_3=-1 (both -), theta_g=arcsin((sqrt5-1)/2)=0.2121pi.",
 "[LEAN `BeatNodes.orbitCodes`; CHK] in that order, with the sign: origin +; (+-pi/3)e_a -; (+-2pi/3)e_a +; pi e_a -; (pi,pi,0) type +; (pi,pi,pi) -; (+-pi/2)^3 of sign product +1 +, of -1 -; eps*theta_g and eps*(pi-theta_g), eps_1eps_2eps_3=-1, both -; theta_g=arcsin((sqrt5-1)/2)=0.2121pi."],
// 2.19
["(A2) \"The cyclic hull of the retained space is the least invariant extension, and on a finite dimension with injective evolution it is reversible.\" (A3) covariant links; (A4) no CP from rank-one forms.",
 "(A2) The cyclic hull of the retained space is the least invariant extension, reversible on a finite dimension with injective evolution. (A3) covariant links; (A4) no CP from rank-one forms."],
// 2.21
["- 2.21: \"the frame at momenta (m_1 k_1, m_2 k_2, m_3 k_3) equals the frame at (k_1, k_2, k_3) driven by whole steps (m_1, m_2, m_3), in which every step along axis a is the turn applied m_a times.\"",
 "- 2.21: for turns whose angles add, the frame at momenta (m_a k_a) equals the frame at k \"driven by whole steps (m_1, m_2, m_3), in which every step along axis a is the turn applied m_a times.\""],
// C.2
["- C.2 (computed): one frame repeated, a fresh reader each frame, at the two strengths that make a frame's third of the bit: Delta_3 = -1.5537e-6 and -5.5790e-6, bars near 1e-13.",
 "- C.2 (computed): one frame repeated, a fresh reader each frame, at a frame's third of the bit: Delta_3 = -1.5537e-6 and -5.5790e-6, bars near 1e-13."],
// 2.38/2.39 merge
["- 2.38 (remark): hot start: thermal gravitons today at 0.70 K, Delta N_eff=0.0194.\n- 2.39 (remark): partners near 0.8 to 2.8 TeV, tan beta near 49.",
 "- 2.38, 2.39 (remarks): hot start: thermal gravitons today at 0.70 K, Delta N_eff=0.0194; partners near 0.8 to 2.8 TeV, tan beta near 49."],
// A1
["- A1 D (1.1-1.3): space is Z^3 in half-cells; time is discrete steps; values lie in an abelian group, split per direction into a forward and a back part.",
 "- A1 D (1.1-1.3): space is Z^3 in half-cells, time is discrete steps, values lie in an abelian group split per direction into forward and back parts."],
// A11
["P2 a pass's dose is the time in the plane (computed, to 0.74 % and 0.37 %); P3 one shared heavy state (seesaw); P4 the read is its own CPT image.",
 "P2 dose = time in the plane (computed, to 0.74 % and 0.37 %); P3 one shared heavy state (seesaw); P4 the read is its own CPT image."],
// A14
["- A14 I (L298, L489): the carrier, \"the walk with its read placed in the frame\"; that the formulas of 2.5, 2.8, 2.9, 2.24 are the walk's \"is not part of the checked statement\".",
 "- A14 I (L298, L489): the carrier, \"the walk with its read placed in the frame\"; that the formulas of 2.5, 2.8, 2.9, 2.24 are the walk's is unchecked."],
// S4 length
["- Length: only Lemma 2.18 (2sqrt(k) Planck lengths hold k nats) with Ruling 2.35(c), the step holds ln 16 nats: [CHK] 2sqrt(ln 16)=3.3302 Planck lengths. The cell, 4sqrt(ln 2)/3=1.110 Planck lengths, is Prediction 5.23 (L1491-1493, outside these lines).",
 "- Length: only Lemma 2.18 with Ruling 2.35(c): the step holds ln 16 nats, [CHK] 2sqrt(ln 16)=3.3302 Planck lengths. The cell, 4sqrt(ln 2)/3=1.110 Planck lengths, is Prediction 5.23 (L1491-1493, outside these lines)."],
// S5 2.27
["- Prop 2.27 (Lean): \"A cell holds a set of up to three walkers. Its statistics, labelled, fermionic or bosonic, are defined and counted; under exclusion the count is C(|C|,N), zero for N > |C|.\"",
 "- Prop 2.27 (Lean): \"A cell holds a set of up to three walkers. Its statistics, labelled, fermionic or bosonic, are defined and counted\"; under exclusion C(|C|,N) states."],
// S5 classA
["- `classA`: spin = diag(+1 on spin 0, -1 on spin 1); walkOn = nAxis at site 0 only (A^2 a projector); walkAll = nAxis at every site;",
 "- `classA`: spin = diag(+1,-1) on the spin; walkOn = nAxis at site 0 only; walkAll = nAxis at every site;"],
// S7 view
["What a view keeps:\n- L247 (retained view, 1.10) and L585 (2.19).\n", "What a view keeps (also L247 at 1.10, L585 at 2.19):\n"],
// S7 L113
["- L113: \"no lone held pattern on the eight-site grid holds 1/3 or 2/3 at any step where it is held (0 of 108)\". \"Fractional charge is held by the trio alone, from the walk itself.\"",
 "- L113: no lone held pattern holds a third (0 of 108). \"Fractional charge is held by the trio alone, from the walk itself.\""],
];
let miss = 0;
for (const [a, b] of reps) {
  const n = t.split(a).length - 1;
  if (n !== 1) { console.log('MISS', n, a.slice(0, 60)); miss++; continue; }
  t = t.replace(a, b);
}
if (!miss) fs.writeFileSync(F, t);
console.log('applied', reps.length - miss, 'of', reps.length);
