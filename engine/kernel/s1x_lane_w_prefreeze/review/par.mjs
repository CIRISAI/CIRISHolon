// spec's restated interp value vs Rust's left-to-right form; random inputs, off any staked point
let diff=0, N=200000;
for (let k=0;k<N;k++){
  const u=Math.random(), yj=Math.random()*2-1, yj1=Math.random()*2-1, m0=Math.random()-0.5, m1=Math.random()-0.5;
  const u2=u*u, u3=(u*u)*u;
  const rust = (((2.0*u3 - 3.0*u2 + 1.0)*yj + (u3 - 2.0*u2 + u)*m0) + (-2.0*u3 + 3.0*u2)*yj1) + (u3-u2)*m1;
  const spec = ((((((2.0 * u3) - (3.0 * u2)) + 1.0) * yj) + ((((u3 - (2.0 * u2)) + u) * m0))) + ((((-2.0) * u3) + (3.0 * u2)) * yj1)) + ((u3 - u2) * m1);
  if (!Object.is(rust,spec)) diff++;
  // der(0), der(n-1)
  const a=Math.random(),b=Math.random(),c=Math.random();
  const r0 = -3.0*a + 4.0*b - c, s0 = ((((-3.0) * a) + (4.0 * b)) - c);
  const r1 = 3.0*a - 4.0*b + c, s1 = (((3.0 * a) - (4.0 * b)) + c);
  if (!Object.is(r0,s0)||!Object.is(r1,s1)) diff++;
  // WP8: u*(u*u) vs (u*u)*u
}
let wp8=0; for (let k=0;k<N;k++){const u=Math.random(); if ((u*u)*u !== u*(u*u)) wp8++;}
let wp6=0; for (let k=0;k<N;k++){const c=1e-3+Math.random()*9e-3, y=0.3+Math.random()*0.5; if ((c*y)*y !== c*(y*y)) wp6++;}
console.log({diff, wp8_share: wp8/N, wp6_share: wp6/N});
// JS semantics of unary minus on a literal equals (-3.0)*a: yes, -3.0*a parses as (-3.0)*a.
