/** The question memory: which questions come next, and how well every lesson is known. */
import { save, store } from '../core/save';
import raw from './bank.json';
export interface Q { id: string; l: number; q: string; e: string; o?: string[]; tf?: 1; a?: string[]; num?: 1; m?: [string, string][]; s?: string[] }
export const BANK = raw as unknown as Q[];
export const byId = new Map(BANK.map((q) => [q.id, q]));
const CHOICE = BANK.filter((q) => q.o);
export interface Ask { q: Q; options: string[]; correct: number }
const mix = <T,>(a: T[]): T[] => { const r = [...a]; for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; };
let tick = Math.max(0, ...Object.values(save.know).map((k) => k[3])); const recent: string[] = [];
/** Shows the options in a new order. `max` keeps the right one and drops extra wrong ones. */
export function ask(q: Q, max = 4): Ask { const good = q.o![0], opts = q.tf ? ['נכון', 'לא נכון'] : mix([good, ...mix(q.o!.slice(1)).slice(0, max - 1)]); return { q, options: opts, correct: opts.indexOf(good) }; }
/** Weak and forgotten questions are likelier. `short` = every option fits on a sign in the arena. */
export function next(lessons: number[], older: number[], short = false, max = 4): Ask {
  const from = older.length && Math.random() < 0.3 ? older : lessons, fit = (q: Q) => (!short || (!q.tf && q.q.length < 78 && q.o!.every((o) => o.length < 27))); let pool = CHOICE.filter((q) => from.includes(q.l) && fit(q) && !recent.includes(q.id)); if (!pool.length) pool = CHOICE.filter((q) => lessons.includes(q.l) && fit(q)); if (!pool.length) pool = CHOICE.filter(fit);
  const w = pool.map((q) => { const k = save.know[q.id]; if (!k) return 3; const age = Math.min(3, (tick - k[3]) / 40); return Math.max(0.15, (4 - k[2]) * 1.1 * (0.4 + age)); }); let r = Math.random() * w.reduce((a, b) => a + b, 0), i = 0; while (i < pool.length - 1 && (r -= w[i]) > 0) i++;
  recent.push(pool[i].id); if (recent.length > 24) recent.shift(); return ask(pool[i], max);
}
export function note(q: Q, ok: boolean): void { const k = (save.know[q.id] ??= [0, 0, 0, 0]); k[ok ? 0 : 1]++; k[2] = ok ? Math.min(4, k[2] + 1) : Math.max(0, k[2] - 2); k[3] = ++tick; save.streak = ok ? save.streak + 1 : 0; store(); }
/** 0..1 for one lesson: how many of its questions are strong. */
export function level(l: number): number { const all = BANK.filter((q) => q.l === l); return Math.min(1, all.reduce((s, q) => s + Math.min(2, save.know[q.id]?.[2] ?? 0), 0) / (all.length * 1.4)); }
export const seen = (l: number): number => BANK.filter((q) => q.l === l && save.know[q.id]).length;
export const same = (a: string, b: string): boolean => { const n = (t: string) => t.toLowerCase().replace(/[\s"'״׳.,]+$/g, '').replace(/\s+/g, ' ').trim(); return n(a) === n(b); };
export const LESSON_NAME = ['', 'מהי רשת', 'רכיבי הרשת', 'טופולוגיות', 'LAN, WAN והאינטרנט', 'Packet Tracer', 'חוקי התקשורת', 'מודל OSI', 'TCP/IP וכימוס', 'כבלי נחושת', 'ישר, מוצלב וסיב', 'מדיה אלחוטית', 'בינארי ועשרוני', 'הקסדצימלי', 'Ethernet ו-MAC', 'רכזת ומתג', 'אזורי התנגשות ו-Broadcast', 'IPv4 ומסכה', 'מחלקות וכתובות', 'Subnetting', 'ARP', 'נתב ושער', 'ICMP, ping, tracert', 'ציוד סיסקו', 'מצבי IOS', 'הגדרות בסיס', 'SVI ופקודות show', 'TCP ו-UDP', 'שכבת היישום', 'DHCP', 'VLAN', 'Trunk', 'ניתוב בין VLANים', 'Port Security', 'רשתות אלחוטיות', 'נתב ביתי', 'טבלת ניתוב', 'ניתוב סטטי', 'OSPF', 'ACL', 'NAT'];
