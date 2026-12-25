// Small building blocks shared by everything in the world.
import * as THREE from "three";

export type Update = (t: number) => void;

export const hex = (color: number) => `#${color.toString(16).padStart(6, "0")}`;

export function createKit() {
  const cache = new Map<string, THREE.MeshStandardMaterial>();
  const cached = (key: string, make: () => THREE.MeshStandardMaterial) => {
    let material = cache.get(key);
    if (!material) cache.set(key, (material = make()));
    return material;
  };

  const mat = {
    solid: (color: number) =>
      cached(`s${color}`, () => new THREE.MeshStandardMaterial({ color, roughness: 0.75, metalness: 0.15 })),
    glow: (color: number, strength = 1.6) =>
      cached(
        `g${color}-${strength}`,
        () => new THREE.MeshStandardMaterial({ color: 0x000000, emissive: color, emissiveIntensity: strength }),
      ),
    clear: (color: number, opacity: number) =>
      new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false, side: THREE.DoubleSide }),
  };

  const add = <T extends THREE.Object3D>(parent: THREE.Object3D, object: T, x = 0, y = 0, z = 0) => {
    object.position.set(x, y, z);
    parent.add(object);
    return object;
  };
  const mesh = (p: THREE.Object3D, geometry: THREE.BufferGeometry, m: THREE.Material, x = 0, y = 0, z = 0) =>
    add(p, new THREE.Mesh(geometry, m), x, y, z);
  const box = (p: THREE.Object3D, w: number, h: number, d: number, m: THREE.Material, x = 0, y = 0, z = 0) =>
    mesh(p, new THREE.BoxGeometry(w, h, d), m, x, y, z);
  const cylinder = (p: THREE.Object3D, top: number, bottom: number, h: number, m: THREE.Material, x = 0, y = 0, z = 0) =>
    mesh(p, new THREE.CylinderGeometry(top, bottom, h, 24), m, x, y, z);
  const ball = (p: THREE.Object3D, r: number, m: THREE.Material, x = 0, y = 0, z = 0) =>
    mesh(p, new THREE.IcosahedronGeometry(r, 1), m, x, y, z);
  const ring = (p: THREE.Object3D, r: number, tube: number, m: THREE.Material, x = 0, y = 0, z = 0) => {
    const torus = mesh(p, new THREE.TorusGeometry(r, tube, 8, 72), m, x, y, z);
    torus.rotation.x = Math.PI / 2;
    return torus;
  };

  /** Draws on a canvas and turns it into a texture, for anything with writing on it */
  const paint = (width: number, height: number, draw: (g: CanvasRenderingContext2D) => void) => {
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    draw(canvas.getContext("2d")!);
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 4;
    return texture;
  };

  /** A flat picture in the world. Slightly dimmed so white paper does not glow. */
  const panel = (p: THREE.Object3D, w: number, h: number, map: THREE.Texture, x = 0, y = 0, z = 0) =>
    mesh(p, new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map, color: 0xc4c4c4, transparent: true }), x, y, z) as
      THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>;

  /** A picture that always faces the camera */
  const sprite = (map: THREE.Texture, width: number, height: number) => {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map, fog: false }));
    s.scale.set(width, height, 1);
    return s;
  };

  const sign = (text: string, color: number, width = 7) =>
    sprite(
      paint(640, 144, (g) => {
        g.fillStyle = "rgba(10,13,20,0.92)";
        g.beginPath();
        g.roundRect(8, 8, 624, 128, 26);
        g.fill();
        g.lineWidth = 8;
        g.strokeStyle = hex(color);
        g.stroke();
        g.fillStyle = "#f3f6fb";
        g.font = "800 58px system-ui, sans-serif";
        g.textAlign = "center";
        g.textBaseline = "middle";
        g.fillText(text, 320, 76, 590);
      }),
      width,
      (width * 144) / 640,
    );

  return { mat, add, mesh, box, cylinder, ball, ring, paint, panel, sprite, sign };
}

export type Kit = ReturnType<typeof createKit>;
