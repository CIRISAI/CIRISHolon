// The drawing (WebGL2). Water and ice are drawn from their parcels: every parcel lays a small ball into a picture of
// distances, that picture is smoothed, and light is bent, dimmed and mirrored at the smooth surface it gives (van der Laan,
// Green and Sainz 2009; the smoothing keeps edges as Truong and Yuksel 2018 do). Things are round-cornered boxes and balls.
// The hash behind the noise is from "Hash without Sine", copyright 2014 David Hoskins, MIT License (hash-LICENSE.txt). The curve that folds
// the light into what a screen shows is Krzysztof Narkowicz's, "ACES Filmic Tone Mapping Curve" (2016).
import { SHAPES, MEASURED, MATERIALS, KINDS, TOOLS, STUFF_NAMES } from './stuff.js';
import { PER_THING, PER_BIT } from './side.js';
const BIT_LOOKS = [null, ...STUFF_NAMES.map(n => MATERIALS[n].look)]; // how a parcel of each of the kernel's stuffs is drawn
import { SKYWARD, GLOBE_V, GLOBE_F, SHELL_V, SHELL_F, FIRE_F, HOLE_F, FOLD_F, globe_mesh, SATURN } from './globe.js';
import { Melt } from './melt.js';

// ---- small sums with arrows and tables (columns first, as WebGL wants them)
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], unit = v => { const l = Math.hypot(...v) || 1; return v.map(x => x / l); };
export function look_at(eye, at, up) { const f = unit(sub(at, eye)), s = unit(cross(f, up)), u = cross(s, f); return new Float32Array([s[0], u[0], -f[0], 0, s[1], u[1], -f[1], 0, s[2], u[2], -f[2], 0, -dot(s, eye), -dot(u, eye), dot(f, eye), 1]); }
export function lens(tan, aspect, near, far) { return new Float32Array([1 / (tan * aspect), 0, 0, 0, 0, 1 / tan, 0, 0, 0, 0, (far + near) / (near - far), -1, 0, 0, 2 * far * near / (near - far), 0]); }
const flat = (r, near, far) => new Float32Array([1 / r, 0, 0, 0, 0, 1 / r, 0, 0, 0, 0, -2 / (far - near), 0, 0, 0, -(far + near) / (far - near), 1]);
export function times(a, b) { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k]; o[c * 4 + r] = s; } return o; }

// ---- how each world is lit. Colours are light, not paint: they may go over one.
const SKIES = {
  space: { up: [0.012, 0.018, 0.05], side: [0.02, 0.03, 0.08], down: [0.008, 0.01, 0.03], sun: [-0.62, -0.42, 0.66], light: [3.4, 3.15, 2.8], fill: [0.1, 0.14, 0.26], stars: 1, cloud: 0, dim: [0.2, 0.062, 0.03], milk: [0.02, 0.16, 0.3], land: [0, 0], earth: [0, 0, 0] },
  orbit: { up: [0.01, 0.014, 0.04], side: [0.014, 0.02, 0.055], down: [0.006, 0.008, 0.022], sun: [0, -0.94, 0.342], light: [3.5, 3.28, 2.98], fill: [0.05, 0.075, 0.15], stars: 1, cloud: 0, dim: [1.15, 0.5, 0.27], milk: [0.004, 0.028, 0.085], land: [0, 0], earth: [0, 0, 0], rim: [0.26, 0.56, 1.0, 0.42] },
  dust: { up: [0.012, 0.012, 0.03], side: [0.03, 0.022, 0.03], down: [0.012, 0.009, 0.014], sun: [0, -0.94, 0.342], light: [3.4, 3.1, 2.75], fill: [0.12, 0.095, 0.12], stars: 1, cloud: 0, dim: [1.0, 0.46, 0.3], milk: [0.006, 0.03, 0.075], land: [0, 0], earth: [0, 0, 0], rim: [0.5, 0.3, 0.2, 0.22] },
  rings: { up: [0.014, 0.018, 0.04], side: [0.02, 0.025, 0.05], down: [0.012, 0.014, 0.03], sun: [-0.928, -0.147, 0.342], light: [3.3, 3.2, 3.05], fill: [0.075, 0.095, 0.15], stars: 1, cloud: 0, dim: [1.15, 0.42, 0.2], milk: [0.004, 0.05, 0.11], land: [0, 0], earth: [0, 0, 0], rim: [0, 0, 0, 0], saturn: [0.81, -0.59, 0, 0.245] },
  dusk: { up: [0.012, 0.05, 0.2], side: [0.36, 0.26, 0.42], down: [0.07, 0.1, 0.22], sun: [-0.66, 0.5, 0.44], light: [1.7, 1.12, 0.82], fill: [0.1, 0.19, 0.42], stars: 0, cloud: 0.4, dim: [0.3, 0.1, 0.06], milk: [0.05, 0.16, 0.28], land: [2, 3], earth: [0.74, 0.84, 1.0] },
  day: { up: [0.09, 0.32, 0.78], side: [0.62, 0.82, 0.96], down: [0.6, 0.56, 0.5], sun: [-0.5, -0.3, 0.8], light: [3.0, 2.75, 2.35], fill: [0.4, 0.56, 0.78], stars: 0, cloud: 1, dim: [0.28, 0.055, 0.036], milk: [0.02, 0.27, 0.34], land: [1.9, 1], earth: [0.72, 0.5, 0.34] },
  cove: { up: [0.02, 0.2, 0.66], side: [0.46, 0.74, 0.9], down: [0.4, 0.52, 0.5], sun: [-0.3, -0.62, 0.6], light: [3.1, 2.7, 2.1], fill: [0.36, 0.52, 0.72], stars: 0, cloud: 0.9, dim: [0.24, 0.045, 0.04], milk: [0.015, 0.3, 0.32], land: [9.4, 2], earth: [0.004, 0.15, 0.21] },
};

const HEAD = `#version 300 es
precision highp float; precision highp int; precision highp sampler2D; precision highp sampler2DShadow;
float fall(float a, float b, float x){ return 1.-smoothstep(a,b,x); }
`; // fall goes from one at a down to none at b
// what every surface shares: the sky, the shadow of things and ice, the light that reaches a place through water
const LIGHT = `
uniform vec3 skyUp, skySide, skyDown, sun, light, fill, dim, milk; uniform float stars, clock, cloud; uniform mat4 toSun; uniform vec4 sunBox; // sunBox: reach, near to far, one texel, whether water is over things
uniform sampler2DShadow tShade; uniform sampler2D tTop; uniform vec4 hotAt[6], globe; uniform vec3 hotIs[6]; uniform int hots;
float hash(vec3 p){ p=fract(p*vec3(.1031,.1030,.0973)); p+=dot(p,p.yxz+33.33); return fract((p.x+p.y)*p.z); }
float noise(vec3 p){ vec3 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z); }
#ifdef BIG
${SKYWARD}
#endif
vec3 sky(vec3 d){ float h=d.z; if(h<=0.) return mix(skySide,skyDown,pow(-h,.4)); vec3 c=mix(skySide,skyUp,pow(h,.4)); if(cloud>0.&&h>.015){ vec2 p=d.xy/(h+.16)*1.15; float n=noise(vec3(p,clock*.012))*.6+noise(vec3(p*2.4,4.+clock*.02))*.28+noise(vec3(p*5.3,9.))*.12; c=mix(c,fill*.5+light*.27,smoothstep(.54,.76,n)*smoothstep(.03,.24,h)*cloud*.85); } return c; }
vec3 skySun(vec3 d){ float s=max(dot(d,sun),0.); if(stars>.5) return vec3(.1,.16,.3)+light*(smoothstep(.1,.95,s)*.34+pow(s,60.)*.5)+vec3(.1,.34,.7)*pow(max(0.,-d.z*.5+.5),2.)*.5; return sky(d)+light*(pow(s,900.)*9.+pow(s,60.)*.18+pow(s,6.)*.05); }
vec3 around(vec3 n){ return mix(mix(skyDown,skySide,.35),fill,clamp(n.z*.5+.5,0.,1.)); }
vec3 sunSpot(vec3 x){ vec4 p=toSun*vec4(x,1.); return p.xyz*.5+.5; }
float shade(vec3 x, vec3 n){ vec3 p=sunSpot(x+n*.35); if(any(lessThan(p.xy,vec2(0)))||any(greaterThan(p.xy,vec2(1)))) return 1.; float t=sunBox.z,s=0.; p.z-=.0015; s+=texture(tShade,p+vec3(-t,-.4*t,0)); s+=texture(tShade,p+vec3(.4*t,-t,0)); s+=texture(tShade,p+vec3(t,.4*t,0)); s+=texture(tShade,p+vec3(-.4*t,t,0)); return s*.25; }
// how deep under the water's skin a place lies, along the light
float under(vec3 x){ if(sunBox.w<.5) return 0.; vec3 p=sunSpot(x); if(any(lessThan(p.xy,vec2(.004)))||any(greaterThan(p.xy,vec2(.996)))) return 0.; vec2 t=vec2(sunBox.z*6.,0); float a=texture(tTop,p.xy).r,b=texture(tTop,p.xy+t).r,c=texture(tTop,p.xy-t).r,d=texture(tTop,p.xy+t.yx).r,e=texture(tTop,p.xy-t.yx).r; vec4 u=vec4(b,c,d,e); float s=0.,k=0.; for(int i=0;i<4;i++) if(u[i]<.999){ s+=u[i]; k+=1.; } if(a<.999){ s+=a*2.; k+=2.; } return k<2.?0.:max(0.,(p.z-s/k)*sunBox.y); }
// light gathered by small waves: one over how much a wavy skin spreads a bundle of rays by the time it is this deep
float gather(vec3 x, float deep){ vec2 p=x.xy-sun.xy/max(sun.z,.2)*(x.z); float xx=0.,yy=0.,xy=0.; float t=clock; for(int i=0;i<7;i++){ float f=float(i), a=f*2.399+.6, k=.75+.27*f; vec2 d=vec2(cos(a),sin(a)); float h=sin(dot(d,p)*k+t*(1.1+.32*f)+f*1.7+.8*sin(dot(d.yx,p)*.21+f)); h*=-k*k*(.115/(1.+.55*f)); xx+=h*d.x*d.x; yy+=h*d.y*d.y; xy+=h*d.x*d.y; } float s=min(deep,7.)*.34; float j=(1.+s*xx)*(1.+s*yy)-s*s*xy*xy; return min(1./max(abs(j),.16),4.5); }
vec3 sunAt(vec3 x, vec3 n){ float s=shade(x,n), h=under(x); vec3 c=light*s; 
#ifdef BIG
  return c*exp(-dim*h*.8);
#endif
  if(h>.15){ float g=gather(x,h); c*=exp(-dim*h*.8)*mix(1.,g,smoothstep(.15,1.2,h)*.85); } return c; }
// the light of the hottest things on a place whose skin faces n
vec3 embers(vec3 x, vec3 n){ vec3 s=vec3(0); for(int i=0;i<hots;i++){ vec3 d=hotAt[i].xyz-x; float q=dot(d,d); s+=hotIs[i]*max(0.,dot(n,d)/sqrt(q+.01)*.75+.25)/(q+hotAt[i].w); } return s; }
vec3 glow(float T){ float e=clamp((T-760.)/1000.,0.,1.4); vec3 c=vec3(1.,clamp((T-960.)*.00026,0.,.42),clamp((T-1650.)*.00012,0.,.2)); return c*pow(e,1.7)*6.5; }
`;
const QUAD = HEAD + `out vec2 uv; void main(){ uv=vec2(gl_VertexID&1,gl_VertexID>>1)*2.; gl_Position=vec4(uv*2.-1.,0,1); }`;

