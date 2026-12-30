// The drawing of a world as large as a planet: its ground is a globe with a real map on it, with clouds and air over it, city
// lights on the night side, the fire of a hit, and a black hole that bends the view. draw.js calls this where a world has `maps`.
// The maps are cut from public-domain pictures of NASA and the USGS (maps/CREDITS.txt). The black hole is drawn with two straight
// pieces for each ray of light, before and after the place where it is nearest to the hole, as is done for quick pictures of one.

// what every surface of such a world shares. A map lies on the globe by its degrees north and east. The second map keeps the
// height in its red, the lights at night in its green and the clouds in its blue
export const SKYWARD = `
uniform sampler2D tMore; uniform vec4 blown[4], rim; uniform vec2 blownIs[4];
vec2 lay(vec3 d){ return vec2(atan(d.y,d.x)*.15915494+.5, acos(clamp(d.z,-1.,1.))*.31830989); }
vec4 more(vec3 d, float lod){ return textureLod(tMore,lay(d),lod); }
// the clouds drift once round the globe in a thousand seconds. A hit blows them away, and its front goes round as a ring of cloud
float clouds(vec3 d, float lod){ lod=max(lod,log2(.3/max(length(d.xy),.004))); float c=textureLod(tMore,lay(d)-vec2(clock*.001,0.),lod).b; c=smoothstep(.12,.8,c); for(int i=0;i<4;i++) if(blownIs[i].x+blownIs[i].y>.01){ float a=acos(clamp(dot(d,blown[i].xyz),-1.,1.)), r=blown[i].w, w=min(r,.85); c*=1.-blownIs[i].x*(1.-smoothstep(w*.72,w,a)); float q=(a-r)/(.05+.03*r); c=max(c,blownIs[i].y*exp(-q*q)); } return c; }
// how much of the sun the clouds take from a place whose way up is d
float over(vec3 d){ return clouds(normalize(d+sun*.075/max(dot(d,sun),.3)),2.2); }
`;

// ---- the ground. `at` is a way out from the middle and how far out the still solids reach there. `lift`: how far out the sea's
// skin is, how high the lowest land stands over it, how high the mountains are, how far out the sea's floor is
export const GLOBE_V = `
layout(location=0) in vec4 at; uniform mat4 V, P; uniform vec4 globe, lift; uniform sampler2D tMore; out vec3 X, D;
vec2 lay(vec3 d){ return vec2(atan(d.y,d.x)*.15915494+.5, acos(clamp(d.z,-1.,1.))*.31830989); }
void main(){ D=at.xyz; vec2 u=lay(D); float h=textureLod(tMore,u,.8).r, r=at.w;
  if(lift.y<0.) r+=lift.z*(h-.5); else { float near_=textureLod(tMore,u,4.2).r; float g=mix(lift.w,lift.x+lift.y,smoothstep(.04,.25,h)); g=max(g,mix(lift.w,lift.x-.35,smoothstep(.0,.24,near_))); r=max(r,g)+lift.z*max(0.,h-.27)*1.37; }
  X=globe.xyz+D*r; gl_Position=P*V*vec4(X,1.); }`;
export const GLOBE_F = `
in vec3 X, D; uniform vec3 eye; uniform vec4 lift; uniform sampler2D tMap; uniform vec3 bed; out vec4 o;
void main(){ vec3 d=normalize(D); float c0=max(length(d.xy),.03), lod=log2(max(max(max(length(dFdx(d)),length(dFdy(d)))*163.,.2/c0),1.)); vec4 m=more(d,lod); float h=m.r, land=lift.y<0.?1.:smoothstep(.1,.24,h), e=exp2(max(lod,0.))/1024.; vec2 u=lay(d);
  vec3 E=vec3(-d.y,d.x,0.)/c0, N=cross(d,E); float hx=textureLod(tMore,u+vec2(e,0),lod).r-textureLod(tMore,u-vec2(e,0),lod).r, hy=textureLod(tMore,u+vec2(0,e),lod).r-textureLod(tMore,u-vec2(0,e),lod).r; float k=abs(lift.z)/(2.*e*globe.w*6.2832); vec3 n=normalize(d-(E*hx/c0-N*hy*2.)*k);
  vec3 c=pow(textureLod(tMap,u,lod).rgb,vec3(2.2)); float g=noise(X*2.3)*.6+noise(X*6.1)*.4; c=mix(bed*(.55+.9*g),c*(.9+.2*g),land);
  float dl=dot(d,sun), day=smoothstep(-.06,.2,dl); vec3 v=normalize(eye-X); vec3 warm=mix(vec3(1.,.5,.25),vec3(1),smoothstep(0.,.35,dl)); float s=shade(X,d), wet=under(X); vec3 su=light*warm*day*s*max(0.,dot(n,sun))*(1.-.6*over(d)); if(wet>.1) su*=exp(-dim*wet*.7);
  vec3 em=embers(X,n); float hot=0.; for(int i=0;i<hots;i++){ float r=sqrt(hotAt[i].w)*1.12, q=distance(X,hotAt[i].xyz)/r; hot=max(hot,fall(.75,2.1,q+1.1*(noise(X*2.6)-.5))*min(1.,hotIs[i].x*.05/max(r*r,.3))); }
  c*=1.-.8*hot; vec3 col=c*(around(d)+su*.62+em); float out_=0.; for(int i=0;i<4;i++) if(blown[i].w>0.) out_=max(out_,1.-smoothstep(min(blown[i].w,.7)*.8,min(blown[i].w,.7),acos(clamp(dot(d,blown[i].xyz),-1.,1.))));
  col+=vec3(1.,.7,.38)*pow(m.g,2.3)*land*(1.-smoothstep(-.16,.04,dl))*(1.-out_)*1.5; float crack=noise(X*4.2)*.6+noise(X*9.7)*.4; col+=hot*hot*mix(vec3(.9,.09,.01),vec3(6.,2.1,.4),smoothstep(.42,.66,crack+hot*.22));
  o=vec4(col,1.); }`;

