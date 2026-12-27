// Three-dimensional Car Models. The shapes are built from the numbers below, no model files are needed.
// Units are metres: x points to the front of the car, y up, z to its right side.
import * as THREE from '../vendor/three.module.js';
import { carSvg } from './cars.js';

const SPECS = {
  sedan: {
    hl: 2.36, w: 0.93, plan: 4.6, sill: 0.21, crown: 0.075, front: 1.42, rear: -1.4, tire: 0.34, arch: 0.4, spokes: 5,
    shoulder: [[-2.36, 0.88], [-2.1, 0.97], [-1.4, 0.97], [0, 0.93], [1, 0.92], [1.6, 0.84], [2.1, 0.72], [2.36, 0.62]],
    cabin: { base: [-1.86, 1.2], roof: [-0.78, 0.22], w: [0.83, 0.6], top: 1.43, round: 1.25 },
    pillarB: -0.12, doors: [0.86, -0.12, -0.97], handles: [0.08, -0.82], lip: 0.012,
    lamp: { v0: 0.66, v1: 0.88, a: 17, b: 50 }, tail: { v0: 0.68, v1: 0.86, a: 0, b: 48 }, grille: 13,
  },
  suv: {
    hl: 2.34, w: 0.97, plan: 5.2, sill: 0.31, crown: 0.08, front: 1.42, rear: -1.4, tire: 0.4, arch: 0.47, spokes: 6,
    shoulder: [[-2.34, 1.06], [-2, 1.13], [-1, 1.12], [0, 1.09], [1, 1.08], [1.6, 1.03], [2.1, 0.94], [2.34, 0.84]],
    cabin: { base: [-2.26, 1.16], roof: [-1.92, 0.3], w: [0.87, 0.68], top: 1.75, round: 1.55 },
    pillarB: -0.1, pillarD: -1.42, doors: [0.86, -0.1, -0.94], handles: [0.1, -0.78], lip: 0.04,
    lamp: { v0: 0.72, v1: 0.88, a: 17, b: 50 }, tail: { v0: 0.6, v1: 0.88, a: 20, b: 50 }, grille: 15,
  },
  coupe: {
    hl: 2.28, w: 0.95, plan: 4, sill: 0.17, crown: 0.07, front: 1.38, rear: -1.34, tire: 0.35, arch: 0.405, spokes: 5,
    shoulder: [[-2.28, 0.84], [-2.05, 0.92], [-1.35, 0.93], [-0.4, 0.84], [0.6, 0.82], [1.38, 0.8], [2, 0.64], [2.28, 0.52]],
    cabin: { base: [-1.9, 1.02], roof: [-0.72, 0.02], w: [0.8, 0.54], top: 1.25, round: 1.3 },
    pillarB: -0.52, doors: [0.8, -0.52], handles: [-0.32], lip: 0.012,
    lamp: { v0: 0.68, v1: 0.88, a: 22, b: 54 }, tail: { v0: 0.72, v1: 0.84, a: 0, b: 48 }, grille: 10,
  },
};

const rad = (deg) => (deg * Math.PI) / 180;
const lerp = (a, b, t) => a + (b - a) * t;

// Smooth curve through points without overshooting between them.
function curve(points) {
  const n = points.length;
  const slope = points.slice(1).map((p, i) => (p[1] - points[i][1]) / (p[0] - points[i][0]));
  const m = points.map((_, i) => {
    if (i === 0) return slope[0];
    if (i === n - 1) return slope[n - 2];
    return slope[i - 1] * slope[i] <= 0 ? 0 : (2 * slope[i - 1] * slope[i]) / (slope[i - 1] + slope[i]);
  });
  return (x) => {
    if (x <= points[0][0]) return points[0][1];
    if (x >= points[n - 1][0]) return points[n - 1][1];
    let i = 0;
    while (x > points[i + 1][0]) i++;
    const h = points[i + 1][0] - points[i][0];
    const t = (x - points[i][0]) / h;
    const [t2, t3] = [t * t, t * t * t];
    return (2 * t3 - 3 * t2 + 1) * points[i][1] + (t3 - 2 * t2 + t) * h * m[i] + (3 * t2 - 2 * t3) * points[i + 1][1] + (t3 - t2) * h * m[i + 1];
  };
}

