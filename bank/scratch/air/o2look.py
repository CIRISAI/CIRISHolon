# the parts of the solved pairs at the well, by kinds; and the law less the solves by distance
import sys,numpy as np
sys.argv=['x']; A='/tmp/claude-0/s/584917408965/scratchpad/tmp/air/'; sys.path.insert(0,A); import air6_mid as M, gas as G, five as F
for k in ('N2 N2','N2 O2','O2 O2','O2 Ar'):
    e,t,w,old=M.energies5(k); st=M.steps(k,t); r=np.array([p['r'] for p in t['P']])*0.529177; mp=e-t['hf']-st; pl=t['plain']; d=t['d']
    import json; L=json.load(open(A+'law5_'+k.replace(' ','_')+'.json')); D,ka,kb,qa,qb=F.geo(k,t['P'],L['s']); rates=sorted({n[2] for n in L['names'] if n[1]=='e'}); C,nm=F.cols5(k,D,ka,kb,qa,qb,rates); c=np.array(L['c']); assert [list(map(str,x)) for x in nm]==[list(map(str,x)) for x in L['names']]; err=C@c-e
    print(k,len(e),'places; step laid from plain solves:',int((~np.isnan(pl)).sum())); 
    for a,b in ((3.0,3.4),(3.4,3.7),(3.7,4.0),(4.0,4.4),(4.4,5.0),(5.0,6.0),(6,8)):
        q=(r>=a)&(r<b)&(e<2)
        if q.sum(): print('   %.1f-%.1f A: %3d; whole %+.3f, field %+.3f, second order %+.3f, step %+.3f (first space with functions between %+.3f, plain %s); law less solved %+.4f rms %.4f'%(a,b,q.sum(),e[q].mean(),t['hf'][q].mean(),mp[q].mean(),st[q].mean(),t['mid'][q].mean(),'%.3f'%np.nanmean(pl[q]) if (~np.isnan(pl[q])).any() else '.',err[q].mean(),err[q].std()))
