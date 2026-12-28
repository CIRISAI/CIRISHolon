import json; import parts as PT; from parts import *
d=json.load(open(HERE+'final.json'))['seven2']; x,dd,s,lab=PT.classes(d); print()
def tab(nm,v,ed):
    for a,b in zip(ed[:-1],ed[1:]):
        k=(v>=a)&(v<b)
        if k.sum()>5: print('  ',nm,'%.1f to %.1f: %d, size %.3f | %.2f, left %.4f | %.3f, solved over form %.2f | %.2f, mean left %+.4f | %+.3f'%(a,b,k.sum(),*rm(Y[4][k]),*rm(dd[k]),*((x*Y[4])[k].sum(0)/(x*x)[k].sum(0)),*dd[k].mean(0)))
tab('nearest O-O',s['romin'],(0,4.8,5.0,5.2,5.4,5.8,9)); tab('nearest H-H',s['hhmin'],(0,3.6,4.0,4.4,4.8,9))
# the middle water of the crowds: how many it gives to and takes from
for n in (5,17):
    P=PP[n].mean(1); f=lambda p:KN.full(d); m=Y[n]-value(f,[],n); g=PT.shape(P); acc=g['give'][:,:,0].sum(1); don=g['give'][:,0].sum(1)
    for a in range(0,4):
        for b in range(0,4):
            k=(acc==a)&(don==b)
            if k.sum()>=6: print('   crowds of %d, middle water takes %d gives %d: %d, solved %+.3f | %+.2f, left %+.3f +- %.3f | %+.2f +- %.2f'%(n,a,b,k.sum(),*Y[n][k].mean(0),m[k][:,0].mean(),m[k][:,0].std()/k.sum()**.5,m[k][:,1].mean(),m[k][:,1].std()/k.sum()**.5))