// ---- things and the ground
const PART_V = HEAD + `
layout(location=0) in vec3 corner; layout(location=1) in vec3 out_; layout(location=2) in vec4 r0; layout(location=3) in vec4 r1; layout(location=4) in vec4 r2; layout(location=5) in vec4 half_; layout(location=6) in vec4 mid; layout(location=7) in vec4 paint; layout(location=8) in vec4 stuff;
uniform mat4 V, P; out vec3 X, N, own, ownN; flat out vec4 vPaint, vStuff;
void main(){ vec3 l=corner*(half_.xyz-half_.w)+out_*half_.w; own=(l+mid.xyz); ownN=out_; vec3 q=own*mid.w; X=vec3(dot(r0.xyz,q)+r0.w,dot(r1.xyz,q)+r1.w,dot(r2.xyz,q)+r2.w); N=vec3(dot(r0.xyz,out_),dot(r1.xyz,out_),dot(r2.xyz,out_)); vPaint=paint; vStuff=stuff; own*=mid.w; gl_Position=P*V*vec4(X,1.); }`;
const PART_F = HEAD + LIGHT + `
in vec3 X, N, own, ownN; flat in vec4 vPaint, vStuff; uniform vec3 eye; uniform float portrait; out vec4 o;
#ifdef BIG
uniform sampler2D tMoon; // three maps, one above the other: the Moon, how high its ground is, and a moon of ice
vec3 moonAt(vec2 u, float k, float lod){ return textureLod(tMoon,vec2(u.x,(clamp(u.y,.006,.994)+k)/3.),lod).rgb; }
// a skin that is not smooth, from how its height changes from dot to dot (Mikkelsen 2010)
vec3 bump(vec3 x, vec3 n, float h){ vec3 a=dFdx(x), b=dFdy(x), r=cross(b,n), s=cross(n,a); float t=dot(a,r); return normalize(abs(t)*n-sign(t)*(dFdx(h)*r+dFdy(h)*s)); }
#endif
float line(float a, float w){ float d=abs(fract(a+.5)-.5); float f=fwidth(a)*.8; return 1.-smoothstep(w-f,w+f,d); }
void main(){
  vec3 n=normalize(N), v=normalize(eye-X), c=pow(vPaint.rgb,vec3(2.2)); float metal=vStuff.x, rough=vStuff.y, T=vStuff.z; int grain=int(vPaint.w+.5); float wet=vStuff.w; float ao=1.;
  if(grain==1){ float a=noise(own*5.),b=noise(own*11.+7.); c*=.72+.5*a; c=mix(c,vec3(.12,.11,.12),smoothstep(.72,.8,b)); c=mix(c,vec3(.86,.78,.74),smoothstep(.75,.84,noise(own*8.+31.))); }
  else if(grain==2){ float r=length(own.yz+vec2(1.7,.6)+.25*noise(own*.7)); float ring=.5+.5*sin(r*11.+2.*noise(own*vec3(.35,2.,2.))); c*=.66+.42*ring; c*=.86+.22*noise(own*vec3(1.5,14.,14.)); }
  else if(grain==3){ float a=noise(own*6.); c*=.84+.26*a; c=mix(c,c*.5,smoothstep(.74,.8,noise(own*9.+3.))*step(vPaint.r,.9)); }
  else if(grain==4){ float a=atan(own.y,own.x)*.9549297; float s=smoothstep(-.03,.03,sin(a*3.14159)); vec3 d=normalize(own); c=mix(c,vec3(.97,.95,.9),s); c=mix(vec3(.97,.95,.9),c,smoothstep(.0,.02,.94-abs(d.z))); }
  else if(grain==6){ vec3 w=abs(n); vec2 q=w.z>.5?X.xy:(w.x>.5?X.yz:X.xz); vec2 id=floor(q); float g=max(line(q.x,.035),line(q.y,.035)); float h=hash(vec3(id,w.z>.5?3.:w.x)); c=mix(c*(.8+.34*h),mix(c,vec3(.1,.42,.58),.55),step(.86,h)); c=mix(c,vec3(.93,.95,.93),g*.8); rough=mix(.18,.8,g); }
  else if(grain==7){ float a=noise(own*1.6)*.6+noise(own*4.)*.4; c*=.6+.7*a; n=normalize(n+.35*(vec3(noise(own*2.3+1.),noise(own*2.3+9.),noise(own*2.3+17.))-.5)); }
  else if(grain==8){ float a=noise(X*.5)*.6+noise(X*1.7)*.4; n=normalize(n+.22*(vec3(noise(X*1.1+1.),noise(X*1.1+9.),.5)-.5)); c*=.93+.1*a; float sp=hash(floor(X*9.)); c+=step(.996,sp)*.7*step(.2,fract(sp*91.+dot(v,vec3(3.)))); }
  else if(grain==9){ float a=noise(X*vec3(1.3,1.3,1.)); float rp=sin(X.x*2.6+3.*noise(vec3(X.xy*.25,2.))); n=normalize(n+vec3(.1*cos(X.x*2.6+3.*noise(vec3(X.xy*.25,2.)))*step(.5,n.z),0,0)); c*=.84+.22*a+.05*rp; c*=.94+.12*hash(floor(X*14.)); if(n.z<.5) c*=.78+.22*sin(X.z*2.2+2.*noise(X*.4)); }
  else if(grain==10){ c*=.7+.6*noise(own*3.); }
#ifdef BIG
  float crust=1.; if(grain==14){ o=vec4(0,0,0,1); return; }
  if(grain==12||grain==13||grain==15){ vec3 d=normalize(own); vec2 u=vec2(atan(d.y,d.x)*.15915494+.5,acos(clamp(d.z,-1.,1.))*.31830989); float lod=log2(max(max(length(dFdx(d)),length(dFdy(d)))*81.,1.)), h=moonAt(u,grain==13?2.:1.,lod).r; vec3 m=pow(moonAt(u,grain==13?2.:0.,lod),vec3(2.2)); c=grain==12?m*1.05:grain==13?mix(vec3(.42,.27,.17),vec3(.9,.95,1.),smoothstep(.12,.5,m.r)):c*(.35+1.1*h); n=bump(X,n,h*length(own)*(grain==13?.03:.085)); }
  if(grain==12||grain==16){ float k=noise(own*3.1)*.6+noise(own*7.7)*.4; crust=mix(smoothstep(.47,.68,k),1.,smoothstep(1300.,2500.,T)); if(T>760.) c*=.35; }
#endif
  if(portrait<.5){ float h=under(X); if(h>.05&&metal<.5) rough=min(rough,.4); }
  vec3 f0=mix(vec3(.04),c,metal), r=reflect(-v,n); float nv=clamp(dot(n,v),0.,1.), nl=max(dot(n,sun),0.); vec3 F=f0+(max(vec3(1.-rough),f0)-f0)*pow(1.-nv,5.);
  vec3 s=portrait>.5?light:sunAt(X,n); vec3 h=normalize(v+sun); float a=rough*rough+.002, d=max(dot(n,h),0.); d=d*d*(a*a-1.)+1.; float spec=a*a/(3.1416*d*d)*.25/max(.08,mix(nv,1.,.4)*mix(nl,1.,.4));
  float lo=portrait>.5?1.:mix(.45,1.,smoothstep(1.2,5.,X.z-1.6*(1.-n.z))); if(stars>.5) lo=1.;
  vec3 env=rough<.625?mix(skySun(r),around(r),rough*1.6):around(r); vec3 near_=portrait>.5?vec3(0):embers(X,n); vec3 col=c*(1.-metal)*(around(n)*lo+s*nl*.62+near_)+F*(env*lo+min(spec,14.)*nl*s+near_*.35);
  if(grain==5){ vec3 g=c; float e=pow(1.-nv,2.5); vec3 thru=mix(sky(refract(-v,n,.66)),around(-n),.4)*mix(vec3(1),g,.6)+s*pow(max(dot(-n,sun),0.),6.)*.8; col=thru*(1.-e)+skySun(r)*(.06+e)+min(spec,20.)*nl*s*.06; }
#ifdef BIG
  if(wet<0.) col=max(col,-wet*c*(.35+.65*nv)); // what the player holds is seen on the night side as well
#endif
  if(T>760.) col+=glow(T)*(.5+.5*nv)*(.8+.35*noise(own*2.3))
#ifdef BIG
    *crust
#endif
  ; o=vec4(col,1.); }`;
const GROUND_V = HEAD + `layout(location=0) in vec3 x; layout(location=1) in vec3 n; uniform mat4 V,P; uniform vec4 uPaint, uStuff; out vec3 X, N, own, ownN; flat out vec4 vPaint, vStuff; void main(){ X=x; N=n; own=x; ownN=n; vPaint=uPaint; vStuff=uStuff; gl_Position=P*V*vec4(x,1.); }`;
const SKY_F = HEAD + LIGHT + `
in vec2 uv; uniform mat4 iV; uniform vec2 tan_, clip, land; uniform vec3 earth; uniform vec4 foot; out vec4 o;
float joint(float a){ float d=abs(fract(a+.5)-.5), f=fwidth(a); return (1.-smoothstep(.012,.012+f*1.2,d))*clamp(.09/max(f,.001),0.,1.); }
#ifdef BIG
${SATURN}
#endif
void main(){ gl_FragDepth=1.; vec3 e=vec3((uv*2.-1.)*tan_,-1.), d=normalize(mat3(iV)*e); vec3 c;
#ifdef BIG
  const vec3 band=vec3(.36,.48,.8);
#endif
  if(stars>.5){ c=mix(vec3(.01,.012,.035),vec3(.03,.035,.1),pow(noise(d*2.3+4.),2.)*1.6); c+=vec3(.16,.07,.2)*pow(noise(d*3.1+11.)*noise(d*6.3),2.)*2.; for(int i=0;i<2;i++){ float k=i==0?70.:130.; vec3 q=d*k, id=floor(q); float h=hash(id+float(i)*17.); vec3 f=fract(q)-.5-.3*(vec3(hash(id+3.),hash(id+5.),hash(id+7.))-.5); float s=step(.986,h)*fall(0.,.2,length(f)); c+=s*mix(vec3(.7,.8,1.),vec3(1.,.85,.7),hash(id+9.))*(.5+2.2*fract(h*917.)); } vec3 m=globe.xyz-(iV*vec4(0,0,0,1)).xyz; vec3 near_=d*dot(m,d)-m; float hi=length(near_)-globe.w; float day=.5+.5*dot(near_/max(length(near_),.01),sun);
#ifdef BIG
    float w_=dot(d,band), milky=exp(-w_*w_*14.); vec3 fine=vec3(0); for(int i=0;i<2;i++){ float k=i==0?210.:330.; vec3 q=d*k, id=floor(q); float h=hash(id+float(i)*31.); vec3 f=fract(q)-.5; fine+=step(.994-.012*milky,h)*fall(0.,.42,length(f))*(.12+.8*pow(fract(h*713.),4.)); } c=c*vec3(.28,.3,.34)*.5+vec3(.05,.052,.075)*milky*pow(noise(d*5.+3.)*.6+noise(d*13.)*.4,1.6)*1.1+fine; c*=smoothstep(-.4,2.,hi)*.6+.4; float up_=day*2.-1.; c+=mix(vec3(1.,.36,.12),rim.rgb,smoothstep(-.08,.3,up_))*exp(-max(hi-1.1,0.)/max(rim.w,.001))*smoothstep(-.3,.25,up_)*(.3+.9*max(up_,0.))*step(.001,rim.w); if(saturn.w>0.) c=behind(c,d); float s=max(dot(d,sun),0.), r_=saturn.w>0.?.12:1.; c+=light*(smoothstep(1.-.0004*r_,1.-.00025*r_,s)*4.+pow(s,1500.)*.3+pow(s,200.)*.012+pow(s,30.)*.0012); }
#else
    c+=vec3(.14,.42,1.)*exp(-max(hi,0.)/1.5)*(.12+1.1*day*day)+vec3(.1,.3,.9)*exp(-max(hi,0.)/6.)*.16*day;
    float s=max(dot(d,sun),0.); c+=light*(smoothstep(.9985,.9992,s)*5.+pow(s,220.)*.5+pow(s,14.)*.05); }
#endif
  else { vec3 eye=iV[3].xyz, hz=vec3(0); int kind=int(land.y+.5); float t=d.z<-.0004&&kind>0?(eye.z-land.x)/-d.z:1e9; if(t>90.){ c=sky(vec3(d.xy,max(d.z,.03))); hz=c+light*.09*pow(max(dot(normalize(vec3(d.xy,.02)),sun),0.),7.); c+=light*(smoothstep(.9988,.9994,dot(d,sun))*4.+pow(max(dot(d,sun),0.),90.)*.3+pow(max(dot(d,sun),0.),7.)*.09); }
    if(t<1e9){ vec3 X=eye+d*t, n=vec3(0,0,1), g; float s=shade(X,n); vec2 q=max(max(foot.xy-X.xy,X.xy-foot.zw),0.); float near_=length(q), ao=.35+.65*smoothstep(0.,10.,near_); float dz=t*-dot(d,vec3(iV[2].xyz));
      if(kind==1){ vec2 p=X.xy/9.; p.x+=.5*mod(floor(p.y),2.); float j=max(joint(p.x),joint(p.y)); g=earth*(.86+.22*hash(vec3(floor(p),1.))+.16*(noise(X*.7)-.5)+.1*(noise(X*2.3)-.5)); g=mix(g,g*.55,j*.7); g*=around(n)*ao+light*s*max(sun.z,0.)*.62; }
      else if(kind==2){ float f=exp(-t*.0045); vec3 w=vec3(noise(vec3(X.xy*.32,clock*.5)),noise(vec3(X.xy*.32+40.,clock*.5)),0.)+.6*vec3(noise(vec3(X.xy*.9+9.,clock*.9)),noise(vec3(X.xy*.9+70.,clock*.9)),0.)-vec3(.8,.8,0.); n=normalize(vec3(0,0,1)+w*.24*(.25+.75*f)); vec3 r=reflect(d,n); r.z=abs(r.z); float F=.02+.98*pow(1.-clamp(dot(n,-d),0.,1.),5.); g=earth*(around(vec3(0,0,1))*1.4+light*.25)*(.7+.3*s)*mix(.75,1.,ao); g=mix(g,sky(r),min(F,.75)); g+=light*pow(max(dot(r,sun),0.),320.)*1.1; float lap=fall(.2,2.4+.9*sin(clock*.9+X.x*.4+X.y*.3),near_)*(.55+.45*noise(vec3(X.xy*1.6,clock*.6))); g=mix(g,vec3(.8,.9,.92)*(around(n)+light*.3),lap*.7); }
      else { float h1=noise(vec3(X.xy*.045,2.)), h2=noise(vec3(X.xy*.045+vec2(.12,0),2.)), h3=noise(vec3(X.xy*.045+vec2(0,.12),2.)); float far1=smoothstep(3.,40.,near_); n=normalize(vec3((h1-h2)*2.6*far1,(h1-h3)*2.6*far1,1.)+.16*(vec3(noise(X*1.1+1.),noise(X*1.1+9.),.5)-.5)); g=earth*(.92+.1*noise(X*.5))*(around(n)*(.6+.4*ao)+light*s*max(dot(n,sun),0.)*.75+embers(X,n)); }
      c=mix(g,hz,1.-exp(-max(0.,t-90.)*(kind==3?.006:.0036))); float zz=max(dz,clip.x*1.01); gl_FragDepth=clamp((clip.y-clip.x*clip.y/zz)/(clip.y-clip.x),0.,.99999); } }
  o=vec4(c,0.); }`;

