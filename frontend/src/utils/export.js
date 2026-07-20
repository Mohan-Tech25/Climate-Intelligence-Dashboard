/**
 * utils/export.js
 * ----------------
 * Pure browser-side export helpers -- no extra dependency needed for
 * JSON/CSV (a heavy PDF library is intentionally left as a documented
 * extension point in the README rather than bloating the bundle).
 */

function downloadBlob(content, filename, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function exportAsJSON(data, filename = 'climate-dashboard-export.json') {
  downloadBlob(JSON.stringify(data, null, 2), filename, 'application/json');
}

export function exportCitiesAsCSV(cities, filename = 'climate-dashboard-cities.csv') {
  if (!cities || cities.length === 0) return;

  const headers = [
    'location', 'country', 'temperature', 'humidity', 'wind_speed',
    'precipitation', 'feels_like', 'heat_index', 'co2', 'weather_status', 'timestamp',
  ];
  const rows = cities.map((c) =>
    headers.map((h) => (c[h] !== undefined && c[h] !== null ? c[h] : '')).join(',')
  );
  const csv = [headers.join(','), ...rows].join('\n');
  downloadBlob(csv, filename, 'text/csv');
}
