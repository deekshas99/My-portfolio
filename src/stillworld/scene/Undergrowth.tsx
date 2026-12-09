import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { BufferGeometry, Float32BufferAttribute, Group, MathUtils, Matrix4, PerspectiveCamera, Plane, Ray, Raycaster, Vector3 } from 'three';
import { buildGarland, buildTrunk, GARLAND_HALF_HEIGHT, GARLAND_HALF_WIDTH } from './plants';
import { bloomPalette, createBarkMaterial, createDriftMaterial, createFoliageMaterial, leafPalette } from './materials';

type UndergrowthProps = { mobile: boolean; paused: boolean; reduced: boolean };

/** How far in front of the camera the garland hangs: behind the message
    flowers (the farthest stands about 13 m out), so they read in front of it. */
const DISTANCE = 15;
/** How far round the cursor the growth rustles (garland metres). */
const REACH = .7;

const ahead = new Vector3();
const raycaster = new Raycaster();
const toLocal = new Matrix4();
const localRay = new Ray();
const facePlane = new Plane(new Vector3(0, 0, 1), 0);
const hit = new Vector3();

export default function Undergrowth({ mobile, paused, reduced }: UndergrowthProps) {
  const time = useRef(0);
  const frame = useRef<Group>(null!);
  // Where the cursor is on the garland, and how much of a gust it is making.
  const breeze = useRef({ at: new Vector3(1e4, 1e4, 0), energy: 0, last: '' });
  const geometry = useMemo(() => ({ ...buildGarland(mobile), trunk: buildTrunk(mobile) }), [mobile]);
  const materials = useMemo(() => ({
    foliage: createFoliageMaterial(leafPalette, { fog: .022, sway: .04, root: .95, glow: .12, grid: [9, 52], wire: .19, dim: 1.02, warmth: 1.7, rise: .15 }),
    blooms: createFoliageMaterial(bloomPalette, { fog: .022, sway: .045, glow: .53, root: .86, grid: [4, 9], wire: .25, warmth: 3 }),
  }), []);
  const bark = useMemo(() => createBarkMaterial({ fog: .022 }), []);
  // Pollen drifting through the frame: a scattering of specks over the whole view.
  const pollen = useMemo(() => {
    const count = mobile ? 60 : 150, position: number[] = [], seed: number[] = [];
    for (let i = 0; i < count; i++) {
      const s = Math.sin(i * 91.7) * 43758.5453;
      const r1 = s - Math.floor(s), r2 = (s * 1.7) % 1, r3 = (s * 2.3) % 1;
      position.push((r1 * 2 - 1) * 6, (Math.abs(r2) * 2 - 1) * 2.8, (Math.abs(r3) * 2 - 1) * .8 + .6);
      seed.push(i * .618 % 1);
    }
    const geometry = new BufferGeometry();
    geometry.setAttribute('position', new Float32BufferAttribute(position, 3));
    geometry.setAttribute('aSeed', new Float32BufferAttribute(seed, 1));
    return { geometry, material: createDriftMaterial() };
  }, [mobile]);
  useEffect(() => () => { pollen.geometry.dispose(); pollen.material.dispose(); }, [pollen]);

  useEffect(() => () => {
    Object.values(geometry).forEach(g => g.dispose());
    Object.values(materials).forEach(m => m.dispose());
    bark.dispose();
  }, [geometry, materials, bark]);

  useFrame(({ camera, size, pointer, gl }, delta) => {
    // The garland is composed against the screen, not the ground: it rides in
    // front of the camera and scales so its sweep keeps the same place in frame.
    const fov = MathUtils.degToRad((camera as PerspectiveCamera).fov ?? 38);
    const halfHeight = DISTANCE * Math.tan(fov / 2);
    const halfWidth = halfHeight * size.width / size.height;
    const scale = Math.min(halfWidth / GARLAND_HALF_WIDTH, halfHeight / GARLAND_HALF_HEIGHT);
    camera.getWorldDirection(ahead);
    frame.current.position.copy(camera.position).addScaledVector(ahead, DISTANCE);
    frame.current.quaternion.copy(camera.quaternion);
    frame.current.scale.setScalar(scale);
    frame.current.updateMatrixWorld();

    // The faster the cursor moves through the growth, the stronger the gust;
    // it dies away over a second or so once the cursor stops.
    const dt = Math.min(delta, .05);
    const b = breeze.current;
    const mark = `${pointer.x.toFixed(4)},${pointer.y.toFixed(4)}`;
    let speed = 0;
    if (!reduced && b.last && mark !== b.last) {
      raycaster.setFromCamera(pointer, camera);
      toLocal.copy(frame.current.matrixWorld).invert();
      localRay.copy(raycaster.ray).applyMatrix4(toLocal);
      if (localRay.intersectPlane(facePlane, hit)) {
        if (b.at.x < 1e3) speed = hit.distanceTo(b.at) / Math.max(dt, 1e-3);
        b.at.copy(hit);
      }
    }
    b.last = mark;
    b.energy = Math.max(b.energy * Math.exp(-dt * 1.5), Math.min(1, speed * .3));
    for (const m of Object.values(materials)) {
      m.uniforms.uPointer.value.copy(b.at);
      m.uniforms.uRustle.value = reduced ? 0 : b.energy;
      m.uniforms.uReach.value = REACH;
    }

    pollen.material.uniforms.uPixelRatio.value = gl.getPixelRatio();
    if (paused || reduced) return;
    time.current += dt;
    pollen.material.uniforms.uTime.value = time.current;
    Object.values(materials).forEach(m => { m.uniforms.uTime.value = time.current; });
  });

  return <group ref={frame}>
    <mesh geometry={geometry.trunk} material={bark} />
    <mesh geometry={geometry.foliage} material={materials.foliage} />
    <mesh geometry={geometry.blooms} material={materials.blooms} />
    {!reduced && <points geometry={pollen.geometry} material={pollen.material} frustumCulled={false} />}
  </group>;
}
