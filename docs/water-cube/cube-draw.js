// docs/water-cube/cube-draw.js: the water cube's picture.
//
// The engine (walk-engine.js) hands the page two fields of 64 x 64 x 64 places, each a 512 x 512 picture of 8 x 8 tiles
// (slice z is tile (z mod 8, z div 8)):
//   phase   r the liquid's share of the place's volume, g the ice's, b the liquid's part of the dense share,
//           a the temperature in kelvin
//   white   r how white the air and the steam at the place are, g how white the water at the place is, b how much of
//           the water's surface froth covers, a the froth's body, 1/2 at its lower edge and 1/16 more for each place up
//           from it: r and g as the share of the light that a layer one place deep throws back
// This file draws them: one pass of a raymarcher over the cube. It steps nothing and it has no clock: the same two
// fields and the same view give the same picture, and nothing in the picture moves unless the engine's fields change.
// It adds no pattern of its own to the water, the ice or the steam. Water, steam and ice are clear. What is white is
// drops, bubbles, ice crystals and froth, as much of each as the engine's shares and speeds say, lit by the light that
// comes to it through the cells: from each white place the sun is looked for through the white between, and the water
// over it takes its colours out. The fluid above the critical point is a plain haze; ice has one colour for its kind.
// What is drawn that is not the water: the cube's glass and edges, the ground's still grid, the floor's still tiles
// (a ruler: ten tiles across the cube, 158 m each), a held face's plate, and the light of a studio (a key light, a rim
// light and a soft box, by which the surface is seen). Colours are labels: a plate's is its temperature, the ices
// heavier than water are drawn blue and ice VII, the heaviest, amber, so that they can be told apart.
//
// It began as the raymarcher of docs/holon-draw/fluid3d.js. The changes made for this page: the floor's moving light
// lines are gone (they read nothing from the water) and the floor is a still grid seen along the bent line of sight;
// the surface is found by halving between two steps, and the line of sight goes on from it, so that what is white in
// front of the surface and behind it is counted over the length that it has there; a weak slope of the surface fades
// to "up"; ice and liquid are drawn from 0.2 percent; a held face of the cube is drawn as a plate. On the research
// lead's word of 2026-12-23 ("Remove all drawn extras, only real effects") the patterns that file drew by itself are
// gone: the bubbles' shapes and their rise, the shimmer above the critical point, the glint and the seams in ice, the
// glow and the shadow on the ground around the cube, and the clock they ran on. docs/water-cube/smoke.mjs holds this
// file to having no clock and no wave pattern. Branches for other substances and for the renderer's own probes are
// still in the shader text and are never taken here (uSubId and uDropSector are 0).
//
// At the far end of the page's zoom the picture is of molecules, and createMoleculeDrawer (at the end of this file)
// draws it: a ball for each molecule, a line between two near ones and the edges of their box. It moves nothing too.

const ATLAS = 512;

const QUAD_VS = `#version 300 es
precision highp float;
const vec2 POS[3] = vec2[3](vec2(-1.0, -1.0), vec2(3.0, -1.0), vec2(-1.0, 3.0));
out vec2 vUV;
void main() {
  vec2 p = POS[gl_VertexID];
  vUV = 0.5 * p + 0.5;
  gl_Position = vec4(p, 0.0, 1.0);
}`;

const ATLAS_COMMON = `
const float N_F = 64.0;
const float TILES_F = 8.0;
const float ATLAS_F = 512.0;

// Convert 2D fragCoord (0..511, 0..511) to integer 3D voxel coord (0..63)^3
vec3 fragTo3D(vec2 fc) {
  vec2 tile = floor(fc / N_F);
  vec2 local = floor(mod(fc, N_F));
  float z = tile.y * TILES_F + tile.x;
  return vec3(local.x, local.y, z);
}

// Fetch exact integer voxel (ix, iy, iz) clamped to [0, 63]^3
vec4 fetch3D(sampler2D tex, vec3 p) {
  vec3 c = clamp(floor(p + 0.5), vec3(0.0), vec3(N_F - 1.0));
  float tx = mod(c.z, TILES_F);
  float ty = floor(c.z / TILES_F);
  ivec2 ij = ivec2(int(tx * N_F + c.x), int(ty * N_F + c.y));
  return texelFetch(tex, ij, 0);
}

// Smooth hardware-bilinear + manual Z-lerp trilinear sample at continuous p in [0, 63]^3
vec4 sample3D(sampler2D tex, vec3 p) {
  vec3 c = clamp(p, vec3(0.5), vec3(N_F - 1.5));
  float z0 = floor(c.z);
  float z1 = min(z0 + 1.0, N_F - 1.0);
  float fz = c.z - z0;
  vec2 xy = c.xy + 0.5;
  vec2 uv0 = (vec2(mod(z0, TILES_F), floor(z0 / TILES_F)) * N_F + xy) / ATLAS_F;
  vec2 uv1 = (vec2(mod(z1, TILES_F), floor(z1 / TILES_F)) * N_F + xy) / ATLAS_F;
  return mix(texture(tex, uv0), texture(tex, uv1), fz);
}
`;


