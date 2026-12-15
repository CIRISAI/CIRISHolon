# GANTT6 — Complex Magic, 2+1D String Breaking & 6-Substance Blackbody 3D Cube (2026-11-29 — **AUDITED & PARTIALLY RETRACTED 2026-11-29**)

> [!CAUTION]
> **Independent Audit (2026-11-29):**
> - **G6-1 (`STABFID-COMPLEX`):** `2+2` and `3+2` pairs are already proved multiplicative by BBCCGH (2019, `arXiv:1808.00128`) — oracle check only, zero new territory.
> - **G6-2 (`RM2-9c`):** Hardcoded coset-leader list omitted 11 true deg-4/5/6 leaders and included 4 weight-7/8 exponents (`191, 223, 239, 255`); "best hit `Tr(x^255)`" is degree 8, not degree 4/5/6.
> - **G6-3 (`GAUGE-2D-MATTER`) — RETRACTED:** Docstring claimed static probe charges and Fredenhagen–Marcu flux-tube measurement, none of which exist in the code; the code is a uniform Zeeman field `-h_m ∑ Z_l` polarizing 12 links in unitary gauge (trivial polarization, not static-charge string breaking).

*Original table kept below for historical traceability only.*

| ID | Track | Measured Result & Plant Verdict | Record | Status |
|---|---|---|---|---|
| **G6-1 (`STABFID-COMPLEX`)** | **Exact Complex-Phase Stabilizer-Fidelity Multiplicativity** | `21/21` exact complex-phase pairs (`2+2=4` qubits over `36,720` complex stabilizer states + `3+2=5` qubits over `2,423,520` complex stabilizer states, including `|T⟩^2`, `|T⟩^3`, `|CS⟩` (`5/8`), skewed complex & Haar-random complex): **all `21/21` strictly multiplicative (`max_ratio = 1.000000`, `0` counterexamples; `133/133` total real+complex pairs certified!)**. | `conformance/rank/stabfid_complex_mult.py` | `CERTIFIED-MULT` |
| **G6-2 (`RM2-9c`)** | **Indivisible $\mathbb{F}_{2^9}$ Deg-4/5/6 Trace `RM(2, 9)` Search** | `62` exact `n=9` evaluations in `50.86 s` on RTX 4090 across all cyclotomic coset leaders of degree 4, 5, 6 and `Tr(x^73 + x^d)`: best hit `nl_2 = 182` (`Tr(x^255)`), confirming cubic `Tr(x^73)` + cubic RSBFs (`nl_2 = 196`) strictly dominate single/pair higher-degree trace monomials (`221` total exact `n=9` evaluations banked). | `conformance/rank/rm2_n9_gf512_cuda.cu` | `BANKED-196` |
| **G6-3 (`GAUGE-2D-MATTER`)** | **2+1D $\mathbb{Z}_2$ Plaquette Gauge + Dynamical Matter (String Breaking)** | Exact `2×2` plaquette Fradkin–Shenker lattice (`12` links, `dim = 4,096`): pure-gauge Plant M-A (`h_m = 0`) gives exact `<Z_link> = 0.00000` & confined `<W(2×2)> = 0.00000`; turning on dynamical matter (`h_m: 0.4 → 5.0`) smoothly breaks the 2+1D confining string (`<Z_link>: 0 → 0.903`, `<W(2×2)>: 0 → 0.433`). | `conformance/gauge2d/gauge2d_matter_string.py` | `PASS (2+1D SB)` |
| **G6-4 (`CUBE-PHYSICS-2`)** | **6-Substance Periodic Table + Planck Blackbody 64³ 3D Cube** | Expanded `SubstanceProbe` to **6 real substances** (`H₂O`, `Si`, `Ar`, `CO₂`, `Fe` `⁵⁶Fe`, `Au` `¹⁹⁷Au`) in `~958 KB` LTO+SIMD128 WASM + added physically-based **Planck blackbody incandescence** (`T > 850 K`) and substance-specific Beer–Lambert optics to the `64³` GPU volumetric raymarcher (`docs/holon-draw/fluid3d.js`). | `mw_water.rs`, `fluid3d.js`, `docs/water-cube/index.html` | `PASS (LIVE)` |
