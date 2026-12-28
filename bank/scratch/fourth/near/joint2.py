import sys,numpy as np; sys.path.insert(0,'/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/fourth/near'); import joint1 as J
D=J.D; F=np.load(D+'mid_fours.npz'); mid=['mid|'+n for n in F['names']]; J.X4=np.concatenate([J.X4,J.es(F['X'])],2); J.nm=J.nm+mid
for k in J.XC: J.XC[k]=np.concatenate([J.XC[k],J.es(np.load(D+f'mid_{k}.npz')['X'])],2)
nm=J.nm; M=[i for i,x in enumerate(nm) if x.startswith('mid|')]; M0=[i for i in M if 'slopes' not in nm[i]]
if __name__=='__main__':
    print('formed on fours alone')
    for tag,I in (('middle, no slope squared',M0),('middle',M),('middle+selfs',M+J.pick('m2',('selfs',))),('middle+bonds',M+J.pick('m2',('bonds',))),('middle+touch',M+J.pick('m2',('touch',))),('middle+bonds+selfs+touch',M+J.pick('m2',('bonds','selfs','touch')))): J.run(tag,I,'rounds',1.0,use=(4,))
    print('formed on fours and crowds')
    for tag,I in (('middle, no slope squared',M0),('middle',M),('middle+touch',M+J.pick('m2',('touch',))),('middle+bonds+selfs+touch',M+J.pick('m2',('bonds','selfs','touch')))): J.run(tag,I,'rounds',1.0)
