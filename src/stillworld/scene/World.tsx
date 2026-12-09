import { Suspense, useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Vector3, type PerspectiveCamera } from 'three';
import type { Person } from '../lib/types';
import { COVER } from '../cover';
import DustStorm from './DustStorm';
import Flower from './Flower';
import Undergrowth from './Undergrowth';
import { flowerSpot } from './plants';

type WorldProps = {
  people: Person[]; activeId: string | null; paused: boolean; reduced: boolean;
  onMeshEnter: (id: string) => void; onMeshLeave: (id: string) => void;
  onCardEnter: (id: string) => void; onCardLeave: (id: string) => void;
  onSelect: (id: string) => void; onReady: () => void; onFailure: () => void;
};

function Garden(props: WorldProps) {
  const { camera, size, gl } = useThree();
  useEffect(() => {
    const canvas = gl.domElement;
    canvas.addEventListener('webglcontextlost', props.onFailure);
    return () => canvas.removeEventListener('webglcontextlost', props.onFailure);
  }, [gl, props.onFailure]);
  const mobile = size.width < 650;
  const wideTilt = size.width >= 1024
    ? Math.min(.65, .24 + Math.max(0, size.width / size.height - 1.45) * .45)
    : 0;
  // Where the camera rests, and where it looks. Tilt farther up as the
  // viewport widens to keep open sky above the bed.
  const rest = useMemo(() => ({
    position: new Vector3(0, mobile ? .92 : .85, mobile ? 9.4 : 8.2),
    target: new Vector3(0, mobile ? 1.7 : 1.5 + wideTilt, -1),
  }), [mobile, wideTilt]);
  useEffect(() => {
    camera.position.copy(rest.position);
    (camera as PerspectiveCamera).fov = mobile ? 44 : 38;
    camera.lookAt(rest.target);
    camera.updateProjectionMatrix();
  }, [camera, mobile, rest]);

  // Parallax: the camera drifts a touch with the mouse, so the flowers slide
  // against the branch and the scene reads in depth. Read from the window so
  // the overlays on top of the canvas never block it.
  const look = useRef({ x: 0, y: 0 });
  useEffect(() => {
    const move = (e: PointerEvent) => {
      look.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      look.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener('pointermove', move);
    return () => window.removeEventListener('pointermove', move);
  }, []);
  useFrame((_, delta) => {
    if (props.reduced) return;
    const ease = 1 - Math.exp(-Math.min(delta, .05) * 2.2);
    const x = rest.position.x + look.current.x * .55, y = rest.position.y - look.current.y * .2;
    camera.position.x += (x - camera.position.x) * ease;
    camera.position.y += (y - camera.position.y) * ease;
    camera.lookAt(rest.target);
  });
  useEffect(() => { props.onReady(); }, [props.onReady]);
  if (COVER === 'dust') return <DustStorm paused={props.paused} reduced={props.reduced} />;
  return <>
    <Undergrowth mobile={mobile} paused={props.paused} reduced={props.reduced} />
    {props.people.map((person, index) => {
      const form = index % 2 === 0 ? 'blossom' : 'seed';
      const spot = flowerSpot(index, mobile);
      return <Flower key={person.id} {...props} person={person}
        position={spot.position}
        scale={spot.scale}
        form={form}
        seed={index + 1} />;
    })}
  </>;
}

export default function World(props: WorldProps) {
  return <Canvas aria-label="A dusk garden carrying messages" dpr={[1, 1.5]}
    camera={{ position: [0, 1.55, 8.2], fov: 38, near: .1, far: 120 }}
    gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
    onPointerMissed={() => props.onSelect('')}>
    <Suspense fallback={null}><Garden {...props} /></Suspense>
  </Canvas>;
}
