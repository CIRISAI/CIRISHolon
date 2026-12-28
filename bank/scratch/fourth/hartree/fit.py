# fits a form on the solved fours and the crowds of 5 (and 9); judges on 17. usage in fitrun scripts
import sys,time; sys.path.insert(0,'/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/fourth/hartree')
from push import *
from scipy.optimize import least_squares
es=forms.es; C=itertools.combinations
class Groups:            # many groups of one size, one number each: sum of f over sets with signs, all sets built once
    def __init__(s,Ps,kind):      # Ps (k,2,m,3,3); kind 'four' or 'past'
        k=len(Ps); m=Ps.shape[2]; s.k=k; P=Ps.reshape(2*k,m,3,3)
        if kind=='four': sg={t:(-1)**(4-j) for j in (2,3,4) for t in C(range(4),j)}
        else:
            sg={tuple(range(m)):1.0,tuple(range(1,m)):-1.0}; add=lambda t,v:sg.__setitem__(t,sg.get(t,0.0)+v)
            for j in range(1,m): add((0,j),-1.0)
            for a,b in C(range(1,m),2): add((0,a,b),-1.0); add((0,a),1.0); add((0,b),1.0); add((a,b),1.0)
        s.by={}
        for t,v in sg.items(): s.by.setdefault(len(t),[]).append((t,v))
        s.arr={n:(np.concatenate([P[:,list(t)] for t,_ in L]),np.array([v for _,v in L])) for n,L in s.by.items()}
    def __call__(s,f):
        out=0
        for n,(P,v) in s.arr.items(): b=max(1,int(40000/(n*n))); e=np.concatenate([f(P[a:a+b]) for a in range(0,len(P),b)]); out=out+(e.reshape(len(v),-1)*v[:,None]).sum(0)
        return out.reshape(s.k,2)
def data(nd=240,n5=60,seed=0,extra=True):
    q=forms.fours(); z=forms.crowds(); rng=np.random.default_rng(seed); I=np.sort(rng.permutation(np.flatnonzero(q['kind']=='drawn'))[:nd]); J=np.sort(rng.permutation(np.flatnonzero(q['kind']!='drawn'))[:nd//2]) if extra else np.array([],int); I=np.concatenate([I,J]); K=np.sort(rng.permutation(len(z['P5']))[:n5]); return dict(four=(Groups(q['P'][I],'four'),q['four'][I]),five=(Groups(z['P5'][K],'past'),z['past5'][K],z['name5'][K]),nine=(Groups(z['P9'],'past'),z['past9'],z['name9']))
def resid(d,f4,fc,wt=(1.0,1.0,1.0),se=0.03,ss=0.12):
    out=[]
    for key,f,w in (('four',f4,wt[0]),('five',fc,wt[1]),('nine',fc,wt[2])):
        if w==0: continue
        r=es(d[key][1])-es(d[key][0](f)); out+= [w*r[:,0]/se,w*r[:,1]/ss]
        if key!='four':          # the mean of each phase counts beside the single ones
            for ph in ('liq300','liq260','ice240'):
                m=d[key][2]==ph
                if m.sum()>3: out+=[w*3*r[m,0].mean(keepdims=True)/se,w*3*r[m,1].mean(keepdims=True)/ss]
    return np.concatenate(out)
def judge(f4,fc,sizes=(5,9,17),say=print,cache={}):
    q=forms.fours(); z=forms.crowds(); out={}
    if 'four' not in cache: cache['four']=Groups(q['P'],'four')
    X=es(cache['four'](f4)); Y=es(q['four'])
    for k in ('drawn','star','path'):
        for n in ('ice240','liq300'):
            s=(q['kind']==k)&(q['name']==n); x,y=X[s],Y[s]; d=y-x; out[k,n]=d; say('fours %-5s %-6s %4d: size %.4f | %.3f, left %.4f | %.3f, solved over it %.2f | %.2f'%(k,n,s.sum(),*np.sqrt((y**2).mean(0)),*np.sqrt((d**2).mean(0)),*((x*y).sum(0)/(x*x).sum(0))))
    for n in sizes:
        if n not in cache: cache[n]=Groups(z[f'P{n}'],'past') if n<17 else [Groups(z['P17'][i:i+1],'past') for i in range(len(z['P17']))]
        X=es(cache[n](fc) if n<17 else np.concatenate([g(fc) for g in cache[n]])); Y=es(z[f'past{n}']); out['X',n]=X
        for ph in ('liq300','liq260','ice240'):
            s=z[f'name{n}']==ph; k=s.sum()
            if k<4: continue
            d=Y[s]-X[s]; r=k**.5; out[n,ph]=d; say('crowds of %2d %-6s %3d: solved %+.3f | %+.2f, solved less form %+.3f +- %.3f | %+.2f +- %.2f, rms %.3f | %.2f, corr %.2f %.2f'%(n,ph,k,*Y[s].mean(0),d[:,0].mean(),d[:,0].std(ddof=1)/r,d[:,1].mean(),d[:,1].std(ddof=1)/r,*np.sqrt((d**2).mean(0)),*(np.corrcoef(X[s][:,a],Y[s][:,a])[0,1] for a in (0,1))))
    return out
def fit(form,p0,free,d,say=True,lo=None,hi=None,**kw):
    p0=np.array(p0,float); free=np.array(free); t0=time.time(); cnt=[0]
    def full(x): p=p0.copy(); p[free]=x; return p
    def fun(x): cnt[0]+=1; p=full(x); return resid(d,lambda P:form(P,forms.FOUR,p),lambda P:form(P,forms.CROWD,p),**kw)
    r=least_squares(fun,p0[free],x_scale=np.maximum(np.abs(p0[free]),0.05),method='trf',max_nfev=14,bounds=(-np.inf if lo is None else np.array(lo)[free],np.inf if hi is None else np.array(hi)[free])); 
    try: err=np.sqrt(np.diag(np.linalg.inv(r.jac.T@r.jac))*2*r.cost/max(1,len(r.fun)-len(free)))
    except Exception: err=np.full(len(free),np.nan)
    if say: print('fit: left',round(2*r.cost/len(r.fun),3),'numbers',len(free),'calls',cnt[0],round(time.time()-t0),'s; ',' '.join('%d:%.4f(%.4f)'%(i,v,e) for i,v,e in zip(free,r.x,err)),flush=True)
    return full(r.x),2*r.cost/len(r.fun)
if __name__=='__main__':
    d=data(200,40); t=time.time(); p=np.array([4.0,1.45,0.5,0.8,1.6,2.2,-0.1,0.0,1.5,0.5,0.0,1.5]); f=lambda w:(lambda P:pushed(P,w,p)); r=resid(d,f(forms.FOUR),f(forms.CROWD)); print('one look',round(time.time()-t,2),'s',(r**2).mean()); g=lambda w:(lambda P:forms.atoms(P,w)); r=resid(d,g(forms.FOUR),g(forms.CROWD)); print('three atoms as they stand',(r**2).mean()); g=lambda w:(lambda P:forms.rounds(P,w)); r=resid(d,g(forms.FOUR),g(forms.CROWD)); print('two rounds',(r**2).mean())
