# the fitted numbers of the slopes' answer beside the lone water's own
import sys; sys.path.insert(0,'/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/fourth/near'); from joint3 import *; KJ=2625.499639479163
al=dict(x=8.585,y=7.125,z=7.695)
def unit(n):      # what one atomic unit of the thing gives the feature's number
    if n.startswith('middle|slopes:'): return -KJ/1e4
    if n.startswith('middle|slope:'): return -KJ/(al[n[13]]*1000)
    if n.startswith('middle|src:'): return -KJ/(300 if n[11]=='o' else 100)
    if n.startswith('middle|bend'): return -KJ/200
    return 1.0
if __name__=='__main__':
    d=Data(sys.argv[1]); M=d.pick('middle|slope','middle|src'); 
    for use in ((4,),(4,5,9,17)):
        for fams in (('middle|slope','middle|src','touch'),('middle|slope','middle|src','touch','selfs','bonds')): I=d.pick(*fams); c=d.fit(I,use); print(use,fams,{d.nm[i][7:]:round(float(v/unit(d.nm[i])),2) for i,v in zip(I,c) if d.nm[i].startswith('middle|')})
