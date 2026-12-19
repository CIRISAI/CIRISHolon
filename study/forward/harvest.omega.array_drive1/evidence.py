#!/usr/bin/env python3
"""Build evidence.tsv: every file of ARRAY-DRIVE-1 seen on any branch (git log --all), its sha256, first commit, commit time."""
import subprocess, hashlib, sys
REPO='/Users/macmini/CIRISHolon-wt/gantt-evidence'
MAIN='fd430a5648037040700b8c19ed79640cc2976e0a'
def git(*a, raw=False):
    r=subprocess.run(['git','-C',REPO,*a],capture_output=True)
    return r.stdout if raw else r.stdout.decode()
paths=sorted({l for l in git('log','--all','--format=','--name-only','--','conformance/omega/array_drive1','conformance/omega/ARRAY_DRIVE1*','conformance/omega/array_review').split('\n') if l})
def kind(p):
    b=p.split('/')[-1]
    if b=='ARRAY_DRIVE1_STAKE.md': return 'stake'
    if b=='ARRAY_DRIVE1_P0.md': return 'result (pilot commit)'
    if 'REVIEW' in b: return 'review'
    if 'RULING' in b: return 'ruling'
    if 'CORRECTION' in b: return 'correction to an amendment'
    if b.startswith('ARRAY_DRIVE1_AMEND'): return 'amendment'
    if '/discover/' in p and b.endswith('.md'): return 'result (discovery report, counts as zero under amendment 2)'
    if '/void_look/' in p and b=='README.md': return 'result (disclosed look at void blocks)'
    if b.endswith('.log'): return 'log'
    if b.endswith(('.sh','.mjs')): return 'kept file (script)'
    return 'kept file (run record)'
rows=[]
for p in paths:
    adds=[l.split(' ',1) for l in git('log','--all','--diff-filter=A','--format=%H %cI','--',p).split('\n') if l]
    adds.sort(key=lambda x: subprocess.run(['date','-j','-f','%Y-%m-%dT%H:%M:%S%z',x[1][:22]+x[1][23:],'+%s'],capture_output=True).stdout)
    first,t=adds[0]
    blob=git('show',f'{MAIN}:{p}',raw=True)
    where='origin/main fd430a56'
    if not blob and subprocess.run(['git','-C',REPO,'cat-file','-e',f'{MAIN}:{p}'],capture_output=True).returncode!=0:
        last=git('log','--all','--diff-filter=AM','--format=%H','-1','--',p).strip() or first
        blob=git('show',f'{last}:{p}',raw=True); where='not on origin/main; bytes at '+last
    b0=git('show',f'{first}:{p}',raw=True)
    rows.append((kind(p),p,hashlib.sha256(blob).hexdigest(),first,t,where,'same' if b0==blob else 'changed since first commit (sha256 at first: %s)'%hashlib.sha256(b0).hexdigest()))
out=open(sys.argv[1],'w')
out.write('kind\tpath\tsha256\tfirst_commit\tcommit_time\tsha256_is_of\tbytes_since_first_commit\n')
for r in rows: out.write('\t'.join(r)+'\n')
print(len(rows),'files')
