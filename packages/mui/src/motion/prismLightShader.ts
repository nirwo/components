// Copied from packages/react/src/motion/prismLightShader.ts by tools/build-mui.mjs. Edit the React file, then run the tool.
/** The most bands the fan can hold. Has to match `cols` in the shader. */
export const MAX_BANDS = 8;

export const VERTEX_SHADER = `#version 300 es
in vec2 corner;
void main() { gl_Position = vec4(corner, 0.0, 1.0); }`;

/**
 * The picture behind Refraction. `light()` paints a flat scene in page pixels: a beam arrives, crosses the glass
 * and leaves as a spectrum that settles into the bands. The glass itself is a ray-marched
 * prism that looks at that flat scene through its own refraction, once per colour channel.
 */
export const FRAGMENT_SHADER = `#version 300 es
precision highp float;

uniform vec2 size;       // canvas, in CSS pixels
uniform float ratio;     // device pixels per CSS pixel
uniform vec2 centre;     // of the prism
uniform float radius;    // prism centre to apex
uniform vec3 rows;       // the bands: left edge, top, height
uniform float count;     // how many bands, up to 8
uniform vec2 source;     // unit vector from the glass towards the light
uniform vec2 turn;       // yaw and pitch of the glass
uniform float exitShift; // how far the light leaves above or below the middle
uniform float time;
uniform float intro;     // 0 to 1: the beam arrives, then the fan opens
uniform float pulse;     // where along the fan a wave of light is; outside 0 to 1 when there is none
uniform float focus;     // the row under the pointer, or -1
uniform float isDark;
uniform vec3 ground;
uniform vec3 cols[8];
uniform vec3 spec[3];

out vec4 painted;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
vec3 spectrum(float v) {
  v = clamp(v, 0.0, 1.0) * 2.0;
  return v < 1.0 ? mix(spec[0], spec[1], v) : mix(spec[1], spec[2], v - 1.0);
}

float faceX() { return radius * 0.577 * cos(turn.x); }

vec3 light(vec2 p) {
  vec3 c = ground;
  vec3 beamColour = mix(spec[1], vec3(1.0), isDark * 0.55);
  vec2 entry = centre - vec2(faceX(), 0.0);
  vec2 leave = centre + vec2(faceX(), exitShift);
  float arrive = smoothstep(0.0, 0.3, intro);
  float unfold = smoothstep(0.3, 1.0, intro);

  // The beam on its way in.
  vec2 q = p - entry;
  float along = dot(q, source);
  float across = abs(q.x * source.y - q.y * source.x);
  float reach = radius * 2.5;
  if (along > -1.0 && along > reach * (1.0 - arrive)) {
    float fade = pow(1.0 - clamp(along / reach, 0.0, 1.0), 1.4);
    float packet = pow(0.5 + 0.5 * sin((along + time * 240.0) * 0.045), 6.0);
    float core = 1.0 - smoothstep(1.3, 2.6, across);
    float halo = exp(-across / 11.0) * (0.16 + 0.3 * packet);
    c = mix(c, beamColour, fade * clamp(core * (0.75 + 0.25 * packet) + halo, 0.0, 1.0));
  }

  float exitHalf = radius * 0.11;

  // Through the glass, already spreading.
  if (p.x > entry.x && p.x <= leave.x + 1.0) {
    float t = (p.x - entry.x) / (leave.x - entry.x);
    float middle = mix(entry.y, leave.y, t);
    float reachY = mix(2.0, exitHalf, t);
    float v = (p.y - middle) / reachY;
    float inside = 1.0 - smoothstep(0.75, 1.05, abs(v));
    c = mix(c, mix(beamColour, spectrum(v * 0.5 + 0.5), smoothstep(0.1, 0.9, t)), inside * 0.9 * step(0.28, intro));
  }

  // The fan: a spectrum that settles into the bands, as ribbons that ease onto their rows.
  if (p.x > leave.x && p.x <= rows.x + 2.0) {
    float t = clamp((p.x - leave.x) / (rows.x - leave.x), 0.0, 1.0);
    float ease = t * t * (3.0 - 2.0 * t);
    float loose = t * (1.0 - t) * 4.0;
    float top = mix(leave.y - exitHalf, rows.y, ease);
    float bottom = mix(leave.y + exitHalf, rows.y + rows.z, ease);
    float span = bottom - top;
    float y = p.y + loose * (sin(t * 5.0 - time * 0.9) * 7.0 + sin(t * 11.0 + time * 0.6) * 2.5);
    float v = (y - top) / span;
    float front = unfold * 1.15;
    float shown = 1.0 - smoothstep(front - 0.12, front, t);

    float outside = max(top - y, y - bottom);
    vec3 glow = spectrum(v);
    c = mix(c, glow, exp(-max(outside, 0.0) / (10.0 + 46.0 * t)) * step(0.0, outside) * 0.2 * shown * (1.0 - t) * (1.0 - t));

    if (v > -0.02 && v < 1.02) {
      float place = clamp(v, 0.0, 0.9999) * count;
      int index = int(place);
      float within = fract(place);
      float edge = count / span * 0.75;
      vec3 band = cols[index];
      if (index > 0) band = mix(cols[index - 1], band, smoothstep(-edge, edge, within));
      if (index < int(count) - 1) band = mix(band, cols[index + 1], smoothstep(1.0 - edge, 1.0 + edge, within));

      float settled = smoothstep(0.04, 0.62, t + (noise(vec2(place * 0.7, time * 0.25)) - 0.5) * 0.12 * loose);
      vec3 colour = mix(glow, band, settled);

      float free = 1.0 - smoothstep(0.72, 1.0, t);
      float streak = noise(vec2(t * 7.0 - time * 0.85, place * 5.0)) * noise(vec2(t * 19.0 - time * 1.9, place * 13.0));
      // Dark bands on a dark page would turn to smoke, so they catch less of it.
      float catches = mix(1.0, 0.25 + 0.75 * dot(band, vec3(0.3, 0.6, 0.1)), isDark);
      colour += (streak * 1.5 - 0.3) * free * catches * mix(0.16, 0.26, isDark);
      // Folds in the ribbons catch the light.
      colour += sin(within * 3.1416) * loose * 0.05 - (1.0 - smoothstep(0.0, 0.16, within)) * loose * 0.05 * step(1.0, place);
      float wave = exp(-pow((t - pulse) * 9.0, 2.0));
      colour = mix(colour, vec3(1.0), wave * 0.55 * free);
      if (focus >= 0.0) colour = mix(colour, ground, (1.0 - step(abs(float(index) - focus), 0.5)) * 0.55 * free * smoothstep(0.1, 0.5, t));

      float cover = smoothstep(0.0, 1.2 / span, v) * (1.0 - smoothstep(1.0 - 1.2 / span, 1.0, v));
      c = mix(c, clamp(colour, 0.0, 1.0), cover * shown);
    }
  }
  return c;
}

mat3 pose() {
  float a = turn.x, b = turn.y;
  mat3 yaw = mat3(cos(a), 0, -sin(a), 0, 1, 0, sin(a), 0, cos(a));
  mat3 pitch = mat3(1, 0, 0, 0, cos(b), sin(b), 0, -sin(b), cos(b));
  return pitch * yaw;
}
/** A triangular prism with softened edges, in units of its radius. */
float shape(vec3 p) {
  const float soft = 0.05;
  vec3 q = abs(p);
  vec2 d = vec2(max(q.x * 0.866025 + p.y * 0.5, -p.y) - (0.5 - soft), q.z - (0.42 - soft));
  return min(max(d.x, d.y), 0.0) + length(max(d, 0.0)) - soft;
}
vec3 normalAt(vec3 p) {
  vec2 e = vec2(0.004, 0.0);
  return normalize(vec3(
    shape(p + e.xyy) - shape(p - e.xyy),
    shape(p + e.yxy) - shape(p - e.yxy),
    shape(p + e.yyx) - shape(p - e.yyx)));
}

void main() {
  vec2 p = vec2(gl_FragCoord.x, size.y * ratio - gl_FragCoord.y) / ratio;
  vec3 c = light(p);

  vec2 local = (p - centre) / radius;
  if (dot(local, local) < 1.5) {
    mat3 toModel = transpose(pose());
    vec3 eye = toModel * vec3(local.x, -local.y, 2.0);
    vec3 look = toModel * vec3(0.0, 0.0, -1.0);
    float s = 0.7, nearest = 1.0;
    bool isHit = false;
    for (int i = 0; i < 48; i++) {
      float d = shape(eye + look * s);
      nearest = min(nearest, d);
      if (d < 0.001) { isHit = true; break; }
      s += d;
      if (s > 3.4) break;
    }
    float cover = isHit ? 1.0 : 1.0 - smoothstep(0.0, 1.4 / radius, nearest);
    if (cover > 0.0) {
      vec3 at = eye + look * s;
      vec3 n = normalAt(at);
      vec3 bent = refract(look, n, 1.0 / 1.42);
      float through = 0.03;
      for (int i = 0; i < 32; i++) {
        float d = -shape(at + bent * through);
        if (d < 0.001) break;
        through += max(d, 0.004);
      }
      vec3 far = at + bent * through;
      vec3 m = normalAt(far);
      vec3 toView = pose() * (far - at);
      vec3 nView = pose() * n;
      vec3 mView = pose() * m;
      vec2 shift = vec2(toView.x, -toView.y) + vec2(mView.x, -mView.y) * 0.13;
      vec3 seen = vec3(
        light(p + shift * radius * 0.92).r,
        light(p + shift * radius).g,
        light(p + shift * radius * 1.08).b);

      float rim = pow(1.0 - clamp(abs(nView.z), 0.0, 1.0), 2.2);
      vec3 sheen = spectrum(0.5 + 0.5 * sin(mView.x * 2.4 + nView.y * 2.0 + turn.x * 3.0));
      vec3 glass = mix(seen, mix(spec[1], sheen, 0.6), mix(0.1, 0.13, isDark) + 0.1 * abs(mView.x));
      glass = mix(glass, sheen, rim * mix(0.42, 0.5, isDark));
      // One light from above, as on the rest of the kit.
      vec3 bounce = reflect(vec3(0.0, 0.0, -1.0), nView);
      float shine = pow(max(dot(bounce, normalize(vec3(-0.45, 0.8, 0.45))), 0.0), 22.0);
      glass += shine * 0.75;
      vec4 facets = vec4(abs(n.z), max(-n.y, 0.0), max(dot(n, vec3(0.866, 0.5, 0)), 0.0), max(dot(n, vec3(-0.866, 0.5, 0)), 0.0));
      float flatness = max(max(facets.x, facets.y), max(facets.z, facets.w));
      float bevel = 1.0 - smoothstep(0.93, 0.998, flatness);
      glass = mix(glass, vec3(1.0), bevel * mix(0.6, 0.55, isDark) * (0.35 + 0.65 * clamp(nView.y + 0.4, 0.0, 1.0)));
      glass = mix(glass, spec[1] * 0.6, bevel * (1.0 - isDark) * 0.35 * clamp(0.5 - nView.y, 0.0, 1.0));
      // The moment the light lands.
      float flash = exp(-pow((intro - 0.32) * 12.0, 2.0));
      glass = mix(glass, vec3(1.0), flash * 0.5);
      c = mix(c, clamp(glass, 0.0, 1.0), cover);
    }
  }
  painted = vec4(c, 1.0);
}`;
