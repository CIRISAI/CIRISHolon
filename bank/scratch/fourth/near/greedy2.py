import sys; sys.path.insert(0,'/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/fourth/near'); import json; from joint3 import *; from greedy import greedy
tag=sys.argv[1]; use=tuple(int(x) for x in sys.argv[2].split(',')); d=Data(tag); C=[i for i in d.pick('middle','touch','selfs','bonds') if not any(d.nm[i].endswith(e) for e in ('|r1','|r3','|rend','|b.m')) and 'bend' not in d.nm[i]]
S=greedy(d,C,use,most=34,shows=(6,8,10,12,14,16,18,20,22,24,26,28,30,34)); json.dump([d.nm[i] for i in S],open(D+f'greedy2_{tag}_{len(use)}.json','w'))
