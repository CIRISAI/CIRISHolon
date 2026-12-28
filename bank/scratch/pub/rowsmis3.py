# the map's misfit on triples whose three parts are all solved, and on the second-order part alone by the law less its wide and deep parts
import sys,time,json,numpy as np
S='/tmp/claude-0/s/584917408965/scratchpad/tmp/'; sys.path.insert(0,S+'boxes'); import law7box as LB
law_=LB.Law(S+'boxes/rigid.json'); c=np.fromfile(S+'pub/rows_thirds_c.f64').reshape(-1,3,3,3); v=np.fromfile(S+'pub/rows_thirds_v.f64').reshape(-1,7); both=~np.isnan(v[:,2])&~np.isnan(v[:,3]); i=np.where(both)[0]; one=LB.energy(law_,c[0][:1]); e=[]
for k in i: e.append(LB.energy(law_,c[k])-sum(LB.energy(law_,c[k][list(q)]) for q in ((0,1),(0,2),(1,2)))+3*one)
e=np.array(e)*LB.KJ; word=v[i,0]+v[i,2]+v[i,3]; mis=e-word; OO=np.max([np.linalg.norm(c[i][:,a,0]-c[i][:,b,0],axis=1)*LB.B0 for a,b in ((0,1),(0,2),(1,2))],0); print(len(i),'rows with all three; law less solves mean %.4f +- %.4f rms %.4f'%(mis.mean(),mis.std()/len(i)**.5,np.sqrt((mis**2).mean())))
for a,b in ((2.3,3.2),(3.2,3.7),(3.7,4.5),(4.5,5.5),(5.5,7),(7,12)):
    m=(OO>=a)&(OO<b)
    if m.sum()>2: print('  %.1f-%.1f %4d third %.3f wide %.3f deep %.3f | law less solves %.4f +- %.4f'%(a,b,m.sum(),v[i][m,0].mean(),v[i][m,2].mean(),v[i][m,3].mean(),mis[m].mean(),mis[m].std()/m.sum()**.5))
