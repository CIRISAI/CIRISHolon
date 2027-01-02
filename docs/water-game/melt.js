// The drawing of planets that are not hard (soft.js). draw.js calls this for a world of kind `soft`.
// A body that is still whole is a ball of points that is put where the body is, turned and drawn out as it is, and pushed in and out by the 49
// smooth shapes of its skin. Its real map lies on it by the ball's own ways out, so the lands go along when it is stretched. A small map of six
// sides, 12 by 12 each, says where the crust still holds, how hot it is there, and how far it is cracked.
// Everything else is parcels: each lays a small ball into a picture of distances, that picture is smoothed (van der Laan, Green and Sainz 2009),
// and the skin that comes out glows by its warmth, in the colours of a black body. Below some 2,300 K a dark skin sets on it in plates, and light
// comes through the cracks between them. The pattern of the plates is made from a number that every parcel carries, so it goes along with the flow.
import { KINDS } from './stuff.js';
import { PER_THING } from './side.js';
import { FIRE_F, HOLE_F } from './globe.js';

const BLAZE = `
vec3 blaze(float T){ float e=clamp((T-720.)/1700.,0.,1.95), c=T*.84+60.; return vec3(1.,clamp((c-800.)*.0002,0.,.66),pow(clamp((c-1900.)/2100.,0.,1.),1.6)*.38)*pow(e,1.85)*1.42; }
// the skin of lava, or of rock where it is cold. hue: what it is made of (0 the Earth's rock, .33 the Moon's, .66 that of Mars, 1 iron). p: a number for the plate that this place lies on, how near it is to the plate's edge, and the same for the small ones
vec3 rock_of(float hue){ return hue<.33?mix(vec3(.085,.075,.068),vec3(.2,.19,.175),hue*3.):hue<.66?mix(vec3(.2,.19,.175),vec3(.25,.105,.05),hue*3.-1.):mix(vec3(.25,.105,.05),vec3(.17,.165,.17),hue*3.-2.); }
vec3 lava(vec3 X, vec3 n, vec3 v, float T, vec4 p, float hue, float s){
  float f=noise(X*2.3+p.x*9.), g=noise(X*6.1+p.z*7.), cold=smoothstep(2350.,1250.,T), a=fract(p.x*7.31), b=fract(p.z*5.17), set=smoothstep(-.16,.16,cold*1.4-.2-a*.62-b*.2-f*.18+.1*(g-.5)), glow_=smoothstep(780.,1150.,T), calm=smoothstep(3300.,1900.,T);
  float here=T*(1.+calm*(.1*a+.07*b-.085-(1.-set)*(.05*p.y+.025*p.w))+.1*(f-.5)+.05*(g-.5)); here=mix(here,T*(.5+.08*a+.1*g),set); here=mix(here,min(T*1.25+260.,3300.),max(p.y,p.w*.55*smoothstep(1000.,1500.,T))*set*glow_);
  float nv=clamp(dot(n,v),0.,1.), dl=dot(n,sun); vec3 rock=rock_of(clamp(hue,0.,1.))*(.55+.4*f+.4*g+.2*a)*(1.-.45*max(p.y,p.w*.6)); vec3 h=normalize(v+sun); vec3 lit=rock*(around(n)+light*max(dl,0.)*s*.62+embers(X,n)*.5)+light*s*step(0.,dl)*pow(max(dot(n,h),0.),24.)*.035;
  here*=mix(1.,(.5+.46*pow(nv,.8))*(.93+.14*f),smoothstep(1900.,3000.,T)); return lit+blaze(here)*(.5+.5*nv); } // white-hot melt looks cooler towards its rim, as the sun does: without that it is a flat white shape
`;

// ---- a body that is whole. X0: its middle. A: its turn and its stretch, B: the same for ways that stand on the skin. sh: the shares of x^a y^b z^c in how far out the skin reaches
const BODY_V = `
layout(location=0) in vec3 y; uniform mat4 V, P; uniform vec3 X0; uniform mat3 A, B; uniform vec4 sh[13]; uniform float grow; out vec3 X, N, D; out float Z;
void main(){ float p[7], q[7]; p[0]=q[0]=1.; for(int i=1;i<7;i++){ p[i]=p[i-1]*y.x; q[i]=q[i-1]*y.y; } float r=0.; vec3 g=vec3(0); int k=0;
  for(int l=0;l<=6;l++) for(int c=0;c<2;c++) for(int a=0;a<=l-c;a++){ int b=l-c-a; float s=sh[k>>2][k&3], z=c==1?y.z:1., m=s*p[a]*q[b]; k++; r+=m*z; if(a>0) g.x+=s*float(a)*p[a-1]*q[b]*z; if(b>0) g.y+=s*float(b)*p[a]*q[b-1]*z; if(c==1) g.z+=m; }
  r=clamp(r,.5,1.6); g-=y*dot(g,y); D=y; N=B*(y-g/r); X=X0+A*(y*r*grow); vec4 e=V*vec4(X,1.); Z=-e.z; gl_Position=P*e; }`;
