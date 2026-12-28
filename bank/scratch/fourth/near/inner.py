# the near part inside the field's answer: a contact O..H (length L, line n from the hydrogen to the oxygen) lays a near field on both waters, changes both waters' bending and the pull of their dipoles on each other.
# E = -1/2 B.M, (1/alpha + R - T - dT) M = B, B = b + near fields. Slopes in every number by M itself (nothing is stepped).
import sys,itertools,time,numpy as np; sys.path.insert(0,'/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/fourth/near'); from near5 import *
NAMES=['kd','kdz','ka','kaz','ko','rd','ra','rdn','ran','ro','t0','t1','to','th','tz','a_k','a_r','a_t']        # numbers; the last three: the rates of fall in the near fields, the bending, the pull (1/bohr)
START=dict(a_k=1.0,a_r=1.0,a_t=1.0)
def prep(P,S,RS=3.8):
    G=gatherS(P,S,1.0,RS); k,m=G['k'],G['m']; Ax=G['Ax']; ia=np.einsum('kmij,kmj,kmlj->kmil',Ax,1/S[...,1:],Ax); M=-G['T'].transpose(0,1,3,2,4).reshape(k,3*m,3*m).copy()
    for a in range(m): M[:,3*a:3*a+3,3*a:3*a+3]=ia[:,a]
    i,j=np.nonzero(~np.eye(m,dtype=bool)); L=G['L0'][:,i,j]; n=G['dn'][:,i,j]; return dict(k=k,m=m,M=M,b=G['b'],i=i,j=j,L=L,n=n,w=sw(L,6.,8.),h=G['h'][:,i,j],rh=G['rh'][:,i,j],z=Ax[...,2],E0=None)
def answer(G,p,on,grad=True):
    'p: dict of all numbers; on: the names asked for. -> E (k,), dE (k,len(on))'
    k,m,i,j,L,n,w,z=(G[t] for t in ('k','m','i','j','L','n','w','z')); f=lambda a:np.exp(-a*(L-3.6))*w; sk,sr,st=f(p['a_k']),f(p['a_r']),f(p['a_t']); zi,zj=z[:,i],z[:,j]; h=G['h']; rh=G['rh']; B=G['b'].copy(); M=G['M'].copy(); add=lambda X,at,v:np.add.at(X.transpose(1,0,*range(2,X.ndim)),at,v.transpose(1,0,*range(2,v.ndim)))
    c=(sk[...,None]*n).sum(2); d=sk.sum(2)[...,None]; add(B,i,p['kd']*c+p['kdz']*d*zi+p['ko']*h[...,None]*rh); add(B,j,p['ka']*c+p['kaz']*d*zj)
    I3=np.eye(3); nn=n[...,:,None]*n[...,None,:]; s=sr.sum(2)[...,None,None]*I3; sn=(sr[...,None,None]*nn).sum(2); Ri=np.zeros((k,m,3,3)); add(Ri,i,p['rd']*s+p['rdn']*sn+p['ro']*h[...,None,None]*I3); add(Ri,j,p['ra']*s+p['ran']*sn)
    t=st.sum(2)[...,None,None]*I3; tn=(st[...,None,None]*nn).sum(2); nz=(st[...,None]*n).sum(2)[...,:,None]*zj[...,None,:]; dT=p['t0']*t+p['t1']*tn+p['tz']*nz+0.5*p['to']*h[...,None,None]*I3+0.5*p['th']*h[...,None,None]*rh[...,:,None]*rh[...,None,:]     # i with j, once for every order; the matrix takes both
    X=np.zeros((k,m,m,3,3)); X[:,i,j]+=dT; X=X+X.transpose(0,2,1,4,3); 
    for a in range(m): X[:,a,a]=-Ri[:,a]
    M=M-X.transpose(0,1,3,2,4).reshape(k,3*m,3*m); mm=np.linalg.solve(M,B.reshape(k,3*m,1)).reshape(k,m,3); E=-0.5*KJ*(B*mm).sum((1,2))
    if not grad: return E,None
    mi,mj=mm[:,i],mm[:,j]; ci=(mi[:,:,None]*n).sum(-1); cj=(mj[:,:,None]*n).sum(-1); zmi=(mi*zi).sum(-1)[...,None]; zmj=(mj*zj).sum(-1)[...,None]; mimi=(mi*mi).sum(-1)[...,None]; mjmj=(mj*mj).sum(-1)[...,None]; mij=(mi*mj).sum(-1)[...,None]; q=dict(kd=-ci,kdz=-zmi*np.ones_like(ci),ka=-cj,kaz=-zmj*np.ones_like(ci),rd=0.5*mimi*np.ones_like(ci),ra=0.5*mjmj*np.ones_like(ci),rdn=0.5*ci*ci,ran=0.5*cj*cj,t0=-mij*np.ones_like(ci),t1=-ci*cj,tz=-ci*zmj)
    grp=dict(a_k=(sk,('kd','kdz','ka','kaz')),a_r=(sr,('rd','ra','rdn','ran')),a_t=(st,('t0','t1','tz'))); of={x:g for g,(s_,xs) in grp.items() for x in xs}; D=[]
    for x in on:
        if x in q: D.append((grp[of[x]][0]*q[x]).sum((1,2)))
        elif x in grp: s_,xs=grp[x]; D.append((-(L-3.6)*s_*sum(p[y]*q[y] for y in xs)).sum((1,2)))
        elif x=='ko': D.append(-(h*(mi*rh).sum(-1)).sum(1))
        elif x=='ro': D.append(0.5*(h*mimi[...,0]).sum(1))
        elif x=='to': D.append(-0.5*(h*mij[...,0]).sum(1))
        elif x=='th': D.append(-0.5*(h*(mi*rh).sum(-1)*(mj*rh).sum(-1)).sum(1))
    return E,KJ*np.stack(D,1) if D else None
