/** Sparks, rings on the ground, beams and damage numbers. Everything is drawn in a few big batches. */
import * as THREE from 'three';
import { save } from '../core/save';
import { flash, lamp, press } from './live';
import { time } from './mat';
const C = new THREE.Color();
const hex = new Map<string, THREE.Color>(); export const col = (c: string): THREE.Color => { let k = hex.get(c); if (!k) hex.set(c, k = new THREE.Color(c)); return k; };
/** Many copies of one shape. begin(), put() for each, end(). */
export class Batch {
  m: THREE.InstancedMesh; n = 0; private a: Float32Array; private c: Float32Array;
  constructor(scene: THREE.Object3D, geo: THREE.BufferGeometry, mat: THREE.Material, public cap: number, shadow = false) {
    this.m = new THREE.InstancedMesh(geo, mat, cap); this.m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); this.m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(cap * 3).fill(1), 3); this.m.instanceColor.setUsage(THREE.DynamicDrawUsage); this.m.frustumCulled = false; this.m.castShadow = shadow; this.m.count = 0; this.a = this.m.instanceMatrix.array as Float32Array; this.c = this.m.instanceColor.array as Float32Array; scene.add(this.m);
  }
  begin(): void { this.n = 0; }
  /** Turned by `f` around y (0 looks at +z), size sx/sy/sz. */
  put(x: number, y: number, z: number, f: number, sx: number, sy: number, sz: number, r: number, g: number, b: number): void {
    if (this.n >= this.cap) return; const i = this.n * 16, a = this.a, c = Math.cos(f), s = Math.sin(f); a[i] = c * sx; a[i + 1] = 0; a[i + 2] = -s * sx; a[i + 3] = 0; a[i + 4] = 0; a[i + 5] = sy; a[i + 6] = 0; a[i + 7] = 0; a[i + 8] = s * sz; a[i + 9] = 0; a[i + 10] = c * sz; a[i + 11] = 0; a[i + 12] = x; a[i + 13] = y; a[i + 14] = z; a[i + 15] = 1;
    const q = this.n * 3; this.c[q] = r; this.c[q + 1] = g; this.c[q + 2] = b; this.n++;
  }
  /** The top of the last copy moves sideways: a cheap tilt. */
  lean(x: number, z: number): void { const i = (this.n - 1) * 16; if (i < 0) return; const s = this.a[i + 5]; this.a[i + 4] = x * s; this.a[i + 6] = z * s; }
  end(): void { this.m.count = this.n; if (!this.n) return; const A = this.m.instanceMatrix, B = this.m.instanceColor!; A.clearUpdateRanges(); A.addUpdateRange(0, this.n * 16); A.needsUpdate = true; B.clearUpdateRanges(); B.addUpdateRange(0, this.n * 3); B.needsUpdate = true; }
}
interface Zone { x: number; z: number; r: number; w: number; f: number; k: number; t: number; T: number; c: THREE.Color; a: number }
export const Z = { WAVE: 0, WARN: 1, FIELD: 2, LINE: 3, SHADE: 4, PAD: 5 };
const NP = 2600, NZ = 420, NN = 420;
export class Fx {
  private pp = new Float32Array(NP * 3); private pv = new Float32Array(NP * 3); private pc = new Float32Array(NP * 3); private ps = new Float32Array(NP * 2); private pl = new Float32Array(NP * 2); private pi = 0; private pts: THREE.Points; private zones: Zone[] = []; private zg: THREE.InstancedBufferGeometry; private za = new Float32Array(NZ * 4); private zb = new Float32Array(NZ * 4); private zc = new Float32Array(NZ * 3); private zn = 0;
  private beams: { x: number; z: number; x2: number; z2: number; w: number; t: number; T: number; c: THREE.Color; y: number }[] = []; private bb: Batch; private nums: { x: number; y: number; z: number; v: string; t: number; s: number; c: number }[] = []; private ng: THREE.InstancedBufferGeometry; private na = new Float32Array(NN * 4); private nb = new Float32Array(NN * 4);
  group = new THREE.Group(); thin = 1;
  constructor() {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(this.pp, 3)); g.setAttribute('color', new THREE.BufferAttribute(this.pc, 3)); g.setAttribute('sz', new THREE.BufferAttribute(this.ps, 2)); this.pts = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: 'attribute vec3 color; attribute vec2 sz; varying vec3 vC; varying float vA; void main(){ vC=color; vA=sz.y; vec4 p=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*p; gl_PointSize=sz.y<=0.?0.:sz.x*900./-p.z; }', fragmentShader: 'varying vec3 vC; varying float vA; void main(){ float d=length(gl_PointCoord-.5)*2.; float a=smoothstep(1.,.1,d); gl_FragColor=vec4(vC*(1.+smoothstep(.5,0.,d))*1.6,a*vA); }' })); this.pts.frustumCulled = false; this.pts.renderOrder = 6; this.group.add(this.pts);
    const q = new THREE.PlaneGeometry(2, 2); q.rotateX(-Math.PI / 2); this.zg = new THREE.InstancedBufferGeometry(); this.zg.index = q.index; this.zg.setAttribute('position', q.attributes.position); for (const [n, a, s] of [['A', this.za, 4], ['B', this.zb, 4], ['Cc', this.zc, 3]] as const) this.zg.setAttribute(n, new THREE.InstancedBufferAttribute(a, s).setUsage(THREE.DynamicDrawUsage));
    const zm = new THREE.Mesh(this.zg, new THREE.ShaderMaterial({ uniforms: { uT: time }, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, vertexShader: 'attribute vec4 A; attribute vec4 B; attribute vec3 Cc; varying vec2 vP; varying vec4 vB; varying vec3 vC; varying vec2 vS; void main(){ vP=position.xz; vB=B; vC=Cc; vec2 s=B.x>2.5&&B.x<3.5?vec2(A.w,A.z):vec2(A.z); vS=s; vec2 p=position.xz*s; float c=cos(B.w),d=sin(B.w); p=vec2(c*p.x+d*p.y,-d*p.x+c*p.y); gl_Position=projectionMatrix*viewMatrix*vec4(A.x+p.x,.05+B.x*.006,A.y+p.y,1.); }', fragmentShader: `uniform float uT; varying vec2 vP; varying vec4 vB; varying vec3 vC; varying vec2 vS; void main(){ float d=length(vP),k=vB.x,q=vB.y,a=0.; vec3 c=vC; float px=.09/max(vS.x,.1);
      if(k<.5){ float w=(.16*(1.-q)+.03)*min(1.,6./vS.x); a=smoothstep(w,0.,abs(d-q*(1.-w)))*(1.-q*q)*1.3*(vS.x>5.?smoothstep(0.,.12,q):1.)+smoothstep(q,q*.4,d)*step(d,q)*.12*(1.-q); c*=1.7; }
      else if(k<1.5){ a=smoothstep(px*2.,0.,abs(d-1.+px*2.))*.95+step(d,q)*.34+step(d,1.)*.13; c*=1.35; }
      else if(k<2.5){ a=step(d,1.)*(.1+.2*smoothstep(.55,1.,d))+smoothstep(px*2.,0.,abs(d-1.+px*2.))*.8; a+=.12*step(d,1.)*smoothstep(.85,1.,sin(d*14.-uT*5.)); c*=1.3; }
      else if(k<3.5){ vec2 e=abs(vP); float b=max(smoothstep(1.-.12/vS.x,1.,e.x),smoothstep(1.-.12/vS.y,1.,e.y)); a=.16+b*.75+step(vP.y*.5+.5,q)*.26; c*=1.35; }
      else if(k<4.5){ a=smoothstep(1.,.25,d)*.42; c=vec3(0.); }
      else { float hx=max(abs(vP.x),abs(vP.y)); a=step(hx,1.)*(.22+.1*sin(uT*4.))+smoothstep(.86,.95,hx)*step(hx,1.)*.9; c*=1.4; }
      gl_FragColor=vec4(c,clamp(a,0.,1.)*vB.z); }` })); zm.frustumCulled = false; zm.renderOrder = 2; this.group.add(zm);
    this.bb = new Batch(this.group, new THREE.BoxGeometry(1, 1, 1).translate(0, 0, 0.5), new THREE.MeshBasicMaterial({ blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, toneMapped: false }), 260); this.bb.m.renderOrder = 5;
    const c = document.createElement('canvas'); c.width = 704; c.height = 64; const t = c.getContext('2d')!; t.font = '900 58px "Heebo Variable", Arial'; t.textAlign = 'center'; t.textBaseline = 'middle'; t.lineJoin = 'round'; t.lineWidth = 11; for (let i = 0; i < 11; i++) { t.strokeStyle = '#0a0a18'; t.fillStyle = '#fff'; const s = i < 10 ? String(i) : '+'; t.strokeText(s, 32 + i * 64, 35); t.fillText(s, 32 + i * 64, 35); }
    const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; const nq = new THREE.PlaneGeometry(1, 1); this.ng = new THREE.InstancedBufferGeometry(); this.ng.index = nq.index; this.ng.setAttribute('position', nq.attributes.position); this.ng.setAttribute('uv', nq.attributes.uv); this.ng.setAttribute('A', new THREE.InstancedBufferAttribute(this.na, 4).setUsage(THREE.DynamicDrawUsage)); this.ng.setAttribute('B', new THREE.InstancedBufferAttribute(this.nb, 4).setUsage(THREE.DynamicDrawUsage));
    const nm = new THREE.Mesh(this.ng, new THREE.ShaderMaterial({ uniforms: { map: { value: tx } }, transparent: true, depthTest: false, depthWrite: false, vertexShader: 'attribute vec4 A; attribute vec4 B; varying vec2 vU; varying vec2 vK; void main(){ vU=vec2((uv.x+B.y)/11.,uv.y); vK=B.zw; vec4 p=viewMatrix*vec4(A.xyz,1.); p.xy+=(position.xy+vec2(B.x*.56,0.))*A.w; gl_Position=projectionMatrix*p; }', fragmentShader: 'uniform sampler2D map; varying vec2 vU; varying vec2 vK; void main(){ vec4 t=texture2D(map,vU); vec3 c=vK.x<.5?vec3(1.):vK.x<1.5?vec3(1.,.82,.25):vK.x<2.5?vec3(1.,.4,.4):vec3(.45,1.,.65); gl_FragColor=vec4(t.rgb*c,t.a*vK.y); }' })); nm.frustumCulled = false; nm.renderOrder = 9; this.group.add(nm);
  }
  spark(x: number, y: number, z: number, vx: number, vy: number, vz: number, c: THREE.Color, size: number, life: number): void { const i = this.pi = (this.pi + 1) % NP, j = i * 3; this.pp[j] = x; this.pp[j + 1] = y; this.pp[j + 2] = z; this.pv[j] = vx; this.pv[j + 1] = vy; this.pv[j + 2] = vz; this.pc[j] = c.r; this.pc[j + 1] = c.g; this.pc[j + 2] = c.b; this.ps[i * 2] = size; this.ps[i * 2 + 1] = 1; this.pl[i * 2] = life; this.pl[i * 2 + 1] = life; }
  burst(x: number, z: number, c: string, n: number, sp = 6, size = 0.022, y = 0.7): void { n = Math.ceil(n * this.thin); const k = col(c); for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, s = sp * (0.35 + Math.random() * 0.8); this.spark(x, y, z, Math.cos(a) * s, 1.5 + Math.random() * sp * 0.7, Math.sin(a) * s, k, size * (0.6 + Math.random() * 0.8), 0.3 + Math.random() * 0.4); } }
  zone(k: number, x: number, z: number, r: number, T: number, c: string, a = 1, w = 0, f = 0): Zone { const q = { x, z, r, w, f, k, t: 0, T, c: col(c), a }; if (this.zones.length < 260) this.zones.push(q); return q; }
  wave(x: number, z: number, r: number, c: string, T = 0.45, a = 1): void { this.zone(Z.WAVE, x, z, r, T, c, a); if (r > 2.2) { flash(x, z, r * 1.25 + 2, Math.min(2.2, 0.5 + r * 0.13) * a, col(c), T * 1.3); press(x, z, r * 1.2, Math.min(1.1, 0.25 + r * 0.07), r * 1.2 / T); } }
  /** Drawn for one frame only. */
  now(k: number, x: number, z: number, r: number, q: number, a: number, c: string | THREE.Color, w = 0, f = 0): void { if (this.zn >= NZ) return; const i = this.zn++, A = i * 4, K = typeof c === 'string' ? col(c) : c; this.za[A] = x; this.za[A + 1] = z; this.za[A + 2] = r; this.za[A + 3] = w; this.zb[A] = k; this.zb[A + 1] = q; this.zb[A + 2] = a; this.zb[A + 3] = f; this.zc[i * 3] = K.r; this.zc[i * 3 + 1] = K.g; this.zc[i * 3 + 2] = K.b; }
  beam(x: number, z: number, x2: number, z2: number, w: number, c: string, T = 0.22, y = 0.9): void { if (this.beams.length < 200) { this.beams.push({ x, z, x2, z2, w, t: 0, T, c: col(c), y }); if (w > 0.15) for (const k of [0.25, 0.7]) flash(x + (x2 - x) * k, z + (z2 - z) * k, 5, 0.9, col(c), T * 1.5); } }
  num(x: number, z: number, v: number, c = 0, plus = false): void { if (!save.opt.nums || this.nums.length > 110) return; this.nums.push({ x: x + (Math.random() - 0.5) * 0.7, y: 1.7, z, v: (plus ? '+' : '') + Math.max(1, Math.round(v)), t: 0, s: c === 1 ? 1.15 : c ? 0.95 : 0.72, c }); }
  /** A marked circle around this point is about to go off. */
  danger(x: number, z: number): boolean { return this.zones.some((q) => q.k === Z.WARN && q.c === col('#ff2d6a') && q.T - q.t < 0.3 && Math.hypot(q.x - x, q.z - z) < q.r + 0.2); }
  clear(): void { this.zones = []; this.beams = []; this.nums = []; this.pl.fill(0); this.ps.fill(0); }
  /** Call once a frame, after every now(). */
  frame(dt: number): void {
    for (let i = 0; i < NP; i++) { const l = i * 2; if (this.pl[l] <= 0) continue; const j = i * 3; this.pl[l] -= dt; this.pv[j + 1] -= dt * 11; const d = Math.exp(-dt * 2.6); this.pv[j] *= d; this.pv[j + 2] *= d; this.pp[j] += this.pv[j] * dt; this.pp[j + 1] = Math.max(0.06, this.pp[j + 1] + this.pv[j + 1] * dt); this.pp[j + 2] += this.pv[j + 2] * dt; this.ps[l + 1] = Math.max(0, this.pl[l] / this.pl[l + 1]); }
    for (const n of ['position', 'color', 'sz']) this.pts.geometry.attributes[n].needsUpdate = true;
    this.zones = this.zones.filter((q) => { q.t += dt; const p = q.t / q.T; if (p >= 1) return false; this.now(q.k, q.x, q.z, q.r, p, q.a * (q.k === Z.FIELD ? Math.min(1, (1 - p) * 4) : 1), q.c, q.w, q.f); return true; });
    this.zg.instanceCount = this.zn; for (const n of ['A', 'B', 'Cc']) (this.zg.attributes[n] as THREE.InstancedBufferAttribute).needsUpdate = true; this.zn = 0;
    this.bb.begin(); this.beams = this.beams.filter((b) => { b.t += dt; if (b.t >= b.T) return false; this.ray(b.x, b.z, b.x2, b.z2, b.w, b.c, 1 - b.t / b.T, b.y); return true; }); for (const q of this.live) this.ray(...q); this.live = []; this.bb.end();
    let n = 0; this.nums = this.nums.filter((q) => { q.t += dt; if (q.t > 0.7) return false; const s = q.s * (q.t < 0.1 ? 0.5 + q.t * 9 : 1.4 - Math.min(0.4, (q.t - 0.1) * 2)), y = q.y + q.t * 2.2, a = q.t > 0.45 ? 1 - (q.t - 0.45) * 4 : 1; for (let i = 0; i < q.v.length && n < NN; i++, n++) { const j = n * 4; this.na[j] = q.x; this.na[j + 1] = y; this.na[j + 2] = q.z; this.na[j + 3] = s; this.nb[j] = i - (q.v.length - 1) / 2; this.nb[j + 1] = q.v[i] === '+' ? 10 : Number(q.v[i]); this.nb[j + 2] = q.c; this.nb[j + 3] = a; } return true; }); this.ng.instanceCount = n; this.ng.attributes.A.needsUpdate = this.ng.attributes.B.needsUpdate = true;
  }
  private live: [number, number, number, number, number, THREE.Color, number, number][] = [];
  /** A beam drawn for one frame. */
  hold(x: number, z: number, x2: number, z2: number, w: number, c: string, k = 1, y = 0.9): void { this.live.push([x, z, x2, z2, w, col(c), k, y]); if (w > 0.5) for (const q of [0.2, 0.55]) lamp(x + (x2 - x) * q, z + (z2 - z) * q, 7, 1.3, col(c)); }
  private ray(x: number, z: number, x2: number, z2: number, w: number, c: THREE.Color, k: number, y: number): void { const L = Math.hypot(x2 - x, z2 - z), f = Math.atan2(x2 - x, z2 - z); this.bb.put(x, y, z, f, w * k, w * 0.5 * k, L, c.r * 0.7 * k, c.g * 0.7 * k, c.b * 0.7 * k); this.bb.put(x, y, z, f, w * 0.4 * k, w * 0.3 * k, L, 1.5 * k, 1.5 * k, 1.5 * k); C.set(0); }
}
