#!/usr/bin/env python3
# Writes the manual harvest of unify.partner_speed1.line_l: records/, quotes.tsv, evidence/ (commit messages).
import json, os, subprocess, hashlib, glob, sys
from decimal import Decimal
REPO='/Users/macmini/CIRISHolon-wt/gantt-evidence'
OUT='/Users/macmini/CIRISHolon-wt/study-fwd/study/forward/harvest.unify.partner_speed1.line_l'
EXP='harvest.unify.partner_speed1.line_l'
AUTHOR='CIRISHolon manual harvest, Claude Fable 5.2 subagent'
os.makedirs(OUT+'/records',exist_ok=True); os.makedirs(OUT+'/evidence',exist_ok=True)
def git(*a): return subprocess.check_output(['git','-C',REPO]+list(a))
C={ # full commits
 'stake':'b7dc0d4ca56db07fcdac723bdf920078567caead','spec':'600413223bbc6939985a9183ed1a8634ba4bfd7e',
 'ref':'d88ce0f2f62c3fea8cfd6234ba9113e484e89b98','fork':'ca95cba01c94a86a4b7236e1ebbbdcf76f7ad751',
 'host':'79c03f480814511564acb46087f13526eba6497a','run1':'e046dfc90f8d97a0c91d2391b0b9126c0d157b4e',
 'am':'cc69b4857fad91c3ee17c925f579d3166515dc09','ref2':'37ba23f57a78a52bc7610c9dd87e274cae322e8f',
 'run2':'720ed6d581dffb4ece3f2facea966fde974d6e27','rate':'9522f39c72c5879ccd97d7e15c50c781a42ac852'}
T={k:git('show','-s','--format=%cI',v).decode().strip() for k,v in C.items()}
def BR(c): return ', '.join(git('branch','-a','--contains',c,'--format=%(refname:short)').decode().split())
WITHDRAWN=['contract_seen','fault','amend1_choice']  # kept as files; each corrected by a new statement after the second reader's objections
P={'STAKE':(C['stake'],'conformance/unify/PARTNER_SPEED1_STAKE.md'),
   'SPEC':(C['spec'],'engine/kernel/SPEC_PARTNER_SPEED_L.md'),
   'AM':(C['am'],'engine/kernel/SPEC_PARTNER_SPEED_L_AMEND1.md'),
   'G1':(C['run1'],'conformance/unify/partner_speed1_runs/L_GATES_kernel_1.txt'),
   'G2':(C['run2'],'conformance/unify/partner_speed1_runs/L_GATES_kernel.txt'),
   'FO':(C['run2'],'conformance/unify/partner_speed1_runs/L_FORMS_referee.txt'),
   'RA':(C['rate'],'conformance/unify/partner_speed1_runs/L_RATE_kernel.txt'),
   'BUILD':(C['fork'],'engine/kernel/psl/build_psl.sh'),
   'PINS_RS':(C['ref'],'engine/crates/holon-kernel-ref/examples/psl_pins.rs'),
   'WASM':(C['fork'],'engine/kernel/psl/kernel_psl.wasm'),
   'HOST':(C['host'],'engine/kernel/psl/psl_gates.mjs'),
   'RATEHOST':(C['run2'],'engine/kernel/psl/psl_rate.mjs'),
   'GANTT':('14cb98da0ef44a19c50b059777783ef6872e4719','GANTT.md')}
BLOB={k:git('show',c+':'+p) for k,(c,p) in P.items()}
SHA={k:hashlib.sha256(v).hexdigest() for k,v in BLOB.items()}
# commit messages, kept as a file so that a quote of one has a file and a line
msgs=git('log','--reverse','--format=commit %H%ncommitted %cI%n%B','b7dc0d4c..unify/partner-lineL','--','engine/kernel/SPEC_PARTNER_SPEED_L.md','engine/kernel/SPEC_PARTNER_SPEED_L_AMEND1.md','engine/kernel/psl','engine/crates/holon-kernel-ref/src/psl.rs','engine/crates/holon-kernel-ref/examples/psl_pins.rs','conformance/unify/partner_speed1_runs/L_GATES_kernel_1.txt','conformance/unify/partner_speed1_runs/L_GATES_kernel.txt','conformance/unify/partner_speed1_runs/L_FORMS_referee.txt','conformance/unify/partner_speed1_runs/L_RATE_kernel.txt')
MSGP=OUT+'/evidence/line_l_commit_messages.txt'
open(MSGP,'wb').write(msgs)
MSGSHA=hashlib.sha256(msgs).hexdigest()
RECHECKSHA=hashlib.sha256(open(OUT+'/evidence/recheck_build.txt','rb').read()).hexdigest()
quotes=[]  # (record, quote, file, line)
def findline(text,q):
    for i,l in enumerate(text.split('\n'),1):
        if q in l: return i
    raise SystemExit('QUOTE NOT FOUND: '+q)
def Q(rec,key,q):
    if key=='MSG':
        n=findline(msgs.decode(),q); quotes.append((rec,q,'evidence/line_l_commit_messages.txt',n)); return n
    c,p=P[key]; n=findline(BLOB[key].decode(),q); quotes.append((rec,q,c+':'+p,n)); return n
def src(key,line,how=None):
    if key=='MSG':
        g={'role':'source','ref':{'file':{'alg':'sha-256','value':MSGSHA},'at':'study/forward/%s/evidence/line_l_commit_messages.txt line %d (git log of unify/partner-lineL, the commits\' own words)'%(EXP,line)}}
    else:
        c,p=P[key]; g={'role':'source','ref':{'place':{'repo':'CIRISAI/CIRISHolon','commit':c,'path':p,'at':'line %d'%line}}}
    if how: g['how']=how
    return g
def run(key,how='the kept log'):
    c,p=P[key]; return {'role':'run','ref':{'file':{'alg':'sha-256','value':SHA[key]},'at':'CIRISAI/CIRISHolon %s %s'%(c,p)},'how':how}
def dec(x): 
    d=Decimal(str(x)); s=format(d,'f')
    if '.' in s: s=s.rstrip('0').rstrip('.')
    return s if s not in('','-0') else '0'
def num(name,value,unit,**k):
    n={'name':name,'value':dec(value),'unit':unit}
    for a,b in k.items(): n[a]=dec(b)
    return n
recs=[]
def st(sid,kind,strength,says,about,when,found,quotes_,numbers=None,extra=None,native=None):
    rid=EXP+'.'+sid; grounds=[]
    for (key,q,*how) in quotes_:
        n=Q(rid,key,q); grounds.append(src(key,n,('the report says: '+q) if not how else how[0]))
    for e in (extra or []): grounds.append(e)
    r={'spec':'ciris/study/0','type':'statement','id':rid,'author':AUTHOR,'held':'reported','kind':kind,'field':'nature','found':found,'harvested':'2026-12-18','says':says,'about':about,'when':when}
    if strength: r['strength']=strength
    r['grounds']=grounds
    if numbers: r['numbers']=numbers
    if native: r['native']={'id':native}
    recs.append(r); return rid
NR=' Not reviewed: no review of line L\'s contract, amendment or runs is on record in the sources read (branch unify/partner-lineL, local, unpushed).'
W1='The first run, 2026-12-18T21:36Z, under the contract as committed (SPEC_PARTNER_SPEED_L at 60041322, no amendment in force): kernel_psl.wasm 0732b654 (ca95cba0), host psl_gates.mjs and pins_psl.json at 79c03f48, the referee\'s atan2 being bk_trig::atan2_k; form F3 at lambda = 1; node v26.3.0, nice 19, one thread, on the processor (the frozen stake places line L on the card).'+NR
W2='The rerun, 2026-12-18T21:38Z, under SPEC_PARTNER_SPEED_L amendment 1 (cc69b485), written after the first run was seen: the same kernel_psl.wasm 0732b654, host psl_gates.mjs at 79c03f48, pins_psl.json written again at 37ba23f5 with the referee\'s atan2 now beat2::atan2_k; form F3 at lambda = 1; node v26.3.0, nice 19, one thread, on the processor (the frozen stake places line L on the card).'+NR
INS={'what':'instrument','name':'tier PSL, kernel_psl.wasm 0732b654, line L\'s fork of HAND-8\'s F3 light tier'}
REFE={'what':'instrument','name':'holon_kernel_ref::psl, the bit referee of tier PSL'}
RECD={'what':'record','name':'PARTNER-SPEED-1 line L on branch unify/partner-lineL'}
# ---- the contract
st('contract_seen','fact','measured',
 'The contract says that when it was written no value of the selectron point on any kernel, of S^sel, or of any zone integral of line L had been seen. It lists as seen the stake with its amendments and reviews, the derivations\' host records (G-K0 residual 0 with P-K0 3.3, G-CHARGE c = 3 to 4e-15, G-WARD 2.3e-7 at 600 checks with P-WARD 2.7, G-SYM, G-W9), HAND8_AMEND2\'s survey, line E\'s tier and read, and the base kernel\'s call rate.',
 RECD,'SPEC_PARTNER_SPEED_L.md as committed alone at 60041322 (2026-12-18T15:21:27-06:00), before the referee, the kernel text or a host. The identities the three physics gates check had already been read by the derivations\' hosts, so the gates\' expected outcomes were not blind; the kernel\'s own values were not on record.'+NR,
 T['spec'],[('SPEC','value of the selectron point on any kernel, of `S^sel`, or of any zone integral of line L.'),('SPEC','(`partner_scale/PARTNER_LINK_*.txt`: G-K0 residual `0`, P-K0 `3.3`; G-CHARGE `c = 3` to `4e-15`; G-WARD `2.3e-7` at 600')],
 [num('host G-WARD, seen before','2.3e-7','entry'),num('host G-WARD checks','600','checks'),num('host P-K0, seen before','3.3','residual'),num('host P-WARD, seen before','2.7','entry'),num('host G-CHARGE, c against 3','4e-15','charge')],native='SPEC_PARTNER_SPEED_L, What has been seen')
st('no_read','fact','measured',
 'No staked read of line L is taken under the contract: it fixes the instrument\'s text, the order of its operations and the point sets its gates read, and adds no gate, bar, plant or branch to the stake.',
 RECD,'SPEC_PARTNER_SPEED_L.md at 60041322, and the branch as it stands at its tip 9522f39c (2026-12-18T15:40:15-06:00): the L_*.txt records hold two gate runs, a beside check of closed forms and a rate, and no value of delta_gamma^phi, S^sel or d_tot. Searched: git log --all for engine/kernel/psl, SPEC_PARTNER_SPEED_L* and partner_speed1_runs/L_*; every commit that holds them is on unify/partner-lineL alone.'+NR,
 T['rate'],[('SPEC','and the point sets its gates read. No staked read is taken under it.')],native='SPEC_PARTNER_SPEED_L, head')
st('venue','fact','measured',
 'The contract says the stake places line L on the card, that this machine has no card, and that a read of line L here runs on the processor path, kernel_psl.wasm on two threads, a path that is the research lead\'s to order by an amendment.',
 RECD,'SPEC_PARTNER_SPEED_L.md section 7 at 60041322. The four gates of section 4 were nevertheless run on the processor, as section 4 says they are. No amendment of PARTNER-SPEED-1\'s stake that orders line L\'s read on the processor path is on the branch (amendments 1 to 4 concern line E and beside lines).'+NR,
 T['spec'],[('SPEC','The stake places line L on the card (stake, the gates\' table and line D). This machine has no card. A read of line L'),('SPEC','here runs on the processor path, `kernel_psl.wasm` on two threads; that path is the lead\'s to order by an amendment.'),('STAKE','fires. Line E is read on the processor; lines L and D wait for the card and the lead\'s word.')],native='SPEC_PARTNER_SPEED_L section 7')
