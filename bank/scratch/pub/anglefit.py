# the angle's pull by the size of the turn, by which water (giver, taker), and with cross terms: anglefit.py
import sys; sys.argv=sys.argv[:1]
exec(open('/tmp/claude-0/s/584917408965/scratchpad/tmp/pub/pullcheck.py').read().split("\nfor lo,hi in")[0])
rig=r2.rigid; o=1-w; ag=L[n,w,2]; at=L[n,o,2]; tg=r2.x[n,w,2]; tt=r2.x[n,o,2]; qg=Q[n,w,2]; qt=Q[n,o,2]; qarm=oq-qg-qt; xo=r2.x[n,w,1-a]; xt=r2.x[n,o,:2]
S_=xt.sum(1); Dg=xb+xo
print('mean turn giver %.4f sd %.4f, taker %.4f sd %.4f'%(tg.mean(),tg.std(),tt.mean(),tt.std()))
for emax in (-14,):
    for lo,hi in ((2.75,2.85),(2.85,2.95),(2.95,3.05),(3.05,3.2)):
        m=(rig<emax)&(R>=lo)&(R<hi); c=R[m]-R[m].mean(); base=[np.ones(m.sum()),c,c*c,rig[m]-rig[m].mean()]
        fit(np.stack(base+[bl[m],ol[m],ag[m],at[m],bq[m],qarm[m],qg[m],qt[m]],1),y[m],['one','R','RR','E','bonded','others','angle giver','angle taker','qb','qarms','qang g','qang t'],f'{lo}-{hi}')
        fit(np.stack(base+[bl[m],ol[m],ag[m],at[m],bq[m],qarm[m],(xb*tg)[m],(xo*tg)[m],(S_*tt)[m],(xb*xo)[m],(xb*S_)[m],(xb*tt)[m],(tg*tt)[m],(xt[:,0]*xt[:,1])[m]],1),y[m],['one','R','RR','E','bonded','others','angle giver','angle taker','qb','qarms','xb*tg','xo*tg','S*tt','xb*xo','xb*S','xb*tt','tg*tt','x1x2 taker'],f'{lo}-{hi} cross')
        for cut in (0.04,0.08,0.15):
            k=m&(np.abs(tg)<cut)&(np.abs(tt)<cut); cc=R[k]-R[k].mean()
            if k.sum()>60: fit(np.stack([np.ones(k.sum()),cc,cc*cc,rig[k]-rig[k].mean(),bl[k],ol[k],ag[k],at[k],bq[k],qarm[k]],1),y[k],['one','R','RR','E','bonded','others','angle giver','angle taker','qb','qarms'],f'   turns under {cut}')
