/** Keyboard (by key position, so a Hebrew layout works), touch stick and buttons. */
export type Act = 'up' | 'down' | 'left' | 'right' | 'dash' | 'ult' | 'use' | 'menu' | 'map';
const KEYS: Record<string, Act> = {
  KeyW: 'up', ArrowUp: 'up', KeyS: 'down', ArrowDown: 'down', KeyA: 'left', ArrowLeft: 'left', KeyD: 'right', ArrowRight: 'right',
  Space: 'dash', ShiftLeft: 'dash', KeyQ: 'ult', KeyF: 'ult', KeyE: 'use', Enter: 'use', Escape: 'menu', KeyP: 'menu', KeyM: 'map',
};
const held = new Set<Act>(), hits = new Set<Act>();
export const input = {
  stick: { x: 0, z: 0, on: false },
  touch: matchMedia('(pointer: coarse)').matches,
  held: (a: Act): boolean => held.has(a),
  hit: (a: Act): boolean => hits.delete(a),
  press(a: Act): void { if (!held.has(a)) hits.add(a); held.add(a); },
  release(a: Act): void { held.delete(a); },
  clear(): void { held.clear(); hits.clear(); input.stick.on = false; input.stick.x = input.stick.z = 0; },
  endFrame(): void { hits.clear(); },
  /** Where the player wants to go, length 0..1. */
  dir(): { x: number; z: number } {
    if (input.stick.on) return { x: input.stick.x, z: input.stick.z };
    const x = Number(held.has('right')) - Number(held.has('left')), z = Number(held.has('down')) - Number(held.has('up')), m = Math.hypot(x, z) || 1;
    return { x: x / m, z: z / m };
  },
};
const typing = (e: Event): boolean => e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement;
addEventListener('keydown', (e) => {
  const a = KEYS[e.code]; if (!a || typing(e) || e.ctrlKey || e.altKey || e.metaKey) return;
  if (document.body.classList.contains('playing')) e.preventDefault();
  if (!e.repeat) input.press(a);
});
addEventListener('keyup', (e) => { const a = KEYS[e.code]; if (a) input.release(a); });
addEventListener('blur', () => input.clear());
addEventListener('touchstart', () => { input.touch = true; document.body.classList.add('touch'); }, { once: true, passive: true });
if (input.touch) document.body.classList.add('touch');
export function bindTouch(): void {
  const base = document.getElementById('stick')!, knob = base.firstElementChild as HTMLElement; let id = -1;
  const move = (e: PointerEvent) => {
    const r = base.getBoundingClientRect(), R = r.width / 2; let x = (e.clientX - r.left - R) / R, z = (e.clientY - r.top - R) / R; const m = Math.hypot(x, z); if (m > 1) { x /= m; z /= m; }
    input.stick.x = x; input.stick.z = z; input.stick.on = m > 0.16; knob.style.transform = `translate(${x * R * 0.6}px, ${z * R * 0.6}px)`;
  };
  base.addEventListener('pointerdown', (e) => { id = e.pointerId; base.setPointerCapture(id); move(e); });
  base.addEventListener('pointermove', (e) => { if (e.pointerId === id) move(e); });
  const end = (e: PointerEvent) => { if (e.pointerId !== id) return; id = -1; input.stick.on = false; input.stick.x = input.stick.z = 0; knob.style.transform = ''; };
  base.addEventListener('pointerup', end); base.addEventListener('pointercancel', end);
  document.querySelectorAll<HTMLElement>('[data-k]').forEach((b) => {
    const a = b.dataset.k as Act;
    b.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); input.press(a); b.setPointerCapture(e.pointerId); });
    for (const n of ['pointerup', 'pointercancel']) b.addEventListener(n, () => input.release(a));
  });
}