st('owed_read','question','open',
 'Owed: the research lead\'s amendment that orders line L\'s read on the processor path, the read of line L itself (delta_gamma^phi), and with it line D, d_tot = d_H8 + delta_gamma^phi - delta_f^Y.',
 RECD,'As of the branch tip 9522f39c on 2026-12-18. The stake\'s line D reads NOT READ while line L is unread. GANTT.md row B3 (14cb98da, e837e1a9) says the same: owed are the amendment for the processor path, the read and d_tot, and "Next: freeze the amendment, read line L, form d_tot". Not found yet: any ruling of the research lead on line L; searched the contract, its amendment, the nine commit messages, PARTNER_SPEED1_AMEND1 to 4 and GANTT.md.',
 T['rate'],[('SPEC','here runs on the processor path, `kernel_psl.wasm` on two threads; that path is the lead\'s to order by an amendment.'),('STAKE','- **Line D.** `d_tot = d_H8 + delta_gamma^phi - delta_f^Y`, in order: NOT READ (a gate red, a plant not caught, `d_H8` or')],
 extra=[{'role':'mentions','ref':{'place':{'repo':'CIRISAI/CIRISHolon','commit':'14cb98da0ef44a19c50b059777783ef6872e4719','path':'GANTT.md','at':'line 156, row B3'}},'how':'owed are the same amendment for the processor path, its read and `d_tot`'}],native='SPEC_PARTNER_SPEED_L section 7; stake, line D')
st('owed_gates','question','open',
 'Which run takes the frozen stake\'s other line L gates on tier PSL\'s kernel: G-W9, G-SYM, G-Z0, G-Z1, G-Z8, G-ORIGIN, G-LONG, G-MASSLESS and G-Z3, each with its plant? The contract\'s section 4 runs four of the stake\'s thirteen (G-BIT, G-K0, G-CHARGE, G-WARD), and the stake says a red gate means no staked read.',
 RECD,'As of the branch tip 9522f39c. Not found yet: a kernel-tier record of the nine other gates. Searched: conformance/unify/partner_speed1_runs/L_*.txt and git log --all for engine/kernel/psl. The contract lists host records of G-SYM and G-W9 as seen (partner_scale/TIME_LINKS_40.txt); those are the derivations\' hosts, not the kernel tier. The report itself does not say these nine are owed; that they are unrun on this tier is read from what the branch holds.',
 T['rate'],[('STAKE','## Gates (a red gate means no staked read; each plant nonzero in its gate\'s observable)'),('SPEC','## 4. Gates on the kernel, and their plants')],native='stake, Gates, Light (line L)')
# ---- the fork
st('fork_digest','fact','measured',
 'The committed kernel fork of tier PSL, kernel_psl.wasm, has sha256 0732b654c678851bddff26b91c34c3cfac0b0be91421d6afbe9996dc6107df91 and is 144,141 bytes; both gate runs name this digest, and the blob is unchanged from ca95cba0 to the branch tip.',
 INS,'Commit ca95cba0 (2026-12-18T15:35:06-06:00). The digest and size were read again from git for this record (git cat-file) and agree; the build was not made again.'+NR,
 T['fork'],[('MSG','kernel_psl.wasm sha256 0732b654c678851bddff26b91c34c3cfac0b0be91421d6afbe9996dc6107df91, tier PSL'),('G1','tier PSL gates, first run: kernel_psl.wasm 0732b654 (ca95cba0)')],
 [num('size','144141','bytes')],extra=[{'role':'source','ref':{'file':{'alg':'sha-256','value':SHA['WASM']},'at':'CIRISAI/CIRISHolon %s engine/kernel/psl/kernel_psl.wasm'%C['fork']},'how':'the kernel itself, its digest taken from the git blob'}],native='kernel_psl.wasm')
st('fork_sections','fact','measured',
 'The commit that holds the fork says the base, rebuilt by wat2wasm 1.0.41 from 2ecae604, equalled kernel_h8.wasm 91e5f2a6 in every non-custom section, and that the fork keeps the base\'s 341 function bodies byte-equal and its data equal while extending types 76 to 84, globals 233 to 240 and exports 118 to 126.',
 INS,'As the commit message of ca95cba0 says; build_psl.sh makes these checks through psl_sections.mjs and stops on a mismatch. Not found yet: a kept build log; searched conformance/unify/partner_speed1_runs and engine/kernel/psl on the branch. The contract says this machine had wat2wasm and no wasm-tools, so the base\'s digest itself was not reproduced, only its non-custom sections. The build was not made again for this record.'+NR,
 T['fork'],[('MSG','forms the fork (psl/00_memory.wat, 502 pages; psl/f0_psl.wat) keeps the base\'s 341 function bodies byte-equal'.replace('forms the fork','the fork') if False else 'keeps the base\'s 341 function bodies byte-equal, its data equal, and extends types 76 -> 84, globals 233 -> 240, exports 118 -> 126'),('BUILD','node "$HERE/psl_sections.mjs" fork "$TMP/fork.wasm" "$TMP/base.wasm" 502','the build\'s check of the fork against the rebuilt base')],
 [num('base function bodies kept byte-equal','341','bodies'),num('types in the fork','84','types'),num('types in the base','76','types'),num('globals in the fork','240','globals'),num('globals in the base','233','globals'),num('exports in the fork','126','exports'),num('exports in the base','118','exports')],native='build_psl.sh')
# ---- the referee, beside
WF='Beside, deciding nothing (no gate): examples/psl_pins.rs "forms" in std\'s arithmetic, the referee at 37ba23f5 (after amendment 1, which touches psl_pencil only); 100 zone modes times q = 0.3, 0.05, 0.01 along e_0, form F3, lambda = 1. The measure is the worst |diff| / (1 + |I|).'+NR
st('forms_phi','fact','measured',
 'The referee\'s closed form of I^sel_phi (the pair form in c and sn) agrees with the stake\'s item-4 formula, -18 [cot w - (1/2) sum cot((w + w\')/2)], to 7.992e-15 relative at worst, the largest |I| being 2.969.',
 REFE,WF,T['run2'],[('FO','I^sel_phi (pair form, c/sn) against -18 [cot w - (1/2) sum cot((w + w\')/2)], w = atan2(sn, c): worst |diff| / (1 + |I|) 7.992e-15 (largest |I| 2.969e0)')],
 [num('worst |diff| / (1 + |I|)','7.992e-15','relative'),num('largest |I|','2.969','integrand'),num('zone modes','100','modes')],extra=[run('FO')],native='L_FORMS_referee, I^sel_phi')
st('forms_a','fact','measured',
 'The referee\'s closed forms of I^sel_A (fp and dd) agree with partner_link\'s f\'(kappa) tr K2 + sum (1/2) f\'[kappa, kappa_g] hs, kappa taken from K0, to 2.249e-13 relative at worst, the largest |I| being 18.59.',
 REFE,WF,T['run2'],[('FO','I^sel_A (fp, dd closed forms) against partner_link\'s f\'(kappa) tr K2 + sum (1/2) f\'[kappa, kappa_g] hs, kappa from K0: worst |diff| / (1 + |I|) 2.249e-13 (largest |I| 1.859e1)')],
 [num('worst |diff| / (1 + |I|)','2.249e-13','relative'),num('largest |I|','18.59','integrand'),num('zone modes','100','modes')],extra=[run('FO')],native='L_FORMS_referee, I^sel_A')
# ---- gates, both runs
def gates(tag,key,W,found,first):
    sfx='_first' if first else '_amended'
    lab='On the first run' if first else 'On the rerun under amendment 1'
    ctl=lambda p:[{'role':'control','ref':{'record':EXP+'.'+p+sfx}},run(key)]
    if first:
        st('gbit'+sfx,'fact','measured',
         'On the first run G-BIT read RED: 50 of 24,250 f64 words differed from the referee\'s pins (point 7,680, variants 5,120, matrices 11,200, pencil 250). No call the referee accepts was refused, and the refusal rule held at 12 of 12, each refused with zero output.',
         INS,W,found,[(key,'G-BIT: 24250 f64 words against the referee\'s pins (point 7680, variants 5120, mats 11200, pencil 250), 50 differ; 0 calls refused that the referee accepts; refusal rule 12 of 12 refused with zero output (count 12); RED')],
         [num('words differing','50','words',out_of='24250'),num('refusals that held','12','calls',out_of='12'),num('calls refused that the referee accepts','0','calls')],extra=ctl('pbit'),native='G-BIT, first run')
        st('gbit_first_where','fact','measured',
         'Each of the 50 differing words of the first run is word 1, theta_-, of one of the 50 pencil pins, the kernel\'s value being the negative of the pin\'s (pin 0: kernel -1.608273321503965, pin 1.608273321503965). The point\'s 7,680 words, the variants\' 5,120 and the matrices\' 11,200 were equal.',
         INS,W,found,[(key,'G-BIT\'s 50 words, listed: every one is word 1 (theta_-) of the 50 pencil pins; the kernel\'s theta_- is the negative of the pin\'s (pen 0: kernel -1.608273321503965, pin 1.608273321503965).')],
         [num('pencil pins differing in theta_-','50','pins',out_of='50'),num('point words differing','0','words',out_of='7680'),num('variant words differing','0','words',out_of='5120'),num('matrix words differing','0','words',out_of='11200'),num('kernel theta_- at pin 0','-1.608273321503965','rad'),num('pin theta_- at pin 0','1.608273321503965','rad')],extra=[run(key),{'role':'rests_on','ref':{'record':EXP+'.gbit_first'}}],native='G-BIT, first run, the 50 words')
    else:
        st('gbit'+sfx,'fact','measured',
         'On the rerun under amendment 1 G-BIT read GREEN: 0 of 24,250 f64 words differed from the referee\'s pins as written again (point 7,680, variants 5,120, matrices 11,200, pencil 250). No call the referee accepts was refused, and the refusal rule held at 12 of 12.',
         INS,W,found,[(key,'G-BIT: 24250 f64 words against the referee\'s pins (point 7680, variants 5120, mats 11200, pencil 250), 0 differ; 0 calls refused that the referee accepts; refusal rule 12 of 12 refused with zero output (count 12); GREEN')],
         [num('words differing','0','words',out_of='24250'),num('refusals that held','12','calls',out_of='12'),num('calls refused that the referee accepts','0','calls')],extra=ctl('pbit'),native='G-BIT under amendment 1')
    st('pbit'+sfx,'fact','measured',lab+' the plant P-BIT (the referee\'s pins with one ulp in K_b) convicted: 299 of 1,280 words differed.',
       INS,W,found,[(key,'P-BIT (the referee\'s pins with one ulp in K_b): 299 of 1280 words differ; convicts true')],[num('words differing under the plant','299','words',out_of='1280')],extra=[run(key)],native='P-BIT')
    st('gk0'+sfx,'fact','measured',lab+' G-K0 read GREEN: K0 = kappa 1 at 500 points (field 1, q = (0.1, 0, 0)) with worst residual 4.441e-16, and kappa = 2 c to 4.441e-16, against the bar 1e-13.',
       INS,W,found,[(key,'G-K0: K0 = kappa 1 at 500 points (field 1, q = (0.1, 0, 0)), worst residual 4.441e-16 (kappa = 2 c: 4.441e-16) against 1e-13: GREEN')],
       [num('worst residual','4.441e-16','residual'),num('worst |Re K0_00 - 2 c|','4.441e-16','residual'),num('bar','1e-13','residual'),num('points','500','points')],extra=ctl('pk0'),native='G-K0')
    st('pk0'+sfx,'fact','measured',lab+' the plant P-K0 (the Hermitian part dropped) convicted: worst residual 1.671 against the bar 1e-13.',
       INS,W,found,[(key,'P-K0 (the Hermitian part dropped): worst 1.671e+0; convicts true')],[num('worst residual under the plant','1.671','residual'),num('bar','1e-13','residual')],extra=[run(key)],native='P-K0')
    st('gcharge'+sfx,'fact','measured',lab+' G-CHARGE read GREEN: the pencil\'s zeros lay at +-omega + 3 phi at 500 points, worst 4.441e-16 against the bar 1e-12, omega from the host\'s own beat walk.',
       INS,W,found,[(key,'G-CHARGE: the pencil\'s zeros at +-omega + 3 phi at 500 points, worst 4.441e-16 against 1e-12: GREEN')],
       [num('worst difference','4.441e-16','rad'),num('bar','1e-12','rad'),num('points','500','points')],extra=ctl('pcharge'),native='G-CHARGE')
    st('pcharge'+sfx,'fact','measured',lab+' the plant P-CHARGE (the time link with c = 1) convicted: worst 0.4999 against the bar 1e-12.',
       INS,W,found,[(key,'P-CHARGE (the time link c = 1): worst 4.999e-1; convicts true')],[num('worst difference under the plant','0.4999','rad'),num('bar','1e-12','rad')],extra=[run(key)],native='P-CHARGE')
    st('gward'+sfx,'fact','measured',lab+' G-WARD read GREEN: K1 = -d kappa 1 and K2 = d^2 kappa 1 at q = 0 over 200 points and 3 axes (1,200 checks), worst 1.430e-7 against the bar 1e-6.',
       INS,W,found,[(key,'G-WARD: K1 = -d kappa 1 and K2 = d^2 kappa 1 at q = 0, 200 points x 3 axes (1200 checks), worst 1.430e-7 against 1e-6: GREEN')],
       [num('worst entry','1.430e-7','entry'),num('bar','1e-6','entry'),num('checks','1200','checks')],extra=ctl('pward'),native='G-WARD')
    st('pward'+sfx,'fact','measured',lab+' the plant P-WARD (the mass undressed, HAND-5\'s P-W2) convicted: worst 3.351 against the bar 1e-6.',
       INS,W,found,[(key,'P-WARD (the mass undressed, HAND-5\'s P-W2): worst 3.351e+0; convicts true')],[num('worst entry under the plant','3.351','entry'),num('bar','1e-6','entry')],extra=[run(key)],native='P-WARD')
