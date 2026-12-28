# which classes of fours carry the miss: contacts O..H under 2.45 A (4.63 bohr) make bonds i->j
import sys,itertools,collections,numpy as np; sys.path.insert(0,'/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/fourth/near'); from near4 import *
q=np.load('snap_fours.npz'); P=q['P'].mean(1); n=len(P); G=gather(P,forms.FOUR); L=G['L']; B=(L.min(-1)<4.63)      # i gives to j
RO=G['r']; F=np.load('feats_fours.npz'); X=F['X']; nm=list(F['names']); Y=q['four']; e=lambda v:es(v); r=e(Y-X[:,:,nm.index('rounds')]); at=e(Y-X[:,:,nm.index('atoms')]); y=e(Y)
def cls(b,ro):
    u=b|b.T; deg=u.sum(1); ne=u.sum()//2; 
    if ne==0: return '0 bonds'
    if ne==1: return '1 bond'
    # connected?
    comp=np.eye(4,dtype=bool)|u
    for _ in range(3): comp=(comp.astype(int)@comp.astype(int))>0
    con=comp.all()
    if ne==2: return '2 bonds, a chain of three' if deg.max()==2 else '2 bonds, two pairs'
    if ne==3:
        if deg.max()==3: i=int(deg.argmax()); return 'star, centre gives %d takes %d'%(b[i].sum(),b[:,i].sum())
        if con:
            # the chain a-b-c-d ; same sense along it?
            ends=[i for i in range(4) if deg[i]==1]; path=[ends[0]]
            while len(path)<4: path.append([j for j in range(4) if u[path[-1],j] and j not in path][0])
            d=[int(b[path[k],path[k+1]]) for k in range(3)]; s=''.join('>' if t else '<' for t in d); s=min(s,s[::-1].translate(str.maketrans('<>','><'))); return 'chain '+{'<<<':'one sense','>>>':'one sense','<<>':'turned at an end','<>>':'turned at an end','><<':'turned at an end','>><':'turned at an end','><>':'turned twice','<><':'turned twice'}[s]
        return 'ring of three and one alone'
    if ne==4: return 'ring of four' if deg.max()==2 else 'ring of three with a tail'
    return '5 or 6 bonds'
C=np.array([cls(b,o) for b,o in zip(B,RO)]); ch=q['chance']; dr=q['kind']=='drawn'
np.savez('classes.npz',C=C)
tot=(r[:,0]**2)[dr].sum(); 
print('class, count of drawn (ice, liq); mean of solved, solved less rounds, solved less atoms (E | slope); rms of the same; share of the drawn sets\' squares of the miss')
for c,k in collections.Counter(C).most_common():
    s=(C==c); d=s&dr; print('%-32s %4d (%4d %4d) mean %+.3f|%+.2f  %+.3f|%+.2f  %+.3f|%+.2f ; rms %.3f  %.3f|%.2f  %.3f|%.2f ; share %.2f'%(c,s.sum(),(d&(q['name']=='ice240')).sum(),(d&(q['name']=='liq300')).sum(),*y[s].mean(0),*r[s].mean(0),*at[s].mean(0),np.sqrt((y[s][:,0]**2).mean()),*np.sqrt((r[s]**2).mean(0)),*np.sqrt((at[s]**2).mean(0)),(r[d][:,0]**2).sum()/tot))
print('\nthe drawn sets by their chance: a molecule\'s sum over all fours in 11 bohr (value/chance/4), solved less rounds, by class; +- the draw')
for ph in ('ice240','liq300'):
    s=dr&(q['name']==ph); N=s.sum(); w=1/(4*ch[s]); 
    print(ph,'solved %+.3f +- %.3f | %+.2f +- %.2f ; less rounds %+.3f +- %.3f | %+.2f +- %.2f ; less atoms %+.3f +- %.3f | %+.2f +- %.2f'%tuple(np.ravel([[ (v[s][:,a]*w).mean(),(v[s][:,a]*w).std()/N**.5] for v in (y,r,at) for a in (0,1)])))
    for c,k in collections.Counter(C[s]).most_common():
        t=(C[s]==c); a=[(r[s][:,j]*w*t) for j in (0,1)]; b=[(at[s][:,j]*w*t) for j in (0,1)]; print('   %-32s %4d  less rounds %+.3f +- %.3f | %+.2f +- %.2f   less atoms %+.3f +- %.3f | %+.2f +- %.2f'%(c,k,a[0].mean(),a[0].std()/N**.5,a[1].mean(),a[1].std()/N**.5,b[0].mean(),b[0].std()/N**.5,b[1].mean(),b[1].std()/N**.5))