const BODY_F = `
in vec3 X, N, D; in float Z; uniform vec3 eye, sunOwn; uniform mat3 A1; uniform samplerCube tSkin; uniform sampler2D tMap, tMoon; uniform int face; uniform vec4 now; out vec4 o; // now: how much of the seas has boiled away, how far apart the dots of the maps lie, whether it is a picture for the tray, whether lava lies right under it
vec3 hash3(vec3 p){ p=fract(p*vec3(.1031,.1030,.0973)); p+=dot(p,p.yxz+33.33); return fract((p.xxy+p.yxx)*p.zyx); }
// how far a place is from the seam between the two points nearest to it (Worley 1996)
float seam(vec3 q){ vec3 i=floor(q), f=q-i; float a=9., b=9.; for(int z=-1;z<=1;z++) for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ vec3 c=vec3(x,y,z), r=c+hash3(i+c)-f; float d=dot(r,r); if(d<a){ b=a; a=d; } else if(d<b) b=d; } return sqrt(b)-sqrt(a); }
vec3 moonAt(vec2 u, float k, float lod){ return textureLod(tMoon,vec2(u.x,(clamp(u.y,.006,.994)+k)/3.),lod).rgb; }
void main(){ vec3 d=normalize(D), a=abs(d), w=d/max(max(a.x,a.y),a.z); vec4 f=texture(tSkin,w*(1.25-.25*w*w)); float dry=now.x, fine=max(length(dFdx(d)),length(dFdy(d))), c0=max(length(d.xy),.03), lod=log2(max(max(fine*163.,.2/c0),1.));
  float n1=noise(d*9.), n2=noise(d*23.+5.), n3=noise(d*57.+9.), grain=n1*.5+n2*.32+n3*.18, left=f.g+(grain-.5)*step(f.g,.97)*.9; if(left<.5) discard;
  vec3 N0=normalize(N), v=normalize(eye-X), tilt=vec3(0), c; vec2 u=lay(d); vec3 E=vec3(-d.y,d.x,0.)/c0, U=cross(d,E); float e=exp2(lod)/1024., land=1., rough=1., cl=0., lights=0., metal=0.;
  if(face<2){ vec4 m=more(d,lod); float h=m.r, hx=textureLod(tMore,u+vec2(e,0),lod).r-textureLod(tMore,u-vec2(e,0),lod).r, hy=textureLod(tMore,u+vec2(0,e),lod).r-textureLod(tMore,u-vec2(0,e),lod).r; tilt=-(E*hx/c0-U*hy*2.)*(face==0?.026:.036)/e/6.2832; c=pow(textureLod(tMap,u,lod).rgb,vec3(2.2)); cl=clouds(d,min(lod,3.));
    if(face==0){ land=smoothstep(.1,.24,h); float shelf=smoothstep(.0,.3,more(d,3.8).r); vec3 sea=mix(mix(vec3(.004,.02,.062),vec3(.012,.082,.13),shelf),vec3(.085,.066,.05)*(.6+.8*grain),smoothstep(.1,.75,dry+(n2-.5)*.5*step(.02,dry))); c=mix(c*(.92+.16*n3),vec3(.16,.115,.08)*(.5+grain),dry*.85); c=mix(sea,c,land); lights=m.g; tilt*=land; rough=max(land,smoothstep(.2,.6,dry)); } else { c*=.9+.2*n3; cl*=.25; } }
  else { float k=.5, h=moonAt(u,1.,max(lod-1.,0.)).r; vec2 q=vec2(e*2.,0); float l1=max(lod-1.,0.), hx=moonAt(u+q,1.,l1).r-moonAt(u-q,1.,l1).r, hy=moonAt(u+q.yx,1.,l1).r-moonAt(u-q.yx,1.,l1).r; tilt=-(E*hx/c0-U*hy*2.)*.03/(e*2.)/6.2832; if(face==2) c=pow(moonAt(u,0.,l1),vec3(2.2))*1.05; else { c=vec3(.3,.275,.25)*(.35+1.1*h); metal=.7; } }
  // the crust: burnt where it grew hot, torn where the ground is drawn out, and glowing at its edges
  float hot=f.b, burnt=smoothstep(480.,1050.,hot+(n2-.5)*300.), k=f.a, open_=0., near_=0.; if(k>.01){ vec3 q=d*2.7+.34*vec3(n1,noise(d*9.+17.),noise(d*9.+31.))+.1*vec3(n2,noise(d*23.+17.),noise(d*23.+31.)); float wide=(.012+.1*k*k)*smoothstep(0.,.12,k), s1=seam(q); open_=1.-smoothstep(wide*.35,wide,s1); near_=fall(wide,wide+.16*k,s1); if(k>.25){ float w2=wide*.75*smoothstep(.25,.7,k), s2=seam(q*2.6+7.); open_=max(open_,(1.-smoothstep(w2*.35,w2,s2))*.9); near_=max(near_,.6*fall(w2,w2+.14*k,s2)); } }
  c=mix(c,vec3(.03,.026,.024)*(.5+grain),burnt*.93); c=mix(c,vec3(.035,.03,.028),max(near_*.55,open_)); tilt*=1.-burnt*.6; cl*=(1.-.9*burnt)*smoothstep(.5,.8,left)*(1.-smoothstep(.3,.8,k)*.75); vec3 n=normalize(N0+A1*tilt);
  float dl=dot(N0,sun), nl=max(dot(n,sun),0.), day=smoothstep(-.06,.2,dl), s=now.z>.5?1.:shade(X,N0), so=dot(d,sunOwn); vec3 warm=face==2||face==3?vec3(1):mix(vec3(1.,.5,.25),vec3(1),smoothstep(0.,.35,dl)); float dark=face<2&&now.z<.5?clouds(normalize(d+sunOwn*.075/max(so,.3)),2.4)*(1.-dry*.5)*(face==1?.25:1.):0.; vec3 su=light*warm*day*s*(1.-.6*dark), em=embers(X,n), air=around(N0);
  vec3 h_=normalize(v+sun); float shine=max(dot(n,h_),0.), nv=clamp(dot(n,v),0.,1.); vec3 col=c*(1.-metal*.6)*(air+su*nl*.62+em)+metal*c*su*pow(shine,14.)*nl*1.6; if(face==0) col+=su*(pow(shine,420.)*.55+pow(shine,40.)*.055)*(1.-rough)+air*.3*pow(1.-nv,4.)*(1.-rough);
  float night=1.-smoothstep(-.16,.04,dl); col+=vec3(1.,.7,.38)*pow(lights,2.3)*land*night*1.5*(1.-smoothstep(.0,.25,dry+k+burnt))*(1.-now.z);
  float lit=(.5+.5*max(dl,0.))*(1.-.5*clamp(clouds(normalize(d+sunOwn*.03),min(lod,3.)+.6)-cl*.55,0.,1.)*step(.01,cl)); vec3 smoke=mix(vec3(.97,.985,1.),vec3(.3,.25,.22),smoothstep(.1,.8,dry)); col=mix(col,smoke*(air*.9+light*warm*smoothstep(-.12,.24,dl)*lit*.37*mix(.6,1.,s)+em*.5),cl*mix(.3,.95,smoothstep(-.12,.24,dl))*min(1.,nv*3.));
  float edge=1.-smoothstep(.5,.72,left), T=max(hot*(.72+.5*n2),max(edge*1750.,max(open_*(1450.+650.*k),near_*near_*(700.+420.*k)))*now.w); col+=blaze(T);
  o=vec4(col,1.); }`;