// ---- clouds and air, on a ball a little larger than the sea
export const SHELL_V = `layout(location=0) in vec4 at; uniform mat4 V, P; uniform vec4 globe; uniform float shell; out vec3 X, D; out float Z; void main(){ D=at.xyz; X=globe.xyz+D*shell; vec4 e=V*vec4(X,1.); Z=-e.z; gl_Position=P*e; }`;
export const SHELL_F = `
in vec3 X, D; in float Z; uniform vec3 eye; uniform vec2 px, clip, veil; uniform sampler2D tDepth, tIce, tWater; out vec4 o; // veil: how thick the clouds are, how thick the air is
void main(){ vec3 d=normalize(D), v=normalize(eye-X); float nv=dot(d,v), lod=log2(max(max(length(dFdx(d)),length(dFdy(d)))*163.,1.)); if(nv<=0.) discard; vec2 u=gl_FragCoord.xy*px; float q=texture(tDepth,u).r, zs=clip.x*clip.y/(clip.y-q*(clip.y-clip.x)); vec4 a=texture(tWater,u), b=texture(tIce,u); if(a.a>.4) zs=min(zs,a.z/a.a); if(b.a>.4) zs=min(zs,b.z/b.a); float free=smoothstep(-.25,.25,zs-Z); if(free<=0.) discard;
  float c=clouds(d,min(lod,3.)), c2=clouds(normalize(d+sun*.03),min(lod,3.)+.6), dl=dot(d,sun), day=smoothstep(-.12,.24,dl); vec3 warm=mix(vec3(1.,.42,.18),vec3(1),smoothstep(-.02,.34,dl)); float lit=(.5+.5*max(dl,0.))*(1.-.5*clamp(c2-c*.55,0.,1.));
  vec3 em=embers(X,d); vec3 cl=vec3(.97,.985,1.)*(around(d)*.9+light*warm*day*lit*.37*mix(.6,1.,shade(X,d))+em*.5); float w=c*mix(.3,.97,day)*veil.x*min(1.,nv*3.);
  float edge=pow(1.-nv,2.4), g=(edge*.85+.07)*veil.y*smoothstep(-.22,.2,dl); vec3 ac=mix(vec3(1.,.36,.12),rim.rgb,smoothstep(-.1,.3,dl))*(.25+.95*max(dl,0.)); w*=free; g*=free; o=vec4(cl*w+ac*g*(1.-w),1.-(1.-w)*(1.-g*.7)); }`;

// ---- the fire of a hit: light round a place, hidden where something stands before it
export const FIRE_F = `
in vec2 uv; uniform mat4 iV; uniform vec2 tan_, clip; uniform vec3 eye, fireIs; uniform vec4 fire; uniform sampler2D tDepth; out vec4 o;
void main(){ vec3 d=normalize(mat3(iV)*vec3((uv*2.-1.)*tan_,-1.)), m=fire.xyz-eye; float t=dot(d,m), b=length(m-d*t)/fire.w, q=texture(tDepth,uv).r, zs=clip.x*clip.y/(clip.y-q*(clip.y-clip.x)); float free=smoothstep(-1.,1.,(zs+fire.w*.6-t)/fire.w); vec3 w=(m-d*t)/fire.w; float n=noise(w*2.6+fire.w*.7)*.6+noise(w*6.1-fire.w)*.4; float core=exp(-b*b*(1.6+1.8*n)); o=vec4(fireIs*(core+.022/(1.+b*b*b*.8))*free,0.); }`;

