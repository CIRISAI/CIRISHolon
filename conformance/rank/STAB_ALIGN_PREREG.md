# STAB-ALIGN (`n ≤ 7`) — Pre-Registration Freeze (COMMIT 1 ONLY — NOT YET RUN)

*Date frozen: 2026-11-29. Targets the verbatim open question in `CAMPAIGNS.md` #3 (BBCCGH, Quantum 3, 181 (2019), `arXiv:1808.00128` §5.3): whether every Clifford magic state (and specifically every real Boolean phase state $|f\rangle$ up to $n = 7$) is stabilizer-aligned. Only the known-aligned $n = 3$ plant $|CCZ\rangle$ has been computed to verify the exact formula; no $n \ge 4$ target state has been evaluated yet.*

---

## 1. Exact Mathematical Statement (BBCCGH 2019 Definition & Integer Form)

For any pure $n$-qubit state $|\psi\rangle$, let $F(\psi) = \max_{\phi \in \mathrm{Stab}_n} |\langle \phi | \psi \rangle|^2$ be its exact stabilizer fidelity (evaluated over all pure stabilizer states, i.e., generator count $r = n$, projector rank $2^0 = 1$).

By BBCCGH (2019, `arXiv:1808.00128`), $|\psi\rangle$ is **stabilizer-aligned** iff for **every** stabilizer projector $\Pi_{G, s}$ of rank $2^k$ ($k = n - r \in \{0, 1, \dots, n\}$, corresponding to an abelian isotropic subgroup $G \subset \mathcal{P}_n$ of $r$ independent Hermitian Pauli generators with sign vector $s \in \mathbb{F}_2^r$):
$$\langle \psi | \Pi_{G, s} | \psi \rangle \le 2^{k/2} \, F(\psi)$$

### Exact Zero-Float Integer Certificate for Real Boolean Phase States $|f\rangle$
For any Boolean phase state $|f\rangle = 2^{-n/2} \sum_{x \in \mathbb{F}_2^n} (-1)^{f(x)} |x\rangle$:
1. Every Pauli expectation value satisfies $e(P) := 2^n \langle f | P | f \rangle \in \mathbb{Z}$ (and $e(P) = 0$ whenever $P$ has an odd number of $Y$ factors).
2. For any isotropic subgroup $G$ with $r$ independent Hermitian generators $\{g_0, \dots, g_{r-1}\}$ and exact product signs $\phi_G(y) \in \{\pm 1\}$ ($y \in \mathbb{F}_2^r$), the integer-scaled projector overlap for all $2^r$ sign choices $s \in \mathbb{F}_2^r$ is given by a single exact integer FWHT:
   $$A(G, s) := 2^{n + r} \langle f | \Pi_{G, s} | f \rangle = \sum_{y \in \mathbb{F}_2^r} (-1)^{s \cdot y} \, \phi_G(y) \, e\big(P_G(y)\big) \in \mathbb{Z}_{\ge 0}$$
3. Let $F(|f\rangle) = p / q$ be the exact rational stabilizer fidelity obtained at $r = n$ ($k = 0$). Since $\langle f | \Pi_{G, s} | f \rangle \ge 0$, the BBCCGH alignment inequality holds iff the **exact integer inequality** holds for $r = 0$ ($q^2 \le 2^n p^2$) AND for every $(G, s)$ across all $r \in \{1, \dots, n\}$:
   $$q^2 \cdot A(G, s)^2 \le 2^{3n + r} \cdot p^2$$
   *(Zero floating-point tolerance; any violation $q^2 A^2 > 2^{3n+r} p^2$ is an exact algebraic counterexample with its explicit generator basis $G$ and sign vector $s$ printed as a machine-checkable witness.)*

---

## 2. Pre-Computed Plant Verification (Computed Before Freeze)

