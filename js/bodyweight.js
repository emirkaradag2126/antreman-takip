import { weekStart } from './dates.js';

export function addWeight(state, date, kg) {
  state.weights = [...state.weights.filter(w => w.date !== date), { date, kg }]
    .sort((a, b) => a.date.localeCompare(b.date));
}

export function weeklyAverages(weights) {
  const weeks = new Map();
  for (const { date, kg } of weights) {
    const week = weekStart(date);
    weeks.set(week, [...(weeks.get(week) ?? []), kg]);
  }
  return [...weeks]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([w, list]) => ({ weekStart: w, avg: list.reduce((a, b) => a + b, 0) / list.length }));
}
