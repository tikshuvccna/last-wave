/** Things with weight: broken pieces that bounce, balls to kick, crates to smash and energy barrels that set each other off. */
import * as THREE from 'three';
import { sfx } from '../core/audio';
import { col, Z } from '../gfx/fx';
import { Kit, lump } from '../gfx/geo';
import { flash } from '../gfx/live';
import { matter } from '../gfx/mat';
import type { Run } from './run';
type Hit = (o: { x: number; z: number }, r: number) => boolean;
const M = new THREE.Matrix4(), P = new THREE.Vector3(), S = new THREE.Vector3(), Q = new THREE.Quaternion(), A = new THREE.Vector3(), G = 24;
interface Bit { x: number; y: number; z: number; vx: number; vy: number; vz: number; q: THREE.Quaternion; ax: number; ay: number; az: number; w: number; s: number; t: number; c: THREE.Color; k: number; rest: boolean }
/** Pieces: they fly, bounce off the floor and off rocks, roll, rest and shrink away. */
export class Bits {
  list: Bit[] = []; private m: THREE.InstancedMesh[];
  constructor(group: THREE.Object3D, public max: number, private wall: Hit, shadow: boolean) {
    const mat = matter({ rim: 0.8, boost: 1.4 }), geo = [new Kit().add(lump(1, 7, 0, 0.3), '#ffffff', { flat: true }).done(), new Kit().box('#ffffff', 1.7, 0.45, 0.9, { flat: true }).done(), new Kit().gem('#ffffff', 1, { s: [0.7, 1.2, 0.7], glow: 0.9 }).done()];
    this.m = geo.map((g) => { const m = new THREE.InstancedMesh(g, mat, max); m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(max * 3).fill(1), 3); m.count = 0; m.frustumCulled = false; m.castShadow = shadow; group.add(m); return m; });
  }
  /** k: 0 lump, 1 plank, 2 glowing gem. `dx, dz` is where the blow pushes. */
  add(x: number, z: number, n: number, c: string, s: number, sp: number, dx = 0, dz = 0, k = 0, y = 0.7): void {
    n = Math.ceil(n * (this.max < 150 ? 0.5 : 1)); for (let i = 0; i < n; i++) { if (this.list.length >= this.max) this.list.shift(); const a = Math.random() * 6.283, v = sp * (0.4 + Math.random() * 0.8), w = 4 + Math.random() * 14; A.set(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).normalize(); this.list.push({ x: x + Math.cos(a) * s, y, z: z + Math.sin(a) * s, vx: Math.cos(a) * v + dx, vy: 3 + Math.random() * sp * 0.9, vz: Math.sin(a) * v + dz, q: new THREE.Quaternion().setFromAxisAngle(A, a), ax: A.x, ay: A.y, az: A.z, w, s: s * (0.6 + Math.random() * 0.7), t: 1.5 + Math.random() * 1.6, c: col(c), k, rest: false }); }
  }
  /** A blast throws what is lying around. */
  kick(x: number, z: number, r: number, f: number): void { for (const b of this.list) { const dx = b.x - x, dz = b.z - z, d = Math.hypot(dx, dz); if (d < r && d > 0.01) { const k = f * (1 - d / r); b.vx += dx / d * k; b.vz += dz / d * k; b.vy += k * 0.7; b.w += k * 2; b.rest = false; } } }
  frame(dt: number): void {
    const n = [0, 0, 0]; for (let i = this.list.length - 1; i >= 0; i--) if ((this.list[i].t -= dt) <= 0) { this.list[i] = this.list[this.list.length - 1]; this.list.pop(); }
    for (const b of this.list) {
      if (!b.rest && dt > 0) { b.vy -= G * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; const f = b.s * 0.55; if (b.y < f) { b.y = f; if (b.vy < -2) { b.vy *= -0.45; b.vx *= 0.72; b.vz *= 0.72; b.w *= 0.65; } else { b.vy = 0; const k = Math.exp(-dt * 5); b.vx *= k; b.vz *= k; b.w *= k; if (Math.abs(b.vx) + Math.abs(b.vz) < 0.15) b.rest = true; } } if (b.y < 1.6) { const ox = b.x, oz = b.z; if (this.wall(b, f)) { const nx = b.x - ox, nz = b.z - oz, l = Math.hypot(nx, nz); if (l > 1e-4) { const v = (b.vx * nx + b.vz * nz) / l; if (v < 0) { b.vx -= 1.5 * v * nx / l; b.vz -= 1.5 * v * nz / l; } } } } b.q.premultiply(Q.setFromAxisAngle(A.set(b.ax, b.ay, b.az), b.w * dt)); }
      const m = this.m[b.k], i = n[b.k]++, s = b.s * Math.min(1, b.t * 2.5); m.setMatrixAt(i, M.compose(P.set(b.x, b.y, b.z), b.q, S.setScalar(s))); m.instanceColor!.setXYZ(i, b.c.r, b.c.g, b.c.b);
    }
    this.m.forEach((m, k) => { m.count = n[k]; m.visible = n[k] > 0; if (n[k]) { m.instanceMatrix.needsUpdate = true; m.instanceColor!.needsUpdate = true; } });
  }
}
/** A heavy ball that rolls, bounces and flies. */
export class Ball {
  x: number; z: number; y = 0; vx = 0; vy = 0; vz = 0; m: THREE.Mesh; streak = 0; private quiet = 0;
  constructor(group: THREE.Object3D, x: number, z: number, public r: number, public c: string) {
    this.x = x; this.z = z; const k = new Kit().ball('#e8ecff', 1, { top: '#ffffff' }, 26).tor(c, 1, 0.07, { glow: 1.2 }, 30).tor(c, 1, 0.07, { r: [Math.PI / 2, 0, 0], glow: 1.2 }, 30).tor(c, 1, 0.07, { r: [0, Math.PI / 2, 0], glow: 1.2 }, 30); for (const [a, b] of [[0.8, 0.6], [-0.8, 0.6], [0.8, 2.6], [-0.8, 2.6], [0.8, 4.2], [-0.8, 5]]) k.ball('#2a3258', 0.24, { p: [Math.cos(b) * Math.cos(a) * 0.86, Math.sin(a) * 0.86, Math.sin(b) * Math.cos(a) * 0.86] }, 10);
    this.m = new THREE.Mesh(k.done(), matter({ rim: 1, boost: 1.1, rough: 0.35 })); this.m.scale.setScalar(r); this.m.castShadow = true; group.add(this.m);
  }
  get speed(): number { return Math.hypot(this.vx, this.vz); }
  /** The hero (or a foe) touches it. Returns true on a real kick. */
  touch(p: { x: number; z: number; vx: number; vz: number }, r: number, dash: boolean): boolean {
    const dx = this.x - p.x, dz = this.z - p.z, d = Math.hypot(dx, dz) || 0.01, m = this.r + r; if (d > m || this.y > 1.6) return false; const nx = dx / d, nz = dz / d; this.x = p.x + nx * m; this.z = p.z + nz * m; const v = (p.vx - this.vx) * nx + (p.vz - this.vz) * nz; if (v <= 0) return false; const k = dash ? 1.45 : 1.25; this.vx += nx * v * k; this.vz += nz * v * k; if (dash) this.vy = 4.5; return v > 3;
  }
  step(dt: number, wall: Hit): boolean {
    this.quiet -= dt; let bang = false; const v = this.speed; if (v > 34) { this.vx *= 34 / v; this.vz *= 34 / v; } const n = Math.max(1, Math.ceil(v * dt / 0.5)); for (let i = 0; i < n; i++) { this.x += this.vx * dt / n; this.z += this.vz * dt / n; const ox = this.x, oz = this.z; if (this.y < 2.4 && wall(this, this.r * 0.95)) { const nx = this.x - ox, nz = this.z - oz, l = Math.hypot(nx, nz); if (l > 1e-5) { const q = (this.vx * nx + this.vz * nz) / l; if (q < 0) { this.vx -= 1.8 * q * nx / l; this.vz -= 1.8 * q * nz / l; if (q < -4 && this.quiet <= 0) { bang = true; this.quiet = 0.12; } } } } }
    this.vy -= G * dt; this.y += this.vy * dt; if (this.y < 0) { this.y = 0; this.vy = this.vy < -2.5 ? -this.vy * 0.5 : 0; } const k = Math.exp(-dt * (this.y > 0 ? 0.1 : 0.55)); this.vx *= k; this.vz *= k; if (this.speed < 0.12) this.vx = this.vz = 0;
    const s = this.speed; if (s > 0) this.m.quaternion.premultiply(Q.setFromAxisAngle(A.set(this.vz / s, 0, -this.vx / s), s * dt / this.r)); this.m.position.set(this.x, this.y + this.r, this.z); return bang;
  }
}
interface Box { x: number; z: number; vx: number; vz: number; f: number; w: number; kind: 0 | 1; m: number; back: number; fuse: number }
/** Everything loose in one landing. */
export class Toys {
  bits: Bits; balls: Ball[] = []; boxes: Box[] = []; private bm: THREE.InstancedMesh[]; falls: { x: number; z: number; t: number; T: number }[] = []; private fm: THREE.Mesh; private wall: Hit;
  constructor(private r: Run, low: boolean) {
    this.wall = (o, q) => r.arena.push(o, q); this.bits = new Bits(r.group, low ? 90 : r.stage.q > 1 ? 320 : 180, this.wall, r.stage.q > 1); const w = r.w, rnd = Math.random, spot = (a: number): { x: number; z: number } => { const q = rnd() * 6.283, l = a + rnd() * (54 - a), o = { x: Math.cos(q) * l, z: Math.sin(q) * l }; for (let i = 0; i < 4; i++) r.arena.push(o, 1.3); return o; };
    for (let i = 0; i < 4; i++) { const o = i ? spot(16) : { x: 4.5, z: 7.5 }; if (!i) r.arena.push(o, 1.2); this.balls.push(new Ball(r.group, o.x, o.z, 0.95, w.accent)); }
    for (let i = 0; i < 26; i++) { const o = spot(9); this.boxes.push({ ...o, vx: 0, vz: 0, f: rnd() * 6.283, w: 0, kind: i % 5 < 2 ? 1 : 0, m: 1, back: 0, fuse: 0 }); if (i % 5 < 2) for (let k = 0; k < 2; k++) { const q = { x: o.x + (rnd() - 0.5) * 3.4, z: o.z + (rnd() - 0.5) * 3.4 }; r.arena.push(q, 0.7); this.boxes.push({ ...q, vx: 0, vz: 0, f: 0, w: 0, kind: 1, m: 1, back: 0, fuse: 0 }); } }
    const crate = new Kit().box('#b98a54', 1.05, 0.95, 1.05, { p: [0, 0.5, 0], top: '#e8bd80' }), barrel = new Kit().cyl('#39406a', 0.44, 0.44, 1.05, { p: [0, 0.55, 0], top: '#7a86c0' }, 14).cyl('#ff5a3a', 0.455, 0.455, 0.3, { p: [0, 0.55, 0], glow: 0.9 }, 14).tor('#c8d0f0', 0.44, 0.05, { p: [0, 0.2, 0], r: [Math.PI / 2, 0, 0] }, 18).tor('#c8d0f0', 0.44, 0.05, { p: [0, 0.92, 0], r: [Math.PI / 2, 0, 0] }, 18).ball('#ffd06a', 0.16, { p: [0, 1.1, 0], glow: 1.6 }, 8);
    for (const x of [-1, 1]) for (const z of [-1, 1]) crate.box('#8a5f34', 0.14, 1.02, 0.14, { p: [x * 0.49, 0.52, z * 0.49] }); crate.box('#8a5f34', 1.12, 0.12, 0.14, { p: [0, 0.5, 0.52] }).box('#8a5f34', 1.12, 0.12, 0.14, { p: [0, 0.5, -0.52] }).box(w.accent, 0.4, 0.04, 0.4, { p: [0, 0.99, 0], glow: 0.7 });
    const mat = matter({ rim: 0.8, boost: 1.5 }); this.bm = [crate.done(), barrel.done()].map((g) => { const m = new THREE.InstancedMesh(g, mat, 80); m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; r.group.add(m); return m; });
    this.fm = new THREE.InstancedMesh(new Kit().box('#fff6e0', 0.95, 0.75, 0.95, { top: '#ffffff' }).box(w.accent, 1, 0.16, 0.18, { glow: 1.5 }).box(w.accent, 0.18, 0.16, 1, { glow: 1.5 }).done(), mat, 30); this.fm.frustumCulled = false; (this.fm as THREE.InstancedMesh).count = 0; r.group.add(this.fm);
  }
  /** Draws one of everything once, so nothing is prepared in the middle of a fight. */
  warm(): void { for (const k of [0, 1, 2]) this.bits.add(0, 0, 1, '#ffffff', 0.05, 1, 0, 0, k); this.frame(0); }
  /** Breaks a crate or lights a barrel. */
  smash(b: Box, dx = 0, dz = 0): void {
    const r = this.r; if (b.m <= 0) return; b.m = 0; b.back = 38 + Math.random() * 20;
    if (!b.kind) { this.bits.add(b.x, b.z, 9, '#c89a62', 0.24, 5, dx, dz, 1); r.fx.burst(b.x, b.z, '#ffe0a8', 8, 5); sfx.crack(); const n = Math.random(); if (n < 0.62) for (let i = 0; i < 5; i++) r.drop('gem', b.x, b.z, 1 + Math.floor(r.time / 90)); if (n > 0.65) for (let i = 0; i < 2; i++) r.drop('coin', b.x, b.z, 1); if (n > 0.9) r.drop('heart', b.x, b.z, 1); return; }
    r.fx.wave(b.x, b.z, 4.6, '#ff8a3a', 0.38); r.fx.wave(b.x, b.z, 2.6, '#fff0b0', 0.2); flash(b.x, b.z, 11, 3.4, col('#ff9a4a'), 0.5); r.fx.burst(b.x, b.z, '#ffb04a', 26, 11); r.fx.burst(b.x, b.z, '#ff5a2a', 14, 7, 0.04); this.bits.add(b.x, b.z, 8, '#7a86c0', 0.2, 9, 0, 0, 1); sfx.boom(); r.stage.shake(0.3); r.stage.punch(0.35);
    for (const f of r.around(b.x, b.z, 4.4)) r.hit(f, f.boss ? 60 : 42 * r.tough * (1 + r.time / 200), b.x, b.z, 5); this.push(b.x, b.z, 6.5, 17);
  }
  /** A blast moves everything loose; barrels close to it go off a moment later. */
  push(x: number, z: number, r: number, f: number): void { this.bits.kick(x, z, r, f); for (const b of this.balls) { const d = Math.hypot(b.x - x, b.z - z) || 0.1; if (d < r) { const k = f * (1 - d / r); b.vx += (b.x - x) / d * k; b.vz += (b.z - z) / d * k; b.vy += k * 0.35; } } for (const b of this.boxes) { if (b.m <= 0) continue; const d = Math.hypot(b.x - x, b.z - z) || 0.1; if (d < r) { const k = f * (1 - d / r); b.vx += (b.x - x) / d * k * 0.7; b.vz += (b.z - z) / d * k * 0.7; b.w += k * 0.4; if (d < r * 0.62 && !b.fuse && f > 12) b.fuse = 0.12 + Math.random() * 0.1; } } }
  /** A flying tool meets a box. */
  shot(x: number, z: number, vx: number, vz: number): boolean { for (const b of this.boxes) if (b.m > 0 && Math.abs(b.x - x) < 0.7 && Math.abs(b.z - z) < 0.7) { this.smash(b, vx * 0.2, vz * 0.2); return true; } return false; }
  step(dt: number): void {
    const r = this.r, p = r.p, dash = p.dash > 0;
    for (const b of this.balls) {
      if (p.air <= 0 && b.touch(p, 0.5, dash)) { if (dash) { sfx.kick(); r.fx.wave(b.x, b.z, 2.1, this.r.w.accent, 0.25); r.stage.punch(0.25); b.streak = 0; } else sfx.step(); }
      if (b.step(dt, (o, q) => { const h = r.arena.push(o, q), c = r.ring; if (c) { const d = Math.hypot(o.x - c.x, o.z - c.z), m = c.r - q; if (d > m) { o.x = c.x + (o.x - c.x) / d * m; o.z = c.z + (o.z - c.z) / d * m; return true; } } return h; })) { sfx.bump(); r.fx.burst(b.x, b.z, this.r.w.accent, 8, 6); }
      const v = b.speed; if (v > 5 && b.y < 1.4) { r.fx.spark(b.x, 0.4, b.z, 0, 0.6, 0, col(this.r.w.accent), 0.05, 0.35); for (const f of r.around(b.x, b.z, b.r + 0.1)) { if (r.time - f.ballT < 0.35) continue; f.ballT = r.time; const bv = b.vx * (f.x - b.x) + b.vz * (f.z - b.z); if (bv < 0 && !f.boss) continue; r.hit(f, f.boss ? v * 9 * (1 + r.lvl * 0.06) : v * 3.2 * r.tough * (1 + r.time / 260), b.x - b.vx * 0.1, b.z - b.vz * 0.1, Math.min(4, v * 0.2)); if (f.boss) { const dx = b.x - f.x, dz = b.z - f.z, d = Math.hypot(dx, dz) || 1; b.vx = dx / d * v * 0.8; b.vz = dz / d * v * 0.8; b.vy = 5; r.stage.punch(0.4); sfx.boom(); if (v > 16) r.boss?.daze(1.1); } else { b.vx *= 0.97; b.vz *= 0.97; if (++b.streak === 10) { r.ui.note('סטרייק! +10 מטבעות', '#ffcf4a'); r.coins += 10; sfx.gold(); r.goal('strike'); } } } for (const q of this.boxes) if (q.m > 0 && Math.hypot(q.x - b.x, q.z - b.z) < b.r + 0.6) { this.smash(q, b.vx * 0.3, b.vz * 0.3); b.vx *= 0.9; b.vz *= 0.9; } } else if (v < 3) b.streak = 0;
      r.fx.now(Z.SHADE, b.x, b.z, b.r * 1.3, 0, 1, '#000000');
    }
    for (let i = 0; i < this.balls.length; i++) for (let j = i + 1; j < this.balls.length; j++) { const a = this.balls[i], b = this.balls[j], dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz); if (d > a.r + b.r || d < 0.01) continue; const nx = dx / d, nz = dz / d, o = (a.r + b.r - d) / 2, v = (a.vx - b.vx) * nx + (a.vz - b.vz) * nz; a.x -= nx * o; a.z -= nz * o; b.x += nx * o; b.z += nz * o; if (v > 0) { a.vx -= v * nx; a.vz -= v * nz; b.vx += v * nx; b.vz += v * nz; if (v > 3) sfx.bump(); } }
    for (const b of this.boxes) {
      if (b.m <= 0) { if ((b.back -= dt) <= 0 && Math.hypot(b.x - p.x, b.z - p.z) > 26) { b.m = 0.01; b.fuse = 0; b.vx = b.vz = 0; } continue; } b.m = Math.min(1, b.m + dt * 3); if (b.fuse > 0 && (b.fuse -= dt) <= 0) { this.smash(b); continue; }
      const dx = b.x - p.x, dz = b.z - p.z, d = Math.hypot(dx, dz); if (d < 1.02 && p.air <= 0) { if (dash) { this.smash(b, p.vx * 0.25, p.vz * 0.25); continue; } const q = d || 0.1; b.x = p.x + dx / q * 1.02; b.z = p.z + dz / q * 1.02; b.vx = p.vx * 0.8; b.vz = p.vz * 0.8; } if (b.vx || b.vz) { b.x += b.vx * dt; b.z += b.vz * dt; b.f += b.w * dt; const k = Math.exp(-dt * 5); b.vx *= k; b.vz *= k; b.w *= k; if (Math.abs(b.vx) + Math.abs(b.vz) < 0.05) b.vx = b.vz = 0; this.wall(b, 0.55); }
    }
    this.falls = this.falls.filter((f) => { f.t += dt; if (f.t < f.T) return true; const { x, z } = f; r.fx.wave(x, z, 4.2, r.w.accent, 0.4); r.fx.burst(x, z, '#ffffff', 16, 9); this.bits.add(x, z, 7, '#fff0d0', 0.2, 7, 0, 0, 1); sfx.boom(); r.stage.shake(0.2); if (Math.hypot(p.x - x, p.z - z) < 1.7) r.hurt(6); for (const q of r.around(x, z, 3)) r.hit(q, 34 * r.tough * (1 + r.time / 220), x, z, 4); this.push(x, z, 5, 13); for (let i = 0; i < 4; i++) r.drop('gem', x, z, 2 + Math.floor(r.time / 80)); if (Math.random() < 0.35) r.drop('coin', x, z, 2); return false; });
  }
  fall(x: number, z: number, T = 1.25): void { if (this.falls.length > 28) return; const o = { x, z }; this.r.arena.push(o, 0.8); this.falls.push({ ...o, t: 0, T }); this.r.fx.zone(Z.WARN, o.x, o.z, 1.8, T, this.r.w.accent, 0.8); }
  frame(dt: number): void {
    this.bits.frame(dt); const n = [0, 0], U = P.set(0, 1, 0).clone(); for (const b of this.boxes) { if (b.m <= 0) continue; const w = b.fuse > 0 ? 1.12 : 1, m = this.bm[b.kind]; m.setMatrixAt(n[b.kind]++, M.compose(P.set(b.x, 0, b.z), Q.setFromAxisAngle(U, b.f), S.setScalar(b.m * w))); } this.bm.forEach((m, k) => { m.count = n[k]; m.instanceMatrix.needsUpdate = true; });
    const f = this.fm as THREE.InstancedMesh; f.count = this.falls.length; this.falls.forEach((q, i) => { const k = 1 - q.t / q.T; f.setMatrixAt(i, M.compose(P.set(q.x + k * 5, 0.5 + k * 24, q.z - k * 6), Q.setFromAxisAngle(A.set(0.6, 0.7, 0.3).normalize(), q.t * 7), S.setScalar(1.15))); if (k < 0.6) this.r.fx.spark(q.x + k * 5, 0.5 + k * 24, q.z - k * 6, 0, 2, 0, col(this.r.w.accent), 0.06, 0.4); }); f.instanceMatrix.needsUpdate = true;
  }
}