const RAYMARCH_FS = `#version 300 es
precision highp float;
${ATLAS_COMMON}
in vec2 vUV;
uniform sampler2D uPhase;
uniform sampler2D uAir;
uniform mat4 uInvVP;
uniform vec3 uCamPos;
uniform vec3 uTiltEuler;
uniform float uRhoIce;
uniform float uSupercrit;
uniform float uSubId;   // 0=H2O, 1=Si, 2=Ar, 3=CO2, 4=Fe, 5=Au
uniform float uDropSector; // 0=none, 1=drop ice sector, 2=drop cloud/vapor sector (Rule 18 frame-as-consumer!)
// A face of the cube that is held at a temperature is drawn as a plate: rgb its colour, a its strength (0 where the
// face lets no heat through and is plain glass). Sides: 0 x-, 1 x+, 2 y-, 3 y+, 4 the floor, 5 the top.
uniform vec4 uPlate[6];
// The window: the part of the fields that the box shows. A place of the box at uvw (0 to 1 along each side) reads the
// fields at uVoxLo + uvw * uVoxSize, counted in places of the field. For the whole cube that is 0 and 63.
uniform vec3 uVoxLo;
uniform vec3 uVoxSize;
uniform float uVoxMax;    // the last place the phase field holds along each side: 63, or 26 for the kernel clock's 27 cells
uniform float uNearest;   // 1: each place is one cell of an engine, drawn with sharp sides. 0: the places are blended
uniform float uAirOn;     // 0: the air field is not this window's, and is read as nothing
// An engine's cells, drawn as thin lines where a face of the box cuts them. A place of the box at uvw is at
// uGridLo + uvw * uGridSize, counted in cells. uGridLook: x how strong the lines are (0: none). w is 1 for a mesh
// whose cells stand three to a cell of the level above: there y is the strength of a wall of this level only, z of
// a wall that is also one of the level above, and a wall of two levels above or more is drawn at full strength.
uniform vec3 uGridLo;
uniform vec3 uGridSize;
uniform vec4 uGridLook;
uniform float uPix;       // the angle one dot of the screen takes up, in radians
// x: 1 where the box's floor is the cube's floor. y, z: the window's low corner there, counted in the floor's tiles
// from the cube's corner. w: tiles across the window.
uniform vec4 uFloor;
uniform float uStage;     // 1: the box is the whole cube, and the ground's grid (316 m a line) is drawn to its measure
uniform vec4 uFade;       // rgb: a colour the whole picture fades to. a: how far (0: not at all)
out vec4 fragColor;

// Physically-based Planck blackbody incandescence for high-T molten metals/silicon (T > 850 K)
vec3 blackbodyGlow(float T) {
  float x = clamp((T - 850.0) / 1400.0, 0.0, 1.45);
  if (x <= 0.001) return vec3(0.0);
  vec3 c = vec3(
    smoothstep(0.0, 0.35, x) * 1.45,
    smoothstep(0.18, 0.78, x) * 0.96,
    smoothstep(0.55, 1.35, x) * 0.68
  );
  return c * (0.28 + 1.25 * x * x);
}

const vec3 BOX_MIN = vec3(-5.0, -5.0, 0.0);
const vec3 BOX_MAX = vec3( 5.0,  5.0, 10.0);
const vec3 SUN_DIR = normalize(vec3(0.52, 0.36, 0.77));
const vec3 SUN = vec3(1.20, 1.12, 1.00);    // the key light, and the light of the sky around
const vec3 SKY = vec3(0.30, 0.42, 0.58);
// what the liquid takes out of light along its way, a unit of the picture: red first
const vec3 WATER = vec3(0.40, 0.125, 0.058) * 1.42;
const vec3 RIM_DIR = normalize(vec3(-0.68, -0.42, 0.60));

vec2 intersectBox(vec3 ro, vec3 rd) {
  vec3 invR = 1.0 / rd;
  vec3 t0 = (BOX_MIN - ro) * invR;
  vec3 t1 = (BOX_MAX - ro) * invR;
  vec3 tmin = min(t0, t1);
  vec3 tmax = max(t0, t1);
  float tNear = max(max(tmin.x, tmin.y), tmin.z);
  float tFar  = min(min(tmax.x, tmax.y), tmax.z);
  return vec2(tNear, tFar);
}

vec3 worldToVoxel(vec3 w) {
  vec3 uvw = (w - BOX_MIN) / (BOX_MAX - BOX_MIN);
  return uVoxLo + uvw * uVoxSize;
}

// The phase field at a place. Blended between places for the cube's own fields; for an engine's cells (uNearest) the
// one cell the place lies in, so that a cell has sharp sides.
vec4 phaseAt(vec3 p) {
  if (uNearest > 0.5) {
    vec3 c = clamp(floor(p + 0.5), vec3(0.0), vec3(uVoxMax));
    ivec2 ij = ivec2(int(mod(c.z, TILES_F) * N_F + c.x), int(floor(c.z / TILES_F) * N_F + c.y));
    return texelFetch(uPhase, ij, 0);
  }
  return sample3D(uPhase, p);
}
// how much of a place is liquid or ice
float denseAt(vec3 p) {
  vec4 q = phaseAt(p);
  return q.x + ((uDropSector > 0.5 && uDropSector < 1.5) ? 0.0 : q.y);
}

// An engine's cells on a face of the box: 1 on a wall between two cells, 0 inside a cell. g: the place, counted in
// cells. nrm: the face's direction. foot: how many cells one dot of the screen covers there. Lines thinner than the
// screen can show fade out.
float cellLines(vec3 g, vec3 nrm, vec3 foot) {
  vec3 w = max(foot, vec3(1.0e-6));
  vec3 r = floor(g + 0.5);
  vec3 d = abs(g - r);
  vec3 line = (1.0 - smoothstep(0.35 * w, 1.05 * w, d)) * (1.0 - smoothstep(0.12, 0.40, w));
  vec3 third = 1.0 - step(0.25, abs(mod(r + 0.5, 3.0) - 0.5));
  vec3 ninth = 1.0 - step(0.25, abs(mod(r + 0.5, 9.0) - 0.5));
  vec3 rank = mix(vec3(uGridLook.y), mix(vec3(uGridLook.z), vec3(1.0), ninth), third);
  line *= mix(vec3(0.6), rank, uGridLook.w);
  line *= 1.0 - abs(nrm);
  return max(line.x, max(line.y, line.z));
}

// High-contrast studio environment map (overhead softbox + warm key sun + cool cyan rim)
vec3 skyColor(vec3 rd) {
  float h = clamp(rd.z * 0.5 + 0.5, 0.0, 1.0);
  vec3 zenith = vec3(0.035, 0.075, 0.145);
  vec3 horiz  = vec3(0.11, 0.20, 0.31);
  vec3 nadir  = vec3(0.025, 0.045, 0.075);
  vec3 col = mix(nadir, horiz, smoothstep(0.0, 0.5, h));
  col = mix(col, zenith, smoothstep(0.48, 1.0, h));
  // Overhead studio softbox strip for crisp liquid/metal reflections
  float softbox = smoothstep(0.74, 0.94, rd.z) * smoothstep(0.45, 0.05, abs(rd.x - 0.15));
  col += vec3(0.32, 0.42, 0.54) * softbox;
  // Warm key sun + crisp specular disk
  float sun = max(dot(rd, SUN_DIR), 0.0);
  col += vec3(1.0, 0.94, 0.84) * (0.26 * pow(sun, 14.0) + 1.85 * pow(sun, 220.0));
  // Cool cyan rim light for glass & ice edges
  float rim = max(dot(rd, RIM_DIR), 0.0);
  col += vec3(0.35, 0.72, 1.0) * 0.22 * pow(rim, 10.0);
  return col;
}

// The white of a place, a place of the field along the way: the field holds w as w / (1 + w), the share of the light
// that one place throws back. x of the air and the steam in it, y of the water in it, froth and all. Past MOST a place
// is as good as opaque (it lets one part in 200 through), and more is not told apart.
// The dense share falls by 0.092 a place at the water's surface, which lies at 0.22: a place is in the water or in the
// air by that, over the width of one place.
const float MOST = 4.0;
// The largest share of the light that dense foam gives back in the visible: 0.55 (Whitlock and others 1982, as told in
// doi 10.1029/2000GL012657).
const float FOAM = 0.55;
vec2 whiteIn(vec4 a, float dense) {
  float wet = clamp((dense - 0.22) * 10.9 + 0.5, 0.0, 1.0);
  vec2 w = min(a.xy / max(1.0 - a.xy, vec2(0.01)), vec2(MOST));
  return vec2(w.x * (1.0 - wet), min(w.y + MOST * a.z * clamp(16.0 * a.w - 8.0, 0.0, 1.0), MOST) * wet);
}
float whiteAt(vec3 pVox) {
  if (any(lessThan(pVox, vec3(-0.5))) || any(greaterThan(pVox, vec3(N_F - 0.5)))) return 0.0;
  vec4 ph = phaseAt(pVox);
  vec2 w = whiteIn(sample3D(uAir, pVox), ph.x + ph.y);
  return w.x + w.y;
}

// How much of the sun's light stands at a place in the white. A layer that takes nothing up lets 1 / (1 + w) of the
// light through and throws the rest back, so between w0 toward the sun and w1 behind it stands
// (1 + w1) / (1 + w0 + w1) of it (the two-stream solution): full on the lit side of a thick cloud, little in its shade.
float sunIn(vec3 pVox) {
  float ends[7] = float[7](0.0, 1.5, 4.0, 8.0, 14.0, 23.0, 36.0);
  float w0 = 0.0, w1 = 0.0;
  for (int i = 0; i < 6; ++i) {
    float mid = 0.5 * (ends[i] + ends[i + 1]), len = ends[i + 1] - ends[i];
    w0 += whiteAt(pVox + SUN_DIR * mid) * len;
    w1 += whiteAt(pVox - SUN_DIR * mid) * len;
  }
  return (1.0 + w1) / (1.0 + w0 + w1);
}

// The side on which the white ends, and how sharply: the slope of it over two places each way. A thick white body gives
// back the light by the cosine at which it falls on that side, a thin veil has no side.
vec4 whiteSide(vec3 pVox) {
  const float e = 1.8;
  vec3 g;
  for (int a = 0; a < 3; ++a) {
    vec3 o = vec3(0.0); o[a] = e;
    float hi = whiteAt(pVox + o), lo = whiteAt(pVox - o);
    g[a] = lo / (1.0 + lo) - hi / (1.0 + hi);
  }
  float l = length(g);
  return vec4(g / max(l, 1.0e-5), smoothstep(0.03, 0.30, l));
}

// how much water stands over a place, in units of the picture
float waterOver(vec3 pVox) {
  float ends[6] = float[6](0.0, 2.0, 6.0, 13.0, 25.0, 45.0);
  float deep = 0.0;
  for (int i = 0; i < 5; ++i) {
    float z = pVox.z + 0.5 * (ends[i] + ends[i + 1]);
    if (z > N_F - 1.0) break;
    deep += phaseAt(vec3(pVox.xy, z)).x * (ends[i + 1] - ends[i]);
  }
  return deep * 10.0 / (N_F - 1.0);
}

// The surface's direction at a place: down the slope of the dense share (liquid and ice), read a little to each side:
// on the straight line on which the smoother lets the share fall there (engine/crates/holon-draw-fluid).
vec3 fluidNormal(vec3 pVox) {
  float e = (uNearest > 0.5) ? 0.75 : 0.65;
  float gx = denseAt(pVox + vec3(e,0,0)) - denseAt(pVox - vec3(e,0,0));
  float gy = denseAt(pVox + vec3(0,e,0)) - denseAt(pVox - vec3(0,e,0));
  float gz = denseAt(pVox + vec3(0,0,e)) - denseAt(pVox - vec3(0,0,e));
  vec3 g = -vec3(gx, gy, gz);
  float l = length(g);
  return normalize(mix(vec3(0.0, 0.0, 1.0), g / max(l, 1.0e-6), smoothstep(0.004, 0.04, l)));
}

// where a line of sight that is out of the water at o and in it at s crosses the surface
vec3 crossing(vec3 o, vec3 s) {
  for (int j = 0; j < 5; ++j) {
    vec3 mid = 0.5 * (o + s);
    if (denseAt(worldToVoxel(mid)) > 0.22) s = mid; else o = mid;
  }
  return s;
}

// The light of froth on the surface: a matte coat that gives back FOAM of what comes to it. N: the surface's
// direction.
vec3 frothLight(vec3 at, vec3 N) {
  vec3 pVox = worldToVoxel(at + N * 0.25);
  return FOAM * (SUN * max(dot(N, SUN_DIR), 0.0) * sunIn(pVox)
                 + SKY * (0.55 + 0.45 * at.z / 10.0) * (0.75 + 0.25 * N.z));
}

// A still grid of tiles on the cube's floor, ten tiles across. Nothing in it moves by itself.
float floorTiles(vec2 xy) {
  vec2 g = abs(fract(xy + 0.5) - 0.5);
  float line = 1.0 - smoothstep(0.035, 0.085, min(g.x, g.y));
  vec2 c = floor(xy + 5.0);
  float checker = mod(c.x + c.y, 2.0);
  return 0.10 + 0.20 * checker + 0.50 * line;
}

// Box face normal at entry point for optical glass reflection
vec3 boxFaceNormal(vec3 p) {
  vec3 c = (p - vec3(0.0, 0.0, 5.0)) / vec3(5.0, 5.0, 5.0);
  vec3 a = abs(c);
  if (a.x > a.y && a.x > a.z) return vec3(sign(c.x), 0.0, 0.0);
  if (a.y > a.z) return vec3(0.0, sign(c.y), 0.0);
  return vec3(0.0, 0.0, sign(c.z));
}

// which face of the box a point of its surface lies on: 0 x-, 1 x+, 2 y-, 3 y+, 4 the floor, 5 the top
int boxSide(vec3 p) {
  vec3 c = (p - vec3(0.0, 0.0, 5.0)) / 5.0;
  vec3 a = abs(c);
  if (a.x > a.y && a.x > a.z) return c.x < 0.0 ? 0 : 1;
  if (a.y > a.z) return c.y < 0.0 ? 2 : 3;
  return c.z < 0.0 ? 4 : 5;
}

// The plate of a held face at a point of it: its colour, and how much of it lies over what is behind. A plate is a
// tinted sheet (the second number is how strong) with a brighter band along its rim. Nothing in it moves.
vec4 plateAt(vec3 p, float sheet) {
  int s = boxSide(p);
  vec4 pl = uPlate[s];
  if (pl.a <= 0.0) return vec4(0.0);
  vec2 uv = (s < 2) ? vec2(p.y, p.z - 5.0) : (s < 4) ? vec2(p.x, p.z - 5.0) : p.xy;
  float rimD = 5.0 - max(abs(uv.x), abs(uv.y));
  float rim = 1.0 - smoothstep(0.0, 0.42, rimD);
  return vec4(pl.rgb, clamp(pl.a * (sheet + 0.85 * rim * rim), 0.0, 0.92));
}

void main() {
  // Reconstruct primary world ray
  vec4 pNear = uInvVP * vec4(vUV * 2.0 - 1.0, -1.0, 1.0);
  vec4 pFar  = uInvVP * vec4(vUV * 2.0 - 1.0,  1.0, 1.0);
  vec3 ro = pNear.xyz / pNear.w;
  vec3 rd = normalize(pFar.xyz / pFar.w - ro);

  vec3 bg = skyColor(rd);
  // The ground the cube stands on: a dark plane with a still grid, a line every two units (316 m). Nothing in it
  // moves and nothing in it comes from the water: no glow and no shadow of the cube is drawn on it.
  if (rd.z < -0.001) {
    float tg = (-0.05 - ro.z) / rd.z;
    if (tg > 0.0) {
      vec3 gp = ro + rd * tg;
      float r = length(gp.xy);
      vec2 gg = abs(fract((gp.xy + 1.0) * 0.5) - 0.5) * 2.0;
      float grid = smoothstep(0.86, 1.0, max(gg.x, gg.y)) * uStage;
      vec3 floorCol = vec3(0.025, 0.042, 0.068) + vec3(0.045, 0.095, 0.145) * grid * exp(-r * 0.065);
      bg = mix(bg, floorCol, exp(-tg * 0.014));
    }
  }

  vec2 hit = intersectBox(ro, rd);
  if (hit.x > hit.y || hit.y < 0.0) {
    fragColor = vec4(mix(bg, uFade.rgb, uFade.a), 1.0);
    return;
  }

  float tStart = max(hit.x, 0.0);
  float tEnd   = hit.y;
  float span   = tEnd - tStart;

  // Each pixel starts its march a fixed part of a step in, by where the pixel is on the screen (the same every
  // picture), so that the steps do not show as bands.
  float jitter = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
  const int STEPS = 96, MOST_STEPS = 144;
  float dt = span / float(STEPS);

  vec3 accum = vec3(0.0);
  float trans = 1.0;

  // Subtle dielectric reflection on the front glass tank wall
  vec3 entryP = ro + rd * tStart;
  if (hit.x > 0.0) {
    vec3 gN = boxFaceNormal(entryP);
    float gFres = 0.025 + 0.22 * pow(1.0 - max(dot(gN, -rd), 0.0), 4.0);
    accum += skyColor(reflect(rd, gN)) * gFres * 0.38;
    trans *= (1.0 - gFres * 0.18);
  }

  // The line of sight is followed a stretch at a time. A stretch ends a step on, or on the water's surface where it
  // meets it, so that what it meets lies on one side of the surface and is counted over the length it has there.
  bool hitSurface = false, inWater = false, sunRead = false;
  float unread = 0.0, over = 0.0, wetWay = 0.0;
  vec3 light = vec3(0.0), readAt = vec3(0.0);
  bool wetIn = hit.x > 0.0 && denseAt(worldToVoxel(entryP)) > 0.22;
  vec3 from = entryP, marchDir = rd;
  float next = jitter * dt, left = span;    // the next stretch, and the way that is left to the cube's far side
  vec2 whiteFrom = vec2(-1.0);              // how white it is where the stretch begins; under 0: not read
  // 0 for the ices up to ice VI (1.37 times water's density at most), 1 for ice VII (1.6 times and more)
  float densityShift = smoothstep(1.45, 1.55, uRhoIce);
  bool isMetal = (uSubId > 3.5) || (uSubId > 0.5 && uSubId < 1.5);

  for (int i = 0; i < MOST_STEPS && left > 1.0e-4 && trans > 0.012; ++i) {
    float len = min(next, left), rest = dt;
    vec3 wPos = from + marchDir * len;
    vec3 pVox = worldToVoxel(wPos);
    vec4 ph  = phaseAt(pVox);
    bool noIce = uDropSector > 0.5 && uDropSector < 1.5;
    float condensed = ph.x + (noIce ? 0.0 : ph.y);
    // a line of sight that is in the water where it enters the cube comes in through a wall: that is its surface
    bool atWall = wetIn && i == 0;
    bool through = uSupercrit < 0.5 && (atWall || (condensed > 0.22) != inWater);
    if (through) {
      wPos = atWall ? entryP : inWater ? crossing(wPos, from) : crossing(from, wPos);
      rest = len;
      len = distance(from, wPos);
      rest -= len;
      pVox = worldToVoxel(wPos);
      ph = phaseAt(pVox);
    }
    vec4 air = (uAirOn > 0.5) ? sample3D(uAir, pVox) : vec4(0.0);
    float phiW = ph.x;
    float phiI = noIce ? 0.0 : ph.y;
    float dmg  = ph.z;
    float T    = ph.w;
    // 1) The white: drops, crystals and bubbles, each place as white as the field says: the air's white where the
    //    stretch lies in the air and the water's where it lies in the water, by the mean of its two ends. Light is
    //    turned back by 3/4 of what a place turns, so along the line of sight 1 / 0.75 of it is met.
    float perUnit = uVoxSize.x * 0.1;
    vec2 here = whiteIn(air, uSupercrit > 0.5 ? phiW + phiI : inWater ? 1.0 : 0.0) * perUnit;
    vec2 w = whiteFrom.x < 0.0 ? here : 0.5 * (whiteFrom + here);
    whiteFrom = through ? whiteIn(air, inWater ? 0.0 : 1.0) * perUnit : here;
    float white = w.x + w.y, met = white / 0.75 * len;
    if (met > 1.0e-4) {
      float alpha = 1.0 - exp(-met);
      unread += trans * alpha;
      // the light at a place is read again after each 1/33 to 1/20 of what is seen, by where the pixel is, and sooner
      // the farther the place lies from the one where it was read
      if (!sunRead || unread * (1.0 + 5.0 * distance(wPos, readAt)) > 0.03 + 0.02 * jitter) {
        sunRead = true; unread = 0.0; readAt = wPos;
        vec4 side = whiteSide(pVox);
        light = SUN * sunIn(pVox) * mix(0.75, max(dot(side.xyz, SUN_DIR), 0.0), side.w)
              + SKY * (0.55 + 0.45 * wPos.z / 10.0) * mix(1.0, 0.75 + 0.25 * side.z, side.w);
        over = w.y > 0.0 ? waterOver(pVox) : 0.0;
      }
      vec3 lit = light;
      // in water the light has come down through what stands over the place, and goes back along the line of sight
      vec3 way = exp(-WATER * wetWay);
      vec3 deep = lit * exp(-WATER * over * 1.15) * way / max(dot(way, vec3(0.3333)), 1.0e-3);
      accum += trans * alpha * mix(lit, deep, w.y / white);
      trans *= 1.0 - alpha;
    }

    // 2) Above the critical point water and steam are one fluid with no surface. It is drawn as a plain haze, as
    //    thick as the dense share the engine gives for the place. It has one colour and nothing in it moves by itself.
    if (uSupercrit > 0.5) {
      float op = clamp(phiW + phiI, 0.0, 1.0);
      if (op > 0.04) {
        vec3 scCol = vec3(0.41, 0.70, 0.87);
        float alphaS = 1.0 - exp(-op * 0.57 * len);
        accum += trans * alphaS * scCol;
        trans *= (1.0 - alphaS);
      }
    }

    // 3) The dense part: liquid and ice (and, for the other substances' branches, molten metal).
    if (inWater) {
      wetWay += phiW * len;

      // Ice. Its colour is a label for its kind, by the ice's density the engine gives (uRhoIce): ordinary ice pale
      // blue (whiter where less liquid is mixed in), the ices heavier than water blue, and ice VII, the heaviest,
      // amber. No glint and no seam is drawn.
      if (phiI > 0.002) {
        float intact = 1.0 - dmg;
        vec3 iceBase = (uRhoIce > 1.01)
          ? mix(vec3(0.16, 0.36, 0.86), vec3(0.92, 0.58, 0.16), densityShift)
          : mix(vec3(0.58, 0.86, 0.98), vec3(0.92, 0.98, 1.0), intact);
        // the light that comes through the ice to its unlit side
        vec3 sss = (uRhoIce > 1.01) ? vec3(0.28, 0.20, 0.06) * densityShift : vec3(0.08, 0.34, 0.52);
        vec3 N = fluidNormal(pVox);
        float ndl = clamp(dot(N, SUN_DIR) * 0.55 + 0.45, 0.25, 1.0);
        float sigmaI = phiI * mix(1.5, 3.8, intact);
        float alphaI = 1.0 - exp(-sigmaI * len);
        accum += trans * alphaI * (iceBase * (0.45 + 0.78 * ndl) + sss * (1.0 - ndl) * 0.55);
        trans *= (1.0 - alphaI);
      }

      // The liquid: light is taken up along the line of sight through it (Beer-Lambert), deeper water is darker.
      if (phiW > 0.002) {
        vec3 absorb = (uSubId > 3.5) ? vec3(0.92, 0.98, 1.15)  // opaque molten metal (Fe / Au)
          : (uSubId > 1.5) ? vec3(0.14, 0.11, 0.09)            // crystal-clear cryogenic Ar / CO2
          : (uSubId > 0.5) ? vec3(0.58, 0.62, 0.74)            // metallic molten Si
          : vec3(0.40, 0.125, 0.058);                          // optical pure H2O (sapphire depth!)
        vec3 scatter = (uSubId > 4.5) ? vec3(0.96, 0.76, 0.26) // molten Gold
          : (uSubId > 3.5) ? vec3(0.78, 0.34, 0.14)            // molten Iron
          : (uSubId > 2.5) ? vec3(0.62, 0.72, 0.80)            // CO2
          : (uSubId > 1.5) ? vec3(0.32, 0.56, 0.82)            // cryogenic Argon
          : (uSubId > 0.5) ? vec3(0.54, 0.52, 0.62)            // molten Silicon
          : vec3(0.03, 0.30, 0.56);                            // pure H2O
        float sunDepth = exp(-(10.0 - wPos.z) * 0.11);
        vec3 stepTrans = exp(-absorb * phiW * len * 1.42);
        vec3 glow = blackbodyGlow(T) * (1.0 - stepTrans);

        vec3 inScatter = scatter * sunDepth * (1.0 - stepTrans) + glow;
        accum += trans * inScatter;
        trans *= dot(stepTrans, vec3(0.3333));
      }
    }

    // 4) The water's surface, where a stretch ends on it. Froth covers the part of it that the field says, and the
    //    rest is water.
    left -= len;
    if (through) {
      // how many dots of the screen in from the wall the line meets the surface. The froth's coat, seen from its
      // side, ends there over the width of a few dots, and nearer than that the wall counts as the surface.
      float dots = hit.x > 0.0 ? distance(entryP, wPos) / (tStart * uPix) : 1.0e3;
      bool wall = !hitSurface && dots < 3.0;
      float froth = air.z * smoothstep(2.0, 9.0, dots);
      if (!inWater) {
        vec3 N = wall ? boxFaceNormal(entryP) : fluidNormal(pVox);
        if (dot(N, marchDir) > 0.0) N = -N;
        if (froth > 0.004) {
          accum += trans * froth * frothLight(wPos, N);
          trans *= 1.0 - froth;
        }
        // First entry through the liquid/ice interface: Fresnel/Metallic Specular + TRUE SNELL REFRACTION!
        if (!hitSurface) {
          hitSurface = true;
          float ndv = clamp(dot(N, -marchDir), 0.0, 1.0);
          float iceFrac = clamp(phiI / max(phiW + phiI, 1e-4), 0.0, 1.0);
          // Substance-accurate Schlick Fresnel F0 (dielectric water vs liquid Au/Fe/Si!)
          vec3 F0 = (uSubId > 4.5) ? vec3(0.95, 0.76, 0.32)   // Molten Gold
                  : (uSubId > 3.5) ? vec3(0.62, 0.56, 0.52)   // Molten Iron
                  : (uSubId > 0.5 && uSubId < 1.5) ? vec3(0.45, 0.50, 0.58) // Molten Silicon
                  : vec3(0.024);                               // Dielectric H2O / Ar / CO2
          vec3 fresnel = F0 + (vec3(1.0) - F0) * pow(1.0 - ndv, 5.0);
          vec3 reflDir = reflect(marchDir, N);
          vec3 reflCol = skyColor(reflDir);
          vec3 H = normalize(SUN_DIR - marchDir);
          vec3 Hrim = normalize(RIM_DIR - marchDir);
          float spec = pow(max(dot(N, H), 0.0), 180.0) * (1.0 - 0.65 * iceFrac);
          float rimSpec = pow(max(dot(N, Hrim), 0.0), 48.0) * 0.45;
          vec3 reflW = fresnel * mix(0.95, 0.38, iceFrac);
          accum += trans * (reflCol * reflW + vec3(1.0, 0.96, 0.90) * spec * 1.65 + vec3(0.55, 0.85, 1.0) * rimSpec);
          trans *= (1.0 - dot(reflW, vec3(0.3333)) * 0.62);

          // Apply true Snell's Law refraction (n_air/n_water = 1/1.333) for clear dielectric liquids!
          if (!isMetal) {
            vec3 refr = refract(marchDir, N, 1.0 / 1.333);
            float bend = 0.75 * (1.0 - smoothstep(0.10, 0.60, iceFrac));
            if (length(refr) > 0.01) marchDir = normalize(mix(marchDir, refr, bend));
          }
          // the bent line is followed to the cube's far side with the steps that are left, longer ones if need be
          left = max(intersectBox(wPos, marchDir).y, 0.0);
          dt = max(dt, left / float(MOST_STEPS - 8 - i));
          rest = dt * (uAirOn > 0.5 ? 0.5 + jitter : 1.0);
        }
      } else if (froth > 0.004) {
        // the line of sight leaves the water: froth there is seen from below, in the light that the cube's walls let
        // in
        accum += trans * froth * FOAM * SKY * 0.5 * (0.55 + 0.45 * wPos.z / 10.0) * exp(-WATER * wetWay);
        trans *= 1.0 - froth;
      }
      inWater = !inWater;
    }
    next = rest;
    from = wPos;
  }

  // The cube's floor, where the line of sight leaves through it. A line that met the water was bent there, and the
  // marched line is followed down to the floor.
  vec3 exitP = ro + rd * tEnd;
  vec3 exitCol = bg;
  vec3 floorP = exitP;
  if (hitSurface) {
    floorP = vec3(0.0, 0.0, 9.0);
    if (marchDir.z < -1.0e-3) {
      vec3 fp = from + marchDir * ((0.0 - from.z) / marchDir.z);
      if (abs(fp.x) < 4.98 && abs(fp.y) < 4.98) floorP = vec3(fp.xy, 0.0);
    }
  }
  vec3 endP = exitP;
  if (uFloor.x > 0.5 && floorP.z < 0.08 && abs(floorP.x) < 4.98 && abs(floorP.y) < 4.98) {
    // the tiles keep their place on the cube's floor: ten across the cube, whatever part of it the window shows
    vec2 tile = uFloor.yz + (floorP.xy + 5.0) * 0.1 * uFloor.w - 5.0;
    exitCol = vec3(0.04, 0.13, 0.24) + vec3(0.26, 0.62, 0.82) * floorTiles(tile);
    endP = vec3(floorP.xy, 0.0);
  }
  // the plate of the face the line of sight leaves through, behind the water
  vec4 plBack = plateAt(endP, 0.55);
  exitCol = mix(exitCol, plBack.rgb, plBack.a);
  vec3 col = accum + trans * exitCol;
  // the plate of the face it came in through, in front of the water: its rim, and a thin sheet so the inside stays clear
  if (hit.x > 0.0) {
    vec4 plFront = plateAt(entryP, 0.07);
    col = mix(col, plFront.rgb, plFront.a * 0.85);
  }

  // The engine's cells, as thin lines on the box's faces: faintly on the face the line of sight leaves through (as
  // much as the water lets through), and on the face it came in through. A line is pale over a dark place and
  // slate blue over a bright one (ice), so that the cells show on both.
  if (uGridLook.x > 0.0) {
    vec3 lineCol = mix(vec3(0.80, 0.93, 1.0), vec3(0.16, 0.30, 0.44), smoothstep(0.42, 0.90, dot(col, vec3(0.2126, 0.7152, 0.0722))));
    vec3 nOut = boxFaceNormal(exitP);
    vec3 footOut = uGridSize * 0.1 * tEnd * uPix / max(abs(dot(nOut, rd)), 0.25);
    vec3 gOut = uGridLo + (exitP - BOX_MIN) / (BOX_MAX - BOX_MIN) * uGridSize;
    col = mix(col, lineCol, 0.16 * uGridLook.x * trans * cellLines(gOut, nOut, footOut));
    if (hit.x > 0.0) {
      vec3 nIn = boxFaceNormal(entryP);
      vec3 footIn = uGridSize * 0.1 * tStart * uPix / max(abs(dot(nIn, rd)), 0.25);
      vec3 gIn = uGridLo + (entryP - BOX_MIN) / (BOX_MAX - BOX_MIN) * uGridSize;
      lineCol = mix(vec3(0.80, 0.93, 1.0), vec3(0.16, 0.30, 0.44), smoothstep(0.42, 0.90, dot(col, vec3(0.2126, 0.7152, 0.0722))));
      col = mix(col, lineCol, 0.30 * uGridLook.x * cellLines(gIn, nIn, footIn));
    }
  }

  // Crisp optical dielectric glass cube edges (12 beveled edges of [-5,5]x[-5,5]x[0,10])
  vec3 dE = min(abs(entryP - BOX_MIN), abs(entryP - BOX_MAX));
  float edge1 = min(max(dE.x, dE.y), min(max(dE.y, dE.z), max(dE.x, dE.z)));
  vec3 dX = min(abs(exitP - BOX_MIN), abs(exitP - BOX_MAX));
  float edge2 = min(max(dX.x, dX.y), min(max(dX.y, dX.z), max(dX.x, dX.z)));
  float wire = smoothstep(0.070, 0.010, edge1) * 0.75 + smoothstep(0.065, 0.012, edge2) * 0.26;
  col = mix(col, vec3(0.76, 0.92, 1.0), clamp(wire, 0.0, 0.88));

  // ACES filmic tone mapping + subtle contrast curve & sRGB gamma
  col = (col * (2.51 * col + 0.03)) / (col * (2.43 * col + 0.59) + 0.14);
  col = pow(clamp(col, 0.0, 1.0), vec3(1.0 / 2.2));
  col = mix(col, uFade.rgb, uFade.a);
  fragColor = vec4(col, 1.0);
}`;