// A grid of points turned into a surface. `pick(col, row)` chooses the material of each cell.
function surface(cols, rows, at, pick) {
  const pos = new Float32Array(cols * rows * 3);
  for (let c = 0; c < cols; c++) for (let r = 0; r < rows; r++) pos.set(at(c, r), (c * rows + r) * 3);
  const groups = [];
  for (let c = 0; c < cols - 1; c++) for (let r = 0; r < rows - 1; r++) {
    const a = c * rows + r;
    (groups[pick ? pick(c, r) : 0] ??= []).push(a, a + 1, a + rows, a + 1, a + rows + 1, a + rows);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setIndex(groups.flat());
  g.computeVertexNormals();
  let start = 0;
  groups.forEach((list, i) => { g.addGroup(start, list.length, i); start += list.length; });
  return g;
}

/* Materials shared by all cars */
const paint = new THREE.MeshPhysicalMaterial({ side: THREE.DoubleSide });
const glass = new THREE.MeshPhysicalMaterial({ side: THREE.DoubleSide, metalness: 0, roughness: 0.04, clearcoat: 1, clearcoatRoughness: 0.03 });
const black = new THREE.MeshStandardMaterial({ color: '#0c0d0e', roughness: 0.55, side: THREE.DoubleSide });
const dark = new THREE.MeshBasicMaterial({ color: '#050506', side: THREE.DoubleSide });
const rubber = new THREE.MeshStandardMaterial({ color: '#141516', roughness: 0.85 });
const alloy = new THREE.MeshStandardMaterial({ color: '#e3e6e9', metalness: 1, roughness: 0.3, envMapIntensity: 1.7 });
const steel = new THREE.MeshStandardMaterial({ color: '#6d7175', metalness: 1, roughness: 0.4, side: THREE.DoubleSide });
const lampGlass = new THREE.MeshPhysicalMaterial({ color: '#dfe6ea', emissive: '#ffffff', emissiveIntensity: 0.25, roughness: 0.08, metalness: 0.4, clearcoat: 1, side: THREE.DoubleSide });
const tailGlass = new THREE.MeshPhysicalMaterial({ color: '#8e0c12', emissive: '#b00710', emissiveIntensity: 0.35, roughness: 0.1, clearcoat: 1, side: THREE.DoubleSide });

const FINISH = {
  gloss: { roughness: 0.32, metalness: 0.25, clearcoat: 1, clearcoatRoughness: 0.03, iridescence: 0, iridescenceIOR: 1.3 },
  satin: { roughness: 0.42, metalness: 0.35, clearcoat: 0.35, clearcoatRoughness: 0.4, iridescence: 0, iridescenceIOR: 1.3 },
  matte: { roughness: 0.78, metalness: 0.05, clearcoat: 0, clearcoatRoughness: 0, iridescence: 0, iridescenceIOR: 1.3 },
  metallic: { roughness: 0.3, metalness: 0.85, clearcoat: 1, clearcoatRoughness: 0.05, iridescence: 0, iridescenceIOR: 1.3 },
  pearl: { roughness: 0.34, metalness: 0.4, clearcoat: 1, clearcoatRoughness: 0.05, iridescence: 0.55, iridescenceIOR: 1.35 },
  special: { roughness: 0.26, metalness: 0.75, clearcoat: 1, clearcoatRoughness: 0.03, iridescence: 0.45, iridescenceIOR: 1.6 },
};

function buildCar(s) {
  const car = new THREE.Group();
  const add = (geometry, material, parent = car) => {
    const mesh = new THREE.Mesh(geometry, material);
    parent.add(mesh);
    return mesh;
  };
  const shoulder = curve(s.shoulder);
  const side = curve([[0, 0.95], [0.12, 0.972], [0.5, 1], [0.82, 0.985], [1, 0.94]]);
  const plan = (a, n) => Math.max(0, 1 - Math.abs(a) ** n) ** (1 / n);
  const wheels = [s.front, s.rear];

  // Lower edge of the body: the sill, raised in a circle around each wheel.
  const bottom = (x) => {
    for (const w of wheels) if (Math.abs(x - w) < s.arch) return s.tire + Math.sqrt(s.arch ** 2 - (x - w) ** 2);
    return s.sill + 0.05 * Math.max(0, (Math.abs(x) - 1.8) / 0.55);
  };
  const lean = (x, v) => 1 - (0.045 * Math.max(0, 0.35 - v) / 0.35 + 0.05 * Math.max(0, (v - 0.35) / 0.65) ** 2) * Math.abs(x / s.hl) ** 6;
  // A point on the body side: x along the car, v from the lower edge (0) to the shoulder (1).
  const bodyPoint = (x, v, z = 1) => {
    const y = lerp(bottom(x), shoulder(x), v);
    // The shape depends on the real height, so the wheel arches do not dent the panels.
    const h = (y - s.sill) / (shoulder(x) - s.sill);
    return [x * lean(x, h), y, z * s.w * side(h) * plan(x / s.hl, s.plan)];
  };

  const xs = [];
  for (let i = 0; i <= 90; i++) { const c = Math.cos((i / 90) * Math.PI); xs.push(s.hl * Math.sign(c) * Math.abs(c) ** (2 / s.plan)); }
  for (let i = 1; i < 90; i++) xs.push(lerp(-s.hl, s.hl, i / 90));
  for (const w of wheels) {
    for (const e of [-1, 1]) xs.push(w + e * (s.arch + 1e-4), w + e * (s.arch - 1e-4));
    for (let i = 1; i < 24; i++) xs.push(w - s.arch * Math.cos((i / 24) * Math.PI));
  }
  xs.sort((a, b) => a - b);

  const SIDE = 18, TOP = 26; // rows on each side and over the top
  const rows = SIDE * 2 + TOP + 1;
  const bodyAt = (c, r) => {
    const x = xs[c];
    if (r <= SIDE) return bodyPoint(x, r / SIDE, 1);
    if (r >= SIDE + TOP) return bodyPoint(x, (rows - 1 - r) / SIDE, -1);
    const t = Math.cos(((r - SIDE) / TOP) * Math.PI);
    const [px, py, pz] = bodyPoint(x, 1, 1);
    return [px, py + s.crown * plan(x / s.hl, s.plan) * Math.sqrt(1 - t ** 4), pz * t];
  };
  const sillCell = (c, r) => (Math.min(r, rows - 2 - r) < 2 ? 1 : 0);
  add(surface(xs.length, rows, bodyAt, sillCell), [paint, black]);

  /* Cabin: glass with painted roof and pillars */
  const k = s.cabin;
  const as = [];
  for (let i = 0; i <= 100; i++) { const c = Math.cos((i / 100) * Math.PI); as.push(Math.sign(c) * Math.abs(c) ** (2 / 5)); }
  for (let i = 1; i < 60; i++) as.push(lerp(-1, 1, i / 60));
  const edge = (x, v) => { // position along the cabin for a given x at height v
    const f = v ** k.round;
    const [r, fr] = [lerp(k.base[0], k.roof[0], f), lerp(k.base[1], k.roof[1], f)];
    return (x - (r + fr) / 2) / ((fr - r) / 2);
  };
  for (const e of [-0.035, 0.035]) as.push(edge(s.pillarB + e, 0.4));
  as.sort((a, b) => a - b);
  const CS = 20, CT = 20;
  const cabRows = CS * 2 + CT + 1;
  const cabPoint = (a, v, z = 1) => {
    const f = v ** k.round;
    const r = lerp(k.base[0], k.roof[0], f), fr = lerp(k.base[1], k.roof[1], f);
    const x = (r + fr) / 2 + ((fr - r) / 2) * a;
    const y0 = shoulder(x) - 0.03 + s.crown * 0.55 * (1 - plan(a, 5));
    return [x, lerp(y0, k.top - 0.05 - 0.035 * a * a, v), z * lerp(k.w[0], k.w[1], v ** 1.25) * plan(a, 5)];
  };
  const cabAt = (c, r) => {
    if (r <= CS) return cabPoint(as[c], r / CS, 1);
    if (r >= CS + CT) return cabPoint(as[c], (cabRows - 1 - r) / CS, -1);
    const t = Math.cos(((r - CS) / CT) * Math.PI);
    const [x, y, z] = cabPoint(as[c], 1, 1);
    return [x, y + 0.06 * plan(as[c], 5) * (1 - Math.abs(t) ** 2.4), z * t];
  };
  const cabCell = (c, r) => {
    const v = (Math.min(r, cabRows - 2 - r) + 0.5) / CS;
    const a = (as[c] + as[c + 1]) / 2;
    const angle = (Math.acos(Math.abs(a) ** 2.5) * 180) / Math.PI; // 0 at the windshield centre, 90 at the side
    if (v > 0.9) return 0;
    if (a > 0) { if (angle > 37 && angle < 47) return 0; } else if (angle > 38 && angle < (s.pillarD ? 47 : 58)) return 0;
    if (angle >= 47 && v < 0.09) return 2;
    if (Math.abs(cabPoint(a, 0.4)[0] - s.pillarB) < 0.035) return 2;
    if (s.pillarD && Math.abs(cabPoint(a, 0.4)[0] - s.pillarD) < 0.04) return 2;
    return 1;
  };
  add(surface(as.length, cabRows, cabAt, cabCell), [paint, glass, black]);

  /* Parts that lie on the body surface: lamps, grille, door gaps */
  const angleX = (deg) => s.hl * Math.cos(rad(deg)) ** (2 / s.plan);
  const onBody = (x, v, z, lift) => {
    const p = new THREE.Vector3(...bodyPoint(x, v, z));
    const d = 0.004;
    const dx = new THREE.Vector3(...bodyPoint(x - Math.sign(x || 1) * d, v, z)).sub(p);
    const dv = new THREE.Vector3(...bodyPoint(x, v < 0.5 ? v + d : v - d, z)).sub(p).multiplyScalar(v < 0.5 ? 1 : -1);
    const n = dx.cross(dv).normalize();
    if (n.x * p.x + n.z * p.z < 0) n.negate();
    return p.addScaledVector(n, lift);
  };
  const patch = (end, a, b, low, high, material, lift = 0.006) => {
    for (const z of [1, -1]) {
      add(surface(41, 9, (c, r) => {
        const t = c / 40;
        // Near the centre line the angle must grow slowly, because the front is almost flat there.
        const deg = a < 1 ? 1e-5 + b * t ** 2.3 : lerp(a, b, t);
        return onBody(end * angleX(deg), lerp(low(t), high(t), r / 8), z, lift).toArray();
      }), material);
    }
  };
  const flat = (v) => () => v;
  const { lamp, tail } = s;
  patch(1, lamp.a, lamp.b, (t) => lamp.v0 + 0.09 * t, (t) => lamp.v1 - 0.03 * (1 - t), lampGlass, 0.008);
  patch(1, lamp.a - 1, lamp.b + 1, (t) => lamp.v0 + 0.09 * t - 0.03, (t) => lamp.v1 - 0.03 * (1 - t) + 0.02, black, 0.004);
  patch(1, 0, s.grille, (t) => 0.4 + 0.1 * t ** 6, (t) => 0.78 - 0.06 * t ** 4, black);
  for (const v of [0.48, 0.55, 0.62, 0.69]) patch(1, 0, s.grille * 0.94, flat(v), flat(v + 0.018), steel, 0.011);
  patch(1, 0, 34, (t) => 0.1 + 0.03 * t, (t) => 0.28 - 0.06 * t, black);
  patch(-1, tail.a, tail.b, (t) => tail.v0 + 0.03 * t, flat(tail.v1), tailGlass, 0.008);
  patch(-1, tail.a && tail.a - 1, tail.b + 1.2, (t) => tail.v0 + 0.03 * t - 0.025, flat(tail.v1 + 0.025), black, 0.004);
  patch(-1, 0, 36, flat(0.08), flat(0.24), black);
  patch(-1, 0, 2.6, flat(0.42), flat(0.54), lampGlass, 0.01);

  const tube = (points, radius, material) => add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), points.length * 2, radius, 6), material);
  for (const z of [1, -1]) {
    for (const x of s.doors) {
      const bend = (v) => (x === s.doors[2] ? -0.12 * Math.max(0, v - 0.55) : x > 0.5 ? 0.05 * Math.sin(v * 3) : 0);
      const from = x === s.doors[2] ? 0.62 : 0.12;
      tube(Array.from({ length: 14 }, (_, i) => { const v = lerp(from, 0.995, i / 13); return onBody(x + bend(v), v, z, 0); }), 0.0045, dark);
    }
    for (const w of wheels) {
      tube(Array.from({ length: 30 }, (_, i) => onBody(w - s.arch * 0.998 * Math.cos((i / 29) * Math.PI), 0, z, 0)), s.lip, s.lip > 0.02 ? black : paint);
    }
    for (const x of s.handles) {
      const h = add(new THREE.CapsuleGeometry(0.013, 0.15, 4, 10), paint);
      h.position.copy(onBody(x, 0.84, z, 0.014));
      h.rotation.z = Math.PI / 2;
    }
    const mx = k.base[1] - 0.36;
    const my = shoulder(mx) + 0.1;
    const cap = add(new THREE.SphereGeometry(1, 24, 16), paint);
    cap.scale.set(0.075, 0.07, 0.12);
    cap.position.set(mx, my, z * (s.w + 0.02));
    const mirror = add(new THREE.CircleGeometry(1, 24), steel);
    mirror.scale.set(0.095, 0.052, 1);
    mirror.rotation.y = -Math.PI / 2;
    mirror.position.set(mx - 0.062, my, z * (s.w + 0.02));
    const arm = add(new THREE.BoxGeometry(0.05, 0.03, 0.16), black);
    arm.position.set(mx + 0.01, my - 0.055, z * (s.w - 0.1));
  }

  /* Dark inside, so nobody sees through the wheel arches */
  const inner = add(new THREE.BoxGeometry(s.hl * 1.7, 0.42, 1.06), dark);
  inner.position.y = s.sill + 0.23;
  for (const w of wheels) for (const z of [1, -1]) {
    const liner = add(new THREE.CylinderGeometry(s.arch * 0.99, s.arch * 0.99, 0.34, 40, 1, true, Math.PI, Math.PI), dark);
    liner.rotation.set(Math.PI / 2, 0, Math.PI / 2, 'ZXY');
    liner.rotation.set(-Math.PI / 2, Math.PI / 2, 0);
    liner.position.set(w, s.tire, z * (s.w * 0.93 - 0.18));
  }

  /* Wheels */
  const R = s.tire, rim = R * 0.74, half = 0.115;
  const tireShape = [[rim, -half], [R * 0.93, -half - 0.004], [R * 0.985, -half + 0.02], [R, -half + 0.05], [R, half - 0.05], [R * 0.985, half - 0.02], [R * 0.93, half + 0.004], [rim, half]];
  const wheel = new THREE.Group();
  const turned = (geometry, material) => { const m = add(geometry, material, wheel); m.rotation.x = Math.PI / 2; return m; };
  turned(new THREE.LatheGeometry(tireShape.map(([r, y]) => new THREE.Vector2(r, y)), 64), rubber);
  turned(new THREE.CylinderGeometry(rim, rim * 0.95, half * 2, 48, 1, true), steel);
  add(new THREE.TorusGeometry(rim, 0.012, 10, 64), alloy, wheel).position.z = half;
  turned(new THREE.CylinderGeometry(rim * 0.62, rim * 0.62, 0.02, 40), steel).position.z = 0.01;
  add(new THREE.CircleGeometry(rim, 40), dark, wheel).position.z = -0.03;
  const spoke = new THREE.Shape();
  spoke.moveTo(-0.028, 0.03); spoke.lineTo(-0.02, rim * 0.99); spoke.lineTo(0.02, rim * 0.99); spoke.lineTo(0.028, 0.03);
  const spokeGeometry = new THREE.ExtrudeGeometry(spoke, { depth: 0.022, bevelEnabled: true, bevelSize: 0.005, bevelThickness: 0.006, bevelSegments: 2 });
  for (let i = 0; i < s.spokes; i++) for (const off of [-0.17, 0.17]) {
    const m = add(spokeGeometry, alloy, wheel);
    m.rotation.z = (i / s.spokes) * Math.PI * 2 + off;
    m.position.z = half - 0.04;
  }
  turned(new THREE.CylinderGeometry(0.05, 0.062, 0.05, 32), alloy).position.z = half - 0.015;
  for (const x of wheels) for (const z of [1, -1]) {
    const w = wheel.clone();
    w.position.set(x, R, z * (s.w * 0.955 - half - 0.02));
    if (z < 0) w.rotation.y = Math.PI;
    car.add(w);
  }
  return car;
}

