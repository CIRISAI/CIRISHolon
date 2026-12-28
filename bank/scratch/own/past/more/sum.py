# the whole miss of the law's second-order thirds a molecule of the liquid (and ice): the control's own sum on many draws, and what it leaves on the solved ones: python sum.py M ELL NOISE
import sys; ARGV=list(sys.argv); exec(open('/tmp/claude-0/s/584917408965/scratchpad/tmp/own/past/more/gp.py').read().split("\nif __name__=='__main__':")[0]); P=D+'more/'
def draws(files):   # each list of draws: (id, chance) and places at two volumes
    L=[];X_=[]
    for f in files:
        for x in json.load(open(f)):
            if x.get('none'): L.append((x['i'],None,-1)); continue
            L.append((x['i'],x['chance'],len(X_))); X_+=[np.array(x['x'][0]).reshape(9,3),np.array(x['x'][1]).reshape(9,3)] if 'x' in x else [None,None]
    return L,X_
z=np.load(P+'gp.npz'); ELL=float(z['ell']); Zf,sz=z['Z'],z['sz']
def say(X_,a):
    out=np.zeros((len(X_),a.shape[1])); 
    for q in range(0,len(X_),6000): F,s=feats(np.array(X_[q:q+6000])); out[q:q+6000]=gram(F,s,Zf,sz)@a.astype(np.float32)
    return out
if __name__=='__main__':
    def st(v): return v.mean(0),v.std(0)/len(v)**.5
    a=np.stack([z['a'],z['a0']],1); ids={i:k for k,i in enumerate(z['ids'])}; yf,p,q0=z['yf'],z['p'],z['q0']
    big,XB=draws([P+f'd_{k}.json' for k in range(1,9)]); g=say(XB,a); two=np.array([[0,0,0,0] if c is None else [(g[j,0]+g[j+1,0])/2/c,(g[j+1,0]-g[j,0])/0.09/c,(g[j,1]+g[j+1,1])/2/c,(g[j+1,1]-g[j,1])/0.09/c] for i,c,j in big]); m,e=st(two); print('the control on 12,800 draws of the liquid: all rows %+.4f +- %.4f | %+.3f +- %.3f ; the law\'s own rows %+.4f +- %.4f | %+.3f +- %.3f'%(m[0],e[0],m[1],e[1],m[2],e[2],m[3],e[3]))
    B={'liq':(m,e)}
    for n in('liq','ice'):
        L=json.load(open(D+f'second_{n}.json')); r=[]
        for x in L:
            i=x['i']
            if x.get('none'): r.append([0]*8); continue
            if f'{i}:m' not in ids or f'{i}:p' not in ids: continue
            k=[ids[f'{i}:m'],ids[f'{i}:p']]; c=x['chance']; t=lambda v:[(v[0]+v[1])/2/c,(v[1]-v[0])/0.09/c]; r.append(t(yf[k])+t(yf[k]-p[k])+t(yf[k]-q0[k])+t(p[k]))
        r=np.array(r); m,e=st(r); print(n,len(r),'draws: solved less law %+.4f +- %.4f | %+.3f +- %.3f ; less the control too (folds) %+.4f +- %.4f | %+.3f +- %.3f ; (own rows alone) %+.4f +- %.4f | %+.3f +- %.3f ; the control itself on these %+.4f | %+.3f'%(m[0],e[0],m[1],e[1],m[2],e[2],m[3],e[3],m[4],e[4],m[5],e[5],m[6],m[7]))
        if n=='liq': M_,E_=B['liq']; print('   so the liquid\'s miss: by all rows %+.4f +- %.4f | %+.3f +- %.3f ; by the law\'s own rows\' control %+.4f +- %.4f | %+.3f +- %.3f'%(M_[0]+m[2],np.hypot(E_[0],e[2]),M_[1]+m[3],np.hypot(E_[1],e[3]),M_[2]+m[4],np.hypot(E_[2],e[4]),M_[3]+m[5],np.hypot(E_[3],e[5])))
