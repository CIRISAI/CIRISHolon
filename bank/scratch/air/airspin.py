# Two O2 with every arrangement of their spins: the half difference j of "alike" and "opposed" as a smooth law of the two turned molecules, and the gas's second virial with it.
# E(alike) = E(mean) + j ; E(1) = E(alike) - 2 j ; E(0) = E(alike) - 3 j ; five, three and one arrangements. The pair in a gas acts as E(alike) - kT ln[(5 + 3 exp(2j/kT) + exp(3j/kT))/9].
# usage: airspin.py [fit|gas]
import sys,json,glob,numpy as np
A='/tmp/claude-0/s/584917408965/scratchpad/tmp/air/'; sys.path.insert(0,A); arg=sys.argv[1:] or ['fit']; sys.argv=['x']; import gas as G, five as F
B0=0.529177210903; P={r['i']:r for r in json.load(open(A+'lists/pairs_O2_O2.json'))}
def rows(pat):
    o={}
    for f in glob.glob(A+'far/got/'+pat): 
        for l in open(f):
            if l.strip().endswith('}'): r=json.loads(l); o[r['i']]=r
    return o
def columns(kind,places,s,rates):     # pairs of sites, falling as exponentials only
    D,ka,kb,qa,qb=F.geo(kind,places,s); C,nm=F.cols5(kind,D,ka,kb,qa,qb,rates); k=[i for i,n in enumerate(nm) if n[1]=='e']; return C[:,k],[nm[i] for i in k]
def fit(say=True):
    L=rows('light_*.jsonl'); H=rows('deep_*.jsonl'); bad=[r for r in list(L.values())+list(H.values()) if 'why' in r]; L={i:r for i,r in L.items() if 'T' in r}; H={i:r for i,r in H.items() if 'd' in r}
    ids=sorted(L); R=np.array([P[i]['r']*B0 for i in ids]); T=np.array([L[i]['T'] for i in ids]); j2=-T.sum(1)/2     # j by the field and second order
    scale=1.0
    if H:
        a=np.array([-sum(H[i]['T'])/2 for i in H]); b=np.array([-(H[i]['d'][0]+H[i]['d'][2]+H[i]['d'][3])/2 for i in H]); c=np.array([-(H[i]['d'][0]+H[i]['d'][1])/2 for i in H]); scale=(a*b).sum()/(a*a).sum(); narrow=(c*b).sum()/(c*c).sum()
        if say:
            for i in sorted(H,key=lambda i:P[i]['r']): print('   %d at %.2f A: j by second order TZ %+.4f, DZ %+.4f, CCSD %+.4f, CCSD(T) %+.4f kJ/mol'%(i,P[i]['r']*B0,-sum(H[i]['T'])/2,-(H[i]['d'][0]+H[i]['d'][1])/2,-(H[i]['d'][0]+H[i]['d'][2])/2,-(H[i]['d'][0]+H[i]['d'][2]+H[i]['d'][3])/2))
            print('CCSD(T) over second order: in the same narrow space %.3f, over the wider second order %.3f (%d places)'%(narrow,scale,len(H)))
        scale=narrow
    j=j2*scale; best=None
    for s in (0.6,1.0,1.35,1.6):
        for rates in ((3.2,),(3.6,),(4.0,),(3.0,4.0),(2.6,3.6)):
            C,nm=columns('O2 O2',[P[i] for i in ids],s,rates)
            for lam in (1e-8,1e-6,1e-4,1e-3):
                w=1/(0.004+0.05*np.abs(j)); N=C*w[:,None]; z=np.sqrt((N**2).sum(0))+1e-30; N=N/z; I=np.eye(N.shape[1]); o=np.random.default_rng(0).permutation(len(j)); out=np.zeros(len(j)); S=lambda k:np.linalg.solve(N[k].T@N[k]+lam*I,N[k].T@(j*w)[k])/z
                for f in range(8): te=o[f::8]; tr=np.setdiff1d(o,te); out[te]=C[te]@S(tr)-j[te]
                q=np.sqrt(((out*w)**2).mean())
                if best is None or q<best[0]: c=S(np.arange(len(j))); best=(q,s,rates,lam,c,nm,np.sqrt((out**2).mean()),np.sqrt(((C@c-j)**2).mean()))
    q,s,rates,lam,c,nm,f,l=best
    if say:
        print('%d light places (%d with a fault), j from %.4f to %.4f kJ/mol; by distance: '%(len(ids),len(bad),j.min(),j.max())+' ; '.join('%.1f-%.1f A: %d, mean j %+.4f'%(x,y,k.sum(),j[k].mean()) for x,y in zip((2.7,3.2,3.6,4,4.5,5),(3.2,3.6,4,4.5,5,5.7)) for k in [(R>=x)&(R<y)] if k.any()))
        print('the law of j: second sites %.2f, rates %s, lam %.0e, %d numbers, left %.4f, held out %.4f kJ/mol'%(s,rates,lam,len(c),l,f))
    json.dump(dict(kind='O2 O2',s=s,names=nm,c=c.tolist()),open(A+'spin_O2_O2.json','w'))
class Spun(G.Law):       # the law of "alike" with the mean over the arrangements of the spins at a temperature
    def __init__(s,T,mult=1.0,kind='O2 O2'):
        super().__init__(kind); d=json.load(open(A+'spin_O2_O2.json')); s.T=T; s.m=mult; s.js=d['s']; s.J={}
        ka=['E','E','F','F','M']
        for (k,f,p),c in zip(d['names'],d['c']): m=np.array([[tuple(sorted((x,y)))==tuple(k) for y in ka] for x in ka]); s.J.setdefault(p,np.zeros((5,5))); s.J[p]+=c*m
    def j(s,PA,PB,r):    # the sites of j stand at another share of the half length: from the two atoms of each
        def own(P): c=P[:,4]; h=P[:,0]-c; return np.stack([P[:,0],P[:,1],c+s.js*h,c-s.js*h,c],1)
        A5,B5=own(PA),own(PB); o=np.zeros((len(PA),len(r)))
        for i in range(5):
            for k in range(5):
                d=B5[:,k]-A5[:,i]; D=np.sqrt((d[:,0]**2+d[:,1]**2)[:,None]+(d[:,2][:,None]+r[None])**2)
                for al,c in s.J.items():
                    if c[i,k]: o+=c[i,k]*np.exp(-al*(D-3.0))
        return o
    def u(s,PA,PB,r): e=super().u(PA,PB,r); k=G.KB*s.T; x=np.clip(s.m*s.j(PA,PB,r)/k,-20,20); return e-k*np.log((5+3*np.exp(2*x)+np.exp(3*x))/9)
if __name__=='__main__':
    if 'fit' in arg: fit()
    if 'gas' in arg:
        for T in (273.15,300.0,373.15): L=G.Law('O2 O2'); S=Spun(T); a=G.virial(L,T); b=G.virial(S,T); print('O2 O2 at %.2f K: second virial, spins alike %.2f, every arrangement %.2f cm3/mol (%+.2f)'%(T,a,b,b-a))
