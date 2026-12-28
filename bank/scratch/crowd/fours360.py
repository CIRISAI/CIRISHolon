# the 360 solved fours beside the three points' answer (x7) and the law's own answer: energy past triples, its slope in ln V, the pull on the arms; a four of each kind and the sum a molecule
import json,sys,itertools,numpy as np
D='/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/'; sys.argv=['x']; exec(open(D+'pull7.py').read().split("\nif __name__=='__main__':")[0]); T7=tables(X7)
src=open(D+'past7.py').read(); s0=src.index('def lawans'); s1=src.index('def past(X,W)'); qs=np.array([-2*q0,q0,q0]); d0=d; exec(src[s0:s1])
S={}; 
for k in(0,1):
    for l in open(D+f'cloud/solved_{k}.jsonl'): r=json.loads(l); S[r['i']]=r
L=json.load(open(D+'cloud/list.json')); I=sorted(S); P=np.array([np.array(L[i]['P']).reshape(4,3,3) for i in I]); print(P.shape)
def four(f,P):
    out=0.0
    for m in(2,3,4):
        for t in itertools.combinations(range(4),m): out=out+(-1)**(4-m)*f(P[:,list(t)])
    return out
e7=lambda Q: energy7(Q,axes(Q),T7); el=lambda Q: lawans(Q,axes(Q)).sum(1)
def scaled(P,ln): O=P[:,:,:1]; return O*np.exp(ln/3)+(P-O)
rows={}
for n,f in(('x7',e7),('law',el)): rows[n]=(four(f,P),(four(f,scaled(P,0.01))-four(f,scaled(P,-0.01)))/0.02)
# the pull on the arms of each water past triples, by x7
pull=np.zeros((len(I),4,3))
for m in(2,3,4):
    for t in itertools.combinations(range(4),m):
        for w in range(m): pull[:,t[w]]+=(-1)**(4-m)*slopes(P[:,list(t)],T7,w)[0]
E=np.array([S[i]['four'][0] for i in I]); G=np.array([S[i]['four'][1] for i in I]); A=np.array([[S[i]['four'][2+w] for w in range(4)] for i in I])
name=np.array([S[i]['name'] for i in I]); kind=np.array([S[i]['kind'] for i in I]); np.savez(D+'fours360.npz',E=E,G=G,A=A,e7=rows['x7'][0],g7=rows['x7'][1],el=rows['law'][0],gl=rows['law'][1],p7=pull,name=name,kind=kind)
se=lambda v: v.std(ddof=1)/len(v)**.5
for nm in('rest','ice240','liq300'):
    tot=np.zeros((5,2))
    for kd,cnt in(('path',18),('star',4)):
        k=(name==nm)&(kind==kd); 
        if nm=='liq300': cnt=np.mean([L[i]['paths' if kd=='path' else 'stars'] for i in np.array(I)[k]])
        v=[E[k],E[k]-rows['x7'][0][k],G[k],G[k]-rows['x7'][1][k],E[k]-rows['law'][0][k]]; tot+=np.array([[cnt*a.mean(),(cnt*se(a))**2] for a in v])
        print(nm,kd,k.sum(),'count %.1f'%cnt,'| energy solved %.4f ± %.4f, less x7 %.4f ± %.4f (rms %.3f of %.3f) | slope solved %.3f ± %.3f, less x7 %.3f ± %.3f | less the law %.4f ± %.4f'%(E[k].mean(),se(E[k]),v[1].mean(),se(v[1]),(v[1]**2).mean()**.5,(E[k]**2).mean()**.5,G[k].mean(),se(G[k]),v[3].mean(),se(v[3]),v[4].mean(),se(v[4])))
        a=A[k][...,:2].sum((1,2)); b=pull[k][...,:2].sum((1,2)); print('     arms, sum over the four: solved %.3f ± %.3f, less x7 %.3f ± %.3f kJ/mol a bohr'%(a.mean(),se(a),(a-b).mean(),se(a-b)))
    print('  ',nm,'a molecule: energy %.3f ± %.3f; less x7 %.3f ± %.3f; slope %.2f ± %.2f; less x7 %.2f ± %.2f; less the law %.3f ± %.3f'%tuple(x for t in tot for x in(t[0],t[1]**.5)))
