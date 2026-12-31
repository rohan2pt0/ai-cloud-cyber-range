// An eye as it is made (owner 2026-12-30: "the human figures could be made more realistic looking and feeling too"). In the maker's picture an iris is forty dots wide with a window painted into it, and turning
// it brown turned the white brown too, so everyone looked at you with two dark holes. Here it is drawn from its parts: a white that is never white (warm, veined toward the corners, in the shade of the lid),
// an iris of fibres around a pupil, lighter where the light leaves it, and the dark ring where it meets the white, which softens with age. Both eyes share one place in the picture.
export const EYE = { at: [0.2626, 0.932], iris: 0.0165, pupil: 0.36 };
// brown: the irises of home; else each keeps the colour it has, read from below the pupil, where nothing is painted. h3 and grain are the page's own
// to: where on the eye, in irises from the middle, up is minus; own: the colour of this iris; noise: the page's own grain. Leaves the finished colour in seen_
export const parts = (own, noise = "grain") => `float r = length(to), a = atan(to.y, to.x), px = fwidth(r) + .02;
      float veins = smoothstep(.62, .74, ${noise}(vec3(to * 1.7 + 9., 1.))) * smoothstep(1.5, 2.6, abs(to.x)); vec3 white = mix(vec3(.66, .60, .56), vec3(.50, .27, .22), smoothstep(1.7, 3.2, r) * .8); white = mix(white, white * vec3(1., .62, .56), veins * .5);
      float fibre = ${noise}(vec3(cos(a) * 9., sin(a) * 9., r * 1.1)) * .6 + ${noise}(vec3(cos(a) * 23., sin(a) * 23., r * 2.)) * .4; ${own}
      vec3 iris = own * (.45 + 1.15 * fibre) * mix(1.55, .8, smoothstep(.38, .95, r)) * (1. + .55 * clamp(to.y, -.5, 1.)); iris *= 1. - .78 * smoothstep(.76, 1.02, r); iris = mix(vec3(.004), iris, smoothstep(${EYE.pupil} - px, ${EYE.pupil} + px, r));
      vec3 seen_ = mix(iris, white, smoothstep(1. - px, 1.06 + px, r)) * mix(.42, 1., smoothstep(-1.55, -.35, to.y)) * 1.12;`;
export const BROWN = "vec3 own = vec3(.090, .040, .019);";
export const eye = brown => `if (eye > .5) { vec2 to = (vMapUv - vec2(${EYE.at})) / ${EYE.iris}; ${parts(brown ? BROWN : `vec3 own = texture2D(map, vec2(${EYE.at[0]}, ${EYE.at[1] + EYE.iris * 0.66}), 1.5).rgb * 1.25; own = mix(own, vec3(dot(own, vec3(.333))), .22);`)} diffuseColor.rgb = seen_; }`;
// The clear dome over the iris: it stands a little out of the ball, so it catches the window and the lamp when the white does not. Outward is found on the screen itself, for either eye
export const dome = `if (vMapUv.y > .835 && vMapUv.x > .19 && vMapUv.x < .37) { vec2 to = (vMapUv - vec2(${EYE.at})) / ${EYE.iris}, out_ = vec2(dot(to, dFdx(to)), dot(to, dFdy(to))); float r = length(to); normal = normalize(normal + vec3(out_ / max(length(out_), 1e-6), 0.) * min(r, 1.15) * .42 * smoothstep(1.5, 1.05, r)); }`;
// Skin is not one colour: blood shows at the cheeks, the nose and the ears, the brow is yellower, the jaw greyer; and it is moist down the middle and dry at the sides. at: where on the head, in metres from its own middle
export const blood = `float mid = abs(vMapUv.x - .5), rosy = exp(-pow((mid - .115) / .060, 2.) - pow((vMapUv.y - .355) / .050, 2.)) + .9 * exp(-pow(mid / .030, 2.) - pow((vMapUv.y - .345) / .030, 2.)) + .8 * smoothstep(.215, .235, mid) * smoothstep(.29, .31, mid + .055) * step(mid, .30) * step(.28, vMapUv.y) * step(vMapUv.y, .42), mottle = grain(vPore * PORE * .9) * .6 + grain(vPore * PORE * 2.3) * .4 - .5, brow_ = exp(-pow(mid / .16, 4.) - pow((vMapUv.y - .17) / .055, 2.));
      diffuseColor.rgb *= mix(vec3(1.), vec3(1.05, .86, .84), flesh * clamp(rosy * .75 + mottle * .55, -.4, 1.)) * mix(vec3(1.), vec3(1.01, 1.0, .93), flesh * brow_);`;
