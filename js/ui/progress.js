import { history, weeklyBest, percentChange, sessionScore } from '../progression.js';
import { lineChartSvg } from '../chart.js';
import { escapeHtml, fmt, fmtPercent } from './util.js';

let selected = null;
const shortDate = d => `${d.slice(8)}.${d.slice(5, 7)}`;

export function render(root, ctx) {
  const { state } = ctx;
  const all = state.program.flatMap(d => d.exercises);
  const exercise = all.find(e => e.id === selected) ?? all.find(e => history(state, e).length) ?? all[0];
  selected = exercise?.id ?? null;
  const points = exercise ? history(state, exercise) : [];
  const last = points.at(-1)?.value;
  const metric = exercise ? sessionScore(exercise, [{ kg: 1, reps: 1 }]).metric : 'e1rm';
  const label = { e1rm: 'Tahmini maksimum (kg)', volume: 'Toplam hacim (kg × tekrar)', weight: 'Kilo (kg)' }[metric];
  const change = previous => points.length > 1 ? fmtPercent(percentChange(last, previous)) : '—';

  const options = state.program.map(d => `<optgroup label="${escapeHtml(d.name)}">${d.exercises
    .map(e => `<option value="${escapeHtml(e.id)}" ${e.id === selected ? 'selected' : ''}>${escapeHtml(e.name)}</option>`).join('')}</optgroup>`).join('');

  root.innerHTML = `<h1>İlerleme</h1><select class="wide">${options}</select>
    <div class="card" style="margin-top:12px"><h2>${label}</h2><div class="muted">Haftanın en iyisi</div>
      ${lineChartSvg(weeklyBest(points).map(w => ({ label: shortDate(w.weekStart), value: w.value })))}</div>
    ${points.length ? `<div class="card">
      <div class="line"><span>Son antrenman</span><strong>${fmt(last)}</strong></div>
      <div class="line"><span>Önceki sefere göre</span><strong>${change(points.at(-2)?.value)}</strong></div>
      <div class="line"><span>Başlangıca göre</span><strong>${change(points[0].value)}</strong></div></div>` : ''}`;

  root.onchange = e => { selected = e.target.value; ctx.render(); };
}
