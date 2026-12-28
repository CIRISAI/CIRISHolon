# the final reading: a control learnt on every solved triple (five folds by draws), its own sum on many unsolved draws, and what it leaves on the solved: python gp2.py [M] [ELL] [NOISE] [LISTS of control]
import sys; ARG0=list(sys.argv[1:]); sys.argv=['gp']+ARG0[:3]
exec(open('/tmp/claude-0/s/584917408965/scratchpad/tmp/own/past/more/gp.py').read().split("\nif __name__=='__main__':")[0]); P=D+'more/'; NL=int(ARG0[3]) if len(ARG0)>3 else 32
c0=np.array(json.load(open(D+'numbers.json'))['plain3']['C'],dtype=np.float32)
def third():
    PM=json.load(open(P+'places.json')); C=json.load(open(P+'cols.json')); A=np.memmap(P+'near.f32',dtype=np.float32,mode='r').reshape(-1,748); law=np.array([q['bend'] for q in C])+np.array(A@c0); s={}
    for f in glob.glob(P+'got/*.jsonl'):
        for l in open(f):
            try: r=json.loads(l)
            except ValueError: continue
            if r['why']==0: s[r['id']]=r['said'][0]
    return {p['id']:(np.array(p['x']).reshape(9,3),s[p['id']]-law[k]) for k,p in enumerate(PM) if p['id'] in s}
def lists(files):
    out=[]
    for f in files:
        try: L=json.load(open(f))
        except (OSError,ValueError): continue
        for x in L: out.append((x['i'],None,None) if x.get('none') or 'x' not in x else (x['i'],x['chance'],x['x']))
    return out
if __name__=='__main__':
    X,y=rows(); fr=fresh(); n2=len(fr); fr.update(third()); ids=list(fr); Xf=np.array([fr[i][0] for i in ids]); yf=np.array([fr[i][1] for i in ids]); print('rows',len(y),'fresh',n2,len(yf)-n2,'%.0f s'%(time.time()-t0),flush=True)
    G=Model(np.concatenate([X,Xf]),np.concatenate([y,yf])); n0=len(y); dr=np.array([int(i.split(':')[0]) for i in ids]); fold=np.random.default_rng(1).integers(0,5,60000)[dr]; p=np.zeros(len(yf)); print('gram %.0f s'%(time.time()-t0),flush=True)
    A0,b0=G.parts(np.arange(n0)); FP=[G.parts(n0+np.where(fold==f)[0]) for f in range(5)]; TA=A0+sum(q[0] for q in FP); Tb=b0+sum(q[1] for q in FP); af=[]
    for f in range(5): a=G.end(TA-FP[f][0],Tb-FP[f][1]); af.append(a); te=fold==f; p[te]=(G.K[n0:][te])@a.astype(np.float32)
    af=np.mean(af,0); print('left on the fresh: rms %.4f of %.4f'%(((yf-p)**2).mean()**.5,(yf**2).mean()**.5),'%.0f s'%(time.time()-t0),flush=True)
    at={i:k for k,i in enumerate(ids)}; np.savez(P+'gp2.npz',Z=G.Z,sz=G.sz,a=af,ids=np.array(ids),p=p,yf=yf)
    def st(v,n): m=v.sum(0)/n; return m,np.sqrt((v**2).sum(0)/n-m**2)/n**.5
    def left(files):   # what the control leaves on the solved draws of some lists, unbiased by the folds
        r=[];none=0;tot=0;raw=[]
        for i,c,x in lists(files):
            tot+=1
            if c is None: none+=1; continue
            a,b=at.get(f'{i}:m'),at.get(f'{i}:p')
            if a is None or b is None: continue
            t=lambda v:[(v[a]+v[b])/2/c,(v[b]-v[a])/0.09/c]; r.append(t(yf-p)); raw.append(t(yf))
        n=len(r)+none*len(r)/max(tot-none,1); return st(np.array(r),n),st(np.array(raw),n),n
    def own(files):    # the control's own sum
        L=lists(files); k=[q for q in L if q[1] is not None]; XB=np.array([v for q in k for v in q[2]]).reshape(-1,9,3); g=np.zeros(len(XB))
        for q in range(0,len(XB),6000): F,s=feats(XB[q:q+6000]); g[q:q+6000]=gram(F,s,G.Z,G.sz)@af.astype(np.float32)
        c=np.array([q[1] for q in k]); return st(np.stack([(g[0::2]+g[1::2])/2/c,(g[1::2]-g[0::2])/0.09/c],1),len(L)),len(L)
    out={}
    for n,LL in(('liq',[[D+'second_liq.json'],[P+f'd_{k}.json' for k in range(1,9)]]),('ice',[[D+'second_ice.json']])):
        # the older draws' lists hold no x: their places come from the second list
        parts=[]
        for f in LL:
            if 'second' in f[0]:
                r=[];raw=[];L=json.load(open(f[0]))
                for x in L:
                    i=x['i']
                    if x.get('none'): r.append([0,0]); raw.append([0,0]); continue
                    a,b=at.get(f'{i}:m'),at.get(f'{i}:p')
                    if a is None or b is None: continue
                    c=x['chance']; t=lambda v:[(v[a]+v[b])/2/c,(v[b]-v[a])/0.09/c]; r.append(t(yf-p)); raw.append(t(yf))
                parts.append((st(np.array(r),len(r)),st(np.array(raw),len(raw)),len(r)))
            else: parts.append(left(f))
        S,no=own([P+f'ctl/{n}_{k}.json' for k in range(1,NL+1)]+([P+f'd_{k}.json' for k in range(1,9)] if n=='liq' else [])); Wl=1/np.array([q[0][1]**2 for q in parts]); m=(Wl*np.array([q[0][0] for q in parts])).sum(0)/Wl.sum(0); e=Wl.sum(0)**-.5; Wr=1/np.array([q[1][1]**2 for q in parts]); mr=(Wr*np.array([q[1][0] for q in parts])).sum(0)/Wr.sum(0); er=Wr.sum(0)**-.5
        print(n,'draws',[round(q[2]) for q in parts],': solved less law %+.4f +- %.4f | %+.3f +- %.3f ; the control on %d draws %+.4f +- %.4f | %+.3f +- %.3f ; left over it %+.4f +- %.4f | %+.3f +- %.3f'%(mr[0],er[0],mr[1],er[1],no,S[0][0],S[1][0],S[0][1],S[1][1],m[0],e[0],m[1],e[1])); T=S[0]+m; E=np.hypot(S[1],e); print('   the whole miss %+.4f +- %.4f | %+.3f +- %.3f'%(T[0],E[0],T[1],E[1]),'%.0f s'%(time.time()-t0),flush=True); out[n]=dict(miss=list(T),err=list(E),raw=list(mr),rawerr=list(er))
    json.dump(out,open(P+'miss.json','w'))
