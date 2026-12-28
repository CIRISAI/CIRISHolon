# What of the pack's three-atom form the kernel could spare, on the pack's own scorer, its numbers left as they are:
# fewer rounds in place of the end, the oxygen's dipole on the law's bent seat, and the atoms' answer between near waters
# alone with one seat a water past a switch from lo to hi bohr between the oxygens.
import sys, numpy as np; sys.path.insert(0, '/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/fourth/pack')
import forms as f
def atoms(P, w, K=None, last=1.0, oseat=False, lo=None, hi=None, p=f.PAR):
    aL, aT, wo, wh, wf, ds = p; Ax = f.axes(P); n, m = P.shape[:2]; N = 3 * m; own = np.repeat(np.arange(m), 3); AL = np.array(w['al'])
    seat = f.seat0 + ds; q = w['mu'] / (2 * (f.arm * f.c_ - seat)); Q = np.array([-2 * q, q, q]); src = np.stack([P[:, :, 0] + Ax[..., 2] * seat, P[:, :, 1], P[:, :, 2]], 2)
    S = (src if oseat else P).reshape(n, N, 3); W = np.tile([wo, wh, wh], m); u = (P[:, :, 1:] - P[:, :, :1]) / f.arm; aH = aT * np.eye(3) + (aL - aT) * u[..., :, None] * u[..., None, :]
    tot = np.einsum('nmij,j,nmkj->nmik', Ax, AL, Ax); al = np.concatenate([(tot - aH.sum(2))[:, :, None], aH], 2).reshape(n, N, 3, 3)
    v = S[:, :, None, None] - src[:, None]; same = own[:, None] == np.arange(m)[None]; r = np.where(same[None, :, :, None], 1.0, np.sqrt((v**2).sum(-1))); f1, _ = f.soft(r, W[None, :, None, None])
    E = np.einsum('nimk,nimkx,k,im->nix', f1 / r**3, v, Q, (~same).astype(float))
    v = S[:, :, None] - S[:, None]; r = np.sqrt((v**2).sum(-1)); off = own[:, None] != own[None]; r = np.where(off, r, 1.0); f1, f2 = f.soft(r, wf * np.sqrt(W[:, None] * W[None])[None])
    T = (3 * (f2 / r**5)[..., None, None] * v[..., :, None] * v[..., None, :] - (f1 / r**3)[..., None, None] * np.eye(3)) * off[None, :, :, None, None]
    if hi:
        st = src[:, :, 0]; d = st[:, :, None] - st[:, None]; R = np.sqrt((d**2).sum(-1)) + np.eye(m); far = 3 * d[..., :, None] * d[..., None, :] / R[..., None, None]**5 - np.eye(3) / R[..., None, None]**3
        O = P[:, :, 0]; t = np.clip((np.sqrt(((O[:, :, None] - O[:, None])**2).sum(-1)) - lo) / (hi - lo), 0, 1); s = 1 - t**3 * (10 - t * (15 - 6 * t))
        s, far = [np.repeat(np.repeat(x, 3, 1), 3, 2) for x in (s, far)]; T = (s[..., None, None] * T + (1 - s)[..., None, None] * far) * off[None, :, :, None, None]
    A = np.zeros((n, 3 * N, 3 * N))
    for a in range(N): A[:, 3 * a:3 * a + 3, 3 * a:3 * a + 3] = al[:, a]
    T = T.transpose(0, 1, 3, 2, 4).reshape(n, 3 * N, 3 * N); b = E.reshape(n, 3 * N, 1); m0 = A @ b
    if K is None: return -0.5 * (b * np.linalg.solve(np.eye(3 * N) - A @ T, m0)).sum((1, 2)) * f.KJ
    tot = (b * m0).sum((1, 2)); k = m0
    for i in range(K): g = T @ k; tot = tot + (last if i == K - 1 else 1.0) * (m0 * g).sum((1, 2)); k = A @ g
    return -0.5 * tot * f.KJ
if __name__ == '__main__':
    for name, kw in [('as the pack has it, to the end', {}), ('two rounds', dict(K=2)), ('three rounds', dict(K=3)), ('three rounds, the last weighed 1.4', dict(K=3, last=1.4)), ('to the end, the oxygen\'s dipole on the seat', dict(oseat=True)),
                     ('to the end, atoms under 8 to 10 bohr, one seat past them', dict(lo=8.0, hi=10.0)), ('three rounds weighed 1.4, on the seat, atoms under 8 to 10 bohr', dict(K=3, last=1.4, oseat=True, lo=8.0, hi=10.0))]:
        print(name, flush=True); f.table(lambda P: atoms(P, f.FOUR, **kw), lambda P: atoms(P, f.CROWD, **kw), sizes=(5, 9), say=lambda s: print(s, flush=True) if 'star' not in s and 'path' not in s else None)
