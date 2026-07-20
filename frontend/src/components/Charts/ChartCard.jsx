/**
 * ChartCard.jsx
 * Shared chrome (title, subtitle, glass panel) wrapping every chart so
 * individual chart components only implement their <ResponsiveContainer>.
 */
import './Charts.css';

export default function ChartCard({ title, subtitle, children, className = '' }) {
  return (
    <div className={`chart-card glass-card ${className}`}>
      <div className="chart-card-header">
        <h3>{title}</h3>
        {subtitle && <p>{subtitle}</p>}
      </div>
      <div className="chart-card-body">{children}</div>
    </div>
  );
}
