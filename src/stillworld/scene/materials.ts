import { AdditiveBlending, CanvasTexture, Color, DoubleSide, LinearFilter, ShaderMaterial, Vector2, Vector3 } from 'three';

/** A local type atlas supplies the woven character surface every plant wears. */
let atlas: CanvasTexture | undefined;
export function glyphAtlas() {
  if (atlas) return atlas;
  const canvas = document.createElement('canvas');
  canvas.width = 512; canvas.height = 48;
  const ctx = canvas.getContext('2d')!;
  ctx.font = '28px monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#fff';
  '0123456789:+·×01'.split('').forEach((char, i) => ctx.fillText(char, 16 + i * 32, 25));
  atlas = new CanvasTexture(canvas);
  atlas.minFilter = LinearFilter; atlas.magFilter = LinearFilter; atlas.generateMipmaps = false;
  return atlas;
}

const hash = /* glsl */ `float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }`;

/* ----------------------------------------------------------------
   undergrowth
   Charcoal bodies carrying gold and silver character marks. The bed is
   opaque so a few thousand overlapping leaves never need sorting.
---------------------------------------------------------------- */

/** `base` is optional: when given, the plant grades from it at the ground to
    silver/cool at the tips. */
export type GlyphPalette = { silver: string; cool: string; gold: string; night: string; base?: { silver: string; cool: string } };

const foliageVertex = /* glsl */ `
  attribute float aSway;
  attribute float aTint;
  attribute float aSeed;
  attribute float aLift;
  uniform float uTime;
  uniform float uSway;
  uniform vec3 uPointer;
  uniform float uRustle, uReach;
  varying vec2 vUv;
  varying vec3 vNormal, vView;
  varying float vSeed, vTint, vDepth, vHeight;
  void main(){
    vec3 p = position;
    float phase = dot(floor(p.xz * .8), vec2(12.9898, 78.233));
    float wind = sin(uTime * .7 + phase) * .6 + sin(uTime * 1.27 + phase * 1.7) * .4;
    p.x += wind * aSway * uSway;
    p.z += wind * aSway * uSway * .45;
    // A passing cursor is a small gust: growth near it shivers in place and
    // settles again. Tips move, roots hold, and nothing is pushed aside.
    float near = smoothstep(uReach, 0., length(p.xy - uPointer.xy));
    float give = clamp(sqrt(aSway) * 2.5, 0., 1.);
    float flutter = sin(uTime * 13. + aSeed * 1.7 + p.x * 11.) * .6 + sin(uTime * 21. + aSeed * .9 + p.y * 17.) * .4;
    float gust = near * give * uRustle;
    p.x += flutter * gust * .035;
    p.y += flutter * gust * .01;
    p.z += cos(uTime * 17. + aSeed) * gust * .03;
    vec4 mv = modelViewMatrix * vec4(p, 1.);
    vUv = uv;
    vSeed = aSeed;
    vTint = aTint;
    // Petal tips taper to zero width and carry no normal; face them forward
    // rather than letting normalize() return NaN and paint them black.
    vec3 facing = normalMatrix * normal;
    vNormal = dot(facing, facing) > 1e-12 ? normalize(facing) : vec3(0., 0., 1.);
    vView = normalize(-mv.xyz);
    vDepth = -mv.z;
    vHeight = aLift;
    gl_Position = projectionMatrix * mv;
  }
`;