function compile(gl, type, src) {
  const s = gl.createShader(type);
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    throw new Error("Shader compile failed: " + gl.getShaderInfoLog(s));
  }
  return s;
}

function link(gl, vsSrc, fsSrc) {
  const p = gl.createProgram();
  const vs = compile(gl, gl.VERTEX_SHADER, vsSrc);
  const fs = compile(gl, gl.FRAGMENT_SHADER, fsSrc);
  gl.attachShader(p, vs);
  gl.attachShader(p, fs);
  gl.linkProgram(p);
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
    throw new Error("Program link failed: " + gl.getProgramInfoLog(p));
  }
  return p;
}

// createCubeDrawer(gl) gives
//   upload(phase, air)                     two Uint16Array(512 * 512 * 4) of half floats, the cube's pictures
//                                          (smooth.js); null for one that did not change
//   uploadCells(phase, rows)               the first rows of a phase picture that holds an engine's own cells (the
//                                          kernel clock's 27 x 27 x 27), kept apart from the cube's picture
//   render(W, H, invVP, camPos, params)    draws into the canvas. params: rhoIce (the ice's density against
//                                          1,000 kg/m3), supercrit (true above water's critical point), plates
//                                          (Float32Array(24): for each of the six faces r, g, b and a strength; 0
//                                          strength is plain glass). For a view of a part of the cube, also: cells
//                                          (true: draw the cells of uploadCells, each with sharp sides, and no air),
//                                          voxLo and voxSize (the window in the field's places, three numbers each;
//                                          the whole cube is 0 and 63), voxMax (the field's last place: 63, or 26),
//                                          gridLo, gridSize and gridLook (the engine's cells as lines on the box's
//                                          faces; see the shader), floor (four numbers; see the shader), stage
//                                          (how strongly the ground's grid is drawn: 1 for the whole cube, 0 for a
//                                          part of it), fade (r, g, b and how far the
//                                          picture fades to that colour), fovY (the camera's angle top to bottom)
export function createCubeDrawer(gl) {
  if (typeof WebGL2RenderingContext === "undefined" || !(gl instanceof WebGL2RenderingContext)) throw new Error("the water cube needs WebGL2");
  const vao = gl.createVertexArray();
  const prog = link(gl, QUAD_VS, RAYMARCH_FS);
  const field = () => {
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, ATLAS, ATLAS, 0, gl.RGBA, gl.HALF_FLOAT, null);
    return tex;
  };
  const phase = field(), air = field(), cellTex = field();
  const U = {};
  for (const n of ["uPhase", "uAir", "uInvVP", "uCamPos", "uRhoIce", "uSupercrit", "uSubId", "uDropSector", "uPlate",
    "uVoxLo", "uVoxSize", "uVoxMax", "uNearest", "uAirOn", "uGridLo", "uGridSize", "uGridLook", "uPix", "uFloor", "uStage", "uFade"]) U[n] = gl.getUniformLocation(prog, n);
  const noPlates = new Float32Array(24), WHOLE_LO = [0, 0, 0], WHOLE = [63, 63, 63], NO_GRID = [0, 0, 0, 0], FLOOR = [1, 0, 0, 10], NO_FADE = [0, 0, 0, 0];
  return {
    upload(a, b) {
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      for (const [tex, sheet] of [[phase, a], [air, b]]) if (sheet) {
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, ATLAS, ATLAS, gl.RGBA, gl.HALF_FLOAT, sheet);
      }
    },
    uploadCells(a, rows) {
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      gl.bindTexture(gl.TEXTURE_2D, cellTex);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, ATLAS, rows, gl.RGBA, gl.FLOAT, a);
    },
    render(W, H, invVP, camPos, params = {}) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, W, H);
      gl.disable(gl.DEPTH_TEST);
      gl.disable(gl.BLEND);
      gl.useProgram(prog);
      gl.bindVertexArray(vao);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, params.cells ? cellTex : phase); gl.uniform1i(U.uPhase, 0);
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, air); gl.uniform1i(U.uAir, 1);
      gl.uniformMatrix4fv(U.uInvVP, false, invVP);
      gl.uniform3f(U.uCamPos, camPos[0], camPos[1], camPos[2]);
      gl.uniform1f(U.uRhoIce, params.rhoIce ?? 0.917);
      gl.uniform1f(U.uSupercrit, params.supercrit ? 1.0 : 0.0);
      gl.uniform1f(U.uSubId, 0.0);
      gl.uniform1f(U.uDropSector, 0.0);
      gl.uniform4fv(U.uPlate, params.plates || noPlates);
      gl.uniform3fv(U.uVoxLo, params.voxLo || WHOLE_LO); gl.uniform3fv(U.uVoxSize, params.voxSize || WHOLE);
      gl.uniform1f(U.uVoxMax, params.voxMax ?? 63); gl.uniform1f(U.uNearest, params.cells ? 1.0 : 0.0); gl.uniform1f(U.uAirOn, params.cells ? 0.0 : 1.0);
      gl.uniform3fv(U.uGridLo, params.gridLo || WHOLE_LO); gl.uniform3fv(U.uGridSize, params.gridSize || WHOLE); gl.uniform4fv(U.uGridLook, params.gridLook || NO_GRID);
      gl.uniform1f(U.uPix, 2 * Math.tan(0.5 * (params.fovY ?? 0.733)) / H);
      gl.uniform4fv(U.uFloor, params.floor || FLOOR); gl.uniform1f(U.uStage, params.stage ?? 1.0);
      gl.uniform4fv(U.uFade, params.fade || NO_FADE);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
  };
}

