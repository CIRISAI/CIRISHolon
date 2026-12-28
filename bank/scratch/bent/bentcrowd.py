import sys; src=open('/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/bent/bent.py').read().split("\nif __name__=='__main__':")[0]; exec(src)
L=json.load(open(W17+'list17.json')); K,N=0,3; t0=time.time(); out=[];nm=[];ids=[]
for r in L[::N]:
    Q0=np.array(r['P']).reshape(1,-1,3,3); out.append([past(at(Q0,v)[0],lambda x:answerc(x,CROWD)) for v in (-0.03,0.03)]); nm.append(r['name']); ids.append(r['i'])
out=np.array(out); nm=np.array(nm)
for b in ('crowd','aug-cc-pvtz'):
    c3,c4=sums(out,b)
    for n in ('ice240','liq300'):
        k=nm==n; f=lambda v:'%+.3f +- %.3f | %+.2f +- %.2f'%(v[:,0].mean(),v[:,0].std(ddof=1)/len(v)**.5,v[:,1].mean(),v[:,1].std(ddof=1)/len(v)**.5); print('%-12s %s %d crowds: cubic %s ; quartic %s ; both %s'%(b,n,k.sum(),f(en(c3[k])),f(en(c4[k])),f(en((c3+c4)[k]))))
np.savez('bentcrowd.npz',i=np.array(ids),v=out); print(round(time.time()-t0),'s')
