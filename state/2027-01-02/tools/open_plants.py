# usage: open_plants.py <in.lean> <out.lean>: opens every planted comment block into code between marks
import re,sys
s=open(sys.argv[1],encoding='utf-8').read()
s,n=re.subn(r'/- (PLANTED FALSE \(must fail\):[^\n]*)\n(.*?)\n-/',lambda m:'-- '+m.group(1)+'\n'+m.group(2)+'\n-- end planted',s,flags=re.S)
open(sys.argv[2],'w',encoding='utf-8').write(s); print(n,'planted blocks opened')
