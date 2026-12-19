#!/usr/bin/env python3
# The first pass. It clears records/ and writes the first 26; run mend_records.py after it (the mend of 2026-12-18, see challenge.tsv).
import json, os, subprocess, hashlib, statistics, sys
T='/Users/macmini/CIRISHolon-wt/gantt-evidence'
OUT='/Users/macmini/CIRISHolon-wt/study-fwd/study/forward/harvest.qasm.bakeoff'
REPO='CIRISAI/CIRISHolon'
AUTH='CIRISHolon manual harvest, Claude Fable 5.2 subagent'
P='harvest.qasm.bakeoff.'
def git(*a): return subprocess.run(['git','-C',T]+list(a),capture_output=True,check=True).stdout
def full(c): return git('rev-parse',c).decode().strip()
def show(c,p): return git('show',f'{c}:{p}')
def sha(c,p): return hashlib.sha256(show(c,p)).hexdigest()
def ctime(c): return git('log','-1','--format=%cI',c).decode().strip()
STAKE=full('b8315002'); LOC=full('05aacdff'); CI=full('01095861'); FOOT=full('7a24c607'); SWEEP=full('6cf13d01'); REWR=full('fffba8d4'); CIHEAD=full('87e98495')
tL,tC=ctime(LOC),ctime(CI)
Q='conformance/qasm/'
quotes=[]
def line_of(c,p,q):
    ls=show(c,p).decode().split('\n')
    hits=[i+1 for i,l in enumerate(ls) if q in l]
    assert len(hits)>=1,(p,q)
    return hits[0]
def src(rec,c,p,q):
    n=line_of(c,p,q); quotes.append((P+rec,q,p,n,c))
    return {'role':'source','ref':{'place':{'repo':REPO,'commit':c,'path':p,'at':f'line {n}'}},'how':'the report says: '+q}
def run(c,p,how): return {'role':'run','ref':{'file':{'alg':'sha-256','value':sha(c,p)},'at':p},'how':how}
recs=[]
def st(rec,kind,says,what,name,when,grounds,found,strength=None,numbers=None,label=None):
    d={'spec':'ciris/study/0','type':'statement','id':P+rec,'author':AUTH,'held':'reported','kind':kind,'field':'nature','found':found,'harvested':'2026-12-18','says':says,'about':{'what':what,'name':name},'when':when}
    if strength: d['strength']=strength
    d['grounds']=grounds
    if numbers: d['numbers']=numbers
    d['native']={'id':'qasm.bakeoff (BAKEOFF_PREREG.md, 2026-09-19)','label':label or rec}
    recs.append(d)
def num(name,value,unit,**k):
    d={'name':name,'value':value,'unit':unit}; d.update(k); return d
# ---- data, checked from the kept files
J={ 'local':json.loads(show(LOC,Q+'bakeoff_results.json')), 'ci':json.loads(show(CI,Q+'bakeoff_results_ci_2026-09-19.json'))}
chk={}
for v,d in J.items():
    assert d['reps']==5 and d['circuit_seeds']==5 and d['prereg']=='BAKEOFF_PREREG.md'
    rows=d['rows']; assert [r['n'] for r in rows]==[64,128,256,512,1024,2048,4096]
    s1=s2=s1m=ncirc=0; out=[]
    for r in rows:
        ra=[c['ratio'] for c in r['circuits']]; ncirc+=len(ra)
        assert [c['seed'] for c in r['circuits']]==[1000+r['n']+100*k for k in range(5)]
        for c in r['circuits']: assert abs(c['ours_ms']/c['stim_ms']-c['ratio'])<1e-9
        mean,worst,spread=statistics.mean(ra),max(ra),max(ra)-min(ra)
        assert abs(mean-r['ratio_mean'])<1e-12 and worst==r['ratio_worst'] and abs(spread-r['ratio_spread'])<1e-12
        s1+=worst<1.0; s2+=spread<(1-mean); s1m+=mean<1.0
        out.append((r['n'],mean,worst,spread))
    chk[v]=dict(s1=s1,s2=s2,s1m=s1m,ncirc=ncirc,rows=out,load=d['loadavg'])
    print(v,chk[v])
