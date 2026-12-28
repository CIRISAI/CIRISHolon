# the twenty products, formed four ways and judged on what each never saw; then its numbers and what it adds over all the crowds of the lists
import sys,json,itertools,time; sys.path.insert(0,'/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/fourth/near'); from joint3 import *
S20=['touch|c1.m','touch|c1Tc1','touch|c2.m','touch|ho.m','selfs|g:p_p','selfs|g:m_m','selfs|t:m_m','bonds|s:mi_mj','bonds|s:D_pj','bonds|h:ri_rj','middle|slope:z.zz','middle|slope:z.xx','middle|slope:x.xz','middle|slope:y.yz','middle|slopes:zz.zz','middle|slopes:xx.xx','middle|slopes:xz.xz','middle|slopes:yz.yz','middle|src:q2.m','middle|src:o2.m']
def lines(d,o,what,sizes=(5,9,17),seen=()):
    s='';
    for k in sizes:
        s+='\n   %2d%s'%(k,' ' if k in seen else '*')
        for ph in PH:
            t=d.N[k]==ph; x=o[k][t]; n=t.sum()**.5; s+=' %s %+.3f±%.3f|%+.2f±%.2f (%.2f|%.2f)'%(ph,x[:,0].mean(),x[:,0].std(ddof=1)/n,x[:,1].mean(),x[:,1].std(ddof=1)/n,*np.sqrt((x**2).mean(0)))
    print(what+'  fours %.4f|%.3f'%tuple(np.sqrt((o[4]**2).mean(0)))+s,flush=True)
if __name__=='__main__':
    for tag in ('flatend','os'):
        d=Data(tag); I=[d.nm.index(n) for n in S20]; print('=====',tag,len(I),'numbers; a star marks crowds never seen')
        lines(d,d.r,'nothing laid on the rounds to the end',seen=(5,9,17)); base=d.Y
        c,o=d.left(I,(4,)); lines(d,o,'formed on fours alone (fours held out by folds)'); ca=c
        c,o=d.left(I,(4,5,9)); lines(d,o,'formed on fours, 5 and 9 (these held out by folds)',seen=(5,9)); cb=c
        c,o=d.left(I,(4,5,9,17)); lines(d,o,'formed on all (all held out by folds)',seen=(5,9,17)); cc=c
        # formed on the liquids, judged on ice, and the other way
        for a,b,t in ((('liq300','liq260','rest'),('ice240',),'formed on the liquids, judged on ice'),(('ice240','rest'),('liq300','liq260'),'formed on ice, judged on the liquids')):
            m={k:np.isin(d.N[k],a) for k in d.r}; c=d.fit(I,(4,5,9,17),mask=m); s=t+': fours %.4f|%.3f'%tuple(np.sqrt((((d.r[4]-d.X[4][:,:,I]@c)[np.isin(d.N[4],b)])**2).mean(0)))
            for k in (5,9,17):
                for ph in b: q=d.N[k]==ph; x=(d.r[k]-d.X[k][:,:,I]@c)[q]; n=q.sum()**.5; s+='\n   %2d* %s %+.3f±%.3f|%+.2f±%.2f'%(k,ph,x[:,0].mean(),x[:,0].std(ddof=1)/n,x[:,1].mean(),x[:,1].std(ddof=1)/n)
            print(s)
        # the numbers, their error by leaving an eighth out
        J=np.array([d.fit(I,(4,5,9,17),mask={k:d.f[k]!=t for k in d.r}) for t in range(d.K)]); e=((d.K-1)/d.K*((J-J.mean(0))**2).sum(0))**.5
        for n,x,y,u,v in zip(S20,ca,cb,cc,e): print('   %-24s fours %+9.4f  with 5, 9 %+9.4f  all %+9.4f ± %.4f'%(n,x,y,u,v))
        np.savez(D+f'numbers_{tag}.npz',names=np.array(S20),fours=ca,fives=cb,all=cc,jack=J,err=e)