// ---- the air of a body, seen from outside: a bright edge that fades upwards. airIs: its colour and how much of it there is. high: how far up it is drawn, in shares of the body
const AIR_F = `
in vec3 X, N, D; in float Z; uniform vec3 eye; uniform vec2 px, clip; uniform vec4 airIs; uniform float high; uniform sampler2D tDepth, tLava; out vec4 o;
void main(){ vec3 n=normalize(N), v=normalize(eye-X); float nv=dot(n,v); if(nv<=0.) discard; float free=1.; if(px.x>0.){ vec2 u=gl_FragCoord.xy*px; float q=texture(tDepth,u).r, zs=clip.x*clip.y/(clip.y-q*(clip.y-clip.x)); vec4 a=texture(tLava,u); if(a.a>.4) zs=min(zs,a.z/a.a); free=smoothstep(-.5,.1,zs-Z); if(free<=0.) discard; }
  float b=(1.+high)*sqrt(max(0.,1.-nv*nv)), dl=dot(n,sun), w=(b<1.?.06+.8*pow(b,9.):exp(-(b-1.)/(high*.24))*smoothstep(0.,.06,nv))*airIs.a*smoothstep(-.24,.2,dl)*free; vec3 c=mix(vec3(1.,.36,.12),airIs.rgb,smoothstep(-.1,.3,dl))*(.25+.95*max(dl,0.)); o=vec4(c*w,w*.45); }`;