// ---------------------------------------------------------------------------------------------------------------------
// The molecules' picture: the far end of the page's zoom. The page hands in where each atom is (from the molecule
// engine, cube-atoms.js) and this draws one ball for each, in the colour and the size the page gives its element, the
// lines the page hands in (a molecule's own bonds, the hydrogen bonds the engine found) and the edges of the box. It
// moves nothing and it has no clock. A ball far from the eye fades toward the background, so that near and far can be
// told apart; a ball is drawn no smaller than a dot of the screen.
const MOL_VS = `#version 300 es
precision highp float;
layout(location = 0) in vec2 aCorner;
layout(location = 1) in vec3 aCenter;
layout(location = 2) in vec4 aLook;   // the ball's colour, and its radius in the page's own measure of the molecules
uniform mat4 uView;
uniform mat4 uProj;
uniform float uRadius;                // the picture's lengths for one of that measure
uniform float uMinPx;                 // a ball of radius 1 is drawn no smaller than this many dots across; others in step
uniform vec2 uViewport;
out vec2 vCorner;
out vec3 vCenter;
out vec3 vColour;
out float vR;
void main() {
  vec4 vc = uView * vec4(aCenter, 1.0);
  float pxPerUnit = uProj[1][1] * uViewport.y * 0.5 / max(-vc.z, 1.0e-4);
  float r = max(uRadius * aLook.a, 0.5 * uMinPx * aLook.a / pxPerUnit);
  vCorner = aCorner;
  vCenter = vc.xyz;
  vColour = aLook.rgb;
  vR = r;
  gl_Position = uProj * (vc + vec4(aCorner * r, 0.0, 0.0));
}`;