/* Studio: soft lamps for the reflections and a shadow on the floor */
function studioLight(renderer) {
  const room = new THREE.Scene();
  const panel = (color, power, size, position) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(...size), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power) }));
    m.position.set(...position);
    room.add(m);
  };
  room.add(new THREE.Mesh(new THREE.BoxGeometry(24, 12, 24), new THREE.MeshBasicMaterial({ color: '#737a7f', side: THREE.BackSide })));
  panel('#4b4f53', 1, [24, 0.1, 24], [0, -2, 0]);
  panel('#ffffff', 5, [9, 0.1, 2.4], [0, 5.8, 0]);
  panel('#ffffff', 3, [9, 0.1, 1], [0, 5.8, 4.6]);
  panel('#ffffff', 3, [9, 0.1, 1], [0, 5.8, -4.6]);
  panel('#ffffff', 2.6, [14, 1.3, 0.1], [0, 3.2, 11.5]);
  panel('#ffffff', 2.6, [14, 1.3, 0.1], [0, 3.2, -11.5]);
  panel('#ffffff', 2.2, [0.1, 3, 7], [11.5, 3, 0]);
  panel('#ffffff', 1.6, [0.1, 3, 7], [-11.5, 3, 0]);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const texture = pmrem.fromScene(room, 0.015).texture;
  pmrem.dispose();
  return texture;
}

