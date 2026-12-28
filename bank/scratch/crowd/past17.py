# the pull on water W's arms and angle in the seventeen, by the three points' answer (x7) and by the law's own answer: pairs, triples, past triples; and the pull that the others' longer arms add
import json,sys,numpy as np
D='/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/'; keep=sys.argv; sys.argv=['x']; exec(open(D+'pull7.py').read().split("\nif __name__=='__main__':")[0]); T=tables(X7)
def gc(e): return [(e[2]-e[1])/(2*h),(e[4]-e[3])/(2*h),(e[6]-e[5])/(2*ht),(e[1]+e[2]-2*e[0])/h**2,(e[3]+e[4]-2*e[0])/h**2,(e[5]+e[6]-2*e[0])/ht**2]
JJ=D+'../gap/iceread/engine/kernel/water_runs/ice/springv/'
def fm_(v): return ' '.join('%7.2f'%x for x in v)
def parts_(P):
    Ax=axes(P); n_=len(P)-1; I_,K_=np.triu_indices(n_,1); e=lambda q:np.stack([energy7(P[q],Ax[q],T,0,p) for p in range(7)],-1)
    e2=e(np.stack([np.zeros(n_,int),np.arange(1,n_+1)],1)); a_,b_=I_+1,K_+1; e3=(e(np.stack([np.zeros_like(a_),a_,b_],1))-e2[a_-1]-e2[b_-1]).sum(0); ea=e(np.arange(n_+1)[None])[0]; return gc(e2.sum(0)),gc(e3),gc(ea-e2.sum(0)-e3),gc(ea)
PL_=json.load(open(JJ+'rings17.json'))['places']
def main_():
    for w_ in (0,1):
        for s_ in (0,-0.03,0.03):
            P=np.array([p['x'] for p in PL_ if p['water']==w_ and p['strain']==s_ and p['move']=='rest'][0]).reshape(17,3,3); q=parts_(P)
            print(w_,s_,'x7: pairs',fm_(q[0]),'| triples',fm_(q[1]),'| past',fm_(q[2])); law=one(P[0],P[1:])
            print('      law: pairs',fm_(np.ravel(law[0])[:6]),'| triples',fm_(np.ravel(law[1])[:6]),'| past',fm_(np.ravel(law[2]-law[0]-law[1])[:6]),flush=True)
if __name__=='__main__': main_()
