#!/usr/bin/env python3
# The mend after the second reader's objections (2026-12-18). Run after make_records.py.
# It writes new records, re-judges comparisons, appends to quotes.tsv and evidence.tsv, and writes challenge.tsv.
# It never edits a statement's file: a withdrawn statement keeps its file and gets a link "corrects" from the new one.
import json, os, subprocess, hashlib, statistics
T='/Users/macmini/CIRISHolon-wt/gantt-evidence'
OUT=os.path.dirname(os.path.abspath(__file__))
REPO='CIRISAI/CIRISHolon'; AUTH='CIRISHolon manual harvest, Claude Fable 5.2 subagent'; P='harvest.qasm.bakeoff.'
def git(*a): return subprocess.run(['git','-C',T]+list(a),capture_output=True,check=True).stdout
def full(c): return git('rev-parse',c).decode().strip()
def show(c,p): return git('show',f'{c}:{p}')
def sha(c,p): return hashlib.sha256(show(c,p)).hexdigest()
def ctime(c): return git('log','-1','--format=%cI',c).decode().strip()
STAKE=full('b8315002'); LOC=full('05aacdff'); CI=full('01095861'); FOOT=full('7a24c607'); REWR=full('fffba8d4')
tL,tC=ctime(LOC),ctime(CI)
Q='conformance/qasm/'
PRE=Q+'BAKEOFF_PREREG.md'; LOGF=Q+'bakeoff_local_2026-09-19.log'; SUITE=Q+'QASM_SUITE.md'; CIJ=Q+'bakeoff_results_ci_2026-09-19.json'; LJ=Q+'bakeoff_results.json'; ST='STANCE.md'; BM='conformance/BENCHMARKS.md'; FIELD='conformance/prior_art/QVM_FIELD_2026-11.md'
quotes=[]
def line_of(c,p,q):
    hits=[i+1 for i,l in enumerate(show(c,p).decode().split('\n')) if q in l]
    assert len(hits)==1,(p,q,hits)
    return hits[0]
def src(rec,c,p,q,how=None):
    n=line_of(c,p,q); quotes.append((P+rec,q,p,n,c))
    return {'role':'source','ref':{'place':{'repo':REPO,'commit':c,'path':p,'at':f'line {n}'}},'how':how or ('the report says: '+q)}
def run(c,p,how): return {'role':'run','ref':{'file':{'alg':'sha-256','value':sha(c,p)},'at':p},'how':how}
def rests(r): return {'role':'rests_on','ref':{'record':P+r}}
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
def link(rec,frm,rel,to,because):
    recs.append({'spec':'ciris/study/0','type':'link','id':P+rec,'author':AUTH,'from':{'record':P+frm},'relation':rel,'to':{'record':P+to},'because':because})
f3=lambda x:f'{x:.3f}'

# ---- the kept files, read again
JL=json.loads(show(LOC,LJ)); JC=json.loads(show(CI,CIJ))
def rows(d): return [(r['n'],statistics.mean([c['ratio'] for c in r['circuits']]),max(c['ratio'] for c in r['circuits']),max(c['ratio'] for c in r['circuits'])-min(c['ratio'] for c in r['circuits'])) for r in d['rows']]
RL,RC=rows(JL),rows(JC)
leadL=[1-m for _,m,_,_ in RL]; wl=[1-w for _,_,w,_ in RL]; spL=[s for *_,s in RL]; mL=[m for _,m,_,_ in RL]; mC=[m for _,m,_,_ in RC]; spC=[s for *_,s in RC]
assert f3(min(leadL))=='0.232' and f3(max(leadL))=='0.439' and f3(min(wl))=='0.192' and f3(max(wl))=='0.392'
assert f'{min(spL):.2f}'=='0.05' and f'{max(spL):.2f}'=='0.12'
assert f'{min(mL):.2f}'=='0.56' and f'{max(mL):.2f}'=='0.77' and f3(min(mC))=='0.444' and f3(max(mC))=='0.733'
assert all(s<1-m for _,m,_,s in RL) and len(RL)==7
assert max(w for _,_,w,_ in RL)==RL[4][2] and RL[4][0]==1024 and f3(RL[4][2])=='0.808'
timedL=sum(5*(c['ours_ms']+c['stim_ms']) for r in JL['rows'] for c in r['circuits'])/1000
assert f'{timedL:.1f}'=='50.3'
assert [f'{x:.2f}' for x in JL['loadavg']]==['0.08','0.23','0.80'] and f"{JC['loadavg'][0]:.2f}"=='1.57'
harness=show(LOC,Q+'bakeoff.py').decode()
assert 'affinity' not in harness and 'taskset' not in harness
assert 'taskset' not in show(LOC,'.github/workflows/bakeoff.yml').decode()
a=show(STAKE,PRE).decode(); b=show(FOOT,PRE).decode(); assert b.startswith(a.rstrip('\n'))

