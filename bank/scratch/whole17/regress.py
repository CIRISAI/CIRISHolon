# the solved crowds against each form by a line: solved = b + a*form over the crowds, for the energy at the middle and for the slope in ln V; the mean carried to all 120 crowds of the phase, less the law's two rounds there; errors by leaving one crowd out
import json,glob,numpy as np
D='/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/whole17/'; z=np.load(D+'models_0.npz',allow_pickle=False); at={int(i):k for k,i in enumerate(z['i'])}; V=z['v']; nm=['two rounds, crowd','end, crowd','three atoms, crowd','two rounds, law','end, law','three atoms, law']; L={r['i']:r['name'] for r in json.load(open(D+'list17.json'))}
e=lambda v:np.stack([v.mean(1),(v[:,1]-v[:,0])/0.06],1); S={}
for f in glob.glob(D+'got/whole17_*.jsonl'):
    for l in open(f): r=json.loads(l); S.setdefault(r['i'],{})[r['ln']]=r['past']
def lines(y,x,X): # y k, x k p, X means p
    A=np.column_stack([np.ones(len(y)),x]); c,*_=np.linalg.lstsq(A,y,rcond=None); return c,c[0]+c[1:]@X,(y-A@c).std(ddof=A.shape[1])
for n,st in (('ice240',176),('liq300',38)):
    al=[k for i,k in at.items() if L[i]==n]; ok=sorted(i for i in S if L[i]==n and len(S[i])==2); k=len(ok); y=e(np.array([[S[i][-0.03],S[i][0.03]] for i in ok])); law=e(V[al][:,:,3]).mean(0); print(n,k,'crowds solved; the law\'s two rounds whole %+.3f | %+.2f'%tuple(law))
    for J in ((0,),(2,),(3,),(5,),(0,2),(3,5)):
        out=[]
        for q in (0,1):
            x=np.stack([e(V[[at[i] for i in ok]][:,:,j])[:,q] for j in J],1); X=np.array([e(V[al][:,:,j])[:,q].mean() for j in J]); c,m,s=lines(y[:,q],x,X); g=[lines(np.delete(y[:,q],t),np.delete(x,t,0),X)[1] for t in range(k)]; err=((k-1)/k*((np.array(g)-np.mean(g))**2).sum())**.5; out.append((c[1:],m-law[q],err,s))
        a,b=out; print('   by %-38s factor %s, solved less law %+.3f +- %.3f (scatter %.3f) | factor %s, %+.2f +- %.2f (scatter %.2f); a quarter by hand %.2f +- %.2f%% lighter'%(' and '.join(nm[j] for j in J),np.round(a[0],2),*a[1:],np.round(b[0],2),*b[1:],-b[1]/4/st*100,b[2]/4/st*100))
