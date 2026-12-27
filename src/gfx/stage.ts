/** The picture: camera, lights, sky, bloom, and a quality level that adapts to the computer. */
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { save } from '../core/save';
import { edge, time } from './mat';
import { clamp, lerp } from '../core/util';
export class Stage {
  r: THREE.WebGLRenderer; cam = new THREE.PerspectiveCamera(42, 1, 0.5, 260); scene = new THREE.Scene();
  hemi = new THREE.HemisphereLight('#fff', '#222', 1); sun = new THREE.DirectionalLight('#fff', 2);
  private comp: EffectComposer; private bloom: UnrealBloomPass; private w = 0; private h = 0; private slow = 0; private n = 0; private sum = 0; q: 0 | 1 | 2 = 2;
  look = { x: 0, z: 0 }; dist = 1; shakeT = 0; tilt = 0.96; private want = 1; lift = 0;
  constructor(canvas: HTMLCanvasElement) {
    this.r = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); this.r.toneMapping = THREE.ACESFilmicToneMapping; this.r.toneMappingExposure = 1.12; this.r.shadowMap.enabled = true; this.r.shadowMap.type = THREE.PCFShadowMap;
    this.sun.castShadow = true; this.sun.shadow.mapSize.set(1536, 1536); const c = this.sun.shadow.camera; c.left = c.bottom = -30; c.right = c.top = 30; c.near = 5; c.far = 90; this.sun.shadow.bias = -0.0008; this.sun.shadow.normalBias = 0.05;
    this.scene.add(this.hemi, this.sun, this.sun.target);
    const rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 }); this.comp = new EffectComposer(this.r, rt); this.bloom = new UnrealBloomPass(new THREE.Vector2(4, 4), 0.4, 0.45, 1); this.comp.addPass(new RenderPass(this.scene, this.cam)); this.comp.addPass(this.bloom); this.comp.addPass(new OutputPass());
    this.setQ(save.opt.quality === 3 ? save.opt.auto : save.opt.quality); addEventListener('resize', () => this.size()); this.size();
  }
  setQ(q: 0 | 1 | 2): void { this.q = q; this.sun.castShadow = q > 1; this.slow = 0; this.size(true); }
  size(force = false): void {
    const w = innerWidth, h = innerHeight; if (!force && w === this.w && h === this.h) return; this.w = w; this.h = h; const pr = Math.min(devicePixelRatio, [0.8, 1, 1.5][this.q]); this.r.setPixelRatio(pr); this.r.setSize(w, h, false); this.comp.setPixelRatio(pr); this.comp.setSize(w, h); this.bloom.resolution.set(w * pr / 2, h * pr / 2);
    this.cam.aspect = w / h; this.want = w / h < 1 ? 1.32 : h < 480 ? 0.92 : 1; this.cam.updateProjectionMatrix();
  }
  mood(o: { sky: string; fog: string; near: number; far: number; sun: string; sunI: number; amb: string; ambI: number; ground: string }): void {
    this.scene.background = new THREE.Color(o.sky); this.scene.fog = new THREE.Fog(o.fog, o.near, o.far); this.sun.color.set(o.sun); this.sun.intensity = o.sunI; this.hemi.color.set(o.amb).lerp(new THREE.Color('#ffffff'), 0.35); this.hemi.groundColor.set(o.ground); this.hemi.intensity = o.ambI; edge.value.set(o.amb).lerp(new THREE.Color(o.sun), 0.4); const day = new THREE.Color(o.sky).getHSL({ h: 0, s: 0, l: 0 }).l > 0.5; this.bloom.strength = day ? 0.16 : 0.38; this.bloom.threshold = day ? 1.15 : 1; this.r.toneMappingExposure = day ? 0.8 : 1.12;
  }
  shake(k: number): void { if (save.opt.shake) this.shakeT = Math.min(1, Math.max(this.shakeT, k)); }
  snap(x: number, z: number): void { this.look.x = x; this.look.z = z; }
  render(dt: number, x: number, z: number, real: number): void {
    time.value += dt; const k = 1 - Math.exp(-dt * 7); this.look.x = lerp(this.look.x, x, k); this.look.z = lerp(this.look.z, z, k); this.shakeT = Math.max(0, this.shakeT - real * 2.4);
    const s = this.shakeT * this.shakeT, a = time.value * 47, D = 25 * this.dist * this.want, y = Math.sin(this.tilt) * D, b = Math.cos(this.tilt) * D;
    this.cam.position.set(this.look.x + Math.sin(a) * s * 0.9, y, this.look.z + b + Math.cos(a * 1.3) * s * 0.9); this.cam.lookAt(this.look.x + Math.sin(a * 0.9) * s * 0.4, 0.8 + this.lift, this.look.z);
    this.sun.position.set(this.look.x - 14, 34, this.look.z + 12); this.sun.target.position.set(this.look.x, 0, this.look.z);
    if (this.q > 0) this.comp.render(); else this.r.render(this.scene, this.cam);
    if (save.opt.quality === 3 && real < 0.25 && !document.hidden) { this.sum += real; if (++this.n >= 90) { const avg = this.sum / this.n; this.n = this.sum = 0; this.slow = avg > 0.027 ? this.slow + 1 : 0; if (this.slow >= 2 && this.q > 0) { this.setQ((this.q - 1) as 0 | 1); save.opt.auto = this.q; } } }
  }
  /** World point to screen pixels. */
  toScreen(x: number, y: number, z: number): { x: number; y: number; on: boolean } { V.set(x, y, z).project(this.cam); return { x: (V.x * 0.5 + 0.5) * this.w, y: (-V.y * 0.5 + 0.5) * this.h, on: V.z < 1 && Math.abs(V.x) < 1.05 && Math.abs(V.y) < 1.05 }; }
  zoom(to: number, dt: number): void { this.dist += clamp(to - this.dist, -dt, dt); }
}
const V = new THREE.Vector3();