INSTR="Random Clifford circuits of depth 20 n over {x, z, h, s, sdg, cx}, n in {64, 128, 256, 512, 1024, 2048, 4096}, every qubit measured; K = 5 circuits per size (seeds 1000 + n + 100 k), medians of 5 repetitions per circuit; engine-only timing, holon clifford-sample against stim.TableauSimulator.do, stim 1.16.0, single shot. BAKEOFF_PREREG.md as frozen at b8315002, no amendment in force. The prereg says it does not test correctness, the magic tier, or stim's absolute speed on other hardware."
LOCV=INSTR+" Local run on the author's host, load average 0.08 printed; the prereg admits a local run only with its load average in the record and names the CI runner as the citable venue. When the run started is not found yet: the log and JSON carry no time, searched git log --all for conformance/qasm/bakeoff*."
CIV=INSTR+" CI dispatch 35448424648 of bakeoff.yml (ubuntu-latest), the venue the prereg calls citable. Kept as the JSON artifact only. The JSON records a one-minute load average of 1.57."
runL=lambda: run(LOC,LOGF,'the kept log of the local run; its seven size rows agree with bakeoff_results.json at the same commit to the three places printed (checked by code)')
runLJ=lambda: run(LOC,LJ,'the kept JSON of the local run: 35 circuits, seeds as staked; mean, worst and spread recomputed from the per-circuit ratios agree (checked by code)')
runCJ=lambda: run(CI,CIJ,'the kept JSON of the CI run: 35 circuits, seeds as staked; mean, worst and spread recomputed from the per-circuit ratios agree (checked by code)')
INST="holon flat-sampler Clifford path against stim, single shot"

# ---- objection 1: s2_local. The count and the report's ranges are two claims.
pers=[]
for n,m,w,s in RL: pers+= [num(f'mean of five ratios ours/stim, n = {n}',f3(m),'ratio'),num(f'spread (max - min) of five ratios, n = {n}',f3(s),'ratio')]
st('s2_local.r2','fact',"On the local run, the spread of the five ratios was smaller than 1 - mean at 7 of 7 sizes.",'instrument',INST,LOCV,
   [src('s2_local.r2',LOC,LOGF,"S2 spread under the lead at 7/7"),src('s2_local.r2',LOC,SUITE,"7/7 sizes, worst ratio anywhere 0.808; S2 met at 7/7**"),runL(),runLJ()],tL,'measured',
   [num('sizes with spread below 1 - mean','7','sizes',out_of='7')]+pers,'S2, local run')
