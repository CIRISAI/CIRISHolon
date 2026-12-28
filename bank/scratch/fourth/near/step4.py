import sys; sys.path.insert(0,'/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/fourth/near'); from joint3 import *; from greedy import greedy
tag=sys.argv[1]; d=Data(tag); print('=====',tag,'formed on fours and crowds of 5 and 9 (these held out by folds), the crowds of 17 unseen')
for fams in (('touch','selfs','bonds'),('middle','touch','selfs'),('middle','touch','selfs','bonds'),('middle','touch','selfs','bonds','cubic')): d.go('+'.join(fams),d.pick(*fams),(4,5,9))
