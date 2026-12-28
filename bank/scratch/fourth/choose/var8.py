# the seven numbers formed on halves and parts of the forming data, both versions (added pull on every pair, on H H alone); the crowds of 9 and 17 as judges
import cfit; from mixed0 import *
one=json.load(open(HERE+'one7.json')); v7=json.load(open(HERE+'var7.json')); B={'aL':.224,'aT':.075}; FA={k:(one[k],)+FREE7[k][1:] for k in FREE7}; hh=v7['HH7']; BH={**B,'A2':1e-6}; FH={k:(hh[k],-3e7 if k=='fHH' else FREE7.get(k,(0,-9,9))[1],3e7 if k=='fHH' else FREE7.get(k,(0,-9,9))[2]) for k in ('tO','tH','AO','AH','rho','fAHH','fHH')}
rg=np.random.default_rng(3); T0={n:T[n].copy() for n in T}; D0=dict(D); N0=dict(NM); W0=cfit.W4.copy()
m17=lambda d:es(value(D0[17],F,d,9,2)); 
def on(sel4,sel5,sel9):
    w=W0.copy(); w[~sel4]=0; cfit.W4=w
    for n,s in ((5,sel5),(9,sel9)): D[n]=D0[n][s]; T[n]=T0[n][s]; NM[n]=N0[n][s]
def judge(tag,d,rest9=None):
    r=T0[17]-m17(d); o=' '.join('%s %+.3f|%+.2f'%(ph,*r[N0[17]==ph].mean(0)) for ph in PH)+' rms %.3f|%.2f'%tuple(rms(r))
    if rest9 is not None and rest9.any(): q=T0[9][rest9]-es(value(D0[9][rest9],F,d,9,2)); o+='; the crowds of 9 left out (%d): '%rest9.sum()+' '.join('%+.3f|%+.2f'%tuple(q[N0[9][rest9]==ph].mean(0)) for ph in PH)+' rms %.3f|%.2f, cost %.0f'%(*rms(q),((q/np.array([.06,.24]))**2).sum())
    print('      judged on 17:',o,flush=True)
al4,al5,al9=[np.ones(len(T0[n]),bool) for n in (4,5,9)]; out={}
for h in range(3):
    h4,h5,h9=[rg.random(len(T0[n]))<.5 for n in (4,5,9)]
    for s,(a,b,c) in enumerate(((h4,h5,h9),(~h4,~h5,~h9))):
        on(a,b,c)
        for tag,bb,ff in (('every pair',B,FA),('H H alone',BH,FH)): d,f=go('split %d half %d, added pull on %s'%(h,s,tag),bb,ff,sub=2,show=False); judge(tag,d,~c); out['%d%d%s'%(h,s,tag)]=d
on(al4,al5,np.zeros(len(al9),bool)); 
for tag,bb,ff in (('every pair',B,FA),('H H alone',BH,FH)): d,f=go('drawn fours and crowds of 5 alone, '+tag,bb,ff,sub=2,parts=(4,5),show=False); judge(tag,d,al9); out['45'+tag]=d
on(np.zeros(len(al4),bool),al5,al9)
for tag,bb,ff in (('every pair',B,FA),('H H alone',BH,FH)): d,f=go('crowds of 5 and 9 alone, '+tag,bb,ff,sub=2,parts=(5,9),show=False); judge(tag,d); q=es(value(FO['P'][dr],F,d,9,2))-T0[4][dr]; print('      drawn fours, never seen: left %.4f|%.3f'%tuple(rms(q))); out['59'+tag]=d
json.dump(out,open(HERE+'var8.json','w'),indent=1)