# the local log agrees with the local JSON
log=show(LOC,Q+'bakeoff_local_2026-09-19.log').decode().split('\n')
for i,(n,m,w,s) in enumerate(chk['local']['rows']):
    assert log[i+1]==f"n={n:5d}  ours/stim mean {m:6.3f}  worst {w:6.3f}  spread {s:6.3f}  S1 ahead  S2 separates",log[i+1]
f3=lambda x:f'{x:.3f}'
def pers(v,what):
    o=[]
    for (n,m,w,s) in chk[v]['rows']:
        if what=='s1': o.append(num(f'worst of five ratios ours/stim, n = {n}',f3(w),'ratio'))
        else:
            o.append(num(f'mean of five ratios ours/stim, n = {n}',f3(m),'ratio'))
            o.append(num(f'spread (max - min) of five ratios, n = {n}',f3(s),'ratio'))
    return o
INSTR="Random Clifford circuits of depth 20 n over {x, z, h, s, sdg, cx}, n in {64, 128, 256, 512, 1024, 2048, 4096}, every qubit measured; K = 5 circuits per size (seeds 1000 + n + 100 k), medians of 5 repetitions per circuit; engine-only timing, holon clifford-sample against stim.TableauSimulator.do, stim 1.16.0, single shot. BAKEOFF_PREREG.md as frozen at b8315002, no amendment in force. The prereg says it does not test correctness, the magic tier, or stim's absolute speed on other hardware."
LOCV=INSTR+" Local run on the author's host, load average 0.08 printed; the prereg admits a local run only with its load average in the record and names the CI runner as the citable venue. When the run started is not found yet: the log and JSON carry no time, searched git log --all for conformance/qasm/bakeoff*."
CIV=INSTR+" CI dispatch 35448424648 of bakeoff.yml (ubuntu-latest), the venue the prereg calls citable. Kept as the JSON artifact only; the run's printed log and its verdict line are not found yet in the repository (searched git log --all for conformance/qasm/bakeoff* and the tree at fd430a56; the Actions log itself was not read). The JSON records a one-minute load average of 1.57."
LOGF=Q+'bakeoff_local_2026-09-19.log'; SUITE=Q+'QASM_SUITE.md'; CIJ=Q+'bakeoff_results_ci_2026-09-19.json'; LJ=Q+'bakeoff_results.json'
runL=lambda: run(LOC,LOGF,'the kept log of the local run; its seven size rows agree with bakeoff_results.json at the same commit to the three places printed (checked by code)')
runLJ=lambda: run(LOC,LJ,'the kept JSON of the local run: 35 circuits, seeds as staked; mean, worst and spread recomputed from the per-circuit ratios agree (checked by code)')
runCJ=lambda: run(CI,CIJ,'the kept JSON of the CI run: 35 circuits, seeds as staked; mean, worst and spread recomputed from the per-circuit ratios agree; per-size numbers here are rounded to three places from it (checked by code)')

st('prior_single_readings','fact',"The report says the 2026-08-27 quiet-runner runs behind 'ahead of stim 7/7' timed one circuit per size and five repetitions of it, which it counts as seven single readings.",'record',"the 2026-08-27 bake-off runs behind the stance's 'ahead of stim 7/7'","The report's audit of the earlier runs (seed = 1000 + n, one circuit per size, medians of five), written 2026-09-19 as the reason for the prereg. The earlier runs are entries six, eight and ten of conformance/BENCHMARKS.md; they were not re-read for this record.",
   [src('prior_single_readings',LOC,SUITE,"five repetitions of it — seven single readings. The harness now runs five independent")],tL,'measured',[num('circuits per size in the earlier runs','1','circuits'),num('single readings','7','readings')])
st('local_venue','fact',"The local run's log prints a load average of 0.08, stim 1.16.0, 5 circuits per size and medians of 5 per circuit, with engine-only timing on both sides.",'instrument','bake-off harness bakeoff.py, local venue',LOCV,
   [src('local_venue',LOC,LOGF,"5 circuits per size, medians of 5 per circuit, engine-only timing both sides; load average 0.08"),runL(),runLJ()],tL,'measured',[num('load average, one minute','0.08','load'),num('load average, five minutes, from the kept JSON','0.23','load'),num('load average, fifteen minutes, from the kept JSON','0.80','load'),num('circuits per size','5','circuits'),num('repetitions per circuit','5','repetitions')])