const foliageFragment = /* glsl */ `
  uniform vec3 uSilver, uCool, uGold, uNight, uBaseSilver, uBaseCool;
  uniform vec2 uGrid;
  uniform float uGlow, uFog, uRoot, uDim, uWarmth, uGrade, uRise;
  varying vec2 vUv;
  varying vec3 vNormal, vView;
  varying float vSeed, vTint, vDepth, vHeight;
  ${hash}
  float noise(vec2 p){
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3. - 2. * f);
    return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x), mix(hash(i + vec2(0., 1.)), hash(i + vec2(1., 1.)), f.x), f.y);
  }
  void main(){
    // Fine fibres run the length of every blade, leaf and cushion, wavering
    // a little, instead of printed marks. They fade out when too small to see.
    float s = vUv.x * uGrid.x * 3. + noise(vec2(vUv.x * uGrid.x, vUv.y * uGrid.y * .25) + vSeed) * .9;
    float fw = fwidth(s);
    float fibre = 1. - smoothstep(0., max(fw * 1.3, .1), min(fract(s), 1. - fract(s)));
    fibre *= 1. - smoothstep(.35, .9, fw);
    float grain = noise(vec2(vUv.x * uGrid.x * 2., vUv.y * uGrid.y) + vSeed * 1.7);

    // One soft light from the upper left: lit sides glow, the far sides fall
    // into shade. Thin growth is two-sided, so face the normal to the viewer.
    vec3 n = normalize(vNormal);
    if (dot(n, normalize(vView)) < 0.) n = -n;
    float key = smoothstep(-.15, .9, dot(n, normalize(vec3(-.7, .6, .45))));
    float lit = .1 + .9 * key;
    float rim = pow(1. - abs(dot(n, normalize(vView))), 2.);

    // Gold is carried by a minority of plants rather than by height.
    float warm = clamp((smoothstep(.66, 1., vTint) * .9 + exp(-vHeight * 3.) * .3) * uWarmth, 0., 1.);
    // White at the root, rising into the plant's own colour at the tips.
    float grade = uGrade * (1. - smoothstep(.08, uRise, vHeight));
    vec3 cool = mix(uCool, uBaseCool, grade), silver = mix(uSilver, uBaseSilver, grade);
    vec3 tone = mix(mix(cool, silver, fract(vSeed * .137 + .31)), uGold, warm);

    // A wide swing from shadow to light, so each form reads as a solid.
    vec3 shadow = cool * (.34 + lit * .4);
    vec3 color = mix(shadow, tone * (lit + rim * .32 + uGlow), .45 + .55 * lit);
    color *= .9 + .2 * grain;
    color = mix(color, color * .72, fibre);
    // Warm where the light lands, cool in the shade.
    color *= mix(vec3(.78, .85, .98), vec3(1.08, 1.03, .94), key);
    // Darker where growth meets the bark or its neighbours.
    color *= mix(.6, 1., smoothstep(0., uRise * 1.6, vHeight));
    color *= uDim * mix(uRoot, 1., smoothstep(0., .42, vHeight));

    float mist = 1. - exp(-pow(vDepth * uFog, 2.));
    color = mix(color, uNight, mist * .88);
    gl_FragColor = vec4(color, 1.);
    #include <colorspace_fragment>
  }
`;

/** `rise` is the height (m) over which a graded palette reaches its tip colour. */
type FoliageOptions = { sway?: number; fog?: number; glow?: number; root?: number; wire?: number; dim?: number; warmth?: number; grid?: [number, number]; rise?: number };

export function createFoliageMaterial(palette: GlyphPalette, options: FoliageOptions = {}) {
  const grid = options.grid ?? [5, 26];
  return new ShaderMaterial({
    vertexShader: foliageVertex,
    fragmentShader: foliageFragment,
    side: DoubleSide,
    toneMapped: false,
    uniforms: {
      uAtlas: { value: glyphAtlas() },
      uTime: { value: 0 },
      uSway: { value: options.sway ?? .04 },
      uFog: { value: options.fog ?? .05 },
      uGlow: { value: options.glow ?? 0 },
      uRoot: { value: options.root ?? .3 },
      uWire: { value: options.wire ?? .16 },
      uDim: { value: options.dim ?? 1 },
      uWarmth: { value: options.warmth ?? .9 },
      uGrid: { value: new Vector2(grid[0], grid[1]) },
      uSilver: { value: new Color(palette.silver) },
      uCool: { value: new Color(palette.cool) },
      uGold: { value: new Color(palette.gold) },
      uNight: { value: new Color(palette.night) },
      uBaseSilver: { value: new Color(palette.base?.silver ?? palette.silver) },
      uBaseCool: { value: new Color(palette.base?.cool ?? palette.cool) },
      uGrade: { value: palette.base ? 1 : 0 },
      uRise: { value: options.rise ?? .95 },
      uPointer: { value: new Vector3(1e4, 1e4, 0) },
      uRustle: { value: 0 },
      uReach: { value: .7 },
    },
  });
}