function floorShadow() {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 256;
  const g = c.getContext('2d');
  // Two layers: a wide soft shadow and a darker one right under the car.
  for (const [blur, alpha, w, h] of [[20, 0.2, 350, 118], [10, 0.5, 336, 100]]) {
    g.filter = `blur(${blur}px)`;
    g.fillStyle = `rgba(0,0,0,${alpha})`;
    g.fillRect(256 - w / 2, 128 - h / 2, w, h);
  }
  const m = new THREE.Mesh(new THREE.PlaneGeometry(7, 3.5), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false }));
  m.rotation.x = -Math.PI / 2;
  m.position.y = 0.002;
  return m;
}

/* One hidden renderer draws every picture, because browsers allow only a few 3D contexts. */
let studio;
function getStudio() {
  if (studio !== undefined) return studio;
  try {
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    const scene = new THREE.Scene();
    scene.environment = studioLight(renderer);
    const sun = new THREE.DirectionalLight('#ffffff', 1.5);
    sun.position.set(2, 6, 4);
    scene.add(sun, floorShadow());
    studio = { renderer, scene, camera: new THREE.PerspectiveCamera(24, 1, 0.1, 60), cars: {} };
  } catch { studio = null; } // no 3D support: the drawn cars are used instead
  return studio;
}
export const has3d = () => Boolean(getStudio());

