// One building per area of work, shaped like the work itself. Each returns its animation step.
import * as THREE from "three";
import { hex, type Kit, type Update } from "./kit";
import type { Station, StationKind } from "./stations";

type Builder = (kit: Kit, g: THREE.Group, s: Station) => Update;

/** Height of each station's name sign */
export const signHeight: Record<StationKind, number> = {
  invoice: 8,
  ledger: 8.2,
  vision: 9.2,
  voice: 7.2,
  forecast: 7,
  assistant: 7.4,
  agents: 7,
  contact: 6,
};

/** Where the suspended load hangs, relative to the Watchtower. The cameras check who walks under it. */
export const LOAD = { x: 4.6, z: 2 };

export const builders: Record<StationKind, Builder> = {
  // A giant invoice being checked, and a belt that pulls exceptions aside
  invoice(kit, g, s) {
    const { mat, add, box, cylinder, paint, panel } = kit;
    const sheet = add(g, new THREE.Group(), -1, 0, -2.8);
    box(sheet, 4.8, 6.2, 0.25, mat.solid(0x64748b), 0, 3.5, 0);
    const face = paint(512, 660, (c) => {
      c.fillStyle = "#eef2f7";
      c.fillRect(0, 0, 512, 660);
      c.fillStyle = "#0f172a";
      c.font = "800 70px system-ui, sans-serif";
      c.fillText("INVOICE", 36, 92);
      c.fillStyle = "#475569";
      c.font = "600 28px system-ui, sans-serif";
      c.fillText("No. 1042  ·  PO 5581", 36, 138);
      c.fillStyle = "#16a34a";
      c.fillRect(36, 160, 440, 10);
      const rows = [["Steel bolts", "1,200"], ["Hex nuts", "840"], ["Washers", "310"], ["Anchor plates", "2,450"]];
      c.font = "600 34px system-ui, sans-serif";
      rows.forEach(([name, value], i) => {
        const y = 236 + i * 72;
        c.fillStyle = "#1e293b";
        c.textAlign = "left";
        c.fillText(name, 36, y);
        c.textAlign = "right";
        c.fillText(value, 476, y);
        c.fillStyle = "#cbd5e1";
        c.fillRect(36, y + 20, 440, 3);
      });
      c.fillStyle = "#0f172a";
      c.font = "800 44px system-ui, sans-serif";
      c.textAlign = "left";
      c.fillText("TOTAL", 36, 590);
      c.textAlign = "right";
      c.fillText("4,800", 476, 590);
    });
    panel(sheet, 4.5, 5.8, face, 0, 3.5, 0.14);
    const scan = box(sheet, 4.6, 0.08, 0.06, mat.glow(s.color, 2.2), 0, 3, 0.18);

    const stampFace = (text: string, color: string) =>
      paint(440, 180, (c) => {
        c.strokeStyle = color;
        c.lineWidth = 16;
        c.strokeRect(12, 12, 416, 156);
        c.fillStyle = color;
        c.font = "900 84px system-ui, sans-serif";
        c.textAlign = "center";
        c.textBaseline = "middle";
        c.fillText(text, 220, 96, 390);
      });
    const stamps = [stampFace("MATCHED", "#15803d"), stampFace("ON HOLD", "#c2410c")];
    const stamp = panel(sheet, 3, 1.2, stamps[0], 0.3, 2.3, 0.22);
    stamp.rotation.z = 0.22;

    box(g, 10, 0.4, 1.8, mat.solid(0x2a3448), 0, 0.8, 1);
    for (let x = -4.5; x <= 4.5; x += 1.5) cylinder(g, 0.18, 0.18, 2, mat.solid(0x475571), x, 0.5, 1).rotation.x = Math.PI / 2;
    for (const z of [0, 2]) box(g, 0.3, 2.6, 0.3, mat.glow(s.color, 1.3), 0, 1.9, z);
    box(g, 0.4, 0.3, 2.3, mat.glow(s.color, 1.3), 0, 3.2, 1);
    box(g, 0.08, 2, 1.7, mat.clear(s.color, 0.18), 0, 2, 1);

    // Trays: approved on the right, exceptions set aside behind
    for (let i = 0; i < 4; i++) box(g, 1.3, 0.1, 1.5, mat.solid(0xcbd5e1), 5.9, 0.3 + i * 0.13, 1);
    box(g, 1.6, 0.16, 1.8, mat.glow(s.color, 0.9), 5.9, 0.1, 1);
    for (let i = 0; i < 2; i++) box(g, 1.3, 0.1, 1.5, mat.solid(0xcbd5e1), 3.8, 0.3 + i * 0.13, -1.7);
    box(g, 1.6, 0.16, 1.8, mat.glow(0xfbbf24, 1), 3.8, 0.1, -1.7);

    const docs = [0, 1, 2].map(() => {
      const doc = add(g, new THREE.Group(), 0, 1.1, 1);
      box(doc, 1, 0.1, 1.3, mat.solid(0xdbe2ec));
      for (const z of [-0.3, 0, 0.3]) box(doc, 0.7, 0.03, 0.1, mat.solid(0x64748b), 0, 0.07, z);
      return doc;
    });

    return (t) => {
      docs.forEach((doc, i) => {
        const travel = t * 1.8 + i * 3.1;
        const x = -4.8 + (travel % 9.3);
        const exception = (Math.floor(travel / 9.3) * 3 + i) % 4 === 3;
        const turn = exception ? THREE.MathUtils.clamp((x - 0.6) / 3, 0, 1) : 0;
        doc.position.set(Math.min(x, exception ? 3.8 : 9), 1.1, 1 - turn * 2.7);
      });
      scan.position.y = 3.5 + Math.sin(t * 1.4) * 2.7;
      const cycle = t % 8;
      const verdict = cycle < 4 ? 0 : 1;
      if (stamp.material.map !== stamps[verdict]) stamp.material.map = stamps[verdict];
      const since = cycle % 4;
      stamp.visible = since > 1;
      stamp.scale.setScalar(1 + Math.max(0, 1.25 - since) * 3);
    };
  },

  // Two ledgers, rows matched across them, and a balance that settles
  ledger(kit, g, s) {
    const { mat, add, box, cylinder, paint, panel } = kit;
    const book = (x: number, cover: number, title: string) => {
      const b = add(g, new THREE.Group(), x, 0, -1);
      box(b, 2.3, 6, 2.2, mat.solid(0xd6cdb4), 0, 3.1, 0);
      for (const side of [-1.25, 1.25]) box(b, 0.22, 6.4, 2.6, mat.solid(cover), side, 3.2, 0);
      box(b, 2.72, 6.4, 0.3, mat.solid(cover), 0, 3.2, 1.2);
      for (const y of [0.7, 1, 5.5, 5.8]) box(b, 2.74, 0.12, 0.32, mat.glow(0xf5b942, 0.6), 0, y, 1.21);
      const label = paint(300, 420, (c) => {
        c.fillStyle = hex(cover);
        c.fillRect(0, 0, 300, 420);
        c.fillStyle = "#f8fafc";
        c.textAlign = "center";
        c.font = "900 54px system-ui, sans-serif";
        c.fillText(title, 150, 70, 270);
        c.font = "600 34px system-ui, sans-serif";
        c.fillText("LEDGER", 150, 118);
        c.fillStyle = "rgba(248,250,252,0.55)";
        for (let i = 0; i < 6; i++) c.fillRect(40, 170 + i * 40, i % 2 ? 170 : 220, 10);
      });
      panel(b, 2.3, 3.6, label, 0, 3.3, 1.36);
    };
    book(-3.1, 0x1d4ed8, "BUYER");
    book(3.1, 0x7c2d12, "SUPPLIER");

    const rows = [0, 1, 2, 3].map((i) => {
      const y = 2 + i * 1;
      const odd = i === 1;
      const beam = box(g, 3.4, 0.14, 0.14, mat.glow(odd ? 0xfbbf24 : 0x4ade80, 2), 0, y, 0);
      const gap = odd ? box(g, 0.7, 0.34, 0.34, mat.solid(0x07090f), 0, y, 0) : null;
      return { beam, gap };
    });

    // Balance scale
    cylinder(g, 0.9, 1.1, 0.3, mat.solid(0x334155), 0, 0.15, 2.4);
    cylinder(g, 0.14, 0.18, 2.6, mat.solid(0x94a3b8), 0, 1.5, 2.4);
    const arm = box(g, 4, 0.14, 0.14, mat.glow(s.color, 1.1), 0, 2.85, 2.4);
    const pans = [-1, 1].map((side) => {
      const pan = add(g, new THREE.Group(), side * 2, 2.85, 2.4);
      cylinder(pan, 0.03, 0.03, 1, mat.solid(0x94a3b8), 0, -0.5, 0);
      cylinder(pan, 0.75, 0.6, 0.14, mat.solid(0x64748b), 0, -1.05, 0);
      for (let i = 0; i < 4; i++) cylinder(pan, 0.3, 0.3, 0.12, mat.solid(0xf5b942), side * 0.1, -0.9 + i * 0.13, 0);
      return pan;
    });

    return (t) => {
      const cycle = t % 7;
      rows.forEach(({ beam, gap }, i) => {
        const grown = THREE.MathUtils.clamp((cycle - i * 0.8) * 1.6, 0, 1);
        beam.visible = grown > 0;
        beam.scale.x = Math.max(grown, 0.001);
        beam.position.x = -1.7 * (1 - grown);
        if (gap) gap.visible = grown > 0.55;
      });
      const tilt = cycle < 5 ? Math.sin(cycle * 2.6) * 0.3 * (1 - cycle / 5) : 0;
      arm.rotation.z = tilt;
      pans.forEach((pan, i) => {
        const side = i ? 1 : -1;
        pan.position.set(side * 2 * Math.cos(tilt), 2.85 + side * 2 * Math.sin(tilt), 2.4);
      });
    };
  },

  // A camera tower with a sweeping view, and a crane with a suspended load
  vision(kit, g, s) {
    const { mat, add, mesh, box, cylinder, ball, paint, sprite } = kit;
    for (const x of [-1, 1])
      for (const z of [-1, 1]) {
        const leg = cylinder(g, 0.12, 0.16, 5.4, mat.solid(0x64748b), x * 1.05, 2.65, z * 1.05 - 0.6);
        leg.rotation.set(-z * 0.12, 0, x * 0.12);
      }
    for (const [y, w] of [[1.6, 2.5], [3.4, 2.05]]) {
      for (const side of [-1, 1]) {
        box(g, w, 0.1, 0.1, mat.solid(0x475569), 0, y, -0.6 + (side * w) / 2);
        box(g, 0.1, 0.1, w, mat.solid(0x475569), (side * w) / 2, y, -0.6);
      }
    }
    box(g, 2.8, 0.25, 2.8, mat.solid(0x8b6f2a), 0, 5.35, -0.6);
    box(g, 2.82, 0.08, 2.82, mat.glow(s.color, 0.8), 0, 5.5, -0.6);

    const head = add(g, new THREE.Group(), 0, 6.5, -0.6);
    head.rotation.order = "YXZ";
    box(head, 1.6, 1.15, 2.3, mat.solid(0xcbd5e1));
    box(head, 1.85, 0.16, 2.7, mat.solid(0x94a3b8), 0, 0.68, 0.2);
    cylinder(head, 0.5, 0.5, 0.5, mat.solid(0x0f172a), 0, 0, 1.35).rotation.x = Math.PI / 2;
    mesh(head, new THREE.TorusGeometry(0.36, 0.07, 8, 32), mat.glow(0x7dd3fc, 1.8), 0, 0, 1.62);
    const led = ball(head, 0.12, mat.glow(0xff4d4d, 3), 0.55, 0.3, 1.18);
    const cone = new THREE.ConeGeometry(2.4, 7.5, 32, 1, true).rotateX(-Math.PI / 2).translate(0, 0, 3.75);
    mesh(head, cone, mat.clear(s.color, 0.07), 0, 0, 1.6);

    // Crane with a suspended load
    cylinder(g, 0.2, 0.25, 5.6, mat.solid(0x8b6f2a), LOAD.x, 2.8, -2);
    box(g, 0.3, 0.3, 4.6, mat.solid(0x8b6f2a), LOAD.x, 5.6, 0);
    const hook = add(g, new THREE.Group(), LOAD.x, 5.6, LOAD.z);
    cylinder(hook, 0.04, 0.04, 2.4, mat.solid(0x94a3b8), 0, -1.2, 0);
    box(hook, 1.7, 1, 1.2, mat.solid(0xb45309), 0, -2.9, 0);
    // Marked danger area under it
    const zone = mesh(g, new THREE.RingGeometry(1.25, 1.45, 4, 1), mat.clear(0xfbbf24, 0.7), LOAD.x, 0.07, LOAD.z);
    zone.rotation.set(-Math.PI / 2, 0, Math.PI / 4);

    // Conversation safety: messages checked before they get through
    const bubble = (text: string, color: string) =>
      paint(420, 150, (c) => {
        c.fillStyle = "rgba(10,13,20,0.9)";
        c.beginPath();
        c.roundRect(8, 8, 404, 110, 40);
        c.moveTo(80, 116);
        c.lineTo(60, 146);
        c.lineTo(130, 116);
        c.fill();
        c.fillStyle = color;
        c.font = "800 46px system-ui, sans-serif";
        c.textAlign = "center";
        c.textBaseline = "middle";
        c.fillText(text, 210, 66, 370);
      });
    const verdicts = [bubble("✓ message ok", "#4ade80"), bubble("⚠ blocked", "#ff6b6b")];
    const chat = add(g, sprite(verdicts[0], 2.8, 1), -3.9, 3, 1.4);

    return (t) => {
      head.rotation.set(0.5, Math.sin(t * 0.55) * 1.1, 0);
      led.visible = t % 1 < 0.6;
      hook.rotation.z = Math.sin(t * 1.1) * 0.06;
      chat.material.map = verdicts[t % 5 < 3 ? 0 : 1];
      chat.position.y = 3 + Math.sin(t * 1.5) * 0.15;
    };
  },

  // A giant headset with a microphone, speaking
  voice(kit, g, s) {
    const { mat, add, mesh, box, cylinder, ball } = kit;
    cylinder(g, 3.4, 3.8, 0.5, mat.solid(0x2a1f33), 0, 0.25, 0);
    mesh(g, new THREE.TorusGeometry(2.7, 0.34, 16, 64, Math.PI), mat.solid(0x8b5a86), 0, 2.2, 0);
    mesh(g, new THREE.TorusGeometry(3.06, 0.06, 8, 64, Math.PI), mat.glow(s.color, 1.8), 0, 2.2, 0);
    for (const side of [-1, 1]) {
      cylinder(g, 1.35, 1.35, 0.9, mat.solid(0x4a3350), side * 2.8, 1.9, 0).rotation.z = Math.PI / 2;
      cylinder(g, 1.05, 1.05, 0.4, mat.solid(0x150f1c), side * 2.2, 1.9, 0).rotation.z = Math.PI / 2;
      mesh(g, new THREE.TorusGeometry(0.8, 0.1, 8, 40), mat.glow(s.color, 2), side * 3.28, 1.9, 0).rotation.y = Math.PI / 2;
      mesh(g, new THREE.TorusGeometry(1.36, 0.07, 8, 48), mat.glow(s.color, 1), side * 2.8, 1.9, 0).rotation.y = Math.PI / 2;
    }
    const boom = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(-3, 1.5, 0.4),
      new THREE.Vector3(-3.2, 0.8, 2.8),
      new THREE.Vector3(-0.7, 1, 2.7),
    );
    mesh(g, new THREE.TubeGeometry(boom, 32, 0.13, 8), mat.solid(0x94a3b8));
    ball(g, 0.45, mat.solid(0x1f2937), -0.5, 1, 2.7);
    const tip = add(g, ball(g, 0.2, mat.glow(s.color, 3)), -0.05, 1, 2.75);

    const bars = Array.from({ length: 11 }, (_, i) => box(g, 0.2, 1, 0.2, mat.glow(s.color, 1.2), -1.5 + i * 0.3, 2, 0));
    const waves = [0, 1, 2].map(() => mesh(g, new THREE.TorusGeometry(1, 0.05, 8, 64), mat.clear(s.color, 1), 0, 2.6, -0.4));

    return (t) => {
      bars.forEach((bar, i) => {
        const h = 0.25 + Math.abs(Math.sin(t * 4 + i * 0.9) * Math.sin(t * 1.3 + i * 0.4)) * 2;
        bar.scale.y = h;
        bar.position.y = 1.9;
      });
      waves.forEach((wave, i) => {
        const phase = (t * 0.45 + i / 3) % 1;
        wave.scale.setScalar(1 + phase * 3.4);
        (wave.material as THREE.MeshBasicMaterial).opacity = (1 - phase) * 0.7;
      });
      tip.scale.setScalar(1 + Math.abs(Math.sin(t * 7)) * 0.5);
    };
  },

  // A chemist's shop, its receipts, and the forecast growing beside it
  forecast(kit, g, s) {
    const { mat, add, box, ball, paint, panel } = kit;
    const shop = add(g, new THREE.Group(), -2.6, 0, -1.2);
    box(shop, 4, 3.2, 2.6, mat.solid(0x1f3b4d), 0, 1.6, 0);
    box(shop, 4.4, 0.25, 3, mat.solid(0x0e7490), 0, 3.3, 0);
    for (let i = 0; i < 8; i++)
      box(shop, 0.5, 0.1, 1, mat.solid(i % 2 ? 0x0f766e : 0xcbd5e1), -1.75 + i * 0.5, 2.35, 1.65).rotation.x = 0.4;
    box(shop, 3.3, 1.5, 0.06, mat.glow(0x164e63, 0.7), 0, 1.1, 1.32);
    const stock = [0xf87171, 0xfbbf24, 0x4ade80, 0x60a5fa, 0xe2e8f0];
    for (let row = 0; row < 2; row++) {
      box(shop, 3.2, 0.07, 0.3, mat.solid(0x94a3b8), 0, 0.6 + row * 0.7, 1.45);
      for (let i = 0; i < 9; i++)
        box(shop, 0.24, 0.3 + ((i + row) % 3) * 0.08, 0.2, mat.solid(stock[(i * 2 + row) % 5]), -1.4 + i * 0.35, 0.82 + row * 0.7, 1.45);
    }
    box(shop, 1.5, 0.45, 0.2, mat.glow(0x4ade80, 1.8), 0, 4.2, 1.2);
    box(shop, 0.45, 1.5, 0.2, mat.glow(0x4ade80, 1.8), 0, 4.2, 1.2);

    const receipt = paint(160, 420, (c) => {
      c.fillStyle = "#eef2f7";
      c.fillRect(0, 0, 160, 420);
      c.fillStyle = "#0f172a";
      c.font = "800 30px system-ui, sans-serif";
      c.textAlign = "center";
      c.fillText("Rx", 80, 40);
      c.fillStyle = "#475569";
      for (let i = 0; i < 12; i++) {
        c.fillRect(18, 70 + i * 28, 70 + ((i * 29) % 40), 8);
        c.fillRect(120, 70 + i * 28, 24, 8);
      }
    });
    const slip = panel(g, 0.95, 2.5, receipt, -0.1, 1.45, 2.1);
    slip.rotation.x = -0.12;
    box(g, 1.2, 0.4, 0.8, mat.solid(0x334155), -0.1, 0.2, 2.2);

    const bars = Array.from({ length: 7 }, (_, i) =>
      box(g, 0.55, 1, 0.55, i < 4 ? mat.solid(0x0e7490) : mat.clear(s.color, 0.5), 0.9 + i * 0.72, 0.5, 0),
    );
    const dots = bars.map((bar) => ball(g, 0.14, mat.glow(s.color, 2.6), bar.position.x, 1, 0));
    const dashes = Array.from({ length: 18 }, () => box(g, 0.14, 0.07, 0.07, mat.glow(s.color, 1.8)));

    return (t) => {
      const heights = bars.map((bar, i) => {
        const h = 1 + i * 0.55 + Math.sin(i * 2.1) * 0.35 + (i > 3 ? Math.sin(t * 1.6 + i) * 0.3 : 0);
        bar.scale.y = h;
        bar.position.y = h / 2;
        dots[i].position.y = h + 0.4;
        return h + 0.4;
      });
      // The trend line: solid history, then dashes into the future
      dashes.forEach((dash, i) => {
        const at = ((i + 0.5) / dashes.length) * 6;
        const k = Math.floor(at);
        const x = 0.9 + at * 0.72;
        dash.position.set(x, THREE.MathUtils.lerp(heights[k], heights[k + 1], at - k), 0);
        dash.rotation.z = Math.atan2(heights[k + 1] - heights[k], 0.72);
        dash.visible = k < 4 || (Math.floor(t * 4) - i) % 3 !== 0;
      });
    };
  },

  // A library for answers from documents, with the web and a study corner beside it
  assistant(kit, g, s) {
    const { mat, add, mesh, box, cylinder, ball, paint, panel } = kit;
    box(g, 6.4, 0.3, 4.2, mat.solid(0x334155), 0, 0.15, -0.3);
    box(g, 5.9, 0.3, 3.8, mat.solid(0x475569), 0, 0.45, -0.3);
    box(g, 5, 3, 2.2, mat.solid(0x134e4a), 0, 2.1, -0.9);
    for (const x of [-2.3, -0.8, 0.8, 2.3]) {
      cylinder(g, 0.27, 0.3, 2.8, mat.solid(0xcbd5e1), x, 2, 0.9);
      box(g, 0.75, 0.2, 0.75, mat.solid(0x94a3b8), x, 3.5, 0.9);
    }
    box(g, 1.3, 1.9, 0.1, mat.glow(s.color, 0.7), 0, 1.55, 0.22);
    box(g, 5.8, 0.55, 3.4, mat.solid(0x94a3b8), 0, 3.85, -0.3);
    const gable = new THREE.Shape([new THREE.Vector2(-3.1, 0), new THREE.Vector2(3.1, 0), new THREE.Vector2(0, 1.5)]);
    mesh(g, new THREE.ExtrudeGeometry(gable, { depth: 3.5, bevelEnabled: false }), mat.solid(0x0f766e), 0, 4.12, -2.05);
    const emblem = paint(256, 128, (c) => {
      c.fillStyle = "#e2e8f0";
      for (const side of [-1, 1]) {
        c.beginPath();
        c.moveTo(128, 40);
        c.quadraticCurveTo(128 + side * 50, 10, 128 + side * 100, 34);
        c.lineTo(128 + side * 100, 100);
        c.quadraticCurveTo(128 + side * 50, 76, 128, 112);
        c.fill();
      }
      c.fillStyle = "#0f766e";
      c.fillRect(125, 40, 6, 72);
    });
    panel(g, 1.8, 0.9, emblem, 0, 4.7, 1.47);

    // The web: a globe
    cylinder(g, 0.4, 0.55, 1, mat.solid(0x475569), -4.2, 0.5, 0.8);
    const globe = add(g, new THREE.Group(), -4.2, 2.1, 0.8);
    ball(globe, 0.9, mat.solid(0x155e75));
    mesh(globe, new THREE.SphereGeometry(0.95, 12, 8), new THREE.MeshBasicMaterial({ color: s.color, wireframe: true }));

    // Study corner: stacked books and a graduation cap
    [0x7c2d12, 0x1e3a5f, 0x3b2a44].forEach((color, i) => {
      box(g, 1.9, 0.42, 1.4, mat.solid(color), 4.2, 0.25 + i * 0.44, 0.8).rotation.y = (i - 1) * 0.18;
    });
    const cap = add(g, new THREE.Group(), 4.2, 2.1, 0.8);
    cylinder(cap, 0.45, 0.55, 0.45, mat.solid(0x111827), 0, -0.2, 0);
    box(cap, 1.6, 0.12, 1.6, mat.solid(0x111827), 0, 0.08, 0).rotation.y = Math.PI / 4;
    ball(cap, 0.12, mat.glow(0xf5b942, 2), 0, 0.2, 0);
    box(cap, 0.07, 0.75, 0.07, mat.glow(0xf5b942, 1.2), 0.85, -0.25, 0);
    box(cap, 0.85, 0.05, 0.05, mat.glow(0xf5b942, 1.2), 0.42, 0.16, 0);

    const pages = [0, 1, 2, 3].map(() => {
      const page = add(g, new THREE.Group());
      box(page, 0.8, 1, 0.05, mat.solid(0xdbe2ec));
      for (const y of [0.25, 0, -0.25]) box(page, 0.55, 0.06, 0.02, mat.glow(s.color, 1), 0, y, 0.04);
      return page;
    });

    return (t) => {
      globe.rotation.y = t * 0.8;
      cap.position.y = 2.1 + Math.sin(t * 1.8) * 0.18;
      pages.forEach((page, i) => {
        const a = t * 0.45 + (i * Math.PI) / 2;
        page.position.set(Math.cos(a) * 4, 5 + Math.sin(t + i) * 0.3, Math.sin(a) * 2.4 - 0.3);
        page.rotation.y = -a + Math.PI / 2;
      });
    };
  },

  // A workshop where a supervisor robot hands work to its specialists
  agents(kit, g, s) {
    const { mat, add, mesh, box, cylinder, ball } = kit;
    box(g, 6.6, 2.8, 2.2, mat.solid(0x2e2250), 0, 1.4, -2.4);
    const tooth = new THREE.Shape([new THREE.Vector2(0, 0), new THREE.Vector2(2.2, 0), new THREE.Vector2(0, 1.2)]);
    for (const x of [-3.3, -1.1, 1.1]) {
      mesh(g, new THREE.ExtrudeGeometry(tooth, { depth: 2.2, bevelEnabled: false }), mat.solid(0x453478), x, 2.8, -3.5);
      box(g, 0.08, 0.9, 1.9, mat.glow(s.color, 0.8), x + 0.05, 3.3, -2.4);
    }
    const gear = add(g, new THREE.Group(), 2, 1.6, -1.2);
    mesh(gear, new THREE.TorusGeometry(0.65, 0.2, 8, 32), mat.glow(s.color, 0.9));
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      box(gear, 0.26, 0.34, 0.2, mat.glow(s.color, 0.9), Math.cos(a) * 0.95, Math.sin(a) * 0.95, 0).rotation.z = a - Math.PI / 2;
    }

    const robot = (x: number, z: number, scale: number, body: number) => {
      const r = add(g, new THREE.Group(), x, 0, z);
      r.scale.setScalar(scale);
      box(r, 1.2, 1.3, 0.9, mat.solid(body), 0, 1.25, 0);
      box(r, 0.95, 0.75, 0.8, mat.solid(0xcbd5e1), 0, 2.35, 0);
      for (const side of [-0.22, 0.22]) ball(r, 0.11, mat.glow(0x7dd3fc, 2.6), side, 2.4, 0.42);
      for (const side of [-0.82, 0.82]) box(r, 0.24, 1, 0.3, mat.solid(0x94a3b8), side, 1.3, 0);
      for (const side of [-0.3, 0.3]) box(r, 0.36, 0.6, 0.45, mat.solid(0x475569), side, 0.3, 0);
      cylinder(r, 0.03, 0.03, 0.5, mat.solid(0x94a3b8), 0, 2.95, 0);
      ball(r, 0.12, mat.glow(s.color, 3), 0, 3.25, 0);
      box(r, 0.5, 0.3, 0.05, mat.glow(s.color, 1.2), 0, 1.35, 0.47);
      return r;
    };
    const boss = robot(0, 0.4, 1.15, 0x7c5cd6);
    const spots = [[-3.6, 2], [0, 3.6], [3.6, 2]];
    const team = spots.map(([x, z]) => robot(x, z, 0.65, 0x4c3a8a));
    const from = new THREE.Vector3(0, 1.6, 1);
    const packets = spots.map(([x, z]) => {
      const to = new THREE.Vector3(x, 0.9, z);
      const line = new THREE.BufferGeometry().setFromPoints([from, to]);
      g.add(new THREE.Line(line, new THREE.LineBasicMaterial({ color: s.color })));
      return { to, dot: ball(g, 0.17, mat.glow(s.color, 3)) };
    });

    return (t) => {
      gear.rotation.z = t * 0.7;
      boss.rotation.y = Math.sin(t * 0.7) * 0.5;
      team.forEach((worker, i) => (worker.position.y = Math.abs(Math.sin(t * 2.2 + i * 2)) * 0.25));
      packets.forEach(({ to, dot }, i) => {
        const phase = (t * 0.6 + i / 3) % 2;
        dot.position.lerpVectors(from, to, phase < 1 ? phase : 2 - phase);
      });
    };
  },

  // A mailbox with its flag up and letters on the way
  contact(kit, g, s) {
    const { mat, add, mesh, box, cylinder, ball, paint, panel } = kit;
    const mailbox = add(g, new THREE.Group());
    mailbox.scale.setScalar(1.45);
    cylinder(mailbox, 0.18, 0.24, 1.6, mat.solid(0x64748b), 0, 0.8, 0);
    box(mailbox, 2.4, 0.9, 1.4, mat.solid(0x9a3412), 0, 2.05, 0);
    const roof = new THREE.CylinderGeometry(0.7, 0.7, 2.4, 24, 1, false, 0, Math.PI).rotateZ(Math.PI / 2);
    mesh(mailbox, roof, mat.solid(0xc2410c), 0, 2.5, 0);
    box(mailbox, 1.2, 0.14, 0.05, mat.glow(s.color, 2), 0, 2.35, 0.72);
    const flag = add(mailbox, new THREE.Group(), 1.28, 2.3, 0);
    box(flag, 0.08, 1.3, 0.08, mat.solid(0xcbd5e1), 0, 0.65, 0);
    box(flag, 0.08, 0.45, 0.7, mat.glow(s.color, 2), 0, 1.1, 0.38);

    const letter = paint(200, 130, (c) => {
      c.fillStyle = "#eef2f7";
      c.fillRect(0, 0, 200, 130);
      c.strokeStyle = "#475569";
      c.lineWidth = 8;
      c.strokeRect(4, 4, 192, 122);
      c.beginPath();
      c.moveTo(4, 4);
      c.lineTo(100, 76);
      c.lineTo(196, 4);
      c.stroke();
    });
    const letters = [0, 1, 2].map(() => panel(g, 1, 0.65, letter));
    const beam = mesh(g, new THREE.CylinderGeometry(0.3, 0.8, 8, 24, 1, true), mat.clear(s.color, 0.05), 0, 8.5, 0);
    const marker = ball(g, 0.3, mat.glow(s.color, 2.2), 0, 5, 0);

    return (t) => {
      flag.rotation.x = -Math.max(0, Math.sin(t * 0.9)) * 0.5;
      letters.forEach((l, i) => {
        const a = t * 0.8 + (i * Math.PI * 2) / 3;
        l.position.set(Math.cos(a) * 3, 3 + Math.sin(a * 2) * 0.7, Math.sin(a) * 2);
        l.rotation.y = Math.sin(a) * 0.5;
        l.rotation.z = Math.sin(a) * 0.2;
      });
      beam.rotation.y = t;
      marker.position.y = 5 + Math.sin(t * 2.4) * 0.25;
    };
  },
};
