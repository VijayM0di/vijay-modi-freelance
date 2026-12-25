// Cars and workers on the island, tracked the way a camera system would track them.
// The positions come straight from the simulation, so no model runs here; the rules do.
import * as THREE from "three";
import { LOAD } from "./buildings";
import type { Kit } from "./kit";
import { averageKmh, isUTurn, isWrongWay, sideOf, SPEED_LIMIT, type Sample, type Side } from "./rules";
import { stations } from "./stations";

export const ROAD = { inner: 9.9, middle: 11.5, outer: 13.1 };
const ZONE = 5.2; // half width of the no U-turn box in the middle
const HISTORY = 0.45; // seconds of positions used for speed and heading
const EDGE = 34.5; // radius of the island
const KNOCK = 22; // km/h: a hit at least this fast throws a car off the island
const BOTH = 50; // km/h: at this speed your rover goes with it
const WRECK = 4.5; // seconds a wreck stays put

export type Alert = { key: string; text: string };

type Track = {
  id: number;
  label: "you" | "car" | "person";
  object: THREE.Object3D;
  half: number;
  height: number;
  samples: Sample[];
  speed: number;
  violation: string;
  until: number;
  entry: Side | null;
  side: Side;
  raised: Map<string, number>;
  helmet?: boolean;
  /** Marked as crashed until this time */
  crashed: number;
  /** Velocity while thrown through the air */
  flight: THREE.Vector3 | null;
  /** When a vehicle that fell off returns, or 0 while it is here */
  back: number;
};

type Crash = { a: Track; b: Track; x: number; z: number; until: number };

