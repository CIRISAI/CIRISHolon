# the line that carries what the arms answer, held to the law's own map on whole quivering slabs: each phase's mean and its slope in ln V under the own pull of 1,770 triples
import json,glob,numpy as np
Q='/tmp/claude-0/s/584917408965/scratchpad/tmp/quiver/'; K='/tmp/claude-0/s/584917408965/scratchpad/tmp/k9/engine/kernel/'; PH=('ice240q','liq300q')
LEVEL=np.array([-0.1371,0.6602,1.4096,1.2446]); REST=np.array([-0.0062,-0.0875,0.0570,0.1821])+np.array([-0.1071,-0.0588,0.0396,0.1195])+np.array([-0.0052,-0.0139,0.0069,0.0249]); LINE=np.array(json.load(open(K+'line9.json'))[:4])
H=lambda p,l:{x['frame']:x for x in (json.loads(y) for y in open(Q+f'hear_frames_{p}_{l}.jsonl'))}
sem=lambda v:np.asarray(v).std(0,ddof=1)/len(v)**.5
def slabs(p):
    r=H(p,'rigid'); P={l:H(p,l) for l in ('partP','partB9','partO9','law9n','partI','partL')}; W={}
    for l in open(Q+f'wholeq_{p}.jsonl'): d=json.loads(l); W.setdefault(d['f'],{})[d['ln']]=d['W']
    f=sorted(k for k in W if -0.005 in W[k] and 0.005 in W[k]); w=np.array([[(W[k][-0.005]+W[k][0.005])/2,(W[k][0.005]-W[k][-0.005])/0.03] for k in f])
    q=np.array([[[P[l][k][c]-r[k][c] for c in ('e','slope')] for l in ('partP','partB9','partO9')] for k in f]).transpose(0,2,1); n9=np.array([[P['law9n'][k][c]-r[k][c]-sum(P[l][k][c]-r[k][c] for l in ('partI','partL')) for c in ('e','slope')] for k in f])
    D={}
    for g in glob.glob(K+f'old9/w9_{p}_*.jsonl'):
        for l in open(g): d=json.loads(l); D.setdefault((d['f'],d['w']),{})[d['ln']]=d
    k=[x for x in D if len(D[x])==2]; dl=np.array([[(D[x][-0.005]['L9']-D[x][-0.005]['L6']+D[x][0.005]['L9']-D[x][0.005]['L6'])/2,(D[x][0.005]['L9']-D[x][0.005]['L6']-D[x][-0.005]['L9']+D[x][-0.005]['L6'])/0.03] for x in k])
    direct=np.array([[[(D[x][-0.005][c]+D[x][0.005][c])/2,(D[x][0.005][c]-D[x][-0.005][c])/0.03] for c in ('A','B','O9','L9')] for x in k]); return f,w,q,n9,dl,direct
if __name__=='__main__':
    A=[];b=[];s=[]
    for p in PH:
        f,w,q,n9,dl,direct=slabs(p); m,sl=w.mean(0); ed=sem(dl); d=dl.mean(0); M=q.mean(0)     # M: [e|slope][P,B,O]
        lv=np.array([LEVEL[0]+M[0]@LEVEL[1:],M[1]@LEVEL[1:]]); rs=np.array([REST[0]+M[0]@REST[1:],M[1]@REST[1:]]); tot=np.array([LINE[0]+M[0]@LINE[1:],M[1]@LINE[1:]])
        print(p,len(f),'slabs,',len(dl),'waters drawn'); print('   level: own6 on every water %.4f, %.3f; the new pull less it %.4f +- %.4f, %.3f +- %.3f ; so %.4f, %.3f ; its line by the map %.4f, %.3f'%(m,sl,d[0],ed[0],d[1],ed[1],m+d[0],sl+d[1],*lv))
        print('   words of drawn waters, direct: pairs both own level | mean',direct.mean(0)[:,0].round(3),'slope',direct.mean(0)[:,1].round(2),'+-',sem(direct)[:,1].round(2)); print('   words by the maps: mean',M[0].round(3),'slope',M[1].round(2))
        tgt=np.array([m,sl])+d+rs; print('   the whole: wanted %.4f, %.3f ; by the line and the map %.4f, %.3f ; law9n itself (no constant) %.4f, %.3f'%(*tgt,*tot,*n9.mean(0)))
        A+=[np.r_[1,M[0]],np.r_[0,M[1]]]; b+=tgt.tolist(); s+=[max(ed[0],0.02),max(ed[1],0.06)]
    A=np.array(A); b=np.array(b); s=np.array(s)
    for tight in (1.0,0.3,0.1,0.05):
        Dg=np.diag([0.1,tight*LINE[1],tight*LINE[2],tight*LINE[3]]); W_=np.diag(1/s); G=np.vstack([W_@A@Dg,np.eye(4)]); y=np.r_[W_@(b-A@LINE),np.zeros(4)]; x=np.linalg.lstsq(G,y,rcond=None)[0]; c=LINE+Dg@x; print('free by %.2f: the line'%tight,c.round(4),'leaves',(b-A@c).round(4))
