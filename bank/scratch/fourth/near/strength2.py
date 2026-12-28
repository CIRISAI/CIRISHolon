# the strengths' model with the crowds of 17 beside: the limit and the rate chosen on all; the middle waters of 17 (whole17/lone17.jsonl) and the outer ones (lone_17.jsonl) as they come
import sys,json,os,numpy as np; sys.path.insert(0,'/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/fourth/near'); import strength as ST; D=ST.D; X='/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/whole17/'
def middles():
    L={r['i']:r for r in json.load(open(X+'list17.json'))}; P=[];Y=[]
    for l in open(X+'lone17.jsonl'): r=json.loads(l); P.append(np.array(L[r['i']]['P']).reshape(-1,3,3)); Y.append([r['mu'][2]]+r['al'])
    return np.array(P),np.array(Y)
def data(): d=[ST.read('lone_fours'),ST.read('lone_fives'),middles()]; o=ST.read('lone_17') if os.path.exists(D+'lone_17.jsonl') else None; return d+([o] if o is not None and len(o[0]) else [])
def soft(x,LIM): return LIM*(1-np.exp(-np.maximum(x/LIM,-0.5)))
def model(c,LIM,P,k1): x=np.einsum('naf,af->na',ST.cols(P,k1),c); return ST.ALONE+soft(x,LIM)
def fit(dat,LIM,k1,w,lam=1e-3):
    c=np.zeros((4,8)); X=[ST.cols(P,k1) for P,_ in dat]
    for a in range(4):
        A=np.concatenate([x[:,a]*g for x,g in zip(X,w)]); y=np.concatenate([-LIM[a]*np.log(1-np.clip((Y[:,a]-ST.ALONE[a])/LIM[a],-0.5,0.95))*g*1.0 for (_,Y),g in zip(dat,w)]); s=np.sqrt((A*A).mean(0)); B=A/s; c[a]=np.linalg.solve(B.T@B+lam*len(A)*np.eye(8),B.T@y)/s
    return c
if __name__=='__main__':
    dat=data(); print([len(d[0]) for d in dat]); 
    for k1 in (0.35,0.45,0.55):
        for f in (0.7,0.8,0.9,1.0,1.2):
            LIM=np.array([-0.03,1.2,1.5,1.6])*f; c=fit(dat,LIM,k1,[1.,1.5,3.]+[3.]*(len(dat)-3)); print('rate',k1,'limit',f,*('  %s %s'%((model(c,LIM,d[0],k1)-d[1]).mean(0).round(3),np.sqrt(((model(c,LIM,d[0],k1)-d[1])**2).mean(0)).round(3)) for d in dat))
