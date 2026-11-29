#!/usr/bin/env python3
"""
GAUGE-3D-Z2 — Exact 3+1D Compact Z2 Kogut-Susskind Lattice Gauge Vacuum.

Spatial geometry: 2-cube 3D stack (2 x 1 x 1 unit cells in 3D space):
  - 12 vertices (3 x 2 x 2 grid)
  - 20 undirected spatial links
  - 11 spatial plaquettes (6 on cube 1 + 6 on cube 2 - 1 shared interior face)
  - 2 Bianchi cube identities -> 11 - 2 = 9 independent plaquette generators
  - Exact Gauss's-law-invariant physical Hilbert space: dim = 2^9 = 512 states!

Hamiltonian (Kogut-Susskind 3+1D):
    H = g^2 * sum_{l=1..20} (1 - sigma_x(l))/2  -  (1/g^2) * sum_{p=1..11} B_p
where B_p = prod_{l in d(p)} sigma_z(l) flips all 4 links around plaquette p.

Plants:
  - Plant G3D-A (magnetic OFF, 1/g^2 = 0): exact E0 = 0, <W_plaq> = 0, gap = 4 * g^2
  - Plant G3D-B (electric OFF, g^2 = 0):   exact <W_plaq> = 1.0, <W_2x1> = 1.0
  - Plant G3D-C (Gauss's law):             max_v |<G_v> - 1| = 0 across all 512 basis states
"""
import numpy as np
from scipy.linalg import eigh


def build_3d_two_cube():
    # Vertices on (x in {0,1,2}, y in {0,1}, z in {0,1}) -> 12 vertices
    verts = [(x, y, z) for x in range(3) for y in range(2) for z in range(2)]
    v_idx = {v: i for i, v in enumerate(verts)}

    # Undirected links (20 total)
    links = []
    for x, y, z in verts:
        if x + 1 < 3:
            links.append((v_idx[(x, y, z)], v_idx[(x + 1, y, z)]))
        if y + 1 < 2:
            links.append((v_idx[(x, y, z)], v_idx[(x, y + 1, z)]))
        if z + 1 < 2:
            links.append((v_idx[(x, y, z)], v_idx[(x, y, z + 1)]))
    l_idx = {e: i for i, e in enumerate(links)}
    assert len(links) == 20

    def edge(a, b):
        u, v = v_idx[a], v_idx[b]
        return l_idx[(min(u, v), max(u, v))]

    # 11 spatial plaquettes (xy, xz, yz faces)
    plaqs = []
    # 4 xy faces (x in {0,1}, z in {0,1})
    for x in range(2):
        for z in range(2):
            plaqs.append([
                edge((x, 0, z), (x + 1, 0, z)),
                edge((x + 1, 0, z), (x + 1, 1, z)),
                edge((x, 1, z), (x + 1, 1, z)),
                edge((x, 0, z), (x, 1, z)),
            ])
    # 4 xz faces (x in {0,1}, y in {0,1})
    for x in range(2):
        for y in range(2):
            plaqs.append([
                edge((x, y, 0), (x + 1, y, 0)),
                edge((x + 1, y, 0), (x + 1, y, 1)),
                edge((x, y, 1), (x + 1, y, 1)),
                edge((x, y, 0), (x, y, 1)),
            ])
    # 3 yz faces (x in {0,1,2})
    for x in range(3):
        plaqs.append([
            edge((x, 0, 0), (x, 1, 0)),
            edge((x, 1, 0), (x, 1, 1)),
            edge((x, 0, 1), (x, 1, 1)),
            edge((x, 0, 0), (x, 0, 1)),
        ])
    assert len(plaqs) == 11

    # Convert each plaquette to a 20-bit link-flip mask
    plaq_masks = []
    for p in plaqs:
        m = 0
        for li in p:
            m |= (1 << li)
        plaq_masks.append(m)

    # Extended 2x1 Wilson loop on bottom xy face (spanning both cubes: 6 links!)
    w2x1_mask = plaq_masks[0] ^ plaq_masks[2]  # (x=0,z=0) XOR (x=1,z=0)

    # Enumerate exact Gauss's-law-invariant physical basis via BFS from vacuum (0)
    visited = {0: 0}
    states = [0]
    queue = [0]
    while queue:
        s = queue.pop()
        for pm in plaq_masks:
            ns = s ^ pm
            if ns not in visited:
                visited[ns] = len(states)
                states.append(ns)
                queue.append(ns)

    assert len(states) == 512, f"Expected 2^9=512 physical 3+1D states, got {len(states)}"

    # Verify Gauss's law G_v = +1 on ALL 12 vertices for ALL 512 states (Plant G3D-C)
    max_gauss_err = 0
    for v in range(12):
        inc = [i for i, (a, b) in enumerate(links) if a == v or b == v]
        for s in states:
            parity = sum((s >> li) & 1 for li in inc) & 1
            max_gauss_err = max(max_gauss_err, parity)

    return states, visited, plaq_masks, w2x1_mask, max_gauss_err


