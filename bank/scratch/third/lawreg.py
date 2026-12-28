# how strong the law's own four-water answer stands in the solved fours: one number for the whole field, by shells of the fours, and what that strength leaves a molecule by the draws' chances
exec(open('/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/third/draw_read.py').read().split('\nif __name__')[0])
import json,numpy as np
def fit(y,X,w=None):
    w=np.ones(len(y)) if w is None else w; H=(X*w[:,None]).T@X; c=np.linalg.solve(H,X.T@(w*y)); r=y-X@c; h=np.linalg.inv(H); g=X*(w*r)[:,None]; return c,np.sqrt(np.diag(h@(g.T@g)@h)),r
for (name,n,f),g in zip(SETS,('law_ice.json','law_liq.json')):
    ids,L,P,E,ch=load(name,n,f); A={r[0]:r[1:] for r in json.load(open(D+'third/'+g))}; m=np.array([A[i] for i in ids]); E=np.array(E); q=len(ids)**.5
    y=(E-m).ravel(); x=m.ravel(); print(name,len(ids),'fours at two volumes; solved rms %.4f, law rms %.4f, left rms %.4f kJ/mol'%((E**2).mean()**.5,(m**2).mean()**.5,(y**2).mean()**.5))
    size=np.abs(m).max(1); 
    for t,w in (('even weights',np.ones(len(y))),('weighed by 1/chance',np.repeat(1/ch,2)),('weighed by 1/(0.02+|law|)^2',1/(0.02+np.repeat(size,2))**2)):
        c,e,r=fit(y,x[:,None],w); d=(E-m-c[0]*m)/(4*ch[:,None]); s=(d[:,1]-d[:,0])/0.06; M=m/(4*ch[:,None]); a=M.mean(1); b=(M[:,1]-M[:,0])/0.06
        print('  %-28s solved less the law = %+.4f +- %.4f of the law\'s own; the law a molecule %+.3f +- %.3f | %+.2f +- %.2f, so the strength gives %+.4f | %+.3f ; what is left %+.3f +- %.3f | %+.2f +- %.2f'%(t,c[0],e[0],a.mean(),a.std()/q,b.mean(),b.std()/q,c[0]*a.mean(),c[0]*b.mean(),d.mean(),d.mean(1).std()/q,s.mean(),s.std()/q))
    for lo,hi in ((0,0.01),(0.01,0.03),(0.03,0.1),(0.1,0.3),(0.3,1),(1,9)):
        k=(size>=lo)&(size<hi)
        if k.sum()>5: c,e,r=fit((E-m)[k].ravel(),m[k].ravel()[:,None]); print('    |law| %.2f to %.2f: %4d fours, left rms %.4f, strength %+.3f +- %.3f, its share of the sum a molecule %+.3f'%(lo,hi,k.sum(),((E-m)[k]**2).mean()**.5,c[0],e[0],((E-m)[k]/(4*ch[k][:,None])).mean(1).sum()/len(ids)))
