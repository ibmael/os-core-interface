import * as THREE from 'three';

/** Order matters: data-shape on the page refers to these by index. */
export const SHAPES = ['Loop', 'Knot', 'Flower', 'Pebble'] as const;

const AROUND = 280;
const ACROSS = 56;
const QUARTER_TURNS = 3;

type Vec = THREE.Vector3;
/** Centre line point plus the two axes its cross-section lies on. */
type Rail = (u: number) => { at: Vec; out: Vec; up: Vec };
type Section = (angle: number, twist: number) => [number, number];

const ring = (u: number, radius: number, lift = 0) => ({
  at: new THREE.Vector3(Math.cos(u) * radius, Math.sin(u) * radius, lift),
  out: new THREE.Vector3(Math.cos(u), Math.sin(u), 0),
  up: new THREE.Vector3(0, 0, 1),
});

const oval =
  (a: number, b: number): Section =>
  (angle, twist) => [Math.cos(angle + twist) * a, Math.sin(angle + twist) * b];

const twistedSquare: Section = (angle, twist) => {
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  const x = Math.sign(c) * Math.abs(c) ** 0.55 * 0.44;
  const y = Math.sign(s) * Math.abs(s) ** 0.55 * 0.44;
  return [x * Math.cos(twist) - y * Math.sin(twist), x * Math.sin(twist) + y * Math.cos(twist)];
};

const trefoil: Rail = (u) => {
  const point = (t: number) =>
    new THREE.Vector3(
      (2 + Math.cos(3 * t)) * Math.cos(2 * t),
      (2 + Math.cos(3 * t)) * Math.sin(2 * t),
      Math.sin(3 * t) * 1.15,
    ).multiplyScalar(0.44);
  const forward = point(u + 0.001)
    .sub(point(u - 0.001))
    .normalize();
  const out = new THREE.Vector3(
    Math.cos(3 * u) * Math.cos(2 * u),
    Math.cos(3 * u) * Math.sin(2 * u),
    Math.sin(3 * u),
  );
  out.addScaledVector(forward, -out.dot(forward)).normalize();
  return { at: point(u), out, up: out.clone().cross(forward) };
};

/**
 * Every shape is the same grid of points swept along a closed line, so the
 * glass can melt from any one of them into any other.
 */
export function glassGeometry(): THREE.BufferGeometry {
  const shapes = [
    sweep((u) => ring(u, 1.05), twistedSquare),
    sweep(trefoil, oval(0.29, 0.29)),
    sweep((u) => ring(u, 1.02 + 0.24 * Math.cos(5 * u), 0.2 * Math.sin(5 * u)), oval(0.36, 0.42)),
    sweep((u) => ring(u, 0.72), oval(0.74, 0.95)),
  ];
  const [base, ...others] = shapes;
  base.morphAttributes['position'] = others.map(
    (g) => g.getAttribute('position') as THREE.BufferAttribute,
  );
  base.morphAttributes['normal'] = others.map(
    (g) => g.getAttribute('normal') as THREE.BufferAttribute,
  );
  return base;
}

function sweep(rail: Rail, section: Section): THREE.BufferGeometry {
  const positions: number[] = [];
  const indices: number[] = [];
  for (let i = 0; i < AROUND; i++) {
    const t = i / AROUND;
    const { at, out, up } = rail(t * Math.PI * 2);
    for (let j = 0; j < ACROSS; j++) {
      const [x, y] = section((j / ACROSS) * Math.PI * 2, (t * QUARTER_TURNS * Math.PI) / 2);
      positions.push(...at.clone().addScaledVector(out, x).addScaledVector(up, y).toArray());
    }
  }
  // The last ring meets the first one rotated, so shift the seam to match.
  const seam = (ACROSS / 4) * QUARTER_TURNS;
  for (let i = 0; i < AROUND; i++) {
    const last = i === AROUND - 1;
    const next = last ? 0 : i + 1;
    const shift = last ? seam : 0;
    for (let j = 0; j < ACROSS; j++) {
      const k = (j + 1) % ACROSS;
      const a = i * ACROSS + j;
      const b = i * ACROSS + k;
      const c = next * ACROSS + ((j + shift) % ACROSS);
      const d = next * ACROSS + ((k + shift) % ACROSS);
      indices.push(a, c, b, b, c, d);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}
