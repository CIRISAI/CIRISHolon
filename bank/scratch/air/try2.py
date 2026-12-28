import sys; WHAT=sys.argv[1]; sys.argv=['x']; exec(open('airpair.py').read())
A=1/0.529177210903; t=time.time()
at=[(0,'N',(0,0,0.55*A)),(0,'N',(0,0,-0.55*A)),(1,'N',(3.7*A,0.4*A,0.38*A)),(1,'N',(3.7*A,-0.4*A,-0.38*A))]
if WHAT.endswith('+mb'):
    MB=[[0,[0.9,1]],[0,[0.3,1]],[0,[0.1,1]],[1,[0.9,1]],[1,[0.3,1]],[1,[0.1,1]],[2,[0.6,1]],[2,[0.2,1]]]; old=mol
    def mol(at,have,spin,basis):
        a=[(e if m in have else 'ghost-'+e,tuple(x)) for m,e,x in at]; mid=np.mean([np.mean([x for m,e,x in at if m==k],0) for k in(0,1)],0); a.append(('ghost-He',tuple(mid))); b={k:gto.basis.load(basis,k.replace('ghost-','')) for k,_ in a[:-1]}; b['ghost-He']=MB; return gto.M(atom=a,basis=b,unit='Bohr',spin=spin,verbose=0,max_memory=6000)
d=meet(at,(0,0),WHAT.replace('+mb',''),whole); print(WHAT,'functions',mol(at,(0,1),0,WHAT.replace('+mb','')).nao,d.round(5),'step %.5f whole %.5f'%(d[2]+d[3]-d[1],d[0]+d[2]+d[3]),round(time.time()-t,1),'s',flush=True)