// ---- a black hole: what is behind it is seen round its edge, and a disc of glowing stuff goes round it
export const HOLE_F = `
in vec2 uv; uniform mat4 V, iV; uniform vec2 tan_, clip; uniform vec3 eye; uniform vec4 hole; uniform float deep; uniform sampler2D t, tDepth, tWater; out vec4 o; // deep: 1 where a hole that lies deep in rock bends no light
float depth(vec2 u){ float q=texture(tDepth,u).r, z=clip.x*clip.y/(clip.y-q*(clip.y-clip.x)); vec4 w=texture(tWater,u); return w.a>.4?min(z,w.z/w.a):z; }
vec2 seen(vec3 p){ vec3 e=(V*vec4(p,1.)).xyz; return e.xy/-e.z/tan_*.5+.5; }
const vec3 way=vec3(.2873,-.3831,.8779);
vec4 disc(vec3 p, vec3 d){ float s=dot(hole.xyz-p,way)/dot(d,way); if(s<0.) return vec4(0,0,0,-1.); vec3 x=p+d*s-hole.xyz; float q=length(x)/hole.w; if(q<1.5||q>4.2) return vec4(0,0,0,-1.); vec3 g=cross(way,x)/(q*hole.w); vec3 e=normalize(vec3(way.z,0.,-way.x)), f=cross(way,e); float a=atan(dot(x,f),dot(x,e)); float turn=clock*3.4/pow(q,1.5); float n=noise(vec3(q*7.,cos(a-turn)*1.6,sin(a-turn)*1.6))*.6+noise(vec3(q*19.,cos(a-turn)*3.2,sin(a-turn)*3.2))*.4; float w=smoothstep(1.5,1.8,q)*fall(2.2,4.2,q)*(.12+1.5*smoothstep(.25,.8,n)); float to=1.-.5*dot(g,d); vec3 c=mix(vec3(1.5,1.2,.92),vec3(.95,.27,.045),smoothstep(1.6,3.1,q))*to*to*to*(.55+.9*n); return vec4(c,w); }
void main(){ vec3 e=vec3((uv*2.-1.)*tan_,-1.); float l=length(e); vec3 d=normalize(mat3(iV)*e), m=hole.xyz-eye; float t_=dot(d,m), r=hole.w, zs=depth(uv)*l; vec3 near_=m-d*t_; float b=length(near_); vec3 c=texture(t,uv).rgb; if(t_<0.||b>r*9.||zs<t_-r*4.3){ o=vec4(c,1.); return; }
  // what stands before the hole is seen as it is, and what stands behind it is seen bent
  float say=(1.-smoothstep(r*5.5,r*9.,b))*smoothstep(-r,r,zs-t_), ring=2.1*r; vec2 mid=seen(hole.xyz); say*=1.-deep*smoothstep(.5*r,2.5*r,-(V*vec4(hole.xyz,1.)).z-depth(mid)); vec2 at=clamp(mix(uv,mid+(uv-mid)*(1.-ring*ring/max(b*b,.01)),say),vec2(.002),vec2(.998)); c=mix(c,texture(t,at).rgb,step(.001,say)); float free=smoothstep(-r,-r*.3,zs-t_); c*=1.-free*(1.-smoothstep(r*.98,r*1.06,b)); c+=free*vec3(1.1,.85,.6)*exp(-pow((b-r*1.07)/(.05*r),2.));
  vec3 p=eye+d*t_, d2=normalize(d+near_/max(b,.01)*(.8*r/max(b,.01)+.9*pow(r/max(b,r),5.))); vec4 g1=disc(eye,d), g2=b>r*1.02?disc(p,d2):vec4(0,0,0,-1.); float s1=dot(hole.xyz-eye,way)/dot(d,way), s2=t_+dot(hole.xyz-p,way)/dot(d2,way); if(g2.w>0.&&s2<zs) c=mix(c,g2.rgb,min(1.,g2.w)); if(g1.w>0.&&s1<t_&&s1<zs) c=mix(c,g1.rgb,min(1.,g1.w)); o=vec4(c,1.); }`;

