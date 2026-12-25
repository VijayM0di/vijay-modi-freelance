// The whole world is drawn in code, so there are no model or texture files to download.
import * as THREE from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { motionAllowed } from "@/motion";
import { builders, signHeight } from "./buildings";
import { createKit, type Update } from "./kit";
import { stations, type StationKind } from "./stations";
import { createTraffic, ROAD, type Alert } from "./traffic";

export type Direction = "up" | "down" | "left" | "right";
export type { Alert };

export type World = {
  driveTo: (id: StationKind) => void;
  press: (direction: Direction, down: boolean) => void;
  boost: (down: boolean) => void;
  setCameras: (on: boolean) => void;
  /** False when the device asks for less motion */
  startsMoving: boolean;
  setMotion: (on: boolean) => void;
  dispose: () => void;
};

const ISLAND = 33;
const CRUISE = 10; // units per second: 36 km/h, inside the limit
const BOOST = 18; // 65 km/h, over it
const NEAR = 6.6;
const BLOCKED = 3.6;

const KEYS: Record<string, Direction> = {
  ArrowUp: "up",
  KeyW: "up",
  ArrowDown: "down",
  KeyS: "down",
  ArrowLeft: "left",
  KeyA: "left",
  ArrowRight: "right",
  KeyD: "right",
};

type Handlers = { onNear: (id: StationKind | null) => void; onAlert: (alert: Alert) => void };

