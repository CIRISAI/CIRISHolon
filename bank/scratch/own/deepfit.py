# the part of three waters past second order: forms of few numbers against the 274 solves, by leaving one out, and what each says a molecule on the fresh draws of the spread slabs
import json,itertools,numpy as np
D='/tmp/claude-0/s/584917408965/scratchpad/tmp/own/'; R=json.load(open(D+'deeprows.json')); C=json.load(open(D+'deeprows_cols.json')); F=json.load(open(D+'fresh_rows.json')); FC=json.load(open(D+'fresh_cols.json')); ix=json.load(open(D+'index.json')); at={(a,b):i for i,(a,b) in enumerate(ix)}
dr=sorted((d for f in ('draw_ice','draw_liq') for d in json.load(open(D+f+'.json'))),key=lambda d:d['i']); pos={r['i']:n for n,r in enumerate(F)}
k=[n for n,d in enumerate(R) if d['deep'] is not None]; y=np.array([R[n]['deep'] for n in k]); L=np.array([R[n]['sides'] for n in k]); C9=319.49477306649965*2625.499639479163
def col(c,r): 
    atm=np.array(c['atm'])*C9; con=c['con']; ox=c['ox']; t=c['bend']+c['near']
    return dict(atm2=atm[0],atm=atm[1],atm4=atm[2],far=c['far'],third=t,bend=c['bend'],near=c['near'],wide=c['wide'],dd=con[0],aa=con[1],da=con[2],dd2=con[3],aa2=con[4],da2=con[5],o2=ox[0],o3=ox[1],o2s=ox[2],o3s=ox[3])
X=[col(C[n],R[n]) for n in k]; Z=[col(c,r) for c,r in zip(FC,F)]
def run(names,w=None):
    A=np.array([[x[a] for a in names] for x in X]); s=np.sqrt((A**2).mean(0)); A=A/s; W=np.ones(len(y)) if w is None else w; H=np.linalg.pinv((A*W[:,None]).T@A)@(A*W[:,None]).T; c=H@y; lev=np.einsum('ij,ji->i',A,H); loo=(y-A@c)/(1-lev); B=np.array([[z[a] for a in names] for z in Z])/s; return c/s,loo,B@c,y-A@c
base=np.array([z['far'] for z in Z])
def sums(v):
    out=[]
    for lo in (0,1000):
        d=[x for x in dr if lo<=x['i']<lo+1000]; e=np.array([[v[pos[at[(x['i'],s)]]]/x['chance'] for s in (0,1)] for x in d]); m=e.mean(1); g=(e[:,1]-e[:,0])/0.09; out+=[m.mean(),m.std(ddof=1)/len(d)**.5,g.mean(),g.std(ddof=1)/len(d)**.5]
    return out
bins=[(0,3.4),(3.4,4.0),(4.0,5.0),(5.0,99)]
def tell(t,loo,v):
    s=sums(v); print('%-44s loo rms %.4f mean %+.4f'%(t,(loo**2).mean()**.5,loo.mean()),'| bins by longest',' '.join('%+.4f'%loo[(L[:,2]>=a)&(L[:,2]<b)].mean() for a,b in bins),'| ice %.3f+-%.3f, %.2f+-%.2f liquid %.3f+-%.3f, %.2f+-%.2f'%tuple(s))
if __name__=='__main__':
    print(len(y),'solves, rms %.4f'%(y**2).mean()**.5); tell('the law now (C9 alone), as its sum',y-np.array([x['far'] for x in X]),base)
    for names in (['far'],['far','third'],['far','bend','near'],['far','bend','near','wide'],['far','third','o2','o3'],['far','third','dd','aa','da'],['far','bend','near','dd','aa','da'],['far','bend','near','dd','aa','da','o2','o3'],['far','bend','near','wide','dd','aa','da','o2','o3'],['far','atm2','atm4','bend','near','dd','aa','da','o2','o3'],['atm','atm4','bend','near','wide','dd','aa','da','dd2','aa2','da2','o2','o3','o2s','o3s']):
        c,loo,v,_=run(names); tell('+'.join(names)+' less the law',loo,v-base)
