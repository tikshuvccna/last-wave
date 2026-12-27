/** A small modelling kit: coloured, glowing parts are collected and merged into one geometry. */
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
export type P3 = [number, number, number];
export interface Put { p?: P3; r?: P3; s?: P3 | number; glow?: number; flat?: boolean; top?: string }
const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler();
export class Kit {
  parts: THREE.BufferGeometry[] = [];
  add(g: THREE.BufferGeometry, color: string, o: Put = {}): this {
    let q = g.index ? g.toNonIndexed() : g.clone(); const s = typeof o.s === 'number' ? [o.s, o.s, o.s] : o.s ?? [1, 1, 1];
    M.compose(new THREE.Vector3(...(o.p ?? [0, 0, 0])), Q.setFromEuler(E.set(...(o.r ?? [0, 0, 0]))), new THREE.Vector3(...(s as P3))); q.applyMatrix4(M); if (o.flat) q.computeVertexNormals();
    for (const k of Object.keys(q.attributes)) if (k !== 'position' && k !== 'normal') q.deleteAttribute(k);
    const n = q.attributes.position.count, c = new Float32Array(n * 3), w = new Float32Array(n), a = new THREE.Color(color), b = new THREE.Color(o.top ?? color), t = new THREE.Color(); q.computeBoundingBox(); const y0 = q.boundingBox!.min.y, y1 = q.boundingBox!.max.y;
    for (let i = 0; i < n; i++) { t.copy(a); if (o.top) t.lerp(b, (q.attributes.position.getY(i) - y0) / Math.max(0.001, y1 - y0)); c[i * 3] = t.r; c[i * 3 + 1] = t.g; c[i * 3 + 2] = t.b; w[i] = o.glow ?? 0; }
    q.setAttribute('color', new THREE.BufferAttribute(c, 3)); q.setAttribute('glow', new THREE.BufferAttribute(w, 1)); this.parts.push(q); return this;
  }
  ball(c: string, r: number, o: Put = {}, d = 14): this { return this.add(new THREE.SphereGeometry(r, d, Math.max(6, d >> 1)), c, o); }
  box(c: string, w: number, h: number, d: number, o: Put = {}): this { return this.add(new THREE.BoxGeometry(w, h, d), c, { flat: true, ...o }); }
  cyl(c: string, a: number, b: number, h: number, o: Put = {}, n = 12): this { return this.add(new THREE.CylinderGeometry(a, b, h, n), c, o); }
  cone(c: string, r: number, h: number, o: Put = {}, n = 8): this { return this.add(new THREE.ConeGeometry(r, h, n), c, o); }
  cap(c: string, r: number, h: number, o: Put = {}): this { return this.add(new THREE.CapsuleGeometry(r, h, 4, 12), c, o); }
  tor(c: string, r: number, t: number, o: Put = {}, n = 20, arc = Math.PI * 2): this { return this.add(new THREE.TorusGeometry(r, t, 7, n, arc), c, o); }
  gem(c: string, r: number, o: Put = {}, d = 0): this { return this.add(new THREE.OctahedronGeometry(r, d), c, { flat: true, ...o }); }
  ico(c: string, r: number, o: Put = {}, d = 0): this { return this.add(new THREE.IcosahedronGeometry(r, d), c, { flat: true, ...o }); }
  /** Repeats a part around the y axis. */
  ring(n: number, f: (a: number, i: number) => void): this { for (let i = 0; i < n; i++) f((i / n) * Math.PI * 2, i); return this; }
  done(): THREE.BufferGeometry { const g = mergeGeometries(this.parts)!; this.parts.forEach((p) => p.dispose()); this.parts = []; g.computeBoundingSphere(); return g; }
}
export const lathe = (pts: [number, number][], n = 16): THREE.BufferGeometry => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), n);
/** A lump of rock: an icosahedron pushed in and out, the same every time for one seed. */
export function lump(r: number, seed: number, d = 1, k = 0.28): THREE.BufferGeometry {
  const g = new THREE.IcosahedronGeometry(r, d), p = g.attributes.position; const h = (x: number, y: number, z: number) => { const v = Math.sin(x * 12.9 + y * 78.2 + z * 37.7 + seed * 4.1) * 43758.5; return v - Math.floor(v); };
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), f = 1 - k + h(Math.round(x * 50), Math.round(y * 50), Math.round(z * 50)) * k * 2; p.setXYZ(i, x * f, y * f, z * f); } return g;
}
