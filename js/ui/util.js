export const escapeHtml = text => String(text).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
export const fmt = n => String(Math.round(n * 100) / 100).replace('.', ',');
export const fmtPercent = p => p === null ? '—' : `${p >= 0 ? '+' : '−'}%${Math.abs(p).toFixed(1).replace('.', ',')}`;
export const parseReps = text => /^\d{1,3}$/.test(String(text).trim()) ? Number(text) : null;
export const MUSCLE_NAMES = { gogus: 'Göğüs', sirt: 'Sırt', bacak: 'Bacak', omuz: 'Omuz', biceps: 'Biceps', triceps: 'Triceps' };

export function download(name, text) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