st('s2_local_ranges','fact',"The report gives the local run's spreads as 0.05 to 0.12 against leads of 0.19 to 0.44.",'record',"QASM_SUITE.md, the bake-off paragraph, local reading",
   "The report does not say how its leads were worked out. The prereg's S2 lead is 1 - mean. In the kept JSON 1 - mean runs from 0.232 (n = 1024 and 2048) to 0.439 (n = 256), and the spreads from 0.048 to 0.116. The report's upper lead, 0.44, agrees with 1 - mean; its lower lead, 0.19, does not: 0.19 is 1 - 0.808, one less the worst circuit ratio anywhere (n = 1024), and 1 - worst runs from 0.192 to 0.392. So the report's range of leads disagrees with the kept JSON at its lower end if a lead is 1 - mean, and at its upper end if it is 1 - worst. S2 holds at 7 of 7 either way. "+LOCV,
   [src('s2_local_ranges',LOC,SUITE,"spreads 0.05–0.12 against leads"),src('s2_local_ranges',LOC,SUITE,"0.19–0.44. The lead is narrower"),runLJ()],tL,'measured',
   [num('spread across sizes, as the report gives it','0.05','ratio',low='0.05',high='0.12'),num('lead across sizes, as the report gives it (how worked out is not said)','0.19','ratio',low='0.19',high='0.44'),
    num('1 - mean across sizes, from the kept JSON','0.232','ratio',low='0.232',high='0.439'),num('1 - worst ratio across sizes, from the kept JSON','0.192','ratio',low='0.192',high='0.392')],'S2 ranges, local run')
link('s2_local.r2.corrects.s2_local','s2_local.r2','corrects','s2_local',"The earlier record filed the report's 'spreads 0.05–0.12 against leads' '0.19–0.44' under the number 'lead (1 - mean) across sizes'. The report does not call its leads 1 - mean, and in the kept JSON 1 - mean runs from 0.232 to 0.439; 0.19 is 1 - 0.808, the worst ratio. The count ('S2 spread under the lead at 7/7') is now in this record and the report's ranges, as the report gives them and beside the JSON, are in harvest.qasm.bakeoff.s2_local_ranges.")

# ---- objection 2: local_lead_narrower. Three claims: the local means, the CI figures, the comparison.
st('local_means','fact',"The report gives the local run's means as 0.56 to 0.77.",'instrument',INST,LOCV+" In the kept JSON the seven means run from 0.561 (n = 256) to 0.768 (n = 1024 and 2048).",
   [src('local_means',LOC,SUITE,"(means 0.56–0.77"),runLJ()],tL,'measured',[num('local mean ratio across sizes','0.56','ratio',low='0.56',high='0.77')])
st('ci_reference_range','fact',"With only the local run on record, the report gave the CI runner's means as 0.50 to 0.68.",'record',"QASM_SUITE.md, the bake-off paragraph, the CI figures it compares to",
   "QASM_SUITE.md at 05aacdff, written before the CI dispatch under the prereg. The report names no run for these figures. Searched: conformance/BENCHMARKS.md at 05aacdff, entries six, eight and ten (the 2026-08-27 quiet-runner runs), git log --all for conformance/qasm/bakeoff*, and the commit message of 05aacdff. Entry six gives ratios 0.437 to 0.694 and entry eight 0.431 to 0.685; entry ten (Born against Born, quiet CI runner) gives 0.498 to 0.677, which round to 0.50 and 0.68, the only run found that does. Entry ten times ONE circuit per size, so its figures are single ratios and not means of five. That entry ten is the report's source is by the match of the numbers only. The CI run under the prereg, on record sixteen minutes later, gives means of 0.444 to 0.733, outside 0.50 to 0.68 at both ends.",
   [src('ci_reference_range',LOC,SUITE,"against 0.50–0.68), which is why the venue is in the record; the CI dispatch under the"),
    src('ci_reference_range',LOC,BM,"| 512 | 2.340 ms | 4.695 ms | 0.498 |","BENCHMARKS.md, tenth entry of 2026-08-27, the lowest ratio of its seven: | 512 | 2.340 ms | 4.695 ms | 0.498 |"),
    src('ci_reference_range',LOC,BM,"| 64 | 0.083 ms | 0.123 ms | 0.677 |","BENCHMARKS.md, tenth entry of 2026-08-27, the highest ratio of its seven: | 64 | 0.083 ms | 0.123 ms | 0.677 |"),
    {'role':'mentions','ref':{'file':{'alg':'sha-256','value':sha(CI,CIJ)},'at':CIJ},'how':'the later CI run under the prereg: means 0.607, 0.733, 0.525, 0.480, 0.483, 0.476, 0.444 (recomputed by code)'}],tL,'measured',
   [num('CI-runner mean ratio across sizes, as the report gives it','0.50','ratio',low='0.50',high='0.68'),num('single-circuit ratio across sizes, BENCHMARKS.md tenth entry','0.498','ratio',low='0.498',high='0.677'),
    num('mean ratio across sizes, the CI run under the prereg (2026-09-19, later)','0.444','ratio',low='0.444',high='0.733')])
