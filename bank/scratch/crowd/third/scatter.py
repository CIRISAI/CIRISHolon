# where the scatter of the fours' sum comes from: the draws' values (solved less x8 over the chance) by the size of x8 and by the shape of the four
exec(open('/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/third/star.py').read().split("\nif __name__")[0])
import json,numpy as np
for (name,n,f) in SETS:
    ids,L,P,E,ch=load(name,n,f); x8=model(P,X8); d=(E-x8)/(4*ch[:,None]); s=(d[:,1]-d[:,0])/0.06; e=d.mean(1); O=P[:,:,0]*0.529177; R=np.linalg.norm(O[:,:,None]-O[:,None],axis=-1); near=(R<3.3).sum((1,2))//2-2*0
    near=((R<3.3)&(R>0)).sum((1,2))//2; big=np.abs(np.array([L[i]['x8'] for i in ids])); V=(s-s.mean())**2; T=V.sum(); print(name,'slope scatter',s.std(),'error',s.std()/len(s)**.5,'; energy',e.std())
    for lo,hi in ((0,0.003),(0.003,0.01),(0.01,0.03),(0.03,0.1),(0.1,0.3),(0.3,9)):
        k=(big>=lo)&(big<hi); print('  |x8| %.3f-%.3f: %4d draws, share of the slope\'s variance %.2f, its mean part of the slope %+.3f, of the energy %+.3f, rms left %.4f, mean chance %.1e'%(lo,hi,k.sum(),V[k].sum()/T,s[k].sum()/len(s),e[k].sum()/len(s),((E-x8)[k]**2).mean()**.5,ch[k].mean()))
    for q in range(0,6):
        k=near==q
        if k.sum()>3: print('  %d close pairs: %4d draws, share of variance %.2f, part of the slope %+.3f, of the energy %+.3f, rms of the solves %.4f, left by x8 %.4f'%(q,k.sum(),V[k].sum()/T,s[k].sum()/len(s),e[k].sum()/len(s),(E[k]**2).mean()**.5,((E-x8)[k]**2).mean()**.5))
    o=np.argsort(-V)[:12]; print('  the largest:',' ; '.join('x8 %.3f solved %.3f near %d chance %.1e'%(x8[i].mean(),E[i].mean(),near[i],ch[i]) for i in o),'; the 1%% largest hold %.2f of the variance'%(np.sort(V)[::-1][:len(V)//100].sum()/T))
