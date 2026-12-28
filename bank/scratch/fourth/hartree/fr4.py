# the same forms with every four weighed by its own size, so that the many small far ones count: forming on fours, crowds of 5 and 9; judged on 17
from fit import *; from push2 import *
import json
def resid2(d,f4,fc,wt=(1.0,1.0,1.5)):
    Y=es(d['four'][1]); r=Y-es(d['four'][0](f4)); m=np.abs(Y[:,0]); se=np.sqrt(0.006**2+(0.12*m)**2); out=[wt[0]*r[:,0]/se,wt[0]*r[:,1]/(4*se)]; nm=d['name']
    for ph in ('liq300','ice240'):          # the signed mean of the fours of a phase, by near and far, counts beside the single ones
        for far in (0,1): k=(nm==ph)&(d['far']==far); out+=[3*(r[k,0]/se[k]).mean(keepdims=True)*2,3*(r[k,1]/(4*se[k])).mean(keepdims=True)*2]
    for key,w,s in (('five',wt[1],0.03),('nine',wt[2],0.06)):
        r=es(d[key][1])-es(d[key][0](fc)); out+=[w*r[:,0]/s,w*r[:,1]/(4*s)]
        for ph in ('liq300','liq260','ice240'):
            m=d[key][2]==ph
            if m.sum()>3: out+=[w*3*r[m,0].mean(keepdims=True)/s,w*3*r[m,1].mean(keepdims=True)/(4*s)]
    return np.concatenate(out)
def data2(nd,n5,seed):
    d=data(nd,n5,seed); q=forms.fours(); rng=np.random.default_rng(seed); I=np.sort(rng.permutation(np.flatnonzero(q['kind']=='drawn'))[:nd]); J=np.sort(rng.permutation(np.flatnonzero(q['kind']!='drawn'))[:nd//2]); I=np.concatenate([I,J]); assert np.allclose(d['four'][1],q['four'][I]); d['name']=q['name'][I]; O=q['P'][I].mean(1)[:,:,0]; D=np.linalg.norm(O[:,:,None]-O[:,None],axis=-1)
    def tree(D):
        inn=[0]; L=[]
        while len(inn)<4: o=[j for j in range(4) if j not in inn]; b=min((D[i,j],j) for i in inn for j in o); L.append(b[0]); inn.append(b[1])
        return max(L)
    d['far']=(np.array([tree(x) for x in D])>6.5).astype(int); return d
if __name__=='__main__':
    import fit as ft
    ft.resid=lambda d,f4,fc,**k:resid2(d,f4,fc)
    d=data2(400,75,seed=2); print('far fours',d['far'].sum(),'of',len(d['far']),'crowds of 9',len(d['nine'][1]),flush=True)
    for nm,f in (('two rounds',forms.rounds),('three atoms',forms.atoms)): r=resid2(d,lambda P:f(P,forms.FOUR),lambda P:f(P,forms.CROWD)); print(nm,'as they stand',round((r**2).mean(),3),flush=True)
    lo=[-0.3,0.1,0.05,0.05,0.05,-0.3,-0.3,0.4,-5,-5,-5,-3,-3,0.7]; hi=[1.2,0.9,5,5,7,0.3,0.3,5,5,5,5,4,4,1.5]; b0=np.load('fr2.npy')[1].tolist(); out={}
    for tag,p0,free in (('push and coupling',b0+[0,0,1.0],[0,1,2,3,4,5,6,7,10]),('with the bendings',b0+[0.5,0.3,1.0],[0,1,2,3,4,5,6,7,10,11,12]),('with the H charge free',b0+[0,0,1.0],[0,1,2,3,4,5,6,7,10,13])):
        p0=list(p0); p0[8]=p0[9]=0; print(tag,end=' ',flush=True); a,c=fit(one_full,p0,free,d,lo=lo,hi=hi); out[tag]=a.tolist(); json.dump(out,open('fr4.json','w')); judge(lambda P:one_full(P,forms.FOUR,a),lambda P:one_full(P,forms.CROWD,a)); sys.stdout.flush()