assert [f3(m) for m in mC]==['0.607','0.733','0.525','0.480','0.483','0.476','0.444']
st('local_lead_narrower.r2','conclusion',"The report concludes that the lead is narrower on the local host than on the CI runner.",'instrument','bake-off venue, local host against CI runner',
   "Written with the local run, before the CI dispatch under the prereg. The local side is the run's five-circuit means (0.56 to 0.77). The CI side (0.50 to 0.68) has no run named in the report; the only figures found that round to it are the single-circuit ratios of BENCHMARKS.md's tenth entry (harvest.qasm.bakeoff.ci_reference_range), so the report sets means of five beside single readings. The CI run under the prereg, banked sixteen minutes later, does not reproduce 0.50 to 0.68: its means run from 0.444 to 0.733. Size by size on that run the CI mean is below the local mean at all seven sizes (0.607, 0.733, 0.525, 0.480, 0.483, 0.476, 0.444 against 0.619, 0.761, 0.561, 0.727, 0.768, 0.768, 0.732). "+INSTR,
   [src('local_lead_narrower.r2',LOC,SUITE,"The lead is narrower on this host than on the CI runner"),rests('local_means'),rests('ci_reference_range')],tL,'open')
assert all(c<l for c,l in zip(mC,mL)) and [f3(m) for m in mL]==['0.619','0.761','0.561','0.727','0.768','0.768','0.732']
link('local_lead_narrower.r2.corrects.local_lead_narrower','local_lead_narrower.r2','corrects','local_lead_narrower',"The earlier record held the whole sentence 'The lead is narrower on this host than on the CI runner (means 0.56–0.77' 'against 0.50–0.68)' as one measured fact. Only the local half had a run. The CI half is now its own record, with the search for its run (BENCHMARKS.md tenth entry: '| 512 | 2.340 ms | 4.695 ms | 0.498 |', a single circuit) and the later CI means 0.444 to 0.733 that do not reproduce it; the comparison of the two venues is held as the report's conclusion, open.")

# ---- objection 5: stance_line dropped a clause.
la=JC['loadavg']
STW="STANCE.md at 01095861, citing BAKEOFF_PREREG.md and CI run 35448424648. The stance calls the runner quiet; the run's kept JSON records a one-minute load average of 1.57 (0.46 at five minutes, 0.16 at fifteen), read once when the harness started. "
st('stance_line.r2','conclusion',"The stance keeps 'ahead of stim 7/7' as measured, re-staked on five circuits per size: ahead on the worst circuit at 7 of 7 sizes, worst ratio 0.76 on the quiet CI runner, with scatter under the lead at 7 of 7.",'record',"STANCE.md, the tier ladder line",
   STW+"The stance's sentence goes on 'and narrowing with size as the lead widens'; that clause is harvest.qasm.bakeoff.stance_trend. "+INSTR,
   [src('stance_line.r2',CI,ST,"circuit at 7/7, worst ratio 0.76 on the quiet CI runner, scatter under"),src('stance_line.r2',CI,ST,"the lead at 7/7 and narrowing with size as the lead widens"),rests('s1_ci'),rests('s2_ci')],tC,'measured',
   [num('sizes ahead on the worst circuit','7','sizes',out_of='7'),num('worst ratio','0.76','ratio'),num('sizes with scatter under the lead','7','sizes',out_of='7'),num('load average of the CI run, one minute, from its kept JSON','1.57','load')])