gates('first','G1',W1,T['run1'],True)
st('cw_beside','fact','measured','Beside G-CHARGE and deciding nothing, the first run read W0^dagger OUT_0 = -i c_w 1 at 100 points (field 0, q = 0), worst 4.136e-15, with c_w between 2.999999999999996 and 3.000000000000004; the rerun under amendment 1 prints the same line.',
   INS,W1+' The contract asks |c_w - 3| and every off-diagonal entry at most 1e-12, beside, as the source of the 3.',T['run1'],[('G1','beside: W0^dagger OUT_0 = -i c_w 1 at 100 points (field 0, q = 0), worst 4.136e-15; c_w in [2.999999999999996, 3.000000000000004]'),('G2','beside: W0^dagger OUT_0 = -i c_w 1 at 100 points (field 0, q = 0), worst 4.136e-15; c_w in [2.999999999999996, 3.000000000000004]')],
   [num('worst','4.136e-15','entry'),num('c_w','3','charge',low='2.999999999999996',high='3.000000000000004'),num('points','100','points')],extra=[run('G1'),run('G2')],native='G-CHARGE, beside')
gates('amended','G2',W2,T['run2'],False)
# ---- the amendment
st('fault','conclusion','measured',
 'Amendment 1 concludes that the first run\'s red G-BIT was the referee\'s fault and not the kernel\'s: the contract named bk_trig::atan2_k, which is fdlibm on y >= +0 only and returns the upper half plane\'s angle for y < 0, while the kernel\'s $h1_atan2 is fdlibm\'s e_atan2.c on the whole plane; Im zeta_- is negative at every pencil pin, so the referee\'s theta_- took the wrong sign.',
 {'what':'instrument','name':'the referee\'s atan2 in psl_pencil (SPEC_PARTNER_SPEED_L section 3)'},
 'SPEC_PARTNER_SPEED_L_AMEND1.md at cc69b485 (2026-12-18T15:36:44-06:00), written after the first run was seen. What bears on it: G-CHARGE on the first run read the kernel\'s theta_- against the host\'s own -omega + 3 phi to 4.441e-16, and on the rerun, with the referee\'s atan2 alone changed, 0 of 24,250 words differed. The amendment names no author and no reviewer.'+NR,
 T['am'],[('AM','upper half plane\'s angle for `y < 0`. `Im zeta_- = (cx (-sn)) + (sx c)` is negative at every pencil pin, so the'),('AM','referee\'s `theta_-` took the wrong sign; the kernel\'s is the whole plane\'s, as G-CHARGE read it against the host\'s')],
 extra=[{'role':'rests_on','ref':{'record':EXP+'.gbit_first_where'}},{'role':'rests_on','ref':{'record':EXP+'.gcharge_first'}},{'role':'rests_on','ref':{'record':EXP+'.gbit_amended'}}],native='SPEC_PARTNER_SPEED_L amendment 1, The fault')
st('amend1_choice','choice',None,
 'Amendment 1 sets the referee\'s atan2 to beat2::atan2_k, fdlibm\'s e_atan2.c on the whole plane with coarse::atan; the pins are written again and every gate of section 4 is run again on the same kernel. It says it changes no kernel byte, gate, bar, plant or point set.',
 {'what':'method','name':'SPEC_PARTNER_SPEED_L section 3, the referee\'s atan2'},
 'SPEC_PARTNER_SPEED_L_AMEND1.md at cc69b485, 2026-12-18T15:36:44-06:00. Who ruled: not found yet. The amendment and its commit message name no one who ordered it and do not cite the research lead\'s word; GANTT.md row B3 calls it "a referee amendment written after that look" and gives "freeze the amendment" as next. Searched: the amendment, the nine commit messages of the branch, GANTT.md at 14cb98da and e837e1a9. It is recorded here as the choice of the session that wrote it, not as a ruling of the research lead.'+NR,
 T['am'],[('AM','Section 3: the referee\'s atan2 is `beat2::atan2_k`, fdlibm\'s `e_atan2.c` on the whole plane (the quadrant word, the'),('AM','Amends `SPEC_PARTNER_SPEED_L.md` (`60041322`) section 3. Committed alone, before the rerun. It changes no kernel byte,')],
 extra=[{'role':'rests_on','ref':{'record':EXP+'.fault'}},{'role':'mentions','ref':{'place':{'repo':'CIRISAI/CIRISHolon','commit':'14cb98da0ef44a19c50b059777783ef6872e4719','path':'GANTT.md','at':'line 156, row B3'}},'how':'line L\'s G-BIT was red on its first run and is green under a referee amendment written after that look'}],native='SPEC_PARTNER_SPEED_L amendment 1')
st('amend1_order','fact','measured',
 'Amendment 1 was committed alone, after the first gate run was on record and before the referee\'s change, the rewritten pins and the rerun; it lists the first run\'s result for every gate as seen.',
 RECD,'Git history of unify/partner-lineL, read for this record: the first run\'s log e046dfc9 at 15:36:31-06:00, the amendment cc69b485 at 15:36:44 (its parent is e046dfc9, one file), the referee and pins 37ba23f5 at 15:37:15, the rerun\'s log 720ed6d5 at 15:38:13. Commit times are when each was put on record; the nine commits of line L fall within 19 minutes.'+NR,
 T['am'],[('AM','Amends `SPEC_PARTNER_SPEED_L.md` (`60041322`) section 3. Committed alone, before the rerun. It changes no kernel byte,'),('AM','The first run of the gates (`conformance/unify/partner_speed1_runs/L_GATES_kernel_1.txt`, `e046dfc9`; kernel')],
 [num('seconds from the first run\'s commit to the amendment\'s','13','s')],native='SPEC_PARTNER_SPEED_L amendment 1, order')
st('pins_rewritten','fact','measured',
 'Under amendment 1 the referee\'s psl_pencil takes theta_+- by beat2::atan2_k and pins_psl.json was written again: the 50 pencil entries changed and the other 380 are byte-equal.',
 REFE,'Commit 37ba23f5 (2026-12-18T15:37:15-06:00), as its message says. Checked for this record by comparing the two committed pins files: 50 of 430 entries differ, all pencil entries, each in word 1 (theta_-) alone; the 20 P-BIT pins are unchanged. The pin writer was not run again.'+NR,
 T['ref2'],[('MSG','pins_psl.json written again, the 50 pencil entries changed and the other 380 byte-equal')],
 [num('pencil entries changed','50','entries',out_of='50'),num('other entries changed','0','entries',out_of='380')],native='pins_psl.json at 37ba23f5')
# ---- the count and the rate
st('count','fact','measured',
 'On HAND8_AMEND2\'s layout line L\'s read counts 233,247,744 kernel calls in HAND-6\'s form (the step-halved line at 24 calls a point) or 270,406,656 in the driver\'s form (52 a point everywhere), over 5,200,128 points, against 3,627,160,576 on HAND-6\'s layout at N = 288.',
 INS,'A count, not a run: F3\'s read at N = 128 with the ball (2,539,520 points), the checks at N\' = 96, N\'\' = 64 and the ball at three quarters (1,333,504), the step-halved line at N\' = 96 and the ball (1,327,104); 52 calls a point, 13 scalar and 39 link. The same totals stand in the contract\'s section 5 (60041322), before the rate was run.'+NR,
 T['rate'],[('RA','233,247,744 calls with the step-halved line at 24 a point (58,311,936 scalar, 174,935,808 link), 270,406,656 at 52 (67,601,664 scalar, 202,804,992 link). HAND-6\'s layout at N = 288: 3,627,160,576.'),('SPEC','| in all | `5,200,128` | `233,247,744` (HAND-6\'s form); `270,406,656` (the driver\'s) |')],
 [num('calls, HAND-6\'s form','233247744','calls'),num('calls, the driver\'s form','270406656','calls'),num('points','5200128','points'),num('calls on HAND-6\'s layout at N = 288','3627160576','calls'),num('calls a point','52','calls')],extra=[run('RA')],native='SPEC_PARTNER_SPEED_L section 5')
WR='kernel_psl.wasm 0732b654, host psl_rate.mjs at 720ed6d5, node v26.3.0, nice 19, Apple M4 with 10 cores (4 performance, 6 efficiency), 2026-12-18 15:38 to 15:39 local; the machine was shared, load average 59 to 62 from other sessions\' jobs during every run; 10,000 modes a worker (half the zone at N = 128, half the ball), 52 calls a mode; two runs.'+NR
st('rate_loaded','fact','measured',
 'Tier PSL\'s processor rate, measured under load 59 to 62: one worker made 32,782 and 33,420 calls a second on the two runs, and two workers at once 66,947 and 62,810 calls a second in all; a link call took 38.8 to 41.7 microseconds and a scalar call 2.3 to 3.1.',
 INS,WR,T['rate'],[('RA','1 worker at once: 520000 calls in 15.86 s, 32782 calls/s in all; a worker\'s scalar call 2.39 us (417721/s), link call 39.86 us (25088/s); load 62.28'),('RA','2 workers at once: 1040000 calls in 15.53 s, 66947 calls/s in all; a worker\'s scalar call 2.45 us (408150/s), link call 38.88 us (25721/s); load 60.75'),('RA','1 worker at once: 520000 calls in 15.56 s, 33420 calls/s in all; a worker\'s scalar call 3.11 us (321706/s), link call 38.84 us (25748/s); load 58.81'),('RA','2 workers at once: 1040000 calls in 16.56 s, 62810 calls/s in all; a worker\'s scalar call 2.32 us (430915/s), link call 41.67 us (24000/s); load 58.79')],
 [num('one worker, run 1','32782','calls/s'),num('one worker, run 2','33420','calls/s'),num('two workers in all, run 1','66947','calls/s'),num('two workers in all, run 2','62810','calls/s'),num('load average','60','load',low='58.79',high='62.28')],extra=[run('RA')],native='L_RATE_kernel, runs 1 and 2')
