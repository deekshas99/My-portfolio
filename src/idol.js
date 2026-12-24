/* The little yellow figure on the About page's glass widget: a real 3D
   model, turning on its own axis. Fetched once the page is up. */
import * as THREE from "three";

const V = (p) => new THREE.Vector3(...p);

export function studio(renderer) {
  const s = new THREE.Scene(); s.background = new THREE.Color(0x1b1b1e);
  const lamp = (w, h, x, y, z, k) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(k, k, k), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  lamp(5, 9, -7, 4, 5, 3.6); lamp(1.5, 10, 8, 1, 2, 6); lamp(8, 3, 0, 9, 0, 3); lamp(2, 9, 5, 0, -8, 4); lamp(2, 9, -6, 0, -7, 3);
  const pm = new THREE.PMREMGenerator(renderer), env = pm.fromScene(s, 0.03); pm.dispose();
  s.traverse((o) => { o.geometry?.dispose(); o.material?.dispose(); });
  return env;
}

export function buildIdol() {
  const g = new THREE.Group();
  const skin = new THREE.MeshPhysicalMaterial({ color: 0xf2b21b, roughness: 0.38, clearcoat: 0.55, clearcoatRoughness: 0.22 });
  const chrome = new THREE.MeshStandardMaterial({ color: 0xdedee0, metalness: 1, roughness: 0.14 });
  const ink = new THREE.MeshPhysicalMaterial({ color: 0x0c0b09, roughness: 0.2, clearcoat: 1 });
  const ball = new THREE.SphereGeometry(1, 56, 40);
  const add = (geo, m, p, s = [1, 1, 1], r = [0, 0, 0]) => { const o = new THREE.Mesh(geo, m); o.position.set(...p); o.scale.set(...s); o.rotation.set(...r); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
  const lathe = (pts) => new THREE.LatheGeometry(new THREE.SplineCurve(pts.map((p) => new THREE.Vector2(...p))).getPoints(64).map((p) => new THREE.Vector2(Math.max(0, p.x), p.y)), 72);
  // one smooth body, down to two short legs
  add(lathe([[0, -1.34], [0.4, -1.32], [0.66, -1.1], [0.74, -0.74], [0.66, -0.3], [0.48, 0.12], [0.36, 0.38], [0, 0.5]]), skin, [0, 0, 0], [1, 1, 0.88]);
  add(lathe([[0, -0.76], [0.42, -0.72], [0.86, -0.42], [0.98, 0.04], [0.86, 0.5], [0.5, 0.8], [0, 0.9]]), skin, [0, 1.12, 0], [1.02, 1, 0.92]);
  add(new THREE.TorusGeometry(0.4, 0.055, 20, 72), chrome, [0, 0.36, 0], [1, 0.92, 1], [Math.PI / 2, 0, 0]);
  for (const q of [-1, 1]) {
    add(new THREE.CapsuleGeometry(0.27, 0.3, 14, 32), skin, [q * 0.32, -1.42, 0.02]);
    add(ball, skin, [q * 0.33, -1.72, 0.12], [0.31, 0.17, 0.42]);
    add(new THREE.CapsuleGeometry(0.135, 0.74, 14, 28), skin, [q * 0.7, -0.44, 0.06], [1, 1, 1], [-0.12, 0, q * 0.24]);
    const horn = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[q * 0.4, 1.78, 0], [q * 0.5, 2.14, -0.02], [q * 0.62, 2.44, -0.02], [q * 0.82, 2.66, 0]].map(V)), 40, 0.072, 18);
    add(horn, skin, [0, 0, 0]); add(ball, chrome, [q * 0.86, 2.7, 0], [0.145, 0.145, 0.145]);
    const eye = add(new THREE.CapsuleGeometry(0.036, 0.2, 10, 20), ink, [q * 0.38, 1.12, 0.845], [1, 1, 0.7]); eye.rotation.set(0, q * 0.42, Math.PI / 2 - q * 0.12);
  }
  add(ball, skin, [0, -0.92, -0.66], [0.19, 0.19, 0.19]);
  return g;
}

export function lit(renderer) {
  const scene = new THREE.Scene(), env = studio(renderer); scene.environment = env.texture; scene.environmentIntensity = 0.8;
  const key = new THREE.DirectionalLight(0xffffff, 2.1); key.position.set(-3, 5.5, 5); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); key.shadow.radius = 6; key.shadow.normalBias = 0.03;
  Object.assign(key.shadow.camera, { left: -3, right: 3, top: 4, bottom: -4 }); scene.add(key);
  const camera = new THREE.PerspectiveCamera(20, 0.75, 1, 60); camera.position.set(0, 1.5, 14.6); camera.lookAt(0, 0.44, 0);
  return { scene, camera, env };
}
export function tune(renderer) { renderer.setClearColor(0, 0); renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; }

/* draws it into `host` while `state.live`; returns how to stop */
export function mountIdol(host, state) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true }); tune(renderer);
  const { scene, camera, env } = lit(renderer), idol = buildIdol(); scene.add(idol);
  host.appendChild(renderer.domElement);
  const fit = () => { const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return; renderer.setPixelRatio(Math.min(2, Math.max(1.5, window.devicePixelRatio || 1))); renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); };
  const ro = new ResizeObserver(fit); ro.observe(host); fit();
  let raf = 0, last = 0, turn = -0.8;
  const frame = (now) => {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now;
    if (!state.live && host.dataset.ready) return;
    turn += dt * (0.32 + 0.5 * (1 - Math.cos(turn))); // lingers face on
    idol.rotation.y = turn; renderer.render(scene, camera); host.dataset.ready = "true";
  };
  raf = requestAnimationFrame(frame);
  return () => { cancelAnimationFrame(raf); ro.disconnect(); scene.traverse((o) => { o.geometry?.dispose(); o.material?.dispose(); }); env.dispose(); renderer.dispose(); renderer.domElement.remove(); };
}
