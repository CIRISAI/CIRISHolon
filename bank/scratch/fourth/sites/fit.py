# the shape numbers of a form, formed on the fours together with the crowds of 5 and 9 (the 17s are never seen), each water at its own strength in its group's functions
import sys,time,json,numpy as np,fld; from fld import *; from scipy.optimize import least_squares
CR=np.load(HERE+'data/crowds.npz'); FO=np.load(HERE+'data/fours.npz'); PH=('liq300','liq260','ice240')
S=np.load(HERE+'strength.npz') if __import__('os').path.exists(HERE+'strength.npz') else None
if S is None:       # first account of the strengths, by a water's part in its group
    WT=dict(mu=np.array([0.7992,0.8069,0.8078,0.7952]),al=np.array([[8.95,7.535,8.166],[8.662,7.178,7.77],[8.585,7.125,7.695],[9.167,7.673,8.32]])); TY={4:np.full((len(FO['P']),4),2,np.int32)}
    for n in (5,9,17): t=np.ones((len(CR['P%d'%n]),n),np.int32); t[:,0]=0 if n==5 else 3; t[:,1:5]=1 if n==5 else 0; TY[n]=t
else: WT=dict(mu=S['mu'],al=S['al']); TY={n:S['ty%d'%n].astype(np.int32) for n in (4,5,9,17)}
if __import__('os').environ.get('SITES_STR','four')=='four':      # the same four solved in its own and in a crowd's functions differs by under one part in a hundred (samefour.log), so every solved group is laid at one strength, the fours'
    WT=dict(mu=np.array([FOUR['mu']]),al=np.array([FOUR['al']])); TY={n:np.zeros((len(FO['P']) if n==4 else len(CR['P%d'%n]),n),np.int32) for n in (4,5,9,17)}
PP={4:FO['P'],**{n:CR['P%d'%n] for n in (5,9,17)}}; Y={4:es(FO['four']),**{n:es(CR['past%d'%n]) for n in (5,9,17)}}
def lay(M,n,more=0,s=None):      # -> (k,2 volumes,13)
    P=PP[n] if s is None else PP[n][s]; t=TY[n] if s is None else TY[n][s]; k=len(P); return groups(P.reshape(-1,n,3,3),M,np.repeat(t,2,0),more).reshape(k,2,NO)
def eslast(v): return np.stack([v.mean(1),(v[:,1]-v[:,0])/0.06],1)      # (k,2,...) -> (k,2,...): middle, slope
def value(form,p,n,s=None):      # a form: p -> (model dictionary, the thirteen weights of what field.c gives back)
    M,c=form(p); v=lay(M,n,(2 if np.any(c[4:]) else int(np.any(c[1:4])))+(4 if c[3] else 0),s); return eslast(v@c)
# the weights: a four's miss against 0.008 kJ/mol and a tenth of its size, its slope's against four times that; a crowd of 5 against 0.03 | 0.12, a crowd of 9 against 0.06 | 0.24, and each phase's mean of the 5s and 9s against 0.01 | 0.04 and 0.03 | 0.12
sz=np.sqrt((Y[4][:,0]**2+(Y[4][:,1]/3.5)**2)/2); SG=np.sqrt(0.008**2+(0.1*sz)**2); FW=1/np.stack([SG,4*SG],1)
def rest(form,p,sub=1,parts=(4,5,9)):
    r=[]
    if 4 in parts: s=slice(0,None,sub); r.append(((value(form,p,4,s)-Y[4][s])*FW[s]).ravel()*np.sqrt(sub)*0.5)
    for n,a,b in ((5,0.03,0.01),(9,0.06,0.03)):
        if n not in parts: continue
        d=value(form,p,n)-Y[n]; r.append((d/np.array([a,4*a])).ravel())
        for ph in PH: k=CR['name%d'%n]==ph; r.append(d[k].mean(0)/np.array([b,4*b]))
    r=np.concatenate(r); return np.where(np.isfinite(r),r,50.0)
