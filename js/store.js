import { PROGRAM } from './program.js';
import { localDate } from './dates.js';

export const KEY = 'antrenman-takip';

export const emptyState = () => ({ version: 1, program: structuredClone(PROGRAM), sessions: [], weights: [] });

const isObj = v => v !== null && typeof v === 'object' && !Array.isArray(v);
const isId = v => typeof v === 'string' && /^[\w-]+$/.test(v);
const MUSCLES = ['gogus', 'sirt', 'bacak', 'omuz', 'biceps', 'triceps'];
const isNum = v => typeof v === 'number' && Number.isFinite(v) && v >= 0;
const isPair = v => isObj(v) && isNum(v.kg) && isNum(v.reps);
const isSet = v => isPair(v) && (v.drops === undefined || (Array.isArray(v.drops) && v.drops.every(isPair)));
const isExercise = e => isObj(e) && isId(e.id) && typeof e.name === 'string' && isNum(e.step) &&
  isNum(e.warmup) && Array.isArray(e.targets) && e.targets.length > 0 && e.targets.every(t => Array.isArray(t) && t.length === 2 && t.every(isNum));
const isDay = d => isObj(d) && isId(d.id) && typeof d.name === 'string' &&
  Array.isArray(d.muscles) && d.muscles.every(m => MUSCLES.includes(m)) && Array.isArray(d.exercises) && d.exercises.every(isExercise);
const isSession = x => isObj(x) && typeof x.dayId === 'string' && isNum(x.startedAt) &&
  (x.finishedAt === null || isNum(x.finishedAt)) && isObj(x.entries) &&
  Object.values(x.entries).every(sets => Array.isArray(sets) && sets.every(isSet));
const isWeight = w => isObj(w) && /^\d{4}-\d{2}-\d{2}$/.test(w.date) && isNum(w.kg);

export function importJson(text) {
  let st;
  try { st = JSON.parse(text); } catch { throw new Error('Dosya okunamadı: geçerli bir yedek değil.'); }
  const ok = isObj(st) && st.version === 1 &&
    Array.isArray(st.program) && st.program.length > 0 && st.program.every(isDay) &&
    Array.isArray(st.sessions) && st.sessions.every(isSession) &&
    Array.isArray(st.weights) && st.weights.every(isWeight) &&
    st.sessions.every(x => st.program.some(d => d.id === x.dayId)) &&
    st.sessions.filter(x => x.finishedAt === null).length <= 1;
  if (!ok) throw new Error('Dosya bu uygulamanın yedeği değil veya bozuk.');
  return st;
}

export const exportJson = state => JSON.stringify(state);

export function load(storage) {
  const raw = storage.getItem(KEY);
  if (raw === null) return { state: emptyState(), corrupt: false };
  try { return { state: importJson(raw), corrupt: false }; }
  catch { return { state: emptyState(), corrupt: true }; }
}

export const save = (storage, state) => storage.setItem(KEY, exportJson(state));

export const activeSession = state => state.sessions.find(x => x.finishedAt === null) ?? null;

// Ekranda gösterilecek oturum: açık olan, yoksa bugün bitirilmiş aynı gün (yanlışlıkla bitirme ve yazım hatası düzeltilebilsin).
export function currentSession(state, dayId, now) {
  const open = activeSession(state);
  if (open) return open.dayId === dayId ? open : null;
  return state.sessions.findLast(x => x.dayId === dayId && localDate(x.startedAt) === localDate(now)) ?? null;
}

export function pendingSets(state, day) {
  const entries = activeSession(state)?.entries ?? {};
  return day.exercises.reduce((sum, e) => sum + Math.max(0, e.targets.length - (entries[e.id]?.length ?? 0)), 0);
}

export function startSession(state, dayId, now) {
  const open = activeSession(state);
  if (open) return open;
  const earlier = currentSession(state, dayId, now);
  if (earlier) { earlier.finishedAt = null; return earlier; }
  const session = { id: `s${now}-${state.sessions.length}`, dayId, startedAt: now, finishedAt: null, entries: {} };
  state.sessions.push(session);
  return session;
}

export function logSet(state, exId, index, setLog) {
  const sets = (activeSession(state).entries[exId] ??= []);
  // Atlanan setler dizide boşluk bırakmaz (JSON'da null olurdu).
  sets[Math.min(index, sets.length)] = setLog;
}

export function removeSet(state, exId, index) {
  activeSession(state).entries[exId]?.splice(index, 1);
}

export function finishSession(state, now) {
  const open = activeSession(state);
  if (!open) return;
  if (Object.values(open.entries).some(sets => sets.length)) open.finishedAt = now;
  else state.sessions.splice(state.sessions.indexOf(open), 1);
}

export const finishedSessions = state =>
  state.sessions.filter(x => x.finishedAt !== null).sort((a, b) => a.startedAt - b.startedAt);

export function lastSets(state, exId, skip = null) {
  const found = finishedSessions(state).findLast(x => x !== skip && x.entries[exId]?.length);
  return found ? found.entries[exId] : [];
}

export function parseKg(text) {
  const t = String(text).trim().replace(',', '.');
  if (!/^\d+(\.\d+)?$/.test(t)) return null;
  return Number(t) <= 1000 ? Number(t) : null;
}