// ---- Saturn, as it hangs in the sky of its moon: 28 degrees wide, a little flat, and its rings seen from the side, because the moon
// goes round in their plane. They are a thin line from there, and their shadow lies across the clouds. `saturn`: the way to it, and the sine of
// half its width. Lengths are in its own radii, and the eye stands at nought. In the rings' map the colour is above and what they stop of the light below
export const SATURN = `
uniform vec4 saturn; uniform sampler2D tRing;
vec3 behind(vec3 c, vec3 d){ vec3 P=saturn.xyz/saturn.w; float t=dot(d,P); if(t<0.) return c; float b=length(d*t-P), px=max(fwidth(d.z),1e-5); if(b>2.4) return c; const float F=1.109; vec3 e=vec3(d.xy,d.z*F), p=vec3(P.xy,P.z*F); float A=dot(e,e), B=dot(e,p), h=B*B-A*(dot(p,p)-1.), on=clamp(h/max(fwidth(h),1e-5)+.5,0.,1.);
  if(on>0.){ vec3 X=d*((B-sqrt(max(h,0.)))/A)-P, n=normalize(vec3(X.xy,X.z*F*F)); float y=X.z*F, w=y+.0016*sin(atan(X.y,X.x)*14.+y*60.); float f=noise(vec3(w*7.+40.,2.5,0.))*.55+noise(vec3(w*21.+40.,7.5,0.))*.3+noise(vec3(w*60.+90.,4.5,0.))*.15; vec3 m=mix(vec3(.56,.42,.25),vec3(.88,.75,.5),smoothstep(.2,.78,f)); m=mix(m,vec3(.42,.45,.44),smoothstep(.72,1.,abs(y))*.7);
    float s=max(dot(n,sun),0.), k=-X.z/sun.z; if(k>0.){ float q=length((X+sun*k).xy); if(q>1.2&&q<2.32) s*=1.-.9*smoothstep(1.2,1.28,q)*texture(tRing,vec2((q-1.11)/1.216,.75)).r; } c=mix(c,m*(light*s*.3+.004)*pow(max(dot(n,-d),0.),.3),on); }
  float line_=fall(px*.7,px*1.7,abs(d.z-P.z/length(P))); c=mix(c,vec3(.62,.54,.42)*light*.34*(b<1.?.6:1.),line_*fall(2.2,2.3,b)*.9); return c; }`;

// ---- three grey pictures, one above the other, become the red, green and blue of one
export const FOLD_F = `in vec2 uv; uniform sampler2D t; out vec4 o; void main(){ float y=uv.y/3.; o=vec4(texture(t,vec2(uv.x,y)).r,texture(t,vec2(uv.x,y+1./3.)).r,texture(t,vec2(uv.x,y+2./3.)).r,1.); }`;

/// How far out from the middle the still solids reach along the way `d`. `soft` rounds the corner where one runs into another, over so many cells.
export function reach_of(still, middle, d, soft = 0) {
  let best = 0; const top = t => { const h = Math.max(0, soft - Math.abs(t - best)); best = Math.max(best, t) + (soft && h * h / (4 * soft)); }; for (const p of still) {
    if (p.way) continue; const c = [p.a[0] - middle[0], p.a[1] - middle[1], p.a[2] - middle[2]];
    if (!p.b) { const h = d[0] * c[0] + d[1] * c[1] + d[2] * c[2], q = p.r * p.r - (c[0] * c[0] + c[1] * c[1] + c[2] * c[2]) + h * h; if (q > 0) top(h + Math.sqrt(q)); continue; }
    let t = Math.hypot(...c) + Math.hypot(...p.b); for (let i = 0; i < 40 && t > best; i++) { const q = [0, 1, 2].map(a => Math.abs(d[a] * t - c[a]) - p.b[a] + p.r), away = Math.hypot(Math.max(q[0], 0), Math.max(q[1], 0), Math.max(q[2], 0)) + Math.min(0, Math.max(q[0], q[1], q[2])) - p.r; if (away < 0.01) break; t -= away; } top(t);
  } return best;
}
/// A globe of points: the way out, and how far the ground reaches there. Its triangles come in three finenesses, one after
/// another: every point, every second, every fourth. `from` says where each begins.
export function globe_mesh(still, middle, soft = 0, wide = 320, tall = 160) {
  const v = new Float32Array((wide + 1) * (tall + 1) * 4), ix = new Uint32Array(wide * tall * 6 * 21 / 16), from = [0]; let q = 0;
  for (let j = 0; j <= tall; j++) for (let i = 0; i <= wide; i++) { const n = Math.PI * (0.5 - j / tall), e = 2 * Math.PI * (i / wide - 0.5), d = [Math.cos(n) * Math.cos(e), Math.cos(n) * Math.sin(e), Math.sin(n)]; v[q] = d[0]; v[q + 1] = d[1]; v[q + 2] = d[2]; v[q + 3] = reach_of(still, middle, d, soft); q += 4; }
  q = 0; for (const s of [1, 2, 4]) { for (let j = 0; j < tall; j += s) for (let i = 0; i < wide; i += s) { const a = j * (wide + 1) + i, b = a + s * (wide + 1); ix[q++] = a; ix[q++] = b; ix[q++] = a + s; ix[q++] = a + s; ix[q++] = b; ix[q++] = b + s; } from.push(q); } return { v, ix, from };
}
