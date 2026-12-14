import { exportJson, importJson, parseKg } from '../store.js';
import { updateExercise, addExercise, removeExercise, parseTargets, formatTargets } from '../edit.js';
import { localDate } from '../dates.js';
import { escapeHtml, fmt, download } from './util.js';

let openDay = null;

const fields = (e = { name: '', targets: null, step: 2.5 }) => `
  <label class="field muted">Hareket adı<input name="name" value="${escapeHtml(e.name)}"></label>
  <label class="field muted">Set hedefleri (ör. 8/10, 8/10, 8/10)<input name="targets" value="${e.targets ? formatTargets(e.targets) : ''}"></label>
  <label class="field muted">Kilo artış adımı<input name="step" inputmode="decimal" value="${fmt(e.step)}"></label>`;

export function render(root, ctx) {
  const { state } = ctx;
  const days = state.program.map(d => `<details data-day="${escapeHtml(d.id)}" ${d.id === openDay ? 'open' : ''}><summary>${escapeHtml(d.name)}</summary>
    ${d.exercises.map(e => `<div class="card" data-ex="${escapeHtml(e.id)}">${fields(e)}
      <div class="line"><button class="wide" data-act="save">Kaydet</button><button class="wide" data-act="remove">Sil</button></div></div>`).join('')}
    <div class="card"><strong>Yeni hareket</strong>${fields()}<button class="wide" data-act="add">Ekle</button></div></details>`).join('');

  root.innerHTML = `<h1>Ayarlar</h1>
    <div class="card"><h2>Yedek</h2><div class="muted">Kayıtlar yalnızca bu telefonda. Ara sıra yedek al.</div>
      ${ctx.corrupt ? '' : '<button class="primary wide" data-act="backup">Yedek al</button>'}
      <label class="field muted">Yedekten geri yükle<input type="file" accept=".json,application/json"></label></div>
    <div class="card"><h2>Programı düzenle</h2>${days}</div>`;

  root.onchange = async e => {
    if (e.target.type !== 'file' || !e.target.files[0]) return;
    try {
      const restored = importJson(await e.target.files[0].text());
      if (confirm('Telefondaki kayıtların yerine yedek yüklenecek. Devam edilsin mi?')) {
        ctx.replaceState(restored);
        alert('Yedek yüklendi.');
      }
    } catch (error) { alert(error.message); }
    ctx.render();
  };

  root.onclick = e => {
    const button = e.target.closest('button[data-act]');
    if (!button) return;
    const act = button.dataset.act;
    if (act === 'backup') return download(`antrenman-yedek-${localDate(Date.now())}.json`, exportJson(state));
    openDay = button.closest('[data-day]').dataset.day;
    const card = button.closest('.card');
    if (act === 'remove') {
      if (!confirm('Bu hareket programdan silinsin mi? Eski kayıtlar saklanır.')) return;
      removeExercise(state, card.dataset.ex);
    } else {
      const input = name => card.querySelector(`[name="${name}"]`);
      const values = { name: input('name').value.trim(), targets: parseTargets(input('targets').value), step: parseKg(input('step').value) };
      for (const key of Object.keys(values)) input(key).classList.toggle('bad', !values[key]);
      if (!values.name || !values.targets || !values.step) return;
      if (act === 'add') addExercise(state, openDay, values);
      else updateExercise(state, card.dataset.ex, values);
    }
    ctx.commit();
    ctx.render();
  };
}
