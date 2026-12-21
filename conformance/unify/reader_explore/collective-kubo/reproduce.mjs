// Reproduce one number of each committed record with the committed hosts.
// Run: nice -n 19 taskset -c 0-1 node reproduce.mjs     (workers <= 2)
const K=new URL('../../../../engine/kernel/', import.meta.url).pathname;
const {collective,pairReturn,transverseReturn,addedReturn}=await import(K+'collective.mjs');
const {addition,current}=await import(K+'channels.mjs');
const {boxes}=await import(K+'collective_boxes.mjs');
const {sample,cluster}=await import(K+'clusters.mjs');
const distance=(x,y)=>Math.max(...x.map((v,i)=>Math.abs(v-y[i])));
const t0=performance.now();
const say=(name,obj)=>console.log(JSON.stringify({name,...obj}));

// 1. collective (RCA_COLLECTIVE1, collective.out line 3)
{ const cfg={N:3,L:6,beats:2,axis:1,source:0.013};
  const ref=(await sample(cfg)).at(-1), y=collective({...cfg,rank:2});
  say('collective N=3 L=6 beats=2 rank=2',{error:distance(y.values,ref),dim:y.dim,mass:y.mass,
    record:{error:1.1368683772161603e-13,dim:2970,mass0:0.9897266267489815}}); }
// 2. pairReturn (RCA_PAIR_RETURN1, pair_return.out bench line)
{ const cfg={N:3,L:12};
  const ref=(await sample(cfg))[0], y=pairReturn({...cfg,depth:1});
  say('pairReturn N=3 L=12 depth=1',{delta:distance(y.values,ref),dim:y.dim,MiB:y.MiB,norms:y.norms,maxBound:y.bound[8],
    record:{delta:0.0000032025316158978967,dim:2600,MiB:3.25,norm0:0.12998738111876146}}); }
// 3. transverseReturn, two labels (collective.out last four lines)
for(const [L,rec] of [[6,1.0008368192282722],[12,13.927636838109775],[18,23.80793370774066],[24,28.58014124283725]]) {
  const s=performance.now(), r=transverseReturn({N:2,L});
  say(`transverseReturn N=2 L=${L}`,{...r,record:rec,diff:r.tangentNorm2-rec,ms:performance.now()-s}); }
// 4. addedReturn against channels.addition and current (collective.out axis lines)
{ const cfg={N:2,L:4,axis:0,transverse:1,beats:2,k:0.17};
  const r=transverseReturn(cfg), ref=(await current(cfg)).at(-1);
  const a=addedReturn(cfg), b=(await addition(cfg)).at(-1);
  say('addedReturn/transverseReturn vs channels, N=2 L=4 beats=2',{linkError:distance(r.second,ref.second),
    additionError:distance(a,b),addedReturn:a,record:{linkError:9.783840404509192e-16,additionError:2.731148640577885e-14}}); }
// 5. clusters response (clusters.out bench L=6; causal.out L=6)
{ const res=await cluster({L:6,populations:[3],workers:2});
  const last=res.runs[0].series[0].orders.at(-1);
  say('cluster L=6 N=3 order=3',{ok:last.ok,tail:last.tail,maxBound:Math.max(...last.bound),estimate:last.estimate,
    record:{z:0.9996334997395512,d1:11.992524510463012,d2:-143.89904851662976}}); }
// 6. channels addition (channels.out)
say('addition N=2 L=4 k=0 beats=2',{series:await addition({N:2,L:4,k:0,beats:2}),
  record:[[0.9994601014048744,0.0027178032107502375],[0.9978508830675852,0.005384800258866374]]});
// 7. channels current (channels.out)
for(const [axis,transverse,rec] of [[0,1,3.9973086987878768],[1,2,4.014111093577957],[2,0,4.00015553072989]]) {
  const [r]=await current({N:2,L:4,axis,transverse,workers:2});
  say(`current N=2 L=4 axis=${axis} transverse=${transverse}`,{...r,record:rec,diff:r.tangentNorm2-rec}); }
// 8. boxes at N/L^3 = 1/72 (collective.out rank 1, pair_return.out depth 1)
{ const targets=[6,12,18,24].map(L=>({L,N:L**3/72}));
  for(const cut of [{rank:0},{rank:1},{depth:1}]) {
    const s=performance.now();
    for(const row of await boxes({targets,workers:2,...cut}))
      say('boxes 1/72',{L:row.L,N:row.N,...cut,side:row.side,sampled:row.sampled,maxDim:row.maxDim,maxMiB:row.maxMiB,
        tail:row.tail,maxBound:Math.max(...row.bound),ok:row.ok,z:row.estimate?.[2]??null});
    say('boxes batch',{...cut,ms:performance.now()-s}); } }
say('done',{totalMs:performance.now()-t0});