// ---- parcels. Their u16: warmth 6 bits (from 250 K on, 60 K a step), stuff 2, how large they are drawn 2, a number of their own 6
const DROP = `
layout(location=0) in uvec4 a; uniform mat4 V, P; uniform float tall, size; out vec3 mid; out float R; flat out vec4 of;
void main(){ int b=int(a.w), tone=(b>>6)&3; float full=float((b>>8)&3)/3.; of=vec4(250.+60.*float(b&63),tone==0?0.:tone==1?.33:tone==2?.66:1.,full,float(b>>10)/63.); vec4 e=V*vec4(vec3(a.xyz)/256.-100.,1.); mid=e.xyz; R=size*mix(.42,1.,full)*(tone==3?.82:1.); gl_Position=P*e; gl_PointSize=max(1.,R*P[1][1]*tall/gl_Position.w); }`;
const DROP_Z = `in vec3 mid; in float R; uniform mat4 P; out float o; void main(){ vec2 q=gl_PointCoord*2.-1.; float d=dot(q,q); if(d>1.) discard; float z=mid.z+R*sqrt(1.-d); gl_FragDepth=(P[2][2]*z+P[3][2])/(-z)*.5+.5; o=-z; }`;
const DROP_SUN = `flat in vec4 of; void main(){ if(of.z<.1) discard; vec2 q=gl_PointCoord*2.-1.; if(dot(q,q)>1.) discard; }`;
const DROP_SUM = `in vec3 mid; in float R; flat in vec4 of; uniform sampler2D tLava; uniform vec2 px; out vec4 o;
void main(){ vec2 q=gl_PointCoord*2.-1.; float d=1.-dot(q,q); if(d<=0.) discard; vec4 w=texture(tLava,gl_FragCoord.xy*px); float z=w.a>.02?w.z/w.a:-mid.z, t=d*d*exp(-max(0.,-mid.z-z-.3)*1.5)+.002; o=vec4(of.x*.001,0.,of.y,1.)*t; }`;
// the plates: every place takes the number of the parcel that is nearest to it (the last two numbers), and that of the nearest one out of the fifth part of them (the first two)
const DROP_PLATE = `in vec3 mid; in float R; flat in vec4 of; uniform sampler2D tLava; uniform vec2 px; uniform float wide; out vec4 o;
void main(){ if(wide>1.5&&of.w>.19) discard; vec2 q=gl_PointCoord*2.-1.; float d=1.-dot(q,q); if(d<=0.) discard; vec4 w=texture(tLava,gl_FragCoord.xy*px); float z=w.a>.02?w.z/w.a:-mid.z, k=clamp((-mid.z-z)/R,0.,1.), t=exp(18.*(d-1.)-9.*k*k); o=wide>1.5?vec4(of.w*5.2*t,t,0.,0.):vec4(0.,0.,of.w*t,t); }`;
// the outline: single parcels stand out of it as bumps. A place belongs to the lava where about half of what is near it does
const TRIM_F = `
in vec2 uv; uniform sampler2D tLava; uniform vec2 px; uniform float cell, away; out vec4 o; // cell: how many dots a cell is wide, one cell from the eye
void main(){ vec4 s=texture(tLava,uv), a=s; float k=clamp(cell*.38/(s.a>.5?s.z/s.a:away),1.,12.); for(int i=0;i<12;i++){ float t=float(i)*2.39996, r=sqrt((float(i)+.6)/12.); a+=texture(tLava,uv+vec2(cos(t),sin(t))*r*k*px); } float on=smoothstep(.36,.54,a.a/13.); o=a.a>.01?(s.a>.9?s:vec4(a.xyz/a.a,1.))*on:vec4(0); }`;
const JOIN_F = `
in vec2 uv; uniform sampler2D tScene, tDepth, tLava, tSum, tPlate; uniform vec2 tan_, clip; uniform mat4 iV; uniform vec3 eye; out vec4 o; vec2 plate(vec2 u){ vec4 p=texture(tPlate,u); return vec2(p.x/max(p.y,1e-7),p.z/max(p.w,1e-7)); }
uniform vec2 px;
void main(){ vec3 c=texture(tScene,uv).rgb; vec4 w=(texture(tLava,uv+px)+texture(tLava,uv-px)+texture(tLava,uv+vec2(px.x,-px.y))+texture(tLava,uv+vec2(-px.x,px.y)))*.25; float on=smoothstep(.3,.72,w.a); if(on>0.){ float z=w.z/w.a, q=texture(tDepth,uv).r, zs=clip.x*clip.y/(clip.y-q*(clip.y-clip.x)); on*=smoothstep(.28,.62,zs-z); if(on>0.){ vec3 n; n.xy=w.xy/w.a; n.z=sqrt(max(.02,1.-dot(n.xy,n.xy))); n=mat3(iV)*normalize(n); vec3 X=(iV*vec4((uv*2.-1.)*tan_*z,-z,1.)).xyz; vec4 s=texture(tSum,uv); s/=max(s.w,1e-4); vec2 e=px*1.25, u=uv+vec2(.34*(noise(X*1.9)-.5)+.16*(noise(X*5.3+3.)-.5),.34*(noise(X*1.9+7.)-.5)+.16*(noise(X*5.3+11.)-.5))/(z*tan_*2.), p=plate(u), a=max(abs(plate(u+vec2(e.x,0.))-plate(u-vec2(e.x,0.))),abs(plate(u+vec2(0.,e.y))-plate(u-vec2(0.,e.y)))); a=smoothstep(vec2(.03,.05),vec2(.14,.3),a); c=mix(c,lava(X,n,normalize(eye-X),s.x*1000.,vec4(p.x,a.x,p.y,a.y),s.z,shade(X,n)),on); } } o=vec4(c,1.); }`;

// ---- sparks: small, and their light adds up
const SPARK_V = `
layout(location=0) in uvec4 a; uniform mat4 V, P; uniform float tall; out float T, on; flat out float z;
void main(){ int b=int(a.w); T=250.+60.*float(b&63); float old=2.*float((b>>8)&3), own=float(b>>10)/63.; vec4 e=V*vec4(vec3(a.xyz)/256.-100.,1.); z=-e.z; gl_Position=P*e; float s=(.13+.2*own*own)*P[1][1]*tall/gl_Position.w; on=min(1.,s/1.6)*exp(-old*.16); gl_PointSize=max(1.6,s); }`;
const SPARK_F = `in float T, on; flat in float z; uniform sampler2D tDepth, tLava; uniform vec2 px, clip; out vec4 o;
void main(){ vec2 q=gl_PointCoord*2.-1.; float d=1.-dot(q,q); if(d<=0.) discard; vec2 u=gl_FragCoord.xy*px; float k=texture(tDepth,u).r, zs=clip.x*clip.y/(clip.y-k*(clip.y-clip.x)); vec4 a=texture(tLava,u); if(a.a>.4) zs=min(zs,a.z/a.a); if(z>zs+.4) discard; o=vec4((blaze(max(T,900.))+vec3(.1,.02,0.))*d*d*on*1.5,0.); }`;

