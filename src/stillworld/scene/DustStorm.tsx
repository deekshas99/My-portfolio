import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { BufferGeometry, Float32BufferAttribute, ShaderMaterial, Vector2 } from 'three';
import { makeRandom } from './plants';

/* A dust storm gathered in the middle of the page: a lumpy, slightly tall
   body of grains behind the heading, turning on a tilted axis (inner layers
   faster than the skin), breathing, with gusts rolling round it and plumes
   torn off its surface. One light from the upper left gives it a bright
   edge and a shadowed side. The cursor blows an eddy through it.
   Everything is worked out in the vertex shader from each grain's seed. */

const vertex = /* glsl */ `
  attribute vec4 aSeed;
  uniform float uTime, uSpan, uPixelRatio, uGust, uArrive;
  uniform vec2 uPointer, uLook;
  varying vec3 vColor;
  varying float vAlpha, vSeed;

  vec2 swirl(vec2 p, float t){
    vec2 v = vec2(cos(p.y * 1.7 + t * .9), cos(p.x * 1.5 - t * .8));
    v += .55 * vec2(cos(p.y * 3.9 - t * 1.4 + p.x), cos(p.x * 3.5 + t * 1.2 - p.y));
    v += .28 * vec2(cos(p.y * 8.3 + t * 2.1 + p.x * 2.), cos(p.x * 7.7 - t * 1.9));
    return v;
  }
  vec3 turnY(vec3 v, float a){ float c = cos(a), s = sin(a); return vec3(c * v.x + s * v.z, v.y, -s * v.x + c * v.z); }
  vec3 turnX(vec3 v, float a){ float c = cos(a), s = sin(a); return vec3(v.x, c * v.y - s * v.z, s * v.y + c * v.z); }
  vec3 turnZ(vec3 v, float a){ float c = cos(a), s = sin(a); return vec3(c * v.x - s * v.y, s * v.x + c * v.y, v.z); }
  float pulse(float a, float at, float w){
    float d = mod(a - at + 3.14159, 6.28318) - 3.14159;
    return exp(-d * d / (w * w));
  }
  void main(){
    float depthIn = aSeed.x, kind = aSeed.w, fringe = aSeed.z;
    // A point on a sphere, from two seeds.
    float lat = fract(kind * 7.13) * 2. - 1., lon = aSeed.y * 6.2832;
    vec3 dir = vec3(sqrt(1. - lat * lat) * cos(lon), lat, sqrt(1. - lat * lat) * sin(lon));
    // Grains sit mostly toward the skin, thinning into the core.
    float r01 = .22 + .78 * pow(depthIn, .42);
    bool loose = fringe > 1.85;
    r01 *= loose ? 1. + (fringe - 1.85) * .45 : 1.;

    // Inner layers spin faster, so the body shears and folds as it turns.
    float spin = uTime * mix(.62, .2, r01) + lat * 1.2 * sin(uTime * .21);
    vec3 d = turnY(dir, spin + .35 * sin(uTime * .3 + lat * 3.));
    // Gusts roll round the body and swell it where they pass.
    float az = atan(d.z, d.x);
    float gust = pulse(az, uTime * .55, .55) + .6 * pulse(az, -uTime * .41 + 2.4, .4);
    float lump = 1. + .13 * sin(lon * 3. + lat * 4. + uTime * .45) * sin(lat * 5. - uTime * .3) + .09 * gust;
    float breathe = 1. + .035 * sin(uTime * .9) + .02 * sin(uTime * 2.3 + lat * 6.);
    vec3 p3 = d * r01 * lump * breathe;
    p3 = turnZ(turnX(p3, .38), .22) * vec3(1.45, 1.72, 1.45);
    p3 *= 1. + uArrive * 2.6;

    // Plumes: grains torn off the surface and blown up and away.
    float torn = step(.92, fract(kind * 13.7));
    float life = fract(aSeed.y * 7. + uTime * (.09 + .08 * fract(kind * 31.)));
    vec3 outward = normalize(p3 + vec3(1e-4));
    p3 += torn * (outward * life * 1.1 + vec3(.55, .45, 0.) * life * life) * (1. + gust * .5);

    vec2 p = p3.xy + vec2(0., .05);
    p += swirl(p, uTime) * (.035 + .05 * r01 + .07 * gust + .18 * torn * life);

    // The cursor blows grains aside and spins them into an eddy.
    vec2 off = p - uPointer;
    float near = exp(-dot(off, off) * 1.9);
    p += normalize(off + vec2(1e-4)) * near * (.12 + .45 * uGust);
    p += vec2(-off.y, off.x) * near * uGust * 1.2;
    p += uLook * p3.z * .16;

    float persp = 1. + p3.z * .09;
    p *= persp;
    gl_Position = vec4(p / (vec2(uSpan, 1.) * 2.4), clamp(-p3.z * .2, -.95, .95), 1.);

    // One light from the upper left: a bright rim on that side, shade behind.
    float lit = dot(outward, normalize(vec3(-.62, .55, .56)));
    float light = clamp(.42 + .62 * lit * smoothstep(.1, .65, r01) + p3.z * .06 + gust * .06, 0., 1.);
    vec3 shade = vec3(.11, .115, .13), mid = vec3(.4, .43, .46), pale = vec3(.88, .89, .88);
    vColor = mix(shade, mid, smoothstep(.12, .55, light));
    vColor = mix(vColor, pale, smoothstep(.62, .98, light));
    float gold = step(.996 - .02 * min(gust, 1.), fract(kind * 93.7));
    vColor = mix(vColor, vec3(.8, .6, .2), gold * .85);
    vColor *= .93 + .14 * fract(kind * 57.1);

    // Thinner through the heading, softer at the loose fringe.
    vec2 w = (p - vec2(0., .28)) / vec2(2.5, .62);
    float clear = 1. - .72 * exp(-dot(w, w) * 1.8);
    vAlpha = clear * (loose ? .5 : .97) * mix(1., (1. - life) * .9, torn) * (1. - uArrive * .75);
    vSeed = fract(kind * 211.7 + aSeed.x * 13.);
    gl_PointSize = (.72 + .42 * fract(kind * 41.3) + gold * .5) * persp * max(uPixelRatio, 1.);
  }
`;

