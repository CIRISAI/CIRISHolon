import sys,json,time,numpy as np; sys.path.insert(0,'/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/fourth/near'); from inner import *; import strength as ST
D='/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/fourth/near/'; W=np.array([1,0.25]); SIG={4:0.027,5:0.05,9:0.14,17:0.27}; PH=('liq300','liq260','ice240'); BIG=np.array([0.03,1.2,1.5,1.6]); K1=0.6; t0=time.time()
q=np.load(D+'snap_fours.npz'); z=np.load(D+'snap_crowds.npz')
def own(P,c): m=P.shape[1]; return np.stack([ST.model(c,BIG,P[:,[w]+[j for j in range(m) if j!=w]],K1) for w in range(m)],1)
def strengths(): dat=[ST.read(n) for n in ('lone_fours','lone_fives','lone_17')]; dat=[d for d in dat if d is not None and len(d[0])]; return ST.fit(dat,BIG,K1)
class Both:              # the two volumes of one family
    def __init__(s,P,S,Y,make): s.F=[make(P[:,a],S[a]) for a in (0,1)]; s.Y=es(Y); s.n=len(Y)
    def __call__(s,p,on,grad=True): o=[f(p,on,grad) for f in s.F]; return es(np.stack([x[0] for x in o],1)),es(np.stack([x[1] for x in o],1))
def load(kind4='flat',sizes=(5,9,17),strc=forms.CROWD):
    c=strengths() if kind4=='own' else None; st=[own(q['P'][:,a],c) if kind4=='own' else flatS(forms.FOUR,q['P'][:,a]) for a in (0,1)]; d={4:Both(q['P'],st,q['four'],fours_set)}
    for n in sizes: P=z[f'P{n}']; d[n]=Both(P,[flatS(strc,P[:,a]) for a in (0,1)],z[f'past{n}'],past_set)
    return d
def fresh(): p=dict.fromkeys(NAMES,0.); p.update(START); return p
RATE=('a_k','a_r','a_t')
def fit(d,on,p=None,use=(4,),mask=None,turns=12,ridge=1.0,say=False,sig=SIG):
    'Gauss and Newton with a brake; every number pulled a little to its start (a rate to 1.0 by 0.5, a strength to 0 by 0.05)'
    p=dict(p or fresh()); w0=np.array([0.5 if x in RATE else 0.05 for x in on]); mu=1e-3
    def parts(p,grad=True):
        A=[];r=[]
        for k in use:
            e,g=d[k](p,on,grad); m=slice(None) if mask is None else mask[k]; s=W/sig[k]; r.append(((d[k].Y-e)[m]*s).ravel()); A.append((g[m]*s[None,:,None]).reshape(-1,len(on)))
        x=np.array([(p[t]-START.get(t,0)) for t in on])/w0*ridge**.5; r=np.concatenate(r+[-x]); return r,np.concatenate(A+[np.diag(ridge**.5/w0)])
    r,A=parts(p); c0=r@r
    for t in range(turns):
        H=A.T@A; g=A.T@r
        for _ in range(8):
            dx=np.linalg.solve(H+mu*np.diag(np.diag(H)),g); pn=dict(p)
            for x,v in zip(on,dx): pn[x]=p[x]+v
            for x in RATE: pn[x]=min(max(pn[x],0.2),4.)
            rn,An=parts(pn); c=rn@rn
            if c<c0: mu=max(mu/5,1e-9); break
            mu*=8
        else: break
        dn=c0-c; p,r,A,c0=pn,rn,An,c
        if say: print('   turn',t,round(c0,2),round(time.time()-t0),'s',flush=True)
        if dn<0.05: break
    return p,c0
def tell(tag,d,p,out4=None):
    e=d[4].Y-d[4](p,[],False)[0] if out4 is None else out4; l='%-46s fours %s %.4f|%.3f'%(tag,'held out' if out4 is not None else 'formed on',*np.sqrt((e**2).mean(0))); o={4:e}
    for k in d:
        if k==4: continue
        r=d[k].Y-d[k](p,[],False)[0]; o[k]=r; l+='\n   %2d '%k
        for ph in PH: t=z[f'name{k}']==ph; x=r[t]; n=t.sum()**.5; l+=' %s %+.3f±%.3f|%+.2f±%.2f (%.3f|%.2f)'%(ph,x[:,0].mean(),x[:,0].std()/n,x[:,1].mean(),x[:,1].std()/n,*np.sqrt((x**2).mean(0)))
    print(l,flush=True); return o
if __name__=='__main__':
    d=load('flat'); print('laid out',round(time.time()-t0),'s',flush=True); tell('nothing laid, to the end',d,fresh())
    for tag,on in (('near field on the giver along the line',['kd','a_k']),('near fields, both',['kd','ka','kdz','kaz','a_k']),('and the bending',['kd','ka','kdz','kaz','a_k','rd','ra','a_r']),('and the pull',['kd','ka','kdz','kaz','a_k','rd','ra','a_r','t0','t1','a_t']),('all',NAMES)):
        p,c=fit(d,on); print(round(time.time()-t0),'s',{x:round(p[x],4) for x in on}); tell(tag+' (%d)'%len(on),d,p)
    json.dump(p,open(D+'inner_flat_all.json','w'))
