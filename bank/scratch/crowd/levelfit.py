# how a molecule's whole level goes with law 7's words of it, in both phases: whole = a + b W + c W^2; and the joint answer as a function of the level
import json,glob,numpy as np
A='/tmp/claude-0/s/584917408965/scratchpad/tmp/gap/iceread/engine/kernel/water_runs/arms/runs/'; R={}
for n in ('ice240','liq300'):
    R[n]=[json.loads(l) for f in sorted(glob.glob(A+n+'_*of*.jsonl')) for l in open(f)]
def tab(n,ln): 
    r=[x for x in R[n] if x['ln']==ln]; return np.array([x['pairs']+x['both']+x['built'] for x in r]),np.array([x['whole'] for x in r]),np.array([x['pairs']+x['both']+x['own'] for x in r])
allW,allL=[],[]
for n in R:
    W,L,Wo=tab(n,0); print(n,len(W),'molecules: words %.3f (own by own6 %.3f), whole %.3f, spread of words %.3f, whole %.3f'%(W.mean(),Wo.mean(),L.mean(),W.std(),L.std()))
    b,a=np.polyfit(W,L,1); print('   whole = %.4f + %.4f words, rest %.3f; against own6 words: '%(a,b,(L-a-b*W).std()),np.polyfit(Wo,L,1).round(4),(L-np.polyval(np.polyfit(Wo,L,1),Wo)).std().round(3)); allW.append(W); allL.append(L)
    Wm,Lm,Om=tab(n,-0.015); Wp,Lp,Op=tab(n,0.015); f=lambda a,b:((b-a)/0.09).mean(); print('   slopes in ln V: words %.2f whole %.2f own6 words %.2f; push MPa at 1 g/cm3: %.0f %.0f %.0f'%(f(Wm,Wp),f(Lm,Lp),f(Om,Op),*[-1000*x/18.0153 for x in (f(Wm,Wp),f(Lm,Lp),f(Om,Op))]))
W=np.concatenate(allW); L=np.concatenate(allL); p1=np.polyfit(W,L,1); p2=np.polyfit(W,L,2); print('both phases: line',p1.round(4),'square',p2.round(5)); 
for i,n in enumerate(R): print('  ',n,'miss of the line in the mean %.3f, of the square %.3f'%((allL[i]-np.polyval(p1,allW[i])).mean(),(allL[i]-np.polyval(p2,allW[i])).mean()))