st('s1_local','fact',"On the local run, the worst of the five ours/stim ratios was below 1.0 at 7 of 7 sizes; the worst ratio anywhere was 0.808 (n = 1024). The mean was also below 1.0 at 7 of 7.",'instrument',"holon flat-sampler Clifford path against stim, single shot",LOCV,
   [src('s1_local',LOC,LOGF,"S1 ahead on the WORST circuit at 7/7 sizes (on the mean at 7/7)"),runL(),runLJ()],tL,'measured',
   [num('sizes with the worst circuit ratio below 1.0','7','sizes',out_of='7'),num('sizes with the mean ratio below 1.0','7','sizes',out_of='7'),num('worst ratio anywhere','0.808','ratio')]+pers('local','s1'),'S1, local run')
st('s2_local','fact',"On the local run, the spread of the five ratios was smaller than the lead (1 - mean) at 7 of 7 sizes. The report gives spreads of 0.05 to 0.12 against leads of 0.19 to 0.44.",'instrument',"holon flat-sampler Clifford path against stim, single shot",LOCV,
   [src('s2_local',LOC,LOGF,"S2 spread under the lead at 7/7"),src('s2_local',LOC,SUITE,"7/7 sizes, worst ratio anywhere 0.808; S2 met at 7/7**, spreads 0.05–0.12 against leads"),runL(),runLJ()],tL,'measured',
   [num('sizes with spread below 1 - mean','7','sizes',out_of='7'),num('spread across sizes','0.05','ratio',low='0.05',high='0.12'),num('lead (1 - mean) across sizes','0.19','ratio',low='0.19',high='0.44')]+pers('local','s2'),'S2, local run')
st('local_lead_narrower','fact',"The report says the lead is narrower on the local host than on the CI runner: means of 0.56 to 0.77 locally against 0.50 to 0.68.",'instrument','bake-off venue, local host against CI runner',"Written with the local run, before the CI dispatch under the prereg; the CI figures 0.50 to 0.68 are the report's for the CI runner as then on record, and which run they come from is not found yet (the report names none; conformance/BENCHMARKS.md entries six and eight give single-circuit ratios 0.43 to 0.69). "+INSTR,
   [src('local_lead_narrower',LOC,SUITE,"0.19–0.44. The lead is narrower on this host than on the CI runner (means 0.56–0.77"),runLJ()],tL,'measured',
   [num('local mean ratio across sizes','0.56','ratio',low='0.56',high='0.77'),num('CI-runner mean ratio across sizes, as the report gives it','0.50','ratio',low='0.50',high='0.68')])
st('ci_owed_at_local','fact',"With the local run on record, the report said the CI dispatch under the same prereg was the citable run and was still owed.",'record','the bake-off record at the local reading',"The record as it stood at 05aacdff, 2026-09-19 09:08. The CI result was committed sixteen minutes later at 01095861, where this sentence is replaced.",
   [src('ci_owed_at_local',LOC,SUITE,"same prereg is the citable run and is owed.")],tL,'measured')
st('s1_ci','fact',"On the CI run the report gives S1 at 7 of 7 sizes, with the worst ratio anywhere 0.758. In the kept JSON the worst of five ratios is below 1.0 at every size and its largest value, 0.758, is at n = 128.",'instrument',"holon flat-sampler Clifford path against stim, single shot",CIV,
   [src('s1_ci',CI,SUITE,"S1 7/7, worst ratio anywhere 0.758"),runCJ()],tC,'measured',
   [num('sizes with the worst circuit ratio below 1.0','7','sizes',out_of='7'),num('worst ratio anywhere','0.758','ratio')]+pers('ci','s1'),'S1, CI run')
st('s2_ci','fact',"On the CI run the report gives S2 at 7 of 7 sizes. In the kept JSON the spread of the five ratios is below 1 - mean at every size: spreads 0.023 to 0.075 against leads 0.267 to 0.556.",'instrument',"holon flat-sampler Clifford path against stim, single shot",CIV,
   [src('s2_ci',CI,SUITE,"S1 7/7, worst ratio anywhere 0.758; S2 7/7.**"),runCJ()],tC,'measured',
   [num('sizes with spread below 1 - mean','7','sizes',out_of='7')]+pers('ci','s2'),'S2, CI run')
