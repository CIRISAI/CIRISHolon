# the solved fours beside the law's two rounds, its answer to the end and x8's: what each leaves, by size, and the sums by the draws' chances; the solves are of the mean field (their second-order part is some +10% on chains by 2,520 solves)
import json,sys,itertools,numpy as np
exec(open('/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/third/star.py').read().split("\nif __name__")[0])
src_=open(D+'third/rounds.py').read().split("\nif __name__")[0]; ns={}; exec(src_,ns); both=ns['both']
def endof(P):
    e={t:np.concatenate([both(P[k:k+3000,list(t)]) for k in range(0,len(P),3000)]) for m in (2,3,4) for t in itertools.combinations(range(4),m)}; return e[0,1,2,3]-sum(e[t] for t in itertools.combinations(range(4),3))+sum(e[t] for t in itertools.combinations(range(4),2))
def one(y,x,w): c=(w*x*y).sum()/(w*x*x).sum(); r=y-c*x; return c,((w*x*r)**2).sum()**.5/(w*x*x).sum(),r
for (name,n,f),g in zip(SETS,('law_ice.json','law_liq.json')):
    ids,L,P,E,ch=load(name,n,f); W={r[0]:r[1:] for r in json.load(open(D+'third/'+g))}; kern=np.array([W[i] for i in ids]); r=np.stack([endof(at(P,v)) for v in(-0.03,0.03)],1); two=r[:,:,3]; end=r[:,:,0]; x8=model(P,X8); np.savez(D+f'third/end_{name}.npz',ids=ids,E=E,ch=ch,rounds=r,x8=x8,kern=kern)
    print(name,'my two rounds less the kernel\'s own answer: most %.1e kJ/mol'%np.abs(two-kern).max()); size=np.abs(end).max(1)
    for tag,m in (('one round',r[:,:,2]),('two rounds, the law',two),('three rounds',r[:,:,4]),('to the end',end),('x8',x8)):
        c,e,q=one((E-m).ravel(),m.ravel(),np.ones(m.size)); print('  %-20s left rms %.4f; solved less it %+.4f +- %.4f of it, then left %.4f; sum of what it leaves %s'%(tag,((E-m)**2).mean()**.5,c,e,(q**2).mean()**.5,left(E-m,ch)),'; by size',' '.join('%.2f-%.2f: %+.3f (%.4f)'%(lo,hi,one((E-m)[k].ravel(),m[k].ravel(),np.ones(2*k.sum()))[0],((E-m)[k]**2).mean()**.5) for lo,hi in ((0.03,0.1),(0.1,0.3),(0.3,1)) for k in [(size>=lo)&(size<hi)]))
    print('  the end less two rounds on these fours by the chances',left(end-two,ch))
