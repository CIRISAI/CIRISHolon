# the sum over all fours a molecule: an answer's whole sum put right by the drawn fours: mean of (solved - answer)/(4 chance); energy (mean of the two volumes) and slope in ln V
import json,sys,glob,numpy as np
D='/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/';
R7=open(D+'refit7.py').read(); exec(R7[:R7.index("z=np.load(D+'fours360.npz')")]); exec(R7[R7.index('def damp(r,a)'):R7.index('def scaled(P,ln)')]); X8=np.load(D+'x8.npy'); SMALL=1/0.9783
def load(name,n,f):
    L={r['i']:r for r in json.load(open(D+f'third/list_{name}_{n}.json'))}; R={}
    for l in open(D+'fours_in/'+f):
        try: r=json.loads(l)
        except Exception: continue
        R.setdefault(r['i'],{})[r['ln']]=r['four']
    ids=[i for i in R if len(R[i])==2]; P=np.array([L[i]['P'] for i in ids]).reshape(-1,4,3,3); return ids,L,P,np.array([[R[i][-0.03],R[i][0.03]] for i in ids])*SMALL,np.array([L[i]['chance'] for i in ids])
def at(P,ln): O=P[:,:,:1]; return O*np.exp(ln/3)+(P-O)
SETS=(('ice240',11,'34_third_ice240.jsonl'),('liq300',12,'33_third_liq300.jsonl'))
def main(PAR=X8,tag=''):
    for name,n,f in SETS:
        ids,L,P,E,ch=load(name,n,f); m=np.stack([np.concatenate([words(at(P[k:k+400],v),PAR)[1] for k in range(0,len(P),400)]) for v in(-0.03,0.03)],1); dd=(E-m)/(4*ch[:,None]); ss=E/(4*ch[:,None])
        e=dd.mean(1); g=(dd[:,1]-dd[:,0])/0.06; sg=(ss[:,1]-ss[:,0])/0.06; q=len(ids)**.5
        print(tag,name,len(ids),'fours; solved alone %.3f +- %.3f, slope %.2f +- %.2f; solved less the answer %.3f +- %.3f, slope %.2f +- %.2f'%(ss.mean(),ss.mean(1).std()/q,sg.mean(),sg.std()/q,e.mean(),e.std()/q,g.mean(),g.std()/q),'; x8 sums there %.3f'%np.mean([L[i]['sum8'] for i in ids]),'biggest',np.sort(np.abs(e))[-4:].round(1),flush=True)
if __name__=='__main__': main()