ms=[m for (_,m,_,_) in chk['ci']['rows']]; ss=[s for (_,_,_,s) in chk['ci']['rows']]
st('ci_trend','fact',"The report says that on the CI run the lead widens with size, means going from 0.61 at n = 64 to 0.44 at n = 4096, while the circuit-to-circuit scatter narrows from 0.07 to 0.03.",'instrument',"holon flat-sampler Clifford path against stim, single shot",CIV+" The report gives the two end sizes. In the kept JSON the seven means in order of size are "+', '.join(f3(m) for m in ms)+" and the seven spreads are "+', '.join(f3(s) for s in ss)+": neither sequence is monotone.",
   [src('ci_trend',CI,SUITE,"lead WIDENS with size (means 0.61 → 0.44 from n = 64 to 4096) while the circuit-to-circuit"),src('ci_trend',CI,SUITE,"scatter NARROWS (0.07 → 0.03)"),runCJ()],tC,'measured',
   [num('mean ratio, n = 64','0.61','ratio'),num('mean ratio, n = 4096','0.44','ratio'),num('spread, n = 64','0.07','ratio'),num('spread, n = 4096','0.03','ratio')])
st('ci_trend_reading','conclusion',"The report concludes that a lead which widens with size while its scatter narrows is the algorithm's and not the draw's.",'instrument',"holon flat-sampler Clifford path against stim, single shot","The report's reading of the CI run's trend; no rule of the prereg stakes it and no run tests it. "+CIV,
   [src('ci_trend_reading',CI,SUITE,"the signature of a lead that is the algorithm's and not the"),{'role':'rests_on','ref':{'record':P+'ci_trend'}}],tC,'open')
st('local_host_reading','conclusion',"The report concludes that the local run's narrower lead (means 0.56 to 0.77) is the host's doing, and gives that as the reason the venue is in the record.",'instrument','bake-off venue, local host against CI runner',"Written with both runs on record. The report compares two hosts on the same circuits and seeds; no run separates the host from other differences between the two runs (the build, the CPU).",
   [src('local_host_reading',CI,SUITE,"draw's. The local host's narrower lead (0.56–0.77) is the host, which is why the venue is"),{'role':'rests_on','ref':{'record':P+'s1_local'}},{'role':'rests_on','ref':{'record':P+'s1_ci'}}],tC,'open')
la=chk['ci']['load']
st('ci_loadavg','fact',"The CI run's kept JSON records load averages of 1.57 (one minute), 0.46 (five minutes) and 0.16 (fifteen minutes), read once when the harness started.",'instrument','bake-off harness bakeoff.py, CI venue',"CI dispatch 35448424648; bakeoff.py reads os.getloadavg() once before the first circuit. The harness's own header line says a CI runner is about 0, and the report calls this runner quiet; the prereg sets a load condition only for a local run. The local run's JSON records 0.08.",
   [src('ci_loadavg',CI,CIJ,"1.56640625"),runCJ()],tC,'measured',[num('load average, one minute','1.57','load'),num('load average, five minutes','0.46','load'),num('load average, fifteen minutes','0.16','load')])
assert f'{la[0]:.2f}'=='1.57' and f'{la[1]:.2f}'=='0.46' and f'{la[2]:.2f}'=='0.16'
ST='STANCE.md'
st('stance_line','conclusion',"The stance keeps 'ahead of stim 7/7' as measured, re-staked on five circuits per size: ahead on the worst circuit at 7 of 7 sizes, worst ratio 0.76 on the quiet CI runner, with scatter under the lead at 7 of 7.",'record',"STANCE.md, the tier ladder line","STANCE.md at 01095861, citing BAKEOFF_PREREG.md and CI run 35448424648. "+INSTR,
   [src('stance_line',CI,ST,"circuit at 7/7, worst ratio 0.76 on the quiet CI runner, scatter under"),{'role':'rests_on','ref':{'record':P+'s1_ci'}},{'role':'rests_on','ref':{'record':P+'s2_ci'}}],tC,'measured',
   [num('sizes ahead on the worst circuit','7','sizes',out_of='7'),num('worst ratio','0.76','ratio')])
