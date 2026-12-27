/** All sound is made in code: effects, and music whose layers join as the danger grows. */
import { save } from './save';
let ac: AudioContext | null = null, fx: GainNode, mus: GainNode, echo: DelayNode, noise: AudioBuffer;
export function wake(): void {
  if (ac) { if (ac.state === 'suspended') void ac.resume(); return; }
  try { ac = new AudioContext(); } catch { return; }
  const out = ac.createDynamicsCompressor(); out.connect(ac.destination); fx = ac.createGain(); mus = ac.createGain(); fx.connect(out); mus.connect(out);
  echo = ac.createDelay(1); echo.delayTime.value = 0.34; const fb = ac.createGain(), wet = ac.createGain(); fb.gain.value = 0.36; wet.gain.value = 0.4; echo.connect(fb); fb.connect(echo); echo.connect(wet); wet.connect(mus);
  noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  volumes(); setInterval(beat, 60);
}
export function volumes(): void { if (!ac) return; fx.gain.value = save.opt.sfx * 0.55; mus.gain.value = save.opt.music * 0.36; }
function tone(hz: number, to: number, len: number, vol: number, type: OscillatorType = 'square', at = 0): void {
  if (!ac) return; const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(hz, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + len);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0008, t + len); o.connect(g); g.connect(fx); o.start(t); o.stop(t + len);
}
function hiss(len: number, vol: number, hz: number, out: AudioNode = fx, at = 0, type: BiquadFilterType = 'lowpass'): void {
  if (!ac) return; const t = ac.currentTime + at, s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noise; f.type = type; f.frequency.setValueAtTime(hz, t); if (type === 'lowpass') f.frequency.exponentialRampToValueAtTime(90, t + len);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0008, t + len); s.connect(f); f.connect(g); g.connect(out); s.start(t, Math.random() * 0.4, len);
}
const arp = (n: number[], step: number, vol: number, type: OscillatorType = 'triangle') => n.forEach((h, i) => tone(h, h, step * 2.2, vol, type, i * step));
/** Hundreds of things happen at once, so each repeated sound has a shortest gap. */
const lastAt: Record<string, number> = {};
const gap = (k: string, ms: number, f: () => void) => { const n = performance.now(); if (n - (lastAt[k] ?? -1e9) < ms) return; lastAt[k] = n; f(); };
let gems = 0, gemT = 0;
export const sfx = {
  click: () => tone(560, 760, 0.05, 0.1, 'triangle'), hover: () => tone(900, 960, 0.03, 0.03, 'sine'), bit: () => arp([784, 1175], 0.06, 0.16), nope: () => tone(190, 95, 0.24, 0.2, 'sawtooth'), ping: () => tone(1240, 1240, 0.16, 0.1, 'sine'), ready: () => arp([659, 880], 0.08, 0.13),
  win: () => arp([523, 659, 784, 1047, 1319], 0.09, 0.2), card: () => arp([659, 988, 1319], 0.07, 0.18), coin: () => gap('coin', 45, () => arp([1319, 1760], 0.04, 0.06)),
  gem: () => gap('gem', 38, () => { const n = performance.now(); gems = n - gemT > 700 ? 0 : Math.min(gems + 1, 14); gemT = n; tone(620 * 2 ** ([0, 2, 4, 7, 9][gems % 5] / 12 + Math.floor(gems / 5) * 0.5), 900, 0.07, 0.05, 'sine'); }),
  shot: () => gap('shot', 70, () => tone(1100 + Math.random() * 200, 320, 0.08, 0.045, 'triangle')), hit: () => gap('hit', 55, () => { tone(260 + Math.random() * 80, 120, 0.05, 0.05, 'square'); }), pop: () => gap('pop', 50, () => { hiss(0.09, 0.13, 2600); tone(420 + Math.random() * 240, 1100, 0.09, 0.045, 'sine'); }),
  hurt: () => { tone(220, 60, 0.25, 0.28, 'sawtooth'); hiss(0.2, 0.25, 900); }, dash: () => { hiss(0.2, 0.2, 5200, fx, 0, 'highpass'); tone(300, 900, 0.13, 0.08, 'sine'); }, boom: () => gap('boom', 90, () => { hiss(0.6, 0.45, 1300); tone(110, 30, 0.5, 0.35, 'sine'); }),
  zap: () => gap('zap', 90, () => { tone(1500, 160, 0.14, 0.08, 'sawtooth'); hiss(0.08, 0.08, 4000, fx, 0, 'highpass'); }), beam: () => gap('beam', 140, () => { tone(1900, 500, 0.3, 0.07, 'sawtooth'); tone(950, 1300, 0.16, 0.06, 'sine'); }), ring: () => gap('ring', 160, () => { tone(150, 520, 0.28, 0.14, 'sine'); hiss(0.25, 0.1, 1800); }),
  level: () => { arp([523, 659, 784, 1047], 0.055, 0.2, 'square'); arp([1047, 1319, 1568], 0.08, 0.1); }, gold: () => arp([784, 988, 1175, 1568, 1976, 2349], 0.06, 0.17), evolve: () => { arp([392, 523, 659, 784, 1047, 1319, 1568, 2093], 0.075, 0.22, 'square'); hiss(1, 0.2, 6000, fx, 0, 'highpass'); },
  chest: () => arp([659, 784, 988, 1319], 0.08, 0.17, 'square'), ult: () => { tone(80, 900, 0.6, 0.3, 'sawtooth'); hiss(0.9, 0.35, 3000); }, warn: () => { for (let i = 0; i < 3; i++) { tone(340, 340, 0.2, 0.2, 'sawtooth', i * 0.32); tone(510, 510, 0.2, 0.1, 'square', i * 0.32); } }, warnish: () => gap('wn', 200, () => tone(300, 620, 0.3, 0.12, 'sawtooth')), shield: () => { arp([1760, 1397, 1047], 0.05, 0.13, 'sine'); hiss(0.4, 0.2, 5000, fx, 0, 'highpass'); },
  crack: () => gap('crack', 60, () => { hiss(0.14, 0.3, 3200); tone(300, 90, 0.09, 0.16, 'square'); }), kick: () => { tone(180, 60, 0.16, 0.4, 'sine'); tone(900, 240, 0.07, 0.12, 'triangle'); hiss(0.07, 0.2, 2600); }, bump: () => gap('bump', 80, () => { tone(150, 70, 0.14, 0.24, 'sine'); tone(620, 420, 0.06, 0.05, 'triangle'); }), dodge: () => { tone(1300, 320, 0.5, 0.16, 'sine'); arp([1047, 1568, 2093], 0.07, 0.14, 'triangle'); hiss(0.5, 0.15, 6000, fx, 0, 'highpass'); }, slam: () => gap('slam', 70, () => { tone(130, 45, 0.16, 0.26, 'sine'); hiss(0.1, 0.2, 1500); }), hum: () => gap('hum', 420, () => tone(220, 330, 0.4, 0.06, 'triangle')),
  power: () => arp([523, 784, 1047, 1568], 0.06, 0.17, 'square'), heal: () => arp([659, 880, 1175], 0.06, 0.1, 'sine'), step: () => gap('step', 230, () => hiss(0.05, 0.05, 900)), door: () => { hiss(0.12, 0.2, 1200); tone(200, 420, 0.16, 0.1, 'triangle'); }, talk: () => gap('talk', 60, () => tone(380 + Math.random() * 160, 420, 0.05, 0.05, 'triangle')), lose: () => arp([523, 440, 349, 262], 0.16, 0.2), warp: () => { tone(120, 1600, 1, 0.16, 'sine'); hiss(1, 0.2, 7000, fx, 0, 'highpass'); },
};
/** key 0 = the station; 1..7 worlds; 8 the wave. heat 0..3 adds layers; boss changes the drums. */
export const mood = { key: 0, heat: 0, boss: false, hush: false };
interface Tune { bpm: number; root: number; prog: number[]; scale: number[]; lead: OscillatorType; swing?: number }
const MIN = [0, 3, 5, 7, 10], MAJ = [0, 2, 4, 7, 9], DOR = [0, 2, 3, 7, 9], PHR = [0, 1, 5, 7, 8], LYD = [0, 2, 6, 7, 11];
const TUNES: Tune[] = [
  { bpm: 82, root: 41, prog: [0, 5, -3, 2], scale: MAJ, lead: 'sine' }, { bpm: 112, root: 38, prog: [0, 3, -4, -2], scale: DOR, lead: 'triangle' }, { bpm: 120, root: 40, prog: [0, 1, -2, 0], scale: PHR, lead: 'sawtooth' }, { bpm: 126, root: 37, prog: [0, -4, 3, -2], scale: MIN, lead: 'square' },
  { bpm: 108, root: 42, prog: [0, 1, 5, 1], scale: [0, 1, 4, 5, 7], lead: 'triangle' }, { bpm: 130, root: 36, prog: [0, 0, 3, -2], scale: MIN, lead: 'square' }, { bpm: 118, root: 43, prog: [0, 5, 7, 5], scale: LYD, lead: 'triangle' }, { bpm: 134, root: 39, prog: [0, -4, -2, 3], scale: DOR, lead: 'sawtooth' }, { bpm: 124, root: 38, prog: [0, -4, 3, 5], scale: MIN, lead: 'sine' },
];
let step = 0, next = 0; const hz = (n: number) => 440 * 2 ** ((n - 69) / 12);
function note(h: number, at: number, len: number, vol: number, type: OscillatorType, cut: number, wet = false): void {
  const o = ac!.createOscillator(), f = ac!.createBiquadFilter(), g = ac!.createGain(); o.type = type; o.frequency.value = h; f.type = 'lowpass'; f.frequency.setValueAtTime(cut, at); f.frequency.exponentialRampToValueAtTime(cut * 0.35, at + len);
  g.gain.setValueAtTime(0.0001, at); g.gain.linearRampToValueAtTime(vol, at + 0.012); g.gain.exponentialRampToValueAtTime(0.0006, at + len); o.connect(f); f.connect(g); g.connect(mus); if (wet) g.connect(echo); o.start(at); o.stop(at + len + 0.02);
}
/** A fixed melody per tune, written once from its number, so every world has a theme that comes back. */
const themes = TUNES.map((_, k) => { let s = 77 + k * 131; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647); let at = 2; return Array.from({ length: 32 }, (_, i) => { if (i % 2 && r() < 0.45) return -1; if (r() < 0.16) return -1; at = Math.max(0, Math.min(7, at + Math.round((r() - 0.5) * 4))); return at; }); });
function beat(): void {
  if (!ac || ac.state !== 'running' || document.hidden || save.opt.music <= 0) { if (ac) next = ac.currentTime + 0.1; return; }
  const T = TUNES[mood.key], heat = mood.hush ? 0 : mood.heat, s16 = 15 / (T.bpm + (mood.boss ? 10 : 0)); if (next < ac.currentTime) next = ac.currentTime + 0.05;
  while (next < ac.currentTime + 0.18) {
    const bar = Math.floor(step / 16) % 16, s = step % 16, root = T.root + T.prog[Math.floor(bar / 2) % 4], deg = (d: number) => T.scale[d % T.scale.length] + 12 * Math.floor(d / T.scale.length);
    if (s === 0 && bar % 2 === 0) for (const k of [0, 2, 3, 4]) note(hz(root + 24 + deg(k)), next, s16 * 31, 0.055, 'sawtooth', 700 + heat * 260);
    if (mood.key === 0 ? s % 8 === 0 : s % 2 === 0) note(hz(root + (s % 8 === 6 && heat > 1 ? 12 : 0)), next, s16 * (mood.key === 0 ? 7 : 1.8), mood.hush ? 0.14 : 0.3, heat > 1 ? 'sawtooth' : 'triangle', 380 + heat * 320);
    if (s % 2 === 0) { const m = themes[mood.key][(Math.floor(step / 2)) % 32]; if (m >= 0 && (mood.key === 0 || heat > 0 || bar % 4 > 1)) note(hz(root + 36 + deg(m)), next, s16 * 3.4, 0.085, T.lead, 2600, true); }
    if (heat > 0 && s % 4 === 2) note(hz(root + 48 + deg((step >> 2) % 5)), next, s16 * 1.4, 0.035, 'square', 3600, true);
    if (mood.key > 0 && !mood.hush) {
      if (s % (heat > 1 || mood.boss ? 4 : 8) === 0 || (mood.boss && s === 14)) { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.setValueAtTime(135, next); o.frequency.exponentialRampToValueAtTime(42, next + 0.12); g.gain.setValueAtTime(0.72, next); g.gain.exponentialRampToValueAtTime(0.001, next + 0.24); o.connect(g); g.connect(mus); o.start(next); o.stop(next + 0.26); }
      if (heat > 0 && s % 8 === 4) hiss(0.16, 0.32, 2400, mus, next - ac.currentTime, 'highpass'); if (s % 2 === (heat > 2 ? 0 : 1)) hiss(0.04, 0.05 + heat * 0.025, 7500, mus, next - ac.currentTime, 'highpass');
    }
    next += s16; step++;
  }
}
