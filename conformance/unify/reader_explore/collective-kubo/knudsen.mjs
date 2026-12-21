// Arithmetic on the run numbers: what the measured short-time loss coefficient would imply IF it were a rate.
// kappa in site^3 per beat (loss per beat per unit partner density); a label moves 6 sites per beat per axis.
for(const kappa of [0.11,0.16,0.30,0.40]) for(const rho of [1/72,1/8,2.7e-5]) {
  const gamma=kappa*rho, path=6/gamma, q24=2*Math.PI/24, Lhydro=2*Math.PI*path;
  console.log(JSON.stringify({kappa,rho:+rho.toExponential(3),lossPerBeat:+gamma.toExponential(3),beatsBetween:+(1/gamma).toExponential(3),
    pathSites:+path.toExponential(3),pathCells:+(path/2).toExponential(3),qPathAtL24:+(q24*path).toExponential(3),
    boxSideForQPathOne_sites:+Lhydro.toExponential(3),labelsInThatBox:+(rho*Lhydro**3).toExponential(3)}));
}