const MOL_FS = `#version 300 es
precision highp float;
in vec2 vCorner;
in vec3 vCenter;
in vec3 vColour;
in float vR;
uniform mat4 uProj;
uniform vec3 uBack;
uniform vec2 uFog;
out vec4 fragColor;
void main() {
  float r2 = dot(vCorner, vCorner);
  if (r2 > 1.0) discard;
  vec3 n = vec3(vCorner, sqrt(1.0 - r2));
  vec3 p = vCenter + n * vR;
  vec4 clip = uProj * vec4(p, 1.0);
  gl_FragDepth = clamp(0.5 * clip.z / clip.w + 0.5, 0.0, 1.0);
  const vec3 KEY = vec3(0.4082, 0.4082, 0.8165);
  const vec3 HALF = vec3(0.2142, 0.2142, 0.9530);
  float diff = max(dot(n, KEY), 0.0);
  float spec = pow(max(dot(n, HALF), 0.0), 48.0);
  vec3 col = vColour * (0.26 + 0.74 * diff) + vec3(0.30) * spec;
  float fog = clamp((-p.z - uFog.x) / max(uFog.y - uFog.x, 1.0e-4), 0.0, 1.0);
  col = mix(col, uBack, 0.82 * fog);
  fragColor = vec4(pow(clamp(col, 0.0, 1.0), vec3(1.0 / 2.2)), 1.0);
}`;

