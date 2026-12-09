import fs from 'fs';import path from 'path';
const root=process.env.HOME+'/.local/share/holon/array_drive1/p0';const dir=path.join(root,'block05_a1');
const b=fs.readFileSync(path.join(dir,'slot2_try0.adg'));const nb=Number(b.readBigUInt64LE(4)),k=Number(b.readBigUInt64LE(12));const sms=[];for(let i=0;i<k;i++)sms.push(Number(b.readBigUInt64LE(20+8*i)));let o=20+8*k;
const st={};for(const s of sms){let sum=0,n=0,hist={};for(let i=0;i<nb;i++){const v=b.readUInt16LE(o+2*i);if(v>0){sum+=v;n++;hist[v]=(hist[v]||0)+1}}o+=2*nb;const top=Object.entries(hist).sort((a,b)=>b[1]-a[1]).slice(0,3).map(([v,c])=>`${v}:${(c/n*100).toFixed(0)}%`).join(' ');st[s]={mean:sum/n,top,filled:n/nb};}
const show=l=>l.forEach(s=>console.log(`  SM ${s}: mean stored value ${st[s].mean.toFixed(2)}, most common values ${st[s].top}, bins filled ${(st[s].filled*100).toFixed(1)} %`));
console.log('one ordinary trial; the stored bin value (twice the mean sample time in the grid\'s unit)');console.log(' lone pairs');show([26,27,54,55,68,69]);console.log(' class of four');show([12,13,34,35]);console.log(' ordinary');show([8,9,22,23,40,41]);