st('wall_time','conclusion','open',
 'At the rates measured under load, the rate record puts line L\'s count on this Mac\'s two threads at 58 to 62 minutes for 233,247,744 calls and 67 to 72 minutes for 270,406,656.',
 INS,'An extrapolation from two 16-second runs to the whole count; the read itself was not run. '+WR,T['rate'],[('RA','The wall time on this Mac at the measured rates, two threads: 58 to 62 min (233,247,744 calls), 67 to 72 min (270,406,656). At the calibration\'s one-worker rates (a core to itself for 0.28 s): 26 min and 31 min on two such cores.')],
 [num('wall time, HAND-6\'s form, two threads','60','min',low='58',high='62'),num('wall time, the driver\'s form, two threads','70','min',low='67',high='72')],extra=[run('RA'),{'role':'rests_on','ref':{'record':EXP+'.rate_loaded'}},{'role':'rests_on','ref':{'record':EXP+'.count'}}],native='L_RATE_kernel, the wall time')
st('wall_time_calibration','conclusion','open',
 'At the calibration\'s one-worker rate, a core to itself for 0.28 seconds (73,656 calls a second, a link call 17.69 microseconds), the rate record puts the count at 26 minutes and 31 minutes on two such cores.',
 INS,'An extrapolation from a 0.28-second calibration of 20,800 calls on one worker; with two workers at once the calibration\'s link call was 28.87 microseconds. The read itself was not run. '+WR,T['rate'],[('RA','1 worker: 20800 calls in 0.28 s, 73656 calls/s; scalar call 1.19 us (840134/s), link call 17.69 us (56517/s)'),('RA','The wall time on this Mac at the measured rates, two threads: 58 to 62 min (233,247,744 calls), 67 to 72 min (270,406,656). At the calibration\'s one-worker rates (a core to itself for 0.28 s): 26 min and 31 min on two such cores.')],
 [num('calibration rate, one worker','73656','calls/s'),num('wall time, HAND-6\'s form','26','min'),num('wall time, the driver\'s form','31','min'),num('calibration length','0.28','s')],extra=[run('RA')],native='L_RATE_kernel, calibration')
# ---- written after the second reader's objections (2026-12-18); the three statements they correct are kept as files
st('contract_seen_list','fact','measured',
 'The contract lists as seen when it was written: the stake with its amendments and reviews; the derivations\' items 4, 4b and 5 and their hosts\' records (G-K0 residual 0, P-K0 3.3, G-CHARGE c = 3 to 4e-15, G-WARD 2.3e-7 at 600 checks, P-WARD 2.7, G-SYM, G-W9); HAND8_AMEND2\'s survey; line E\'s tier PS and its read; the base kernel\'s word point rate on this processor; and the base rebuilt by wat2wasm. It says no value of the selectron point on any kernel, of S^sel, or of any zone integral of line L had been seen.',
 RECD,'SPEC_PARTNER_SPEED_L.md, "What has been seen", lines 10 to 15, as committed alone at 60041322 (2026-12-18T15:21:27-06:00), before the referee, the kernel text or a host. The identities the three physics gates check had already been read by the derivations\' hosts, so those gates\' expected outcomes were not blind; the kernel\'s own values were not on record. The base kernel\'s rate and the base\'s rebuild each have a record of their own.'+NR,
 T['spec'],[('SPEC','The stake, its amendments and reviews; the derivations\' items 4, 4b and 5 and their hosts\' records'),('SPEC','(`partner_scale/PARTNER_LINK_*.txt`: G-K0 residual `0`, P-K0 `3.3`; G-CHARGE `c = 3` to `4e-15`; G-WARD `2.3e-7` at 600'),('SPEC','checks, P-WARD `2.7`; `TIME_LINKS_40.txt`: G-SYM, G-W9); HAND8_AMEND2\'s survey; line E\'s tier PS and its read. On this'),('SPEC','`2.8e5` calls a second for the scalar, `6.7e4` to `7.2e4` for a link. The base rebuilt by `wat2wasm` (section 0). No'),('SPEC','value of the selectron point on any kernel, of `S^sel`, or of any zone integral of line L.')],
 [num('host G-K0 residual, seen before','0','residual'),num('host P-K0, seen before','3.3','residual'),num('host G-CHARGE, c against 3','4e-15','charge'),num('host G-WARD, seen before','2.3e-7','entry'),num('host G-WARD checks','600','checks'),num('host P-WARD, seen before','2.7','entry')],native='SPEC_PARTNER_SPEED_L, What has been seen')
st('contract_base_rate','fact','measured',
 'The contract gives, as seen before it was written, the base kernel\'s word point rate on this processor: 1.4e5 to 2.8e5 calls a second for the scalar and 6.7e4 to 7.2e4 for a link.',
 {'what':'instrument','name':'kernel_h8.wasm 91e5f2a6, HAND-8\'s F3 light tier, the base of line L\'s fork'},
 'As SPEC_PARTNER_SPEED_L.md lines 12 to 14 give it (60041322): kernel_h8.wasm, form 3, lambda = 1, one thread, nice 19, on this processor. It is the base kernel\'s rate, not the fork\'s. Not found yet: a kept log of this measurement; searched conformance/ and engine/kernel on unify/partner-lineL for the four values, which stand in the contract alone.'+NR,
 T['spec'],[('SPEC','processor, the base kernel\'s word point (`kernel_h8.wasm`, form 3, `lambda = 1`, one thread, `nice 19`): `1.4e5` to'),('SPEC','`2.8e5` calls a second for the scalar, `6.7e4` to `7.2e4` for a link. The base rebuilt by `wat2wasm` (section 0). No')],
 [num('scalar calls a second','210000','calls/s',low='140000',high='280000'),num('link calls a second','69500','calls/s',low='67000',high='72000'),num('threads','1','threads'),num('lambda','1','coupling')],native='SPEC_PARTNER_SPEED_L, What has been seen, the base kernel\'s word point')
st('contract_base_rebuilt','fact','measured',
 'The contract lists the base rebuilt by wat2wasm, its section 0, among what had been seen before it was written; its commit message says the fork is rebuilt by wat2wasm with every non-custom section of the base byte-equal.',
 RECD,'SPEC_PARTNER_SPEED_L.md line 14 and the commit message of 60041322 (2026-12-18T15:21:27-06:00). So the outcome of section 0\'s rule for the base was known when the rule was written. The fork did not yet exist on record: the contract says it was committed before the kernel text, and psl/f0_psl.wat is first on record at ca95cba0. Not found yet: a record of that earlier rebuild; searched conformance/unify/partner_speed1_runs and engine/kernel/psl on the branch.'+NR,
 T['spec'],[('SPEC','`2.8e5` calls a second for the scalar, `6.7e4` to `7.2e4` for a link. The base rebuilt by `wat2wasm` (section 0). No'),('MSG','rebuilt by wat2wasm with every non-custom section of the base byte-equal')],native='SPEC_PARTNER_SPEED_L, What has been seen, the base rebuilt')
st('base_sections','fact','measured',
 'The commit that holds the fork says build_psl.sh rebuilt the base\'s fragments from 2ecae604 with wat2wasm 1.0.41 and checked every non-custom section equal to kernel_h8.wasm\'s: type 602 bytes, function 343, memory 6, global 1982, export 1398, code 58447, data 78531.',
 INS,'As the commit message of ca95cba0 says (2026-12-18T15:35:06-06:00); build_psl.sh checks kernel_h8.wasm\'s sha256 91e5f2a6 at 2ecae604 and makes the comparison through psl_sections.mjs, stopping on a mismatch. wasm-tools, which built the certified base, writes one custom section more, name, so the base\'s digest itself is not reproduced. Not found yet: a kept build log; searched conformance/unify/partner_speed1_runs and engine/kernel/psl on the branch.'+NR,
 T['fork'],[('MSG','rebuilds them with wat2wasm 1.0.41, and checks every non-custom section equal to kernel_h8.wasm\'s (type 602 B, function 343, memory 6, global 1982, export 1398, code 58447, data 78531'),('BUILD','node "$HERE/psl_sections.mjs" base "$TMP/base.wasm" "$B/kernel_h8.wasm"','the build\'s check of the rebuilt base against kernel_h8.wasm')],
 [num('type section','602','bytes'),num('function section','343','bytes'),num('memory section','6','bytes'),num('global section','1982','bytes'),num('export section','1398','bytes'),num('code section','58447','bytes'),num('data section','78531','bytes')],native='build_psl.sh, the base')
st('fault_reading','conclusion','open',
 'Amendment 1 places the fault in the contract\'s naming: section 2 defines theta_+- by $h1_atan2, fdlibm\'s e_atan2.c on the whole plane, while section 3 names bk_trig::atan2_k for the referee, which is fdlibm on y >= +0 only and returns the upper half plane\'s angle for y < 0. It says Im zeta_- is negative at every pencil pin, so the referee\'s theta_- took the wrong sign, and that the kernel\'s is the whole plane\'s, as G-CHARGE read it against the host\'s -omega + 3 phi.',
 {'what':'instrument','name':'the referee\'s atan2 in psl_pencil (SPEC_PARTNER_SPEED_L sections 2 and 3)'},
 'SPEC_PARTNER_SPEED_L_AMEND1.md, "The fault", lines 16 to 21, at cc69b485 (2026-12-18T15:36:44-06:00). The report\'s reading, not a measured finding: it was written after the red first run was seen, 13 seconds after that run\'s commit, by the session that ran the gates; it names no author and no reviewer. The amendment does not say in words that the kernel is without fault; it says the kernel\'s theta_- is the whole plane\'s. Not found yet: a kept record that Im zeta_- is negative at every pencil pin; searched the two gate logs and the commit messages. What bears on it: on the first run G-CHARGE read theta_- at 500 seeded points (not the 50 pencil pins) against the host\'s -omega + 3 phi to 4.441e-16, and on the rerun, the referee\'s atan2 alone changed, 0 of 24,250 words differed.'+NR,
 T['am'],[('AM','Section 2 defines `theta_+- = $h1_atan2(Im zeta_+-, Re zeta_+-)`. `$h1_atan2` (`src/d0_hand1.wat`) is fdlibm\'s'),('AM','`e_atan2.c` on the whole plane, its quadrant word `m` from the signs of `y` and `x`. Section 3 names'),('AM','`bk_trig::atan2_k` for the referee; that function is fdlibm on `y >= +0` only (SPEC_L2 section 1) and returns the'),('AM','upper half plane\'s angle for `y < 0`. `Im zeta_- = (cx (-sn)) + (sx c)` is negative at every pencil pin, so the'),('AM','referee\'s `theta_-` took the wrong sign; the kernel\'s is the whole plane\'s, as G-CHARGE read it against the host\'s')],
 extra=[{'role':'rests_on','ref':{'record':EXP+'.gbit_first_where'}},{'role':'rests_on','ref':{'record':EXP+'.gcharge_first'}}],native='SPEC_PARTNER_SPEED_L amendment 1, The fault')