class Set:       # a family of groups of waters with their signed parts: rows = sum of sign * E(part)
    def __init__(s,rows): s.rows=rows; s.parts=[]
    def add(s,P,S,row,sign,b=6000):
        for a in range(0,len(P),b): s.parts.append((prep(P[a:a+b],S[a:a+b]),row[a:a+b],sign[a:a+b]))
    def __call__(s,p,on,grad=True):
        E=np.zeros(s.rows); D=np.zeros((s.rows,len(on)))
        for G,row,sg in s.parts:
            e,d=answer(G,p,on,grad); E+=np.bincount(row,e*sg,s.rows)
            if grad:
                for c in range(len(on)): D[:,c]+=np.bincount(row,d[:,c]*sg,s.rows)
        return E,D
def fours_set(P,S):         # P (n,4,3,3)
    n=len(P); s=Set(n); r=np.arange(n)
    for m,g in ((4,1.),(3,-1.),(2,1.)):
        for t in itertools.combinations(range(4),m): s.add(P[:,list(t)],S[:,list(t)],r,np.full(n,g))
    return s
def past_set(P,S):          # P (c,m,3,3): the sets of four and more that hold water 0
    c,m=P.shape[:2]; n=m-1; s=Set(c); r=np.arange(c); s.add(P,S,r,np.ones(c),150); s.add(P[:,1:],S[:,1:],r,-np.ones(c),150); pr=np.array(list(itertools.combinations(range(m),2))); tr=np.array([(0,)+t for t in itertools.combinations(range(1,m),2)])
    s.add(P[:,pr].reshape(-1,2,3,3),S[:,pr].reshape(-1,2,4),np.repeat(r,len(pr)),np.tile(np.where(pr[:,0]==0,n-2.,1.),c)); s.add(P[:,tr].reshape(-1,3,3,3),S[:,tr].reshape(-1,3,4),np.repeat(r,len(tr)),-np.ones(c*len(tr))); return s
if __name__=='__main__':
    D='/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/fourth/near/'; z=np.load(D+'snap_crowds.npz'); q=np.load(D+'snap_fours.npz'); P=q['P'][:300,0]; S=flatS(forms.FOUR,P); F=fours_set(P,S); p=dict.fromkeys(NAMES,0.); p.update(START); e,_=F(p,[]); print('nothing laid: the rounds to the end',np.abs(e-forms.fourth(P,lambda x:forms.rounds(x,forms.FOUR,K=None))).max())
    rng=np.random.default_rng(0); p={x:(START.get(x,0)+0.004*rng.normal() if x in NAMES[:15] else 1.1) for x in NAMES}; on=NAMES; e,d=F(p,on); 
    for c,x in enumerate(on): h=1e-5; a=dict(p);a[x]+=h; b=dict(p);b[x]-=h; g=(F(a,[],False)[0]-F(b,[],False)[0])/(2*h); print('%-4s slope by the answer %.6f by a step %.6f most apart %.1e'%(x,d[0,c],g[0],np.abs(g-d[:,c]).max()))
    P=z['P9'][:6,0]; S=flatS(forms.CROWD,P); p=dict.fromkeys(NAMES,0.); p.update(START); print('past',np.abs(past_set(P,S)(p,[],False)[0]-np.array([forms.past(x,lambda y:forms.rounds(y,forms.CROWD,K=None)) for x in P])).max())