// A line is drawn as a thin flat strip that faces the eye: uWidth wide in the picture's own lengths, and no thinner
// than uMinPx dots of the screen. An end behind the eye is cut back to the nearest depth the picture holds.
const LINE_VS = `#version 300 es
precision highp float;
layout(location = 0) in vec2 aCorner;
layout(location = 1) in vec3 aA;
layout(location = 2) in vec3 aB;
uniform mat4 uView;
uniform mat4 uProj;
uniform vec2 uViewport;
uniform float uWidth;
uniform float uMinPx;
uniform float uNear;
out float vDepth;
void main() {
  vec4 va = uView * vec4(aA, 1.0);
  vec4 vb = uView * vec4(aB, 1.0);
  float zn = -uNear;
  if (va.z > zn && vb.z > zn) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); vDepth = 0.0; return; }
  if (va.z > zn) va = mix(vb, va, (zn - vb.z) / (va.z - vb.z));
  if (vb.z > zn) vb = mix(va, vb, (zn - va.z) / (vb.z - va.z));
  vec4 ca = uProj * va;
  vec4 cb = uProj * vb;
  vec2 d = (cb.xy / cb.w - ca.xy / ca.w) * uViewport;
  float dl = length(d);
  d = dl > 1.0e-6 ? d / dl : vec2(1.0, 0.0);
  vec4 v = mix(va, vb, aCorner.x);
  vec4 c = mix(ca, cb, aCorner.x);
  float pxPerUnit = uProj[1][1] * uViewport.y * 0.5 / max(-v.z, 1.0e-4);
  float halfPx = 0.5 * max(uMinPx, uWidth * pxPerUnit);
  c.xy += vec2(-d.y, d.x) * aCorner.y * halfPx * 2.0 / uViewport * c.w;
  vDepth = -v.z;
  gl_Position = c;
}`;

