import { finishedSessions } from './store.js';
import { localDate, weekStart } from './dates.js';

export const e1rm = (kg, reps) => kg * (1 + reps / 30);

export function sessionScore(exercise, sets) {
  if (!sets.length) return null;
  if (exercise.type === 'fst7') return { metric: 'weight', value: Math.max(...sets.map(s => s.kg)) };
  if (Math.max(...exercise.targets.map(t => t[1])) > 12) {
    return { metric: 'volume', value: sets.reduce((sum, s) => sum + s.kg * s.reps, 0) };
  }
  return { metric: 'e1rm', value: Math.max(...sets.map(s => e1rm(s.kg, s.reps))) };
}

export const percentChange = (current, previous) =>
  previous ? ((current - previous) / previous) * 100 : null;

export function suggestIncrease(exercise, sets) {
  if (exercise.type === 'fst7' || sets.length < exercise.targets.length) return 0;
  return exercise.targets.every((t, i) => sets[i].reps >= t[1]) ? exercise.step : 0;
}

export function history(state, exercise) {
  return finishedSessions(state)
    .filter(s => s.entries[exercise.id]?.length)
    .map(s => ({ date: localDate(s.startedAt), value: sessionScore(exercise, s.entries[exercise.id]).value }));
}

export function weeklyBest(points) {
  const weeks = new Map();
  for (const { date, value } of points) {
    const week = weekStart(date);
    weeks.set(week, Math.max(value, weeks.get(week) ?? value));
  }
  return [...weeks].map(([w, value]) => ({ weekStart: w, value }));
}