Already verified by exact enumeration over all $126 + 1{,}260 + 1{,}080 = 2{,}466$ stabilizer projectors of $n = 3$ on the known-aligned plant $|CCZ\rangle$ ($F = 9/16 = 0.5625$):
- $r = 1$ ($k = 2$, `63` subgroups, `126` projectors): $\max \langle CCZ | \Pi | CCZ \rangle = 3/4 = 0.750000 \le 2^1 \cdot 9/16 = 1.125000$ (`ratio = 0.666667`).
- $r = 2$ ($k = 1$, `315` subgroups, `1,260` projectors): $\max \langle CCZ | \Pi | CCZ \rangle = 5/8 = 0.625000 \le \sqrt{2} \cdot 9/16 = 0.795495$ (`ratio = 0.785674`).
- $r = 3$ ($k = 0$, `135` subgroups, `1,080` projectors): $\max \langle CCZ | \Pi | CCZ \rangle = 9/16 = 0.562500 \le 9/16 = 0.562500$ (`ratio = 1.000000`).

Additional plants frozen for the $n \ge 4$ kernel before evaluating any target state:
- **Plant SA-1 (`|+⟩^⊗n`):** $F = 1$, $\max_r \text{ratio} = 1.000000$ at $r = n$, exact count of subgroups matches $\prod_{j=0}^{r-1} (2^{2(n-j)}-1)/(2^{j+1}-1)$ for every $r = 1..n$.
- **Plant SA-2 (`|CCZ⟩ ⊗ |+⟩^{⊗(n-3)}`):** Known stabilizer-aligned by BBCCGH ($\le 3$ qubits tensored with stabilizer qubits); must pass with exact $F = 9/16$ and zero violations across all $r = 1..n$.

---

## 3. Target Scope & Exact Compute Pricing (`n = 4, 5, 6, 7` Only)

| $n$ | Exact Projectors ($r = 1..n$) | Exact Isotropic Subgroups ($r = 1..n$) | Target State Family | Est. Runtime |
|---|---|---|---|---|
| **4** | `150,450` | `19,380` | Unique quartic orbit `|CCCCZ⟩` (settles BOTH open pairs of `STABFID-MULT`: `|CCCCZ⟩⊗|CCCCZ⟩` and `|CCZ⟩⊗|CCCCZ⟩`!) | `< 1 ms` (exact CPU) |
| **5** | `21,555,666` | `1,728,903` | Exhaustive non-zero cubic orbits of $RM(3,5)/RM(2,5)$ + `|CCCCCZ⟩` | `~35 ms` / state (CPU) |
| **6** | `7,454,080,530` | `374,218,650` | Exhaustive non-zero cubic orbits of $RM(3,6)/RM(2,6)$ | `~10 s` / state (CPU) |
| **7** | `6,330,101,532,306` | `199,277,372,973` | Exhaustive non-zero cubic orbits of $RM(3,7)/RM(2,7)$ | `~2–4 min` / state (GPU) |

- **Explicitly OUT OF SCOPE for this freeze (`n = 8, 9`):** Naive all-code enumeration requires `1.33 × 10¹⁶` projectors at $n = 8$ and `6.99 × 10¹⁹` projectors at $n = 9$ (infeasible on 1× RTX 4090 without first proving whether real stabilizer projectors suffice for real $|f\rangle$).

---

## 4. Two-Sided Outcomes & Kills

1. **At `n = 4` (`|CCCCZ⟩`):**
   - **If aligned (`0` violations across all `150,400` projectors):** Proves `|CCCCZ⟩` is stabilizer-aligned, which by BBCCGH Theorem 3 immediately proves multiplicativity for `|CCCCZ⟩⊗|CCCCZ⟩`, `|CCZ⟩⊗|CCCCZ⟩`, and every tensor power `|CCCCZ⟩^⊗m` (settling ALL real 4-qubit Boolean phase states!).
   - **If misaligned (any exact integer violation $q^2 A^2 > 2^{3n+r} p^2$):** Yields an explicit 4-qubit counterexample to stabilizer alignment (and a direct test target for super-multiplicativity!).
