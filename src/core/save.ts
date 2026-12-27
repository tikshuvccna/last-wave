/** Everything that is kept between visits. */
export interface UnitState { step: number; quiz: boolean; medal: number }
export interface SaveData {
  name: string; started: boolean; ended: boolean; admin: boolean; coins: number;
  units: Record<string, UnitState>;
  /** World id -> highest difficulty beaten (1..3). */
  won: Record<string, number>;
  up: Record<string, number>; heroes: string[]; hero: string; skins: string[]; skin: string; pets: string[]; pet: string; relics: string[]; ach: string[]; secrets: string[]; seen: string[]; evos: string[]; tools: string[];
  /** Question id -> [right, wrong, strength 0..4, last answered (run counter)]. */
  know: Record<string, [number, number, number, number]>;
  /** Seconds of free play since the last finished unit. */
  used: number; runs: number; kills: number; best: Record<string, number>; daily: Record<string, number>; friends: string[]; exam: number; chests: number; streak: number;
  opt: { music: number; sfx: number; quality: 0 | 1 | 2 | 3; shake: boolean; calm: boolean; nums: boolean; auto: 0 | 1 | 2 };
}
const KEY = 'last-wave.v1';
export const ADMIN_CODE = '1234';
const fresh = (): SaveData => ({
  name: '', started: false, ended: false, admin: false, coins: 0, units: {}, won: {}, up: {}, heroes: ['noa'], hero: 'noa', skins: [''], skin: '', pets: [], pet: '', relics: [], ach: [], secrets: [], seen: [], evos: [], tools: [],
  know: {}, used: 0, runs: 0, kills: 0, best: {}, daily: {}, friends: [], exam: 0, chests: 0, streak: 0,
  opt: { music: 0.6, sfx: 0.8, quality: 3, shake: true, calm: false, nums: true, auto: 2 },
});
const read = (): SaveData => {
  const f = fresh();
  try { const raw = JSON.parse(localStorage.getItem(KEY) || 'null') as Partial<SaveData> | null; if (raw && typeof raw === 'object') return { ...f, ...raw, opt: { ...f.opt, ...raw.opt } }; } catch { /* a broken save starts fresh */ }
  return f;
};
export const save: SaveData = read();
export const store = (): void => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { /* private mode */ } };
export const reset = (): void => { const o = save.opt; Object.assign(save, fresh(), { opt: o }); store(); };
export const unit = (id: string): UnitState => (save.units[id] ??= { step: 0, quiz: false, medal: 0 });
export const unitDone = (id: string): boolean => save.admin || (!!save.units[id]?.quiz && save.units[id].medal > 0);
export const up = (id: string): number => save.up[id] ?? 0;
export const add = (list: string[], id: string): boolean => { if (list.includes(id)) return false; list.push(id); return true; };
/** Free play allowed before the next unit has to be learned, in seconds. */
export const FREE = 600;
