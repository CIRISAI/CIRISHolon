# the middle water alone in its whole crowd's functions, by the mean field: its dipole and its bending along its own three axes, so that the law can be set beside the crowd's solves at their own strength
# usage: lone17.py LIST.json OUT.jsonl FROM TO [threads]
import sys; ARG=sys.argv[1:]; sys.argv=['x','','','0','1',ARG[4] if len(ARG)>4 else '1']
src=open('/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/whole17/crowd17.py').read().split("\nif __name__")[0]; cut="    # a lone water's closed shells"
tail='''    H=0.004; O=P[0][0]; mid=(P[0][1]+P[0][2])/2-O; z=mid/np.linalg.norm(mid); x=P[0][1]-P[0][2]; x=x/np.linalg.norm(x); y=np.cross(z,x); AX=(x,y,z)
    with mol.with_common_orig(O): R=mol.intor('int1e_r',comp=3)
    ao=mol.aoslice_by_atom(); keys=[(100+k,) for k in range(7)]; F_={(100,):0.0}
    for a in range(3):
        for j,sg in enumerate((1,-1)): F_[(101+2*a+j,)]=sg*H*np.einsum('cij,c->ij',R,AX[a])
    nuc=lambda s:0.0; hof=lambda s:T+V[0]+F_[s]
    w1=gto.M(atom=[(('O','H','H')[a],tuple(P[0][a])) for a in range(3)],unit='Bohr',basis=B,verbose=0); f=scf.RHF(w1); f.conv_tol=1e-9; f.kernel(); C=np.zeros((m,5)); C[:ao[2][3]]=f.mo_coeff[:,:5]; G=build([C])[0]; run(keys,lambda s:G,'alone',1e-6)
    E={s:v[0] for s,v in done.items()}; e0=E[(100,)]; out={}
    out['mu']=[float((E[(101+2*a,)]-E[(102+2*a,)])/(2*H)) for a in range(3)]; out['al']=[float(-(E[(101+2*a,)]+E[(102+2*a,)]-2*e0)/H**2) for a in range(3)]
    q=sum(Z[a]*(P[0][a]-O) for a in range(3)); out['mu']=[float(q@AX[a])-out['mu'][a] for a in range(3)]; out['s']=round(time.time()-t0,1); return out
'''
exec(src[:src.index(cut)]+tail)
if __name__=='__main__':
    L_=json.load(open(ARG[0]))
    for r in L_[int(ARG[2]):int(ARG[3])]:
        P=np.array(r['P']).reshape(-1,3,3); o=solve(P); o.update(i=r['i'],name=r['name']); open(ARG[1],'a').write(json.dumps(o)+'\n'); print(r['i'],r['name'],'dipole %.4f'%o['mu'][2],'others %.1e %.1e'%tuple(o['mu'][:2]),'bending',np.round(o['al'],3),'mean %.3f'%np.mean(o['al']),'; dipole squared times bending squared %.2f'%(o['mu'][2]**2*np.mean(o['al'])**2),o['s'],'s',flush=True)
        if r is L_[int(ARG[2])]:
            o=solve(P[:1]); print('   alone in its own functions: dipole %.4f'%o['mu'][2],'bending',np.round(o['al'],3),'mean %.3f ; %.2f'%(np.mean(o['al']),o['mu'][2]**2*np.mean(o['al'])**2),flush=True)
