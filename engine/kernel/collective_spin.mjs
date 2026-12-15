// Exact small-cell comparison: coupled-spin WASM vs Cartesian pair sum.
import assert from 'node:assert/strict';
const add=([a,b],[c,d])=>[a+c,b+d];
const mul=([a,b],[c,d])=>[a*c-b*d,a*d+b*c];
const scale=(s,[a,b])=>[s*a,s*b];
const conj=([a,b])=>[a,-b];
const zeros=n=>Array.from({length:n},()=>[0,0]);
const theta=Math.PI/24;

// Recursively couple spin j/2 to a new spin 1/2. Each Map is a separate
// multiplet; retaining its path keeps repeated representations distinct.
export function basis(n) {
  const c=Math.sqrt((1+1/Math.sqrt(3))/2), s=Math.sqrt((1-1/Math.sqrt(3))/4);
  const spin=[[[c,0],[s,s]],[[-s,s],[c,0]]];
  let paths=[{j:0,states:new Map([[0,[[1,0]]]])}];
  for(let level=0;level<n;level++) {
    const next=[];
    for(const {j,states} of paths) for(const J of [j+1,j-1]) {
      if(J<0) continue;
      const coupled=new Map();
      for(let M=-J;M<=J;M+=2) {
        const out=zeros(2**(level+1));
        const a=Math.sqrt((j+1+M)/(2*(j+1))), b=Math.sqrt((j+1-M)/(2*(j+1)));
        const cg=J>j?[a,b]:[-b,a];
        for(let t=0;t<2;t++) {
          const old=states.get(M-1+2*t);
          if(!old) continue;
          for(let i=0;i<old.length;i++) for(let k=0;k<2;k++) {
            const p=2*i+k;
            out[p]=add(out[p],scale(cg[t],mul(old[i],spin[t][k])));
          }
        }
        coupled.set(M,out);
      }
      next.push({j:J,states:coupled});
    }
    paths=next;
  }
  return paths.flatMap(({j,states})=>Array.from(states,([m,v])=>({j,m,v})));
}

// Cartesian generator: P_singlet=(I-SWAP)/2, A=(X+Y+Z)/sqrt(3).
export function cartesian(n,q,omit=false) {
  const d=2**n, H=Array.from({length:d},()=>zeros(d));
  const A=[[1,0],[1,-1],[1,1],[-1,0]];
  for(let i=0;i<n;i++) for(let j=0;j<i;j++) {
    if(omit && i===2 && j===1) continue;
    for(let x=0;x<d;x++) {
      const a=(x>>i)&1, b=(x>>j)&1;
      if(a!==b) {
        H[x][x][0]+=0.5;
        H[x^(1<<i)^(1<<j)][x][0]-=0.5;
      }
      for(let u=0;u<2;u++) for(let v=0;v<2;v++) {
        const y=x^((a^u)<<i)^((b^v)<<j);
        H[y][x]=add(H[y][x],scale(q/3,mul(A[2*u+a],A[2*v+b])));
      }
    }
  }
  return x=>{
    let term=x, sum=x;
    for(let r=1;r<=40;r++) {
      term=H.map(row=>mul([0,-theta/r],row.map((h,i)=>mul(h,term[i])).reduce(add)));
      sum=sum.map((z,i)=>add(z,term[i]));
    }
    return sum;
  };
}

export function checkLocal(w) {
  const batch=new Float64Array(w.memory.buffer,w.local_ptr(),65536);
  for(const [n,j,m,len] of [[3,2,0,1],[2,2,1,1],[3,1,-3,1],[2,4,0,1],[1,1,1,32769]])
    assert.notEqual(w.local_contact(n,j,m,theta,0,len),0);
  let plant=0;
  for(let n=1;n<=5;n++) {
    const axes=basis(n), d=2**n;
    assert.equal(axes.length,d);
    let err=0, reverse=0;
    for(const q of [0,-1/3,2/3]) {
      const ref=cartesian(n,q), bad=n===3 && q===-1/3 ? cartesian(n,q,true) : null;
      const cols=Array.from({length:d},()=>zeros(d));
      for(const {j,m,v} of axes) {
        // One batch contains the projections of all Cartesian basis inputs.
        batch.set(v.flatMap(conj));
        assert.equal(w.local_contact(n,j,m,theta,q,d),0);
        for(let x=0;x<d;x++) for(let i=0;i<d;i++)
          cols[x][i]=add(cols[x][i],mul(v[i],[batch[2*x],batch[2*x+1]]));
        assert.equal(w.local_contact(n,j,m,-theta,q,d),0);
        for(let i=0;i<d;i++) reverse=Math.max(reverse,Math.hypot(batch[2*i]-v[i][0],batch[2*i+1]+v[i][1]));
      }
      for(let x=0;x<d;x++) {
        const e=zeros(d); e[x][0]=1;
        const delta=y=>Math.max(...y.map(([r,s],i)=>Math.hypot(r-cols[x][i][0],s-cols[x][i][1])));
        err=Math.max(err,delta(ref(e)));
        if(bad) plant=Math.max(plant,delta(bad(e)));
      }
    }
    console.log(`local N=${n} error=${err} reverse=${reverse}`);
    assert(err<1e-13 && reverse<1e-13);
  }
  console.log('omitted overlapping pair',plant);
  assert(plant>1e-13);
}
