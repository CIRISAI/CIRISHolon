import fit as FT; from fit import *; from gen import gen
def split(form,p):     # the 17s and 9s: how much of the form's sum is sets of four, and how much five and more
    import itertools
    for n in (5,9,17):
        P=PP[n]; k=len(P); M,c=form(p); more=2 if np.any(c[4:]) else 0; tot=value(form,p,n); s4=np.zeros((k,2)); 
        for t in itertools.combinations(range(1,n),3):
            i=[0,*t]; s4+=(groups(P[:,:,i].reshape(-1,4,3,3),M,np.repeat(TY[n][:,i],2,0),more)@c).reshape(k,2)
        s4=es(s4)
        for ph in PH: s=CR['name%d'%n]==ph; print('   %2d %s form %+.3f | %+.2f: sets of four %+.3f | %+.2f, five and more %+.3f | %+.2f; solved %+.3f | %+.2f'%(n,ph,*tot[s].mean(0),*s4[s].mean(0),*(tot-s4)[s].mean(0),*Y[n][s].mean(0)),flush=True)
if __name__=='__main__':
    D=dict(chg='4',aL=0.224,aT=0.075,share=True,b=1,tO=2.959,tH=3.994,AO=1.868,AH=.464,rho=.731); f=lambda p:gen(WT,D); FT.report(f,[]); split(f,[])
    x=value(f,[],4); d=Y[4]-x; ch=FO['chance']; q=FO['kind']=='drawn'
    for ph in ('ice240','liq300'):
        s=q&(FO['name']==ph)
        for a,b in ((0,.01),(.01,.03),(.03,.1),(.1,.3),(.3,2)):
            z=s&(abs(Y[4][:,0])>=a)&(abs(Y[4][:,0])<b); w=1/(4*ch[z])/s.sum(); print(ph,'fours of size %.2f to %.2f: %d, solved over form %.2f | %.2f; their part of the slab\'s sum %+.3f | %+.2f, left %+.3f | %+.2f'%(a,b,z.sum(),*((x*Y[4])[z].sum(0)/(x*x)[z].sum(0)),*(Y[4][z]*w[:,None]).sum(0),*(d[z]*w[:,None]).sum(0)))