st('stance_kill','question',"Does any size show one circuit whose ours/stim ratio reaches 1.0? The stance carries this as a standing kill of its tier-ladder line.",'record',"STANCE.md, the tier ladder line","STANCE.md at 01095861, added with the local run at 05aacdff. It is the prereg's S1 kill kept open for later runs; the two runs on record did not fire it.",
   [src('stance_kill',CI,ST,"size at which one circuit's ratio reaches 1.0.")],tC,'open',[num('kill bar on any one circuit ratio','1.0','ratio')])
st('stance_current','conclusion',"The current stance lists, as measured on exact finite models, the quantum ladder ahead of single-threaded stim, single shot on one core, at 7 of 7 sizes with worst ratio 0.76, and gives BAKEOFF_PREREG.md as its record.",'record',"STANCE.md, 'Measured on exact finite models'","STANCE.md as rewritten in the sweep of 2026-12-02 (6cf13d01), unchanged at fd430a56. The row names the prereg as its record; the result is the CI JSON of 2026-09-19 and two paragraphs of QASM_SUITE.md, and no results document is found yet (searched conformance/qasm at fd430a56).",
   [src('stance_current',SWEEP,ST,"| the quantum ladder ahead of single-threaded stim, single-shot, one core | 7 of 7 sizes; worst ratio `0.76` | `qasm/BAKEOFF_PREREG.md` |"),{'role':'rests_on','ref':{'record':P+'s1_ci'}}],ctime(SWEEP),'measured',
   [num('sizes ahead','7','sizes',out_of='7'),num('worst ratio','0.76','ratio')])
st('scope_no_many_shot','fact',"The stance says the bake-off claim is for single-shot tableau simulation on one CPU core: there is no many-shot sampler, and GPU tableau baselines are not met.",'instrument',"holon Clifford tier against stim, scope of the claim","STANCE.md as rewritten 2026-11-29 (fffba8d4), now in archive/2026-12-02/STANCE.md. A statement of what the tier lacks, beside the bake-off line; no run of this experiment measures it.",
   [src('scope_no_many_shot',REWR,ST,"There is no many-shot sampler and GPU tableau baselines are not met.")],ctime(REWR),'measured')

# ---- comparisons
PRE=Q+'BAKEOFF_PREREG.md'
def cmp(rec,stmt,clause,expected,first,firstpath,firstnote,match,effect,verdict):
    d={'spec':'ciris/study/0','type':'comparison','id':P+rec,'author':AUTH,'statement':{'record':P+stmt},
       'stake':{'place':{'repo':REPO,'commit':STAKE,'path':PRE,'at':f"line {line_of(STAKE,PRE,clause.split(':')[0].join(['**','']) if False else ('**S1' if 'S1' in clause else '**S2'))}"}},
       'clause':clause,'expected':expected,'chance':{'missing':'the stake gives none'},'sealed':'before',
       'sealed_by':[{'place':{'repo':REPO,'commit':STAKE,'path':PRE,'at':f"the freeze commit, {ctime(STAKE)}; the only commit that first holds the prereg on any branch (git log --all). The audit footer of 2026-09-21 (7a24c607) says it moved no stake, gate or number, and the lines above it are byte-equal (checked by code)"}},
                    {'place':{'repo':REPO,'commit':first,'path':firstpath,'at':firstnote}}],
       'runs':{'planned':35,'finished':35},'state':'scored','match':match}
    if effect: d['effect']=effect
    d['verdict']=verdict
    recs.append(d)
