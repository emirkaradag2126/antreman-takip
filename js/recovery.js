import { finishedSessions } from './store.js';
import { localDate } from './dates.js';

const HOURS = { gogus: 72, sirt: 72, bacak: 72, omuz: 48, biceps: 48, triceps: 48 };

const dayNumber = ms => {
  const [y, m, d] = localDate(ms).split('-').map(Number);
  return Date.UTC(y, m - 1, d) / 86400e3;
};

export function recovery(state, muscle, now) {
  const trained = new Set(state.program.filter(d => d.muscles.includes(muscle)).map(d => d.id));
  const last = finishedSessions(state).findLast(s => trained.has(s.dayId));
  if (!last) return { days: null, percent: null };
  const hours = Math.max(0, now - last.finishedAt) / 3600e3;
  return {
    days: Math.max(0, dayNumber(now) - dayNumber(last.finishedAt)),
    percent: Math.min(100, Math.round((hours / HOURS[muscle]) * 100)),
  };
}

export function nextDayId(state) {
  const last = finishedSessions(state).at(-1);
  const i = state.program.findIndex(d => d.id === last?.dayId);
  return state.program[(i + 1) % state.program.length].id;
}
