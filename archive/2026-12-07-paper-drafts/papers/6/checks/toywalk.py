"""Python port of the record's two-flavour walk (engine/crates/holon-baryo/src/walk.rs) for the paper's checks.
Single-threaded numpy.  Source, tick data, edges and the walk follow the Rust line for line; tick_data is vectorised."""
import numpy as np
from scipy.special import kve

Z0, Z1, NZ = 1e-2, 60.0, 8000

def geomspace(a, b, n):
    v = np.exp(np.log(a) + (np.log(b) - np.log(a)) * np.arange(n) / (n - 1))
    v[0] = a; v[-1] = b
    return v

def cumtrapz(f, x):
    c = np.zeros_like(x)
    c[1:] = np.cumsum(0.5 * (f[1:] + f[:-1]) * np.diff(x))
    return c

def source(K, z0=None, Ni=None):
    """Record's source(K); with z0 given, FIRST-HEAT-1's late start (no bath below i_s, x = Ni - Neq(z_s) at i_s)."""
    z = geomspace(Z0, Z1, NZ)
    k1 = kve(1, z); k2 = kve(2, z)
    w = 0.25 * K * z**3 * k1 * np.exp(-z)
    x = np.zeros(NZ)
    i_s = 0
    if z0 is not None:
        i_s = int(np.argmax(z >= z0))
        neq = 0.5 * z[i_s]**2 * k2[i_s] * np.exp(-z[i_s])
        x[i_s] = Ni - neq
    for i in range(i_s, NZ - 1):
        zm = np.sqrt(z[i + 1] * z[i]); h = z[i + 1] - z[i]
        k1m, k2m = kve(1, zm), kve(2, zm)
        dm = K * zm * k1m / k2m
        fm = 0.5 * zm * zm * k1m * np.exp(-zm)
        e = np.exp(-dm * h)
        x[i + 1] = x[i] * e + fm * (1.0 - e) / dm
    g = K * z * k1 / k2 * x
    if z0 is not None:
        g[:i_s] = 0.0; w[:i_s] = 0.0
        wc = np.zeros(NZ); wc[i_s:] = cumtrapz(w[i_s:], z[i_s:])
    else:
        wc = cumtrapz(w, z)
    return dict(z=z, g=g, w=w, wc=wc, i_s=i_s)

def edges_geo(n, phase=0.0):
    k0 = int(np.ceil(n * np.log(Z0) - phase)); k1 = int(np.floor(n * np.log(Z1) - phase))
    e = [Z0]
    for k in range(k0, k1 + 1):
        v = np.exp((k + phase) / n)
        if Z0 * (1 + 1e-12) < v < Z1 * (1 - 1e-12):
            e.append(v)
    e.append(Z1)
    return np.array(e)

def edges_tau(nm, zmin, zmax):
    kmax = int(np.ceil((zmax**2 - zmin**2) * nm / 2)) + 2
    zk = np.sqrt(zmin**2 + 2.0 * np.arange(kmax) / nm)
    zk = zk[zk < zmax * (1 - 1e-12)]
    return np.append(zk, zmax)

def tick_data(s, edges):
    z, g, wc = s['z'], s['g'], s['wc']
    a, b = edges[0], edges[-1]
    inner = z[(z > a) & (z < b)]
    inner = inner[~np.isin(inner, edges)]
    P = np.sort(np.concatenate([edges, inner]))
    gP = np.interp(P, z, g); WP = np.interp(P, z, wc)
    frame = np.searchsorted(edges, P[:-1], side='right') - 1
    Wend = np.interp(edges[1:], z, wc)
    Wa = np.interp(edges[:-1], z, wc)
    We = Wend[frame]
    seg = 0.5 * (gP[:-1] * np.exp(-(We - WP[:-1])) + gP[1:] * np.exp(-(We - WP[1:]))) * np.diff(P)
    m = len(edges) - 1
    sv = np.bincount(frame, weights=seg, minlength=m)
    om = Wend - Wa
    h = np.diff(edges)
    return om, sv, h

def walk_ticks(om, sv, hread, p, kap, order, y0=(0.0, 0.0, 0.0)):
    """Final trace A+B.  hread[k] is the read width used in frame k (for Sym the merged half widths)."""
    s2 = 2.0 * np.sqrt(p * (1 - p)); c2 = 2.0 * p - 1.0
    A, B, X = y0
    eo = np.exp(-om); eh = np.exp(-0.5 * om); er = np.expm1(-kap * np.asarray(hread))
    m = len(om)
    for k in range(m):
        if order == 'RE':
            c = 0.5 * s2 * (A - B) + c2 * X; f = er[k] * c
            A += f * s2; B -= f * s2; X += f * c2
            A = A * eo[k] + sv[k]; X *= eh[k]
        else:  # ER and Sym: evolve then read
            A = A * eo[k] + sv[k]; X *= eh[k]
            c = 0.5 * s2 * (A - B) + c2 * X; f = er[k] * c
            A += f * s2; B -= f * s2; X += f * c2
    return A + B

def walk(s, p, kap, edges, order):
    om, sv, h = tick_data(s, edges)
    if order == 'Sym':
        nxt = np.append(h[1:], 0.0)
        hr = 0.5 * (h + nxt)
    else:
        hr = h
    return walk_ticks(om, sv, hr, p, kap, order)
