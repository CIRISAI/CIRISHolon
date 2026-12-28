import json,sys,glob,numpy as np
D='/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/'
for tag in sys.argv[1:]:
    L=[json.loads(l) for f in glob.glob(D+f'cp_{tag}_*of*.jsonl') for l in open(f)]; 
    if len(L)<2: print(tag,len(L)); continue
    A=np.array([[l[k] for k in range(3,9)] for l in L]); n=len(A); print(tag,n,'waters, neighbours %.0f'%np.mean([l[2] for l in L]))
    for k,m in enumerate(('pairs','triples','PAST TRIPLES',"law's pairs","law's triples","law's past triples")):
        s=A[:,k,:2].mean(1); c=A[:,k,3:5].mean(1); q=A[:,k,2]; print('  %-20s slope an arm %7.2f ± %.2f (scatter of one arm %.2f), curve %7.2f ± %.2f, angle %6.2f ± %.2f'%(m,s.mean(),s.std(ddof=1)/n**.5,A[:,k,:2].std(),c.mean(),c.std(ddof=1)/n**.5,q.mean(),q.std(ddof=1)/n**.5))
