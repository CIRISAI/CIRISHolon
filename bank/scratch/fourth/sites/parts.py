import knobs as KN; from knobs import *
def comp(D):
    f=lambda p:KN.full(D); r4=FT.rest(f,[],1,(4,)); r5=FT.rest(f,[],1,(5,)); r9=FT.rest(f,[],1,(9,)); n5=len(PP[5])*2; n9=len(PP[9])*2; e=r4.reshape(-1,2); print('cost: fours %.0f (energy %.0f slope %.0f), fives %.0f (energy %.0f slope %.0f; means %.0f), nines %.0f (energy %.0f slope %.0f; means %.0f)'%(r4@r4,(e[:,0]**2).sum(),(e[:,1]**2).sum(),r5@r5,(r5[:n5:2]**2).sum(),(r5[1:n5:2]**2).sum(),(r5[n5:]**2).sum(),r9@r9,(r9[:n9:2]**2).sum(),(r9[1:n9:2]**2).sum(),(r9[n9:]**2).sum()))
def shape(P):      # what a four looks like: its bonds and what is near
    n,m=P.shape[:2]; O=P[:,:,0]; ro=np.linalg.norm(O[:,:,None]-O[:,None],axis=-1)+100*np.eye(m); H=P[:,:,1:]; rh=np.linalg.norm(H[:,:,:,None]-O[:,None,None],axis=-1); rh=np.where(np.eye(m,dtype=bool)[None,:,None],99,rh); give=(rh.min(2)<4.6); B=give|give.transpose(0,2,1); hh=np.linalg.norm(H[:,:,:,None,None]-H[:,None,None],axis=-1); hh=np.where(np.eye(m,dtype=bool)[None,:,None,:,None],99,hh); return dict(ro=ro,B=B,give=give,bonds=B.sum((1,2))//2,deg=B.sum(2),dmax=B.sum(2).max(1),romin=ro.min((1,2)),rhmin=rh.min((1,2,3)),hhmin=hh.min((1,2,3,4)),acc=give.sum(1),don=give.sum(2))
def classes(D,say=print):
    f=lambda p:KN.full(D); x=value(f,[],4); d=Y[4]-x; s=shape(FO['P'].mean(1)); ch=np.where(np.isnan(FO['chance']),np.inf,FO['chance']); 
    near=(s['ro']<7.0); nn=near.sum((1,2))//2; lab=[]
    for i in range(len(d)):
        b=s['bonds'][i]; dm=s['dmax'][i]; lab.append('ring of four' if b==4 and dm==2 else 'chain of four' if b==3 and dm==2 else 'star' if b==3 and dm==3 else 'three and one apart' if b==2 and dm==2 else 'two pairs' if b==2 else 'one bond' if b==1 else 'no bond' if b==0 else 'other (ring of three, 5+)')
    lab=np.array(lab)
    for l in sorted(set(lab)):
        for ph in ('ice240','liq300'):
            z=(lab==l)&(FO['name']==ph); q=z&(FO['kind']=='drawn'); N=((FO['kind']=='drawn')&(FO['name']==ph)).sum(); w=1/(4*ch[q])/N
            if z.sum()<8: continue
            u=d[q]*w[:,None]*N; say('   %-26s %s %4d: size %.3f | %.2f left %.3f | %.3f, solved over form %.2f | %.2f, mean left %+.4f | %+.3f; of the slab\'s sum %+.3f | %+.2f left %+.3f +- %.3f | %+.2f +- %.2f'%(l,ph,z.sum(),*rm(Y[4][z]),*rm(d[z]),*((x*Y[4])[z].sum(0)/(x*x)[z].sum(0)),*d[z].mean(0),*(Y[4][q]*w[:,None]).sum(0),(d[q]*w[:,None]).sum(0)[0],np.sqrt((u[:,0]**2).sum())/N,(d[q]*w[:,None]).sum(0)[1],np.sqrt((u[:,1]**2).sum())/N))
    return x,d,s,lab
if __name__=='__main__':
    D=dict(chg='4',aL=0.224,aT=0.075,share=True,b=1,tO=2.959,tH=3.994,AO=1.868,AH=.464,rho=.731); comp(D); x,d,s,lab=classes(D)
    z=FO['kind']!='x'
    for nm,v,ed in (('nearest O-O',s['romin'],(0,4.8,5.0,5.2,5.4,5.8,9)),('nearest H-O',s['rhmin'],(0,3.1,3.3,3.5,3.7,4.0,9)),('nearest H-H',s['hhmin'],(0,3.6,4.0,4.4,4.8,9))):
        for a,b in zip(ed[:-1],ed[1:]): k=(v>=a)&(v<b); print('  ',nm,'%.1f to %.1f: %d, size %.3f | %.2f, left %.4f | %.3f, solved over form %.2f | %.2f'%(a,b,k.sum(),*rm(Y[4][k]),*rm(d[k]),*((x*Y[4])[k].sum(0)/(x*x)[k].sum(0)))) if k.sum()>5 else None
