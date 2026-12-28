# the forms' dipole of a pair beyond its two waters, and of a three beyond its pairs, beside the mean field's
import json,sys,ctypes,numpy as np,fld; from fld import *
from gen import gen
import strength as ST
R=[json.loads(l) for l in open(HERE+'pairdip.jsonl')]
S_=np.load(HERE+'strength.npz'); WT=dict(mu=S_['mu'],al=S_['al'])
ONE=__import__('os').environ.get('SITES_STR','four')=='four'
if ONE: WT=dict(mu=np.array([FOUR['mu']]),al=np.array([FOUR['al']]))
def tys(P):       # each water's own strength in the group's functions
    if ONE: return np.zeros(P.shape[:2],np.int32)
    v=ST.bk(ST.feats(P)@ST.C)[...,1:].mean(-1); t=WT['al'].mean(1)-ST.base[1:].mean(); return np.argmin(abs(v[...,None]-t),-1).astype(np.int32)
def whole(P,M,c,ty):  return groups(P,M,ty,8+(2 if np.any(c[4:]) else 0))@c/KJ
def dipoles(P,M,c,ty,h=5e-4):
    out=[]
    for a in range(3):
        e=[]
        for s in (1,-1): f=np.zeros(3); f[a]=s*h; L.setext(dp(f)); e.append(whole(P,M,c,ty)); 
        out.append(-(e[0]-e[1])/(2*h))
    L.setext(dp(np.zeros(3))); return np.stack(out,-1)
def sets(m):
    T=[r for r in R if len(r['P'])==m]; return np.array([r['P'] for r in T]),T
P2,T2=sets(2); P3,T3=sets(3)
def beyond(M,c,which=3):       # -> pairs' dipoles (n,3), threes' dipoles past pairs
    t=tys(P2); d2=dipoles(P2,M,c,t); d3=None
    if which==3 and len(P3):
        t=tys(P3); d3=dipoles(P3,M,c,t)
        for s in ((0,1),(0,2),(1,2)): d3=d3-dipoles(P3[:,list(s)],M,c,t[:,list(s)])
        for a in range(3): d3=d3+dipoles(P3[:,[a]],M,c,t[:,[a]])
    t=tys(P2); d2=d2-sum(dipoles(P2[:,[a]],M,c,t[:,[a]]) for a in (0,1)); return d2,d3
if len(P2): D2=np.array([r['mu']['01'] for r in T2]); ax2=fld.forms.axes(P2); r2=np.linalg.norm(P2[:,1,0]-P2[:,0,0],axis=1)
if len(P3): D3=np.array([np.array(r['mu']['012'])-sum(np.array(r['mu'][k]) for k in ('01','02','12')) for r in T3])
def tell(tag,M,c):
    d2,d3=beyond(M,c); s='%-42s'%tag
    for nm,k in (('O-O < 5.6',r2<5.6),('5.6-8',(r2>=5.6)&(r2<8)),('> 8',r2>=8)):
        if k.any(): s+=' %s (%d): %.4f left %.4f along %.3f;'%(nm,k.sum(),np.sqrt((D2[k]**2).sum(1).mean()),np.sqrt(((D2-d2)[k]**2).sum(1).mean()),(D2*d2)[k].sum()/(d2*d2)[k].sum())
    if d3 is not None: s+=' threes (%d): %.4f left %.4f along %.3f'%(len(d3),np.sqrt((D3**2).sum(1).mean()),np.sqrt(((D3-d3)**2).sum(1).mean()),(D3*d3).sum()/(d3*d3).sum())
    print(s,flush=True); return d2,d3
if __name__=='__main__':
    print(len(P2),'pairs',len(P3),'threes'); B=dict(b=1)
    tell('standing three atoms',*gen(WT,dict(chg='3',ds=-.158,aL=4.073,aT=1.448,tO=2.854,tH=3.856)))
    tell('  with the lone cubic',*gen(WT,dict(chg='3',ds=-.158,aL=4.073,aT=1.448,tO=2.854,tH=3.856,b=1)))
    tell('refit + cubic',*gen(WT,dict(chg='3',ds=-.111,aL=3.752,aT=2.105,tO=1.924,tH=4.153,b=1)))
    tell('4 charges, lone spread + cubic, refit T',*gen(WT,dict(chg='4',share=True,aL=.224,aT=.075,tO=4.109,tH=2.816,b=1)))
    tell('4 charges, lone spread, bare T + cubic',*gen(WT,dict(chg='4',share=True,aL=.224,aT=.075,tO=0,tH=0,b=1)))
    tell('one seat, two-round softening, end',*gen(WT,dict(chg='3',sites=1,tO=3.8,kt='quart',kc='quart',cO=3.8,cH=3.8)))
    LB=dict(chg='4',share=True,aL=.224,aT=.075,b=1)
    tell('lone + push 2.25 0.60 at 0.7',*gen(WT,{**LB,**dict(tO=3.48,tH=4.303,tOH=3.014,AO=2.247,AH=.601,rho=.7)}))
    tell('lone + push, T cube 3',*gen(WT,{**LB,**dict(tO=3,tH=3,AO=2.247,AH=.601,rho=.7)}))
