# one pair pulled apart: the dipole each water takes from the other, by Coulomb forces alone, with the push, and by the bare classical field (three charges, one seat)
import sys; sys.path.insert(0,'/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/fourth/hartree')
from hart import *
z=forms.crowds(); P=z['P5'][list(z['name5']).index('ice240')][0]; w=Water('own',both=True); lw=w.w_
# giver: the water whose H points at the other's O, the shortest H..O contact of the crowd
best=min((np.linalg.norm(P[a][h]-P[b][0]),a,b,h) for a in range(5) for b in range(5) if a!=b for h in (1,2)); _,a,b,h=best; G,T=P[a],P[b]; u=(T[0]-G[h])/best[0]; print('contact H..O',round(best[0],3),'O..O',round(np.linalg.norm(T[0]-G[0]),3))
def dips(Q,k):
    g=w.mix(w.crowd(Q,99),k); E,e1=w.solve([g],[(0,(0,1))],tol=1e-9); D=w.last['D']; Ax=forms.axes(Q); return [Ax[i]@np.array([-(D[i]*w.r[x]).sum() for x in range(3)]) for i in (0,1)],(E-e1)[0]*KJ
def classical(Q,seat=forms.seat0):
    Ax=forms.axes(Q); q=lw['mu']/(2*(arm*c_-forms.seat0)); c=np.array([-2*q,q,q]); st=Q[:,0]+Ax[...,2]*seat; src=np.stack([Q[:,0]+Ax[...,2]*forms.seat0,Q[:,1],Q[:,2]],1); al=[A@np.diag(lw['al'])@A.T for A in Ax]; E=[sum(c[k]*(st[i]-src[1-i][k])/np.linalg.norm(st[i]-src[1-i][k])**3 for k in range(3)) for i in (0,1)]; v=st[0]-st[1]; r=np.linalg.norm(v); t=3*np.outer(v,v)/r**5-np.eye(3)/r**3; H=np.block([[np.linalg.inv(al[0]),-t],[-t,np.linalg.inv(al[1])]]); e=np.concatenate(E); m=np.linalg.solve(H,e); return [m[:3],m[3:]],-0.5*e@m*KJ
print('  H..O   giver along the contact: clouds alone | with push 0.7 | bare classical ;  taker: the same ;  answer kJ/mol: the same ; field the push takes off the giver, the taker')
rows=[]
for dr in (-0.6,-0.3,0,0.4,0.8,1.2,1.8,2.6,3.6,5.0):
    Q=np.stack([G,T+u*dr]); (m0,e0),(m7,e7),(mc,ec)=dips(Q,0),dips(Q,0.7),classical(Q); r=best[0]+dr; ag=[u@(forms.axes(Q)[i]@np.diag(lw['al'])@forms.axes(Q)[i].T)@u for i in (0,1)]; rows.append([r]+[u@m0[i]/ag[i] for i in (0,1)]+[u@m7[i]/ag[i] for i in (0,1)]+[u@mc[i]/ag[i] for i in (0,1)]+[e0,e7,ec])
    x=rows[-1]; print('%6.2f   %.4f %.4f %.4f ; %.4f %.4f %.4f ; %7.2f %7.2f %7.2f ; %.5f %.5f'%(r,x[1],x[3],x[5],x[2],x[4],x[6],x[7],x[8],x[9],x[1]-x[3],x[2]-x[4]))
np.save('pairscan.npy',np.array(rows))
