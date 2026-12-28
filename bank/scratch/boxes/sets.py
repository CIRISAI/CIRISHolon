import bz2,io,os,re,sys,numpy as np
D='/tmp/claude-0/s/584917408965/scratchpad/tmp/gap/lit/icedens/out/frames/'
def ld(n): return np.load(io.BytesIO(bz2.open(D+n).read()),allow_pickle=False)
def sets(kind):
    names=sorted({f[:-len('box.npy.bz2')] for f in os.listdir(D) if f.startswith('test_'+kind+'_set') and f.endswith('box.npy.bz2')}); t=bz2.open(D+'test_'+kind+'_type.raw.bz2').read().split(); return names,np.array([int(x) for x in t])
if __name__=='__main__':
    for kind in ('10_MB-polRefOrthogonalIce_Ice_Ih','15_Ice_Ih','00_dlpoly_298K','00_dlpoly_238K'):
        names,t=sets(kind); n=len(t)//3; print(kind,'waters',n,'types',t[:6])
        for p in names:
            b,c,e,f,v=[ld(p+k+'.npy.bz2') for k in ('box','coord','energy','force','virial')]; B=b.reshape(-1,3,3); V=np.abs(np.linalg.det(B)); rho=n*18.01528/6.02214076e23/(V*1e-24); E=e.ravel()/n*96.48533212; F=f.reshape(len(e),-1,3)
            off=np.abs(B-np.einsum('nii->ni',B)[:,:,None]*np.eye(3)).max(); W=v.reshape(-1,3,3).trace(axis1=1,axis2=2)/n*96.48533212
            print(' ',p[len('test_'+kind)+1:-1],len(e),'rho %.4f sd %.4f'%(rho.mean(),rho.std()),'E %.3f sd %.3f'%(E.mean(),E.std()),'virial %.2f sd %.2f kJ/mol'%(W.mean(),W.std()),'off %.3f'%off,'boxes',np.round(B[0].diagonal(),2),'force rms %.3f sum %.1e'%(F.std(),np.abs(F.sum(1)).max()))