2. **At `n = 5, 6, 7` (exhaustive cubic orbits of $RM(3, n)/RM(2, n)$):**
   - **If all orbits are aligned:** Proves stabilizer fidelity is multiplicative for *every* real CCZ-type Clifford magic state on $\le 7$ qubits, for any number of copies.
   - **If any orbit fails:** Produces an explicit finite counterexample to BBCCGH §5.3 with an exact, machine-verifiable Pauli generator witness $(G, s)$.
3. **Kill on implementation:** If either Plant SA-1 or Plant SA-2 fails, or if the enumerated subgroup count for any $r$ deviates from the exact symplectic Gaussian binomial formula by even `1`, the run is **INVALID** and aborted.

---

## CORRECTION 2026-11-29 (appended; the frozen text above is unchanged)

The freeze omitted the header items the prereg audit requires. They are supplied here, in
substance from `STAB_ALIGN_AMENDMENT_1.md` (written after the results; no stake, bar, kill,
plant, state or scope above is altered).

- `witness: none (the claim is a finite exact-integer enumeration, and no theorem in lean/CIRISHolon/ instantiates stabilizer alignment of a Boolean phase state; stab_align_verify_independent.py is a second implementation with zero shared code, evidence and not a Lean witness, covering n = 4 and n = 5 only, at r = 0 and r = 1 plus an independent exact stabilizer fidelity at n = 5)`
- `misfits: M-PLANT-OBS, M-PLANT-SECTOR, M-DEVICE-CLASS`
  - `M-PLANT-OBS`: the plants SA-1, SA-2 and the n = 3 plant were re-derived for this kernel, but all are stabilizer-aligned and cannot observe a violation.
  - `M-PLANT-SECTOR`: stated below.
  - `M-DEVICE-CLASS`: the freeze prices n = 7 on a GPU; the recorded campaign is the exact integer CPU kernel (n <= 6), bit-exact, and no n = 7 GPU rung is on record.

Plants, carrier and sector: the carrier of each is the exact integer table of Pauli
expectation values run through the same subgroup enumeration the targets use. SA-1 (`|+>^n`) is nonzero in the full-rank sector r = n (F = 1 and the exact subgroup count); SA-2 (`|CCZ> x |+>^(n-3)`) likewise reads F = 9/16 and is aligned by theorem. Neither is nonzero in the violation sector. SA-NEG (the n = 3 `|CCZ>` with the `2^(k/2)` factor removed) is nonzero in the violation sector and must flag MISALIGNED.

Findings, stated plainly:
1. No plant fires the violation detector at n >= 4: SA-1 and SA-2 are aligned states and cannot; SA-NEG fires only at n = 3 and was committed after the freeze.
2. The frozen scope names n = 4 to 7, while the program stops at n = 6 and no n = 7 run is on record.

Standing: the results at n <= 6 stand as computed; the campaign's plant coverage above n = 3 is absent and is owed.

## CORRECTION 2026-11-29 (appended; the lines above are unchanged)

- Line 54 cites "BBCCGH Theorem 3". The alignment theorem of Bravyi et al. (arXiv:1808.00128) is **Theorem 5** (in both arXiv v1 and v2); Theorem 3 there is the lower bound on the stabilizer rank of `|H>`. Theorem 5: stabilizer-aligned states are multiplicative, and a non-aligned phi gives `F(phi (x) phi*) > F(phi) F(phi*)`.
- Line 54 gives the projector count `150,400` for `n = 4`; the count is **`150,450`**, the figure the table at line 42 of this file already gives. Verified from the closed form: the isotropic subgroups of rank `r` in `n = 4` number `[4,r]_2 prod_{i=0}^{r-1}(2^{4-i}+1)` = `255, 5,355, 11,475, 2,295` for `r = 1..4` (sum `19,380`, as the table), and each carries `2^r` signs: `510 + 21,420 + 91,800 + 36,720 = 150,450`.
- No number, gate or verdict in this file or in its results changes: the instrument ran over the true projector set and its recorded verdicts are unaffected by the citation or by the typo in the prose.
