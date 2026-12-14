import { activeSession, startSession, logSet, removeSet, finishSession, lastSets, parseKg, currentSession, pendingSets } from '../store.js';
import { suggestIncrease } from '../progression.js';
import { localDate } from '../dates.js';
import { escapeHtml, fmt, parseReps } from './util.js';

// Onaylanmamış girişler ve eklenen/silinen set sayısı ekran yenilense de korunur.
let owner = null;
let drafts = new Map();
let extra = new Map();

const endTime = session => localDate(session.startedAt) === localDate(Date.now()) ? Date.now() : session.startedAt;

export function render(root, ctx, { dayId }) {
  const { state } = ctx;
  const day = state.program.find(d => d.id === dayId);
  const open = activeSession(state);
  const session = currentSession(state, dayId, Date.now());
  const key = `${dayId}:${localDate(session?.startedAt ?? Date.now())}`;
  if (owner !== key) { drafts = new Map(); extra = new Map(); }
  owner = key;

  const logged = exId => session?.entries[exId] ?? [];
  const rowCount = ex => Math.max(logged(ex.id).length, ex.targets.length + (extra.get(ex.id) ?? 0));

  function prefill(ex, i) {
    const draft = drafts.get(`${ex.id}:${i}`);
    if (draft) return draft;
    const last = lastSets(state, ex.id, session);
    const source = last[i] ?? logged(ex.id).at(-1) ?? last.at(-1);
    return source ? { kg: fmt(source.kg), reps: String(source.reps) } : { kg: '', reps: '' };
  }

  function row(ex, i) {
    const done = logged(ex.id)[i];
    const v = done ? { kg: fmt(done.kg), reps: String(done.reps) } : prefill(ex, i);
    const drops = (done?.drops ?? []).map((d, j) => `<div class="drop" data-drop="${j}">
      <span class="muted">düşüş</span><input class="num" inputmode="decimal" data-field="kg" value="${fmt(d.kg)}">
      <input class="num" inputmode="numeric" data-field="reps" value="${d.reps}"><button class="small" data-act="deldrop">×</button></div>`).join('');
    const locked = !done && i > logged(ex.id).length;
    return `<div data-set="${i}">
      <div class="row ${done ? 'done' : ''}">
        <button class="small" data-act="kg-">−</button>
        <input class="num" inputmode="decimal" data-field="kg" value="${v.kg}" placeholder="kg">
        <button class="small" data-act="kg+">+</button>
        <button class="small" data-act="reps-">−</button>
        <input class="num" inputmode="numeric" data-field="reps" value="${v.reps}" placeholder="${ex.type === 'fst7' ? 'set' : 'tkr'}">
        <button class="small" data-act="reps+">+</button>
        <button class="check ${done ? 'on' : ''}" data-act="confirm" ${locked ? 'disabled' : ''} aria-label="Seti onayla">✓</button>
        <button class="small" data-act="delete" aria-label="Seti sil">×</button>
      </div>${drops}${done ? '<button data-act="adddrop" class="muted">+ düşüş</button>' : ''}</div>`;
  }

  function card(ex) {
    const last = lastSets(state, ex.id, session);
    const target = ex.type === 'fst7' ? `${ex.targets[0][1]} set (FST-7)`
      : ex.targets.map(([a, b]) => a === b ? a : `${a}/${b}`).join(' · ');
    const lastText = last.length ? `Geçen sefer: ${last.map(s => `${fmt(s.kg)}×${s.reps}`).join(', ')}` : 'İlk kayıt';
    const up = suggestIncrease(ex, last);
    return `<div class="card" data-ex="${escapeHtml(ex.id)}">
      <h2>${escapeHtml(ex.name)}</h2>
      <div class="muted">Hedef: ${target}${ex.warmup ? ` · önce ${ex.warmup} ısınma seti` : ''}${ex.unilateral ? ' · zayıf tarafı yaz' : ''}</div>
      <div class="muted">${escapeHtml(ex.note)}</div>
      <div class="muted">${lastText}</div>
      ${up ? `<div class="hint">+${fmt(up)} kg dene</div>` : ''}
      ${Array.from({ length: rowCount(ex) }, (_, i) => row(ex, i)).join('')}
      <button class="wide" data-act="addset">+ Set</button></div>`;
  }

  const blocked = open && open.dayId !== dayId;
  root.innerHTML = `<h1>${escapeHtml(day.name)}</h1>
    ${blocked ? '<div class="card hint">Başka bir günün antrenmanı yarım. Önce Bugün ekranından onu bitir.</div>'
      : day.exercises.map(card).join('') + '<button class="primary wide" data-act="finish">Antrenmanı bitir</button>'}`;

  const locate = el => {
    const ex = day.exercises.find(x => x.id === el.closest('[data-ex]').dataset.ex);
    const setEl = el.closest('[data-set]');
    return { ex, setEl, i: setEl ? Number(setEl.dataset.set) : null };
  };
  const values = setEl => {
    const kgInput = setEl.querySelector('.row [data-field="kg"]');
    const repsInput = setEl.querySelector('.row [data-field="reps"]');
    return { kgInput, repsInput, kg: parseKg(kgInput.value), reps: parseReps(repsInput.value) };
  };
  const mark = ({ kgInput, repsInput, kg, reps }) => {
    kgInput.classList.toggle('bad', kg === null);
    repsInput.classList.toggle('bad', reps === null);
    return kg !== null && reps !== null;
  };

  root.oninput = e => {
    if (!e.target.dataset.field || e.target.closest('[data-drop]')) return;
    const { ex, setEl, i } = locate(e.target);
    if (!logged(ex.id)[i]) {
      const v = values(setEl);
      drafts.set(`${ex.id}:${i}`, { kg: escapeHtml(v.kgInput.value), reps: escapeHtml(v.repsInput.value) });
    }
  };

  root.onchange = e => {
    if (!e.target.dataset.field) return;
    const { ex, setEl, i } = locate(e.target);
    const done = logged(ex.id)[i];
    if (!done) return;
    const drop = e.target.closest('[data-drop]');
    const target = drop ? done.drops[Number(drop.dataset.drop)] : done;
    const parsed = (e.target.dataset.field === 'kg' ? parseKg : parseReps)(e.target.value);
    e.target.classList.toggle('bad', parsed === null);
    if (parsed === null) return;
    target[e.target.dataset.field] = parsed;
    ctx.commit();
  };

  root.onclick = e => {
    const button = e.target.closest('button[data-act]');
    if (!button) return;
    const act = button.dataset.act;
    if (act === 'finish') {
      if (open) {
        const left = pendingSets(state, day);
        if (left && !confirm(`${left} set henüz işaretlenmedi. Antrenman bitirilsin mi?`)) return;
        finishSession(state, endTime(open));
        ctx.commit();
      }
      drafts = new Map(); extra = new Map();
      ctx.go('today');
      return;
    }
    const { ex, setEl, i } = locate(button);
    if (act === 'addset') {
      extra.set(ex.id, rowCount(ex) - ex.targets.length + 1);
    } else if (act === 'delete') {
      const count = rowCount(ex);
      if (logged(ex.id)[i]) {
        if (!confirm('Kayıtlı set silinsin mi?')) return;
        startSession(state, dayId, Date.now());
        removeSet(state, ex.id, i);
        ctx.commit();
      }
      extra.set(ex.id, count - 1 - ex.targets.length);
      for (let j = i; j < count; j++) {
        const next = drafts.get(`${ex.id}:${j + 1}`);
        if (next) drafts.set(`${ex.id}:${j}`, next); else drafts.delete(`${ex.id}:${j}`);
      }
    } else if (act === 'confirm') {
      if (logged(ex.id)[i]) return;
      const v = values(setEl);
      if (!mark(v)) return;
      startSession(state, dayId, Date.now());
      logSet(state, ex.id, i, { kg: v.kg, reps: v.reps });
      drafts.delete(`${ex.id}:${i}`);
      ctx.commit();
    } else if (act === 'adddrop') {
      const done = logged(ex.id)[i];
      (done.drops ??= []).push({ kg: Math.round(done.kg * 0.6 * 2) / 2, reps: done.reps });
      ctx.commit();
    } else if (act === 'deldrop') {
      logged(ex.id)[i].drops.splice(Number(button.closest('[data-drop]').dataset.drop), 1);
      ctx.commit();
    } else {
      const field = act.startsWith('kg') ? 'kg' : 'reps';
      const input = setEl.querySelector(`.row [data-field="${field}"]`);
      const now = (field === 'kg' ? parseKg : parseReps)(input.value) ?? 0;
      const delta = (field === 'kg' ? ex.step : 1) * (act.endsWith('+') ? 1 : -1);
      input.value = fmt(Math.max(0, now + delta));
      input.dispatchEvent(new Event('input', { bubbles: true }));
      input.dispatchEvent(new Event('change', { bubbles: true }));
      return;
    }
    ctx.render();
  };
}
