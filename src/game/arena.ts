/** Builds a world: floor, plants and rocks with walls to bump into, special places, and what is hidden. */
import * as THREE from 'three';
import { rng } from '../core/util';
import { ground, matter, time } from '../gfx/mat';
import { PROPS, SMALL } from '../gfx/models';
import type { World } from './data';
export const R = 62;
export interface Hazard { x: number; z: number; r: number; f: number; t: number; on: number }
export interface Shrine { x: number; z: number; used: boolean }
export class Arena {
  group = new THREE.Group(); private cells = new Map<number, { x: number; z: number; r: number }[]>(); hazards: Hazard[] = []; shrines: Shrine[] = []; relics: { x: number; z: number; i: number }[] = []; beacon: THREE.Mesh; private spin: THREE.Object3D[] = [];
  constructor(public w: World, low: boolean) {
    const r = rng(1000 + w.n * 77), g = new THREE.Mesh(new THREE.CircleGeometry(R + 34, 96).rotateX(-Math.PI / 2), ground(w.id, w.g, w.glow, R)); g.receiveShadow = true; this.group.add(g);
    const spots: { x: number; z: number; r: number }[] = [{ x: 0, z: 0, r: 7 }], free = (x: number, z: number, d: number) => spots.every((s) => Math.hypot(s.x - x, s.z - z) > s.r + d), find = (d: number, a = 10, b = R - 5): [number, number] => { for (let i = 0; i < 80; i++) { const q = r() * 6.283, l = Math.sqrt(a * a + r() * (b * b - a * a)), x = Math.cos(q) * l, z = Math.sin(q) * l; if (free(x, z, d)) return [x, z]; } return [R - 6, 0]; };
    for (let i = 0; i < (w.n === 8 ? 5 : 7); i++) { const [x, z] = find(4, 14, R - 9), e: Hazard = { x, z, r: w.hazard === 'belt' ? 4 : w.hazard === 'sand' ? 5 : 2.6, f: r() * 6.283, t: r() * 5, on: 1 }; if (w.hazard === 'gate' && i === 6) break; this.hazards.push(e); spots.push({ x, z, r: e.r + 1.5 }); }
    for (let i = 0; i < 3; i++) { const [x, z] = find(5, 20, R - 10); this.shrines.push({ x, z, used: false }); spots.push({ x, z, r: 7 }); }
    if (w.n < 8) for (let i = 0; i < 3; i++) { const [x, z] = find(2, R - 17, R - 4); this.relics.push({ x, z, i }); spots.push({ x, z, r: 1.6 }); }
    const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), tint = new THREE.Color();
    for (const [id, n0] of w.props) {
      const d = PROPS[id], out = d.solid ? Math.round(n0 * 1.1) : Math.round(n0 * 0.3), n = low && !d.solid ? n0 >> 1 : n0, geo = d.geo(), mat = matter({ rim: 0.7, wind: d.wind, pulse: d.pulse, boost: w.day ? 0.8 : 1.5 }), m = new THREE.InstancedMesh(geo, mat, n + out); m.castShadow = d.solid; m.receiveShadow = true; let k = 0;
      for (let i = 0; i < n + out; i++) {
        const far = i >= n, s = (d.s[0] + r() * (d.s[1] - d.s[0])) * (far && d.solid ? 1.5 + r() * 1.3 : 1); let x: number, z: number;
        if (far) { const a = r() * 6.283, l = R + 3 + r() * 24; x = Math.cos(a) * l; z = Math.sin(a) * l; } else if (d.solid) { [x, z] = find(d.r * s + 1.7, 9, R - 2); spots.push({ x, z, r: d.r * s }); this.block(x, z, d.r * s); if (id === 'arch') { /* the opening is blocked too, so nobody gets stuck in it */ } } else { const a = r() * 6.283, l = Math.sqrt(r()) * R; x = Math.cos(a) * l; z = Math.sin(a) * l; }
        M.compose(new THREE.Vector3(x, id === 'cloud' ? -0.2 : 0, z), Q.setFromAxisAngle(Y, d.solid && id !== 'cube' ? (r() - 0.5) * 1.6 : r() * 6.283), new THREE.Vector3(s, s * (0.85 + r() * 0.35), s)); m.setMatrixAt(k, M); const v = 0.82 + r() * 0.36; m.setColorAt(k++, tint.setRGB(v, v, v).lerp(new THREE.Color(w.accent), id === 'shard' || id === 'crystal' ? 0.6 : 0.08)); if (far) tint.multiplyScalar(0.6);
      } m.computeBoundingSphere(); this.group.add(m);
    }
    this.beacon = new THREE.Mesh(SMALL.beacon(w.accent), matter({ rim: 1, boost: 2 })); this.beacon.castShadow = true; this.group.add(this.beacon); this.block(0, 0, 2.2);
    const wall = new THREE.Mesh(new THREE.CylinderGeometry(R + 0.6, R + 0.6, 7, 96, 1, true), new THREE.ShaderMaterial({ uniforms: { uT: time, c: { value: new THREE.Color(w.accent) } }, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, vertexShader: 'varying vec2 u; void main(){ u=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying vec2 u; uniform float uT; uniform vec3 c; void main(){ float a=pow(1.-u.y,2.6)*.55; float h=smoothstep(.93,1.,sin(u.x*620.)*.5+.5)*.5+smoothstep(.94,1.,sin(u.y*24.-uT*2.)*.5+.5)*.3; gl_FragColor=vec4(c*1.2,a*(.35+h)); }' })); wall.position.y = 3.5; this.group.add(wall);
    if (w.hazard === 'gate' || w.hazard === 'jet' || w.hazard === 'bloom') for (const h of this.hazards) { const o = new THREE.Mesh(w.hazard === 'bloom' ? PROPS.bulb.geo() : w.hazard === 'gate' ? PROPS.ringp.geo() : new THREE.TorusGeometry(2.2, 0.16, 8, 30).rotateX(Math.PI / 2).setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(9 * 31 * 3).fill(1), 3)).setAttribute('glow', new THREE.Float32BufferAttribute(new Float32Array(9 * 31).fill(0.4), 1)), matter({ boost: 1.6 })); o.position.set(h.x, w.hazard === 'jet' ? 0.25 : 0, h.z); if (w.hazard === 'bloom') o.scale.setScalar(0.75); this.group.add(o); this.spin.push(o); }
  }
  private key(x: number, z: number): number { return (Math.floor(x / 5) + 100) * 300 + Math.floor(z / 5) + 100; }
  private block(x: number, z: number, r: number): void { const c = { x, z, r }; for (let i = Math.floor((x - r - 1.4) / 5); i <= Math.floor((x + r + 1.4) / 5); i++) for (let j = Math.floor((z - r - 1.4) / 5); j <= Math.floor((z + r + 1.4) / 5); j++) { const k = (i + 100) * 300 + j + 100; (this.cells.get(k) ?? this.cells.set(k, []).get(k)!).push(c); } }
  /** Pushes a round body out of solid things and keeps it inside the wall. */
  push(p: { x: number; z: number }, r: number): boolean {
    let hit = false; const l = this.cells.get(this.key(p.x, p.z)); if (l) for (const c of l) { const dx = p.x - c.x, dz = p.z - c.z, d = Math.hypot(dx, dz), m = c.r + r; if (d < m && d > 0.001) { p.x = c.x + dx / d * m; p.z = c.z + dz / d * m; hit = true; } }
    const d = Math.hypot(p.x, p.z), m = R - r; if (d > m) { p.x *= m / d; p.z *= m / d; hit = true; } return hit;
  }
  solidAt(x: number, z: number): boolean { return !!this.cells.get(this.key(x, z))?.some((c) => Math.hypot(c.x - x, c.z - z) < c.r); }
  frame(t: number): void { this.beacon.rotation.y = t * 0.3; this.spin.forEach((o, i) => { if (this.w.hazard === 'jet') o.position.y = 0.25 + ((t * 0.7 + i * 0.3) % 1) * 1.4; else if (this.w.hazard === 'gate') o.rotation.y = t * 0.8; else { const s = this.hazards[i].on >= 1 ? 0.8 + Math.sin(t * 2 + i) * 0.04 : 0.35; o.scale.setScalar(s); } }); }
  dispose(): void { this.group.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) { m.geometry.dispose(); (m.material as THREE.Material).dispose(); (m as THREE.InstancedMesh).dispose?.(); } }); this.group.removeFromParent(); }
}
