import sys,re,itertools,numpy as np; sys.path.insert(0,'/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/fourth/near'); from near20 import *; import strength2 as ST; from build4 import BIG,K1; from joint3 import Data
from scipy.sparse.csgraph import minimum_spanning_tree as mst
q=np.load(D+'snap_fours.npz'); d=Data('os'); nm,c=load('os'); I=[d.nm.index(x) for x in nm]; o=d.left(I,(4,))[1][4]; e2=np.load(D+'feats_fours.npz'); r=es(q['four'])-es(e2['X'][:,:,list(e2['names']).index('rounds')]); y=es(q['four']); O=(q['P'][:,0,:,0]+q['P'][:,1,:,0])/2; R=np.linalg.norm(O[:,:,None]-O[:,None],axis=-1); link=np.array([mst(x).data.max() for x in R]); big=R.max((1,2)); w=1/(q['chance']*4); dr=q['kind']=='drawn'
for t,v,ed in (('longest link of the shortest tree, O-O bohr',link,(0,5.2,5.6,6.2,7.5,99)),('largest O-O distance',big,(0,8,9,10,12,99))):
    print(t)
    for a,b in zip(ed[:-1],ed[1:]):
        s=(v>=a)&(v<b)&dr
        if s.sum()>4: print('  %4.1f to %4.1f: %4d drawn sets, solved rms %.3f|%.2f, two rounds leave %.4f|%.3f, the form %.4f|%.3f mean %+.4f|%+.3f (± %.4f|%.3f), share of its squared miss %.2f'%(a,b,s.sum(),*np.sqrt((y[s]**2).mean(0)),*np.sqrt((r[s]**2).mean(0)),*np.sqrt((o[s]**2).mean(0)),*o[s].mean(0),*(o[s].std(0)/s.sum()**.5),(o[s][:,0]**2).sum()/(o[dr][:,0]**2).sum()))
# the unseen 17s along the choice: every stopping point from twelve numbers up
L=open(D+'greedy2_os.log').read(); T=re.findall(r'the first (\d+).*?\n.*?\n.*?\n   17  liq300 ([+-][\d.]+)±[\d.]+\|([+-][\d.]+).*?liq260 ([+-][\d.]+)±[\d.]+\|([+-][\d.]+).*?ice240 ([+-][\d.]+)±[\d.]+\|([+-][\d.]+)',L); A=np.array([[float(x) for x in t] for t in T]); A=A[A[:,0]>=12]; print(len(A),'stopping points',A[:,0].astype(int).tolist(),'mean of the unseen 17s: liq300 %+.3f|%+.2f liq260 %+.3f|%+.2f ice %+.3f|%+.2f'%tuple(A[:,1:].mean(0)),'scatter %.3f|%.2f %.3f|%.2f %.3f|%.2f'%tuple(A[:,1:].std(0,ddof=1)))
g=re.findall(r'^ *\d+ (\S+\|\S+) +held out',L,re.M)[:21]; print('the twenty are the first twenty taken with fours, 5, 9 in view:',sorted(g[:len(g)])==sorted(nm), 'taken but not in it',set(g)-set(nm),'in it but not taken',set(nm)-set(g))
P,Y=ST.read('lone_17'); cS=np.load(D+'strength2_c.npy'); print('waters of a 17 solved alone in its functions (rows as in the log), the strengths\' model less solved'); print((ST.model(cS,BIG,P,K1)-Y).round(3).tolist()); print('solved',Y.round(3).tolist())