export function createTraffic(kit: Kit, scene: THREE.Scene, rover: THREE.Object3D, onAlert: (alert: Alert) => void) {
  const { mat, add, mesh, box, cylinder, ball, paint, sprite } = kit;

  // Ring road
  const flat = (geometry: THREE.BufferGeometry, material: THREE.Material, y: number) => {
    const m = mesh(scene, geometry, material, 0, y, 0);
    m.rotation.x = -Math.PI / 2;
    return m;
  };
  flat(new THREE.RingGeometry(ROAD.inner, ROAD.outer, 128), mat.solid(0x202a3d), 0.065);
  for (const edge of [ROAD.inner, ROAD.outer])
    flat(new THREE.RingGeometry(edge - 0.05, edge + 0.05, 128), mat.clear(0x9db4d8, 0.45), 0.072);
  for (let i = 0; i < 48; i++) {
    const a = (i / 48) * Math.PI * 2;
    const dash = box(scene, 0.7, 0.02, 0.09, mat.solid(0x8794ad), Math.cos(a) * ROAD.middle, 0.08, Math.sin(a) * ROAD.middle);
    dash.rotation.y = -a - Math.PI / 2;
  }
  // Arrows show the permitted direction
  const arrow = new THREE.Shape([new THREE.Vector2(0.6, 0), new THREE.Vector2(-0.4, 0.45), new THREE.Vector2(-0.4, -0.45)]);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8 + 1 / 16) * Math.PI * 2;
    const m = flat(new THREE.ShapeGeometry(arrow), mat.clear(0xf3f6fb, 0.55), 0.085);
    m.position.set(Math.cos(a) * ROAD.middle, 0.085, Math.sin(a) * ROAD.middle);
    m.rotation.z = -(a + Math.PI / 2);
  }

  // The no U-turn box
  for (let i = -ZONE; i <= ZONE; i += 1.3) {
    for (const edge of [-ZONE, ZONE]) {
      box(scene, 0.75, 0.02, 0.14, mat.glow(0xfbbf24, 0.8), i, 0.09, edge);
      box(scene, 0.14, 0.02, 0.75, mat.glow(0xfbbf24, 0.8), edge, 0.09, i);
    }
  }

  // Road signs
  const roadSign = (x: number, z: number, draw: (c: CanvasRenderingContext2D) => void) => {
    cylinder(scene, 0.08, 0.08, 2.2, mat.solid(0x64748b), x, 1.1, z);
    add(scene, sprite(paint(160, 160, draw), 1.5, 1.5), x, 2.6, z);
  };
  const roundel = (c: CanvasRenderingContext2D) => {
    c.fillStyle = "#f1f5f9";
    c.beginPath();
    c.arc(80, 80, 72, 0, Math.PI * 2);
    c.fill();
    c.lineWidth = 16;
    c.strokeStyle = "#dc2626";
    c.stroke();
    c.fillStyle = "#0f172a";
    c.textAlign = "center";
    c.textBaseline = "middle";
  };
  roadSign(-7, 4.2, (c) => {
    roundel(c);
    c.font = "900 66px system-ui, sans-serif";
    c.fillText(String(SPEED_LIMIT), 80, 84);
  });
  roadSign(7, 4.2, (c) => {
    roundel(c);
    c.lineWidth = 13;
    c.strokeStyle = "#0f172a";
    c.beginPath();
    c.moveTo(104, 118);
    c.lineTo(104, 70);
    c.arc(80, 70, 24, 0, Math.PI, true);
    c.lineTo(56, 100);
    c.stroke();
    c.beginPath();
    c.moveTo(38, 94);
    c.lineTo(56, 122);
    c.lineTo(74, 94);
    c.fill();
    c.lineWidth = 12;
    c.strokeStyle = "#dc2626";
    c.beginPath();
    c.moveTo(32, 32);
    c.lineTo(128, 128);
    c.stroke();
  });

  // Cameras at the junction that turn to follow you
  const cameras = [[-6.8, -6.8], [6.8, -6.8]].map(([x, z]) => {
    cylinder(scene, 0.1, 0.14, 4.2, mat.solid(0x64748b), x, 2.1, z);
    const head = add(scene, new THREE.Group(), x, 4.4, z);
    box(head, 0.55, 0.45, 1, mat.solid(0xcbd5e1));
    ball(head, 0.14, mat.glow(0xff4d4d, 2.6), 0, 0, 0.56);
    return head;
  });

  const tracks: Track[] = [];
  const track = (id: number, label: Track["label"], object: THREE.Object3D, half: number, height: number) => {
    const next: Track = {
      id, label, object, half, height,
      samples: [], speed: 0, violation: "", until: 0, entry: null, side: "bottom", raised: new Map(),
      crashed: 0, flight: null, back: 0,
    };
    tracks.push(next);
    return next;
  };
  const you = track(1, "you", rover, 1.1, 1.9);

  // Other cars. The last one drives in the outer lane and keeps speeding up.
  const paintwork = [0x60a5fa, 0xe2e8f0, 0xf87171, 0x34d399, 0xfbbf24];
  const cars = paintwork.map((color, i) => {
    const car = add(scene, new THREE.Group());
    box(car, 1.2, 0.45, 2.1, mat.solid(color), 0, 0.55, 0);
    box(car, 1.05, 0.45, 1.05, mat.solid(0x1f2937), 0, 0.98, -0.15);
    for (const x of [-0.62, 0.62])
      for (const z of [-0.65, 0.65]) cylinder(car, 0.3, 0.3, 0.22, mat.solid(0x0b0f17), x, 0.3, z).rotation.z = Math.PI / 2;
    box(car, 0.8, 0.12, 0.06, mat.glow(0xfff3c4, 2), 0, 0.6, 1.07);
    box(car, 0.8, 0.12, 0.06, mat.glow(0xff4d4d, 2), 0, 0.6, -1.07);
    const speeder = i === 4;
    const home = speeder ? ROAD.middle + 0.85 : ROAD.middle - 0.85;
    return {
      car,
      track: track(2 + i, "car", car, 0.95, 1.4),
      home,
      lane: home,
      angle: speeder ? 2 : (i / 4) * Math.PI * 2 + 0.6,
      cruise: 7 + (i % 3) * 0.5,
      now: 0,
      speeder,
      skew: 0,
    };
  });

  // Workers near the Watchtower. One has no helmet, one walks under the load.
  const tower = stations.find((s) => s.id === "vision")!;
  const walkers = [
    { from: [LOAD.x - 2.4, LOAD.z], to: [LOAD.x + 2.2, LOAD.z], helmet: true, pace: 0.45 },
    { from: [-2.6, 4.4], to: [0.6, 4.8], helmet: false, pace: 0.6 },
    { from: [1.8, 5], to: [3.6, 4.2], helmet: true, pace: 0.35 },
  ].map((plan, i) => {
    const person = add(scene, new THREE.Group());
    cylinder(person, 0.28, 0.32, 0.9, mat.solid(plan.helmet ? 0xf97316 : 0x64748b), 0, 0.75, 0);
    ball(person, 0.27, mat.solid(0xd7a98c), 0, 1.45, 0);
    for (const x of [-0.13, 0.13]) box(person, 0.16, 0.35, 0.2, mat.solid(0x1f2937), x, 0.18, 0);
    if (plan.helmet) ball(person, 0.3, mat.solid(0xfacc15), 0, 1.58, 0).scale.y = 0.6;
    const t = track(7 + i, "person", person, 0.45, 1.9);
    t.helmet = plan.helmet;
    return { person, track: t, ...plan };
  });

  let clock = 0;
  let strolled = 0;
  let paused = false;
  const v = new THREE.Vector3();

  // Crashes
  const vehicles = [you, ...cars.map((c) => c.track)];
  const crashes: Crash[] = [];
  const cooling = new Map<string, number>();
  // Now and then the speeding car cuts in on a slower one, so there is a crash to watch
  let victim: (typeof cars)[number] | null = null;
  let giveUp = 0;
  let nextCrash = 14;

  const smokeMaterial = mat.clear(0xcbd5e1, 0.3);
  const smoke = Array.from({ length: 6 }, () => ball(scene, 0.4, smokeMaterial, 0, -5, 0));
  const shock = kit.ring(scene, 2, 0.12, mat.glow(0xff3b3b, 2.4), 0, -5, 0);

  const launch = (t: Track, from: Track) => {
    const p = t.object.position;
    const q = from.object.position;
    const away = new THREE.Vector3(p.x, 0, p.z).normalize().multiplyScalar(0.75);
    away.add(new THREE.Vector3(p.x - q.x, 0, p.z - q.z).normalize().multiplyScalar(0.25)).normalize();
    t.flight = away.multiplyScalar(20).setY(13);
  };

  const fly = (t: Track, delta: number) => {
    const o = t.object;
    const flight = t.flight!;
    flight.y -= 18 * delta;
    o.position.addScaledVector(flight, delta);
    o.rotation.x += delta * 5;
    o.rotation.z += delta * 3.5;
    const off = Math.hypot(o.position.x, o.position.z) > EDGE;
    // Bounce while there is still ground underneath
    if (!off && o.position.y < 0) {
      o.position.y = 0;
      flight.y = Math.abs(flight.y) * 0.5;
    }
    o.scale.setScalar(off ? THREE.MathUtils.clamp(1 + o.position.y / 9, 0.05, 1) : 1);
    if (off && o.position.y < -8) {
      t.flight = null;
      o.visible = false;
      t.back = clock + (t === you ? 1.2 : 5);
    }
  };

  /** Puts a vehicle that fell off back on the island */
  const restore = (t: Track) => {
    const o = t.object;
    o.visible = true;
    o.scale.setScalar(1);
    o.rotation.set(0, 0, 0);
    Object.assign(t, { back: 0, crashed: 0, violation: "", samples: [], entry: null, side: "bottom" });
    if (t === you) {
      o.position.set(0, 0, 7);
      o.rotation.y = Math.PI;
      return;
    }
    const c = cars.find((car) => car.track === t)!;
    c.lane = c.home;
    c.skew = 0;
    // The emptiest stretch of its lane
    const room = (angle: number) =>
      Math.min(
        ...vehicles
          .filter((other) => other !== t && !other.back)
          .map((other) =>
            Math.hypot(Math.cos(angle) * c.lane - other.object.position.x, Math.sin(angle) * c.lane - other.object.position.z),
          ),
      );
    c.angle = Array.from({ length: 12 }, (_, i) => (i / 12) * Math.PI * 2).reduce((a, b) => (room(b) > room(a) ? b : a));
    o.position.set(Math.cos(c.angle) * c.lane, 0.05, Math.sin(c.angle) * c.lane);
  };

  const collide = (a: Track, b: Track) => {
    const impact = Math.max(a.speed, b.speed);
    a.crashed = clock + (a === you ? 1.5 : WRECK);
    b.crashed = clock + WRECK;
    for (const c of cars) if (c.track === a || c.track === b) c.skew = c.track === a ? 0.55 : -0.55;
    victim = null;
    nextCrash = clock + 30;
    const p = a.object.position;
    const q = b.object.position;
    crashes.push({ a, b, x: (p.x + q.x) / 2, z: (p.z + q.z) / 2, until: clock + 3.5 });
    onAlert({ key: `crash-${a.id}-${b.id}-${clock}`, text: `accident: #${a.id} ${a.label} and #${b.id} ${b.label}` });
    if (impact < KNOCK) return;
    // The one that was hit is thrown; you only go too at full speed
    const struck = a === you ? b : a.speed <= b.speed ? a : b;
    launch(struck, struck === a ? b : a);
    if (a === you && impact >= BOTH) launch(a, b);
  };

  const collisions = () => {
    for (let i = 0; i < vehicles.length; i++)
      for (let j = i + 1; j < vehicles.length; j++) {
        const a = vehicles[i];
        const b = vehicles[j];
        if (a.flight || a.back || b.flight || b.back) continue;
        const reach = a === you ? 1.9 : 1.5;
        const dx = b.object.position.x - a.object.position.x;
        const dz = b.object.position.z - a.object.position.z;
        const distance = Math.hypot(dx, dz);
        if (distance >= reach) continue;
        // You cannot drive through a car
        if (a === you && distance > 0.01) {
          a.object.position.x = b.object.position.x - (dx / distance) * reach;
          a.object.position.z = b.object.position.z - (dz / distance) * reach;
        }
        const pair = `${a.id}-${b.id}`;
        if (clock < (cooling.get(pair) ?? 0)) continue;
        cooling.set(pair, clock + 8);
        collide(a, b);
      }
  };

  const judge = (t: Track) => {
    if (t.back) return;
    const { x, z } = t.object.position;
    t.samples.push({ x, z, t: clock });
    while (t.samples.length > 2 && clock - t.samples[0].t > HISTORY) t.samples.shift();
    const first = t.samples[0];
    const span = clock - first.t || 1;
    const vx = (x - first.x) / span;
    const vz = (z - first.z) / span;
    t.speed = averageKmh(t.samples);

    if (t.flight || clock < t.crashed) {
      t.violation = "crashed";
      t.until = clock;
      return;
    }

    let found = "";
    if (t.label === "person") {
      if (!t.helmet) found = "no helmet";
      else if (Math.hypot(x - (tower.x + LOAD.x), z - (tower.z + LOAD.z)) < 1.4) found = "under the load";
    } else {
      const side = sideOf(x, z, ZONE);
      if (side !== "inside") t.entry = null;
      else if (t.side !== "inside") t.entry = t.side;
      t.side = side;
      if (t.entry && isUTurn(t.entry, vx, vz)) found = "U-turn";
      else if (isWrongWay(x, z, vx, vz, ROAD.inner, ROAD.outer)) found = "wrong way";
      else if (t.speed > SPEED_LIMIT) found = "speeding";
    }

    if (found) {
      t.violation = found;
      t.until = clock + 1.6; // stays readable for a moment after it ends
      if (clock - (t.raised.get(found) ?? -100) > 9) {
        const who = t.label === "you" ? "you" : t.label;
        const speed = t.label === "person" ? "" : ` at ${t.speed} km/h`;
        onAlert({ key: `${t.id}-${found}-${clock}`, text: `#${t.id} ${who}: ${found}${speed}` });
      }
      t.raised.set(found, clock);
    } else if (clock > t.until) t.violation = "";
  };

  /** Moves everyone and applies the rules. `still` keeps the others parked for reduced motion. */
  const update = (delta: number, still: boolean) => {
    clock += delta;
    const move = still ? 0 : delta;
    strolled += move;

    paused = still;
    cars.forEach((c) => {
      const own = c.track;
      if (own.flight || own.back) {
        c.now = 0;
        return;
      }
      const wrecked = clock < own.crashed;
      if (!wrecked) c.skew = THREE.MathUtils.damp(c.skew, 0, 4, delta);

      if (c.speeder) {
        if (!victim && move && !wrecked && clock > nextCrash) {
          victim =
            cars.find((o) => {
              if (o.speeder || o.track.flight || o.track.back || clock < o.track.crashed) return false;
              const gap = THREE.MathUtils.euclideanModulo(o.angle - c.angle, Math.PI * 2) * o.home;
              const at = o.car.position;
              // Only where the visitor can see it happen
              return gap > 0.8 && gap < 3 && at.z < rover.position.z + 2 && at.distanceTo(rover.position) < 18;
            }) ?? null;
          if (victim) giveUp = clock + 3;
        }
        if (victim && (clock > giveUp || victim.track.flight || victim.track.back)) {
          victim = null;
          nextCrash = clock + 4;
        }
        c.lane = THREE.MathUtils.damp(c.lane, victim ? victim.home : c.home, 4, move);
      }

      let speed = c.speeder ? 8 + 6 * Math.max(0, Math.sin(clock * 0.45)) : c.cruise;
      if (c.speeder && victim) speed = victim.now + 6;
      // Keep a gap to the car ahead, unless cutting in
      else
        for (const other of cars) {
          if (other === c || other.track.flight || other.track.back || Math.abs(other.lane - c.lane) > 1) continue;
          const gap = THREE.MathUtils.euclideanModulo(other.angle - c.angle, Math.PI * 2) * c.lane;
          if (gap < 3.8) speed = Math.min(speed, gap < 3 ? 0 : other.now);
        }
      // Stop rather than drive through you
      const dx = rover.position.x - c.car.position.x;
      const dz = rover.position.z - c.car.position.z;
      const ahead = -Math.sin(c.angle) * dx + Math.cos(c.angle) * dz;
      if (ahead > 0 && Math.hypot(dx, dz) < 3 && !you.back) speed = 0;
      if (wrecked) speed = 0;
      c.now = speed;
      c.angle += (speed / c.lane) * move;
      c.car.position.set(Math.cos(c.angle) * c.lane, 0.05, Math.sin(c.angle) * c.lane);
      c.car.rotation.y = -c.angle + c.skew;
    });

    walkers.forEach((w) => {
      const phase = (Math.sin(strolled * w.pace) + 1) / 2;
      const x = THREE.MathUtils.lerp(w.from[0], w.to[0], phase);
      const z = THREE.MathUtils.lerp(w.from[1], w.to[1], phase);
      w.person.position.set(tower.x + x, 0, tower.z + z);
    });

    for (const vehicle of vehicles) {
      if (vehicle.flight) fly(vehicle, delta);
      else if (vehicle.back && clock >= vehicle.back) restore(vehicle);
    }
    collisions();
    while (crashes.length && clock >= crashes[0].until) crashes.shift();

    // Smoke and a red ring where it happened
    const latest = crashes[crashes.length - 1];
    shock.visible = Boolean(latest);
    smoke.forEach((puff) => (puff.visible = Boolean(latest)));
    if (latest) {
      shock.position.set(latest.x, 0.14, latest.z);
      smoke.forEach((puff, i) => {
        const age = (clock * 0.7 + i / smoke.length) % 1;
        puff.position.set(latest.x + Math.sin(i * 2.1) * 0.6, 0.8 + age * 2.6, latest.z + Math.cos(i * 2.1) * 0.6);
        puff.scale.setScalar(0.4 + age);
      });
    }

    cameras.forEach((head) => head.lookAt(v.set(rover.position.x, 0.6, rover.position.z)));
    tracks.forEach(judge);
  };

  /** Draws the boxes over the picture, the way the real system marks up a video frame */
  const draw = (g: CanvasRenderingContext2D, camera: THREE.Camera, width: number, height: number, focus: THREE.Vector3) => {
    const small = width < 640;
    g.font = `700 ${small ? 9 : 12}px ui-monospace, Consolas, monospace`;
    g.textBaseline = "middle";
    const tall = small ? 13 : 17;

    /** The screen rectangle around something standing at a point, or null when out of view */
    const frame = (p: { x: number; y: number; z: number }, half: number, high: number) => {
      if (p.z - focus.z > 12 || Math.hypot(p.x - focus.x, p.z - focus.z) > 27) return null;
      let left = Infinity, top = Infinity, right = -Infinity, bottom = -Infinity;
      for (const dx of [-half, half])
        for (const dy of [0, high])
          for (const dz of [-half, half]) {
            v.set(p.x + dx, p.y + dy, p.z + dz).project(camera);
            const sx = ((v.x + 1) / 2) * width;
            const sy = ((1 - v.y) / 2) * height;
            left = Math.min(left, sx);
            right = Math.max(right, sx);
            top = Math.min(top, sy);
            bottom = Math.max(bottom, sy);
          }
      if (right < 0 || left > width || bottom < 0 || top > height) return null;
      return { left, top, width: right - left, height: bottom - top };
    };

    const label = (text: string, x: number, y: number, color: string, ink: string) => {
      g.fillStyle = color;
      g.fillRect(x - 1, y - tall, g.measureText(text).width + 8, tall);
      g.fillStyle = ink;
      g.fillText(text, x + 3, y - tall / 2 + 0.5);
    };

    // The accident block stays on the spot, pulsing about once a second
    for (const crash of crashes) {
      const box = frame({ x: crash.x, y: 0, z: crash.z }, 2.3, 1.9);
      if (!box) continue;
      g.fillStyle = `rgba(255,59,59,${paused ? 0.22 : 0.22 + 0.1 * Math.sin(clock * 6)})`;
      g.fillRect(box.left, box.top, box.width, box.height);
      g.strokeStyle = "#ff3b3b";
      g.lineWidth = 3;
      g.strokeRect(box.left, box.top, box.width, box.height);
      label(`ACCIDENT #${crash.a.id} + #${crash.b.id}`, box.left, box.top + box.height + tall, "#ff3b3b", "#ffffff");
    }

    for (const t of tracks) {
      if (!t.object.visible) continue;
      const box = frame(t.object.position, t.half, t.height);
      if (!box) continue;

      const color = t.violation ? "#ff5c5c" : "#4ade80";
      g.strokeStyle = color;
      g.lineWidth = t.violation ? 2.5 : 1.5;
      g.strokeRect(box.left, box.top, box.width, box.height);

      const parts = [`#${t.id} ${t.label}`];
      if (t.violation) parts.push(t.violation);
      if (t.label !== "person" && t.violation !== "crashed" && (!small || !t.violation)) parts.push(`${t.speed}km/h`);
      label(parts.join(" "), box.left, box.top, color, "#06120b");
    }
  };

  /** True while your rover is flying or waiting to be put back */
  const airborne = () => Boolean(you.flight || you.back);

  return { update, draw, airborne };
}