// ---- parcels. bits: 0-1 what (0 water, 1 ice, 2 steam, 3 slush), 2-6 warmth, 7-11 air, 12-15 how full its place is, in
// twelfths, or 15 for one that lies too deep to be a skin
const DROP_V = HEAD + `
layout(location=0) in uvec4 a; uniform mat4 V, P; uniform float tall, size; uniform int want; out vec3 mid; out float R; flat out int kind; flat out float air, warm, full;
void main(){ int b=int(a.w); kind=b&3; warm=float((b>>2)&31)/31.; air=float((b>>7)&31)/31.; full=float(b>>12)/12.; bool deep=(b>>12)==15, ok=want==0?kind==0&&!deep:(want==1?(kind==1||kind==3)&&!deep:kind<4&&kind!=2);
  R=size*(kind==1?.86:1.);
#ifdef BIG
  if(kind==0&&!deep){ if(full<.3) ok=false; R*=mix(.6,1.,smoothstep(.3,.62,full)); }
#else
  if(kind==0) R*=mix(.42,1.,smoothstep(.08,.62,full));
#endif
  if(kind==3) R*=.8; vec4 e=V*vec4(vec3(a.xyz)/512.,1.); mid=e.xyz; gl_Position=ok?P*e:vec4(2,2,2,1); gl_PointSize=max(1.,R*P[1][1]*tall/gl_Position.w); }`;
const DROP_Z = HEAD + `in vec3 mid; in float R; uniform mat4 P; out float o; void main(){ vec2 q=gl_PointCoord*2.-1.; float d=dot(q,q); if(d>1.) discard; float z=mid.z+R*sqrt(1.-d); gl_FragDepth=(P[2][2]*z+P[3][2])/(-z)*.5+.5; o=-z; }`;
const DROP_SUN = HEAD + `void main(){ vec2 q=gl_PointCoord*2.-1.; if(dot(q,q)>1.) discard; }`;
const DROP_SUM = HEAD + `in vec3 mid; in float R; flat in int kind; flat in float air, warm, full; uniform sampler2D tWater; uniform vec2 px; uniform float share; out vec4 o;
void main(){ vec2 q=gl_PointCoord*2.-1.; float d=1.-dot(q,q); if(d<=0.) discard; float t=share*d*d*.9549/(R*R); vec4 w=texture(tWater,gl_FragCoord.xy*px); float near=w.a>.02?exp(-max(0.,-mid.z-w.z/w.a)*.55):1.; o=kind==0?vec4(t,0.,t*air*near,t*warm):vec4(0.,t,0.,0.); }`;
// keeps the skin of one surface: what lies behind counts as just behind, what lies before does not count at all
const SMOOTH_F = HEAD + `in vec2 uv; uniform sampler2D t; uniform ivec2 way; uniform float reach, gapA, gapB; out float o;
void main(){ ivec2 p=ivec2(gl_FragCoord.xy), top=textureSize(t,0)-1; float z=texelFetch(t,p,0).r; if(z<=0.||z>900.){ o=1000.; return; } float px=clamp(reach/z,1.,15.); int n=int(min(px,7.)); float stepLen=px/float(n); float s=z,w=1.,lo=z-gapA,hi=z+gapA;
  for(int i=1;i<=n;i++){ ivec2 d=way*int(float(i)*stepLen+.5); float a=texelFetch(t,clamp(p+d,ivec2(0),top),0).r,b=texelFetch(t,clamp(p-d,ivec2(0),top),0).r; float f=float(i)/float(n), g=exp(-f*f*2.2); if(a<lo||b<lo) continue; if(a>hi) a=z+gapB; if(b>hi) b=z+gapB; s+=(a+b)*g; w+=2.*g; }
  o=s/w; }`;
const SKIN_F = HEAD + `in vec2 uv; uniform sampler2D t; uniform vec2 tan_, px; uniform mat4 iV; uniform vec3 eye, boxA, boxB; uniform float walls; out vec4 o;
vec3 at(ivec2 p, ivec2 top){ p=clamp(p,ivec2(0),top); float z=texelFetch(t,p,0).r; vec2 u=(vec2(p)+.5)*px*2.-1.; return vec3(u*tan_*z,-z); }
void main(){ ivec2 p=ivec2(gl_FragCoord.xy), top=textureSize(t,0)-1; vec3 c=at(p,top); float z=-c.z; if(z>900.){ o=vec4(0); return; }
  vec3 a=at(p+ivec2(1,0),top)-c,b=c-at(p-ivec2(1,0),top),e=at(p+ivec2(0,1),top)-c,f=c-at(p-ivec2(0,1),top); vec3 dx=p.x==0||(p.x<top.x&&abs(a.z)<abs(b.z))?a:b, dy=p.y==0||(p.y<top.y&&abs(e.z)<abs(f.z))?e:f; if(abs(a.z-b.z)<1.6&&p.x>0&&p.x<top.x) dx=(a+b)*.5; if(abs(e.z-f.z)<1.6&&p.y>0&&p.y<top.y) dy=(e+f)*.5; vec3 n=normalize(cross(dx,dy)+vec3(0,0,1e-9)); float edge=1.;
  if(walls>.5){ vec3 d=mat3(iV)*vec3(c.xy/z,-1.); vec3 i=1./d, h=(boxA-eye)*i, k=(boxB-eye)*i, l=min(h,k), m=max(h,k); float t0=max(l.x,max(l.y,l.z)), t1=min(m.x,min(m.y,m.z)); if(t1>t0&&t0>0.&&z<t0+.95&&l.z<t0){ vec3 w=l.x>=t0?vec3(-sign(d.x),0,0):vec3(0,-sign(d.y),0); float g=fall(.55,.95,z-t0); n=normalize(mix(n,transpose(mat3(iV))*w,g)); z=mix(z,t0,g); edge+=4.*g*(1.-g); } }
  o=vec4(n.xy,z,1.)*edge; }`;  // the edge from the top to an open side weighs up to twice as much, which tells it from the rest

