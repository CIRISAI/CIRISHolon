exec(open('/tmp/claude-0/s/584917408965/scratchpad/tmp/own/past/through.py').read().split("\nif __name__")[0])
if __name__=='__main__':
    nf=5; f=np.random.default_rng(1).integers(0,nf,draws.max()+1)[draws]; CF={l:former(l) for l in (1e-5,1e-3,1e-2)}; p={'learnt':np.full(n,np.nan),**{l:np.full(n,np.nan) for l in CF}}; Q=white(1.0); c5=np.full(n,np.nan)
    for q in range(nf):
        te=f==q; F=NS['Form'](T.take(~te),y[~te],U8,1.0,0.08,0.002); p['learnt'][te]=F(T.take(te)); v=lay(F)
        for l in CF: p[l][te]=A[te]@back(CF[l],v)
        b,_=fit(np.where(~te)[0],Q,30,20.0); c5[te]=A[te]@b
    say('nothing',y); say('columns alone (5 folds)',y-c5); say('learnt (5 folds)',y-p['learnt'])
    for l in CF: say('learnt, laid on the map, formed there by %.0e'%l,y-p[l])
    say('mean of columns and learnt',y-(c5+p['learnt'])/2); say('mean of columns and laid 1e-3',y-(c5+p[1e-3])/2)