assert f'{la[1]:.2f}'=='0.46' and f'{la[2]:.2f}'=='0.16'
st('stance_trend','conclusion',"The stance says that on the CI run the scatter narrows with size as the lead widens.",'record',"STANCE.md, the tier ladder line",
   STW+"The stance gives no numbers for the trend; QASM_SUITE.md gives the two end sizes (harvest.qasm.bakeoff.ci_trend). In the kept JSON the seven means in order of size are "+', '.join(f3(m) for m in mC)+" and the seven spreads are "+', '.join(f3(s) for s in spC)+": the first is lower at n = 4096 than at n = 64 and so is the second, and neither sequence is monotone. "+INSTR,
   [src('stance_trend',CI,ST,"the lead at 7/7 and narrowing with size as the lead widens"),rests('ci_trend')],tC,'measured')
link('stance_line.r2.corrects.stance_line','stance_line.r2','corrects','stance_line',"The earlier record quoted 'circuit at 7/7, worst ratio 0.76 on the quiet CI runner, scatter under' and stopped before the stance's next words, 'the lead at 7/7 and narrowing with size as the lead widens'. It also called the runner quiet without the run's own load of 1.57. This record carries the load and points to the dropped clause, which is harvest.qasm.bakeoff.stance_trend.")

# ---- objection 6: scope_no_many_shot was held measured with no run or audit cited; and it was two claims.
SCW="STANCE.md as rewritten 2026-11-29 (fffba8d4), now in archive/2026-12-02/STANCE.md; the same sentence is in TIERS.md line 155 at that commit. A statement of the claim's scope beside the bake-off line; no run of this experiment measures it. "
st('scope_no_many_shot.r2','conclusion',"The stance says there is no many-shot sampler: the bake-off claim is for single-shot tableau simulation on one CPU core.",'instrument',"holon Clifford tier against stim, scope of the claim",
   SCW+"Searched for what stands behind it: the field screen of 2026-11-23 (conformance/prior_art/QVM_FIELD_2026-11.md) reports that the record holds no many-shot sampling number, having looked in BENCHMARKS.md, bigqvm/ and qasm/. That is a search of the record for a number, not a test that no sampler exists; the engine's source was not searched for this record.",
   [src('scope_no_many_shot.r2',REWR,ST,"There is no many-shot sampler and GPU tableau baselines are not met."),
    src('scope_no_many_shot.r2',REWR,FIELD,"many-shot sampling number at all** (no shots/s anywhere in `BENCHMARKS.md`, `bigqvm/` or","the field screen says: The record holds no many-shot sampling number at all** (no shots/s anywhere in `BENCHMARKS.md`, `bigqvm/` or `qasm/`)")],ctime(REWR),'open')
st('scope_gpu_not_met','conclusion',"The stance says GPU tableau baselines are not met.",'instrument',"holon Clifford tier against stim, scope of the claim",
   SCW+"The field screen of 2026-11-23 heads its tableau section 'BASELINES we have not met' and lists other groups' GPU simulators with their own numbers on their own machines; no run of this record against a GPU tableau simulator is found (searched conformance/qasm, conformance/BENCHMARKS.md and the screen at fffba8d4).",
   [src('scope_gpu_not_met',REWR,ST,"There is no many-shot sampler and GPU tableau baselines are not met."),
    src('scope_gpu_not_met',REWR,FIELD,"## 2. The stabilizer tableau — BASELINES we have not met","the field screen's heading: ## 2. The stabilizer tableau — BASELINES we have not met")],ctime(REWR),'open')
link('scope_no_many_shot.r2.corrects.scope_no_many_shot','scope_no_many_shot.r2','corrects','scope_no_many_shot',"The earlier record held 'There is no many-shot sampler and GPU tableau baselines are not met.' as a measured fact while saying itself that no run of this experiment measures it. It is the stance's statement of scope: held now as a conclusion, open, and split in two because the sampler and the GPU baselines are separate claims (the second is harvest.qasm.bakeoff.scope_gpu_not_met). The field screen's 'many-shot sampling number at all** (no shots/s anywhere in `BENCHMARKS.md`, `bigqvm/` or' is cited as what was found behind it.")

