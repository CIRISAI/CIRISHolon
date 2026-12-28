# the three atoms' answer at the crowd's own strength (mean field) on the crowds and the fours, a factor on it alone, and what is left; then the same with the numbers formed on both
import json,numpy as np,sys
D='/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/'; z=np.load(D+'whole17/fours_forms.npz',allow_pickle=True); src=open(D+'whole17/models.py').read().split("\nt0=time.time()")[0]; sys.argv=['x','0','1']; exec(src)
Q={r['i']:r for r in json.load(open(D+'second/list2.json'))}
print('PAR',np.round(PAR,3),'CROWD',CROWD,'LAW',{k:(np.round(v,3) if not isinstance(v,(int,float)) else round(v,4)) for k,v in g['LAW'].items()})