const FACES = { earth: 0, mars: 1, moon: 2, iron: 3 }, UNDER = [1, 0.95, 0.52, 0.45], AIRS = { earth: [0.26, 0.56, 1, 1], mars: [0.62, 0.4, 0.3, 0.34] }, SIDE = 12;
const rows = ([w, x, y, z]) => [1 - 2 * (y * y + z * z), 2 * (x * y - w * z), 2 * (x * z + w * y), 2 * (x * y + w * z), 1 - 2 * (x * x + z * z), 2 * (y * z - w * x), 2 * (x * z - w * y), 2 * (y * z + w * x), 1 - 2 * (x * x + y * y)];
const full = ([a, b, c, d, e, f]) => [a, d, e, d, b, f, e, f, c], undo = ([a, b, c, d, e, f]) => { const A = b * c - f * f, D = e * f - d * c, E = d * f - b * e, k = 1 / (a * A + d * D + e * E); return [A * k, (a * c - e * e) * k, (a * b - d * d) * k, D * k, E * k, (d * e - a * f) * k]; };
/// Two tables of three by three, one after the other, laid out as WebGL wants them: columns first.
const both = (a, b, k = 1) => { const o = new Float32Array(9); for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o[3 * c + r] = k * (a[3 * r] * b[c] + a[3 * r + 1] * b[3 + c] + a[3 * r + 2] * b[6 + c]); return o; };
const len = v => Math.hypot(v[0], v[1], v[2]), sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];