E1="At each of the seven sizes, the worst of the five ratios ours/stim is below 1.0. Kill: any size at which one circuit's ratio is 1.0 or more."
E2="At each of the seven sizes, spread < (1 - mean), the spread being max - min of the five ratios. Kill: any size where the scatter exceeds the lead, reported as 'ranks, does not separate' at that size."
nL=f"the local result's first commit on every branch, {tL}; the freeze commit is its parent (git merge-base --is-ancestor), four minutes earlier. The same commit holds the harness change the prereg says came after the freeze. Git shows the order of the commits, not when the run started: the log and JSON carry no time"
nC=f"the CI result's first commit on every branch, {tC}; the freeze commit is its ancestor. GitHub Actions gives run 35448424648 as a workflow_dispatch on main at head {CIHEAD}, created 2026-09-19T14:20:17Z and ended 14:23:36Z (gh run view, read 2026-12-18); that head has the freeze commit and the harness change as ancestors, sixteen minutes after the freeze"
cmp('s1_local.vs.s1','s1_local','S1: ahead at every size on the worst circuit (local run)',E1,LOC,LOGF,nL,'met','found','S1 ahead on the WORST circuit at 7/7 sizes')
cmp('s2_local.vs.s2','s2_local','S2: the spread is small against the lead (local run)',E2,LOC,LOGF,nL,'met',None,'S2 spread under the lead at 7/7')
cmp('s1_ci.vs.s1','s1_ci','S1: ahead at every size on the worst circuit (CI run, the citable venue)',E1,CI,CIJ,nC,'met','found','S1 7/7, worst ratio anywhere 0.758')
cmp('s2_ci.vs.s2','s2_ci','S2: the spread is small against the lead (CI run, the citable venue)',E2,CI,CIJ,nC,'met',None,'S2 7/7')
for v in ('local','ci'): assert chk[v]['s1']==7 and chk[v]['s2']==7 and chk[v]['ncirc']==35
# footer: the frozen text is a prefix of the current
a=show(STAKE,PRE).decode(); b=show('origin/main',PRE).decode(); assert b.startswith(a.rstrip('\n')), 'prereg body changed'

# ---- uses
def use(rec,stmt,task,role,why):
    recs.append({'spec':'ciris/study/0','type':'use','id':P+rec,'author':AUTH,'statement':{'record':P+stmt},'task':task,'method':{'missing':'no signed method yet'},'role':role,'why':why})
use('stance_current.use.f12','stance_current','F12','background',"F12 reconciles the standing claims with their evidence. This stance row names a prereg as its record; its result is a JSON artifact and two paragraphs of QASM_SUITE.md. No GANTT task names the QVM or the bake-off, so this is where the row would be checked.")
use('ci_loadavg.use.f12','ci_loadavg','F12','limit',"The row's headline number comes from the CI run, which the report calls quiet; its own JSON records a one-minute load of 1.57. A reconciliation of the row with its evidence should carry that beside 0.76.")

# ---- links to other experiments
def link(rec,frm,rel,to,because):
    recs.append({'spec':'ciris/study/0','type':'link','id':P+rec,'author':AUTH,'from':{'record':frm},'relation':rel,'to':{'record':to},'because':because})
A2='fd430a5648037040700b8c19ed79640cc2976e0a'
qa="selected view's wall / comparison, median: **C 0.55** against stim (20/20 within 2×)"
qb="**Counting the search as part of the procedure:** C **112×** (0/20 within 2×)"
qm="`d = 221`, `S = 8` reads `25.35` s against `31.08` s at `S = 1` (`0.82 ×`) and `35.78` s for stim"
la_=line_of(A2,Q+'QVM_ACUITY2_RESULTS.md',qa); assert qb in show(A2,Q+'QVM_ACUITY2_RESULTS.md').decode().split('\n')[la_-1]
lm_=line_of(A2,'conformance/bigqvm/MESH_CLIFFORD_RESULTS.md',qm)
link('s1_ci.supports.qvm_acuity2_s5',P+'s1_ci','supports','conformance.qasm.qvm_acuity2.s5',f"The bake-off's report (QASM_SUITE.md line {line_of(CI,SUITE,'S1 7/7, worst ratio anywhere 0.758')} at 01095861): 'S1 7/7, worst ratio anywhere 0.758', on random Cliffords of depth 20 n at n = 64 to 4096. QVM-ACUITY-2 (QVM_ACUITY2_RESULTS.md line {la_}): '{qa}', on Cliffords 20 n deep at n in 12, 16, 20. Two experiments, different sizes and harnesses, each report the tableau path's wall below stim's on the same kind of circuit.")
link('stance_current.qualified_by.qvm_acuity2_s5','conformance.qasm.qvm_acuity2.s5','qualifies',P+'stance_current',f"The stance row (STANCE.md line {line_of(SWEEP,ST,'the quantum ladder ahead of single-threaded stim')}): 'the quantum ladder ahead of single-threaded stim, single-shot, one core | 7 of 7 sizes; worst ratio `0.76`'. QVM-ACUITY-2 (QVM_ACUITY2_RESULTS.md line {la_}): '{qb}'. The lead is the engine path's on a circuit already known to be Clifford; with the procedure's own search counted, the same report has it 112 times stim's wall on its Clifford family.")
link('s1_ci.related.mesh_clifford_s13',P+'s1_ci','related','conformance.bigqvm.mesh_clifford.s13',f"The bake-off's report: 'S1 7/7, worst ratio anywhere 0.758', one tableau on one core against stim. MESH-CLIFFORD-1 (MESH_CLIFFORD_RESULTS.md line {lm_}): '{qm}'. Its one-shard arm is the same engine against stim on a surface-code circuit at d = 221, 31.08 s against 35.78 s; that report adds 'spreads overlapping' and its prereg calls the d = 221 head-to-head 'at parity', so it is set beside the bake-off and not counted as support.")

