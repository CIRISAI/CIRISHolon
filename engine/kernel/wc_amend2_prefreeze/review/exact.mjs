// exact rationals from f64 bits: value = num / 2^1100 as BigInt
const S=1100n;
export function toBig(x){ if(x===0) return 0n; const buf=new DataView(new ArrayBuffer(8)); buf.setFloat64(0,x); const hi=buf.getUint32(0), lo=buf.getUint32(4);
 const sign=hi>>>31?-1n:1n; const ex=(hi>>>20)&0x7ff; let mant=(BigInt(hi&0xfffff)<<32n)|BigInt(lo); let e2;
 if(ex===0){e2=-1074n;} else {mant|=1n<<52n; e2=BigInt(ex)-1075n;} return sign*(mant<<(S+e2)); }
export const SCALE=1n<<S;
export const toNum=b=>{ // approx to double
 const neg=b<0n; let a=neg?-b:b; if(a===0n) return 0; const bits=a.toString(2).length; const sh=BigInt(Math.max(0,bits-60)); const m=Number(a>>sh); return (neg?-1:1)*m*2**(Number(sh)-Number(S)); };
