// Independent populations share the same causal cube. Schedule each once,
// then reduce in increasing population order regardless of worker count.
import {Worker,workerData,parentPort} from 'node:worker_threads';
import {collective} from './collective.mjs';

if(workerData?.collective) {
  parentPort.postMessage(workerData.collective.map(job=>collective(job)));
}

async function batch(jobs,workers) {
  if(workers===1) return jobs.map(job=>collective(job));
  const pool=[], rows=[];
  try {
    for(let i=0;i<Math.min(jobs.length,workers);i++) {
      const collective=jobs.filter((_,j)=>j%workers===i);
      const w=new Worker(new URL(import.meta.url),{workerData:{collective}});
      pool.push(w);
      rows.push(new Promise((resolve,reject)=>{
        w.once('message',resolve);
        w.once('error',reject);
        w.once('exit',code=>reject(new Error(`collective worker exited: ${code}`)));
      }));
    }
    const parts=await Promise.all(rows);
    return jobs.map((_,j)=>parts[j%workers][Math.floor(j/workers)]);
  } finally { await Promise.all(pool.map(w=>w.terminate())); }
}

export async function boxes({targets,workers=1,limit=20,rank=1,axis=0,beats=1,theta=Math.PI/24,q=-1/3}) {
  if(!Array.isArray(targets)||!targets.length||!Number.isInteger(workers)||workers<1||workers>4||
      !Number.isInteger(rank)||rank<0||rank>191||
      !Number.isInteger(limit)||limit<1||limit>192||!Number.isInteger(beats)||beats<1||beats>256)
    throw new RangeError('invalid collective run');
  const jobs=[], index=new Map();
  const plans=targets.map(({L,N})=>{
    if(!Number.isInteger(L)||L<2||L%2||L>65534||!Number.isInteger(N)||N<1||N>192)
      throw new RangeError('invalid box');
    const side=Math.min(L,12*beats), p=(side/L)**3/8, ids=[];
    for(let i=1;i<=Math.min(limit,N);i++) {
      const key=`${side}/${i}`;
      if(!index.has(key)) {
        index.set(key,jobs.length);
        jobs.push({L:side,N:i,rank,axis,beats,theta,q});
      }
      ids.push(index.get(key));
    }
    return {L,N,side,p,ids};
  });
  const samples=await batch(jobs,workers);
  return plans.map(({L,N,side,p,ids})=>{
    const sum=Array(9).fill(0), excitation=Array(9).fill(0);
    let tail=0,prob=(1-p)**(N-1),maxMiB=0,maxDim=0;
    for(let i=0;i<N;i++) {
      if(i<ids.length) {
        const row=samples[ids[i]];
        if(!row.values.every(Number.isFinite)||!row.mass.every(Number.isFinite)||
            Math.abs(row.mass.reduce((a,b)=>a+b,0)-1)>1e-11)
          throw new Error('invalid collective sample');
        maxMiB=Math.max(maxMiB,row.MiB); maxDim=Math.max(maxDim,row.dim);
        for(let j=0;j<9;j++) {
          sum[j]+=prob*row.values[j];
          excitation[j]+=prob*row.bound[j];
        }
      } else tail+=prob;
      prob*=p/(1-p)*(N-1-i)/(i+1);
    }
    const bound=excitation.map((x,j)=>x+tail*(12*beats)**Math.floor(j/3));
    const ok=bound.every(x=>x<=1e-6);
    return {L,N,side,rank,sampled:ids.length,maxDim,maxMiB,tail,excitation:excitation[8],
      bound,ok,estimate:ok?sum:null};
  });
}
