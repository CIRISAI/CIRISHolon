# the law's far third summed directly over whole slabs, beside its sum by the draws' chances (is the share a third or the whole?)
import json,sys,numpy as np
D='/tmp/claude-0/s/584917408965/scratchpad/tmp/'; B0=0.529177210903; KJ=2625.499639479163; C9=319.49477306649965; DAMP=2.8; SEAT=0.4988419285376877
def ff(r):
    t=1.0; s=np.ones_like(r); t=np.ones_like(r)
    for m in range(1,7): t=t*(DAMP*r)/m; s=s+t
    x=np.clip((r-12.1)/(14.0-12.1),0,1); fade=1-x**3*(10-15*x+6*x*x); return np.where(r<14,fade*(1-np.exp(-DAMP*r)*s)/r**3,0)
def seats(R): o=R[:,0]; b=(R[:,1]+R[:,2])/2-o; b/=np.linalg.norm(b,axis=1)[:,None]; return o+SEAT*b
def slab(R,side):
    S=seats(R); n=len(S); d=S[:,None]-S[None]; d[...,:2]-=side*np.round(d[...,:2]/side); r=np.sqrt((d**2).sum(-1)); np.fill_diagonal(r,99); e=0
    for i in range(n):
        j=np.where(r[i]<14)[0]; j=j[j>i]
        u=-d[i,j]; a,b=np.triu_indices(len(j),1); v=u[a]-u[b]; rr=np.sqrt((v**2).sum(1)); k=rr<14; a,b,rr=a[k],b[k],rr[k]; x,y,z=r[i,j[a]]**2,r[i,j[b]]**2,rr**2
        turn=((x+y-z)*(x+z-y)*(y+z-x))/(8*x*y*z); e+=(C9*ff(np.sqrt(x))*ff(np.sqrt(y))*ff(rr)*(1+3*turn)).sum()
    return e*KJ/n
if __name__=='__main__':
    ix=json.load(open(D+'own/index.json')); at={(a,b):i for i,(a,b) in enumerate(ix)}; F=json.load(open(D+'own/fresh_rows.json')); FC=json.load(open(D+'own/fresh_cols.json')); pos={r['i']:n for n,r in enumerate(F)}
    for name,file,draw in (('ice','frames_ice240q','draw_ice'),('liquid','frames_liq300q','draw_liq')):
        G=json.load(open(D+f'quiver/{file}.json')); e=[]
        for f in range(0,32,8):
            R=np.array(G['frames'][f]['r']).reshape(-1,3,3)
            for ln in (-0.015,0.015):
                m=(R[:,0]*15.9949146196+(R[:,1]+R[:,2])*1.00782503223)/(15.9949146196+2*1.00782503223); q=(R+((np.exp(ln)-1)*m)[:,None])/B0; e.append(slab(q,G['side']*np.exp(ln)/B0))
        e=np.array(e).reshape(-1,2); d=json.load(open(D+f'own/{draw}.json')); v=np.array([[FC[pos[at[(x['i'],s)]]]['far']/x['chance'] for s in (0,1)] for x in d])
        print(name,'direct sum a molecule %.4f +- %.4f, slope %.3f | by the draws without a third %.4f +- %.4f, slope %.3f +- %.3f'%(e.mean(),e.mean(1).std()/2,((e[:,1]-e[:,0])/0.09).mean(),v.mean(),v.mean(1).std()/len(d)**.5,((v[:,1]-v[:,0])/0.09).mean(),((v[:,1]-v[:,0])/0.09).std()/len(d)**.5))
