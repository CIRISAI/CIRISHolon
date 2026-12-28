# does the ridge shrink the own pull? the slope of solved on formed, by shells and targets, on the fresh triples (S4m's numbers, which never saw them)
import sys,json,numpy as np
D='/tmp/claude-0/s/584917408965/scratchpad/tmp/own/'; exec(open(D+'ownread.py').read().split("\nif __name__")[0])
T,X,Y,sh,d=load(sys.argv[1] if len(sys.argv)>1 else 'new'); F=by(s4m(),X); print('rows',len(X))
for t in range(6):
    o=[]
    for k in range(7):
        m=sh==k; 
        if m.sum()<9: o.append('   -   '); continue
        x,y=F[m,t],Y[m,t]; b=(x*y).sum()/(x*x).sum(); e=np.sqrt(((y-b*x)**2).sum()/(m.sum()-1)/(x*x).sum()); o.append('%.2f+-%.2f'%(b,e))
    x,y=F[:,t],Y[:,t]; print('%-16s'%NAMES[t],' '.join(o),'| all %.3f'%((x*y).sum()/(x*x).sum()))
