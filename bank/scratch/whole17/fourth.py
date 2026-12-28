# what the whole crowds hold past three waters beyond the field's answer, beside a short function of how crowded each water is: E = c * sum over waters of e3(f), f = exp(-a (r - 2.8)) over its neighbours; every set that holds the middle water
import json,glob,numpy as np,sys
D='/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/whole17/'; z=np.load(D+'models_0.npz',allow_pickle=False); at={int(i):k for k,i in enumerate(z['i'])}; V=z['v']; LL={r['i']:r for r in json.load(open(D+'list17.json'))}; S={}
for f in glob.glob(D+'got/whole17_*.jsonl'):
    for l in open(f): r=json.loads(l); S.setdefault(r['i'],{})[r['ln']]=r['past']
ok=sorted(i for i in S if len(S[i])==2); ph=np.array([LL[i]['name']=='ice240' for i in ok]); Y=np.array([[S[i][-0.03],S[i][0.03]] for i in ok]); M=np.stack([V[at[i]] for i in ok]); B0=0.529177210903
allc=[(r['i'],r['name']=='ice240') for r in LL.values()]
def geo(r,ln): P0=np.array(r['P']).reshape(-1,3,3); O=P0[:,:1]; return (O*np.exp(ln/3)+(P0-O))*B0
def dist(P,kind):
    n=len(P)
    if kind=='OO': d=np.linalg.norm(P[:,None,0]-P[None,:,0],axis=-1)
    if kind=='OH': a=np.linalg.norm(P[:,None,0,None]-P[None,:,1:],axis=-1).min(-1); d=np.minimum(a,a.T)          # the nearer of the two waters' O...H
    d=d+np.eye(n)*1e3; return d
def e3(f): a=f.sum(1); b=(f*f).sum(1); c=(f**3).sum(1); return (a**3-3*a*b+2*c)/6
def part(P,kind,al,r0): f=np.exp(-al*(dist(P,kind)-r0)); g=f[1:,1:]; return e3(f).sum()-e3(g).sum()
def feature(ids,kind,al): r0={'OO':2.8,'OH':1.85}[kind]; return np.array([[part(geo(LL[i],ln),kind,al,r0) for ln in (-0.03,0.03)] for i in ids])
def held(y,X):   # y k x 2, X k x 2 x p : one set of numbers for both volumes, a crowd left out at a time
    k=len(y); o=np.zeros_like(y)
    for t in range(k): m=np.arange(k)!=t; c=np.linalg.lstsq(X[m].reshape(-1,X.shape[2]),y[m].reshape(-1),rcond=None)[0]; o[t]=X[t]@c
    c=np.linalg.lstsq(X.reshape(-1,X.shape[2]),y.reshape(-1),rcond=None)[0]; return c,o
e=lambda v:(v.mean(1),(v[:,1]-v[:,0])/0.06)
def tell(name,y,o):
    d=y-o; a,b=e(d); s='%-46s left out: energy rms %.3f, slope rms %.2f'%(name,np.sqrt((a**2).mean()),np.sqrt((b**2).mean()))
    for n,k in (('ice',ph),('liquid',~ph)): s+=' ; %s %+.3f +- %.3f | %+.2f +- %.2f'%(n,a[k].mean(),a[k].std(ddof=1)/k.sum()**.5,b[k].mean(),b[k].std(ddof=1)/k.sum()**.5)
    print(s)
if __name__=='__main__':
    print(len(ok),'crowds,',ph.sum(),'of ice'); nm=['two rounds, crowd','end, crowd','three atoms, crowd','two rounds, law','end, law','three atoms, law']
    for j in (3,0,5,2): tell(nm[j]+' as it is',Y,M[:,:,j])
    for j in ((3,),(5,),(3,5),(0,2)): c,o=held(Y,M[:,:,list(j)]); tell('by '+'+'.join(nm[t] for t in j)+' x '+str(np.round(c,2)),Y,o)
    for kind in ('OO','OH'):
        for al in (0.8,1.2,1.6,2.0,2.6,3.2,4.0):
            F=feature(ok,kind,al)
            for j in ((3,),):
                c,o=held(Y-M[:,:,3],F[:,:,None]); tell('two rounds, law + crowding %s %.1f x %.4f'%(kind,al,c[0]),Y-M[:,:,3],o)
                c,o=held(Y,np.concatenate([M[:,:,[3,5]],F[:,:,None]],2)); tell('   with both forms %s and it x %.4f'%(np.round(c[:2],2),c[2]),Y,o)
if __name__=='__main__' and len(sys.argv)>1:
    print('one number c of the crowding, by the crowds left out in turn: c +- error, chi2 of the means'); 
    for kind,al in (('OO',1.6),('OO',2.0),('OO',2.6),('OO',3.2),('OH',1.6),('OH',2.0)):
        F=feature(ok,kind,al); 
        for nm_,y in (('law, two rounds',Y-M[:,:,3]),('0.42 two rounds + 0.35 three atoms',Y-0.42*M[:,:,3]-0.35*M[:,:,5])):
            f=lambda k:float((F[k]*y[k]).sum()/(F[k]**2).sum()); a=np.arange(len(ok)); c=f(a); g=np.array([f(np.delete(a,t)) for t in a]); er=((len(a)-1)/len(a)*((g-g.mean())**2).sum())**.5; ci,cl=f(np.where(ph)[0]),f(np.where(~ph)[0]); m=e(F); print('%s %.1f on %-36s c %.4f +- %.4f (ice alone %.4f, liquid alone %.4f); it holds in ice %.3f | %.2f, liquid %.3f | %.2f kJ/mol'%(kind,al,nm_,c,er,ci,cl,c*m[0][ph].mean(),c*m[1][ph].mean(),c*m[0][~ph].mean(),c*m[1][~ph].mean()))
