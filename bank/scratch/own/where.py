# where the miss of S4m's own pull sits: by the middle side and by who gives a bond, chance-weighed, the level and its slope
import sys,json,numpy as np
D='/tmp/claude-0/s/584917408965/scratchpad/tmp/own/'; exec(open(D+'ownread.py').read().split("\nif __name__")[0])
T,X,Y,sh,d=load('new'); DR=draws(); IX=json.load(open(D+'index.json')); L=pull(Y)-pull(by(s4m(),X)); P=pull(Y)
def side(F):
    out={}
    for k,t in enumerate(T):
        i,q=IX[t['i']]; r=DR[i]; out[(i,q)]=KJ*sum(float(np.dot(np.array(r['D'][q][w],float),F[3*k+w])) for w in range(3) if r['D'][q][w] is not None)/r['chance']
    return out
O=side(L); W=side(P); shell={IX[t['i']][0]:sh[3*k] for k,t in enumerate(T)}
for ph,ok in (('ice',lambda i:i<1000),('liquid',lambda i:i>=1000)):
    both=[i for i in DR if ok(i) and (i,0) in O and (i,1) in O]; n=len(both); a=np.array([(O[(i,0)]+O[(i,1)])/2 for i in both]); s=np.array([(O[(i,1)]-O[(i,0)])/0.09 for i in both]); w=np.array([(W[(i,0)]+W[(i,1)])/2 for i in both]); z=np.array([shell[i] for i in both])
    print(ph,n,'draws; the whole %.3f +- %.3f, slope %.2f +- %.2f'%(a.mean(),a.std(ddof=1)/n**.5,s.mean(),s.std(ddof=1)/n**.5))
    for k in range(7):
        m=z==k
        if m.sum(): q=np.where(m,a,0); u=np.where(m,s,0); v=np.where(m,w,0); print('   shell %d: %3d draws, the solved %.3f, missed %.3f +- %.3f, slope %.2f +- %.2f'%(k,m.sum(),v.mean(),q.mean(),q.std(ddof=1)/n**.5,u.mean(),u.std(ddof=1)/n**.5))
    o=np.argsort(-np.abs(a))[:6]; print('   the largest:',' '.join('%d:%.1f(%.1f)'%(both[j],a[j],s[j]) for j in o))
