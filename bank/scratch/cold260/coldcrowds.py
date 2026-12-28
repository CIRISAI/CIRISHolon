# the cold liquid's whole crowds of 17 (260 K) by the rule fixed for 300 K: the solved crowds on a line of the two rounds and of the three atoms' answer, carried to all 120, less the law's two rounds there
import json,glob,numpy as np
P='/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/cold260/'; z=np.load(P+'models260.npz'); at={int(i):k for k,i in enumerate(z['i'])}; V=z['v']; S={}
for f in sorted(glob.glob(P+'crowds/*.jsonl')):
    for l in open(f):
        if l.strip().endswith('}'): r=json.loads(l); S.setdefault(r['i'],{})[r['ln']]=r['past']
R=[i for i in sorted(S) if len(S[i])==2]; k=len(R); e=lambda v:np.stack([v.mean(1),(v[:,1]-v[:,0])/0.06],1); Y=e(np.array([[S[i][-0.03],S[i][0.03]] for i in R])); all_=e(V[:,:,3]).mean(0); I=[at[i] for i in R]
d=Y-e(V[I][:,:,3]); print(k,'crowds of',len(at),'; the two rounds over all %+.4f | %+.3f ; solved less two rounds, plain mean %+.4f +- %.4f | %+.3f +- %.3f'%(*all_,d[:,0].mean(),d[:,0].std(ddof=1)/k**.5,d[:,1].mean(),d[:,1].std(ddof=1)/k**.5))
def line(y,x,X): A=np.column_stack([np.ones(len(y)),x]); c,*_=np.linalg.lstsq(A,y,rcond=None); return c[0]+c[1:]@X,c
out=[]
for q in (0,1):
    x=np.stack([e(V[I][:,:,j])[:,q] for j in (3,5)],1); X=np.array([e(V[:,:,j])[:,q].mean() for j in (3,5)]); m,c=line(Y[:,q],x,X); g=np.array([line(np.delete(Y[:,q],t),np.delete(x,t,0),X)[0] for t in range(k)]); er=((k-1)/k*((g-g.mean())**2).sum())**.5; out.append((m-all_[q],er)); print('   ','energy' if q==0 else 'slope ','by the line %+.4f +- %.4f'%out[-1],' line',np.round(c,3))
s=out[1]; print('a molecule: energy %+.4f +- %.4f kJ/mol, slope %+.3f +- %.3f, density by hand (over 33) %+.2f +- %.2f%%'%(out[0][0]/4,out[0][1]/4,s[0]/4,s[1]/4,100*s[0]/4/33,100*s[1]/4/33))