function render({ model, color, finish, tint, yaw = 0.62, pitch = 0.2 }, width, height) {
  const { renderer, scene, camera, cars } = getStudio();
  if (!cars[model]) scene.add(cars[model] = buildCar(SPECS[model]));
  for (const name in cars) cars[name].visible = name === model;
  paint.color.set(color);
  Object.assign(paint, FINISH[finish]);
  glass.color.set(tint ? '#020203' : '#3a444b');
  glass.envMapIntensity = tint ? 0.45 : 1;

  renderer.setPixelRatio(1);
  renderer.setSize(width, height, false);
  camera.aspect = width / height;
  const half = Math.tan(rad(camera.fov / 2));
  const distance = Math.max(2.7 / (half * camera.aspect), 1.16 / half) + 0.9;
  const target = new THREE.Vector3(0, 0.58, 0);
  // yaw 0 looks at the side of the car, a positive yaw brings its front closer.
  camera.position.set(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch)).multiplyScalar(distance).add(target);
  camera.lookAt(target);
  camera.updateProjectionMatrix();
  renderer.render(scene, camera);
  return renderer.domElement;
}

const pictures = new Map();
/** HTML of a still picture. `label` must already be escaped. */
export function carPicture({ model, color, finish, tint, yaw, pitch, label = '' }) {
  if (!has3d()) return carSvg({ model, color, finish, tint, label });
  const key = [model, color, finish, tint, yaw, pitch].join();
  if (!pictures.has(key)) pictures.set(key, render({ model, color, finish, tint, yaw, pitch }, 960, 600).toDataURL('image/webp', 0.9));
  return `<img class="car-picture" src="${pictures.get(key)}" alt="${label}">`;
}