# ---- left out: the audit gate read red
st('audit_red','fact',"The prereg's audit footer says it was added on 2026-09-21 for Audit/prereg_audit.py after CI had read red since 2026-09-19.",'record',"BAKEOFF_PREREG.md and the prereg audit gate",
   "The footer was added at 7a24c607 (2026-09-21 17:33 -05:00) to 25 freezes and amendments at once; that commit's message says they were 'written since the last green run' and now 'carry the audit footer the gate demands'. GitHub Actions lists the verify workflow as failed on all 16 of its runs from 2026-09-19T14:20:13Z (head 87e98495, the first push that held this prereg) to 2026-09-21T20:37:18Z (head 067dc1b6) and as passed at 7a24c607, 2026-09-21T22:33:09Z (gh run list, read 2026-12-18; runs before 2026-09-19 were not read). Which of the 25 texts the gate refused, and whether this prereg was one, is not found yet: the Actions logs were not read and no kept file names it. The CI bake-off dispatch itself (run 35448424648) passed.",
   [src('audit_red',FOOT,PRE,"*Audit footer, added 2026-09-21 for `Audit/prereg_audit.py` after CI read red since 2026-09-19;")],ctime(FOOT),'measured',
   [num('verify runs listed as failed, 2026-09-19 to 2026-09-21','16','runs',out_of='17'),num('freezes and amendments given the footer in the same commit','25','files')])
assert len([l for l in git('show','--stat','--format=',FOOT).decode().split('\n') if '|' in l])==26
st('footer_moved_nothing','fact',"The audit footer says no stake, gate, plant or number above it moved.",'record',"BAKEOFF_PREREG.md, the audit footer of 2026-09-21",
   "BAKEOFF_PREREG.md at 7a24c607 against the freeze at b8315002: the frozen text is a byte-for-byte prefix of the footed one (checked by code), so the lines the comparisons cite are unchanged.",
   [src('footer_moved_nothing',FOOT,PRE,"no stake, gate, plant or number above moved.")],ctime(FOOT),'measured')

# ---- left out: 'on a pinned core'
st('pinned_core','fact',"The report says the local reading was taken on a pinned core.",'instrument','bake-off harness bakeoff.py, local venue',
   "QASM_SUITE.md at 05aacdff; the commit message of 05aacdff says the same. What shows the pinning is not found yet: the kept log does not print it, the kept JSON has no field for it, and bakeoff.py at 05aacdff sets no affinity and bakeoff.yml no taskset (searched by code for 'affinity' and 'taskset'). "+LOCV,
   [src('pinned_core',LOC,SUITE,"Local reading on a pinned core at")],tL,'measured')

# ---- left out: the harness's own line on a loaded host, beside the three loads
st('harness_loaded_host','fact',"The harness prints, beside the load average, that a CI runner is about 0 and that a loaded host is not the citable venue. The local run's kept JSON records load averages of 0.08, 0.23 and 0.80 over one, five and fifteen minutes.",'instrument','bake-off harness bakeoff.py, local venue',
   "The harness reads os.getloadavg() once before the first circuit, prints the one-minute figure and keeps all three in the JSON. Neither the prereg nor the harness sets a number above which a host is 'loaded'; the prereg asks only that a local run's load average be printed. A fifteen-minute figure of 0.80 beside a one-minute figure of 0.08 says the host was busier in the quarter hour before the run than when it started; what was running is not found yet. The kept JSON's timings sum to 50.3 s (5 repetitions of each median, both engines), with no load read at the end. "+INSTR,
   [src('harness_loaded_host',LOC,LOGF,"load average 0.08 (a CI runner is ~0; a loaded host is not the citable venue)"),src('harness_loaded_host',LOC,LJ,"0.8046875"),runL(),runLJ()],tL,'measured',
   [num('load average, one minute','0.08','load'),num('load average, five minutes','0.23','load'),num('load average, fifteen minutes','0.80','load'),num('sum of the kept timings','50.3','s')])

