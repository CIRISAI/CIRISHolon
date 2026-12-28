# the own pull by the field's answer alone (crowd.py's model: law 7's charges and bent seats, the answering water's charges and bending at its moved places), beside the solves, by shells
import sys,json,time,numpy as np
D='/tmp/claude-0/s/584917408965/scratchpad/tmp/own/'; exec(open(D+'ownform.py').read().split("\nif __name__")[0]); KJ_=KJ
def fieldpull(names):
    g={'__name__':'x'}; exec(open('/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/crowd.py').read().split("\nif __name__")[0],g); one=g['one']; out={}
    for nm in names:
        T=json.load(open(D+nm+'.json')); F=np.zeros((3*len(T),6))
        for k,t in enumerate(T):
            x=np.array(t['x']).reshape(3,3,3)
            for w in range(3): o=[q for q in range(3) if q!=w]; F[3*k+w]=one(x[w]-x[w,0],x[o]-x[w,0])[1]/KJ_
        np.save(D+nm+'_field.npy',F); out[nm]=F
    return out
if __name__=='__main__':
    t0=time.time(); fieldpull(sys.argv[1:] or ['old','new'])
    for nm in (sys.argv[1:] or ['old','new']):
        T,X,Y,sh,d=load(nm); P=pull(Y); F=np.load(D+nm+'_field.npy'); S=pull(by(s4m(),X)); print(nm,len(T),'triples, %.0f s'%(time.time()-t0))
        for k in range(7):
            m=sh==k; f=lambda A,q:np.sqrt((A[m][:,q]**2).mean())*KJ_; a=(F[m][:,:2]*P[m][:,:2]).sum()/(F[m][:,:2]**2).sum(); b=(F[m][:,2]*P[m][:,2]).sum()/(F[m][:,2]**2).sum(); print('  shell %d %4d rows: arms size %.3f, field leaves %.3f (times %.2f: %.3f), S4m %.3f | angle size %.3f, field leaves %.3f (times %.2f), S4m %.3f'%(k,m.sum(),f(P,[0,1]),f(P-F,[0,1]),a,f(P-a*F,[0,1]),f(P-S,[0,1]),f(P,[2]),f(P-F,[2]),b,f(P-S,[2])))
