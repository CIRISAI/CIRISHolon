# the whole level (S4m) and the joint answer carried on sums over pairs and triples: a line in the words and in the summed pulls; both phases, three spreads
import json,glob,sys,numpy as np
A='/tmp/claude-0/s/584917408965/scratchpad/tmp/gap/iceread/engine/kernel/water_runs/arms/runs/'; R={n:[json.loads(l) for f in sorted(glob.glob(A+n+'_*of*.jsonl')) for l in open(f)] for n in ('ice240','liq300')}
F=lambda L,k=1.0: k*(-0.0373*np.abs(L)**1.43)      # the joint answer from the level, first look, on trial
def rows(n,ln): return [x for x in R[n] if x['ln']==ln]
def feats(x,kind):
    P,O=x['P'],x['O']; f=[1.0,x['pairs'],x['both'],x['own']]
    if kind>=1: f+=[P[0]+P[1],O[0]+O[1]]
    if kind>=2: f+=[P[3]+P[4],O[3]+O[4],P[2],O[2],P[5],O[5]]
    return f
K=float(sys.argv[1]) if len(sys.argv)>1 else 1.2
for tname,target in (('level alone',lambda x:x['whole']),('level and joint',lambda x:x['whole']+float(F(np.array(x['whole']),K)))):
    for kind in (0,1,2):
        X,Y,g=[],[],[]
        for n in R:
            for ln in (-0.015,0.0,0.015):
                for x in rows(n,ln): X.append(feats(x,kind)); Y.append(target(x)); g.append((n,ln))
        X,Y=np.array(X),np.array(Y); m=len(Y); idx=np.arange(m); hold=(idx%5==0); c,*_=np.linalg.lstsq(X[~hold],Y[~hold],rcond=None); r=Y-X@c; print(tname,'features',X.shape[1],'rms fit %.3f held %.3f'%(r[~hold].std(),r[hold].std()),'coef',np.round(c,4))
        for n in R:
            q=lambda v,ln: np.array([v[i] for i in range(m) if g[i]==(n,ln)]).mean(); pr=X@c
            print('    ',n,'mean target %.3f line %.3f | slope in ln V target %.2f line %.2f'%(q(Y,0.0),q(pr,0.0),(q(Y,0.015)-q(Y,-0.015))/0.09,(q(pr,0.015)-q(pr,-0.015))/0.09))
W=lambda n,ln:np.mean([x['pairs']+x['both']+x['built'] for x in rows(n,ln)])
for n in R: print(n,'law 7 words: mean %.3f slope %.2f'%(W(n,0.0),(W(n,0.015)-W(n,-0.015))/0.09))