# ---- left out: the stance first carried the local, non-citable number
st('stance_local_first','conclusion',"At the local run's commit the stance's tier-ladder line read: ahead on the worst circuit at 7 of 7, worst ratio 0.81, scatter under the lead at 7 of 7, citing the prereg and naming no venue.",'record',"STANCE.md, the tier ladder line",
   "STANCE.md at 05aacdff, 2026-09-19 09:08 -05:00. 0.81 is the local run's worst ratio (0.808), on the host the prereg does not call citable; QASM_SUITE.md at the same commit says the CI dispatch 'is the citable run and is owed'. The line stood sixteen minutes, until 01095861 put 'worst ratio 0.76 on the quiet CI runner' in its place. "+LOCV,
   [src('stance_local_first',LOC,ST,"circuit at 7/7, worst ratio 0.81, scatter under the lead at 7/7"),rests('s1_local'),rests('s2_local.r2')],tL,'measured',
   [num('sizes ahead on the worst circuit','7','sizes',out_of='7'),num('worst ratio','0.81','ratio')])

# ---- objections 3 and 4: what the prereg says of its own order, held apart from what git shows
st('prereg_order_claim','conclusion',"The prereg says it was committed before the harness was changed and before any run under it.",'record',"BAKEOFF_PREREG.md, its own account of the order of work",
   "Git shows the order of the commits: the freeze b8315002 (2026-09-19 09:04:09 -05:00, author and commit time the same) touches only BAKEOFF_PREREG.md and is the parent of 05aacdff (09:08:06), which holds the harness change (bakeoff.py, 54 lines), the log, the JSON, the QASM_SUITE.md paragraph and the STANCE.md edit together, 3 minutes 57 seconds later. When the harness was edited and when the local run started are not found yet: the log and the JSON carry no time, and git log --all for conformance/qasm/bakeoff* holds no earlier commit of the changed harness or of a five-circuit result. The kept JSON's timings sum to 50.3 s, so a run after the freeze fits in the interval; nothing on record shows that it was made there. The session the commit names (claude.ai/code/session_011FKZfyypAJ9btMFyrjrkxk) was not read. For the CI run the order is shown: GitHub Actions has it created 2026-09-19T14:20:17Z, sixteen minutes after the freeze.",
   [src('prereg_order_claim',STAKE,PRE,"*Written 2026-09-19, committed BEFORE the harness is changed and before any run under it.")],ctime(STAKE),'open',
   [num('time from the freeze commit to the local result commit','237','s'),num('sum of the kept timings of the local run','50.3','s')])
from datetime import datetime
assert (datetime.fromisoformat(tL)-datetime.fromisoformat(ctime(STAKE))).total_seconds()==237
assert git('diff-tree','--no-commit-id','--name-only','-r',STAKE).decode().split()==[PRE]
assert git('rev-parse',LOC+'^').decode().strip()==STAKE

# ---- comparisons, re-judged
def load(i): return json.load(open(f'{OUT}/records/{P}{i}.json'))
E1="At each of the seven sizes, the worst of the five ratios ours/stim is below 1.0. Kill: any size at which one circuit's ratio is 1.0 or more; then the stance's line becomes 'ahead on the mean at m/7, on every circuit at m′/7', with both numbers."
nL=(f"the local result's first commit on every branch, {tL}; the freeze commit is its parent (git merge-base --is-ancestor) and is dated 3 minutes 57 seconds before it, which is the test this harvest uses for 'before'. "
    "What git does not show: the same commit holds the harness change the prereg says came after the freeze, and the log and JSON carry no time, so when the harness was edited and the run started is not found yet (harvest.qasm.bakeoff.prereg_order_claim holds the prereg's own account, open). The kept timings sum to 50.3 s, which fits inside the interval. A second reader held that this should read 'unknown'; see challenge.tsv")
for cid,stmt in (('s1_local.vs.s1','s1_local'),('s2_local.vs.s2','s2_local.r2'),('s1_ci.vs.s1','s1_ci')):
    d=load(cid); d['statement']={'record':P+stmt}
    if '.vs.s1' in cid: d['expected']=E1
    if 'local' in cid:
        assert d['sealed_by'][1]['place']['commit']==LOC; d['sealed_by'][1]['place']['at']=nL
    recs.append(d)
