import sys; sys.path.insert(0,'/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/fourth/near'); from joint3 import *
tag=sys.argv[1]; d=Data(tag); print('=====',tag,'formed on fours + 5 + 9, 17 unseen; only the 17s and the size of the fours\' miss shown')
def line(t,I,use,lam):
    c,o=d.left(I,use,lam); s='%-34s lam %6g %3d fours %.4f|%.3f'%(t,lam,len(I),*np.sqrt((o[4]**2).mean(0)))
    for k in (5,17):
        for ph in PH: q=d.N[k]==ph; x=o[k][q]; s+='  %d%s %+.3f|%+.2f'%(k,ph[0]+ph[-3:-1],*x.mean(0))
    x=o[17]; print(s+'  rms17 %.3f|%.2f'%tuple(np.sqrt((x**2).mean(0))),flush=True); return c
clean=[i for i in d.pick('middle') if not any(d.nm[i].endswith(e) for e in ('|r1','|r3','|rend','|b.m')) and 'bend' not in d.nm[i]]
sets={'touch selfs bonds':d.pick('touch','selfs','bonds'),'slopes sources touch selfs bonds':clean+d.pick('touch','selfs','bonds'),'all but cubic':d.pick('middle','touch','selfs','bonds'),'all':d.pick('middle','touch','selfs','bonds','cubic'),'slopes sources touch':clean+d.pick('touch'),'slopes sources touch selfs':clean+d.pick('touch','selfs')}
for t,I in sets.items():
    for lam in (1,30,300,3000): line(t,I,(4,5,9),lam)