st('amend1_ruling','choice',None,
 'Amendment 1 sets the referee\'s atan2 to beat2::atan2_k, fdlibm\'s e_atan2.c on the whole plane with coarse::atan; the pins are written again and every gate of section 4 is run again on the same kernel. It says it changes no kernel byte, gate, bar, plant or point set.',
 {'what':'method','name':'SPEC_PARTNER_SPEED_L section 3, the referee\'s atan2'},
 'SPEC_PARTNER_SPEED_L_AMEND1.md at cc69b485, 2026-12-18T15:36:44-06:00. Who ruled: not found yet. The amendment and its commit message name no one who ordered it and do not cite the research lead\'s word. GANTT.md row B3 (14cb98da line 156) says of it only that G-BIT "is green under a referee amendment written after that look". The row\'s "Next: freeze the amendment, read line L, form `d_tot`" follows its "owed are the same amendment for the processor path, its read and `d_tot`" item for item, and is read here as the owed amendment for the processor path; the row says nothing of freezing amendment 1. Searched: the amendment, the nine commit messages of the branch, GANTT.md at 14cb98da and e837e1a9. It is recorded here as the choice of the session that wrote it, not as a ruling of the research lead.'+NR,
 T['am'],[('AM','Section 3: the referee\'s atan2 is `beat2::atan2_k`, fdlibm\'s `e_atan2.c` on the whole plane (the quadrant word, the'),('AM','Amends `SPEC_PARTNER_SPEED_L.md` (`60041322`) section 3. Committed alone, before the rerun. It changes no kernel byte,'),('GANTT','is green under a referee amendment written after that look','GANTT row B3 on amendment 1'),('GANTT','owed are the same amendment for the processor path, its read and `d_tot`','GANTT row B3: the amendment that is owed')],
 extra=[{'role':'rests_on','ref':{'record':EXP+'.fault_reading'}}],native='SPEC_PARTNER_SPEED_L amendment 1')
st('pencil_set','fact','measured',
 'The contract names psl_pencil at 40 modes for G-BIT; the pin writer wrote 50 pencil pins, 40 with P-CHARGE off and 10 with P-CHARGE on, and both runs compared all 50 (250 words).',
 RECD,'SPEC_PARTNER_SPEED_L.md line 109 at 60041322 against examples/psl_pins.rs at d88ce0f2 (its header, line 8), the gate host\'s commit message at 79c03f48 ("psl_pencil at 50") and the two gate logs ("pencil 250", five words a pin). The 10 added pins were in the pin writer before the first run, so amendment 1\'s "no gate, bar, plant or point set" changes holds of the amendment itself; the step from the contract\'s 40 to the 50 compared was made between the contract and the first run. Not found yet: any amendment or note that records it; searched the contract, amendment 1 and the nine commit messages. All 50 pencil pins differed on the first run and none on the rerun.'+NR,
 T['run1'],[('SPEC','field; `psl_pencil` at 40 modes. P-BIT: the referee\'s pins with one ulp in `K_b`; some output differs.'),('PINS_RS','//!   pen:   40 modes at P-CHARGE off and 10 at P-CHARGE on, phi drawn after each mode;'),('G1','G-BIT: 24250 f64 words against the referee\'s pins (point 7680, variants 5120, mats 11200, pencil 250), 50 differ'),('G2','G-BIT: 24250 f64 words against the referee\'s pins (point 7680, variants 5120, mats 11200, pencil 250), 0 differ'),('MSG','psl_mats at 40 modes x 4 fields; psl_pencil at 50) and the refusal rule')],
 [num('pencil modes in the contract','40','modes'),num('pencil pins compared','50','pins'),num('pins with P-CHARGE off','40','pins'),num('pins with P-CHARGE on','10','pins'),num('pencil words compared','250','words')],extra=[run('G1'),run('G2')],native='G-BIT, the pencil pins')
st('gcharge_wording','fact','measured',
 'The frozen stake words G-CHARGE\'s zeros as at omega +- 3 phi and its plant\'s as at omega +- phi; the contract, and the host on both runs, read theta_+- against +-omega + 3 phi.',
 RECD,'PARTNER_SPEED1_STAKE.md line 73 at b7dc0d4c against SPEC_PARTNER_SPEED_L.md lines 113 and 114 at 60041322, psl_gates.mjs at 79c03f48 and the two gate logs. The host checks theta_+ against omega + 3 phi and theta_- against -omega + 3 phi (line 147), under a comment that words the gate as the stake does (line 114). Taken by the letter the two differ in the second zero: omega - 3 phi is the negative of -omega + 3 phi. The contract says it adds no gate, bar, plant or branch to the stake. Not found yet: any note that the wording differs or which is meant; searched the stake, the contract, amendment 1 and the nine commit messages.'+NR,
 T['spec'],[('STAKE','| G-CHARGE (B-iv) | the instrument\'s pencil in a uniform `phi`: zeros at `omega +- 3 phi` to `1e-12` at 500 points | P-CHARGE: the time link with `c = 1` (zeros at `omega +- phi`) |'),('SPEC','- **G-CHARGE** (seed `0x4348`): at 500 points, `phi = (u - 0.5) / 2` drawn after each point: `theta_+-` within `1e-12` of'),('SPEC','`+-omega + 3 phi` (the difference taken modulo `2 pi` into `(-pi, pi]`), `omega = atan2(sn, c)` from the host\'s own beat'),('HOST','worst = Math.max(worst, Math.abs(wrap(f64(PEN, 0) - (w + 3 * phi))), Math.abs(wrap(f64(PEN, 1) - (-w + 3 * phi))));','the host\'s check'),('HOST','// ---- G-CHARGE: the pencil\'s zeros at omega +- 3 phi; omega from the host\'s own beat walk and K_b','the host\'s comment'),('G1','G-CHARGE: the pencil\'s zeros at +-omega + 3 phi at 500 points, worst 4.441e-16 against 1e-12: GREEN')],
 [num('points','500','points'),num('bar','1e-12','rad')],native='stake, Gates, G-CHARGE; SPEC_PARTNER_SPEED_L section 4, G-CHARGE')
st('wall_time_threads','conclusion','open',
 'The rate record states the count\'s wall time on one thread and on two: for 233,247,744 calls 118.5 and 116.3 minutes on one thread and 57.9 and 61.9 on two, and for 270,406,656 calls 137.4 and 134.8 minutes on one thread and 67.1 and 71.7 on two, over its two runs.',
 INS,'An extrapolation by the rate host from each 16-second run to the whole count, the scalar\'s and the links\' calls apart; the read itself was not run. '+WR,T['rate'],
 [('RA','count 233247744 (HAND-6 form (the step-halved line 24 calls a point)): 118.5 min on one thread; 57.9 min on two threads'),('RA','count 270406656 (the driver\'s form (52 calls a point everywhere)): 137.4 min on one thread; 67.1 min on two threads'),('RA','count 233247744 (HAND-6 form (the step-halved line 24 calls a point)): 116.3 min on one thread; 61.9 min on two threads'),('RA','count 270406656 (the driver\'s form (52 calls a point everywhere)): 134.8 min on one thread; 71.7 min on two threads')],
 [num('one thread, HAND-6\'s form, run 1','118.5','min'),num('two threads, HAND-6\'s form, run 1','57.9','min'),num('one thread, the driver\'s form, run 1','137.4','min'),num('two threads, the driver\'s form, run 1','67.1','min'),num('one thread, HAND-6\'s form, run 2','116.3','min'),num('two threads, HAND-6\'s form, run 2','61.9','min'),num('one thread, the driver\'s form, run 2','134.8','min'),num('two threads, the driver\'s form, run 2','71.7','min')],extra=[run('RA'),{'role':'rests_on','ref':{'record':EXP+'.rate_loaded'}},{'role':'rests_on','ref':{'record':EXP+'.count'}}],native='L_RATE_kernel, the count lines')
NS=len(recs)
# ---- comparisons
def place(key,at): c,p=P[key]; return {'place':{'repo':'CIRISAI/CIRISHolon','commit':c,'path':p,'at':at}}
def sline(key,q): return findline(BLOB[key].decode(),q)
NOCH={'missing':'the stake gives none'}
SAME='the same gate in PARTNER-SPEED-1\'s frozen stake'
def cmpr(sid,clause_id,clause,expected,stake_at,stake_line_q,match,why,res_key='G1',sealed='before',stake_key='SPEC',state='scored',finished=1,extra_seal=None,stake_note=SAME):
    seal=[place(stake_key,'the freeze commit of line L\'s contract, %s, on unify/partner-lineL; an ancestor of the result\'s commit'%T['spec']) if stake_key=='SPEC' else None,
          place('STAKE','line %d, %s, %s; an ancestor of the contract and of the result. It places line L\'s gates on the card; the contract runs them on the processor'%(sline('STAKE',stake_line_q),stake_note,T['stake'])) if stake_line_q else None]
    seal=[s for s in seal if s]+(extra_seal or [])
    if res_key: seal.append(place(res_key,'the result, on record %s; the one commit that first holds it is on %s (git log --all, git branch -a --contains)'%((T['run1'],BR(C['run1'])) if res_key=='G1' else (T['run2'],BR(C['run2'])))))
    r={'spec':'ciris/study/0','type':'comparison','id':EXP+'.'+sid+'.vs.'+clause_id,'author':AUTHOR,'statement':{'record':EXP+'.'+sid},
       'stake':stake_at,'clause':clause,'expected':expected,'chance':NOCH,'sealed':sealed,'sealed_by':seal,'runs':{'planned':1,'finished':finished},'state':state}
    if match: r['match']=match
    if why: r['why']=why
    recs.append(r)
