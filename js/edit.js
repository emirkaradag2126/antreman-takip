const exercises = state => state.program.flatMap(d => d.exercises);

export function updateExercise(state, exId, { name, targets, step }) {
  Object.assign(exercises(state).find(e => e.id === exId), { name, targets, step });
}

export function addExercise(state, dayId, { name, targets, step }) {
  const exercise = { id: `${dayId}-x${Date.now()}`, name, warmup: 0, targets, type: 'normal', unilateral: false, note: '', step };
  state.program.find(d => d.id === dayId).exercises.push(exercise);
  return exercise;
}

export function removeExercise(state, exId) {
  for (const day of state.program) day.exercises = day.exercises.filter(e => e.id !== exId);
}

export function parseTargets(text) {
  const targets = String(text).split(',').map(part => {
    const m = part.trim().match(/^(\d{1,3})(?:\s*[/-]\s*(\d{1,3}))?$/);
    if (!m) return null;
    const min = Number(m[1]), max = Number(m[2] ?? m[1]);
    return min > 0 && max >= min ? [min, max] : null;
  });
  return targets.every(Boolean) ? targets : null;
}

export const formatTargets = targets => targets.map(([a, b]) => a === b ? `${a}` : `${a}/${b}`).join(', ');