// ---- all of it together
const JOIN_F = HEAD + LIGHT + `
in vec2 uv; uniform sampler2D tScene, tDepth, tIce, tWater, tSum; uniform vec2 tan_, clip; uniform mat4 iV; uniform vec3 eye; out vec4 o;
float far_(vec2 u){ float d=texture(tDepth,u).r; return clip.x*clip.y/(clip.y-d*(clip.y-clip.x)); }
struct Skin { vec3 n; float z; float on, edge; };
Skin skin(sampler2D t, vec2 u){ vec4 w=texture(t,u); Skin s; s.on=smoothstep(.35,.8,w.a); s.edge=max(0.,w.a-1.); if(w.a<.02){ s.n=vec3(0,0,1); s.z=1e4; s.on=0.; return s; } s.n.xy=w.xy/w.a; s.n.z=sqrt(max(.02,1.-dot(s.n.xy,s.n.xy))); s.n=normalize(s.n); s.z=w.z/w.a; return s; }
vec3 place(vec2 u, float z){ return (iV*vec4((u*2.-1.)*tan_*z,-z,1.)).xyz; }
// ice: clear enough to see through where it is thin, milky and blue where it is thick, with frost on what looks up and a bright rim
vec3 iceOver(vec3 back, vec2 u, Skin s, float thick, bool wet){ vec3 X=place(u,s.z), n=mat3(iV)*s.n, v=normalize(eye-X); vec3 q=X*1.3; n=normalize(n+.16*(vec3(noise(q),noise(q+7.),noise(q+13.))-.5)); float nv=clamp(dot(n,v),0.,1.); vec3 su=sunAt(X,n), em=embers(X,n); float wrap=max(0.,dot(n,sun)*.65+.35), behind=max(dot(-v,sun),0.);
  float veil=noise(X*.55+2.*noise(X*.31)), vein=smoothstep(.56,.74,veil); vec3 room=around(n); vec3 thru=back*exp(-vec3(.42,.1,.05)*thick); vec3 deep=vec3(.1,.42,.62)*(room*1.15+su*(.3+.55*behind*behind)+em*1.1)+vec3(.02,.06,.09)*dot(light,vec3(.12)); vec3 frost=vec3(.84,.93,1.)*(room*.95+su*wrap*.5+em*.95);
  vec3 c=mix(thru,deep,clamp(.34+.5*(1.-exp(-thick*.34)),0.,.86)); float top_=smoothstep(.25,.9,n.z); c=mix(c,frost,clamp(vein*.34+.2+.42*top_+.18*exp(-thick*.7),0.,.86)); float rim=pow(1.-nv,2.2); c+=(room*.75+su*(.12+.5*behind))*rim*(wet?.25:.8);
  float F=(wet?.01:.035)+(wet?.2:.42)*pow(1.-nv,4.); vec3 r=reflect(-v,n), h=normalize(v+sun); c=mix(c,skySun(r),F); c+=su*(pow(max(dot(n,h),0.),220.)*(wet?.4:3.4)+pow(max(dot(n,h),0.),22.)*.2); c+=em*pow(1.-nv,2.)*.5; float g=hash(floor(X*6.)); c+=su*step(.994,g)*pow(max(dot(n,h),0.),3.)*1.2; return c; }
#ifdef BIG
uniform sampler2D tCrust;
// on a world this large ice is a white land: a map can lie on it, broken faces are blue, and only the thinnest of it lets the sea through
vec3 iceLand(vec3 back, vec2 u, Skin s, float thick){ vec3 X=place(u,s.z), n=mat3(iV)*s.n, v=normalize(eye-X), r=X-globe.xyz, U=normalize(r); float flat_=smoothstep(.72,.96,dot(n,U)), high=length(r)-globe.w; n=normalize(mix(n,U,.9*flat_)); vec3 q=X*2.6; n=normalize(n+(.1+.16*(1.-flat_))*(vec3(noise(q),noise(q+9.),noise(q+17.))-.5));
  float dl=dot(U,sun), nl=max(dot(n,sun),0.), nv=clamp(dot(n,v),0.,1.); vec3 warm=mix(vec3(1.,.6,.4),vec3(1),smoothstep(0.,.3,dl)); vec3 su=light*warm*smoothstep(-.06,.2,dl)*shade(X,n)*(1.-.6*over(U)), em=embers(X,n);
  float lod=log2(max(max(length(dFdx(U)),length(dFdy(U)))*163.,1.)); vec3 m=pow(textureLod(tCrust,lay(U),min(lod,6.)).rgb,vec3(2.2)); m=mix(vec3(.86,.91,.97),m*1.12,flat_*fall(.7,2.2,abs(high))); m=mix(vec3(.3,.62,.86),m,mix(.35,1.,flat_)); float k=1.-exp(-thick*1.5);
  vec3 c=m*(around(U)*1.5+su*(nl*.52+.05)+em*.9)+su*vec3(.01,.05,.08)*(1.-flat_); vec3 h=normalize(v+sun); c+=su*pow(max(dot(n,h),0.),30.)*.05; float g=hash(floor(X*9.)); c+=su*step(.9965,g)*pow(max(dot(n,h),0.),4.)*.8; vec3 thru=back*exp(-vec3(.5,.12,.05)*thick)+vec3(.02,.09,.13)*su*nl*k; return mix(thru,c,clamp(.16+k*1.05,0.,1.)); }
#endif
// the air over what glows bends the view a little, and rises
vec2 haze(vec2 u){ vec2 s=vec2(0); vec3 d=normalize(place(u,1.)-eye); for(int i=0;i<hots;i++){ vec3 a=hotAt[i].xyz-eye; float t=dot(a,d); vec3 e=d*t-a; float w=fall(.3,1.,length(e.xy)/(2.+max(e.z,0.)*.2))*smoothstep(.8,3.2,e.z)*exp(-max(e.z,0.)*.1)*min(1.,dot(hotIs[i],vec3(.05))); if(w>.01){ vec3 q=vec3(e.xy*2.1,e.z*1.2-clock*8.)+float(i)*7.; s+=w*(vec2(noise(q),noise(q+31.))-.5)*.5/t/tan_; } } return s; }
void main(){ vec2 at=uv; if(hots>0&&stars<.5) at+=haze(uv); vec4 w0=texture(tSum,at); float zs=far_(at); Skin wa=skin(tWater,at), ic=skin(tIce,at); vec3 c=texture(tScene,at).rgb; float glare=0.;
  if(wa.z>zs+.05) wa.on=0.; if(ic.z>zs+.05) ic.on=0.; bool iceFirst=ic.on>0.&&ic.z<wa.z+.12;
  vec2 u=at; float tw=w0.r, ti=w0.g;
  if(iceFirst&&ic.on>0.){ float k=min(ti,5.)*.22/ic.z; vec2 b=at-ic.n.xy*k/tan_*.5; if(far_(b)>ic.z&&ti>.05) u=mix(at,b,ic.on); }
  // the rounded edge between the water's top and an open side is no place for the sun's glint: it would be a dotted line
  Skin wb=skin(tWater,u); float even=fall(.02,.3,wb.edge)*fall(.12,.4,length(fwidth(wb.n))); if(wb.z>far_(u)+.05) wb.on=0.; vec4 w1=texture(tSum,u); vec2 u2=u; float zb=far_(u);
  if(wb.on>0.){ float th=min(w1.r,max(0.,zb-wb.z)+.4); float k=min(th,7.)*.25/wb.z; vec2 b=u-wb.n.xy*k/tan_*.5; if(far_(b)>wb.z-.1) u2=mix(u,b,wb.on); }
  c=texture(tScene,u2).rgb; float zf=far_(u2); Skin ib=skin(tIce,u2); vec4 w2=texture(tSum,u2);
  if(!iceFirst&&ib.on>0.&&ib.z<zf+.05){ vec2 b=u2-ib.n.xy*min(w2.g,4.)*.12/ib.z/tan_*.5; vec3 back=far_(b)>ib.z?texture(tScene,b).rgb:c; c=mix(c,
#ifdef BIG
    iceLand(back,u2,ib,w2.g)
#else
    iceOver(back,u2,ib,w2.g,wb.on>.5)
#endif
    ,ib.on); zf=mix(zf,min(zf,ib.z),ib.on); }
#ifdef BIG
  if(wb.on>0.){ vec3 X=place(u,wb.z), U=normalize(X-globe.xyz), v=normalize(eye-X), n=mat3(iV)*wb.n; n=normalize(mix(n,U,.95*smoothstep(.8,.97,dot(n,U)))); vec3 q=X*2.2; n=normalize(n+.07*(vec3(noise(q),noise(q+9.),noise(q+17.))-.5));
    float dl=dot(U,sun), nl=max(dot(n,sun),0.), nv=clamp(dot(n,v),0.,1.), th=max(min(w1.r*1.05,max(0.,zf-wb.z)+.3),.02); vec3 warm=mix(vec3(1.,.5,.25),vec3(1),smoothstep(0.,.35,dl)); vec3 su=light*warm*smoothstep(-.06,.2,dl)*shade(X,n)*(1.-.62*over(U)), em=embers(X,n);
    vec3 pass=exp(-dim*th*1.5), room=around(U); vec3 b=c*pass+milk*(room*1.6+su*(.12+.95*nl)+em*.9)*(1.-exp(-dim.y*th*2.2)); float fr=w1.b/max(w1.r,.6), froth=smoothstep(.03,.4,fr)*.85; b=mix(b,vec3(.9,.94,.97)*(room+su*(.2+.8*nl)*.5+em*.9),froth*(1.-exp(-w1.r*1.1)));
    vec3 h=normalize(v+sun); float shine=max(dot(n,h),0.); b+=su*(pow(shine,150.)*.2+pow(shine,26.)*.045)*(1.-froth); b+=em*pow(1.-nv,3.)*.3; c=mix(c,b,wb.on); }
#else
  if(wb.on>0.){ vec3 X=place(u,wb.z), n=mat3(iV)*wb.n, v=normalize(eye-X), U=stars>.5?normalize(X-globe.xyz):vec3(0,0,1); n=normalize(mix(n,U,.9*smoothstep(.9,.985,dot(n,U)))); float rip=1.; vec3 q=vec3(X.xy*1.9,X.z*1.9+clock*.7); vec3 q2=X*.62+vec3(0,0,clock*.35); n+=.05*(vec3(noise(q),noise(q+9.),noise(q+17.))-.5); if(stars>.5) n+=.13*(vec3(noise(q2),noise(q2+9.),noise(q2+17.))-.5); n=normalize(n); float nv=clamp(dot(n,v),0.,1.); float th=max(min(w1.r*1.05,max(0.,zf-wb.z)+.3),.02); vec3 su=light*mix(1.,shade(X,n),stars>.5?.55:1.);
    th=max(th,.9*pow(1.-nv,1.5)); vec3 pass=exp(-dim*th); vec3 em=embers(X,n); float through=pow(max(dot(-v,sun),0.),2.)*exp(-th*.16); vec3 lit=milk*(around(vec3(0,0,1))*.75+su*(.16+1.1*through)+em*.8)*1.5; vec3 b=c*pass+lit*(1.-exp(-dim.x*th*.85)); float fr=w1.b/max(w1.r,.6); float froth=smoothstep(.02,.34,fr)*.82; vec3 white=vec3(.9,.95,.97)*(around(n)*.8+su*max(0.,dot(n,sun)*.7+.3)*.42+em*.8); b=mix(b,white,froth*(1.-exp(-w1.r*1.3)));
    float F=.02+.98*pow(1.-nv,5.); vec3 r=reflect(-v,n), h=normalize(v+sun); if(r.z<-.1&&stars<.5) F*=.45; b=mix(b,stars>.5?sky(r)+vec3(.16,.42,.9)*(.15+max(0.,dot(n,sun)+.35)):mix(sky(r),skySun(r),even),F*(1.-froth*.7)); b+=su*pow(max(dot(n,h),0.),420.)*(stars>.5?2.4:7.)*(1.-froth*.8)*even; c=mix(c,b,wb.on); }
#endif
  if(iceFirst&&ic.on>0.) c=mix(texture(tScene,at).rgb*(1.-wa.on)+c*wa.on,
#ifdef BIG
    iceLand(c,at,ic,ti)
#else
    iceOver(c,at,ic,ti,false)
#endif
    ,ic.on);
  o=vec4(c,1.); }`;

// ---- foam, spray and steam, drawn one by one
const FOAM_V = HEAD + `
layout(location=0) in uvec4 a; uniform mat4 V, P; uniform float tall, size; uniform int want; uniform vec4 globe; uniform sampler2D tWater, tIce; out vec3 mid; out float R, on; flat out float id, clear; flat out int kind;
void main(){ int b=int(a.w); clear=0.; kind=b&3; float air=float((b>>7)&31)/31., full=float(b>>12)/12.; vec4 e=V*vec4(vec3(a.xyz)/512.,1.); mid=e.xyz; vec4 p=P*e; id=fract(float(gl_VertexID)*.61803); on=0.; R=.1;
  if(want==0){ if(kind==0&&(b>>12)!=15){ vec2 u=p.xy/p.w*.5+.5; vec4 w=textureLod(tWater,u,0.); float zs=w.a>.05?w.z/w.a:1e4; float up=1.-smoothstep(.35,1.1,-mid.z-zs); float lone=1.-smoothstep(.12,.42,full); on=max(smoothstep(.1,.5,air)*up*.85,lone*.9); clear=lone; R=size*(.13+.2*id*id+.12*air)*(lone>.5?.9:1.);
#ifdef BIG
    float high=length(vec3(a.xyz)/512.-globe.xyz)-globe.w; lone=(1.-smoothstep(.2,.5,full))*max(smoothstep(.35,1.1,high),.7*smoothstep(.7,1.6,-high)); clear=lone; float crowd=smoothstep(.1,.36,full); on=max(smoothstep(.12,.55,air)*up*.7,lone*mix(.34,1.,crowd)); R=size*mix(.45+.35*id,mix(.75+.9*id,1.7+1.4*id,crowd),lone);
#endif
  } }
#ifdef BIG
  else if(want==2){ if(kind==0&&(b>>12)!=15){ on=(1.-smoothstep(.2,.45,full))*smoothstep(.5,1.4,length(vec3(a.xyz)/512.-globe.xyz)-globe.w); R=.05+.11*id*id; } }
#endif
 
#ifdef BIG
  // fine spray in empty space: every drop that flies is drawn as one soft cloud and two fine drops round its place, wider and fainter the older it is, and one in twenty glitters
  else if(want==3){ float old=float(b>>12), k=float(gl_InstanceID); vec3 j=fract(sin(vec3(id*91.7+k*3.1,id*47.3+k*7.7,id*73.1+k*5.3))*43758.5)-.5; id=fract(id*3.7+k*.377); clear=step(.95,id); mid+=j*size*(2.+.75*old); p=P*vec4(mid,1.); bool wide=k<.5; if(wide) clear=0.; on=exp(-old*.21)*(wide?.055+.05*id:mix(.08+.07*id,.8,clear)); R=size*(wide?(1.2+.44*old)*(.6+.8*id):mix((.34+.15*old)*(.6+.8*id),.12,clear)); }
#endif
  else if(kind==2){ on=1.; R=size*(air>.02?.5:1.9+1.5*id); }
  gl_Position=on>.02?p:vec4(2,2,2,1); gl_PointSize=max(1.,R*P[1][1]*tall/p.w); if(want==0) on*=min(1.,R*P[1][1]*tall/p.w/1.3); }`;
const FOAM_F = HEAD + LIGHT + `in vec3 mid; in float R, on; flat in float id, clear; flat in int kind; uniform int want; uniform float thin; uniform sampler2D tDepth, tIce, tWater; uniform vec2 px, clip; uniform mat4 iV; out vec4 o;
void main(){ vec2 q=gl_PointCoord*2.-1.; float d=dot(q,q); if(d>1.) discard; vec2 u=gl_FragCoord.xy*px; float z=-mid.z, dz=texture(tDepth,u).r, zs=clip.x*clip.y/(clip.y-dz*(clip.y-clip.x)); vec4 i=texture(tIce,u); if(i.a>.3) zs=min(zs,i.z/i.a); if(z>zs+.3) discard;
  vec3 n=normalize(mat3(iV)*vec3(q.x,-q.y,sqrt(1.-d))); vec3 X=(iV*vec4(mid,1.)).xyz;
#ifdef BIG
  vec4 sea=texture(tWater,u); if(sea.a>.4&&z>sea.z/sea.a+.6) discard;
  vec3 U=normalize(X-globe.xyz), su=light*shade(X,U)*smoothstep(-.35,.1,dot(U,sun)+.02*(length(X-globe.xyz)-globe.w)), c=vec3(.93,.96,1.)*(around(U)*1.2+su*(.28+.14*dot(n,sun))+embers(X,U)*1.1);
  if(want==3){ float w=on*(1.-d)*(1.-d); c=vec3(.86,.94,1.)*(around(U)*1.3+su*(.34+.5*pow(max(dot(normalize(X-iV[3].xyz),sun),0.),3.))+embers(X,U)); o=vec4(c*w,w*.8); return; }
  vec2 r=mat2(cos(id*44.),sin(id*44.),-sin(id*44.),cos(id*44.))*q*vec2(1.,1.+.9*id); float f=noise(vec3(r*2.1+id*40.,id*9.+clock*.3))*.6+noise(vec3(r*5.3+id*17.,id*5.))*.4, w=want==2?on*.75:on*(1.-d)*(1.-d)*mix(.15+1.7*f,2.2*smoothstep(.34,.8,f),want==0?clear:.5)*(want==0?mix(.5,.22,clear):.34); w=min(w,1.); if(want==2) c*=1.6; o=vec4(c*w,w); return;
#endif
  if(want==0){ vec3 su=light*shade(X,vec3(0,0,1)); vec3 c=vec3(.93,.96,.98)*(around(n)*.85+su*max(0.,dot(n,sun)*.6+.4)*.42+embers(X,n)); float w=on*fall(.55,1.,d); if(clear>0.){ vec3 v=normalize(mat3(iV)*-mid); float rim=pow(1.-clamp(dot(n,v),0.,1.),1.6), spark=pow(max(dot(n,normalize(sun+v)),0.),50.); c=mix(c,around(n)*mix(vec3(.45,.72,.82),vec3(1.05),rim)+light*spark*1.5,clear); w*=mix(1.,min(1.,.3+.75*rim+spark),clear); } o=vec4(c,w); }
  else { float f=noise(vec3(q*1.6+id*40.,clock*.5+id*9.))*.7+noise(vec3(q*3.7+id*11.,clock*.8))*.3; float a=fall(.1,1.,d+.6*(f-.5))*on; a*=smoothstep(0.,1.6,zs-z+.6)*(R<1.?.5:.17*thin); vec3 su=light*shade(X,vec3(0,0,1)); o=vec4(vec3(.95,.97,1.)*(around(n)*.75+su*(.24+.12*n.z)+embers(X,n)*1.4),a); } }`;
