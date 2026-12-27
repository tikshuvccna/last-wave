/** World 4. Addresses arrive at the gate of one network. Same network, other network, or not allowed for a computer? */
import { sfx } from '../../core/audio';
import { save } from '../../core/save';
import { bidi, button, clock, el, hook, pick } from '../kit';
import { inNet, ipNum } from '../roadq';
import { shell } from './shell';
import type { MiniGame } from './types';
const txt = (n: number) => [24, 16, 8, 0].map((q) => (n >>> q) & 255).join('.');
/** 0 same network, 1 other network, 2 reserved (network name or broadcast) or impossible. */
export const judge = (ip: string, net: string, p: number): number => { if (ip.split('.').some((o) => +o > 255)) return 2; const a = ipNum(ip), size = 2 ** (32 - p); if (!inNet(ip, net, p)) return 1; const k = a - ipNum(net); return k === 0 || k === size - 1 ? 2 : 0; };
export const border: MiniGame = (lv, host, done) => {
  const s = shell(host, done), goal = [10, 12, 14][lv], T = [9, 7.5, 7][lv] * (save.opt.calm ? 1.7 : 1), nets: [string, number][] = [[['192.168.7.0', 24], ['10.4.4.0', 24], ['172.16.9.0', 24]], [['10.0.0.0', 8], ['172.20.0.0', 16], ['192.168.30.0', 24]], [['192.168.5.128', 25], ['10.1.1.64', 26], ['172.16.2.0', 25]]][lv] as [string, number][]; let i = 0, x = 0, lives = 3, wait = 0, ip = '', ans = 0; const sign = el('div', 'gatesign'), f = el('div', 'lane'), car = el('b', 'lanecar'), row = el('div', 'wcmds three'), msg = el('p', 'wmsg'); sign.dir = f.dir = 'ltr'; f.append(car); s.body.append(sign, f, row, msg);
  const L = ['אותה רשת', 'רשת אחרת', 'לא חוקית למחשב'], b = L.map((t, k) => { const q = button('wcmd', `${k + 1}. ${t}`, () => answer(k)); row.append(q); return q; });
  const deal = () => { const [net, p] = nets[Math.floor(i / 5) % 3], base = ipNum(net), size = 2 ** (32 - p), k = i % 4; i++; ip = k === 0 || Math.random() < 0.3 ? txt(base + 1 + Math.floor(Math.random() * (size - 2))) : Math.random() < 0.38 ? (Math.random() < 0.2 && lv < 2 ? txt(base).replace(/\d+$/, String(256 + Math.floor(Math.random() * 40))) : txt(base + (Math.random() < 0.5 ? 0 : size - 1))) : txt(base + pick([1, -1, 2]) * size + 1 + Math.floor(Math.random() * (size - 2))); ans = judge(ip, net, p); sign.textContent = `Network  ${net}/${p}`; car.textContent = ip; car.className = 'lanecar'; x = 0; hook().answer = L[ans]; msg.className = 'wmsg'; msg.textContent = ''; b.forEach((q) => q.classList.remove('ok', 'no')); s.status(`${s.score} / ${goal}`, ['♥'.repeat(lives) + '♡'.repeat(3 - lives), lives === 1]); };
  const why = () => { const [, p] = nets[Math.floor((i - 1) / 5) % 3]; return ans === 2 ? (ip.split('.').some((o) => +o > 255) ? 'אין מספר גדול מ-255.' : 'זו הכתובת הראשונה או האחרונה ברשת. הן שמורות.') : `לפי /${p}, חלק הרשת ${ans ? 'שונה' : 'זהה'}.`; };
  const answer = (k: number) => { if (wait > 0 || s.over) return; const ok = k === ans; b[ans].classList.add('ok'); if (ok) { s.score++; sfx.bit(); car.classList.add('go' + k); } else { if (k >= 0) b[k].classList.add('no'); lives--; s.mistakes++; sfx.nope(); } msg.className = 'wmsg ' + (ok ? 'good' : 'bad'); msg.textContent = bidi((ok ? '' : `${L[ans]}. `) + why()); wait = ok ? 0.7 : 2.6; };
  const key = (e: KeyboardEvent) => { const k = Number(e.key) - 1; if (b[k] && !e.repeat) answer(k); }; addEventListener('keydown', key); s.stops.push(() => removeEventListener('keydown', key));
  s.stops.push(clock((dt) => { if (s.over) return; if (wait > 0) { wait -= dt; if (wait <= 0) { if (s.score >= goal) s.end(true, 'הגבול שמור!', 'אתם קוראים מסכות כמו נתב.', goal); else if (lives <= 0) s.end(false, 'מישהו עבר', 'קודם מצאו את חלק הרשת, אחר כך השוו.', goal); else deal(); } return; } x += dt / T; car.style.left = 4 + x * 66 + '%'; f.classList.toggle('late', x > 0.7); if (x >= 1) answer(-1); })); deal(); return () => s.stop();
};
