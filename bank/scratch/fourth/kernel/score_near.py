# The three-atom form as the pass could carry it at least cost: two rounds, the oxygen's dipole on the law's bent seat,
# atoms between near waters alone. The pack's numbers left as they are. Run after score_atoms.py.
import sys; sys.path.insert(0, '/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/fourth/kernel')
from score_atoms import atoms, f
for name, kw in [('two rounds, on the seat, atoms under 8 to 10 bohr', dict(K=2, oseat=True, lo=8.0, hi=10.0)), ('two rounds, on the seat, atoms under 6 to 8 bohr', dict(K=2, oseat=True, lo=6.0, hi=8.0)), ('two rounds, on the nucleus, atoms under 6 to 8 bohr', dict(K=2, lo=6.0, hi=8.0))]:
    print(name, flush=True); f.table(lambda P: atoms(P, f.FOUR, **kw), lambda P: atoms(P, f.CROWD, **kw), sizes=(5, 9), say=lambda s: print(s, flush=True) if 'star' not in s and 'path' not in s else None)
