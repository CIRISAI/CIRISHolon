# questions 1 to 3: the share of the Coulomb answer, the rest by phase, size, reach and contacts, and how much of the rest the push of closed shells is
import sys; sys.path.insert(0,'/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/fourth/hartree')
from read2 import *
z=forms.crowds(); q=forms.fours(); m_=lambda v:'%+.3f +- %.3f | %+.2f +- %.2f'%(v[:,0].mean(),v[:,0].std(ddof=1)/len(v)**.5,v[:,1].mean(),v[:,1].std(ddof=1)/len(v)**.5)
print('CROWDS: solved ; Coulomb alone ; rest = solved less Coulomb ; Coulomb with push 0.7 less Coulomb')
for n in (5,9,17):
    R=rows2('own',str(n)); C={i:v['past'] for i,v in R.get(0.0,{}).items()}; C.update({i:r['past'] for i,r in rows('own',str(n)).items()}); S={i:v['past'] for i,v in R.get(0.7,{}).items()}; ix={int(i):k for k,i in enumerate(z[f'i{n}'])}
    for ph in ('liq300','liq260','ice240'):
        I=[i for i in C if i in ix and z[f'name{n}'][ix[i]]==ph]
        if len(I)<3: continue
        Y=es(z[f'past{n}'][[ix[i] for i in I]]); X=es(np.array([C[i] for i in I])); J=[i for i in I if i in S]; print(n,ph,len(I),'solved',m_(Y),'; Coulomb',m_(X),'; rest',m_(Y-X),'; corr rest with Coulomb %.2f %.2f'%tuple(np.corrcoef(X[:,c],(Y-X)[:,c])[0,1] for c in (0,1)),end='')
        if len(J)>2:
            y,c,s=es(z[f'past{n}'][[ix[i] for i in J]]),es(np.array([C[i] for i in J])),es(np.array([S[i] for i in J])); a,b=y-c,s-c; print(' ; on',len(J),'with both: rest',m_(a),'push',m_(b),'corr %.3f %.3f'%tuple(np.corrcoef(a[:,k],b[:,k])[0,1] for k in (0,1)),'rest over push %.2f %.2f'%tuple((a*b).sum(0)/(b*b).sum(0)))
        else: print()
C={};S={}
for kd in ('star','drawn'):
    R=rows2('own',kd); C.update({i:v['four'] for i,v in R.get(0.0,{}).items()}); S.update({i:v['four'] for i,v in R.get(0.7,{}).items()})
I=np.array(sorted(set(C)&set(S))); P=q['P'][I].mean(1); O=P[:,:,0]; D=np.linalg.norm(O[:,:,None]-O[:,None],axis=-1); H=np.linalg.norm(P[:,:,None,1:]-P[:,None,:,None,0],axis=-1); H[:,np.arange(4),np.arange(4)]=99; contacts=(H<4.6).any(3); contacts=(contacts|contacts.transpose(0,2,1)); nc=contacts.sum((1,2))//2; hub=contacts.sum(2).max(1)
Y,X,V=es(q['four'][I]),es(np.array([C[i] for i in I])),es(np.array([S[i] for i in I])); rest=Y-X; rm=lambda v:'%.4f | %.3f'%tuple(np.sqrt((v**2).mean(0)))
print('FOURS (stars and drawn): by pairs in contact (H..O under 4.6 bohr) and the most contacts on one water')
for a in range(0,5):
    for b in range(0,4):
        k=(nc==a)&(hub==b)
        if k.sum()>=8: print('  contacts',a,'on one water at most',b,':',k.sum(),'fours; solved',rm(Y[k]),'Coulomb',rm(X[k]),'rest rms',rm(rest[k]),'mean',m_(rest[k]),'; push less Coulomb: corr with the rest %.3f %.3f'%tuple(np.corrcoef(rest[k][:,c],(V-X)[k][:,c])[0,1] for c in (0,1)),'; left after 1.2 x (Coulomb with push)',rm(Y[k]-1.2*V[k]))
s=lambda k:np.sort(H.min((3)).reshape(len(H),-1),1)[:,k]
print('rest over Coulomb by the longest of the three shortest contacts:'); r3=np.array([sorted(min(H[i,a,b].min(),H[i,b,a].min()) for a,b in itertools.combinations(range(4),2))[2] for i in range(len(H))])
for lo,hi in ((0,3.8),(3.8,4.5),(4.5,6),(6,8),(8,30)):
    k=(r3>=lo)&(r3<hi)
    if k.sum()>5: print('  third contact %.1f to %.1f bohr: %d fours, rest rms'%(lo,hi,k.sum()),rm(rest[k]),'of Coulomb',rm(X[k]),'; 1.2 x (Coulomb with push) leaves',rm(Y[k]-1.2*V[k]))
