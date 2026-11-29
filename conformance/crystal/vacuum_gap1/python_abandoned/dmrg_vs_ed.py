# gauge of the mass-term and Coulomb-switch additions: DMRG against exact diagonalisation at small N, outside the reserve
import sys; sys.path.insert(0,'.')
import vg1, vg1_dmrg as d
worst=0
for (N,x,mu,c) in ((12,4.0,0.0,1.0),(12,0.5,-0.25,1.0),(12,49.0,0.25,1.0),(12,0.5,0.8,0.0),(14,49.0,-0.25,0.0)):
    m_ed,_=vg1.box_gap(N,x,mu,coulomb=c); m_dm,_,_=d.gap(N,x,48,mu=mu,coulomb=c)
    print(f"N={N} x={x} mu={mu:+} coulomb={c}: ED {m_ed:.8f} DMRG {m_dm:.8f} diff {abs(m_ed-m_dm):.1e}"); worst=max(worst,abs(m_ed-m_dm))
print("worst", worst, "MET" if worst<1e-5 else "FAILED")
