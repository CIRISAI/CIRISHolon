# the batch's four against the older solver's four, on one drawn four
import sys,json,time,numpy as np; ARG=sys.argv[1:]; sys.argv=['x','','','0','1','1']
D='/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/'
def grab(f): ns={'__name__':'n'}; exec(open(f).read(),ns); return ns
a=grab(D+'whole17/crowd17.py'); b=grab(D+'third/fours3.py'); L=json.load(open(D+'third/list_ice240_11.json')); r=max(L[:300],key=lambda r:abs(r['x8'])); P=np.array(r['P']).reshape(4,3,3); t=time.time(); x=a['solve'](P,lambda *q:print('  ',*q)); t1=time.time(); y=b['solve'](P); print('batch',x['past'],round(t1-t,1),'s ; older',y['four'],round(time.time()-t1,1),'s ; pairs',x['pairs'],y['two'][:3])