def solve_3d_z2(g2, inv_g2, states, visited, plaq_masks, w2x1_mask):
    dim = len(states)
    H = np.zeros((dim, dim), dtype=np.float64)
    for i, s in enumerate(states):
        H[i, i] = g2 * bin(s).count("1")
        for pm in plaq_masks:
            j = visited[s ^ pm]
            H[i, j] -= inv_g2

    evals, evecs = eigh(H)
    psi0 = evecs[:, 0]
    gap = float(evals[1] - evals[0])

    # Measure <W_plaq> (mean over all 11 spatial plaquettes) and <W_2x1>
    w_plaq = 0.0
    for pm in plaq_masks:
        acc = 0.0
        for i, s in enumerate(states):
            acc += psi0[i] * psi0[visited[s ^ pm]]
        w_plaq += acc
    w_plaq /= len(plaq_masks)

    w_2x1 = 0.0
    for i, s in enumerate(states):
        w_2x1 += psi0[i] * psi0[visited[s ^ w2x1_mask]]

    e_flux = float(sum((psi0[i] ** 2) * bin(s).count("1") for i, s in enumerate(states))) / 20.0
    return float(evals[0]), gap, float(w_plaq), float(w_2x1), e_flux


def main():
    states, visited, plaq_masks, w2x1_mask, max_gauss_err = build_3d_two_cube()
    print(f"=== GAUGE-3D-Z2: Exact 3+1D Compact Z2 Kogut-Susskind Lattice ===")
    print(f"Geometry: 2-cube 3D stack (12 verts, 20 links, 11 plaquettes, dim={len(states)})")
    print(f"Plant G3D-C (Gauss's law G_v=+1 across all 12 verts x 512 states): max_err = {max_gauss_err}")
    assert max_gauss_err == 0

    # Plant G3D-A: Magnetic OFF (1/g^2 = 0, g^2 = 1.0)
    e0_a, gap_a, wp_a, w2_a, _ = solve_3d_z2(1.0, 0.0, states, visited, plaq_masks, w2x1_mask)
    print(f"Plant G3D-A (B=0, g^2=1):  E0={e0_a:.6e}, gap={gap_a:.6f} (exact 4.0), <W_plaq>={wp_a:.6e}")
    assert abs(e0_a) < 1e-12 and abs(gap_a - 4.0) < 1e-12 and abs(wp_a) < 1e-12

    # Plant G3D-B: Electric OFF (g^2 = 0, 1/g^2 = 1.0)
    e0_b, gap_b, wp_b, w2_b, _ = solve_3d_z2(0.0, 1.0, states, visited, plaq_masks, w2x1_mask)
    print(f"Plant G3D-B (E=0, 1/g^2=1): E0={e0_b:.6f} (exact -11.0), <W_plaq>={wp_b:.6f}, <W_2x1>={w2_b:.6f}")
    assert abs(e0_b + 11.0) < 1e-12 and abs(wp_b - 1.0) < 1e-12 and abs(w2_b - 1.0) < 1e-12

    print("\n3+1D Coupling Sweep (x = 1/g^2):")
    print(f"{'x=1/g^2':>8} | {'E0':>10} | {'Gap(3+1D)':>10} | {'<W_plaq>':>9} | {'<W_2x1>':>9} | {'<e_link>':>8}")
    print("-" * 68)
    gaps = []
    for x in [0.05, 0.15, 0.30, 0.50, 0.70, 0.90, 1.15, 1.50, 2.20, 4.00]:
        g2 = 1.0 / np.sqrt(x)
        inv_g2 = np.sqrt(x)
        e0, gap, wp, w2, ef = solve_3d_z2(g2, inv_g2, states, visited, plaq_masks, w2x1_mask)
        gaps.append((x, gap, wp, w2))
        print(f"{x:8.2f} | {e0:10.4f} | {gap:10.4f} | {wp:9.5f} | {w2:9.5f} | {ef:8.4f}")

    min_gap = min(gaps, key=lambda t: t[1])
    print(f"\n3+1D Glueball Gap Dip: {gaps[0][1]:.3f} -> {min_gap[1]:.3f} (at x={min_gap[0]:.2f}) -> {gaps[-1][1]:.3f}")
    print(f"3+1D Wilson Loop Confinement->Deconfinement: <W_plaq> {gaps[0][2]:.4f} -> {gaps[-1][2]:.4f}, <W_2x1> {gaps[0][3]:.4f} -> {gaps[-1][3]:.4f}")
    print("VERDICT: PASS (GAUGE-3D-Z2 exact 3+1D compact gauge vacuum certified)")


if __name__ == "__main__":
    main()