S4=lambda at: place('SPEC','section 4, '+at)
PEN=' The contract names psl_pencil at 40 modes; the pin writer\'s header gives 40 at P-CHARGE off and 10 at P-CHARGE on, the 50 pins the run compared.'
SEEN=' The identity had been read before by the derivations\' hosts (the contract\'s list of what was seen), so the green outcome was expected from them; the kernel\'s value was not on record.'
CHNOTE='G-CHARGE\'s row in PARTNER-SPEED-1\'s frozen stake. Its words are not the contract\'s: the stake puts the zeros at omega +- 3 phi and the plant\'s at omega +- phi, the contract and the run at +-omega + 3 phi, and omega - 3 phi is the negative of -omega + 3 phi. Neither document notes the difference. This comparison is to the contract\'s rule; the stake\'s words have a comparison of their own'
WORD=' The frozen stake words this gate otherwise (zeros at omega +- 3 phi, the plant\'s at omega +- phi); see the statement gcharge_wording and the comparison to the stake\'s words, which is unclear.'
cmpr('gbit_first','g_bit_as_contracted','G-BIT as contracted (section 3\'s referee by bk_trig::atan2_k)','The kernel\'s raw f64 outputs equal the referee\'s pins: the point at 120 modes with the driver\'s 13 momenta on each of four fields, 20 modes again under P-W2 and P-CHARGE and at forms 0 and 5, psl_mats at 40 modes on each field, psl_pencil at 40 modes.',S4('G-BIT'),'| G-BIT | tier and referee bit-equal on raw f64 dumps','missed','The rule as sealed was not met: 50 of 24,250 words differed, each theta_- of a pencil pin. The report lays the difference to the referee the contract named, not to the kernel; that reading is the amended comparison, sealed after.'+PEN)
cmpr('pbit_first','p_bit','P-BIT, G-BIT\'s plant','With the referee\'s pins taken one ulp up in K_b, some output differs.',S4('G-BIT, P-BIT'),'| G-BIT | tier and referee bit-equal on raw f64 dumps','met','299 of 1,280 words differed. The plant\'s 20 pins are point pins and hold no pencil word, so the referee\'s atan2 fault does not reach them; they are byte-equal before and after amendment 1.')
cmpr('gk0_first','g_k0','G-K0','At 500 points (seed 0x4B30), psl_mats at field 1, q = (0.1, 0, 0): the residual max(|K0_01|, |K0_10|, |K0_11 - K0_00|, |Im K0_00|) and |Re K0_00 - 2 c_k| each at most 1e-13.',S4('G-K0'),'| G-K0 | `K0 = kappa 1`','met','Worst residual 4.441e-16 and kappa = 2 c to 4.441e-16 against 1e-13, on the processor.'+SEEN)
cmpr('pk0_first','p_k0','P-K0, G-K0\'s plant','With selp 0x01 (the Hermitian part dropped) the residual is above 1e-13.',S4('G-K0, P-K0'),'| G-K0 | `K0 = kappa 1`','met','Worst 1.671 against 1e-13.')
cmpr('gcharge_first','g_charge','G-CHARGE','At 500 points (seed 0x4348), phi = (u - 0.5) / 2: theta_+- within 1e-12 of +-omega + 3 phi modulo 2 pi, omega from the host\'s own beat walk and K_b, independent of the kernel.',S4('G-CHARGE'),'| G-CHARGE (B-iv) |','met','Worst 4.441e-16 against 1e-12, by the contract\'s rule. The gate read theta_+ and theta_- at 500 seeded points (seed 0x4348) against the host\'s own omega, not against the referee. theta_- is the output word in which G-BIT\'s 50 pencil pins differed on this run, but those pins are other points: this gate did not read the kernel at the pins where G-BIT was red.'+SEEN+WORD,stake_note=CHNOTE)
cmpr('pcharge_first','p_charge','P-CHARGE, G-CHARGE\'s plant','With selp 0x02 (the time link with c = 1) the difference is above 1e-12.',S4('G-CHARGE, P-CHARGE'),'| G-CHARGE (B-iv) |','met','Worst 0.4999 against 1e-12, in the contract\'s observable: the distance of theta_+- from +-omega + 3 phi with the time link\'s charge set to 1.'+WORD,stake_note=CHNOTE)
cmpr('gward_first','g_ward','G-WARD','At 200 points (seed 0x5741) and the three axes, psl_mats at field a + 1, q = 0: K1_0 = -d_a kappa 1 and K2 = d_a^2 kappa 1 within 1e-6 on every entry, kappa = 2 c from psl_pencil, central differences at h = 1e-4.',S4('G-WARD'),'| G-WARD |','met','Worst 1.430e-7 against 1e-6 over 1,200 checks.'+SEEN)
cmpr('pward_first','p_ward','P-WARD, G-WARD\'s plant','With plants 0x01 (HAND-5\'s P-W2, the mass undressed) the deviation is above 1e-6.',S4('G-WARD, P-WARD'),'| G-WARD |','met','Worst 3.351 against 1e-6.')
# the amended rule, sealed after
r={'spec':'ciris/study/0','type':'comparison','id':EXP+'.gbit_amended.vs.g_bit_as_amended','author':AUTHOR,'statement':{'record':EXP+'.gbit_amended'},
 'stake':place('AM','The amendment: section 3, the referee\'s atan2'),'clause':'G-BIT as amended (section 3\'s referee by beat2::atan2_k, amendment 1)',
 'expected':'The kernel\'s raw f64 outputs equal the referee\'s pins, the referee\'s atan2 being beat2::atan2_k (fdlibm on the whole plane) and the pins written again; the same kernel, gate, bar, plant and point sets.',
 'chance':NOCH,'sealed':'after','sealed_by':[
  place('G1','the first run, on record %s: G-BIT red on 50 words, seen before the amendment was written'%T['run1']),
  place('AM','the amendment, %s, committed alone; its parent is the first run\'s commit, and it is an ancestor of the rerun\'s. It lists the first run\'s result for every gate as seen'%T['am']),
  place('G2','the rerun, on record %s, on unify/partner-lineL only'%T['run2'])],
 'runs':{'planned':1,'finished':1},'state':'scored','match':'met',
 'why':'Amended after the result. Who amended: the amendment names no one and cites no word of the research lead; it stands as the choice of the session that wrote the branch. GANTT.md row B3 says of it only that G-BIT "is green under a referee amendment written after that look"; the row\'s "Next: freeze the amendment" is read as the owed amendment for the processor path, not this one. Grounds given: the contract\'s section 3 named bk_trig::atan2_k, fdlibm on y >= +0 only, for a word the kernel forms with $h1_atan2 on the whole plane, and G-CHARGE had read the kernel\'s theta_- against the host\'s -omega + 3 phi. Under it 0 of 24,250 words differ. Tentative: the rerun is on the same kernel and the same point sets whose first result had been seen, and only the referee changed; no run on fresh points sealed before it has tested the amended rule.'+PEN}
recs.append(r)
# ---- comparisons written after the second reader's objections
def cmp2(sid,clause_id,stake,clause,expected,sealed,seal,match,why,finished=1,state='scored'):
    r={'spec':'ciris/study/0','type':'comparison','id':EXP+'.'+sid+'.vs.'+clause_id,'author':AUTHOR,'statement':{'record':EXP+'.'+sid},
       'stake':stake,'clause':clause,'expected':expected,'chance':NOCH,'sealed':sealed,'sealed_by':seal,'runs':{'planned':1,'finished':finished},'state':state}
    if match: r['match']=match
    r['why']=why; recs.append(r)
def pl(commit,path,at): return {'place':{'repo':'CIRISAI/CIRISHolon','commit':commit,'path':path,'at':at}}
STK=lambda q: sline('STAKE',q)
G73='| G-CHARGE (B-iv) | the instrument\'s pencil in a uniform `phi`: zeros at `omega +- 3 phi` to `1e-12` at 500 points | P-CHARGE: the time link with `c = 1` (zeros at `omega +- phi`) |'
SEALSTAKE=[place('STAKE','line %d, the freeze commit of PARTNER-SPEED-1\'s stake, %s; an ancestor of the contract (60041322) and of the result on every branch that holds it'%(STK(G73),T['stake'])),
           place('G1','the result, on record %s; the one commit that first holds it is on %s'%(T['run1'],BR(C['run1'])))]
cmp2('gcharge_first','stake_g_charge',place('STAKE','line %d, Gates, Light (line L, on the card), G-CHARGE (B-iv)'%STK(G73)),'G-CHARGE (B-iv) in the frozen stake\'s words',
 'The instrument\'s pencil in a uniform phi: zeros at omega +- 3 phi to 1e-12 at 500 points; on the card.','before',SEALSTAKE,'unclear',
 'The run read theta_+- against +-omega + 3 phi, the contract\'s set, on the processor, and found them within 4.441e-16 at 500 points. The first zero, omega + 3 phi, is the stake\'s. The second was read at -omega + 3 phi, the negative of the stake\'s omega - 3 phi, and no run read the pencil against omega - 3 phi. Whether the stake\'s words are a short way of writing the contract\'s set is said nowhere in the stake, the contract, amendment 1 or the commit messages; the gate host\'s own comment (psl_gates.mjs line 114) uses the stake\'s words over code that checks the contract\'s set. The stake also places the gate on the card, and this machine has none. Unclear, and not counted as met.')
cmp2('pcharge_first','stake_p_charge',place('STAKE','line %d, Gates, Light (line L, on the card), G-CHARGE\'s plant; line %d, each plant nonzero in its gate\'s observable'%(STK(G73),STK('## Gates (a red gate means no staked read'))),'P-CHARGE in the frozen stake\'s words',
 'With the time link at c = 1 (zeros at omega +- phi) the plant is nonzero in G-CHARGE\'s observable, the zeros at omega +- 3 phi to 1e-12.','before',SEALSTAKE,'unclear',
 'The plant read 0.4999 against 1e-12 in the contract\'s observable, the distance of theta_+- from +-omega + 3 phi; phi runs to 0.25, so the plant\'s shift of 2 phi runs to 0.5. The stake words both the gate\'s zeros and the plant\'s otherwise (omega +- 3 phi, omega +- phi), and the gate\'s own comparison to those words is unclear, so the plant\'s is too. On the processor; the stake places the gate on the card.')
# the rerun under amendment 1: the contract's rules as committed, a repeat of the first run
RSEAL=lambda q: [place('SPEC','the freeze commit of line L\'s contract, %s; an ancestor of both runs. Amendment 1 (cc69b485) does not touch this rule'%T['spec']),
                 place('STAKE','line %d, the gate\'s row in PARTNER-SPEED-1\'s frozen stake, %s; it places line L\'s gates on the card, the contract runs them on the processor'%(STK(q),T['stake'])),
                 place('G1','the same rule\'s first result, on record %s, before this rerun'%T['run1']),
                 place('G2','the rerun, on record %s; the one commit that first holds it is on %s'%(T['run2'],BR(C['run2'])))]
REP=' The rule is the contract\'s as committed at 60041322, before either run, and so sealed before. Its result on this kernel and these points had been seen on the first run (e046dfc9), and the rerun was ordered by amendment 1 after that look: a repeat that prints the same line, not a second test, and not to be counted as a second met.'
NOREF=' Amendment 1 changed the referee\'s atan2 and the 50 pencil pins alone, which this gate does not read; kernel, host, seed and points are the first run\'s.'
cmp2('pbit_amended','p_bit_rerun',S4('G-BIT, P-BIT'),'P-BIT, G-BIT\'s plant, on the rerun under amendment 1','With the referee\'s pins taken one ulp up in K_b, some output differs.','before',RSEAL('| G-BIT | tier and referee bit-equal on raw f64 dumps'),'met',
 '299 of 1,280 words differed, as on the first run. The plant\'s 20 pins are point pins, byte-equal before and after amendment 1.'+REP)
cmp2('gk0_amended','g_k0_rerun',S4('G-K0'),'G-K0, on the rerun under amendment 1','At 500 points (seed 0x4B30), psl_mats at field 1, q = (0.1, 0, 0): the residual max(|K0_01|, |K0_10|, |K0_11 - K0_00|, |Im K0_00|) and |Re K0_00 - 2 c_k| each at most 1e-13.','before',RSEAL('| G-K0 | `K0 = kappa 1`'),'met',
 'Worst residual 4.441e-16 and kappa = 2 c to 4.441e-16 against 1e-13, the first run\'s numbers.'+NOREF+REP)
cmp2('pk0_amended','p_k0_rerun',S4('G-K0, P-K0'),'P-K0, G-K0\'s plant, on the rerun under amendment 1','With selp 0x01 (the Hermitian part dropped) the residual is above 1e-13.','before',RSEAL('| G-K0 | `K0 = kappa 1`'),'met',
 'Worst 1.671 against 1e-13, the first run\'s number.'+NOREF+REP)
cmp2('gcharge_amended','g_charge_rerun',S4('G-CHARGE'),'G-CHARGE, on the rerun under amendment 1','At 500 points (seed 0x4348), phi = (u - 0.5) / 2: theta_+- within 1e-12 of +-omega + 3 phi modulo 2 pi, omega from the host\'s own beat walk and K_b, independent of the kernel.','before',RSEAL(G73),'met',
 'Worst 4.441e-16 against 1e-12, the first run\'s number, by the contract\'s rule.'+NOREF+REP+WORD)
cmp2('pcharge_amended','p_charge_rerun',S4('G-CHARGE, P-CHARGE'),'P-CHARGE, G-CHARGE\'s plant, on the rerun under amendment 1','With selp 0x02 (the time link with c = 1) the difference is above 1e-12.','before',RSEAL(G73),'met',
 'Worst 0.4999 against 1e-12, the first run\'s number, in the contract\'s observable.'+NOREF+REP+WORD)
cmp2('gward_amended','g_ward_rerun',S4('G-WARD'),'G-WARD, on the rerun under amendment 1','At 200 points (seed 0x5741) and the three axes, psl_mats at field a + 1, q = 0: K1_0 = -d_a kappa 1 and K2 = d_a^2 kappa 1 within 1e-6 on every entry, kappa = 2 c from psl_pencil, central differences at h = 1e-4.','before',RSEAL('| G-WARD |'),'met',
 'Worst 1.430e-7 against 1e-6 over 1,200 checks, the first run\'s number. Amendment 1 changed the referee\'s atan2 and the 50 pencil pins alone; this gate takes kappa = 2 c from the kernel\'s psl_pencil, a word the amendment does not touch; kernel, host, seed and points are the first run\'s.'+REP)
cmp2('pward_amended','p_ward_rerun',S4('G-WARD, P-WARD'),'P-WARD, G-WARD\'s plant, on the rerun under amendment 1','With plants 0x01 (HAND-5\'s P-W2, the mass undressed) the deviation is above 1e-6.','before',RSEAL('| G-WARD |'),'met',
 'Worst 3.351 against 1e-6, the first run\'s number.'+NOREF+REP)