// ---- glow round what is bright, and the last step to the screen
const BRIGHT_F = HEAD + `in vec2 uv; uniform sampler2D t; uniform vec2 px; out vec4 o; void main(){ vec3 c=vec3(0); for(int i=0;i<4;i++){ vec2 d=vec2(i&1,i>>1)*2.-1.; vec3 a=texture(t,uv+d*px).rgb; c+=min(a,vec3(24.)); } c*=.25; float l=max(c.r,max(c.g,c.b)); o=vec4(c*smoothstep(1.15,3.2,l),1.); }`;
const BLUR_F = HEAD + `in vec2 uv; uniform sampler2D t; uniform vec2 way; out vec4 o; void main(){ vec3 c=texture(t,uv).rgb*.227; c+=(texture(t,uv+way*1.385).rgb+texture(t,uv-way*1.385).rgb)*.316; c+=(texture(t,uv+way*3.231).rgb+texture(t,uv-way*3.231).rgb)*.07; o=vec4(c,1.); }`;
const LAST_F = HEAD + `in vec2 uv; uniform sampler2D t, tGlow, tGlow2; uniform float clock, bright, halo; out vec4 o; vec3 film(vec3 x){ x*=.72*bright; return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.); }
void main(){ vec3 c=texture(t,uv).rgb+texture(tGlow,uv).rgb*.42*halo+texture(tGlow2,uv).rgb*.5*halo; c=film(c); c=pow(c,vec3(1./2.2)); vec2 q=uv-.5; c*=1.-.32*dot(q,q); float g=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453); o=vec4(c+(g-.5)/255.,1.); }`;

const EVEN_F = HEAD + `in vec2 uv; uniform sampler2D t; uniform vec2 px; out vec4 o; float lum(vec3 c){ return dot(c,vec3(.3,.59,.11)); }
void main(){ vec3 m=texture(t,uv).rgb; float a=lum(textureOffset(t,uv,ivec2(-1,-1)).rgb),b=lum(textureOffset(t,uv,ivec2(1,-1)).rgb),c=lum(textureOffset(t,uv,ivec2(-1,1)).rgb),d=lum(textureOffset(t,uv,ivec2(1,1)).rgb),e=lum(m); float lo=min(e,min(min(a,b),min(c,d))),hi=max(e,max(max(a,b),max(c,d))); if(hi-lo<max(.03,hi*.1)){ o=vec4(m,1.); return; }
  vec2 w=vec2(-((a+b)-(c+d)),(a+c)-(b+d)); float k=1./(min(abs(w.x),abs(w.y))+max((a+b+c+d)*.03,.008)); w=clamp(w*k,-8.,8.)*px; vec3 p=.5*(texture(t,uv+w*(1./3.-.5)).rgb+texture(t,uv+w*(2./3.-.5)).rgb), q=p*.5+.25*(texture(t,uv-w*.5).rgb+texture(t,uv+w*.5).rgb); float l=lum(q); o=vec4(l<lo||l>hi?p:q,1.); }`;

