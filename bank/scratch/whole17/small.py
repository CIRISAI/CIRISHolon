import sys,json,numpy as np; sys.argv=['x','','','0','1','1']
D='/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/'; ns={'__name__':'n'}; exec(open(D+'whole17/crowd17.py').read(),ns); L=json.load(open(D+'third/list_ice240_11.json')); r=max(L[:300],key=lambda r:abs(r['x8'])); x=ns['solve'](np.array(r['P']).reshape(4,3,3)); print('batch',x['past'],'older -0.7119',x['s'],'s')
