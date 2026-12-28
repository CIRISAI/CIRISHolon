# a lone water's own answer to the slope of the field (its numbers from finer.py, none fitted), the field's slope softened at RG: one column a softening, for every four and crowd
import sys,json,time,numpy as np; sys.path.insert(0,'/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/fourth/near'); from near5 import *
D='/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/fourth/near/'; I3=np.eye(3); SQ=('zz.zz','zz.xx','xx.xx','xz.xz','yz.yz','xy.xy'); LN=('z.zz','z.xx','x.xz','y.yz')
def slope(G,RG,dip='me'):
    k,m=G['k'],G['m']; Ax=G['Ax']; of=np.broadcast_to(G['off'],(k,m,m)); mu=G[dip]; same=G['same']; v,r2,Q,u=G['v'],G['r2'],G['Q'],G['u']; r=np.sqrt(r2); b1c,b2c=forms.bs(np.where(same[None,:,:,None],1.0,(u**2).sum(-1)),RG); b1,b2=forms.bs(r2,RG); b3=np.where(r<RG,15/RG**7,15/(r2**3*r))
    qo=np.einsum('kjc,kij->kijc',Q,of); g=(b1c*qo).sum((2,3))[...,None,None]*I3-np.einsum('kijc,kijca,kijcb->kiab',b2c*qo,u,u); vm=np.einsum('kijx,kjx->kij',v,mu); g=g-np.einsum('kij,kija,kijb->kiab',b3*of*vm,v,v)+(b2*of*vm).sum(2)[...,None,None]*I3+np.einsum('kij,kija,kjb->kiab',b2*of,v,mu)+np.einsum('kij,kijb,kja->kiab',b2*of,v,mu)
    return np.einsum('kixa,kixy,kiyb->kiab',Ax,g,Ax,optimize=True)
def columns(G,S,resp,RG,dip='me'):       # the answer's two parts: field with slope, slope with slope (kJ/mol), the lone water's own numbers
    g=slope(G,RG,dip); F=np.einsum('kmx,kmxa->kma',G[dip],G['Ax'])/S[...,1:]; zz,xx,xz,yz,xy=g[...,2,2],g[...,0,0],g[...,0,2],g[...,1,2],g[...,0,1]
    a=[F[...,2]*zz,F[...,2]*xx,F[...,0]*xz,F[...,1]*yz]; b=[zz*zz,zz*xx,xx*xx,xz*xz,yz*yz,xy*xy]
    return -KJ*np.stack([sum(resp['slope:'+n]*x for n,x in zip(LN,a)).sum(1),sum(resp['slopes:'+n]*x for n,x in zip(SQ,b)).sum(1)],1)
if __name__=='__main__':
    R=json.load(open(D+'finer.json')) if len(sys.argv)<2 else None; t0=time.time(); RGS=(3.8,4.4,5.0,5.6,6.4)
    q=np.load(D+'snap_fours.npz'); z=np.load(D+'snap_crowds.npz'); f4,fc=R['four']['resp'],R['five']['resp']; mk=lambda rs:(lambda P,S:(lambda G:np.concatenate([columns(G,S,rs,rg) for rg in RGS],1))(gatherS(P,S)))
    # check of the field's slope: step the seat's place along a direction of a lone partner's field
    P=q['P'][:2,0,:2]; S=flatS(forms.FOUR,P); G=gatherS(P,S); g=slope(G,3.8); h=1e-4
    def field(P,x): st=P[:,0,0]+forms.axes(P[:,0])[...,2]*seat+x; Q=S[0,0,0]/LEV*np.array([-2.,1.,1.]); s1=P[:,1,0]+forms.axes(P[:,1])[...,2]*seat; src=np.stack([s1,P[:,1,1],P[:,1,2]],1); u=st[:,None]-src; b1,b2=forms.bs((u**2).sum(-1),3.8); E=(b1*Q)[...,None]*u; E=E.sum(1); v=st-s1; b1,b2=forms.bs((v**2).sum(-1),3.8); mu=G['me'][:,1]; return E+b2[:,None]*(v*mu).sum(-1)[:,None]*v-b1[:,None]*mu
    J=np.stack([(field(P,h*I3[a])-field(P,-h*I3[a]))/(2*h) for a in range(3)],1); A0=forms.axes(P[:,0]); print('the field\'s slope against a step',np.abs(np.einsum('kxa,kxy,kyb->kab',A0,J,A0)-g[:,0]).max(),'of',np.abs(g[:,0]).max())
    out={4:np.stack([fourthS(q['P'][:,a],flatS(forms.FOUR,q['P'][:,a]),mk(f4)) for a in (0,1)],1)}
    for n in (5,9,17): P=z[f'P{n}']; out[n]=np.stack([pastS(P[:,a],flatS(forms.CROWD,P[:,a]),mk(fc)) for a in (0,1)],1)
    np.savez(D+'slopes.npz',**{f'x{k}':v for k,v in out.items()},RG=np.array(RGS)); print(round(time.time()-t0),'s')
