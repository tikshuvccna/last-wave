/** The picture: camera, lights, sky, bloom, and a quality level that adapts to the computer. */
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { save } from '../core/save';
import { cap, liveFrame, NL } from './live';
import { edge, time } from './mat';
import { clamp, lerp } from '../core/util';
/** The last touch on the picture: contrast, soft dark corners, and what the hero feels (a hit, low health, slow time). */
const FEEL = { uniforms: { tDiffuse: { value: null }, uHit: { value: 0 }, uLow: { value: 0 }, uSlow: { value: 0 }, uT: { value: 0 }, uDay: { value: 0 } }, vertexShader: 'varying vec2 u; void main(){ u=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: `uniform sampler2D tDiffuse; uniform float uHit,uLow,uSlow,uT,uDay; varying vec2 u;
  void main(){ vec2 d=u-.5; float r=dot(d,d); vec2 o=d*(uHit*.022+uSlow*.012*r*4.); vec3 c=vec3(texture2D(tDiffuse,u+o).r,texture2D(tDiffuse,u).g,texture2D(tDiffuse,u-o).b);
  float l=dot(c,vec3(.299,.587,.114)); c=mix(vec3(l),c,1.12-uSlow*.55); c=mix(c,c*c*(3.-2.*c),.22-.1*uDay); c*=1.-r*mix(.85,.4,uDay); c=mix(c,c*vec3(.72,.95,1.25),uSlow*.7); c+=vec3(.75,.05,.12)*(uHit*.5+uLow*(.34+.16*sin(uT*5.)))*smoothstep(.12,.55,r)*1.4; gl_FragColor=vec4(c,1.); }` };
export class Stage {
  r: THREE.WebGLRenderer; cam = new THREE.PerspectiveCamera(42, 1, 0.5, 260); scene = new THREE.Scene();
  hemi = new THREE.HemisphereLight('#fff', '#222', 1); sun = new THREE.DirectionalLight('#fff', 2);
  feel = new ShaderPass(FEEL); hit = 0; low = 0; slowT = 0; private kick = 0; private comp: EffectComposer; private bloom: UnrealBloomPass; private w = 0; private h = 0; private slow = 0; private n = 0; private sum = 0; q: 0 | 1 | 2 = 2;
  look = { x: 0, z: 0 }; dist = 1; shakeT = 0; tilt = 0.96; private want = 1; lift = 0;
  constructor(canvas: HTMLCanvasElement) {
    this.r = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); this.r.toneMapping = THREE.ACESFilmicToneMapping; this.r.toneMappingExposure = 1.12; this.r.shadowMap.enabled = true; this.r.shadowMap.type = THREE.PCFShadowMap;
    this.sun.castShadow = true; this.sun.shadow.mapSize.set(1536, 1536); const c = this.sun.shadow.camera; c.left = c.bottom = -30; c.right = c.top = 30; c.near = 5; c.far = 90; this.sun.shadow.bias = -0.0008; this.sun.shadow.normalBias = 0.05;
    this.scene.add(this.hemi, this.sun, this.sun.target);
    const rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 }); this.comp = new EffectComposer(this.r, rt); this.bloom = new UnrealBloomPass(new THREE.Vector2(4, 4), 0.4, 0.45, 1); this.comp.addPass(new RenderPass(this.scene, this.cam)); this.comp.addPass(this.bloom); this.comp.addPass(new OutputPass()); this.comp.addPass(this.feel);
    this.setQ(save.opt.quality === 3 ? save.opt.auto : save.opt.quality); addEventListener('resize', () => this.size()); this.size();
  }
  setQ(q: 0 | 1 | 2): void { this.q = q; this.sun.castShadow = q > 1; cap.lights = [0, 5, NL][q]; this.slow = 0; this.size(true); }
  size(force = false): void {
    const w = innerWidth, h = innerHeight; if (!force && w === this.w && h === this.h) return; this.w = w; this.h = h; const pr = Math.min(devicePixelRatio, [0.8, 1, 1.5][this.q]); this.r.setPixelRatio(pr); this.r.setSize(w, h, false); this.comp.setPixelRatio(pr); this.comp.setSize(w, h); this.bloom.resolution.set(w * pr / 2, h * pr / 2);
    this.cam.aspect = w / h; this.want = w / h < 1 ? 1.32 : h < 480 ? 0.92 : 1; this.cam.updateProjectionMatrix();
  }
  mood(o: { sky: string; fog: string; near: number; far: number; sun: string; sunI: number; amb: string; ambI: number; ground: string }): void {
    this.scene.background = new THREE.Color(o.sky); this.scene.fog = new THREE.Fog(o.fog, o.near, o.far); this.sun.color.set(o.sun); this.sun.intensity = o.sunI; this.hemi.color.set(o.amb).lerp(new THREE.Color('#ffffff'), 0.35); this.hemi.groundColor.set(o.ground); this.hemi.intensity = o.ambI; edge.value.set(o.amb).lerp(new THREE.Color(o.sun), 0.4); const day = new THREE.Color(o.sky).getHSL({ h: 0, s: 0, l: 0 }).l > 0.5; this.bloom.strength = day ? 0.16 : 0.38; this.bloom.threshold = day ? 1.15 : 1; this.r.toneMappingExposure = day ? 0.74 : 1.16; this.feel.uniforms.uDay.value = day ? 1 : 0; this.hit = this.low = this.slowT = 0;
  }
  shake(k: number): void { if (save.opt.shake) this.shakeT = Math.min(1, Math.max(this.shakeT, k)); }
  /** Prepares every material now, behind the dark curtain. */
  ready(): void { this.render(0, this.look.x, this.look.z, 0); }
  /** A short push of the camera towards the action. */
  punch(k: number): void { if (save.opt.shake) this.kick = Math.max(this.kick, k); }
  snap(x: number, z: number): void { this.look.x = x; this.look.z = z; }
  render(dt: number, x: number, z: number, real: number): void {
    time.value += dt; liveFrame(dt, this.look.x, this.look.z); this.kick = Math.max(0, this.kick - real * 1.6); this.hit = Math.max(0, this.hit - real * 3.2); const F = this.feel.uniforms; F.uHit.value = this.hit; F.uT.value = time.value; F.uLow.value += (this.low - F.uLow.value) * Math.min(1, real * 5); F.uSlow.value += (this.slowT - F.uSlow.value) * Math.min(1, real * 12); const k = 1 - Math.exp(-dt * 7); this.look.x = lerp(this.look.x, x, k); this.look.z = lerp(this.look.z, z, k); this.shakeT = Math.max(0, this.shakeT - real * 2.4);
    const s = this.shakeT * this.shakeT, a = time.value * 47, D = 25 * this.dist * this.want * (1 - this.kick * this.kick * 0.22), y = Math.sin(this.tilt) * D, b = Math.cos(this.tilt) * D;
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