const fragment = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha, vSeed;
  void main(){
    // Grains are solid and thin out by dropping away, which keeps them crisp.
    if (vAlpha <= vSeed) discard;
    vec2 d = gl_PointCoord - .5;
    if (dot(d, d) > .3) discard;
    gl_FragColor = vec4(vColor, 1.);
  }
`;

export default function DustStorm({ paused, reduced }: { paused: boolean; reduced: boolean }) {
  const mobile = useThree(state => state.size.width < 650);
  const cursor = useRef({ x: 0, y: 0, moved: 0, live: false });

  const geometry = useMemo(() => {
    const r = makeRandom(20261202), count = mobile ? 140000 : 460000;
    const seed = new Float32Array(count * 4);
    for (let i = 0; i < count; i++) {
      // z: above 1.85 marks a loose grain drifting beyond the body's skin.
      seed.set([r(), r(), r() < .06 ? 1.85 + r() * 1.4 : r(), r()], i * 4);
    }
    const g = new BufferGeometry();
    g.setAttribute('position', new Float32BufferAttribute(new Float32Array(count * 3), 3));
    g.setAttribute('aSeed', new Float32BufferAttribute(seed, 4));
    return g;
  }, [mobile]);

  const material = useMemo(() => new ShaderMaterial({
    toneMapped: false, vertexShader: vertex, fragmentShader: fragment,
    uniforms: {
      uTime: { value: 30 }, uSpan: { value: 1.6 }, uPixelRatio: { value: 1 }, uGust: { value: 0 }, uArrive: { value: 1 },
      uPointer: { value: new Vector2(99, 99) }, uLook: { value: new Vector2() },
    },
  }), []);
  useEffect(() => () => geometry.dispose(), [geometry]);
  useEffect(() => () => material.dispose(), [material]);

  useEffect(() => {
    const move = (e: PointerEvent) => {
      const x = (e.clientX / window.innerWidth) * 2 - 1, y = 1 - (e.clientY / window.innerHeight) * 2;
      const c = cursor.current;
      if (c.live) c.moved += Math.hypot(x - c.x, y - c.y);
      c.x = x; c.y = y; c.live = true;
    };
    window.addEventListener('pointermove', move);
    return () => window.removeEventListener('pointermove', move);
  }, []);

  useFrame(({ size, gl }, delta) => {
    const u = material.uniforms, dt = Math.min(delta, .05), c = cursor.current;
    const aspect = size.width / size.height;
    // Narrow screens keep the body round rather than squashed.
    const span = aspect < 1 ? 1 : Math.max(aspect, 1.6);
    u.uSpan.value = span;
    u.uPixelRatio.value = gl.getPixelRatio();
    const still = paused || reduced;
    if (reduced) u.uArrive.value = 0;
    else if (!paused) u.uArrive.value *= Math.exp(-dt * 1.9);
    if (c.live && !still) {
      u.uPointer.value.set(c.x * span * 2.4, c.y * 2.4);
      u.uLook.value.lerp(new Vector2(c.x, c.y), 1 - Math.exp(-dt * 2.5));
    }
    u.uGust.value = (still ? 0 : Math.min(1, u.uGust.value + c.moved * .8)) * Math.exp(-dt * 1.3);
    c.moved = 0;
    if (!still) u.uTime.value += dt;
  });

  return <points frustumCulled={false} geometry={geometry} material={material} />;
}