# the beside check
cmp2('cw_beside','beside_c_w',place('SPEC','section 4, G-CHARGE, beside it (lines %d to %d)'%(sline('SPEC','k_a)) / 3` in JavaScript\'s arithmetic, independent of the kernel. P-CHARGE (`selp 0x02`): above `1e-12`. Beside it,'),sline('SPEC','`|c_w - 3|` and every off-diagonal entry at most `1e-12`.'))),'Beside G-CHARGE, deciding nothing: the source of the 3',
 'P = W0^dagger OUT_0 at field 0, q = 0, at 100 points equals -i c_w 1 with |c_w - 3| and every off-diagonal entry at most 1e-12.','before',
 [place('SPEC','the freeze commit of line L\'s contract, %s; an ancestor of the result\'s commit'%T['spec']),place('G1','the result, on record %s; the one commit that first holds it is on %s'%(T['run1'],BR(C['run1'])))],'met',
 'Worst 4.136e-15 against 1e-12, c_w between 2.999999999999996 and 3.000000000000004; the host\'s worst takes |Re| + |c_w - 3| on the diagonal and the modulus of every off-diagonal entry (psl_gates.mjs lines 162 and 163). The rerun prints the same line. The contract says this check decides nothing; it is no gate of the stake and has no plant. The derivations\' hosts had read c = 3 to 4e-15 before the contract was written, so the outcome was expected from them.')
# section 0, the build rules
RECHK=' Made again for this harvest on 2026-12-18 (evidence/recheck_build.txt, sha256 %s): build_psl.sh\'s steps by hand in a scratch folder, base from git archive 2ecae604, psl/ from ca95cba0, wat2wasm 1.0.41.'%RECHECKSHA
cmp2('base_sections','s0_base',place('SPEC','section 0, The base (lines 19 to 24)'),'Section 0: the base rebuilt by wat2wasm',
 'The base\'s sources, taken from 2ecae604 by git archive and built with wat2wasm, give every section other than custom sections byte-equal to kernel_h8.wasm\'s at 2ecae604, whose sha256 91e5f2a6 the build checks.','after',
 [place('SPEC','line 14, the contract\'s own list of what had been seen: "The base rebuilt by `wat2wasm` (section 0)"; its commit message says "rebuilt by wat2wasm with every non-custom section of the base byte-equal". By the report\'s own word the outcome was known when the rule was committed, %s'%T['spec']),
  place('WASM','the commit that first reports the check by its byte counts, %s; the contract is its ancestor. No earlier record of the rebuild is found'%T['fork'])],'met',
 'As the commit message of ca95cba0 reports: the seven non-custom sections equal (type 602 B, function 343, memory 6, global 1982, export 1398, code 58447, data 78531). Sealed after, because the contract lists the base\'s rebuild as already seen; nobody amended the rule. No build log is kept on the branch.'+RECHK+' There the seven sections came out equal with the same byte counts and kernel_h8.wasm\'s sha256 was 91e5f2a6.')
cmp2('fork_sections','s0_fork',place('SPEC','section 0, The fork, tier PSL (lines 25 to 31)'),'Section 0: the fork keeps the base',
 'The fork\'s first n_base function bodies byte-equal to the base\'s n_base bodies, its data segments byte-equal, and its type, global and export sections extending the base\'s, the base\'s entries first and unchanged.','before',
 [place('SPEC','the freeze commit of line L\'s contract, %s, which says it was committed before the kernel text; an ancestor of the fork\'s commit'%T['spec']),
  place('WASM','the fork and its build, first on record %s; the one commit is on %s. psl/f0_psl.wat is first on record here'%(T['fork'],BR(C['fork'])))],'met',
 'As the commit message of ca95cba0 reports: the base\'s 341 function bodies byte-equal, its data equal, types 76 to 84, globals 233 to 240, exports 118 to 126. The report is the commit message alone; no build log is kept on the branch.'+RECHK+' There psl_sections.mjs passed with the same counts (and functions 341 to 365, memory 502 pages), and the fork came out 144,141 bytes with sha256 0732b654, the committed kernel\'s, byte for byte.')
# the count
L107='light tier on HAND8_AMEND2\'s layout, its count recomputed there (HAND-6\'s `3.6e9` was `N = 288`).'
cmp2('count','stake_count_recomputed',place('STAKE','line %d, Kernel tiers and counts (F7), Line L'%STK(L107)),'Line L\'s count, recomputed on HAND8_AMEND2\'s layout',
 'Line L is a fork of HAND-8\'s F3 light tier on HAND8_AMEND2\'s layout, its count recomputed there (HAND-6\'s 3.6e9 was N = 288).','before',
 [place('STAKE','line %d, the freeze commit %s; an ancestor of the contract'%(STK(L107),T['stake'])),place('SPEC','section 5, where the count is first on record, %s'%T['spec']),place('RA','the rate record that states it again, %s; the one commit is on %s'%(T['rate'],BR(C['rate'])))],'met',
 'The count is recomputed on HAND8_AMEND2\'s layout: 5,200,128 points and 233,247,744 calls in HAND-6\'s form, or 270,406,656 in the driver\'s, against 3,627,160,576 at N = 288. The rule asks that the count be made again and names no number, so met says only that it was made. Two totals are given, by how the step-halved line is counted (24 or 52 calls a point); which the read will make is not said. The table\'s arithmetic was checked for this comparison (points times 52, the line at 24 and at 52, the sums) and agrees. A count, not a run.')
cmp2('count','s5_count',place('SPEC','section 5, the table, line %d'%sline('SPEC','| in all | `5,200,128` | `233,247,744` (HAND-6\'s form); `270,406,656` (the driver\'s) |')),'Section 5\'s count, as the rate record states it',
 'In all 5,200,128 points; 233,247,744 calls in HAND-6\'s form and 270,406,656 in the driver\'s.','before',
 [place('SPEC','the freeze commit of line L\'s contract, %s; an ancestor of the rate record\'s commit'%T['spec']),place('RA','the rate record, %s; the one commit is on %s'%(T['rate'],BR(C['rate'])))],'met',
 'The rate record gives the same totals and points. The rate host does not count the layout: psl_rate.mjs carries the scalar\'s and the links\' calls as constants (58,311,936 and 174,935,808; 67,601,664 and 202,804,992), whose sums are the contract\'s totals. So this agrees as arithmetic; it is not a second count of the layout\'s points.')
# section 6, the rate and the wall time
S6=sline('SPEC','G-CHARGE, G-WARD and their plants; the processor rate, `psl/psl_rate.mjs` (the point\'s 52 calls at modes of the read\'s')
S6SEAL=[place('SPEC','the freeze commit of line L\'s contract, %s; an ancestor of the rate host\'s commit (720ed6d5, "committed before it runs") and of the rate record\'s'%T['spec']),place('RA','the rate record, %s; the one commit is on %s'%(T['rate'],BR(C['rate'])))]
cmp2('rate_loaded','s6_rate',place('SPEC','section 6, Hosts and order, lines %d and %d'%(S6,S6+1)),'Section 6: the processor rate on one and two threads',
 'The processor rate is measured by psl/psl_rate.mjs: the point\'s 52 calls at modes of the read\'s layout, on one and two threads.','before',S6SEAL,'met',
 'Measured on one worker and on two at once, 10,000 modes a worker (half the zone at N = 128, half the ball), 52 calls a mode, twice: 32,782 and 33,420 calls a second on one, 66,947 and 62,810 in all on two. The rule sets no bar and no conditions; the Mac was shared, load average 59 to 62, so the rate is the rate under that load.')
cmp2('wall_time_threads','s6_wall_time',place('SPEC','section 6, Hosts and order, line %d'%(S6+1)),'Section 6: the wall time of section 5\'s count stated',
 'The wall time of section 5\'s count is stated.','before',S6SEAL,'met',
 'Stated for both totals on one thread and on two, from each of the two runs: 57.9 and 61.9 minutes on two threads for 233,247,744 calls, 67.1 and 71.7 for 270,406,656. The rule asks that a wall time be stated and names none. The record also gives 26 and 31 minutes from a 0.28-second calibration (the statement wall_time_calibration). Each is an extrapolation; the read was not run.')
# the staked read, not run
recs.append({'spec':'ciris/study/0','type':'comparison','id':EXP+'.no_read.vs.line_l_read','author':AUTHOR,'statement':{'record':EXP+'.no_read'},
 'stake':place('STAKE','The lines, Line L; Forecast'),'clause':'Line L, light\'s selectron part: the read',
 'expected':'delta_gamma^phi, the mean of delta_plus^sel and delta_minus^sel from D0^sel = (2 pi)^-3 PV_O int S^sel + C_O^sel, read on the card with every line L gate green and every plant caught; the forecast is delta_gamma^phi near +0.017.',
 'chance':NOCH,'sealed':'before','sealed_by':[place('STAKE','line %d, the freeze commit %s; no result of the read exists on any branch, so nothing could have been seen'%(sline('STAKE','- **Line L, light\'s selectron part.**'),T['stake'])),place('SPEC','line %d: no staked read is taken under the contract'%sline('SPEC','No staked read is taken under it.'))],
 'runs':{'planned':1,'finished':0},'state':'not_run',
 'why':'The read waits on the research lead\'s amendment for the processor path (the stake places line L on the card and this machine has none), and nine of the stake\'s thirteen line L gates have no kernel-tier record. Line D then reads NOT READ by the stake\'s own order.'})
NC=len(recs)-NS
# ---- uses
def use(sid,task,taskname,role,why):
    recs.append({'spec':'ciris/study/0','type':'use','id':EXP+'.use.'+task.lower()+'.'+sid,'author':AUTHOR,'statement':{'record':EXP+'.'+sid},'task':'CIRISHolon GANTT.md %s: %s'%(task,taskname),'method':{'missing':'no signed method yet'},'role':role,'why':why})
