import { activeSession, finishSession } from '../store.js';
import { recovery, nextDayId } from '../recovery.js';
import { localDate } from '../dates.js';
import { escapeHtml, MUSCLE_NAMES } from './util.js';

function restText({ days, percent }) {
  if (days === null) return 'henüz kayıt yok';
  const when = days === 0 ? 'bugün' : `${days} gün önce`;
  return `${when} · %${percent} dinlenmiş (tahmin)`;
}

export function render(root, ctx) {
  const { state } = ctx;
  const now = Date.now();
  const open = activeSession(state);
  const day = state.program.find(d => d.id === (open?.dayId ?? nextDayId(state)));
  const rest = day.muscles.map(m => `<div class="line"><span>${MUSCLE_NAMES[m]}</span><span class="muted">${restText(recovery(state, m, now))}</span></div>`).join('');
  const action = open
    ? `<p class="hint">Yarım antrenman (${localDate(open.startedAt)}).</p>
       <button class="primary wide" data-day="${escapeHtml(day.id)}">Devam et</button>
       <button class="wide" data-finish>Bitir</button>`
    : `<button class="primary wide" data-day="${escapeHtml(day.id)}">Antrenmana başla</button>`;
  const others = open ? '' : `<div class="card"><h2>Başka gün seç</h2>${state.program.filter(d => d.id !== day.id)
    .map(d => `<button class="wide" data-day="${escapeHtml(d.id)}">${escapeHtml(d.name)}</button>`).join('')}</div>`;

  root.innerHTML = `<h1>Bugün</h1>
    <div class="card"><div class="muted">${open ? 'Devam eden' : 'Sıradaki'}</div><h2>${escapeHtml(day.name)}</h2>${rest}${action}</div>${others}`;

  root.onclick = e => {
    const button = e.target.closest('button');
    if (!button) return;
    if (button.dataset.day) ctx.go('workout', { dayId: button.dataset.day });
    else if ('finish' in button.dataset) {
      // Bitiş zamanı başlangıç günüdür: ertesi gün bitirilen antrenman dinlenmeyi sıfırlamaz.
      finishSession(state, localDate(open.startedAt) === localDate(now) ? now : open.startedAt);
      ctx.commit();
      ctx.render();
    }
  };
}