/* Mist: leaves are pale sea-glass blue at the tips, dissolving into white at
   the root, and distance fades into a white haze rather than into night. */
export const SKY_HAZE = '#eef3f3';
export const leafPalette: GlyphPalette = {
  silver: '#b4ccd6', cool: '#5a8396', gold: '#e8f0f2', night: SKY_HAZE,
  base: { silver: '#ffffff', cool: '#eef3f4' },
};
/* The one warm note in the garden: the heather florets take the gold of the
   slide key's lights, so the eye has somewhere to land. */
export const bloomPalette: GlyphPalette = { silver: '#fff4cf', cool: '#d4a23a', gold: '#f2d27a', night: SKY_HAZE };
export const backdropPalette: GlyphPalette = { silver: '#dfe8eb', cool: '#c3d4da', gold: '#eef3f4', night: SKY_HAZE };

/* ----------------------------------------------------------------
   message flowers
   Silky, translucent petals with fine fanning veins.
---------------------------------------------------------------- */

const bloomVertex = /* glsl */ `
  attribute float aSeed;
  varying vec2 vUv;
  varying vec3 vNormal, vView;
  varying float vSeed, vDepth;
  void main(){
    vUv = uv; vSeed = aSeed;
    vec4 mv = modelViewMatrix * vec4(position, 1.);
    vec3 facing = normalMatrix * normal;
    vNormal = dot(facing, facing) > 1e-12 ? normalize(facing) : vec3(0., 0., 1.);
    vView = normalize(-mv.xyz);
    vDepth = -mv.z;
    gl_Position = projectionMatrix * mv;
  }
`;

/* The petal: a deeper body at the base fading to pale, translucent tips and
   rims, with fine veins fanning out like silk and light glowing through it
   from behind. uv.x runs across the petal, uv.y from base to tip. */
const bloomFragment = /* glsl */ `
  uniform vec3 uSilver, uGold, uNight;
  uniform vec2 uGrid;
  uniform float uGlow, uOpacity;
  varying vec2 vUv;
  varying vec3 vNormal, vView;
  varying float vSeed, vDepth;
  ${hash}
  float noise(vec2 p){
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3. - 2. * f);
    return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x), mix(hash(i + vec2(0., 1.)), hash(i + vec2(1., 1.)), f.x), f.y);
  }
  float lines(float s){
    float w = max(fwidth(s) * 1.2, .06);
    return 1. - smoothstep(0., w, min(fract(s), 1. - fract(s)));
  }
  void main(){
    float u = vUv.x, v = vUv.y;
    vec3 n = normalize(vNormal);
    if (dot(n, normalize(vView)) < 0.) n = -n;
    vec3 light = normalize(vec3(-.7, .6, .45));
    float facing = dot(n, light);
    float lit = .2 + .8 * smoothstep(-.35, 1., facing);
    float rim = pow(1. - abs(dot(n, normalize(vView))), 2.);

    // Veins fan from the base to the edge, wavering a little like silk.
    float drift = noise(vec2(u * 5. + vSeed, v * 2.5)) * 1.1 + sin(v * 4. + vSeed) * .25;
    float main = lines(u * uGrid.x * 2.2 + drift);
    float fine = lines(u * uGrid.x * 6.1 + drift * 1.7 + noise(vec2(u * 40., v * 3.)) * .6);
    float vein = (main * .9 + fine * .45) * mix(1., .6, v);

    // Deep at the base, the petal's own colour through the body, pale at the
    // tip and along the rims where it thins.
    float edge = smoothstep(.72, 1., abs(u * 2. - 1.));
    float thin = clamp(smoothstep(.35, 1., v) * .45 + edge * .3, 0., 1.);
    vec3 tone = mix(uGold * .42, uGold, smoothstep(0., .4, v));
    tone = mix(tone, uSilver, thin);
    vec3 color = tone * lit;
    // Veins read darker in the thick base and as bright threads near the tip.
    color = mix(color, color * .6, vein * (1. - v * .6));
    color += uSilver * vein * v * .16;
    // Light through the petal from behind, strongest where it is thinnest.
    float through = pow(clamp(-facing, 0., 1.), 1.4) * (.25 + .5 * thin);
    color += uSilver * through * .5;
    color += uSilver * rim * .22;
    color *= 1. + uGlow * .22;

    float alpha = mix(.97, .8, thin) * uOpacity;
    float mist = 1. - exp(-pow(vDepth * .031, 2.));
    color = mix(color, uNight, mist * .7);
    alpha *= 1. - mist * .72;
    if (alpha < .018) discard;
    gl_FragColor = vec4(color, alpha);
    #include <colorspace_fragment>
  }
`;