export function createWorld(container: HTMLElement, { onNear, onAlert }: Handlers): World {
  const calm = !motionAllowed();
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.domElement.style.display = "block";
  renderer.domElement.style.touchAction = "none";
  container.appendChild(renderer.domElement);

  // A second, flat canvas on top for the detection boxes
  const overlay = document.createElement("canvas");
  overlay.style.cssText = "position:absolute;inset:0;pointer-events:none";
  container.appendChild(overlay);
  const ink = overlay.getContext("2d")!;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x07090f);
  scene.fog = new THREE.Fog(0x07090f, 55, 125);
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 300);

  const kit = createKit();
  const { mat, add, box, cylinder, ball, ring, sign } = kit;

  // Sky, island and roads
  scene.add(new THREE.HemisphereLight(0x8fb4ff, 0x1a1020, 1.4));
  const sun = new THREE.DirectionalLight(0xffffff, 1.3);
  sun.position.set(12, 24, 14);
  scene.add(sun);

  const starPositions = new Float32Array(900);
  for (let i = 0; i < 300; i++) {
    const angle = Math.random() * Math.PI * 2;
    const radius = 55 + Math.random() * 40;
    starPositions.set([Math.cos(angle) * radius, -20 + Math.random() * 60, Math.sin(angle) * radius], i * 3);
  }
  const starGeometry = new THREE.BufferGeometry();
  starGeometry.setAttribute("position", new THREE.BufferAttribute(starPositions, 3));
  scene.add(new THREE.Points(starGeometry, new THREE.PointsMaterial({ color: 0x9db4d8, size: 0.35, fog: false })));

  cylinder(scene, ISLAND + 1.5, ISLAND - 6, 4, mat.solid(0x111726), 0, -2, 0);
  ring(scene, ISLAND + 1.4, 0.14, mat.glow(0xff7a3d, 1.4), 0, 0.02, 0);
  add(scene, new THREE.GridHelper(44, 22, 0x26324a, 0x1a2234), 0, 0.012, 0);

  for (const s of stations) {
    const length = Math.hypot(s.x, s.z);
    const road = new THREE.Group();
    road.rotation.y = Math.atan2(s.x, s.z);
    scene.add(road);
    box(road, 2.6, 0.04, length, mat.solid(0x1b2333), 0, 0.03, length / 2);
    for (let d = 3; d < length - 4; d += 2.4)
      if (d < ROAD.inner - 0.8 || d > ROAD.outer + 0.8) box(road, 0.14, 0.05, 1, mat.glow(s.color, 0.9), 0, 0.06, d);
  }

  // Station buildings
  const updates: Update[] = [];
  const places: THREE.Group[] = [];
  const labels: { sprite: THREE.Sprite; z: number }[] = [];
  for (const s of stations) {
    const g = new THREE.Group();
    g.position.set(s.x, 0, s.z);
    g.userData.station = s.id;
    scene.add(g);
    ring(g, 5.2, 0.08, mat.glow(s.color, 1.1), 0, 0.07, 0);
    updates.push(builders[s.id](kit, g, s));
    labels.push({ sprite: add(g, sign(s.sign, s.color), 0, signHeight[s.id], 0), z: s.z });
    places.push(g);
  }

  // The rover
  const rover = add(scene, new THREE.Group(), 0, 0, 7);
  box(rover, 1.5, 0.55, 2.2, mat.solid(0xff7a3d), 0, 0.72, 0);
  box(rover, 1.15, 0.6, 1, mat.solid(0x1f2937), 0, 1.28, -0.2);
  box(rover, 0.95, 0.32, 0.05, mat.glow(0x7dd3fc, 1.1), 0, 1.3, 0.31);
  const wheels: THREE.Mesh[] = [];
  for (const x of [-0.86, 0.86])
    for (const z of [-0.72, 0.72]) {
      const wheel = cylinder(rover, 0.42, 0.42, 0.34, mat.solid(0x0b0f17), x, 0.42, z);
      wheel.rotation.z = Math.PI / 2;
      wheels.push(wheel);
    }
  box(rover, 0.3, 0.16, 0.08, mat.glow(0xfff3c4, 2.6), -0.45, 0.76, 1.12);
  box(rover, 0.3, 0.16, 0.08, mat.glow(0xfff3c4, 2.6), 0.45, 0.76, 1.12);
  cylinder(rover, 0.03, 0.03, 0.9, mat.solid(0x94a3b8), -0.45, 1.9, -0.55);
  ball(rover, 0.12, mat.glow(0xff7a3d, 3), -0.45, 2.4, -0.55);
  rover.rotation.y = Math.PI;

  const traffic = createTraffic(kit, scene, rover, onAlert);

  // Rendering
  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  composer.addPass(new UnrealBloomPass(new THREE.Vector2(1, 1), 0.62, 0.45, 0.82));
  composer.addPass(new OutputPass());

  let zoom = 1;
  let width = 1;
  let height = 1;
  const resize = () => {
    width = container.clientWidth || 1;
    height = container.clientHeight || 1;
    camera.aspect = width / height;
    camera.fov = width < height ? 60 : 42;
    zoom = width < height ? 1.3 : 1;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height);
    composer.setSize(width, height);
    const ratio = Math.min(window.devicePixelRatio, 2);
    overlay.width = width * ratio;
    overlay.height = height * ratio;
    overlay.style.width = `${width}px`;
    overlay.style.height = `${height}px`;
    ink.setTransform(ratio, 0, 0, ratio, 0, 0);
  };
  const observer = new ResizeObserver(resize);
  observer.observe(container);
  resize();

  // Controls
  const held = new Set<Direction>();
  let fast = false;
  let cameras = true;
  let motion = !calm;
  let worldTime = calm ? 1.4 : 0;
  let target: THREE.Vector3 | null = null;
  const press = (direction: Direction, down: boolean) => {
    if (down) {
      held.add(direction);
      target = null;
    } else held.delete(direction);
  };
  const typing = (e: KeyboardEvent) => e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement;
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === "Shift") fast = true;
    const direction = KEYS[e.code];
    if (!direction || typing(e)) return;
    e.preventDefault();
    press(direction, true);
  };
  const onKeyUp = (e: KeyboardEvent) => {
    if (e.key === "Shift") fast = false;
    const direction = KEYS[e.code];
    if (direction) press(direction, false);
  };
  const release = () => {
    held.clear();
    fast = false;
  };

  const driveTo = (id: StationKind) => {
    const s = stations.find((station) => station.id === id);
    if (s) target = new THREE.Vector3(s.x, 0, s.z + 5.6);
  };

  const ray = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const floor = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  const onPointer = (e: PointerEvent) => {
    const rect = renderer.domElement.getBoundingClientRect();
    pointer.set(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1);
    ray.setFromCamera(pointer, camera);
    let object: THREE.Object3D | null = ray.intersectObjects(places, true)[0]?.object ?? null;
    while (object && !object.userData.station) object = object.parent;
    if (object) return driveTo(object.userData.station as StationKind);
    const point = ray.ray.intersectPlane(floor, new THREE.Vector3());
    if (point) target = point.setLength(Math.min(point.length(), ISLAND - 1));
  };

  window.addEventListener("keydown", onKeyDown);
  window.addEventListener("keyup", onKeyUp);
  window.addEventListener("blur", release);
  renderer.domElement.addEventListener("pointerdown", onPointer);

  // Loop
  const focus = rover.position.clone();
  const offset = new THREE.Vector3();
  const move = new THREE.Vector3();
  let near: StationKind | null = null;
  let previous = performance.now();
  const started = previous;

  renderer.setAnimationLoop((now: number) => {
    const delta = Math.max(0, Math.min((now - previous) / 1000, 0.05));
    previous = now;
    const elapsed = Math.max(0, (now - started) / 1000);

    move.set(
      Number(held.has("right")) - Number(held.has("left")),
      0,
      Number(held.has("down")) - Number(held.has("up")),
    );
    const speed = fast ? BOOST : CRUISE;
    let step = speed * delta;
    const thrown = traffic.airborne();
    if (thrown) target = null;
    if (move.lengthSq() === 0 && target) {
      move.subVectors(target, rover.position).setY(0);
      const left = move.length();
      step = Math.min(step, left);
      if (left < 0.1) {
        target = null;
        move.set(0, 0, 0);
      }
    }
    if (!thrown && move.lengthSq() > 0) {
      move.normalize();
      const heading = Math.atan2(move.x, move.z);
      const turn = Math.atan2(Math.sin(heading - rover.rotation.y), Math.cos(heading - rover.rotation.y));
      rover.rotation.y += turn * Math.min(1, delta * 10);
      rover.position.addScaledVector(move, step);
      wheels.forEach((wheel) => (wheel.rotation.x += delta * speed * 2));
    }

    // Stay on the island and drive around the buildings
    if (!thrown && rover.position.length() > ISLAND - 1) rover.position.setLength(ISLAND - 1);
    let closest: StationKind | null = null;
    let best = NEAR;
    for (const s of stations) {
      const dx = rover.position.x - s.x;
      const dz = rover.position.z - s.z;
      const distance = Math.hypot(dx, dz);
      if (!thrown && distance < BLOCKED && distance > 0.001) {
        rover.position.x = s.x + (dx / distance) * BLOCKED;
        rover.position.z = s.z + (dz / distance) * BLOCKED;
      }
      if (!thrown && distance < best) {
        best = distance;
        closest = s.id;
      }
    }
    if (closest !== near) {
      near = closest;
      onNear(near);
    }

    if (motion) worldTime += delta;
    updates.forEach((update) => update(worldTime));
    traffic.update(delta, !motion);

    // The camera stays put and watches when you are thrown off
    if (!traffic.airborne()) focus.lerp(rover.position, 1 - Math.pow(0.002, delta));
    // Buildings between the camera and the rover would fill the screen
    for (const { sprite, z } of labels) sprite.material.opacity = THREE.MathUtils.clamp((focus.z + 9 - z) / 4, 0, 1);
    for (const group of places) group.visible = group.position.z - focus.z < 16;
    const intro = calm ? 1 : Math.min(1, elapsed / 2.4);
    const ease = 1 - Math.pow(1 - intro, 3);
    offset.set(0, 19, 25).multiplyScalar(zoom * (1 + (1 - ease) * 1.8));
    camera.position.copy(focus).add(offset);
    camera.lookAt(focus.x, focus.y + 1, focus.z - 4.5);
    composer.render();
    ink.clearRect(0, 0, width, height);
    if (cameras && intro === 1) traffic.draw(ink, camera, width, height, focus);
  });

  return {
    driveTo,
    press,
    boost: (down) => (fast = down),
    setCameras: (on) => (cameras = on),
    startsMoving: !calm,
    setMotion: (on) => (motion = on),
    dispose() {
      renderer.setAnimationLoop(null);
      observer.disconnect();
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", release);
      renderer.domElement.removeEventListener("pointerdown", onPointer);
      scene.traverse((object) => {
        const mesh = object as THREE.Mesh;
        mesh.geometry?.dispose();
        for (const material of [mesh.material].flat()) {
          if (!material) continue;
          (material as THREE.SpriteMaterial).map?.dispose();
          material.dispose();
        }
      });
      composer.dispose();
      renderer.dispose();
      renderer.domElement.remove();
      overlay.remove();
    },
  };
}
