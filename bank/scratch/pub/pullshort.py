# the bonded arm's pull at short distances, on bonded pairs alone: pullshort.py
import sys; sys.argv=sys.argv[:1]
exec(open('/tmp/claude-0/s/584917408965/scratchpad/tmp/pub/pullcheck.py').read().split("\nfor lo,hi in")[0])
rig=r2.rigid
print('columns: R, E at rest arms, count, sd of the bonded stretch, mean stretch')
for emax in (-8,-14):
    for lo,hi in ((2.5,2.65),(2.65,2.75),(2.75,2.85),(2.85,2.95),(2.95,3.05),(3.05,3.2)):
        m=(rig<emax)&(R>=lo)&(R<hi)
        if m.sum()<30: print(emax,lo,hi,m.sum(),'too few'); continue
        base=[np.ones(m.sum()),R[m]-R[m].mean(),(R[m]-R[m].mean())**2]
        fit(np.stack(base+[bl[m],ol[m],an[m],bq[m],oq[m]],1),y[m],['one','R','RR','bonded','others','angles','bcurve','ocurves'],f'E<{emax} {lo}-{hi} rest {rig[m].mean():.1f} slope {r2.p[n,w,a][m].mean():.1f} x {xb[m].mean():.3f}+-{xb[m].std():.3f}')
        q=xb[m]; z=y[m]-ol[m]-an[m]-oq[m]-bl[m]-bq[m]; 
        for p0,p1 in ((-0.3,-0.08),(-0.08,-0.04),(-0.04,0),(0,0.04),(0.04,0.08),(0.08,0.12),(0.12,0.3)):
            k=(q>=p0)&(q<p1)
            if k.sum()>5: print('      stretch %.2f..%.2f bohr/A n %d: published less formed %.3f +- %.3f, formed bonded part %.2f'%(p0,p1,k.sum(),z[k].mean(),z[k].std()/k.sum()**.5,(bl[m]+bq[m])[k].mean()))