export const moist = "roughnessFactor -= flesh * .13 * clamp(exp(-pow(mid / .045, 2.)) * smoothstep(.10, .14, vMapUv.y) * smoothstep(.44, .40, vMapUv.y) + brow_ * .5, 0., 1.);";
// Hair on its own cards that was photographed under another light than the hair painted on the head: what brings the two together
export const HAIR = { w10: [0.66, 0.62, 0.57], w2: [0.80, 0.76, 0.70] };
// Lashes are a few thin hairs on a card before the eye. Cut hard, like hair, they fell apart into black specks on the white; each now covers as much of its dot as it really does, and is densest at the lid. m: MARKS.eye
export const lashes = (m, soft) => `vec3 lid_ = vPore - vec3(0., ${m[1]}, ${m[2]}); vec4 thin_ = texture2D(map, vMapUv, .8); if ((dot(thin_.rgb, vec3(.333)) < .012 || abs(lid_.y + .001) < .0075) && abs(abs(lid_.x) - ${m[0]}) < .024 && abs(lid_.y) < .017 && lid_.z > -.012 && lid_.z < .034) { ${soft ? "diffuseColor.a = clamp(thin_.a * .95, 0., .9); diffuseColor.rgb = vec3(.012, .009, .008); if (diffuseColor.a < .03) discard;" : "discard;"} } else {
      #include <alphatest_fragment>
      }`;
// The skin as sharp as it was photographed, in the middle of the head only (depth.py, BOX), and the shade that lies in a face: deep red-brown in the folds, for the light that gets there came through skin
export const BOX = [0.30, 0.10, 0.70, 0.48];
export const near = `vec2 fb = (vMapUv - vec2(${BOX[0]}, ${BOX[1]})) / vec2(${(BOX[2] - BOX[0]).toFixed(2)}, ${(BOX[3] - BOX[1]).toFixed(2)}); vec2 fe = smoothstep(vec2(0.), vec2(.06), fb) * smoothstep(vec2(0.), vec2(.06), 1. - fb); float inFace = fe.x * fe.y;`;
export const sharpSkin = `${near} diffuseColor.rgb = mix(diffuseColor.rgb, texture2D(uFace, clamp(fb, 0., 1.)).rgb, inFace);`;
export const lain = `float ao_ = texture2D(aoMap, vAoMapUv).r; diffuseColor.rgb *= mix(vec3(1.), pow(vec3(clamp(ao_, .02, 1.)), vec3(.38, .62, .72)), flesh);`;
export const shadeOf = `{ float ambientOcclusion = mix(texture2D(aoMap, vAoMapUv).r, 1., max(eye, mouth * .4)); reflectedLight.indirectDiffuse *= ambientOcclusion; reflectedLight.indirectSpecular *= ambientOcclusion * ambientOcclusion; reflectedLight.directSpecular *= mix(1., smoothstep(.15, .7, ambientOcclusion), .8);
      #if defined( USE_SHEEN )
      sheenSpecularIndirect *= ambientOcclusion;
      #endif
      }`;
// Where the left hand is in the body's picture (depth.py, HAND): all the women share one place, all the men another
export const HAND = { w: [0, 0, 0.2, 0.26], m: [0, 0.81, 0.25, 1] };
export const handSkin = b => `vec2 hb = vec2(min(vMapUv.x, 1. - vMapUv.x), vMapUv.y); hb = (hb - vec2(${b[0].toFixed(2)}, ${b[1].toFixed(2)})) / vec2(${(b[2] - b[0]).toFixed(2)}, ${(b[3] - b[1]).toFixed(2)}); float inHand = step(0., hb.y) * step(hb.y, 1.) * step(hb.x, 1.); diffuseColor.rgb = mix(diffuseColor.rgb, texture2D(uFace, hb).rgb, inHand); vec3 handN = texture2D(uFaceN, hb).xyz; if (vMapUv.x > .5) handN.x = 1. - handN.x;`;
