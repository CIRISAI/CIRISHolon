exec(open('/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/third/draw_read.py').read().split('\nif __name__')[0])
for name,n,f in SETS:
    ids,L,P,E,ch=load(name,n,f); m=np.stack([np.concatenate([words(at(P[k:k+400],v),X8)[1] for k in range(0,len(P),400)]) for v in(-0.03,0.03)],1); dd=((E-m)/(4*ch[:,None])).mean(1); O=P[:,:,0]
    R=np.linalg.norm(O[:,:,None]-O[:,None],axis=-1); print(name,'rest of the fit: rms %.4f of %.4f'%(((E-m)**2).mean()**.5,(E**2).mean()**.5))
    for k in np.argsort(-np.abs(dd))[:9]:
        r=np.sort(R[k][np.triu_indices(4,1)]); print('  ',ids[k],'part %.1f'%dd[k],'solved',E[k].round(4),'x8',m[k].round(4),'chance*1e3 %.3f'%(1e3*ch[k]),'distances',r.round(1),'of water 0',np.sort(R[k][0])[1:].round(1))
    # where the scatter comes from, by the size of the longest gap in the chain
    big=np.array([np.sort(R[k][np.triu_indices(4,1)])[2] for k in range(len(ids))]); 
    for lo,hi in ((0,5.6),(5.6,6.5),(6.5,7.5),(7.5,9),(9,12),(12,30)):
        u=(big>=lo)&(big<hi)
        if u.sum(): print('   third gap %.1f to %.1f: %d fours, sum part %.3f, share of the variance %.2f'%(lo,hi,u.sum(),dd[u].sum()/len(ids),(dd[u]**2).sum()/(dd**2).sum()))
