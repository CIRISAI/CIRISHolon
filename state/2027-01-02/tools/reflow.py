import re,sys,textwrap
W=118
def para(lines):
    first=lines[0]; m=re.match(r'^(\s*)((?:\d+\.|\*|-)\s+)?',first); ind=m.group(1); b=m.group(2) or ''
    txt=' '.join(l.strip() for l in lines); txt=txt[len(b):] if b else txt
    return textwrap.wrap(txt,width=W,initial_indent=ind+b,subsequent_indent=ind+' '*len(b),break_long_words=False,break_on_hyphens=False)
def head(block):
    out=[];cur=[]
    def flush():
        if cur: out.extend(para(cur)); cur.clear()
    for l in block:
        if not l.strip(): flush(); out.append('')
        elif l.startswith('#'): flush(); out.append(l)
        elif re.match(r'^\s*(\d+\.|\*|-)\s',l): flush(); cur.append(l)
        else: cur.append(l)
    flush(); return out
for p in sys.argv[1:]:
    L=open(p).read().split('\n'); out=[]; i=0
    while i<len(L):
        l=L[i]
        if l=='/-' :
            j=i+1
            while L[j]!='-/': j+=1
            out.append(l); out.extend(head(L[i+1:j])); out.append('-/'); i=j+1; continue
        m=re.match(r'^(\s*)/-- ',l)
        if m:
            j=i
            while '-/' not in L[j]: j+=1
            txt=' '.join(x.strip() for x in L[i:j+1]); ind=m.group(1)
            out.extend(textwrap.wrap(txt,width=W,initial_indent=ind,subsequent_indent=ind,break_long_words=False,break_on_hyphens=False)); i=j+1; continue
        out.append(l); i+=1
    open(p,'w').write('\n'.join(out))
    for k,x in enumerate(out,1):
        if len(x)>120: print(p.split('/')[-1],k,len(x),x.strip()[:150])
