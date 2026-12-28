# the lone water's second and third bending in its own functions, from solves in even fields (own frame x along H-H, z along the axis)
import sys; sys.path.insert(0,'/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/fourth/hartree')
from hart import *
def energy(w,f):
    V=np.einsum('x,xpq->pq',f,w.r); X=np.zeros((1,w.nv,5)); V0=V-0*V; hist=[]
    for it in range(60):
        D=w.dD(X); dw=D[:,w.i,w.j]*w.w; G=dw@w.Wp; Fp=w.F0+G+V[w.i,w.j]; F=np.empty((1,w.n,w.n)); F[:,w.i,w.j]=Fp; F[:,w.j,w.i]=Fp; r=F[:,5:,:5]+F[:,5:,5:]@X-X@F[:,:5,:5]-X@(F[:,:5,5:]@X)
        if np.abs(r).max()<1e-11: break
        X=X-(r.reshape(1,-1)@w.Hi).reshape(1,w.nv,5)
    return float((dw*(w.F0+0.5*G+V[w.i,w.j])).sum()+2*np.trace(V[:5,:5])-(Z@BODY)@f)   # field E = f acts on charges: -f.r_nuc Z + f.r_e
if __name__=='__main__':
    for name in ('own','aug'):
        w=Water(name); h=0.004; e=np.eye(3); E=lambda *f:energy(w,np.array(f,float)*h); z1=[E(0,0,k) for k in (-2,-1,1,2)]; 
        mu=-(8*(z1[2]-z1[1])-(z1[3]-z1[0]))/(12*h); bz=-(z1[3]-2*z1[2]+2*z1[1]-z1[0])/(2*h**3); g=[-(E(*(2*v))-4*E(*v)+6*0-4*E(*(-v))+E(*(-2*v)))/h**4 for v in e]
        d2=lambda a,s:(E(*(e[a]+s*e[2]))+E(*(-e[a]+s*e[2]))-2*E(*(s*e[2])))/h**2; bx,by=[-(d2(a,1)-d2(a,-1))/(2*h) for a in (0,1)]; al=[-(E(*v)+E(*(-v)))/h**2 for v in e]; gm=lambda a,b:-((E(*(e[a]+e[b]))+E(*(e[a]-e[b]))+E(*(-e[a]+e[b]))+E(*(-e[a]-e[b])))-2*(E(*e[a])+E(*(-e[a]))+E(*e[b])+E(*(-e[b]))))/h**4
        print(name,'dipole %.4f bending'%mu,np.round(al,3),'second: zxx %.2f zyy %.2f zzz %.2f'%(bx,by,bz),'third: xxxx yyyy zzzz',np.round(g,0),'xxyy xxzz yyzz',np.round([gm(0,1),gm(0,2),gm(1,2)],0))