s1=load('s1_local.vs.s1')
recs.append({'spec':'ciris/study/0','type':'comparison','id':P+'local_venue.vs.load_rule','author':AUTH,'statement':{'record':P+'local_venue'},
  'stake':{'place':{'repo':REPO,'commit':STAKE,'path':PRE,'at':f"line {line_of(STAKE,PRE,'citable venue; a local run is admitted only with its load average printed in the record.')}"}},
  'clause':'The venue: a local run is admitted only with its load average printed in the record',
  'expected':"The CI runner (bakeoff.yml, manual dispatch) is the citable venue; a local run is admitted only with its load average printed in the record. The rule sets no number the load must stay under.",
  'chance':{'missing':'the stake gives none'},'sealed':'before',
  'sealed_by':[s1['sealed_by'][0],{'place':{'repo':REPO,'commit':LOC,'path':LOGF,'at':nL}}],
  'runs':{'planned':35,'finished':35},'state':'scored','match':'met',
  'verdict':'load average 0.08 (a CI runner is ~0; a loaded host is not the citable venue)'})
quotes.append((P+'local_venue.vs.load_rule','citable venue; a local run is admitted only with its load average printed in the record.',PRE,line_of(STAKE,PRE,'citable venue; a local run is admitted only with its load average printed in the record.'),STAKE))

for d in recs:
    with open(f"{OUT}/records/{d['id']}.json",'w') as f: json.dump(d,f,indent=1,ensure_ascii=False); f.write('\n')
# quotes.tsv: keep the old rows, add the new (idempotent)
old=open(OUT+'/quotes.tsv').read().split('\n'); old=[l for l in old if l]
have=set(old)
with open(OUT+'/quotes.tsv','w') as f:
    for l in old: f.write(l+'\n')
    for q in quotes:
        l='\t'.join(map(str,q)); assert '\t' not in q[1]
        if l not in have: f.write(l+'\n'); have.add(l)
# evidence.tsv: the files newly cited
def first_commit(c,p):
    blob=full(f'{c}:{p}'); best=None
    for ln in git('log','--all','--reverse','--date-order','--format=%H %cI','--',p).decode().split('\n'):
        if not ln: continue
        h,t=ln.split()
        try:
            if full(f'{h}:{p}')==blob: best=(h,t); break
        except subprocess.CalledProcessError: continue
    return best
ev=open(OUT+'/evidence.tsv').read().split('\n'); ev=[l for l in ev if l]
add=[]
for kind,c,p in (('earlier result (2026-08-27 entries six, eight and ten, as it stood at the local run)',LOC,BM),('screen (cited for the scope sentence)',REWR,FIELD),('report (TIERS.md, the same scope sentence)',REWR,'TIERS.md'),('gate (the prereg audit the footer names, as it stood at the footer commit)',FOOT,'Audit/prereg_audit.py')):
    h,t=first_commit(c,p); add.append('\t'.join([kind,p,sha(c,p),h,t]))
add.append('\t'.join(['log','not found yet: the logs of the verify runs that read red from 2026-09-19T14:20:13Z (run 35448421164, head 87e98495) to 2026-09-21T20:37:18Z (run 35652220619, head 067dc1b6); 16 failed, then run 35663258380 passed at 7a24c607 (gh run list, read 2026-12-18; kept on GitHub Actions only)','','','']))
add.append('\t'.join(['session','not read: claude.ai/code/session_011FKZfyypAJ9btMFyrjrkxk, named by commits b8315002 and 05aacdff; where the time of the harness edit and of the local run would be','','','']))
with open(OUT+'/evidence.tsv','w') as f:
    for l in ev+[x for x in add if x not in ev]: f.write(l+'\n')
from collections import Counter
allr=[json.load(open(f'{OUT}/records/{x}')) for x in sorted(os.listdir(OUT+'/records'))]
print(len(recs),'written;',len(allr),'in folder',Counter(d['type'] for d in allr))
