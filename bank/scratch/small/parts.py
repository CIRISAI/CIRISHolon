# where the crowds' sums past triples sit: solved and formed, the nearest four, the next four, the next eight, on the same crowds
import json,glob,numpy as np
D='/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/'; e=lambda v:np.array([(v[0]+v[1])/2,(v[1]-v[0])/0.06]); nm=['rounds/crowd','end/crowd','atoms/crowd','rounds/law','end/law','atoms/law']
def lines(p):
    S={}
    for f in p:
        for l in open(f):
            if l.strip().endswith('}'): r=json.loads(l); S.setdefault(r['i'],{})[r['ln']]=r['past']
    return {i:e([s[-0.03],s[0.03]]) for i,s in S.items() if len(s)==2}
S5=lines(glob.glob(D+'small/got/small5_*.jsonl')); S9=lines(glob.glob(D+'small/got/*small9_*.jsonl')); S17=lines(glob.glob(D+'whole17/got/whole17_*.jsonl')+glob.glob(D+'cold260/crowds/*.jsonl'))
F={}
for n in (5,9):
    z=np.load(D+f'small/forms_list{n}.npz'); F[n]={int(i):v for i,v in zip(z['i'],z['v'])}; N=dict(zip(z['i'].tolist(),z['name'].tolist()))
z=np.load(D+'whole17/models_0.npz'); F[17]={int(i):v for i,v in zip(z['i'],z['v'])}; z=np.load(D+'cold260/models260.npz'); F[17].update({int(i):v for i,v in zip(z['i'],z['v'])})
E=lambda n,i,j:e(F[n][i][:,j])
for ph in ('liq300','liq260','ice240'):
    al=[i for i in F[5] if N[i]==ph]; print(ph); 
    for j,m in enumerate(nm): print('   %-13s over all %d: nearest four %+.3f | %+.2f ; next four %+.3f | %+.2f ; next eight %+.3f | %+.2f'%(m,len(al),*np.mean([E(5,i,j) for i in al],0),*np.mean([E(9,i,j)-E(5,i,j) for i in al],0),*np.mean([E(17,i,j)-E(9,i,j) for i in al],0)))
    for tag,A,B,a,b in (('nearest four',S5,None,5,None),('next four',S9,S5,9,5),('next eight',S17,S9,17,9),('past the four',S17,S5,17,5)):
        I=[i for i in A if N.get(i)==ph and (B is None or i in B)]
        if len(I)<4: print('   ',tag,len(I)); continue
        Y=np.array([A[i]-(0 if B is None else B[i]) for i in I]); print('   %-13s %3d solved %+.3f +- %.3f | %+.2f +- %.2f'%(tag,len(I),Y[:,0].mean(),Y[:,0].std()/len(I)**.5,Y[:,1].mean(),Y[:,1].std()/len(I)**.5),end='')
        for j in (0,2):
            X=np.array([E(a,i,j)-(0 if b is None else E(b,i,j)) for i in I]); d=Y-X; print(' ; less %s %+.3f +- %.3f | %+.2f +- %.2f'%(nm[j],d[:,0].mean(),d[:,0].std()/len(I)**.5,d[:,1].mean(),d[:,1].std()/len(I)**.5),end='')
        print()
