# the solved fours beside the law's form laid at the solves' own strength (a lone water's dipole and bending by the mean field in a four's functions), by rounds and by softening
import json,sys,itertools,time,numpy as np
D='/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/'; KJ=2625.499639479163; d0=0.4988419285376877; arm,s_,c_=1.826444257670242,0.78766998466527,0.6160973910490234
LAW=dict(mu=0.72653,al=(10.32908460526162,8.724835460629343,9.992929227408208)); FOUR=dict(mu=0.8078,al=(8.585,7.125,7.695))
def axes(w): x=(w[...,1,:]-w[...,2,:])/(2*arm*s_); z=(w[...,1,:]+w[...,2,:]-2*w[...,0,:])/(2*arm*c_); return np.stack([x,np.cross(z,x),z],-1)
def bs(r2,RS):
    r=np.sqrt(r2)
    if not RS: return 1/(r2*r),3/(r2*r2*r)
    u=r2/RS**2; near=r<RS; return np.where(near,(4.375-u*(5.25-1.875*u))/RS**3,1/(r2*r)),np.where(near,(10.5-7.5*u)/RS**5,3/(r2*r2*r))
def answer(P,w,RS=3.8,RC=None,K=4,seat=d0):      # (n, K+2): rounds 0..K, then to the end; RS softens the dipoles' pull on each other, RC the charges' pull
    RC=RS if RC is None else RC; n,m=P.shape[:2]; Ax=axes(P); AL=np.array(w['al']); q=w['mu']/(2*(arm*c_-seat)); Q=np.array([-2*q,q,q]); st=P[:,:,0]+Ax[...,2]*seat; al=np.einsum('nmij,j,nmkj->nmik',Ax,AL,Ax); iv=np.einsum('nmij,j,nmkj->nmik',Ax,1/AL,Ax); src=np.stack([st,P[:,:,1],P[:,:,2]],2); same=np.eye(m,dtype=bool)
    v=st[:,:,None,None]-src[:,None]; b1,_=bs(np.where(same[None,:,:,None],1.0,(v**2).sum(-1)),RC); E=np.einsum('nimk,nimkx,k,im->nix',b1,v,Q,(~same).astype(float))
    v=st[:,:,None]-st[:,None]; b1,b2=bs(np.where(same[None],1.0,(v**2).sum(-1)),RS); T=(b2[...,None,None]*v[...,:,None]*v[...,None,:]-b1[...,None,None]*np.eye(3))*(~same)[None,:,:,None,None]; T=T.transpose(0,1,3,2,4).reshape(n,3*m,3*m)
    A=np.zeros((n,3*m,3*m)); M=-T.copy()
    for a in range(m): A[:,3*a:3*a+3,3*a:3*a+3]=al[:,a]; M[:,3*a:3*a+3,3*a:3*a+3]=iv[:,a]
    b=E.reshape(n,3*m,1); m0=A@b; k=m0; tot=(b*m0).sum((1,2)); out=[-0.5*tot*KJ]
    for _ in range(K): g=T@k; tot=tot+(m0*g).sum((1,2)); out.append(-0.5*tot*KJ); k=A@g
    out.append(-0.5*(b*np.linalg.solve(M,b)).sum((1,2))*KJ); return np.stack(out,1)
def four(P,**k):
    e={t:np.concatenate([answer(P[a:a+3000,list(t)],**k) for a in range(0,len(P),3000)]) for m in (2,3,4) for t in itertools.combinations(range(4),m)}; return e[0,1,2,3]-sum(e[t] for t in itertools.combinations(range(4),3))+sum(e[t] for t in itertools.combinations(range(4),2))
def at(P,ln): O=P[:,:,:1]; return O*np.exp(ln/3)+(P-O)
def load(name,n,f):
    L={r['i']:r for r in json.load(open(D+f'third/list_{name}_{n}.json'))}; R={}
    for l in open(D+'fours_in/'+f):
        try: r=json.loads(l)
        except Exception: continue
        R.setdefault(r['i'],{})[r['ln']]=r['four']
    ids=[i for i in R if len(R[i])==2]; return np.array([L[i]['P'] for i in ids]).reshape(-1,4,3,3),np.array([[R[i][-0.03],R[i][0.03]] for i in ids]),np.array([L[i]['chance'] for i in ids])
SETS=(('ice240',11,'34_third_ice240.jsonl'),('liq300',12,'33_third_liq300.jsonl'))
def left(d,ch): q=len(ch)**.5; d=d/(4*ch[:,None]); s=(d[:,1]-d[:,0])/0.06; return '%+.3f +- %.3f | %+.2f +- %.2f'%(d.mean(),d.mean(1).std()/q,s.mean(),s.std()/q)
def main():
    data={n:load(n,k,f) for n,k,f in SETS}; t0=time.time()
    for tag,w,scale in (('the law, solves over 0.9783',LAW,1/0.9783),('the form at the solves\' strength',FOUR,1.0)):
        for RS in ((3.8,) if w is LAW else (3.8,3.4,3.0,2.5,2.0)):
            out={n:np.stack([four(at(P,v),w=w,RS=RS) for v in (-0.03,0.03)],1) for n,(P,E,ch) in data.items()}
            for k,nm in ((2,'two rounds'),(3,'three'),(5,'the end')):
                line=[]
                for n,(P,E,ch) in data.items(): m=out[n][:,:,k]; e=E*scale; c=(e*m).sum()/(m*m).sum(); line.append('%s: solved over it %.3f, left %.4f then %.4f of %.4f, sum left %s'%(n,c,((e-m)**2).mean()**.5,((e-c*m)**2).mean()**.5,(e**2).mean()**.5,left(e-m,ch)))
                print('%-34s softened %.1f %-10s '%(tag,RS,nm),' ; '.join(line),flush=True)
    print(round(time.time()-t0),'s')
if __name__=='__main__': main()