/** A JPEG of the car on a plain studio background, for saving and for the request. */
export function carShot(look) {
  const c = document.createElement('canvas');
  c.width = 1280; c.height = 800;
  const g = c.getContext('2d');
  const back = g.createLinearGradient(0, 0, 0, c.height);
  back.addColorStop(0, '#a9bbc3'); back.addColorStop(1, '#e9e4dc');
  g.fillStyle = back;
  g.fillRect(0, 0, c.width, c.height);
  g.drawImage(render(look, c.width, c.height), 0, 0);
  return c.toDataURL('image/jpeg', 0.88);
}

/** A car that can be turned with the mouse, a finger or the arrow keys. */
export function carViewer(canvas) {
  const ctx = canvas.getContext('2d');
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  let look = null, compare = null, frame = 0, drag = null;
  let yaw = 0.62, pitch = 0.2, toYaw = yaw, toPitch = pitch;
  const shown = new THREE.Color(), wanted = new THREE.Color();

  function draw() {
    frame = 0;
    const scale = Math.min(devicePixelRatio || 1, 2);
    const width = Math.round(canvas.clientWidth * scale), height = Math.round(canvas.clientHeight * scale);
    if (!look || !width || !height) return;
    const ease = still.matches ? 1 : 0.2;
    yaw += (toYaw - yaw) * ease;
    pitch += (toPitch - pitch) * ease;
    shown.lerp(wanted, ease);
    const rest = Math.abs(toYaw - yaw) + Math.abs(toPitch - pitch) + Math.abs(shown.r - wanted.r) + Math.abs(shown.g - wanted.g) + Math.abs(shown.b - wanted.b);
    if (rest < 0.003) { yaw = toYaw; pitch = toPitch; shown.copy(wanted); }
    const image = render({ ...look, color: shown, yaw, pitch }, width, height);
    if (canvas.width !== width || canvas.height !== height) { canvas.width = width; canvas.height = height; }
    ctx.clearRect(0, 0, width, height);
    ctx.drawImage(image, 0, 0);
    const left = Math.round(width * (compare?.split ?? 0));
    if (left) { // the part before the divider shows the car in its present color
      const before = render({ ...look, ...compare.base, yaw, pitch }, width, height);
      ctx.clearRect(0, 0, left, height);
      ctx.drawImage(before, 0, 0, left, height, 0, 0, left, height);
    }
    if (rest >= 0.003) soon();
  }
  const soon = () => { frame ||= requestAnimationFrame(draw); };
  const turn = (dx, dy) => {
    toYaw += dx;
    toPitch = Math.min(1.1, Math.max(0.03, toPitch + dy));
    soon();
  };

  canvas.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    drag = { x: e.clientX, y: e.clientY };
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!drag) return;
    turn(-(e.clientX - drag.x) * 0.008, (e.clientY - drag.y) * 0.005);
    drag = { x: e.clientX, y: e.clientY };
  });
  for (const type of ['pointerup', 'pointercancel']) canvas.addEventListener(type, () => { drag = null; });
  canvas.addEventListener('keydown', (e) => {
    const step = { ArrowLeft: [0.2, 0], ArrowRight: [-0.2, 0], ArrowUp: [0, 0.1], ArrowDown: [0, -0.1] }[e.key];
    if (!step) return;
    e.preventDefault();
    turn(...step);
  });
  new ResizeObserver(soon).observe(canvas);

  return {
    /** `versus` is { base, split }: the share of the picture, 0 to 1, that shows the `base` look. */
    show(next, versus = null) {
      wanted.set(next.color);
      if (!look) shown.copy(wanted);
      look = next;
      compare = versus;
      soon();
    },
  };
}
