// Real light (owner 2026-12-30: "NASA level"). The colour of the air is not painted: sunlight is followed through it. Small molecules turn blue aside far more than red (Rayleigh), haze turns all
// colours a little and mostly forward (Mie), and ozone takes some yellow and green, which is what makes the hour after sunset blue. So the day is blue, the edge of night is red, the band of air is
// thin, and the sky darkens as one climbs, all from the same few measured numbers (Hillaire 2020; the way to the sun by Schueler's form of the Chapman function, GPU Pro 3). Distances in kilometres.
// uThick: seen from far away the air is drawn 1.7 times as deep as it is, or it would be a hair; near the ground it is true.
export const TOP = 100, DEEP = 1.7;
export const LIGHT = steps => `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#endif
uniform float uThick; const float RG = 6371.; const vec3 BR = vec3(.005802, .013558, .0331), BO = vec3(.00065, .001881, .000085); const float BM = .003996, BX = .00444;
float chapman(float X, float h, float c) { float q = sqrt(1.5708 * (X + h)); if (c >= 0.) return q / ((q - 1.) * c + 1.) * exp(-h); float x0 = sqrt(max(0., 1. - c * c)) * (X + h), q0 = sqrt(1.5708 * x0); return max(0., 2. * q0 * exp(min(40., X - x0)) - q / (1. - (q - 1.) * c) * exp(-h)); }
// How much of each colour of the sun is left at a height, for a sun that stands so high (c: cosine from overhead); nothing where the earth is in the way, with the edge the sun's own width
vec3 sunlight(float alt, float c) { float r = RG + alt, low = -sqrt(max(0., 1. - RG * RG / (r * r))), open = smoothstep(low - .012, low + .004, c); if (open <= 0.) return vec3(0.); c = max(c, low); float hr = 8. * uThick, hm = 1.2 * uThick, o = 25. * uThick, ra = r / (RG + o), oz = alt < o ? 15. / sqrt(max(.004, 1. - ra * ra * (1. - c * c))) : (c < 0. ? 60. * exp(-abs(alt - o) / 30.) : 0.);
  return exp(-(BR * 8. * chapman(RG / hr, alt / hr, c) + BX * 1.2 * chapman(RG / hm, alt / hm, c) + BO * oz)) * open; }
// The light the air adds between two points of a line of sight, and how much of what lies beyond still comes through (thru)
vec3 air(vec3 o, vec3 d, float t0, float t1, vec3 sun, float lean, out vec3 thru) { vec3 sum = vec3(0.), haze = vec3(0.); float dr = 0., dm = 0., last = t0, m = dot(d, sun), hr = 8. * uThick, hm = 1.2 * uThick; thru = vec3(1.);
  for (int i = 0; i < ${steps}; i++) { float u = (float(i) + 1.) / ${steps}., t = t0 + (t1 - t0) * mix(u, 1. - (1. - u) * (1. - u), lean), dt = (t - last) / uThick; vec3 p = o + d * (last + t) * .5; last = t; float r = length(p), h = max(0., r - RG), a = exp(-h / hr) * dt, b = exp(-h / hm) * dt; dr += a * .5; dm += b * .5;
    vec3 way = exp(-(BR * dr + BX * dm)) * sunlight(h, dot(p, sun) / r); sum += way * a; haze += way * b; dr += a * .5; dm += b * .5; }
  thru = exp(-(BR * dr + BX * dm)); return sum * BR * (.0597 * (1. + m * m) + .035) + haze * BM * (.0796 * (1. - .5776) / pow(max(.02, 1.5776 - 1.52 * m), 1.5) + .02); }
// Where a line of sight passes the ball of this radius: near and far, or -1 when it misses. Worked from the closest point, so that kilometres do not drown in thousands of them
vec2 meets(vec3 o, vec3 d, float r) { float m = -dot(o, d), c = length(o + d * m); if (c > r) return vec2(-1.); float k = sqrt((r - c) * (r + c)); return vec2(m - k, m + k); }
// What an eye makes of it: bright things soften instead of burning out, and colours keep their own; a grain finer than one step of the screen hides the steps
vec3 film(vec3 c) { c = max(vec3(0.), c); c = c * (2.51 * c + .03) / (c * (2.43 * c + .59) + .14); return pow(clamp(c, 0., 1.), vec3(1. / 2.2)) + (fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))) - .5) / 255.; }
`;
