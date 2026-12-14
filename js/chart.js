import { fmt, escapeHtml } from './ui/util.js';

export function lineChartSvg(points) {
  if (!points.length) return '<p class="muted">Henüz kayıt yok.</p>';
  const values = points.map(p => p.value);
  const min = Math.min(...values), max = Math.max(...values);
  const x = i => points.length === 1 ? 160 : 20 + (i * 280) / (points.length - 1);
  const y = v => max === min ? 75 : 125 - ((v - min) / (max - min)) * 100;
  const text = (i, ty, value) => `<text x="${x(i)}" y="${ty}" text-anchor="middle">${escapeHtml(value)}</text>`;
  const last = points.length - 1;
  const ends = last ? [0, last] : [0];
  return `<svg class="chart" viewBox="0 0 320 160" role="img">
    <polyline points="${points.map((p, i) => `${x(i)},${y(p.value)}`).join(' ')}"/>
    ${points.map((p, i) => `<circle cx="${x(i)}" cy="${y(p.value)}" r="3.5"/>`).join('')}
    ${ends.map(i => text(i, y(points[i].value) - 8, fmt(points[i].value)) + text(i, 152, points[i].label)).join('')}
  </svg>`;
}
