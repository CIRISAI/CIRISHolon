import {readFileSync, writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
const R='/Users/macmini/CIRISHolon-wt/fwd-b/', OUT=R+'study/forward/found.a5.omitted_bound/records/';
const A='CIRISHolon forward study, Claude Fable 5.2', S='ciris/study/0';
const sha=p=>createHash('sha256').update(readFileSync(R+p)).digest('hex');
const F=(commit,p)=>({file:{alg:'sha-256',value:sha(p)},at:`CIRISAI/CIRISHolon ${commit} ${p}`});
const C_FIX='6007cd9e84699eaebf39ec40d8d2e0ae03ea7ee2', C_RUNS='d944dfd9090544747d1f0c98d6a4bca81e6f7b34', C_SEC='542861cce5af053ee5eb9048b33bc7283a6c69cc', C_CAP='845fdf2d9e855f09744acc953e82ddb35ac51206';
const L='conformance/unify/a5_runs/logs/';
const P='found.a5.omitted_bound.';
const WHEN='2026-12-19, this Mac (arm64 macOS, Node v26.3.0), kernel_collective_simd.wasm 5c09dbb3; stake frozen at d8136186 with amendments 1 (203a88c2), 2 (ad4f6462) and 3 (83484f90); fixed profile a4a_profile.mjs at 6007cd9e, unchanged to 845fdf2d. Profile runs 1 (forward, 06:34:44-06:34:55 -0600) and 2 (--reverse, 06:34:55-06:35:05 -0600) under nice -n 19; run 3 not made, so "2 of 3". Regime: theta = pi/24, Q = -1/3, one beat, side 12 (S = 6, V = 216), density 1/72, at most 20 labels with the binomial tail, candidate K2 past the enumerated h_0, h_1, cap 2, trunc_max = expm1(12e-18). A read after a defect was found and the corrected first depths (15, 17, 17) were seen by an independent reader before the rerun (amendment 3 section 2). Written by the forward study from its own runs and from a results document no person has reviewed.';
const gates=[
 ['control',F(C_RUNS,L+'amend3_gates_a4a_profile.log'),'G-REPRO (27 numbers, 2.78e-17; plant 1.857), G-COPY-A4A (26 of 26 at n = 7..19) and G-COMPLETE (627 of 627 exact zeros; plant the unfixed hFor fails 459), gates-only run at 6007cd9e: green, plants convicted'],
 ['control',F(C_RUNS,L+'amend3_count_plants.log'),'the G-COPY-A4A count plant: pairBasis throws at n = 10, 25 compared, gate red; convicted'],
 ['control',F(C_SEC,L+'amend3_G_SECOND.log'),'G-SECOND: the blind second program against run 1 on 1,387 keys, largest relative difference 1.15e-14 against 1e-12, 0 faults; plant (the unfixed table) 572 faults; convicted'],
 ['control',F(C_RUNS,L+'amend3_compare_precheck.log'),'run 1 table against run 2 table: 1,387 keys within 6.2e-16 relative'],
].map(([role,ref,how])=>({role,ref,how}));
const dec=v=>{ const m=/^(-?)(\d+)(?:\.(\d+))?e([+-]?\d+)$/i.exec(v); if(!m) return v; let [_,sg,i,f='',e]=m; e=+e; let digits=i+f, point=i.length+e; if(point<=0) return sg+'0.'+'0'.repeat(-point)+digits.replace(/^0+/,''); if(point>=digits.length) return sg+digits+'0'.repeat(point-digits.length); return sg+digits.slice(0,point)+'.'+digits.slice(point); };
const recs=[];
recs.push({spec:S,type:'statement',id:P+'result.dstar',author:A,held:'asserted',kind:'fact',field:'nature',found:'2026-12-19T06:35:05-06:00',
 says:'With the fixed profile (a sample of n spectators omits nothing at d >= n) and K2\'s hhat_j past the enumerated h_0, h_1, the r = 2 component c(d) 144 first meets 1e-6 at d = 15 at L = 12 (1.0458467978354783e-7; d = 14 gives 1.4836390883001129e-6), at d = 17 at L = 18 (1.921559131759481e-7; d = 16 gives 1.4511815143455473e-6) and at d = 17 at L = 24 (5.260917026127884e-7; d = 16 gives 3.492465281295435e-6). Rule DSTAR reads DSTAR-15, DSTAR-17, DSTAR-17; the layer at d* for n = 19 is given by upper counts only (4.0e27 orbits, 4.2e33 amplitudes), which do not decide whether it fits the 1 GiB arena.',
 about:{what:'model',name:'the A4a depth profile c(d) of the omitted pair-transfer bound at L = 12, 18, 24, side 12, under amendment 3'},
 when:WHEN, strength:'measured',
 grounds:[
  {role:'run',ref:F(C_RUNS,L+'amend3_run1_a4a_profile.log'),how:'profile run 1, --candidate K2 --table, at 6007cd9e: the rows d = 1..d*, dstar and sizes per L'},
  {role:'run',ref:F(C_RUNS,L+'amend3_run2_a4a_profile.log'),how:'profile run 2, --reverse, the same rows and answers'},
  {role:'run',ref:F(C_RUNS,L+'amend3_run1_table.jsonl'),how:'run 1 table: every row d = 1..19, every sample base and h_j with its source'},
  ...gates,
  {role:'rests_on',ref:{record:'kernel.a5.omitted_bound.result.closed'},how:'CLOSED reads K2, so DSTAR uses K2 past the enumeration and is not UNEVALUABLE-AT-d. Stands as scored; taken as generated, not re-checked.'},
  {role:'rests_on',ref:{record:'kernel.a5.omitted_bound.result.enum'},how:'ENUM reads ABOVE-ALL, so DSTAR is not NOT-READ on ENUM. Taken as generated, not re-checked.'},
  {role:'rests_on',ref:{record:'kernel.a5.omitted_bound.result.loose'},how:'LOOSE reads HELD, so DSTAR is not NOT-READ on LOOSE. Taken as generated, not re-checked.'},
  {role:'rests_on',ref:{record:'kernel.a5.omitted_bound.definition.thing'},how:'what hhat_j is. Taken as generated, not re-checked.'},
  {role:'rests_on',ref:{record:'kernel.a5.omitted_bound.choice.a4a_profile'},how:'the A4a profile: L = 12, 18, 24, side 12, density 1/72, at most 20 labels with the binomial tail. Taken as generated, not re-checked.'},
  {role:'rests_on',ref:{record:'kernel.a5.omitted_bound.proof.return_bound_mono'},how:'the bound with hhat_j is at least the bound with h_j, so c(d) past the enumerated depths is an upper bound.'},
  {role:'mentions',ref:{record:'conformance.unify.rca_collective1_check.s0_2'},how:'the 1e-6 release bar the depths are read against, inherited from RCA_COLLECTIVE1_CHECK.md:20-21, chosen, not derived; for the research lead. A different bar moves the depths. Not rests_on: that record is a rule of strength open, and study.py refuses a measured fact resting on an open one; the tie is carried by the link rca_collective1_check_s0_2.led_to.dstar and by the comparison\'s clause.'}],
 wrong_if:'A replay of a4a_profile.mjs --candidate K2 at 6007cd9e finds a different first depth meeting 1e-6 at any L in {12, 18, 24}, or G-COMPLETE or G-SECOND red on a replay.',
 numbers:[
  {name:'first depth meeting 1e-6, L = 12',value:'15',unit:'depth'},
  {name:'first depth meeting 1e-6, L = 18',value:'17',unit:'depth'},
  {name:'first depth meeting 1e-6, L = 24',value:'17',unit:'depth'},
  {name:'r = 2 component at d = 15, L = 12',value:'1.0458467978354783e-7',unit:'bound (dimensionless response units)'},
  {name:'r = 2 component at d = 14, L = 12',value:'1.4836390883001129e-6',unit:'bound (dimensionless response units)'},
  {name:'r = 2 component at d = 17, L = 18',value:'1.921559131759481e-7',unit:'bound (dimensionless response units)'},
  {name:'r = 2 component at d = 16, L = 18',value:'1.4511815143455473e-6',unit:'bound (dimensionless response units)'},
  {name:'r = 2 component at d = 17, L = 24',value:'5.260917026127884e-7',unit:'bound (dimensionless response units)'},
  {name:'r = 2 component at d = 16, L = 24',value:'3.492465281295435e-6',unit:'bound (dimensionless response units)'},
  {name:'r = 2 component at d = 4 (largest), L = 24',value:'52.06254749096989',unit:'bound (dimensionless response units)'},
  {name:'upper count of amplitudes at d* for n = 19, L = 12',value:'4.2052562992388085e33',unit:'amplitudes'},
  {name:'largest relative difference, run 1 against run 2 table',value:'6.198820855362845e-16',unit:'relative'},
  {name:'largest relative difference, run 1 against the second program',value:'1.1540005033923802e-14',unit:'relative'},
  {name:'release bar',value:'0.000001',unit:'bound per component'}]});
recs.push({spec:S,type:'statement',id:P+'result.dstar_cap',author:A,held:'asserted',kind:'fact',field:'nature',found:'2026-12-19T06:39:59-06:00',
 says:'On the fixed profile tables, at every L in {12, 18, 24} and every d = 4..19, every sample with n <= d has base exactly 0 and every sample with n > d has base exactly 2 (the cap), so each row equals 144 (2 w(d) + trunc_max sum_{n<=19} prob_n + tail), w(d) the binomial weight of samples with more than d spectators, to 3.0e-15 relative on run 1\'s table, 2.9e-15 on run 2\'s and 5.4e-16 on the second program\'s. At d = 3 the samples n = 4, 5, 6 sit below the cap. So the DSTAR depth is the first d where 288 w(d) + 144 tail falls below 1e-6; the bound does no work from depth 4 on, and the read says nothing of how fast the omitted history decays.',
 about:{what:'model',name:'the A4a depth profile c(d) at L = 12, 18, 24 under amendment 3, rows d >= 4'},
 when:WHEN+' The check cap_check.mjs (845fdf2d) ran 06:39:59 -0600 at HEAD 542861cc over the three committed tables, with the weights in exact rational arithmetic.', strength:'measured',
 grounds:[
  {role:'run',ref:F(C_CAP,L+'amend3_cap_check.log'),how:'cap_check.mjs over the run 1, run 2 and second-program tables: per (L, d) the base pattern, w(d), and the relative differences; summary lines per table'},
  {role:'run',ref:F(C_CAP,'conformance/unify/a5_runs/cap_check.mjs'),how:'the check: reads the tables only, imports nothing of the profile'},
  {role:'run',ref:F(C_RUNS,L+'amend3_run1_table.jsonl'),how:'run 1 table'},
  {role:'run',ref:F(C_RUNS,L+'amend3_run2_table.jsonl'),how:'run 2 table'},
  {role:'run',ref:F(C_SEC,L+'amend3_second_table.jsonl'),how:'the blind second program\'s table'},
  {role:'rests_on',ref:{record:'kernel.a5.omitted_bound.result.closed'},how:'CLOSED reads K2, whose min(2, ...) gives the cap 2 the incomplete samples sit at. Taken as generated, not re-checked.'},
  {role:'rests_on',ref:{record:'kernel.a5.omitted_bound.definition.thing'},how:'the row c(d) 144 as the probability-weighted sum of per-sample bases; the base 0 at d >= n. Taken as generated, not re-checked.'},
  {role:'rests_on',ref:{record:'kernel.a5.omitted_bound.choice.a4a_profile'},how:'the profile regime: L = 12, 18, 24, side 12, density 1/72, at most 20 labels with the binomial tail, which sets w(d). Taken as generated, not re-checked.'},
  {role:'mentions',ref:{record:'conformance.unify.rca_collective1_check.s0_2'},how:'the 1e-6 bar in "the first d where 288 w(d) + 144 tail falls below 1e-6". Not rests_on: an open rule cannot carry a measured fact under study.py; the rows themselves do not depend on the bar.'},
  {role:'mentions',ref:{record:P+'result.dstar'},how:'the DSTAR depths this explains. Named, not relied on.'}],
 wrong_if:'At some L and some d in 4..19 a table holds a sample with n > d and base other than 2, or a row differs from 144 (2 w(d) + trunc_max sum prob + tail) by more than 1e-12 relative.',
 numbers:[
  {name:'largest relative difference of r2 from the cap row, d = 4..19, run 1 table',value:'2.956275652452573e-15',unit:'relative'},
  {name:'largest relative difference of r2 from the cap row, d = 4..19, run 2 table',value:'2.815500621383403e-15',unit:'relative'},
  {name:'largest relative difference of r2 from the cap row, d = 4..19, second program table',value:'4.892829084491676e-16',unit:'relative'},
  {name:'288 w(d) at d = 14, L = 12',value:'1.4836389353229838e-6',unit:'bound (dimensionless response units)'},
  {name:'288 w(d) at d = 15, L = 12',value:'1.0458452680641751e-7',unit:'bound (dimensionless response units)'},
  {name:'288 w(d) at d = 16, L = 18',value:'1.4497811150185603e-6',unit:'bound (dimensionless response units)'},
  {name:'288 w(d) at d = 17, L = 18',value:'1.9075551384896e-7',unit:'bound (dimensionless response units)'},
  {name:'288 w(d) at d = 16, L = 24',value:'3.4873144771415912e-6',unit:'bound (dimensionless response units)'},
  {name:'288 w(d) at d = 17, L = 24',value:'5.209408984589414e-7',unit:'bound (dimensionless response units)'},
  {name:'144 tail, L = 24',value:'5.150802425847569e-9',unit:'bound (dimensionless response units)'},
  {name:'samples below the cap at d = 3, each L',value:'3',unit:'samples (n = 4, 5, 6)'}]});
recs.push({spec:S,type:'comparison',id:P+'result.dstar.vs.stake',author:A,statement:{record:P+'result.dstar'},
 stake:{place:{repo:'CIRISAI/CIRISHolon',commit:'d8136186f04cc97e835750979fd012227ae15887',path:'conformance/unify/A5_OMITTED_BOUND_STAKE.md',at:'stake block, rule.DSTAR (lines 47-48); read under amendment 3 (83484f90), which changed the instrument and no rule'}},
 clause:'rule.DSTAR: for each L in {12, 18, 24}, the smallest depth d with c(d) (12)^2 <= 1e-6, with enumerated h_j where the guard admits and the admitted candidate\'s hhat_j elsewhere; answers NOT-READ | UNEVALUABLE-AT-d | COMPLETE-ONLY | DSTAR-d',
 expected:'none favoured', chance:{missing:'the research lead rules no chances on this lane'},
 sealed:'after',
 sealed_by:[
  {place:{repo:'CIRISAI/CIRISHolon',commit:'d8136186f04cc97e835750979fd012227ae15887',path:'conformance/unify/A5_OMITTED_BOUND_STAKE.md',at:'the freeze commit, committed alone; the rule unchanged since'}},
  {place:{repo:'CIRISAI/CIRISHolon',commit:'83484f9078b5e6d1db37a725026d87bd836c3e67',path:'conformance/unify/A5_OMITTED_BOUND_AMEND3.md',at:'section 2: the independent reader\'s recomputed first depths 15, 17, 17 seen before the instrument fix and the rerun'}}],
 runs:{planned:3,finished:2}, state:'scored',
 verdict:'DSTAR-15 at L = 12, DSTAR-17 at L = 18, DSTAR-17 at L = 24',
 effect:'found',
 why:'The stake favoured none of NOT-READ, UNEVALUABLE-AT-d, COMPLETE-ONLY, DSTAR-d, so no match. Sealed after: the rule was frozen before any read, but the first read used a defective instrument, and the corrected depths 15, 17, 17 were seen by an independent reader and recorded in amendment 3 before the fixed instrument was run; this comparison is kept apart from the first (kernel.a5.omitted_bound.result.dstar.vs.stake), which it corrects. Run 3 waits for the old box ("2 of 3"). Effect found: a depth below the complete depth 19 meets release by this bound, set past depth 3 by the cap and the binomial weight (found.a5.omitted_bound.result.dstar_cap).'});
const link=(id,from,rel,to,because)=>({spec:S,type:'link',id:P+id,author:A,from:{record:from},relation:rel,to:{record:to},because});
const NOTE=' The new records are written by the forward study from its own runs and a results document no person has reviewed; the old record is taken as generated, not re-checked.';
const L5=(id,from,rel,to,because)=>link(id,from,rel,to,because+NOTE);
recs.push(L5('link.dstar.corrects.first_dstar',P+'result.dstar','corrects','kernel.a5.omitted_bound.result.dstar','The old record says "no depth d from 1 to 18 brings the r = 2 component c(d) 144 within 1e-6 at any of L = 12, 18, 24 ... Rule DSTAR reads COMPLETE-ONLY at each L"; the new one says the component "first meets 1e-6 at d = 15 at L = 12 ... at d = 17 at L = 18 ... and at d = 17 at L = 24. Rule DSTAR reads DSTAR-15, DSTAR-17, DSTAR-17". The old read came from a profile that kept K2\'s capped bound for samples of 3 to 19 spectators at d >= n, where the stake (lines 47, 70-71, 302) makes the omitted part zero; amendment 3 (83484f90) withdrew it, fixed the instrument (6007cd9e) and gated the fix (G-COMPLETE, G-SECOND green, plants convicted).'));
recs.push(L5('link.dstar_vs_stake.corrects.first',P+'result.dstar.vs.stake','corrects','kernel.a5.omitted_bound.result.dstar.vs.stake','The old comparison\'s verdict is "COMPLETE-ONLY at L = 12, 18 and 24 (no d below the complete depth 19 meets 1e-6)", effect none, sealed before; the new one\'s is "DSTAR-15 at L = 12, DSTAR-17 at L = 18, DSTAR-17 at L = 24", effect found, sealed after, under the same rule.DSTAR. The old verdict was scored on the defective profile amendment 3 withdrew.'));
recs.push(L5('link.dstar_cap.qualifies.dstar',P+'result.dstar_cap','qualifies',P+'result.dstar','The DSTAR record says the component "first meets 1e-6 at d = 15 at L = 12 ... at d = 17 at L = 18 ... and at d = 17 at L = 24"; the cap record says "each row equals 144 (2 w(d) + trunc_max sum_{n<=19} prob_n + tail) ... so the DSTAR depth is the first d where 288 w(d) + 144 tail falls below 1e-6; the bound does no work from depth 4 on". The depths are where samples of more than d spectators become rarer than the bar; they say nothing of how fast the omitted history decays.'));
recs.push(L5('link.dstar.repeats.rca_pair_return1_s3_3',P+'result.dstar','repeats','conformance.unify.rca_pair_return1.s3_3','The old record says "At depth 1 the largest tagged-response bounds are 0.11094 for L=12, 0.12121 for L=18 and 0.12380 for L=24"; the fixed profile\'s d = 1 rows (amend3_run1_a4a_profile.log lines 10, 26, 44, ground of the new record) are 0.1109380733810278, 0.1212104793848354 and 0.12379050334364994, "meets": false, unchanged by the fix, which touches only samples with n <= d and d >= 3. Stake section 14 counts this number and papers.iv.s4_5 as one, so this link and the one to s4_5 are one agreement.'));
recs.push(L5('link.dstar.repeats.papers_iv_s4_5',P+'result.dstar','repeats','papers.iv.s4_5','The old record says "At L=24 with 192 target labels, the depth-one bound is 0.123791"; the new record\'s run gives 0.12379050334364994 at d = 1 for L = 24 (N = 192). The same number as rca_pair_return1.s3_3 (stake section 14: counted once).'));
recs.push(L5('link.dstar.supports.papers_iv_s4_6',P+'result.dstar','supports','papers.iv.s4_6','The old record says "the depth-one truncation at L=24 would not be accepted"; the new one says the component at L = 24 first meets 1e-6 "at d = 17 ... (5.260917026127884e-7; d = 16 gives 3.492465281295435e-6)", so depth one (0.1238) is not accepted under this bound either. It speaks of the bound admitted by A5, not of measured error.'));
recs.push(L5('link.rca_collective1_check_s0_2.led_to.dstar','conformance.unify.rca_collective1_check.s0_2','led_to',P+'result.dstar','The old record says "A response is released only if every component\'s truncation bound is at most 1e-6"; the new one applies that bar to the r = 2 component and reads "DSTAR-15, DSTAR-17, DSTAR-17". The bar is chosen there, not derived.'));
recs.push(L5('link.dstar_cap.qualifies.steelman_l56',P+'result.dstar_cap','qualifies','steelman.l56.larger_against_smaller','The old claim says "Causal folding, symmetric occupations and pair returns let larger systems be checked against smaller exact calculations"; the new record says each row from depth 4 on "equals 144 (2 w(d) + ...)" with every incomplete sample at the cap 2, so "the bound does no work from depth 4 on". The release below the complete depth at L = 12, 18, 24 (DSTAR-15, 17, 17) comes from the rarity of large samples, not from a pair-return bound that shrinks with depth, and the layer at d* for n = 19 has upper counts of 4.0e27 orbits; the claim is narrowed to that, not shown false.'));
recs.push(L5('link.dstar_cap.supports.rca_cluster_s0_5',P+'result.dstar_cap','supports','conformance.unify.rca_cluster.s0_5','The old record says "The truncation bound measures missing probability and extrapolation, not measured error"; the new one finds the A4a rows from depth 4 on equal to "144 (2 w(d) + trunc_max sum_{n<=19} prob_n + tail), w(d) the binomial weight of samples with more than d spectators", to 3.0e-15 relative: past depth 3 the bound is missing probability times the cap.'));
for(const r of recs) for(const n of (r.numbers||[])) n.value=dec(n.value);
for(const r of recs) writeFileSync(OUT+r.id+'.json', JSON.stringify(r,null,1)+'\n');
console.log(recs.length,'records');
