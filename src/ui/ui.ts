/** What is drawn over the picture: the numbers, the messages, the talk box and the cards. */
import { sfx } from '../core/audio';
import { save, store } from '../core/save';
import { volumes } from '../core/audio';
import { BOOSTS, TOOLS, type BoostId, type ToolId } from '../game/data';
import { relicText, type Card, type Quiz, type Run } from '../game/run';
import { bidi, button, el } from '../learn/kit';
import { note as remember } from '../learn/know';
import { icon } from './icons';
export const $ = (id: string): HTMLElement => document.getElementById(id)!;
const PC = ['#ff5f7a', '#ffcf4a', '#4ab8ff', '#5dff9a'], last = new Map<string, string>();
/** Writes only when something changed. */
const set = (id: string, v: string, how: 't' | 'h' | 'w' | 'c' = 't'): void => { const k = id + how; if (last.get(k) === v) return; last.set(k, v); const e = $(id); if (how === 't') e.textContent = v; else if (how === 'h') e.innerHTML = v; else if (how === 'c') e.className = v; else (e.firstElementChild as HTMLElement).style.width = v; };
export const mmss = (s: number): string => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const pct = (v: number): string => (Math.max(0, Math.min(1, v)) * 100).toFixed(1) + '%';
const kind = (c: Card): { n: string; d: string; f: string; c: string; ic: string; tag: string } => {
  if (c.kind === 'tool') { const t = TOOLS[c.id as ToolId]; return { n: t.n, d: c.lvl === 1 ? t.d : t.ups[Math.min(4, c.lvl - 2)], f: t.fact, c: t.c, ic: c.id, tag: c.lvl === 1 ? 'כלי חדש' : 'רמה ' + c.lvl }; }
  if (c.kind === 'boost') { const t = BOOSTS[c.id as BoostId]; return { n: t.n, d: t.d, f: t.fact, c: t.c, ic: c.id, tag: c.lvl === 1 ? 'שדרוג חדש' : 'רמה ' + c.lvl }; }
  if (c.kind === 'evo') { const t = TOOLS[c.id as ToolId]; return { n: t.evo, d: t.evoD, f: `${t.n} + ${BOOSTS[t.pair].n}`, c: t.c, ic: c.id, tag: 'גרסה סופית!' }; }
  return c.kind === 'heal' ? { n: 'טעינה', d: 'ריפוי 40%', f: '', c: '#ff7a8a', ic: 'heal', tag: '' } : { n: 'ארנק', d: '25 מטבעות', f: '', c: '#ffcf4a', ic: 'coin', tag: '' };
};
function card(c: Card, i: number, pairs: string, press: () => void): HTMLButtonElement {
  const k = kind(c), b = button('kard' + (c.kind === 'evo' ? ' evo' : c.gold ? ' gold' : ''), '', press); b.style.setProperty('--c', k.c); const d = el('div', 'disc'); d.innerHTML = icon(k.ic); if (i >= 0) b.append(el('i', '', String(i + 1))); b.append(d, el('small', '', c.gold && c.kind !== 'evo' ? 'זהב: שתי רמות!' : k.tag), el('b', '', k.n), el('span', '', k.d)); if (c.kind === 'tool' || c.kind === 'boost') { const max = c.kind === 'tool' ? 6 : 5, o = el('div', 'dots'), to = c.lvl + (c.gold ? 1 : 0); for (let j = 1; j <= max; j++) o.append(el('u', j < c.lvl ? 'on' : j <= to ? 'new' : '')); b.append(o); } if (pairs) b.append(el('small', '', pairs)); else if (k.f) b.append(el('em', '', k.f)); return b;
}
/** Tells which partner completes a tool. */
const partner = (r: Run, c: Card): string => { if (c.kind === 'boost') { const a = r.arms.find((q) => !q.evo && TOOLS[q.id].pair === c.id); return a ? `משלים את ${TOOLS[a.id].n}` : ''; } if (c.kind === 'tool') { const p = TOOLS[c.id as ToolId].pair; return r.boosts[p] ? `מתאים ל-${BOOSTS[p].n}` : ''; } return ''; };
let keys: ((e: KeyboardEvent) => void) | null = null;
const onKeys = (f: ((n: number) => void) | null): void => { if (keys) removeEventListener('keydown', keys); keys = f ? (e) => { const n = Number(e.key); if (n >= 1 && n <= 5 && !e.repeat) f(n - 1); } : null; if (keys) addEventListener('keydown', keys); };
const lock = (h: HTMLElement): void => { h.style.pointerEvents = 'none'; setTimeout(() => (h.style.pointerEvents = ''), 330); };
export const ui = {
  hud(r: Run): void {
    set('xp', pct(r.xp / r.need()), 'w'); ($('xp').lastElementChild as HTMLElement).textContent = String(r.lvl); set('hp', pct(r.p.hp / r.p.max), 'w'); ($('hp').lastElementChild as HTMLElement).textContent = `${Math.ceil(r.p.hp)} / ${Math.round(r.p.max)}`; $('hp').classList.toggle('low', r.p.hp < r.p.max * 0.3); set('clock', mmss(r.mode.locked ? Math.max(0, 300 - r.time) : r.time)); set('tK', `<svg class="ic" viewBox="0 0 24 24" fill="#ff8aa8"><path d="M12 2l3 5 6-1-2 6 3 5-6 1-4 4-4-4-6-1 3-5-2-6 6 1z"/></svg>${r.kills.toLocaleString()}`, 'h'); set('tC', icon('coin') + r.coins, 'h');
    set('gear', r.arms.map((a) => `<span class="${a.evo ? 'evo' : ''}" style="--c:${TOOLS[a.id].c}">${icon(a.id)}<em>${a.evo ? '★' : a.lvl}</em></span>`).join('') + Object.entries(r.boosts).map(([k, v]) => `<span class="bo" style="--c:${BOOSTS[k as BoostId].c}">${icon(k)}<em>${v}</em></span>`).join(''), 'h');
    const b = r.boss, on = !!b && !b.dead; $('boss').classList.toggle('hide', !on); document.body.classList.toggle('bossed', on); if (on) { ($('boss').firstElementChild as HTMLElement).textContent = r.w.bossName + (b.shield ? ': מגן!' : ''); $('boss').classList.toggle('sh', b.shield); ($('boss').lastElementChild!.firstElementChild as HTMLElement).style.width = pct(b.hp / b.max); }
    const c = $('combo'); c.style.opacity = r.combo >= 15 ? '1' : '0'; if (r.combo >= 15) c.textContent = `x${r.combo}`; const [u, d] = [...$('pads').children] as HTMLElement[]; u.style.setProperty('--p', pct(r.ult)); u.classList.toggle('full', r.ult >= 1); d.style.setProperty('--p', pct(1 - Math.max(0, r.p.cd) / r.st.dashT)); if (r.quiz && r.quiz.t > 0) { const t = $('ask').querySelector('u'); if (t) t.style.width = pct(r.quiz.t / 20); }
  },
  arrows(list: { x: number; y: number; c: string }[]): void { const h = $('arrows'); while (h.children.length < list.length) h.append(el('i')); [...h.children].forEach((q, i) => { const e = q as HTMLElement, a = list[i]; e.style.display = a ? '' : 'none'; if (!a) return; const w = innerWidth, H = innerHeight, m = 46, dx = a.x - w / 2, dy = a.y - H / 2, k = Math.min((w / 2 - m) / Math.abs(dx || 1), (H / 2 - m - 26) / Math.abs(dy || 1)); e.style.setProperty('--c', a.c); e.style.transform = `translate(${w / 2 + dx * k}px, ${H / 2 + dy * k}px) rotate(${Math.atan2(dy, dx)}rad)`; }); },
  big(t: string, s = '', c = '#ffcf4a'): void { const b = $('big'); b.classList.add('hide'); void b.offsetWidth; b.style.setProperty('--c', c); b.firstElementChild!.textContent = bidi(t); b.lastElementChild!.textContent = bidi(s); b.classList.remove('hide'); clearTimeout(bigT); bigT = window.setTimeout(() => b.classList.add('hide'), 2300); },
  note(t: string, c = '#5dffd0'): void { const h = $('notes'), p = el('p', '', t); p.style.setProperty('--c', c); while (h.children.length > 1) h.firstElementChild!.remove(); h.append(p); setTimeout(() => { p.classList.add('out'); setTimeout(() => p.remove(), 320); }, 1700 + t.length * 48); },
  ask(q: Quiz | null): void { const h = $('ask'); h.textContent = ''; h.classList.toggle('hide', !q); document.body.classList.toggle('asking', !!q); if (!q) return; h.append(el('small', '', q.note), el('p', '', q.a.q.q)); const g = el('div'); q.a.options.forEach((o, i) => { const s = el('span'); s.style.setProperty('--c', PC[i]); s.append(el('b', '', String(i + 1)), el('i', '', o)); (s.lastElementChild as HTMLElement).style.fontStyle = 'normal'; g.append(s); }); h.append(g); if (q.t > 0) h.append(el('u')); },
  clear(): void { for (const i of ['notes', 'arrows']) $(i).textContent = ''; $('ask').classList.add('hide'); $('big').classList.add('hide'); $('cards').classList.add('hide'); document.body.classList.remove('bossed', 'asking'); onKeys(null); last.clear(); },
  /** A level: a question first, then the cards. */
  level(r: Run): void {
    const h = $('cards'), a = r.question(); h.textContent = ''; h.classList.remove('hide'); const box = el('div', 'qbox'), qs = el('div', 'qs'), exp = el('p', 'exp'); box.append(el('p', '', a.q.q), qs, exp); h.append(el('h2', '', `רמה ${r.lvl}!`), el('p', 'why', 'תשובה נכונה = קלף נוסף, ואחד מוזהב'), box); let done = false;
    const pick = (i: number): void => { if (done || !qs.children[i]) return; done = true; const ok = i === a.correct; r.asked++; if (ok) r.right++; remember(a.q, ok); r.streaks(); qs.children[a.correct].classList.add('ok'); [...qs.children].forEach((q) => ((q as HTMLButtonElement).disabled = true)); if (ok) { sfx.gold(); setTimeout(() => this.deal(r, true, a.q.e), 420); } else { sfx.nope(); qs.children[i].classList.add('bad'); exp.textContent = bidi(a.q.e); const w = el('div', 'row'), b = button('btn', 'הבנתי', () => this.deal(r, false, '')); w.append(b); h.append(w); setTimeout(() => b.focus(), 350); onKeys(null); } };
    a.options.forEach((o, i) => { const b = button('', '', () => pick(i)); b.append(el('b', '', String(i + 1)), el('span', '', o)); qs.append(b); }); lock(h); setTimeout(() => { if (!done) onKeys(pick); }, 300); test.pick = () => pick(a.correct); test.wrong = () => pick((a.correct + 1) % a.options.length);
  },
  deal(r: Run, ok: boolean, why: string): void {
    const h = $('cards'), show = (l: Card[]): void => { h.textContent = ''; h.append(el('h2', '', ok ? 'נכון! בחרו קלף' : 'בחרו קלף'), el('p', 'why', why)); const d = el('div', 'deck'), take = (i: number): void => { if (!l[i]) return; onKeys(null); h.classList.add('hide'); sfx.card(); r.take(l[i]); r.resume(); }; l.forEach((c, i) => d.append(card(c, i, partner(r, c), () => take(i)))); h.append(d); if (r.rerolls > 0) { const w = el('div', 'row'); w.append(button('btn alt sm', `לערבב שוב (${r.rerolls})`, () => { r.rerolls--; sfx.click(); show(r.cards(l.length, ok)); })); h.append(w); } lock(h); onKeys(null); setTimeout(() => { if (!h.classList.contains('hide')) onKeys(take); }, 330); test.cards = l; test.take = take; }; show(r.cards(ok ? 4 : 3, ok));
  },
  chest(r: Run, got: Card[], coins: number): void { const h = $('cards'); h.textContent = ''; h.classList.remove('hide'); const go = (): void => { onKeys(null); h.classList.add('hide'); got.forEach((c) => r.take(c)); r.resume(); }, d = el('div', 'deck'), w = el('div', 'row'), b = button('btn', 'לקחת', go); got.forEach((c) => d.append(card(c, -1, '', go))); w.append(b); h.append(el('h2', '', got[0]?.kind === 'evo' ? 'הכלי הגיע לגרסה הסופית!' : 'תיבה!'), el('p', 'why', `+${coins} מטבעות`), d, w); lock(h); setTimeout(() => b.focus(), 340); test.take = go; },
  relic(r: Run, wId: string, i: number): void { const h = $('cards'), [n, t] = relicText(wId, i); h.textContent = ''; h.classList.remove('hide'); const go = (): void => { h.classList.add('hide'); r.resume(); }, box = el('div', 'qbox center'), w = el('div', 'row'), b = button('btn', 'להמשיך', go); box.append(el('p', '', '✉️ ' + n), el('div', 'exp', t)); w.append(b); h.append(el('h2', '', 'מצאתם שריד!'), el('p', 'why', `שריד ${save.relics.length} מתוך 21. הוא מחכה לכם בארכיון.`), box, w); lock(h); setTimeout(() => b.focus(), 340); test.take = go; },
};
let bigT = 0;
/** For the automatic tests. */
export const test: { pick?: () => void; wrong?: () => void; take?: (i: number) => void; cards?: Card[] } = {};
// ---------- talk ----------
let talk: { l: [string, string][]; i: number; done: () => void } | null = null; const FACE: Record<string, string> = { אורית: '#3a6ae0', 'סבא גדעון': '#d88a3a', 'ד"ר תמר': '#8a5ae0', ליבי: '#ff5fa2', נחום: '#4a9a8a', אקו: '#e05a5a', הגל: '#8a90c0' };
export const talking = (): boolean => !!talk;
export function say(l: [string, string][], done: () => void = () => {}): void { if (!l.length) { done(); return; } talk = { l, i: -1, done }; document.body.classList.remove('playing'); nextLine(); }
export function nextLine(): void { const t = talk; if (!t) return; const h = $('say'); h.textContent = ''; if (++t.i >= t.l.length) { talk = null; h.classList.add('hide'); t.done(); return; } const [who, text] = t.l[t.i], d = el('div'), f = el('i', '', who.replace('ד"ר ', '').replace('סבא ', '')[0]), w = el('section'); f.style.setProperty('--c', FACE[who] ?? '#ff7a4a'); w.append(el('b', '', who), el('p', '', text)); d.append(f, w, el('em', '', '◂')); h.append(d); h.classList.remove('hide'); sfx.talk(); }
$('say').onclick = nextLine;
// ---------- panels ----------
let shut: (() => void) | null = null;
export const panelOpen = (): boolean => !!shut;
export const closePanel = (): boolean => { if (!shut) return false; const f = shut; shut = null; $('screen').classList.add('hide'); $('screen').textContent = ''; f(); return true; };
/** Opens a cream panel. `onShut` runs when the player closes it; null = it has no close button. */
export function panel(title: string, c: string, sub: string, onShut: (() => void) | null, slim = false): HTMLElement { shut = null; const s = $('screen'), p = el('div', 'panel' + (slim ? ' slim' : '')), hd = el('div', 'phead'), b = el('div', 'pbody'); p.style.setProperty('--c', c); hd.append(el('h2', '', title)); if (sub) hd.append(el('span', '', sub)); if (onShut) { shut = onShut; const x = button('x', '✕', () => { sfx.click(); closePanel(); }); x.setAttribute('aria-label', 'סגירה'); hd.append(x); } p.append(hd, b); s.textContent = ''; s.append(p); s.classList.remove('hide'); p.tabIndex = -1; p.focus(); return b; }
/** Sound, picture and comfort. */
export function settings(h: HTMLElement, quality: () => void): void {
  const o = save.opt, box = el('div', 'set'), row = (t: string, i: HTMLElement): void => { const l = el('label'); l.append(el('span', '', t), i); box.append(l); }, range = (k: 'music' | 'sfx'): HTMLInputElement => { const r = el('input'); r.type = 'range'; r.min = '0'; r.max = '1'; r.step = '0.05'; r.dir = 'ltr'; r.value = String(o[k]); r.oninput = () => { o[k] = Number(r.value); volumes(); store(); if (k === 'sfx') sfx.click(); }; return r; }, check = (k: 'shake' | 'calm' | 'nums'): HTMLInputElement => { const r = el('input'); r.type = 'checkbox'; r.checked = o[k]; r.onchange = () => { o[k] = r.checked; store(); }; return r; };
  row('מוזיקה', range('music')); row('צלילים', range('sfx')); row('רעידות מסך', check('shake')); row('מספרי נזק', check('nums')); row('מצב רגוע (פחות נזק, יותר זמן)', check('calm')); const q = el('div', 'segs'); ['נמוכה', 'בינונית', 'גבוהה', 'אוטומטית'].forEach((t, i) => q.append(button(o.quality === i ? 'on' : '', t, () => { o.quality = i as 0 | 1 | 2 | 3; store(); sfx.click(); [...q.children].forEach((x, j) => x.classList.toggle('on', j === i)); quality(); }))); const l = el('label'); l.append(el('span', '', 'גרפיקה'), q); box.append(l); h.append(box);
}