os.makedirs(OUT+'/records',exist_ok=True)
for f in os.listdir(OUT+'/records'): os.remove(OUT+'/records/'+f)
for d in recs:
    json.dump(d,open(f"{OUT}/records/{d['id']}.json",'w'),indent=1,ensure_ascii=False); open(f"{OUT}/records/{d['id']}.json",'a').write('\n')
with open(OUT+'/quotes.tsv','w') as f:
    f.write('record\tquote\tfile\tline\tcommit\n')
    for q in quotes: assert '\t' not in q[1]; f.write('\t'.join(map(str,q))+'\n')
# ---- evidence.tsv: every version of every file, first commit that held each blob, over all branches
EV=[('stake',PRE),('log',LOGF),('result',LJ),('result',CIJ),('report',SUITE),('report',ST),('harness',Q+'bakeoff.py'),('harness','.github/workflows/bakeoff.yml'),('earlier result','conformance/BENCHMARKS.md')]
KEEP={SUITE:[LOC,CI],ST:[LOC,CI,REWR,SWEEP],'conformance/BENCHMARKS.md':[full('5c9c602d')]}
rows=[]
for kind,p in EV:
    seen={}
    for ln in git('log','--all','--reverse','--date-order','--format=%H %cI','--',p).decode().split('\n'):
        if not ln: continue
        c,t=ln.split()
        try: blob=git('rev-parse',f'{c}:{p}').decode().strip()
        except subprocess.CalledProcessError: continue
        if blob not in seen: seen[blob]=(c,t)
    for blob,(c,t) in seen.items():
        if p in KEEP and c not in KEEP[p]: continue
        k=kind
        if p==PRE: k='stake' if c==STAKE else 'stake (audit footer added, body unchanged)'
        if p==LJ and c not in (LOC,): k='earlier result (before the prereg)'
        if p==ST: k='report (stance line)'
        rows.append((k,p,sha(c,p),c,t))
with open(OUT+'/evidence.tsv','w') as f:
    f.write('kind\tpath\tsha256\tfirst_commit\tcommit_time\n')
    for r in rows: f.write('\t'.join(r)+'\n')
    f.write('\t'.join(['ruling','none found: no ruling of the research lead names this experiment (searched BAKEOFF_PREREG.md, QASM_SUITE.md, STANCE.md, commit messages of the four commits)','','',''])+'\n')
    f.write('\t'.join(['amendment','none found (git log --all -- conformance/qasm/BAKEOFF*; the 2026-09-21 footer is listed above as a stake version)','','',''])+'\n')
    f.write('\t'.join(['log','not found yet: the printed log of CI dispatch 35448424648 (kept on GitHub Actions only; head 87e98495ed79be8a0bd7f90921f36f15b7439ff9, 2026-09-19T14:20:17Z to 14:23:36Z by gh run view)','','',''])+'\n')
print(len(recs),'records',len(quotes),'quotes',len(rows),'evidence rows')
from collections import Counter; print(Counter(d['type'] for d in recs))
