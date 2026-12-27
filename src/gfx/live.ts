/** What the whole picture reacts to: moving lights, pressure waves and the walker. Shared by every material. */
import * as THREE from 'three';
export const NL = 8, NW = 6;
const L = Array.from({ length: NL }, () => new THREE.Vector4()), LC = Array.from({ length: NL }, () => new THREE.Color()), W = Array.from({ length: NW }, () => new THREE.Vector4());
export const live = { uL: { value: L }, uLC: { value: LC }, uLn: { value: 0 }, uW: { value: W }, uMe: { value: new THREE.Vector4(0, 0, 0, 0) }, uEye: { value: new THREE.Vector2() } };
interface Lamp { x: number; z: number; r: number; k: number; c: THREE.Color; t: number; T: number }
let lamps: Lamp[] = [], now: Lamp[] = [], waves: { x: number; z: number; r: number; v: number; max: number; k: number }[] = [];
/** How many lights may be on at once. 0 on weak computers. */
export const cap = { lights: NL };
/** A flash that fades. */
export const flash = (x: number, z: number, r: number, k: number, c: THREE.Color, T = 0.35): void => { if (lamps.length < 60) lamps.push({ x, z, r, k, c, t: 0, T }); };
/** A light for this frame only. */
export const lamp = (x: number, z: number, r: number, k: number, c: THREE.Color): void => { if (now.length < 40) now.push({ x, z, r, k, c, t: 0, T: 1 }); };
/** A ring of pressure that bends plants on its way out. */
export const press = (x: number, z: number, max: number, k = 1, v = 22): void => { if (waves.length >= NW) waves.shift(); waves.push({ x, z, r: 0.3, v, max, k }); };
export const still = (): void => { lamps = []; now = []; waves = []; };
/** Once a frame, before drawing: the strongest lights near the eye win. */
export function liveFrame(dt: number, x: number, z: number): void {
  live.uEye.value.set(x, z); lamps = lamps.filter((q) => (q.t += dt) < q.T); const l = [...lamps, ...now].map((q) => ({ q, s: q.k * (1 - q.t / q.T) * q.r / (6 + Math.hypot(q.x - x, q.z - z)) })).sort((a, b) => b.s - a.s).slice(0, cap.lights); now = [];
  l.forEach(({ q }, i) => { const f = 1 - q.t / q.T; L[i].set(q.x, q.z, q.r, q.k * f * f); LC[i].copy(q.c); }); live.uLn.value = l.length;
  waves = waves.filter((q) => (q.r += q.v * dt) < q.max); for (let i = 0; i < NW; i++) { const q = waves[i]; if (q) W[i].set(q.x, q.z, q.r, q.k * (1 - q.r / q.max)); else W[i].set(0, 0, 0, 0); }
}
export const LIGHTS = `uniform vec4 uL[${NL}]; uniform vec3 uLC[${NL}]; uniform int uLn;
vec3 lamps(vec3 w,vec3 n){ vec3 o=vec3(0.); for(int i=0;i<${NL};i++){ if(i>=uLn)break; vec3 d=vec3(uL[i].x,1.1,uL[i].y)-w; float l=length(d),a=max(0.,1.-l/uL[i].z); o+=uLC[i]*uL[i].w*a*a*(.35+.65*max(0.,dot(n,(viewMatrix*vec4(d/max(l,.01),0.)).xyz))); } return o/(1.+.55*max(o.r,max(o.g,o.b))); }`;
