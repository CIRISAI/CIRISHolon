# the middle density by blocks of 10 ps: python blocks.py name...
import json,sys,numpy as np
exec(open('/tmp/claude-0/s/584917408965/scratchpad/tmp/boxes/mid2.py').read().split('for a in sys.argv')[0])
for a in sys.argv[1:]:
    F=json.load(open(S+a+'.json')); s=F[0]['side']; v=np.array([gm(np.array(f['r']).reshape(-1,3,3)[:,0,2],s)[0] for f in F]); print(a,' '.join('%.4f'%v[i:i+10].mean() for i in range(0,len(v)-4,10)))