const LINE_FS = `#version 300 es
precision highp float;
in float vDepth;
uniform vec3 uColour;
uniform vec3 uBack;
uniform vec2 uFog;
out vec4 fragColor;
void main() {
  float fog = clamp((vDepth - uFog.x) / max(uFog.y - uFog.x, 1.0e-4), 0.0, 1.0);
  vec3 col = mix(uColour, uBack, 0.82 * fog);
  fragColor = vec4(pow(clamp(col, 0.0, 1.0), vec3(1.0 / 2.2)), 1.0);
}`;

// createMoleculeDrawer(gl) gives
//   setLooks(looks, n)          each ball's colour and radius (four numbers a ball: red, green, blue in linear light,
//                               and the radius in the page's measure of the molecules), kept until the next call
//   draw(W, H, view, proj, o)   one picture. view and proj are the camera's two matrices (column-major, 16 numbers
//                               each). o: pos (three numbers a ball, from the box's middle), n (how many), scale (the
//                               picture's lengths for one of the page's measure, which the balls' radii are in),
//                               minPx (dots across for a ball of radius 1), sets (the lines: each { lines: six
//                               numbers a line, m: how many, width, px: no thinner than this, colour }), box (the
//                               box's three sides), near (the nearest depth the camera holds), back (three numbers,
//                               linear light), fog (the two depths between which things fade), keep (true: the
//                               picture already there is kept and the molecules are drawn over it). Positions, the
//                               box and the lines' widths are in the picture's lengths after `view`.
export function createMoleculeDrawer(gl) {
  const balls = link(gl, MOL_VS, MOL_FS), lines = link(gl, LINE_VS, LINE_FS);
  const UB = {}, UL = {};
  for (const n of ["uView", "uProj", "uRadius", "uMinPx", "uViewport", "uBack", "uFog"]) UB[n] = gl.getUniformLocation(balls, n);
  for (const n of ["uView", "uProj", "uViewport", "uWidth", "uMinPx", "uNear", "uColour", "uBack", "uFog"]) UL[n] = gl.getUniformLocation(lines, n);
  const vaoB = gl.createVertexArray(), quad = gl.createBuffer(), inst = gl.createBuffer(), look = gl.createBuffer();
  gl.bindVertexArray(vaoB);
  gl.bindBuffer(gl.ARRAY_BUFFER, quad);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.bindBuffer(gl.ARRAY_BUFFER, inst);
  gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 0, 0); gl.vertexAttribDivisor(1, 1);
  gl.bindBuffer(gl.ARRAY_BUFFER, look);
  gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 4, gl.FLOAT, false, 0, 0); gl.vertexAttribDivisor(2, 1);
  const vaoL = gl.createVertexArray(), strip = gl.createBuffer(), lbuf = gl.createBuffer();
  gl.bindVertexArray(vaoL);
  gl.bindBuffer(gl.ARRAY_BUFFER, strip);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, -1, 1, -1, 0, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.bindBuffer(gl.ARRAY_BUFFER, lbuf);
  gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 24, 0); gl.vertexAttribDivisor(1, 1);
  gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 3, gl.FLOAT, false, 24, 12); gl.vertexAttribDivisor(2, 1);
  gl.bindVertexArray(null);
  const edges = new Float32Array(72);
  let looks = 0;
  // the box's twelve edges, as lines between its corners
  const boxEdges = (L) => {
    const h = [0.5 * L[0], 0.5 * L[1], 0.5 * L[2]]; let o = 0;
    const put = (a, b) => { for (const v of [a, b]) { edges[o++] = v[0] * h[0]; edges[o++] = v[1] * h[1]; edges[o++] = v[2] * h[2]; } };
    for (const a of [-1, 1]) for (const b of [-1, 1]) { put([-1, a, b], [1, a, b]); put([a, -1, b], [a, 1, b]); put([a, b, -1], [a, b, 1]); }
    return edges;
  };
  return {
    setLooks(a, n) { gl.bindBuffer(gl.ARRAY_BUFFER, look); gl.bufferData(gl.ARRAY_BUFFER, a.subarray(0, 4 * n), gl.STATIC_DRAW); looks = n; },
    draw(W, H, view, proj, o) {
      const back = o.back || [0.003, 0.006, 0.011];
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, W, H);
      gl.disable(gl.BLEND);
      gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.depthMask(true);
      const g = (x) => Math.pow(Math.max(0, x), 1 / 2.2);
      gl.clearColor(g(back[0]), g(back[1]), g(back[2]), 1); gl.clearDepth(1);
      gl.clear(o.keep ? gl.DEPTH_BUFFER_BIT : gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      const fog = o.fog || [0, 1e9];
      gl.useProgram(lines);
      gl.uniformMatrix4fv(UL.uView, false, view); gl.uniformMatrix4fv(UL.uProj, false, proj);
      gl.uniform2f(UL.uViewport, W, H); gl.uniform1f(UL.uNear, o.near || 0.01);
      gl.uniform3fv(UL.uBack, back); gl.uniform2f(UL.uFog, fog[0], fog[1]);
      gl.bindVertexArray(vaoL); gl.bindBuffer(gl.ARRAY_BUFFER, lbuf);
      if (o.box) {
        gl.bufferData(gl.ARRAY_BUFFER, boxEdges(o.box), gl.DYNAMIC_DRAW);
        gl.uniform3fv(UL.uColour, o.boxColour || [0.10, 0.24, 0.36]); gl.uniform1f(UL.uWidth, 0); gl.uniform1f(UL.uMinPx, o.boxPx || 1.5);
        gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, 12);
      }
      for (const s of o.sets || []) {
        if (!(s.m > 0)) continue;
        gl.bufferData(gl.ARRAY_BUFFER, s.lines.subarray(0, 6 * s.m), gl.DYNAMIC_DRAW);
        gl.uniform3fv(UL.uColour, s.colour || [0.30, 0.52, 0.70]); gl.uniform1f(UL.uWidth, s.width || 0); gl.uniform1f(UL.uMinPx, s.px || 1.2);
        gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, s.m);
      }
      const n = Math.min(o.n || 0, looks);
      if (n > 0) {
        gl.useProgram(balls);
        gl.uniformMatrix4fv(UB.uView, false, view); gl.uniformMatrix4fv(UB.uProj, false, proj);
        gl.uniform1f(UB.uRadius, o.scale || 1); gl.uniform1f(UB.uMinPx, o.minPx || 2.0); gl.uniform2f(UB.uViewport, W, H);
        gl.uniform3fv(UB.uBack, back); gl.uniform2f(UB.uFog, fog[0], fog[1]);
        gl.bindVertexArray(vaoB); gl.bindBuffer(gl.ARRAY_BUFFER, inst);
        gl.bufferData(gl.ARRAY_BUFFER, o.pos.subarray(0, 3 * n), gl.DYNAMIC_DRAW);
        gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n);
      }
      gl.bindVertexArray(null);
      gl.disable(gl.DEPTH_TEST);
    },
  };
}