const glow_of = T => { const e = Math.min(1.4, Math.max(0, (T - 760) / 1000)) ** 1.7 * 26; return [e, e * Math.min(0.42, Math.max(0, (T - 960) * 0.00026)), e * Math.min(0.2, Math.max(0, (T - 1650) * 0.00012))]; };
/// The middle of the ground's shape. A world names it in `globe` where that is not the place that everything falls to.
const hub = w => w.globe?.middle || w.pull.middle;
export class Draw {
  constructor(canvas) {
    const gl = this.gl = canvas.getContext('webgl2', { antialias: false, alpha: false, depth: false, stencil: false, powerPreference: 'high-performance', preserveDrawingBuffer: false }); if (!gl) throw new Error('no webgl2'); this.canvas = canvas;
    this.deep = !!gl.getExtension('EXT_color_buffer_float'); if (!this.deep && !gl.getExtension('EXT_color_buffer_half_float')) throw new Error('no float pictures'); gl.getExtension('OES_texture_float_linear');
    this.made = {}; this.sharp = 1; this.pictures = {}; this.charts = {}; this.big = false; this.time = 0; this.walls = [];
    this.drops = gl.createBuffer(); this.dropsVao = gl.createVertexArray(); gl.bindVertexArray(this.dropsVao); gl.bindBuffer(gl.ARRAY_BUFFER, this.drops); gl.bufferData(gl.ARRAY_BUFFER, 98304 * 8, gl.DYNAMIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribIPointer(0, 4, gl.UNSIGNED_SHORT, 8, 0);
    this.hot = { n: 0, at: new Float32Array(24), is: new Float32Array(18) }; this.none = gl.createVertexArray(); this.block(); this.n = 0;
  }
  // ---- programs are made when first asked for
  use(name, v, f) { const gl = this.gl, big = this.big && (v + f).includes('#ifdef BIG'); if (big) { name += 'Big'; v = v.replace('\n', '\n#define BIG\n'); f = f.replace('\n', '\n#define BIG\n'); } let p = this.made[name]; if (!p) { const s = (k, t) => { const o = gl.createShader(k); gl.shaderSource(o, t); gl.compileShader(o); return o; }; const a = s(gl.VERTEX_SHADER, v), b = s(gl.FRAGMENT_SHADER, f); const id = gl.createProgram(); gl.attachShader(id, a); gl.attachShader(id, b); gl.linkProgram(id); if (!gl.getProgramParameter(id, gl.LINK_STATUS)) throw new Error(name + ': ' + (gl.getShaderInfoLog(a) || '') + (gl.getShaderInfoLog(b) || '') + gl.getProgramInfoLog(id)); p = this.made[name] = { id, at: {} }; } gl.useProgram(p.id); this.p = p; return p; }
  at(n) { const a = this.p.at; return n in a ? a[n] : a[n] = this.gl.getUniformLocation(this.p.id, n); }
  set(o) { const gl = this.gl; for (const n in o) { const l = this.at(n), v = o[n]; if (l === null) continue; if (typeof v === 'number') gl.uniform1f(l, v); else if (v.length === 16) gl.uniformMatrix4fv(l, false, v); else if (v.length === 9) gl.uniformMatrix3fv(l, false, v); else if (v.length === 4) gl.uniform4fv(l, v); else if (v.length === 3) gl.uniform3fv(l, v); else gl.uniform2fv(l, v); } }
  whole(o) { for (const n in o) { const l = this.at(n); if (l !== null) Array.isArray(o[n]) ? this.gl.uniform2iv(l, o[n]) : this.gl.uniform1i(l, o[n]); } }
  bind(o) { const gl = this.gl; let i = 0; for (const n in o) { const l = this.at(n); if (l === null) continue; gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, o[n].t || o[n]); gl.uniform1i(l, i++); } }
  // ---- pictures to draw into
  picture(name, w, h, kind) {
    const gl = this.gl; let p = this.pictures[name]; if (p && p.w === w && p.h === h) return p; if (p) { gl.deleteTexture(p.t); gl.deleteFramebuffer(p.f); if (p.d) gl.deleteTexture(p.d); if (p.b) gl.deleteRenderbuffer(p.b); }
    p = this.pictures[name] = { w, h, t: gl.createTexture(), f: gl.createFramebuffer() }; const [inner, form, type, soft] = { hdr: [gl.RGBA16F, gl.RGBA, gl.HALF_FLOAT, 1], far: this.deep ? [gl.R32F, gl.RED, gl.FLOAT, 0] : [gl.R16F, gl.RED, gl.HALF_FLOAT, 0], shade: [gl.DEPTH_COMPONENT24, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, 2], top: [gl.DEPTH_COMPONENT24, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, 0], plain: [gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, 1] }[kind.split('+')[0]];
    const tex = (t, i, f, y, s) => { gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, i, w, h, 0, f, y, null); const q = s ? gl.LINEAR : gl.NEAREST; for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, q], [gl.TEXTURE_MAG_FILTER, q], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b); if (s === 2) gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE); };
    tex(p.t, inner, form, type, soft); gl.bindFramebuffer(gl.FRAMEBUFFER, p.f); const depthOnly = kind === 'shade' || kind === 'top'; gl.framebufferTexture2D(gl.FRAMEBUFFER, depthOnly ? gl.DEPTH_ATTACHMENT : gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, p.t, 0); if (depthOnly) { gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE); }
    if (kind.endsWith('+depth')) { p.d = gl.createTexture(); tex(p.d, gl.DEPTH_COMPONENT24, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, 0); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, p.d, 0); } if (kind.endsWith('+room')) { p.b = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, p.b); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, p.b); }
    return p;
  }
  into(p) { const gl = this.gl; gl.bindFramebuffer(gl.FRAMEBUFFER, p ? p.f : null); gl.viewport(0, 0, p ? p.w : this.canvas.width, p ? p.h : this.canvas.height); }
  fill() { const gl = this.gl; gl.bindVertexArray(this.none); gl.drawArrays(gl.TRIANGLES, 0, 3); }

  // ---- maps, for worlds that have them. Each is fetched once, when it is first asked for, and a plain colour stands in until it is here. One that did not come is asked for again when a world is opened
  chart(file, plain, fold) {
    const gl = this.gl, name = file || 'plain ' + plain, had = this.charts[name]; if (had) return had; const c = this.charts[name] = { t: gl.createTexture(), here: false }, wear = (t, how) => { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t); for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, how], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.REPEAT], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b); };
    wear(c.t, gl.LINEAR); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(plain)); if (!file) return c;
    c.come = fetch(new URL(file, import.meta.url)).then(r => { if (!r.ok) throw new Error(file + ' ' + r.status); return r.blob(); }).then(b => createImageBitmap(b, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' })).then(p => {
      if (gl.isContextLost()) return; gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST); const raw = fold ? gl.createTexture() : c.t; wear(raw, fold ? gl.LINEAR : gl.LINEAR_MIPMAP_LINEAR); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, p);
      if (fold) { const f = gl.createFramebuffer(); wear(c.t, gl.LINEAR_MIPMAP_LINEAR); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, p.width, p.height / 3, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, c.t, 0); gl.viewport(0, 0, p.width, p.height / 3); this.use('fold', QUAD, HEAD + FOLD_F); this.bind({ t: raw }); this.fill(); gl.deleteFramebuffer(f); gl.deleteTexture(raw); }
      wear(c.t, gl.LINEAR_MIPMAP_LINEAR); gl.generateMipmap(gl.TEXTURE_2D); p.close?.(); c.here = true; this.arrived?.(file);
    }).catch(e => { c.lost = true; console.warn(String(e)); }); return c;
  }
  moons() { return this.chart('maps/moons.webp', [150, 146, 140, 255]); }
  /// The ground of a planet-sized world: every still solid of it, with the map's own heights on top.
  globe(w) {
    const gl = this.gl, { v, ix, from } = globe_mesh(w.still, hub(w), w.maps.soft); this.globeVao ??= gl.createVertexArray(); this.globeV ??= gl.createBuffer(); this.globeI ??= gl.createBuffer(); gl.bindVertexArray(this.globeVao); gl.bindBuffer(gl.ARRAY_BUFFER, this.globeV); gl.bufferData(gl.ARRAY_BUFFER, v, gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 16, 0); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.globeI); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, ix, gl.STATIC_DRAW); this.globeFrom = from;
    const m = w.maps; this.charted = { tMap: this.chart(m.colour, m.plain || [96, 104, 72, 255]), tMore: this.chart(m.more, m.flat || [0, 0, 0, 255], true), tCrust: this.chart(m.crust, [235, 240, 246, 255]), tRing: this.chart(this.sky.saturn && 'maps/rings.webp', [0, 0, 0, 0]) }; this.moons();
  }
  ball(coarse) { const gl = this.gl, [a, b] = this.globeFrom.slice(coarse, coarse + 2); gl.bindVertexArray(this.globeVao); gl.drawElements(gl.TRIANGLES, b - a, gl.UNSIGNED_INT, 4 * a); }

  // ---- one block that can be any box or ball: eight eighths of a ball, pulled apart in the shader
  block() { [this.blockVao, this.blockCount, this.copies] = this.mesh(7); [this.beadVao, this.beadCount, this.beadCopies] = this.mesh(2); }
  /// The block with `m` steps to an eighth of each side, and a buffer for its copies. The coarse one is for the bits: parcels of a stuff, drawn one by one.
  mesh(m) {
    const gl = this.gl, v = [], ix = []; const sides = [[0, 1, 2], [1, 2, 0], [2, 0, 1]];
    for (const [a, b, c] of sides) for (const s of [-1, 1]) { const row = []; for (let h = 0; h < 2; h++) for (let j = 0; j <= m; j++) for (let q = 0; q < 2; q++) for (let i = 0; i <= m; i++) { const u = q ? i / m : i / m - 1, w = h ? j / m : j / m - 1; const n = [0, 0, 0]; n[a] = s; n[b] = Math.tan(u * Math.PI / 4); n[c] = Math.tan(w * Math.PI / 4); const k = [0, 0, 0]; k[a] = s; k[b] = q ? 1 : -1; k[c] = h ? 1 : -1; row.push([...k, ...unit(n)]); }
      const at = v.length / 6, wide = 2 * (m + 1); row.forEach(r => v.push(...r)); for (let j = 0; j < wide - 1; j++) for (let i = 0; i < wide - 1; i++) { const p = at + j * wide + i; s > 0 ? ix.push(p, p + 1, p + wide, p + 1, p + wide + 1, p + wide) : ix.push(p, p + wide, p + 1, p + 1, p + wide, p + wide + 1); } }
    const vao = gl.createVertexArray(); gl.bindVertexArray(vao); const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 24, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 24, 12);
    const i = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, i); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(ix), gl.STATIC_DRAW); const copies = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, copies); for (let k = 0; k < 7; k++) { gl.enableVertexAttribArray(2 + k); gl.vertexAttribPointer(2 + k, 4, gl.FLOAT, false, 112, 16 * k); gl.vertexAttribDivisor(2 + k, 1); } return [vao, ix.length, copies];
  }
  /// Adds the parts of a thing to a list of copies: its place, its turn (1, i, j, k), its colours.
  static parts(list, parts, middle, scale, p, q, paints, look, heat = 0, wet = 0) {
    const [w, x, y, z] = q, r = [[1 - 2 * (y * y + z * z), 2 * (x * y - w * z), 2 * (x * z + w * y)], [2 * (x * y + w * z), 1 - 2 * (x * x + z * z), 2 * (y * z - w * x)], [2 * (x * z - w * y), 2 * (y * z + w * x), 1 - 2 * (x * x + y * y)]];
    for (const t of parts) { const c = paints ? paints[t.paint || 0] : t.colour || look.colour, b = t.b || [t.r, t.r, t.r]; list.push(...r[0], p[0], ...r[1], p[1], ...r[2], p[2], ...b, t.r, t.a[0] - middle[0], t.a[1] - middle[1], t.a[2] - middle[2], scale, ...c, t.grain ?? look.grain, t.metal ?? look.metal, t.rough ?? look.rough, t.heat ? t.heat + 273 : heat, wet); }
  }
  /// The bits of this moment as copies of the coarse block: each a ball of its stuff's colour, smooth where it is liquid, small where it is gas, glowing by its heat. Says how many.
  beads_of(bits, per) {
    const n = bits ? bits.length / PER_BIT : 0; if (!n) return 0; const out = this.beadList?.length >= 28 * n ? this.beadList : this.beadList = new Float32Array(28 * Math.max(256, 2 * n)), r = Math.cbrt(1 / per) * 0.72;
    for (let j = 0; j < n; j++) { const q = PER_BIT * j, o = 28 * j, code = bits[q + 4], look = BIT_LOOKS[code & 15] || BIT_LOOKS[1], state = code >> 4, c = look.colour; out.fill(0, o, o + 28); out[o] = out[o + 5] = out[o + 10] = 1; out[o + 3] = bits[q]; out[o + 7] = bits[q + 1]; out[o + 11] = bits[q + 2]; out[o + 12] = out[o + 13] = out[o + 14] = out[o + 15] = 1;
      out[o + 19] = state === 3 ? r * 0.5 : state === 1 ? r * 1.12 : r; out[o + 20] = c[0]; out[o + 21] = c[1]; out[o + 22] = c[2]; out[o + 23] = state === 1 ? 0 : look.grain; out[o + 24] = look.metal; out[o + 25] = state === 1 ? Math.min(look.rough, 0.16) : look.rough; out[o + 26] = bits[q + 3]; }
    const gl = this.gl; gl.bindBuffer(gl.ARRAY_BUFFER, this.beadCopies); gl.bufferData(gl.ARRAY_BUFFER, out.subarray(0, 28 * n), gl.DYNAMIC_DRAW); return n;
  }
  /// Draws the bits with the program that is in use: after the things, wherever they are drawn.
  beads(n) { if (!n) return; const gl = this.gl; gl.bindVertexArray(this.beadVao); gl.drawElementsInstanced(gl.TRIANGLES, this.beadCount, gl.UNSIGNED_SHORT, 0, n); }
  /// Draws a list of copies of the block.
  blocks(list, lit, maps) { const gl = this.gl, count = this.copies_of(list); this.use('part', PART_V, PART_F); this.light_up(lit); this.bind(maps); gl.bindVertexArray(this.blockVao); gl.drawElementsInstanced(gl.TRIANGLES, this.blockCount, gl.UNSIGNED_SHORT, 0, count); }
  copies_of(list) { const gl = this.gl; gl.bindBuffer(gl.ARRAY_BUFFER, this.copies); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(list), gl.DYNAMIC_DRAW); return list.length / 28; }

  /// Planets that are not hard are drawn by melt.js, with the programs and the pictures of this file.
  get melting() { return this.melt ??= new Melt(this, { HEAD, LIGHT, QUAD, SKY_F, SMOOTH_F, SKIN_F, look_at, flat, times }); }

  // ---- a world: its light, its ground, what stands in it
  world(w) {
    for (const n in this.charts) if (this.charts[n].lost) { this.gl.deleteTexture(this.charts[n].t); delete this.charts[n]; }
    this.w = w; this.damp = 0; this.sky = SKIES[w.sky]; this.sky.sun = unit(this.sky.sun); this.soft = w.kind === 'soft'; if (this.soft) { this.big = true; this.melting.world(w); return; } const [nx, ny, nz] = w.grid, g = w.ground; const list = []; const plain = (colour, grain, rough = 0.7) => ({ colour, grain, metal: 0, rough }); const still = (part, look) => Draw.parts(list, [part], [0, 0, 0], 1, [0, 0, 0], [1, 0, 0, 0], null, look);
    const box = (x0, x1, y0, y1, z0, z1, r = 0.4) => ({ a: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], b: [(x1 - x0) / 2, (y1 - y0) / 2, (z1 - z0) / 2], r }); this.walls = [];
    if (g === 'tile') { const [x0, y0, x1, y1] = w.inside, t = plain([0.36, 0.84, 0.86], 6, 0.2), lip = plain([0.96, 0.94, 0.88], 0, 0.5), rim = 14.6; still(box(1, nx - 1, 1, ny - 1, -0.2, 2, 0.1), t); const side = (n, bx) => this.walls.push([n, bx, t], [n, { a: [bx.a[0], bx.a[1], rim + 0.1], b: [bx.b[0] + 0.2, bx.b[1] + 0.2, 0.35], r: 0.3, lip: 1 }, lip]); side([-1, 0, 0], box(1, x0, 1, ny - 1, -0.2, rim, 0.1)); side([1, 0, 0], box(x1, nx - 1, 1, ny - 1, -0.2, rim, 0.1)); side([0, -1, 0], box(1, nx - 1, 1, y0, -0.2, rim, 0.1)); side([0, 1, 0], box(1, nx - 1, y1, ny - 1, -0.2, rim, 0.1)); }
    if (g === 'snow') { const t = plain([0.95, 0.97, 1.0], 8, 0.8); for (let i = 0; i < 46; i++) { const u = i / 46 * 2 * (nx + ny - 8), a = nx - 5.6, b = ny - 5.6; const [x, y] = u < a ? [u, 0] : u < a + b ? [a, u - a] : u < 2 * a + b ? [2 * a + b - u, b] : [0, 2 * a + 2 * b - u]; const r = 2 + 1.5 * Math.abs(Math.sin(i * 7.3)); still({ a: [x + 2.8 + 0.7 * Math.sin(i * 3.1), y + 2.8 + 0.7 * Math.cos(i * 5.7), 4.5 - r * 0.8], r }, t); } }
    this.big = !!w.maps; this.charted = {}; this.stillOf = []; if (this.big) this.globe(w); else for (const [at, p] of w.still.entries()) { const from = list.length; if (p.look === 'core') still(p, plain([0.5, 0.34, 0.26], 7, 0.9)); else if (p.look === 'snow') still(p, plain([0.95, 0.97, 1.0], 8, 0.8)); else if (p.look === 'rock') still(p, plain([0.5, 0.46, 0.44], 7, 0.8)); else if (p.look === 'isle') still(p, plain([0.72, 0.6, 0.44], 7, 0.9)); else if (p.look === 'grass') { still(p, plain([0.36, 0.62, 0.24], 10, 0.95)); this.isle(list, p.a.map((v, a) => a === 2 ? v + p.b[2] : v)); } if (p.of) this.stillOf.push([at, from, list.length]); }
    this.stillCount = list.length / 28; this.stillList = list; this.wallNow = null; if (w.profile) this.slope(w); else this.slopeCount = 0; this.cam = null;
  }
  // a palm and a small house on a flat top
  isle(list, top) {
    const put = (parts, x, q = [1, 0, 0, 0]) => Draw.parts(list, parts, [0, 0, 0], 1, x.map((v, a) => v + top[a]), q, null, { colour: [1, 1, 1], grain: 10, metal: 0, rough: 0.85 }), bend = [0, 0.05, 0.14, 0.27, 0.44, 0.65, 0.9]; const px = -1.7, py = 1.1;
    for (let i = 0; i < 7; i++) put([{ a: [0, 0, 0], b: [0.19 - 0.008 * i, 0.19 - 0.008 * i, 0.36], r: 0.12, colour: i & 1 ? [0.5, 0.36, 0.22] : [0.58, 0.43, 0.27] }], [px + bend[i], py, 0.25 + i * 0.55]);
    for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283 + 0.2, c = Math.cos(a), s = Math.sin(a); for (let j = 0; j < 3; j++) { const lean = [0.22, 0.02, -0.62][j], h = Math.atan2(s, c) / 2, l = -lean / 2, q = [Math.cos(h) * Math.cos(l), -Math.sin(h) * Math.sin(l), Math.cos(h) * Math.sin(l), Math.sin(h) * Math.cos(l)], d = [0.4, 1.1, 1.72][j]; put([{ a: [0, 0, 0], b: [0.44, [0.2, 0.25, 0.15][j], 0.05], r: 0.05, colour: [0.24 + 0.05 * j, 0.58 + 0.05 * j, 0.2] }], [px + 1 + c * d, py + s * d, 4.1 + [0.1, 0.14, -0.12][j]], q); } }
    put([{ a: [0, 0, 0], r: 0.2, colour: [0.45, 0.28, 0.14] }, { a: [0.3, 0.16, -0.05], r: 0.18, colour: [0.5, 0.31, 0.15] }], [px + 0.9, py - 0.25, 3.85]);
    put([{ a: [0, 0, 0.5], b: [0.62, 0.5, 0.5], r: 0.05, colour: [0.97, 0.94, 0.87] }, { a: [0, 0, 1.08], b: [0.74, 0.6, 0.12], r: 0.06, colour: [0.86, 0.28, 0.2] }, { a: [0, 0, 1.28], b: [0.5, 0.4, 0.1], r: 0.06, colour: [0.86, 0.28, 0.2] }, { a: [0, 0, 1.46], b: [0.24, 0.2, 0.08], r: 0.06, colour: [0.86, 0.28, 0.2] }, { a: [0, -0.5, 0.36], b: [0.15, 0.03, 0.34], r: 0.02, colour: [0.18, 0.42, 0.56] }], [1.5, -1.2, 0]);
  }
  // sand along a tank, with its cut sides
  slope(w) {
    const gl = this.gl, [nx, ny] = w.grid, pr = w.profile, h = x => { let y = pr[pr.length - 1][1]; for (let i = 1; i < pr.length; i++) if (x < pr[i][0]) { const [a, b] = pr[i - 1], [c, d] = pr[i]; let u = Math.max(0, (x - a) / (c - a)); y = b + (d - b) * u; break; } return y; }, soft = x => { let s = 0; for (let i = -4; i <= 4; i++) s += h(Math.max(0, x + i * 0.7)); return s / 9; }; const v = [], ix = [], m = 104, r = 14, x0 = 2, x1 = nx + 6, y0 = 2, y1 = ny - 2, low = -0.4; const bump = (x, y) => 0.12 * Math.sin(x * 0.7 + Math.sin(y * 0.5)) * Math.sin(y * 0.6 + 1.3); const z = (x, y) => 2 + soft(x) + bump(x, y);
    for (let i = 0; i <= m; i++) for (let j = 0; j <= r; j++) { const x = x0 + (x1 - x0) * i / m, y = y0 + (y1 - y0) * j / r, n = unit([-(z(x + 0.2, y) - z(x - 0.2, y)) / 0.4, -(z(x, y + 0.2) - z(x, y - 0.2)) / 0.4, 1]); v.push(x, y, z(x, y), ...n); } for (let i = 0; i < m; i++) for (let j = 0; j < r; j++) { const p = i * (r + 1) + j; ix.push(p, p + r + 1, p + 1, p + 1, p + r + 1, p + r + 2); }
    const side = (pts, n) => { const at = v.length / 6; for (const [x, y] of pts) v.push(x, y, z(x, y), ...n, x, y, low, ...n); for (let i = 0; i < pts.length - 1; i++) ix.push(at + 2 * i, at + 2 * i + 1, at + 2 * i + 2, at + 2 * i + 2, at + 2 * i + 1, at + 2 * i + 3); }; const run = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n)); side(run(m, u => [x0 + (x1 - x0) * u, y0]), [0, -1, 0]); side(run(m, u => [x1 - (x1 - x0) * u, y1]), [0, 1, 0]); side(run(r, u => [x1, y0 + (y1 - y0) * u]), [1, 0, 0]); side(run(r, u => [x0, y1 - (y1 - y0) * u]), [-1, 0, 0]);
    this.slopeVao ??= gl.createVertexArray(); gl.bindVertexArray(this.slopeVao); this.slopeV ??= gl.createBuffer(); this.slopeI ??= gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, this.slopeV); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 24, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 24, 12); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.slopeI); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(ix), gl.STATIC_DRAW); this.slopeCount = ix.length;
  }
  /// A dry planet that is given a sea grows clouds, and the rim of its air turns blue: `wet` in its maps says into what, and from how many parcels of water on.
  wetter(dry, what) { const w = this.w.maps?.wet; return w ? dry.map((v, i) => v + (w[what][i] - v) * this.damp) : dry; }
  light_up(extra) { const s = this.sky; this.set({ skyUp: s.up, skySide: s.side, skyDown: s.down, sun: s.sun, light: s.light, fill: s.fill, dim: s.dim, milk: s.milk, stars: s.stars, cloud: s.cloud, clock: this.time % 1000, globe: this.w?.pull ? [...hub(this.w), this.w.maps?.round || this.w.pull.radius] : [0, 0, 0, 1], ...(s.rim ? { rim: this.wetter(s.rim, 'rim'), saturn: s.saturn || [0, 0, 1, 0] } : {}), ...extra }); if (this.big && this.winds) { this.gl.uniform4fv(this.at('blown[0]'), this.winds.at); this.gl.uniform2fv(this.at('blownIs[0]'), this.winds.is); } this.whole({ hots: this.hot.n }); if (this.hot.n) { this.gl.uniform4fv(this.at('hotAt[0]'), this.hot.at); this.gl.uniform3fv(this.at('hotIs[0]'), this.hot.is); } }

  // ---- one picture. view: { eye, V, P, tan, near, far }; state: { drops: Uint16Array, n, things: Float32Array, news }
  frame(view, state, dt) {
    if (this.soft) return this.melting.frame(view, state, dt);
    const gl = this.gl; this.time += dt; const W = this.canvas.width, H = this.canvas.height, w = this.w, half = (v, k) => Math.max(8, Math.round(v / k)); if (state.fresh) { gl.bindBuffer(gl.ARRAY_BUFFER, this.drops); gl.bufferSubData(gl.ARRAY_BUFFER, 0, state.drops, 0, 4 * state.n); this.n = state.n; this.slush = 0; for (let i = 3; i < 4 * state.n && !this.slush; i += 4) if ((state.drops[i] & 3) === 3) this.slush = 1; }
    const all = this.n, n = Math.min(all, state.news.spray ?? all), tan = view.tan; if (w.maps?.wet) this.damp += (Math.min(1, state.news.water / w.maps.wet.from) - this.damp) * Math.min(1, dt / 2.5); const tan2 = [tan * W / H, tan], iV = view.iV, clip = [view.near, view.far]; const ice = state.news.ice + (this.slush || 0) > 0;
    // things of this moment
    // ground of a stuff that has lost a parcel is no solid any more: its parcels are drawn one by one
    const gone = state.news?.gone, list = gone?.length ? this.stillOf.reduceRight((l, [at, from, to]) => { if (gone.includes(at)) l.splice(from, to - from); return l; }, this.stillList.slice()) : this.stillList.slice(); this.wallNow ??= this.walls.map(([d, part]) => dot(d, sub(view.eye, part.a)) > 0 ? 0 : 1); this.walls.forEach(([d, part, look], i) => { const near = dot(d, sub(view.eye, part.a)) > 0; this.wallNow[i] += ((near ? 0 : 1) - this.wallNow[i]) * Math.min(1, dt * 9); const u = this.wallNow[i]; if (u < 0.02) return; const low = part.a[2] - part.b[2], tall = part.b[2] * u; Draw.parts(list, [part.lip ? { ...part, a: [part.a[0], part.a[1], -0.2 + (part.a[2] + 0.2) * u] } : { ...part, a: [part.a[0], part.a[1], low + tall], b: [part.b[0], part.b[1], Math.max(tall, part.r)] }], [0, 0, 0], 1, [0, 0, 0], [1, 0, 0, 0], null, look); });
    this.away = 0; // how far out of the pool the farthest thing lies, so that its shadow is drawn too
    const T = state.things; const holes = []; for (let q = 0; q < T.length; q += PER_THING) { const kind = KINDS[T[q + 1]], m = MATERIALS[kind.of]; if (this.big && kind.eats) { holes.push([T[q + 3], T[q + 4], T[q + 5], T[q + 2]]); continue; } if (w.deck) this.away = Math.max(this.away, Math.hypot(T[q + 3] - w.grid[0] / 2, T[q + 4] - w.grid[1] / 2)); Draw.parts(list, SHAPES[kind.shape].parts, MEASURED[kind.shape].middle, T[q + 2], [T[q + 3], T[q + 4], T[q + 5]], [T[q + 6], T[q + 7], T[q + 8], T[q + 9]], kind.paints, kind.look || m.look, T[q + 10], T[q + 11]); }
    if (this.big) this.wind(state.news); this.hottest(T, state.news); this.helpers(list, state.news); this.paddle(list, state.news.wall); const count = this.copies_of(list), beads = this.beads_of(state.bits, w.now || 8);

    // the sun's view: what casts a shadow, and the first skin of water on its way
    const mid = w.pull ? hub(w) : [w.grid[0] / 2, w.grid[1] / 2, 8], reach = w.pull ? 26 : [Math.hypot(w.grid[0], w.grid[1]) / 2 + 3, 50, 75, 105].find((v, i) => v > this.away + 4 || i === 3), up = Math.abs(this.sky.sun[2]) > 0.95 ? [1, 0, 0] : [0, 0, 1]; const sv = look_at(mid.map((v, a) => v + this.sky.sun[a] * 100), mid, up), sp = flat(reach, 20, 180), toSun = times(sp, sv); const S = this.picture('shade', 1024, 1024, 'shade'), Z = this.picture('top', 256, 256, 'top'); const water = n > state.news.ice;
    gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.depthMask(true); this.into(S); gl.clear(gl.DEPTH_BUFFER_BIT); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(2, 4); this.use('partSun', PART_V, HEAD + 'void main(){}'); this.set({ V: sv, P: sp }); gl.bindVertexArray(this.blockVao); gl.drawElementsInstanced(gl.TRIANGLES, this.blockCount, gl.UNSIGNED_SHORT, 0, count); this.beads(beads); const globe = [...mid, w.pull?.radius || 1], lift = w.maps?.lift; if (this.big) { this.use('globeSun', HEAD + GLOBE_V, HEAD + 'void main(){}'); this.set({ V: sv, P: sp, globe, lift }); this.bind({ tMore: this.charted.tMore }); this.ball(1); } gl.disable(gl.POLYGON_OFFSET_FILL);
    const size = Math.cbrt(1 / (w.now || 8)) * 1.28; const drops = (name, f, P, V, tall, want, big, more) => { this.use(name, DROP_V, f); this.set({ V, P, tall, size: big, ...more }); this.whole({ want }); gl.bindVertexArray(this.dropsVao); gl.drawArrays(gl.POINTS, 0, n); }; if (ice) drops('dropSun', DROP_SUN, sp, sv, 1024, 1, size * 0.8); this.into(Z); gl.clear(gl.DEPTH_BUFFER_BIT); if (water) drops('dropSun', DROP_SUN, sp, sv, 256, 0, size);
    const sunny = { toSun, sunBox: [reach, 160, 1 / 1024, water ? 1 : 0] }, sunT = this.big ? { tShade: S, tTop: Z, tMore: this.charted.tMore, tMoon: this.moons() } : { tShade: S, tTop: Z };

    // what is solid
    const A = this.picture('scene', W, H, 'hdr+depth'); this.into(A); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.ALWAYS); this.use('sky', QUAD, SKY_F); const g0 = w.grid; this.light_up({ iV, tan_: tan2, clip, land: this.sky.land, earth: this.sky.earth, foot: w.ground === 'snow' ? [2, 2, g0[0] - 2, g0[1] - 2] : w.ground === 'sand' ? [2, 2, g0[0] + 6, g0[1] - 2] : [1, 1, g0[0] - 1, g0[1] - 1], ...sunny }); this.bind(this.big ? { ...sunT, tRing: this.charted.tRing } : sunT); this.fill(); gl.depthFunc(gl.LEQUAL); gl.enable(gl.CULL_FACE);
    this.use('part', PART_V, PART_F); this.light_up({ V: view.V, P: view.P, eye: view.eye, portrait: 0, ...sunny }); this.bind(sunT); gl.bindVertexArray(this.blockVao); gl.drawElementsInstanced(gl.TRIANGLES, this.blockCount, gl.UNSIGNED_SHORT, 0, count); this.beads(beads);
    if (this.big) { this.use('globe', HEAD + GLOBE_V, HEAD + LIGHT + GLOBE_F); this.light_up({ V: view.V, P: view.P, eye: view.eye, lift, bed: w.maps.bed, ...sunny }); this.bind({ ...sunT, tMap: this.charted.tMap }); this.ball(0); } gl.disable(gl.CULL_FACE);
    if (this.slopeCount) { this.use('ground', GROUND_V, PART_F); this.light_up({ V: view.V, P: view.P, eye: view.eye, portrait: 0, uPaint: [0.93, 0.78, 0.54, 9], uStuff: [0, 0.85, 0, 0], ...sunny }); this.bind(sunT); gl.bindVertexArray(this.slopeVao); gl.drawElements(gl.TRIANGLES, this.slopeCount, gl.UNSIGNED_SHORT, 0); }

    // the skins of ice and water
    const hw = half(W, 2), hh = half(H, 2), px = [1 / hw, 1 / hh]; const skin = (name, want, big, on, reachOf) => { const s = this.picture('skin' + name, hw, hh, 'hdr'); if (!on) { this.into(s); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); return s; } const z = this.picture('far' + name, hw, hh, 'far+room'); this.into(z); gl.enable(gl.DEPTH_TEST); gl.clearBufferfv(gl.COLOR, 0, [1000, 0, 0, 0]); gl.clear(gl.DEPTH_BUFFER_BIT); drops('dropZ', DROP_Z, view.P, view.V, hh, want, big); gl.disable(gl.DEPTH_TEST); let from = z; const pair = [this.picture('mid0', hw, hh, 'far'), this.picture('mid1', hw, hh, 'far')];
      this.use('smooth', QUAD, SMOOTH_F); const k = reachOf * hh / (2 * tan); let i = 0; for (const [way, f] of [[[1, 0], 1], [[0, 1], 1], [[1, 1], 0.5], [[1, -1], 0.5]]) { const to = pair[i++ & 1]; this.into(to); this.set({ reach: k * f, gapA: 1.6, gapB: 0.5 }); this.whole({ way }); this.bind({ t: from }); this.fill(); from = to; }
      this.into(s); this.use('skin', QUAD, SKIN_F); const g = w.grid; this.set({ tan_: tan2, px, iV, eye: view.eye, boxA: [w.inside?.[0] ?? 2, w.inside?.[1] ?? 2, 2], boxB: [w.inside?.[2] ?? 2, w.inside?.[3] ?? 2, w.shut === 16 ? 14 : g[2] - 2], walls: !w.inside || name === 'Ice' ? 0 : 1 }); this.bind({ t: from }); this.fill(); return s; };
    const iceSkin = skin('Ice', 1, size * 0.92, ice, size * 1.25), waterSkin = skin('Water', 0, size, water, size * 1.75);
    const qw = half(W, 4), qh = half(H, 4), sum = this.picture('sum', qw, qh, 'hdr'); this.into(sum); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); this.use('dropSum', DROP_V, DROP_SUM); this.bind({ tWater: waterSkin }); drops('dropSum', DROP_SUM, view.P, view.V, qh, 2, size * 1.35, { px: [1 / qw, 1 / qh], share: 1 / (w.now || 8) }); gl.disable(gl.BLEND);

    // light through all of it
    const J = this.picture('join', W, H, 'hdr'); this.into(J); this.use('join', QUAD, JOIN_F); this.light_up({ tan_: tan2, clip, iV, eye: view.eye, ...sunny }); this.bind({ tScene: A, tDepth: A.d, tIce: iceSkin, tWater: waterSkin, tSum: sum, ...sunT, ...(this.big ? { tCrust: this.charted.tCrust } : {}) }); this.fill();
    gl.enable(gl.BLEND); if (this.big && w.maps.shell) { gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.enable(gl.CULL_FACE); this.use('shell', HEAD + SHELL_V, HEAD + LIGHT + SHELL_F); this.light_up({ V: view.V, P: view.P, eye: view.eye, shell: w.maps.shell, veil: this.wetter(w.maps.veil, 'veil'), px: [1 / W, 1 / H], clip, ...sunny }); this.bind({ tWater: waterSkin, tIce: iceSkin, tDepth: A.d, ...sunT }); this.ball(2); gl.disable(gl.CULL_FACE); }
    const M = this.big && this.picture('mist', hw, hh, 'hdr'); this.into(J); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); this.use('foam', FOAM_V, FOAM_F); this.light_up({ V: view.V, P: view.P, tall: H, size, px: [1 / W, 1 / H], clip, iV, thin: Math.min(1, Math.max(0.1, 70 / Math.max(1, state.news.steam))), ...sunny }); this.bind({ tWater: waterSkin, tIce: iceSkin, tDepth: A.d, ...sunT }); gl.bindVertexArray(this.dropsVao);
    // where the world is large, a drop is a cloud of spray: they are laid into a smaller picture, softly, and that one over this. The thickest fog of a jet lets a third of what lies behind it through
    if (this.big) { gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); if (water) { this.whole({ want: 2 }); gl.drawArrays(gl.POINTS, 0, n); } this.into(M); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); this.set({ px, tall: hh }); for (const want of [water ? 0 : -1, state.news.steam ? 1 : -1]) if (want >= 0) { this.whole({ want }); gl.drawArrays(gl.POINTS, 0, n); } if (all > n) { this.whole({ want: 3 }); gl.drawArraysInstanced(gl.POINTS, n, all - n, 3); } this.into(J); this.use('lay', QUAD, HEAD + 'in vec2 uv; uniform sampler2D t; uniform float clear_; out vec4 o; void main(){ o=texture(t,uv); o*=1.-clear_*o.a*o.a; }'); this.set({ clear_: all > n ? 0.34 : 0 }); this.bind({ t: M }); this.fill(); }
    else { if (water) { this.whole({ want: 0 }); gl.drawArrays(gl.POINTS, 0, n); } if (state.news.steam) { this.whole({ want: 1 }); gl.drawArrays(gl.POINTS, 0, n); } } let out = J;
    const f = state.news.flash; if (this.big && f && f.t < 3) { gl.blendFunc(gl.ONE, gl.ONE); this.use('fire', QUAD, HEAD + LIGHT + FIRE_F); const k = 8 * Math.exp(-f.t / 0.16) + 1.3 * Math.exp(-f.t / 0.6); this.light_up({ iV, tan_: tan2, clip, eye: view.eye, fire: [...f.x, f.r * (0.7 + 1.5 * Math.sqrt(f.t))], fireIs: [k, k * (0.3 + 0.55 * Math.exp(-f.t / 0.5)), k * (0.06 + 0.7 * Math.exp(-f.t / 0.22))], ...sunny }); this.bind({ tDepth: A.d, ...sunT }); this.fill(); } gl.disable(gl.BLEND);
    for (const h of holes) { const to = this.picture(out === J ? 'join2' : 'join', W, H, 'hdr'); this.into(to); this.use('hole', QUAD, HEAD + LIGHT + HOLE_F); this.light_up({ V: view.V, iV, tan_: tan2, clip, eye: view.eye, hole: h, ...sunny }); this.bind({ t: out, tDepth: A.d, tWater: waterSkin, ...sunT }); this.fill(); out = to; }

    this.show(out, w.sky === 'space' ? 1.1 : 1);
  }
  /// The last steps to the screen: a glow round what is bright, the curve of a film, and even edges.
  show(out, bright, halo = 1) {
    const gl = this.gl, W = this.canvas.width, H = this.canvas.height, half = (v, k) => Math.max(8, Math.round(v / k)), qw = half(W, 4), qh = half(H, 4), g1 = this.picture('glow1', qw, qh, 'hdr'), g2 = this.picture('glow2', qw, qh, 'hdr'), e1 = this.picture('glow3', half(W, 12), half(H, 12), 'hdr'), e2 = this.picture('glow4', half(W, 12), half(H, 12), 'hdr'); this.into(g1); this.use('bright', QUAD, BRIGHT_F); this.set({ px: [1 / W, 1 / H] }); this.bind({ t: out }); this.fill(); const blur = (a, b, d) => { this.into(b); this.use('blur', QUAD, BLUR_F); this.set({ way: d }); this.bind({ t: a }); this.fill(); }; blur(g1, g2, [1 / qw, 0]); blur(g2, g1, [0, 1 / qh]); blur(g1, e1, [0, 0]); blur(e1, e2, [1.4 / e1.w, 0]); blur(e2, e1, [0, 1.4 / e1.h]); blur(e1, e2, [2.6 / e1.w, 0]); blur(e2, e1, [0, 2.6 / e1.h]); if (this.big) for (const k of [4.4, 1.7]) { blur(e1, e2, [k / e1.w, 0]); blur(e2, e1, [0, k / e1.h]); }
    const plain = this.picture('plain', W, H, 'plain'); this.into(plain); this.use('last', QUAD, LAST_F); this.set({ clock: this.time, bright, halo }); this.bind({ t: out, tGlow: g1, tGlow2: e1 }); this.fill(); this.into(null); this.use('even', QUAD, EVEN_F); this.set({ px: [1 / W, 1 / H] }); this.bind({ t: plain }); this.fill();
  }
  /// How far the clouds are blown aside by the last hits, and how strong the ring at the front still is.
  wind(news) {
    const w = this.winds ??= { at: new Float32Array(16), is: new Float32Array(8) }; w.at.fill(0); w.is.fill(0); (news.blasts || []).slice(-4).forEach(([x, y, z, t, k], i) => { w.at.set([x, y, z, Math.min(3.3, k * (0.16 + 0.42 * t ** 0.62))], 4 * i); w.is.set([Math.exp(-Math.max(0, t - 9) / 12), 1.15 * Math.exp(-t / 1.9) * Math.min(1, t * 5)], 2 * i); });
  }
  hottest(T, news) {
    const all = []; const f = this.big && news.flash; if (f) { const k = 900 * Math.exp(-f.t / 0.35) + 110 * Math.exp(-f.t / 1.4), up = unit(sub(f.x, hub(this.w))); if (k > 1) all.push([...f.x.map((v, i) => v + up[i] * 1.5), 6, [k, k * (0.4 + 0.4 * Math.exp(-f.t / 0.5)), k * (0.1 + 0.5 * Math.exp(-f.t / 0.3))]]); } for (let q = 0; q < T.length; q += PER_THING) if (T[q + 10] > 780) { const c = glow_of(T[q + 10]), k = T[q + 2] ** 2 * 1.5; all.push([T[q + 3], T[q + 4], T[q + 5], T[q + 2] ** 2 * 0.8, c.map(v => v * k)]); } if (news.tool?.name === 'torch') all.push([...news.tool.x.map((v, a) => v + (this.w.pull ? 0 : a === 2 ? 2 : 0)), 3, [34, 13, 3.4]]);
    all.sort((a, b) => b[4][0] - a[4][0]); const h = this.hot; h.n = Math.min(6, all.length); for (let i = 0; i < h.n; i++) { h.at.set(all[i].slice(0, 4), 4 * i); h.is.set(all[i][4], 3 * i); }
  }
  paddle(list, x) { const w = this.w; if (!w.wall) return; const [, y0, , y1] = w.inside, m = (y0 + y1) / 2, wide = (y1 - y0) / 2 - 0.06, tall = w.wall.tall, t = w.wall.thick; Draw.parts(list, [{ a: [x, m, 2 + tall / 2], b: [t, wide, tall / 2], r: 0.35 }, { a: [x, m, 2 + tall], b: [t + 0.3, wide, 0.5], r: 0.4, colour: [0.95, 0.93, 0.88] }], [0, 0, 0], 1, [0, 0, 0], [1, 0, 0, 0], null, { colour: w.wall.colour, grain: 0, metal: 0, rough: 0.5 }); }
  // the wand, the torch and the spout, where the finger holds them
  helpers(list, news, middle = this.w.pull?.middle) {
    const t = news.tool; if (!t) return; const at = t.x, up = middle ? unit(sub(at, middle)) : [0, 0, 1], a = unit(cross(up, [0.35, 1, 0.1])), d = unit(up.map((v, i) => v * 0.8 + a[i] * 0.6)), along = (x, w, l) => x.map((v, k) => v + w[k] * l), flame = 1330 + 70 * Math.sin(this.time * 23);
    // the parts of the tool in the tray, with their upper end turned to `z`
    const put = (x, z, size) => { const c = Math.max(1e-3, 1 + z[2]), l = Math.hypot(c, z[1], z[0]); Draw.parts(list, TOOLS.find(k => k.id === t.name).parts.map(p => p.heat ? { ...p, heat: flame } : p), [0, 0, 0], size, x, [c / l, -z[1] / l, z[0] / l, 0], null, { colour: [1, 1, 1], grain: 0, metal: 0, rough: 0.5 }, 0, this.big ? -0.34 : 0); }, down = d.map(v => -v);
    if (t.name === 'tap') { if (t.spout) put(along(t.spout, up, 2.9), up, 3.4); } else if (t.name === 'sponge') put(along(at, up, 1.2), up, 2.4); else if (t.name === 'wand') put(along(at, d, 4.6), down, 4.2);
    else { put(along(at, d, 6.4), down, 4.2); for (let i = 0; i < 3; i++) Draw.parts(list, [{ a: [0, 0, 0], r: 0.5 - 0.12 * i }], [0, 0, 0], 1, along(at, d, 1.6 - 0.7 * i), [1, 0, 0, 0], null, { colour: [0.9, 0.5, 0.2], grain: 0, metal: 0, rough: 0.5 }, flame + 273 - 120 * i); }
  }
  /// A picture of one thing for the tray, as pixels: `heat` K.
  portrait(kind, heat, px) {
    const wasBig = this.big, face = !kind.parts && (kind.look || MATERIALS[kind.of].look), planet = !!kind.world; this.big = planet || !!face && face.grain > 11; if (this.big) this.moons(); const shade = this.picture('shade', 1024, 1024, 'shade'), top = this.picture('top', 256, 256, 'top'), gl = this.gl, p = this.picture('portrait', px, px, 'hdr+depth'), q = this.picture('portraitOut', px, px, 'plain'), list = [], keep = this.sky; if (kind.parts) Draw.parts(list, kind.parts, [0, 0, 0], 0.92, [0, 0, 0], kind.id === 'sponge' || kind.id === 'tap' ? [0.95, 0.12, 0, -0.3] : [0.9, 0.12, 0.42, 0], null, kind.parts[0], 0); else Draw.parts(list, kind.icon || SHAPES[kind.shape].parts, MEASURED[kind.shape].middle, 1 / MEASURED[kind.shape].hold, [0, 0, 0], kind.icon ? [0.96, 0.2, 0.16, 0] : kind.shape === 'ring' ? [0.83, 0.4, 0.3, 0.1] : [0.92, 0, 0, kind.shape === 'ball' ? 0.3 : -0.38], kind.paints, face, heat);
    this.sky = { ...SKIES.day, sun: unit([-0.5, -0.55, 0.75]) }; const eye = [0.35, -4.6, 1.9], V = look_at(eye, [0, 0, 0], [0, 0, 1]), P = lens(0.232, 1, 1, 12), count = this.copies_of(list); this.into(p); gl.clearColor(0, 0, 0, 0); gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); const lit = { V, P, eye, portrait: 1, toSun: new Float32Array(16), sunBox: [1, 1, 0.001, 0] }; if (planet) this.melting.portrait(kind, { ...lit, sun: this.sky.sun, shades: { tShade: shade, tTop: top } }); else { this.use('part', PART_V, PART_F); this.light_up(lit); this.bind({ tShade: shade, tTop: top, ...(this.big ? { tMoon: this.moons() } : {}) }); gl.bindVertexArray(this.blockVao); gl.enable(gl.CULL_FACE); gl.drawElementsInstanced(gl.TRIANGLES, this.blockCount, gl.UNSIGNED_SHORT, 0, count); gl.disable(gl.CULL_FACE); } gl.disable(gl.DEPTH_TEST);
    this.into(q); this.use('stamp', QUAD, HEAD + 'in vec2 uv; uniform sampler2D t; out vec4 o; void main(){ vec4 c=texture(t,uv); vec3 x=c.rgb*.72; x=clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.); o=vec4(pow(x,vec3(1./2.2)),c.a); }'); this.bind({ t: p }); this.fill(); const out = new Uint8ClampedArray(4 * px * px), row = new Uint8Array(4 * px * px); gl.readPixels(0, 0, px, px, gl.RGBA, gl.UNSIGNED_BYTE, row); for (let y = 0; y < px; y++) out.set(row.subarray(4 * px * (px - 1 - y), 4 * px * (px - y)), 4 * px * y); this.sky = keep; this.big = wasBig; return new ImageData(out, px, px);
  }
}
