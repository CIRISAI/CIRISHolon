# the four numbers of the final line, read so that the law's own map on whole quivering slabs holds what the arms answer on every water: the level by the solve, and the shared answer, the turning and the neighbours' spread by S4s's lines
import json,numpy as np
Q='/tmp/claude-0/s/584917408965/scratchpad/tmp/quiver/'; PH=('ice240q','liq300q')
LEVEL=np.array([-0.0936,0.7124,1.5110,1.2126]); REST=np.array([-0.0338,-0.0927,0.0612,0.1783])+np.array([-0.1122,-0.0654,0.0427,0.1238])+np.array([-0.0087,-0.0148,0.0074,0.0246]); LINE=np.array([-0.2483,0.5395,1.6222,1.5394]); CROWD1=np.array([-0.1425,0.5747,1.5876,1.4266])
H=lambda p,l:[json.loads(x) for x in open(Q+f'hear_frames_{p}_{l}.jsonl')]
def slabs(p):
    r={x['frame']:x for x in H(p,'rigid')}; P={l:{x['frame']:(x['e']-r[x['frame']]['e'],x['slope']-r[x['frame']]['slope']) for x in H(p,l)} for l in ('partP','partB','partO')}
    W={}; 
    for l in open(Q+f'wholeq_{p}.jsonl'): d=json.loads(l); W.setdefault(d['f'],{})[d['ln']]=d['W']
    f=sorted(k for k in W if -0.005 in W[k] and 0.005 in W[k]); w=np.array([[(W[k][-0.005]+W[k][0.005])/2,(W[k][0.005]-W[k][-0.005])/0.03] for k in f]); q=np.array([[P[l][k] for l in ('partP','partB','partO')] for k in f]); return f,w,q   # frames; level mean, slope; parts (frame, part, [mean, slope])
if __name__=='__main__':
    A=[];b=[];s=[]
    for p in PH:
        f,w,q=slabs(p); n=len(f); m,sl=w.mean(0); em,es=w.std(0,ddof=1)/n**.5; M=q.mean(0); lv=LEVEL[0]+M[:,0]@LEVEL[1:],M[:,1]@LEVEL[1:]; print(p,n,'frames: the level by the solve %.4f +- %.4f, slope %.3f +- %.3f; by the map on S4s\'s line of the level %.4f, %.3f; parts'%(m,em,sl,es,*lv),M.round(4).tolist())
        res=w-np.stack([LEVEL[0]+q[:,:,0]@LEVEL[1:],q[:,:,1]@LEVEL[1:]],1); print('    a frame at a time, solve less map: %.4f +- %.4f, slope %.3f +- %.3f'%(res[:,0].mean(),res[:,0].std(ddof=1)/n**.5,res[:,1].mean(),res[:,1].std(ddof=1)/n**.5))
        k=np.array([m/(lv[0]),sl/lv[1]]); rest=np.array([REST[0]+M[:,0]@REST[1:],M[:,1]@REST[1:]]); print('    the rest by the map: %.4f, slope %.3f; with the level\'s own shortfall in it %.4f, %.3f'%(*rest,rest[0]*1.0,rest[1]*k[1])); tgt=np.array([m+rest[0],sl+rest[1]*k[1]]); sd=np.array([0.02,0.15])
        A+= [np.r_[1,M[:,0]],np.r_[0,M[:,1]]]; b+=tgt.tolist(); s+=sd.tolist()
    A=np.array(A); b=np.array(b); print('targets',b.round(4)); print('S4s line by the map',(A@LINE).round(4),'crowd1',(A@CROWD1).round(4))
    try: c=np.linalg.solve(A,b); print('the four numbers that hold all four exactly',c.round(4),'condition %.0f'%np.linalg.cond(A/np.array([0.02,0.15,0.02,0.15])[:,None]))
    except np.linalg.LinAlgError: pass
    # near S4s's line: least change of its numbers, each by its own size, that brings the four within their doubt
    for tight in (0.3,0.1,0.05):
        D=np.diag([0.1,tight*LINE[1],tight*LINE[2],tight*LINE[3]]); W_=np.diag(1/np.array(s)); G=np.vstack([W_@A@D,np.eye(4)]); y=np.r_[W_@(b-A@LINE),np.zeros(4)]; x=np.linalg.lstsq(G,y,rcond=None)[0]; c=LINE+D@x; print('within %.0f%% of the line:'%(100*tight),c.round(4),'leaves',(A@c-b).round(4))
