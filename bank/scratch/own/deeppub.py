# the part past second order, formed on the kernel's 274 solves, against 31,700 published triples; and the same columns formed on the published misses themselves
import sys,json,numpy as np
D='/tmp/claude-0/s/584917408965/scratchpad/tmp/own/'; exec(open(D+'deepfit.py').read().split("\nif __name__")[0]); keep=dict(X=X,Z=Z,y=y,L=L,base=base,run=run,sums=sums)
src=open('/tmp/claude-0/s/584917408965/scratchpad/tmp/pub/read3.py').read().split("\nif __name__")[0]; ns={}; exec(src,ns); mis=ns['pub']-ns['mine']; rid=ns['i']; sd=ns['s']; pub=ns['pub']
P={}
for a in (1,2,3,4):
    for r,c in zip(json.load(open(D+f'pubrows_{a}.json')),json.load(open(D+f'pubcols_{a}.json'))): P[r['i']]=c
Y=[col(P[i],None) for i in rid]; ok=(pub<14)&(pub>-25)&(sd[:,0]>2.4)&(sd[:,2]<8.5); far=np.array([z['far'] for z in Y])
SETS=(['atm'],['atm','bend','near'],['atm','third','dd','aa','da'],['atm','bend','near','dd','aa','da'],['atm','bend','near','dd','aa','da','o2','o3'],['atm','atm4','bend','near','wide','dd','aa','da','dd2','aa2','da2','o2','o3','o2s','o3s'])
E=[(2.4,3.4),(3.4,3.8),(3.8,4.2),(4.2,4.7),(4.7,5.5),(5.5,8.5)]
def line(t,v): print('%-46s'%t,'rms %.4f mean %+.4f |'%((v[ok]**2).mean()**.5,v[ok].mean()),' '.join('%+.4f(%d)'%(v[ok&(sd[:,2]>=a)&(sd[:,2]<b)].mean(),(ok&(sd[:,2]>=a)&(sd[:,2]<b)).sum()) for a,b in E))
line('published less the law, by the longest side',mis)
for names in SETS:
    c,loo,v,_=run(names); d=np.array([[z[a] for a in names] for z in Y])@c-far; s_=np.polyfit(d[ok],mis[ok],1); line('  with the form '+'+'.join(names),mis-d); print('      the miss a unit of the change %.3f +- %.3f'%(s_[0],(mis[ok]-np.polyval(s_,d[ok])).std()/d[ok].std()/ok.sum()**.5),' change rms %.4f'%(d[ok]**2).mean()**.5)
print('the same columns on the published misses themselves, added to the law, and as a sum on the fresh draws')
rng=np.random.default_rng(0); fold=rng.integers(0,10,len(mis))
for names in SETS[1:]+(['atm','bend','near','wide'],['bend','near','wide','dd','aa','da','o2','o3','atm']):
    A=np.array([[z[a] for a in names] for z in Y]); q=np.sqrt((A[ok]**2).mean(0)); B=np.array([[z[a] for a in names] for z in Z])/q; A=A/q; c=np.linalg.lstsq(A[ok],mis[ok],rcond=None)[0]; r=mis-A@c; s_=sums(B@c); print('  %-60s left rms %.4f'%('+'.join(names),(r[ok]**2).mean()**.5),'ice %.3f, %.2f liquid %.3f, %.2f'%(s_[0],s_[2],s_[4],s_[6]))