def fit(form,p0,lo=None,hi=None,sub=4,say=None,parts=(4,5,9),nfev=25):
    p0=np.array(p0,float); lo=np.full(len(p0),-np.inf) if lo is None else np.array(lo,float); hi=np.full(len(p0),np.inf) if hi is None else np.array(hi,float); t=time.time()
    if len(p0)==0: r=rest(form,p0,1,parts); return p0,0*p0,(r*r).sum()
    o=least_squares(lambda p:rest(form,p,sub,parts),p0,bounds=(lo,hi),diff_step=1e-3,x_scale=np.maximum(abs(p0),0.1),max_nfev=nfev,ftol=1e-4,xtol=1e-4)
    J=o.jac; n=len(o.fun); H=np.linalg.pinv(J.T@J); g=J*o.fun[:,None]; e=np.sqrt(np.diag(H@(g.T@g)@H)); r=rest(form,o.x,1,parts); return o.x,e,(r*r).sum()
def report(form,p,sizes=(5,9,17),fours=True,say=print):
    out={}
    if fours:
        x=value(form,p,4); d=Y[4]-x
        for k in ('drawn','star','path'):
            for ph in ('ice240','liq300'): s=(FO['kind']==k)&(FO['name']==ph); say('   fours %-5s %-6s left %.4f | %.3f of %.3f | %.3f, solved over it %.2f | %.2f, mean left %+.4f | %+.3f'%(k,ph,*rm(d[s]),*rm(Y[4][s]),*((x*Y[4])[s].sum(0)/(x*x)[s].sum(0)),*d[s].mean(0)))
        ch=FO['chance']; 
        for ph in ('ice240','liq300'): s=(FO['kind']=='drawn')&(FO['name']==ph); q=d[s]/(4*ch[s][:,None]); say('   the slab\'s sum of fours by the draw, a molecule, %s: left %+.3f +- %.3f | %+.2f +- %.2f'%(ph,q[:,0].mean(),q[:,0].std()/s.sum()**.5,q[:,1].mean(),q[:,1].std()/s.sum()**.5))
    for n in sizes:
        x=value(form,p,n); d=Y[n]-x
        for ph in PH: s=CR['name%d'%n]==ph; k=s.sum()**.5; out[n,ph]=d[s]; say('   crowds of %2d %s %3d: left %+.3f +- %.3f | %+.2f +- %.2f, rms %.3f | %.2f'%(n,ph,s.sum(),d[s][:,0].mean(),d[s][:,0].std(ddof=1)/k,d[s][:,1].mean(),d[s][:,1].std(ddof=1)/k,*rm(d[s])))
    return out
def short(form,p):       # one line: the weighted miss of the fours, the means of 5s, 9s, 17s
    x=value(form,p,4); d=Y[4]-x; s=FO['kind']=='drawn'; o='4s %.4f|%.3f stars %+.3f|%+.2f'%(*rm(d[s]),*d[FO['kind']=='star'].mean(0))
    for n in (5,9,17):
        d=Y[n]-value(form,p,n); o+=' ; %d:'%n+' '.join('%+.3f|%+.2f'%tuple(d[CR['name%d'%n]==ph].mean(0)) for ph in PH)+' rms %.3f|%.2f'%tuple(rm(d))
    return o
B_DZ=np.array([-12.7,-0.04,-5.4]); G_DZ=np.array([424.,802.,616.,221.,252.,235.])
def lin(c3=None,c4=None): c=np.zeros(NO); c[0]=1; c[4:7]=0 if c3 is None else c3; c[7:]=0 if c4 is None else c4; return c
if __name__=='__main__':
    t=time.time(); f=lambda p:(three(WT,p),lin()); r=rest(f,forms.PAR); print('standing three atoms, cost %.0f'%(r@r),short(f,forms.PAR),round(time.time()-t,1),'s',flush=True)
    f=lambda p:(three(WT,p),lin(B_DZ)); r=rest(f,forms.PAR); print('with the lone cubic, cost %.0f'%(r@r),short(f,forms.PAR),flush=True)
    for tag,f in (('refit, no cubic',lambda p:(three(WT,p),lin())),('refit, lone cubic',lambda p:(three(WT,p),lin(B_DZ))),('refit, lone cubic and quartic',lambda p:(three(WT,p),lin(B_DZ,G_DZ)))):
        t=time.time(); p,e,c=fit(f,forms.PAR,[0,0,.2,.2,.3,-.4],[5,2.2,6,6,4,.45]); print(tag,'numbers',p.round(3),'+-',e.round(3),'cost %.0f'%c,round(time.time()-t,1),'s\n     ',short(f,p),flush=True)
