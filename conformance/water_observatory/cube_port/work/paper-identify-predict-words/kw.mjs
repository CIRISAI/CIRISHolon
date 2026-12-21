import fs from 'node:fs';
const file = '/home/user/cirisai/cirisholon/papers/one_walk/one_walk.tex';
const lines = fs.readFileSync(file, 'utf8').split('\n');
const kws = ['acuity','water','fluid','viscos','atom','chemi','molecul','bulk','temperature','heat','thermal','hot','many','bodies','body','holon','closure','closed','coheren','lasts','scale','phase','reader','liquid','gas','solid','dens','pressure','entropy','kelvin',' K ','hydrogen','oxygen','H2O','bond','electron','proton','neutron','nucle','degree','resol','coarse','fine','zoom','level','tier','size','large','small'];
for (const kw of kws) {
  const re = new RegExp(kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
  const inRange = [], outRange = [];
  lines.forEach((l, i) => { const n = i + 1; if (re.test(l)) (n >= 919 ? inRange : outRange).push(n); });
  // skip Appendix F table rows for 'holon' noise
  const show = inRange.filter(n => !(kw === 'holon' && n >= 1537 && n <= 1806));
  console.log(kw.padEnd(12), 'in[919..2256]=' + inRange.length, 'out=' + outRange.length, show.length <= 60 ? show.join(',') : show.slice(0,60).join(',') + ',...');
}
