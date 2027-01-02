# usage: planted_check.py <planted file> <lean output>: every planted block has an error inside it, and no error stands outside one
import re,sys
L=open(sys.argv[1]).read().split('\n'); out=open(sys.argv[2]).read()
err=[(int(m.group(1)),m.group(2)) for m in re.finditer(r'\.lean:(\d+):\d+: error[^:]*: ([^\n]*)',out)]
i=n=ok=0; inside=0
while i<len(L):
    if L[i].startswith('-- PLANTED FALSE'):
        j=i
        while not L[j].startswith('-- end planted'): j+=1
        e=[x for x in err if i+1<=x[0]<=j+1]; n+=1; inside+=len(e); ok+=bool(e)
        print('REFUSED' if e else '*** PASSED ***', L[i][29:112],'|',e[0][1][:100] if e else ''); i=j
    i+=1
print(f'{ok} of {n} planted forms refused; errors outside them: {len(err)-inside}')