export class Melt {
  /// `draw` lends its programs and pictures. `with_` are the pieces of shader that both use, and two small sums.
  constructor(draw, with_) { this.d = draw; Object.assign(this, with_); this.maps = new Map(); this.mesh(); this.earths(); this.plain = this.six(new Float32Array(4 * 6 * SIDE * SIDE).map((_, i) => [1, 1, 290, 0][i & 3])); }
  world(w) { for (const m of this.maps.values()) this.d.gl.deleteTexture(m.t); this.maps.clear(); this.w = w; this.lit = 0; this.earths(); }
  /// The maps that the planets wear.
  earths() { const d = this.d; this.none = d.chart('', [0, 0, 0, 0]); this.charts = { earth: { tMap: d.chart('maps/earth.webp', [96, 104, 72, 255]), tMore: d.chart('maps/earth-more.webp', [0, 0, 0, 255], true) }, mars: { tMap: d.chart('maps/mars.webp', [176, 104, 62, 255]), tMore: d.chart('maps/mars-more.webp', [128, 0, 0, 255], true) } }; d.moons(); }
  /// A ball of points: the six sides of a cube, blown up. Its triangles come in two finenesses.
  mesh(m = 40) {
    const { gl } = this.d, v = [], ix = [], wide = m + 1; const way = [(s, t) => [1, -t, -s], (s, t) => [-1, -t, s], (s, t) => [s, 1, t], (s, t) => [s, -1, -t], (s, t) => [s, -t, 1], (s, t) => [-s, -t, -1]];
    way.forEach(f => { for (let j = 0; j <= m; j++) for (let i = 0; i <= m; i++) { const d = f(Math.tan((i / m - 0.5) * Math.PI / 2), Math.tan((j / m - 0.5) * Math.PI / 2)), l = len(d); v.push(d[0] / l, d[1] / l, d[2] / l); } }); this.from = [0];
    for (const s of [1, 2]) { way.forEach((_, f) => { const at = f * wide * wide; for (let j = 0; j < m; j += s) for (let i = 0; i < m; i += s) { const a = at + j * wide + i, b = a + s * wide; ix.push(a, b, a + s, a + s, b, b + s); } }); this.from.push(ix.length); }
    this.vao = gl.createVertexArray(); gl.bindVertexArray(this.vao); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 12, 0); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(ix), gl.STATIC_DRAW); gl.bindVertexArray(null);
  }
  /// The map of a skin as a picture of six sides.
  six(map, t) {
    const { gl } = this.d, new_ = !t; t ||= gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_CUBE_MAP, t); if (new_) for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_CUBE_MAP, a, b);
    for (let f = 0, n = 4 * SIDE * SIDE; f < 6; f++) { const p = map.subarray(f * n, f * n + n); if (new_) gl.texImage2D(gl.TEXTURE_CUBE_MAP_POSITIVE_X + f, 0, gl.RGBA16F, SIDE, SIDE, 0, gl.RGBA, gl.FLOAT, p); else gl.texSubImage2D(gl.TEXTURE_CUBE_MAP_POSITIVE_X + f, 0, 0, 0, SIDE, SIDE, gl.RGBA, gl.FLOAT, p); } gl.bindTexture(gl.TEXTURE_CUBE_MAP, null); return t;
  }
  use(name, v, f, lit) { const { HEAD, LIGHT } = this; return this.d.use('melt' + name, HEAD + v, HEAD + (lit ? LIGHT + BLAZE : lit === 0 ? BLAZE.split('// the skin')[0] : '') + f); }
  /// Tells the program that is in use where a body is and draws its ball. `grow`: how much larger than the skin it is drawn.
  body(b, grow, fine) { const d = this.d, { gl } = d, sh = this.sh ||= new Float32Array(52); sh.set(b.shape); d.set({ X0: b.x, A: b.A, B: b.B, grow }); gl.uniform4fv(d.at('sh[0]'), sh); gl.bindVertexArray(this.vao); const [a, z] = this.from.slice(fine ? 0 : 1, fine ? 2 : 3); gl.drawElements(gl.TRIANGLES, z - a, gl.UNSIGNED_SHORT, 2 * a); }
  bind(textures, cube) { const d = this.d, { gl } = d; d.bind(textures); if (cube) { const l = d.at('tSkin'); if (l !== null) { gl.activeTexture(gl.TEXTURE12); gl.bindTexture(gl.TEXTURE_CUBE_MAP, cube); gl.uniform1i(l, 12); } } }

  // ---- one picture. view and state are those of Draw.frame
  frame(view, state, dt) {
    const d = this.d, { gl } = d, { news } = state, W = d.canvas.width, H = d.canvas.height, half = (v, k) => Math.max(8, Math.round(v / k)); d.time += dt; if (state.fresh) { gl.bindBuffer(gl.ARRAY_BUFFER, d.drops); gl.bufferSubData(gl.ARRAY_BUFFER, 0, state.drops, 0, 4 * state.n); d.n = state.n; this.lights(state); }
    const all = d.n, n = Math.min(all, news.spray ?? all), tan2 = [view.tan * W / H, view.tan], iV = view.iV, clip = [view.near, view.far], sun = d.sky.sun, seen = new Set(), list = news.bodies; d.winds = null;
    for (const b of list) { seen.add(b.no); const T = rows(b.q); b.A ||= both(full(b.S), T); b.B ||= both(full(undo(b.S)), T, b.R); b.A1 ||= both(full(b.S), T, 1 / b.R); b.own = [0, 1, 2].map(i => T[i] * sun[0] + T[3 + i] * sun[1] + T[6 + i] * sun[2]); let m = this.maps.get(b.no); if (!m || state.fresh) { m = { t: this.six(b.map, m?.t) }; this.maps.set(b.no, m); } b.t = m.t; b.face = FACES[b.skin] ?? 2; } for (const [no, m] of this.maps) if (!seen.has(no)) { gl.deleteTexture(m.t); this.maps.delete(no); }

    // the sun's view: what stands in its light
    const mid = news.look, reach = Math.min(64, Math.max(16, ...list.map(b => len(sub(b.x, mid)) + 1.3 * b.R), news.size * 1.6)), up = Math.abs(sun[2]) > 0.95 ? [1, 0, 0] : [0, 0, 1], sv = this.look_at(mid.map((v, a) => v + sun[a] * 100), mid, up), sp = this.flat(reach, 20, 180), S = d.picture('shade', 1024, 1024, 'shade'), Z = d.picture('top', 256, 256, 'top');
    d.into(Z); gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.depthMask(true); gl.clear(gl.DEPTH_BUFFER_BIT); d.into(S); gl.clear(gl.DEPTH_BUFFER_BIT); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(2, 4); this.use('bodySun', BODY_V, 'void main(){}'); d.set({ V: sv, P: sp }); for (const b of list) if (b.crust > 0.2) this.body(b, 1 - 0.6 / b.R, 0); gl.disable(gl.POLYGON_OFFSET_FILL);
    const size = Math.cbrt(2 / (this.w.now || 8)) * 1.05, drops = (name, f, V, P, tall, k, more) => { this.use(name, DROP, f); d.set({ V, P, tall, size: size * k, ...more }); gl.bindVertexArray(d.dropsVao); gl.drawArrays(gl.POINTS, 0, n); }; if (n) drops('dropSun', DROP_SUN, sv, sp, 1024, 0.7);
    const lit = { toSun: this.times(sp, sv), sunBox: [reach, 160, 1 / 1024, 0], iV, eye: view.eye, tan_: tan2, clip }, shades = { tShade: S, tTop: Z };

    // the sky, the tools, and the bodies that are whole
    const A = d.picture('scene', W, H, 'hdr+depth'); d.into(A); gl.depthFunc(gl.ALWAYS); d.use('sky', this.QUAD, this.SKY_F); d.light_up({ ...lit, land: d.sky.land, earth: d.sky.earth, foot: [0, 0, 0, 0], globe: [...news.mid, news.size], rim: [0, 0, 0, 0] }); d.bind({ tMore: this.charts.earth.tMore, tRing: this.none, ...shades }); d.fill(); gl.depthFunc(gl.LEQUAL); gl.enable(gl.CULL_FACE);
    const parts = []; d.helpers(parts, news, news.mid); if (parts.length) d.blocks(parts, { V: view.V, P: view.P, portrait: 0, ...lit }, { tMore: this.charts.earth.tMore, tMoon: d.moons(), ...shades });
    for (const b of list) this.whole(b, view, { V: view.V, P: view.P, ...lit }, shades, news); gl.disable(gl.CULL_FACE);

    // the skin of what is molten or broken
    const hw = half(W, 2), hh = half(H, 2), px = [1 / hw, 1 / hh], qw = half(W, 4), qh = half(H, 4), sum = d.picture('sum', qw, qh, 'hdr'), plate = d.picture('plate', hw, hh, 'hdr'); let skin = d.picture('skinWater', hw, hh, 'hdr'); gl.clearColor(0, 0, 0, 0);
    if (n) {
      const z = d.picture('farWater', hw, hh, 'far+room'); d.into(z); gl.clearBufferfv(gl.COLOR, 0, [1000, 0, 0, 0]); gl.clear(gl.DEPTH_BUFFER_BIT); drops('dropZ', DROP_Z, view.V, view.P, hh, 1); gl.disable(gl.DEPTH_TEST); let from = z; const pair = [d.picture('mid0', hw, hh, 'far'), d.picture('mid1', hw, hh, 'far')], k = 1.7 * hh / (2 * view.tan); let i = 0; d.use('smooth', this.QUAD, this.SMOOTH_F);
      for (const [way, f] of [[[1, 0], 1], [[0, 1], 1], [[1, 1], 0.5], [[1, -1], 0.5]]) { const to = pair[i++ & 1]; d.into(to); d.set({ reach: k * f, gapA: 2, gapB: 0.6 }); d.whole({ way }); d.bind({ t: from }); d.fill(); from = to; }
      d.into(skin); d.use('skin', this.QUAD, this.SKIN_F); d.set({ tan_: tan2, px, iV, eye: view.eye, boxA: [0, 0, 0], boxB: [0, 0, 0], walls: 0 }); d.bind({ t: from }); d.fill();
      d.into(sum); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); this.use('dropSum', DROP, DROP_SUM); d.bind({ tLava: skin }); drops('dropSum', DROP_SUM, view.V, view.P, qh, 1.5, { px: [1 / qw, 1 / qh] });
      d.into(plate); gl.clear(gl.COLOR_BUFFER_BIT); this.use('dropPlate', DROP, DROP_PLATE); d.bind({ tLava: skin }); for (const [wide, k] of [[1, 1.5], [2, 2.7]]) drops('dropPlate', DROP_PLATE, view.V, view.P, hh, k, { px, wide }); gl.disable(gl.BLEND);
      const rough = skin; skin = d.picture('trim', hw, hh, 'hdr'); d.into(skin); d.use('trim', this.QUAD, this.HEAD + TRIM_F); d.set({ px, cell: hh / (2 * view.tan), away: len(sub(view.eye, news.look)) }); d.bind({ tLava: rough }); d.fill();
    } else { gl.disable(gl.DEPTH_TEST); d.into(skin); gl.clear(gl.COLOR_BUFFER_BIT); }
    const J = d.picture('join', W, H, 'hdr'); d.into(J); this.use('join', this.QUAD.replace(this.HEAD, ''), JOIN_F, 1); d.light_up({ ...lit, px: [0.8 / hw, 0.8 / hh] }); d.bind({ tScene: A, tDepth: A.d, tLava: skin, tSum: sum, tPlate: plate, tMore: this.charts.earth.tMore, ...shades }); d.fill();

    // air, sparks, fire, holes
    const spot = { V: view.V, P: view.P, px: [1 / W, 1 / H] }, over = { tDepth: A.d, tLava: skin }; gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.enable(gl.CULL_FACE); for (const b of list) if (AIRS[b.skin] && b.crust > 0.15) this.air(b, { ...spot, ...lit }, { ...over, ...shades }); gl.disable(gl.CULL_FACE); gl.blendFunc(gl.ONE, gl.ONE);
    if (all > n) { this.use('spark', SPARK_V, SPARK_F, 0); d.set({ ...spot, tall: H, clip }); d.bind(over); gl.bindVertexArray(d.dropsVao); gl.drawArrays(gl.POINTS, n, all - n); }
    const f = news.flash; if (f && f.t < 3) { d.use('fire', this.QUAD, this.HEAD + this.LIGHT + FIRE_F); const k = 9 * Math.exp(-f.t / 0.2) + 1.3 * Math.exp(-f.t / 0.7); d.light_up({ ...lit, fire: [...f.x, f.r * (0.7 + 1.5 * Math.sqrt(f.t))], fireIs: [k, k * (0.35 + 0.5 * Math.exp(-f.t / 0.5)), k * (0.1 + 0.7 * Math.exp(-f.t / 0.22))] }); d.bind({ tDepth: A.d, tMore: this.charts.earth.tMore, ...shades }); d.fill(); } gl.disable(gl.BLEND); let out = J;
    const T = state.things; for (let q = 0; q < T.length; q += PER_THING) if (KINDS[T[q + 1]].eats) { const to = d.picture(out === J ? 'join2' : 'join', W, H, 'hdr'); d.into(to); d.use('hole', this.QUAD, this.HEAD + this.LIGHT + HOLE_F); d.light_up({ V: view.V, ...lit, hole: [T[q + 3], T[q + 4], T[q + 5], T[q + 2]], deep: 1 }); d.bind({ t: out, tDepth: A.d, tWater: skin, tMore: this.charts.earth.tMore, ...shades }); d.fill(); out = to; }
    d.show(out, this.bright(dt), 0.62);
  }
  /// A body that is whole: its crust with the map on it. Where that is broken the parcels under it show.
  whole(b, view, lit, shades, news) {
    const d = this.d, c = this.charts[b.skin] || this.charts.earth, blown = new Float32Array(16), is = new Float32Array(8); (news.blasts || []).filter(e => e.no === b.no).slice(-4).forEach((e, i) => { blown.set([...e.u, Math.min(3.3, e.size * (0.16 + 0.42 * e.t ** 0.62))], 4 * i); is.set([Math.exp(-Math.max(0, e.t - 9) / 12), 1.15 * Math.exp(-e.t / 1.9) * Math.min(1, e.t * 5)], 2 * i); });
    this.use('body', BODY_V, BODY_F, 1); d.winds = { at: blown, is }; d.light_up({ ...lit, A1: b.A1, sunOwn: b.own, now: [b.dry, 0, 0, UNDER[b.face]] }); d.winds = null; d.whole({ face: b.face }); this.bind({ ...c, tMoon: d.moons(), ...shades }, b.t); this.body(b, 1, b.R > 4);
  }
  air(b, spot, over) { const d = this.d, [r, g, e, a] = AIRS[b.skin], k = a * Math.min(1, Math.max(0, (b.crust - 0.2) / 0.6)), s = b.dry * 0.8; this.use('air', BODY_V, AIR_F, 1); d.light_up({ ...spot, airIs: [r + (0.7 - r) * s, g + (0.45 - g) * s, e + (0.3 - e) * s, k], high: 0.055 }); d.bind({ tMore: this.charts.earth.tMore, ...over }); this.body(b, 1.055, b.R > 4); }
  /// The light that lava throws on what is near it: one lamp in the middle of all that glows. And the flash of a hit, and the torch.
  lights({ drops, n, news }) {
    const x = [0, 0, 0]; let all = 0, q = 0, glare = 0; const m = Math.min(n, news.spray ?? n), step = 7; for (let i = 0; i < m; i += step) { const o = 4 * i, T = 250 + 60 * (drops[o + 3] & 63); if (T < 1300) continue; const w = ((T - 1000) / 1000) ** 2; all += w; for (let a = 0; a < 3; a++) { const v = drops[o + a] / 256 - 100; x[a] += w * v; q += w * v * v; } if (T > 1500) glare++; }
    const hot = this.d.hot, list = []; if (all > 2) { const c = x.map(v => v / all), r2 = Math.max(1, q / all - c[0] ** 2 - c[1] ** 2 - c[2] ** 2), k = 0.03 * all * step * 8 / (this.w.now || 8); list.push([...c, 0.6 * r2 + 3, [k, k * 0.36, k * 0.07]]); } this.glare = glare * step * (8 / (this.w.now || 8));
    const f = news.flash; if (f && f.t < 4) { const k = f.r * f.r * (60 * Math.exp(-f.t / 0.35) + 8 * Math.exp(-f.t / 1.4)); list.push([...f.x, 2 + f.r, [k, k * 0.6, k * 0.3]]); } if (news.tool?.name === 'torch') list.push([...news.tool.x, 3, [34, 13, 3.4]]);
    hot.n = Math.min(6, list.length); list.slice(0, 6).forEach((e, i) => { hot.at.set(e.slice(0, 4), 4 * i); hot.is.set(e[4], 3 * i); });
  }
  /// A planet of lava would blind the eye: the picture gets darker while much of it glows, as an eye does it.
  bright(dt) { const to = 1 / (1 + Math.min(1, (this.glare || 0) / 9000) * 0.55); this.lit = this.lit ? this.lit + (to - this.lit) * Math.min(1, dt * 1.6) : to; return this.lit; }
  /// A body for the tray. The picture it is drawn into is ready, and so is the light.
  portrait(kind, view) { const d = this.d, { gl } = d, one = [1, 0, 0, 0, 1, 0, 0, 0, 1], b = { x: [0, 0, 0], shape: [1], A: new Float32Array(one), B: new Float32Array(one), A1: new Float32Array(one), crust: 1, dry: 0, R: 1, skin: kind.soft.skin, face: FACES[kind.soft.skin], t: this.plain }, a = 5.4, T = rows([Math.cos(a / 2), 0, 0, Math.sin(a / 2)]); b.A = b.B = b.A1 = both(one, T); b.own = [0, 1, 2].map(i => T[i] * view.sun[0] + T[3 + i] * view.sun[1] + T[6 + i] * view.sun[2]); this.sh?.fill(0); const c = this.charts?.[b.skin]; if (!c) return; gl.enable(gl.CULL_FACE); d.winds = { at: new Float32Array(16), is: new Float32Array(8) }; this.use('body', BODY_V, BODY_F, 1); d.light_up({ ...view, A1: b.A1, sunOwn: b.own, now: [0, 0, 1, 0] }); d.winds = null; d.whole({ face: b.face }); this.bind({ ...c, tMoon: d.moons(), ...view.shades }, b.t); this.body(b, 1, 0); gl.disable(gl.CULL_FACE); }
}
