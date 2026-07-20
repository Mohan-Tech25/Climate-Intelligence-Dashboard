/**
 * CO2Gauge.jsx
 * Custom SVG semicircular gauge for average CO2 (ppm) -- deliberately
 * hand-built rather than a generic Recharts pie, so it reads instantly
 * as an instrument dial rather than "yet another donut chart".
 * Scale: 350 (clean) -> 550 (elevated), calibrated around typical
 * ambient CO2 readings.
 */
import ChartCard from './ChartCard';

const MIN = 350;
const MAX = 550;

export default function CO2Gauge({ value }) {
  const clamped = Math.min(MAX, Math.max(MIN, value ?? MIN));
  const pct = (clamped - MIN) / (MAX - MIN);
  const angle = -90 + pct * 180; // -90deg (left) to +90deg (right)
  const radius = 80;
  const cx = 100;
  const cy = 100;

  const rad = (Math.PI / 180) * angle;
  const tipX = cx + radius * 0.85 * Math.sin(rad);
  const tipY = cy - radius * 0.85 * Math.cos(rad);

  const level = value == null ? 'Unknown' : value < 420 ? 'Clean' : value < 480 ? 'Moderate' : 'Elevated';
  const levelColor = value == null ? 'var(--text-tertiary)' : value < 420 ? 'var(--status-success)' : value < 480 ? 'var(--status-warning)' : 'var(--status-critical)';

  return (
    <ChartCard title="Average CO₂ Level" subtitle="Parts per million (ppm)">
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
        <svg viewBox="0 0 200 120" width="100%" style={{ maxWidth: 240 }}>
          <path
            d="M 20 100 A 80 80 0 0 1 180 100"
            fill="none"
            stroke="var(--border-subtle)"
            strokeWidth="14"
            strokeLinecap="round"
          />
          <path
            d="M 20 100 A 80 80 0 0 1 180 100"
            fill="none"
            stroke="url(#co2grad)"
            strokeWidth="14"
            strokeLinecap="round"
            strokeDasharray={`${pct * 251.2} 251.2`}
          />
          <defs>
            <linearGradient id="co2grad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="var(--status-success)" />
              <stop offset="55%" stopColor="var(--status-warning)" />
              <stop offset="100%" stopColor="var(--status-critical)" />
            </linearGradient>
          </defs>
          <line x1={cx} y1={cy} x2={tipX} y2={tipY} stroke="var(--text-primary)" strokeWidth="3" strokeLinecap="round" />
          <circle cx={cx} cy={cy} r="5" fill="var(--text-primary)" />
        </svg>
        <span className="mono" style={{ fontSize: '1.6rem', fontWeight: 600 }}>
          {value != null ? value.toFixed(0) : '—'}
          <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginLeft: 4 }}>ppm</span>
        </span>
        <span style={{ fontSize: '0.75rem', fontWeight: 600, color: levelColor }}>{level}</span>
      </div>
    </ChartCard>
  );
}
