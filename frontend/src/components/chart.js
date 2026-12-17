/** Pure-CSS bar chart (no chart library needed). */
import { escapeHtml } from '../utils/format.js';

/**
 * @param {{ label: string, value: number }[]} series
 * @param {{ amber?: boolean }} options
 */
export function barChartHtml(series, { amber = false } = {}) {
  if (!series.length) return '<p class="cell-sub">No data yet.</p>';
  const max = Math.max(1, ...series.map((point) => point.value));
  const columns = series
    .map((point) => {
      const height = Math.max(3, Math.round((point.value / max) * 100));
      return `
        <div class="chart-col">
          <span class="chart-value">${point.value}</span>
          <div class="chart-bar ${amber ? 'amber' : ''}" style="height:${height}%"
               title="${escapeHtml(point.label)}: ${point.value}"></div>
          <span class="chart-label">${escapeHtml(point.label)}</span>
        </div>`;
    })
    .join('');
  return `<div class="chart" role="img" aria-label="Bar chart">${columns}</div>`;
}

/** Dashboard stat card. */
export function statCardHtml({ icon, value, label, tone = '' }) {
  return `
    <div class="card stat-card">
      <div class="stat-icon ${tone}" aria-hidden="true">${icon}</div>
      <div>
        <div class="stat-value">${escapeHtml(value)}</div>
        <div class="stat-label">${escapeHtml(label)}</div>
      </div>
    </div>`;
}