B3='PARTNER-SPEED-1 line D, d_tot = d_H8 + δγ^φ − δf^Y'
U=[('contract_seen','background','What line L\'s instrument was written with in view: no kernel value of line L, but the hosts\' reads of the three identities its gates check.'),
('no_read','limit','B3\'s d_tot needs line L\'s delta_gamma^phi, and no read of it is on record.'),
('venue','limit','Line L is staked on the card and this machine has none; the processor path needs the lead\'s amendment before the read.'),
('owed_read','limit','What B3 still owes on line L: the amendment, the read and d_tot.'),
('owed_gates','limit','The stake lets no read stand under a red or unrun gate; nine of line L\'s thirteen gates have no kernel-tier record.'),
('fork_digest','premise','The instrument line L\'s read would run on, by digest.'),
('fork_sections','premise','Line L\'s read stands on HAND-8\'s certified F3 light tier only if the fork keeps its bodies; the commit says so and no log is kept.'),
('forms_phi','background','Beside check that the instrument\'s closed form is the stake\'s I^sel_phi; it decides nothing.'),
('forms_a','background','Beside check that the instrument\'s closed form is the stake\'s I^sel_A; it decides nothing.'),
('gbit_first','test','G-BIT is one of the gates B3\'s line L read waits on; as contracted it read red.'),
('gbit_first_where','test','Where the red G-BIT lay: one word of the pencil, the point and matrices equal.'),
('pbit_first','test','The plant that shows G-BIT can see a one-ulp fault.'),
('gk0_first','test','G-K0 is one of the stake\'s line L gates; green on the kernel.'),('pk0_first','test','G-K0\'s plant convicts.'),
('gcharge_first','test','G-CHARGE is one of the stake\'s line L gates; green on the kernel.'),('pcharge_first','test','G-CHARGE\'s plant convicts.'),
('cw_beside','background','The source of the charge 3 a beat that line L\'s I^sel_phi carries; beside, deciding nothing.'),
('gward_first','test','G-WARD is one of the stake\'s line L gates; green on the kernel.'),('pward_first','test','G-WARD\'s plant convicts.'),
('gbit_amended','test','G-BIT green only under a referee amendment written after the red run; tentative until tested on a rule sealed first.'),
('pbit_amended','test','G-BIT\'s plant convicts on the rerun as on the first run.'),
('gk0_amended','test','G-K0 read the same on the rerun.'),('pk0_amended','test','P-K0 convicts on the rerun.'),
('gcharge_amended','test','G-CHARGE read the same on the rerun.'),('pcharge_amended','test','P-CHARGE convicts on the rerun.'),
('gward_amended','test','G-WARD read the same on the rerun.'),('pward_amended','test','P-WARD convicts on the rerun.'),
('fault','limit','The reading that lets B3 treat the red G-BIT as the referee\'s fault; it rests on a rerun of the same points.'),
('amend1_choice','limit','A change to line L\'s contract after a look, with no ruling of the research lead on record; GANTT\'s next step is to freeze it.'),
('amend1_order','background','The order on record: first run, amendment alone, referee and pins, rerun.'),
('pins_rewritten','background','What the amendment changed in G-BIT\'s pins: the 50 pencil entries and nothing else.'),
('count','premise','The size of line L\'s read on HAND8_AMEND2\'s layout, which the stake asks to be recomputed there.'),
('rate_loaded','premise','The measured rate that says whether two processor threads can carry line L\'s read.'),
('wall_time','premise','About an hour on two threads under load: the read is within reach once ordered.'),
('wall_time_calibration','background','A shorter estimate from a 0.28-second calibration; weak.')]
U=[u for u in U if u[0] not in WITHDRAWN]
U+=[('contract_seen_list','background','What line L\'s instrument was written with in view: no kernel value of line L, but the hosts\' reads of the three identities its gates check, the base kernel\'s rate and the base\'s rebuild.'),
('contract_base_rate','background','The base kernel\'s rate on this processor, known before the contract; the fork\'s own rate is the later rate record.'),
('contract_base_rebuilt','limit','The base\'s rebuild had been seen before the contract fixed its rule, so that rule\'s result is not a blind one.'),
('base_sections','premise','Line L\'s fork stands on HAND-8\'s certified F3 tier only if the wat2wasm rebuild is that kernel in every section but the name section.'),
('fault_reading','limit','The amendment\'s reading that lets B3 treat the red G-BIT as a fault of the contract\'s referee; written after the look, unreviewed, and resting on a rerun of the same points.'),
('amend1_ruling','limit','A change to line L\'s contract after a look, with no ruling of the research lead on record.'),
('pencil_set','limit','G-BIT compared 50 pencil pins where the contract names 40; the step is on no amendment.'),
('gcharge_wording','limit','The stake and the contract word G-CHARGE\'s zeros differently and neither says so; B3\'s gate is green by the contract\'s words only.'),
('wall_time_threads','premise','The count\'s wall time on one and two threads as the rate record states it: about an hour on two under load.')]
for s,role,why in U: use(s,'B3',B3,role,why)
use('no_read','B4a','Test the carriers as hypotheses, each with its chance staked','limit','B4a waits on B3, and B3\'s line L is unread.')
use('owed_read','B4a','Test the carriers as hypotheses, each with its chance staked','limit','B4a waits on B3; these are the steps B3 still owes.')
use('fork_sections','B1','HAND-8: light\'s price against the electron\'s at λ = 1','background','Line L\'s instrument is a fork of B1\'s kernel_h8.wasm 91e5f2a6, taken from 2ecae604 on hand1/hand6-run; it stands on that kernel\'s landing.')
use('fault_reading','F8','Prove implementation equivalence: for each kernel tier an M4 number','lesson','By the amendment\'s reading, a bit referee in another language showed that the contract named the wrong routine for one word; the plant P-BIT did not reach that word.')
use('gbit_amended','F8','Prove implementation equivalence: for each kernel tier an M4 number','background','A bit-for-bit check of a kernel tier against a Rust referee with a planted fault: a check, not the proof F8 asks.')
NU=len(recs)-NS-NC
# ---- links to other experiments
ROOTS=['/Users/macmini/CIRISStudy/fields/nature/holon/store/records','/Users/macmini/CIRISHolon-wt/study-fwd/study/forward']
idx={}
for f in glob.glob(ROOTS[0]+'/*.json')+glob.glob(ROOTS[1]+'/**/records/*.json',recursive=True):
    if '/harvest.unify.partner_speed1.line_l/' in f: continue
    try: d=json.load(open(f))
    except Exception: continue
    if isinstance(d,dict) and d.get('type')=='statement': idx[d['id']]=f
def link(sid,rel,to,ours,ourkey,theirs,why):
    f=idx[to]; txt=open(f).read(); n=findline(txt,theirs.replace('"','\\"') if theirs not in txt else theirs)
    h=hashlib.sha256(to.encode()).hexdigest()[:10]; lid='%s.%s.%s.%s'%(EXP,sid,rel,h)
    Q(lid,ourkey,ours); quotes.append((lid,theirs,f,n))
    recs.append({'spec':'ciris/study/0','type':'link','id':lid,'author':AUTHOR,'from':{'record':EXP+'.'+sid},'relation':rel,'to':{'record':to},
      'because':"This report says '%s'; the other record says '%s'. %s"%(ours,theirs,why)})
link('fault_reading','qualifies','engine.kernel.landscape.s3','Section 3 names','AM','They differ by one ulp when k > 60 and x < 0','Both first runs went red because a contract took bk_trig::atan2_k and $h1_atan2 for one routine. The older report gives their difference as one unit in the last place in one branch; line L\'s amendment adds that bk_trig::atan2_k is fdlibm on y >= +0 only, so for y < 0 the two differ in sign. LANDSCAPE_RESULTS.md was read at fd430a56 for this link.')
link('gbit_amended','related','unify.hand9.gates.gk2_amended','tier PSL gates, under SPEC_PARTNER_SPEED_L amendment 1 (cc69b485)','G2','G-K2 rerun under amendment 1 read GREEN','Each is a gate that read red as staked and green under an amendment written after the look, on the same instrument; each amended comparison is sealed after.')
link('gbit_first','related','conformance.unify.partner_read1.s2','P-BIT (the referee\'s pins with one ulp in K_b): 299 of 1280 words differ; convicts true','G1','P-BIT (referee K_b one ulp) makes 153 differ','The same gate and plant design on another tier of the partner line: raw f64 words against a referee, with one ulp in the referee\'s K_b as the plant. There G-BIT was green on its first run.')
link('venue','related','unify.hand9.gates.venue','here runs on the processor path, `kernel_psl.wasm` on two threads; that path is the lead\'s to order by an amendment.','SPEC','light is read on the processor path','HAND-9\'s amendment 1 moved its light read from the card to this machine\'s processor path on the research lead\'s word; line L\'s contract leaves the same move to the lead and has no such amendment yet.')
link('venue','related','unify.hand8.replay_mac.c_processor_path','here runs on the processor path, `kernel_psl.wasm` on two threads; that path is the lead\'s to order by an amendment.','SPEC','the processor path on this Mac gives the card\'s record at F3, F5 and F0','The replay is of kernel_h8.wasm, the base line L forks; its own conditions say it says nothing for line L\'s fork.')
link('no_read','supports','steelman.l753.partner_lines_owed','and the point sets its gates read. No staked read is taken under it.','SPEC','The partners\' lines are owed to PARTNER-SPEED-1','Line L is one of the partners\' lines and is unread: an instrument with four gates, no read. The steelman\'s "whose stake is in redraft" is older; the stake is frozen at b7dc0d4c.')
link('owed_read','supports','steelman.l643.speed_row_owed','- **Line D.** `d_tot = d_H8 + delta_gamma^phi - delta_f^Y`, in order: NOT READ (a gate red, a plant not caught, `d_H8` or','STAKE','line D of PARTNER-SPEED-1','Line D is owed there and is owed here: it reads NOT READ while line L is unread.')
link('fork_sections','related','unify.hand8.land.kernels_rebuild','keeps the base\'s 341 function bodies byte-equal, its data equal, and extends types 76 -> 84, globals 233 -> 240, exports 118 -> 126','MSG','kernel_h8.wasm 91e5f2a6 by build_h8.sh','The same base kernel by digest. There it is rebuilt byte for byte by wasm-tools 1.264.0; here its sources are rebuilt by wat2wasm and only the non-custom sections are required equal, the contract saying this machine had no wasm-tools. Neither rebuild has a kept log.')
link('count','related','conformance.unify.hand6.s1','HAND-6\'s layout at N = 288: 3,627,160,576.','RA','The read at λ = 1 gives delta_plus, delta_minus and delta_gamma all equal to 3.414723001e-2','HAND-6\'s read is the one made on the N = 288 layout whose call count line L\'s count is set against; line L counts on HAND8_AMEND2\'s N = 128 layout with the ball instead.')
# corrects: each new statement to the one it withdraws (the old file is kept as it was)
def corrects(new,old,ourkey,ours,theirs,why):
    f='%s/records/%s.%s.json'%(OUT,EXP,old); txt=open(f).read(); n=findline(txt,theirs)
    lid='%s.%s.corrects.%s'%(EXP,new,old)
    Q(lid,ourkey,ours); quotes.append((lid,theirs,'records/%s.%s.json'%(EXP,old),n))
    recs.append({'spec':'ciris/study/0','type':'link','id':lid,'author':AUTHOR,'from':{'record':EXP+'.'+new},'relation':'corrects','to':{'record':EXP+'.'+old},
      'because':"The report says '%s'; the withdrawn record says '%s'. %s"%(ours,theirs,why)})
corrects('contract_seen_list','contract_seen','SPEC','The stake, its amendments and reviews; the derivations\' items 4, 4b and 5 and their hosts\' records','It lists as seen the stake with its amendments and reviews, the derivations\' host records','The withdrawn record gave the contract\'s list with parts left out: the derivations\' items 4, 4b and 5, the base rebuilt by wat2wasm, and the conditions and values of the base kernel\'s rate. A second reader objected on 2026-12-18 and the contract (lines 10 to 15) bears the objection out. The new record gives the list whole; the rate and the rebuild have records of their own.')
corrects('fault_reading','fault','AM','referee\'s `theta_-` took the wrong sign; the kernel\'s is the whole plane\'s, as G-CHARGE read it against the host\'s','was the referee\'s fault and not the kernel\'s','The amendment never says the fault was not the kernel\'s; it says the kernel\'s theta_- is the whole plane\'s. The withdrawn record also held as measured a diagnosis written after the red run by the session that ran the gates, with no author and no review. A second reader objected on 2026-12-18 and the amendment (lines 16 to 21) bears the objection out. The new record keeps to the amendment\'s words and holds them open.')
corrects('amend1_ruling','amend1_choice','GANTT','owed are the same amendment for the processor path, its read and `d_tot`','freeze the amendment','The withdrawn record read GANTT row B3\'s "Next: freeze the amendment" as a next step for amendment 1. In the row those words follow the owed amendment for the processor path, item for item; of amendment 1 the row says only that it was written after the look. A second reader objected on 2026-12-18 and the row bears the objection out. What the amendment sets is unchanged in the new record.')
NL=len(recs)-NS-NC-NU
for f in glob.glob(OUT+'/records/*.json'): os.remove(f)
for r in recs:
    json.dump(r,open('%s/records/%s.json'%(OUT,r['id']),'w'),indent=1,ensure_ascii=False); open('%s/records/%s.json'%(OUT,r['id']),'a').write('\n')
with open(OUT+'/quotes.tsv','w') as f:
    f.write('record\tquote\tfile\tline\n')
    for q in quotes: f.write('%s\t%s\t%s\t%d\n'%q)
print('statements',NS,'comparisons',NC,'uses',NU,'links',NL,'quotes',len(quotes))
