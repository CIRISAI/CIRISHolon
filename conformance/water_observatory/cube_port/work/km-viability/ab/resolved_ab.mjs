// The world-model draft's resolved tier (world-model.md:229, default px 6 at :853; cap 512 blocks at :171, :229):
// smallest tier whose site is at least px pixels, then raised while the drawn blocks number more than the cap.
const K = 4*Math.sqrt(Math.log(2))/3, SITE = K*1.616255e-35/2;
for (const screen of [1000, 4000]) for (const px of [1, 3, 6]) {
  const mPerPx = 1000/screen;
  let J = Math.ceil(Math.log(px*mPerPx/SITE)/Math.log(3) - 1e-12);
  const site = (j)=>3**j*SITE;
  const across = (j)=>1000/site(j);
  let Jf = J; while (across(Jf)**2 > 512) Jf++;
  let Jc = J; while (across(Jc)**3 > 512) Jc++;
  console.log(`${screen} px, px ${px}: resolved tier ${J} (site ${site(J).toExponential(4)} m = ${(site(J)/mPerPx).toFixed(2)} px; ${across(J).toFixed(1)} sites across 1 km; face ${across(J)**2 .toExponential(3)} blocks, cube ${(across(J)**3).toExponential(3)}); raised for 512 blocks: face tier ${Jf} (${(across(Jf)**2).toFixed(0)} blocks), cube tier ${Jc} (${(across(Jc)**3).toFixed(0)} blocks)`);
}