export function createBloomMaterial(silver: string, options: { grid?: [number, number]; opacity?: number; gold?: string } = {}) {
  const grid = options.grid ?? [17, 30];
  return new ShaderMaterial({
    vertexShader: bloomVertex,
    fragmentShader: bloomFragment,
    transparent: true,
    depthWrite: true,
    side: DoubleSide,
    toneMapped: false,
    uniforms: {
      uAtlas: { value: glyphAtlas() },
      uSilver: { value: new Color(silver) },
      uGold: { value: new Color(options.gold ?? '#6790a6') },
      uNight: { value: new Color(SKY_HAZE) },
      uGrid: { value: new Vector2(grid[0], grid[1]) },
      uGlow: { value: 0 },
      uOpacity: { value: options.opacity ?? 1 },
    },
  });
}

/** Gold characters drifting over a bloom's centre. */
export function createPollenMaterial() {
  return new ShaderMaterial({
    transparent: true, depthWrite: false, toneMapped: false,
    uniforms: { uAtlas: { value: glyphAtlas() }, uPixelRatio: { value: 1 }, uHeight: { value: 800 }, uGold: { value: new Color('#ffffff') }, uGlow: { value: 0 } },
    vertexShader: /* glsl */`
      attribute float aSeed;
      varying float vSeed, vDepth;
      uniform float uPixelRatio, uHeight;
      void main(){
        vSeed = aSeed;
        vec4 mv = modelViewMatrix * vec4(position, 1.);
        vDepth = -mv.z;
        gl_PointSize = clamp(.026 * uHeight / -mv.z, 1., 9.) * uPixelRatio;
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */`
      uniform sampler2D uAtlas; uniform vec3 uGold; uniform float uGlow;
      varying float vSeed, vDepth;
      void main(){
        float a = texture2D(uAtlas, vec2((vSeed + gl_PointCoord.x) / 16., 1. - gl_PointCoord.y)).a;
        float haze = exp(-pow(vDepth * .037, 2.));
        if (a < .1) discard;
        gl_FragColor = vec4(uGold * (1. + uGlow * .6), a * .85 * haze);
        #include <colorspace_fragment>
      }
    `,
  });
}

/* ----------------------------------------------------------------
   seed heads
---------------------------------------------------------------- */

export function createFilamentMaterial(edge: string) {
  return new ShaderMaterial({
    transparent: true, depthWrite: false, side: DoubleSide, toneMapped: false,
    uniforms: { uCore: { value: new Color('#7e9fad') }, uEdge: { value: new Color(edge) }, uGold: { value: new Color('#a9c3cc') }, uNight: { value: new Color(SKY_HAZE) }, uGlow: { value: 0 } },
    vertexShader: /* glsl */`
      attribute float aTint;
      varying float vTint, vDepth;
      void main(){
        vec4 mv = modelViewMatrix * vec4(position, 1.);
        vTint = aTint; vDepth = -mv.z;
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */`
      uniform vec3 uCore, uEdge, uGold, uNight; uniform float uGlow;
      varying float vTint, vDepth;
      void main(){
        // Sea-glass at the core, softening to white at the tips.
        vec3 color = mix(uCore, uGold, smoothstep(0., .6, vTint));
        color = mix(color, uEdge, smoothstep(.55, 1., vTint));
        color *= .85 + .75 * uGlow;
        float alpha = mix(.95, .4, vTint);
        float fog = 1. - exp(-pow(vDepth * .045, 2.));
        color = mix(color, uNight, fog * .8);
        gl_FragColor = vec4(color, alpha * (1. - fog * .55));
        #include <colorspace_fragment>
      }
    `,
  });
}

export function createTipMaterial(edge: string) {
  return new ShaderMaterial({
    transparent: true, depthWrite: false, blending: AdditiveBlending, toneMapped: false,
    uniforms: { uEdge: { value: new Color(edge) }, uGlow: { value: 0 }, uPixelRatio: { value: 1 }, uHeight: { value: 800 } },
    vertexShader: /* glsl */`
      uniform float uPixelRatio, uHeight, uGlow;
      varying float vDepth;
      void main(){
        vec4 mv = modelViewMatrix * vec4(position, 1.);
        vDepth = -mv.z;
        gl_PointSize = clamp(.07 * uHeight / -mv.z, 1., 12.) * uPixelRatio * (1. + uGlow * .3);
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */`
      uniform vec3 uEdge; uniform float uGlow;
      varying float vDepth;
      void main(){
        float d = length(gl_PointCoord - .5);
        float a = smoothstep(.5, .04, d);
        float fog = 1. - exp(-pow(vDepth * .045, 2.));
        gl_FragColor = vec4(uEdge, a * (.4 + .5 * uGlow) * (1. - fog * .8));
        #include <colorspace_fragment>
      }
    `,
  });
}

/* ----------------------------------------------------------------
   bark
   The garland's trunk: ridged brown plates split by dark furrows over fine
   fibres, grey lichen here and there, and ice settled on the sky-facing
   side, glinting on the raised plates.
---------------------------------------------------------------- */

export function createBarkMaterial(options: { fog?: number } = {}) {
  return new ShaderMaterial({
    toneMapped: false,
    uniforms: {
      uBark: { value: new Color('#6b4931') },
      uRidge: { value: new Color('#9a7859') },
      uDeep: { value: new Color('#20140c') },
      uLichen: { value: new Color('#8d8b80') },
      uIce: { value: new Color('#eef4f7') },
      uFrost: { value: new Color('#a9c3d0') },
      uNight: { value: new Color(SKY_HAZE) },
      uFog: { value: options.fog ?? .022 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      varying vec3 vNormal, vObjNormal, vViewPos;
      varying float vDepth;
      void main(){
        vUv = uv;
        vObjNormal = normal;
        vec4 mv = modelViewMatrix * vec4(position, 1.);
        vec3 facing = normalMatrix * normal;
        vNormal = dot(facing, facing) > 1e-12 ? normalize(facing) : vec3(0., 0., 1.);
        vViewPos = mv.xyz;
        vDepth = -mv.z;
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uBark, uRidge, uDeep, uLichen, uIce, uFrost, uNight;
      uniform float uFog;
      varying vec2 vUv;
      varying vec3 vNormal, vObjNormal, vViewPos;
      varying float vDepth;
      ${hash}
      float noise(vec2 p){
        vec2 i = floor(p), f = fract(p);
        f = f * f * (3. - 2. * f);
        return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x), mix(hash(i + vec2(0., 1.)), hash(i + vec2(1., 1.)), f.x), f.y);
      }
      // Bark relief: long ridged plates, split by furrows, over fine fibres.
      float relief(vec2 uv){
        vec2 g = vec2(uv.x * 46., uv.y * 15.);
        float plates = 1. - abs(noise(g + noise(g * .5) * 1.6) * 2. - 1.);
        float furrow = smoothstep(.15, .55, plates);
        float fibre = noise(vec2(uv.x * 260., uv.y * 120.));
        float knots = smoothstep(.72, .95, noise(vec2(uv.x * 9., uv.y * 4.)));
        return furrow * .7 + fibre * .2 + knots * .25;
      }
      // Screen-space bump: tilt the normal by the slope of the relief.
      vec3 bumped(vec3 n, float h, float amount){
        vec3 dx = dFdx(vViewPos), dy = dFdy(vViewPos);
        vec3 r1 = cross(dy, n), r2 = cross(n, dx);
        float det = dot(dx, r1);
        vec3 grad = sign(det) * (dFdx(h) * r1 + dFdy(h) * r2);
        return normalize(abs(det) * n - amount * grad);
      }
      void main(){
        float h = relief(vUv);
        vec3 n = bumped(normalize(vNormal), h, .9);
        vec3 light = normalize(vec3(-.7, .6, .45));
        float diffuse = max(dot(n, light), 0.);
        float lit = .16 + .84 * smoothstep(-.1, .9, dot(n, light));

        // Dark in the furrows, warm on the plates, pale on the highest ridges.
        vec3 color = mix(uDeep, uBark, smoothstep(.2, .55, h));
        color = mix(color, uRidge, smoothstep(.62, .92, h) * .7);
        // Grey lichen in scattered patches.
        float lichen = smoothstep(.6, .8, noise(vec2(vUv.x * 30., vUv.y * 7.) + 11.));
        color = mix(color, uLichen, lichen * smoothstep(.35, .6, h) * .55);
        color *= lit;
        color *= mix(vec3(.8, .86, .98), vec3(1.08, 1.02, .93), smoothstep(-.1, .9, dot(n, light)));

        // Ice settles on the sky-facing side, thickest on the raised plates,
        // and catches the light in tiny glints.
        float sky = smoothstep(-.1, .85, normalize(vObjNormal).y);
        float frost = sky * smoothstep(.35, .8, h) * (.6 + .4 * noise(vec2(vUv.x * 120., vUv.y * 40.)));
        color = mix(color, mix(uFrost, uIce, diffuse), clamp(frost, 0., .92));
        float glint = step(.992, hash(floor(vec2(vUv.x * 1400., vUv.y * 260.)))) * frost;
        color += uIce * glint * (.4 + .6 * diffuse);

        float rim = pow(1. - abs(dot(n, normalize(-vViewPos))), 2.5);
        color += uIce * rim * .14;

        float mist = 1. - exp(-pow(vDepth * uFog, 2.));
        color = mix(color, uNight, mist * .88);
        gl_FragColor = vec4(color, 1.);
        #include <colorspace_fragment>
      }
    `,
  });
}

/* ----------------------------------------------------------------
   drifting pollen
   A few soft golden specks rising slowly through the air in front of the
   garland, swaying as they go, and wrapping round when they leave the frame.
---------------------------------------------------------------- */

export function createDriftMaterial() {
  return new ShaderMaterial({
    transparent: true, depthWrite: false, toneMapped: false,
    uniforms: { uTime: { value: 0 }, uPixelRatio: { value: 1 }, uColor: { value: new Color('#c99a32') } },
    vertexShader: /* glsl */ `
      attribute float aSeed;
      uniform float uTime, uPixelRatio;
      varying float vFade;
      void main(){
        vec3 p = position;
        // Rise through a 5.6 m tall band and wrap, each speck at its own pace.
        float speed = .05 + fract(aSeed * 7.13) * .07;
        p.y = mod(p.y + 2.8 + uTime * speed, 5.6) - 2.8;
        p.x += sin(uTime * (.2 + fract(aSeed * 3.7) * .25) + aSeed * 6.28) * .18;
        p.z += cos(uTime * .17 + aSeed * 4.1) * .1;
        vFade = smoothstep(2.8, 2.2, abs(p.y));
        vec4 mv = modelViewMatrix * vec4(p, 1.);
        gl_PointSize = (2.5 + fract(aSeed * 13.1) * 3.) * uPixelRatio;
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor;
      varying float vFade;
      void main(){
        float d = length(gl_PointCoord - .5);
        float a = smoothstep(.5, .12, d) * .9 * vFade;
        if (a < .01) discard;
        gl_FragColor = vec4(mix(vec3(1., .97, .88), uColor, smoothstep(.0, .45, d)), a);
        #include <colorspace_fragment>
      }
    `,
  });
}
