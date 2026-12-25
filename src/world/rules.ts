// The traffic rules, rewritten for this page from the ideas in my detection system:
// a tracked vehicle's average speed is checked against a limit, and turns are judged
// from the side a vehicle entered a zone and where it is heading.
// One unit in the world counts as one metre.

export const SPEED_LIMIT = 40; // km/h

export type Sample = { x: number; z: number; t: number };
export type Side = "left" | "right" | "top" | "bottom" | "inside";

/** Average speed over the recent positions of one tracked object */
export function averageKmh(samples: Sample[]) {
  if (samples.length < 2) return 0;
  let metres = 0;
  for (let i = 1; i < samples.length; i++)
    metres += Math.hypot(samples[i].x - samples[i - 1].x, samples[i].z - samples[i - 1].z);
  const seconds = samples[samples.length - 1].t - samples[0].t;
  return seconds > 0 ? Math.round((metres / seconds) * 3.6) : 0;
}

/** Which side of a square zone, centred on the origin, a position is on */
export function sideOf(x: number, z: number, half: number): Side {
  if (Math.abs(x) <= half && Math.abs(z) <= half) return "inside";
  if (Math.abs(x) > Math.abs(z)) return x < 0 ? "left" : "right";
  return z < 0 ? "top" : "bottom";
}

const outward: Record<Side, [number, number]> = {
  left: [-1, 0],
  right: [1, 0],
  top: [0, -1],
  bottom: [0, 1],
  inside: [0, 0],
};

/** A U-turn: heading back out through the side the vehicle came in from */
export function isUTurn(entry: Side, vx: number, vz: number) {
  const speed = Math.hypot(vx, vz);
  if (speed < 1) return false;
  const [ox, oz] = outward[entry];
  return (vx * ox + vz * oz) / speed > 0.7;
}

/** The ring road is one way. Crossing it is fine, driving along it backwards is not. */
export function isWrongWay(x: number, z: number, vx: number, vz: number, inner: number, outer: number) {
  const radius = Math.hypot(x, z);
  const speed = Math.hypot(vx, vz);
  if (radius < inner || radius > outer || speed < 2) return false;
  const along = (-z * vx + x * vz) / radius; // positive in the permitted direction
  return along / speed < -0.8;
}
