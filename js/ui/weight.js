import { addWeight, weeklyAverages } from '../bodyweight.js';
import { parseKg } from '../store.js';
import { localDate } from '../dates.js';
import { lineChartSvg } from '../chart.js';
import { fmt } from './util.js';

const shortDate = d => `${d.slice(8)}.${d.slice(5, 7)}`;

export function render(root, ctx) {
  const { state } = ctx;
  const weeks = weeklyAverages(state.weights);
  root.innerHTML = `<h1>Vücut ağırlığı</h1>
    <div class="card"><div class="line"><input inputmode="decimal" placeholder="Bugünkü kilo (kg)"><button class="primary" data-act="add">Kaydet</button></div></div>
    <div class="card"><h2>Haftalık ortalama (kg)</h2>${lineChartSvg(weeks.map(w => ({ label: shortDate(w.weekStart), value: w.avg })))}</div>
    ${state.weights.length ? `<div class="card">${state.weights.slice(-14).reverse().map(w =>
      `<div class="line"><span class="muted">${shortDate(w.date)}</span><span>${fmt(w.kg)} kg</span></div>`).join('')}</div>` : ''}`;

  root.onclick = e => {
    if (!e.target.closest('[data-act="add"]')) return;
    const input = root.querySelector('input');
    const kg = parseKg(input.value);
    if (!kg) { input.classList.add('bad'); return; }
    addWeight(state, localDate(Date.now()), kg);
    ctx.commit();
    ctx.render();
  };
}
