/**
 * AIInsights.jsx
 * Renders the backend's rule-engine-generated insights as a feed of
 * severity-coded cards (info / warning / critical), each with a trend
 * indicator and a recommended action -- mirrors how real observability
 * tools (Datadog monitors, Grafana alerts) present anomaly insights.
 */
import { FiCpu, FiTrendingUp, FiActivity, FiAlertCircle } from 'react-icons/fi';
import './AIInsights.css';

const SEVERITY_META = {
  info: { color: 'var(--status-info)', label: 'Info' },
  warning: { color: 'var(--status-warning)', label: 'Warning' },
  critical: { color: 'var(--status-critical)', label: 'Critical' },
};

export default function AIInsights({ insights }) {
  if (!insights || insights.length === 0) return null;

  return (
    <div className="insights-panel glass-card">
      <div className="insights-header">
        <FiCpu size={16} />
        <h3>AI Climate Insights</h3>
        <span className="insights-count mono">{insights.length}</span>
      </div>

      <div className="insights-list">
        {insights.map((insight, i) => {
          const meta = SEVERITY_META[insight.severity] || SEVERITY_META.info;
          return (
            <div className="insight-item" key={i} style={{ '--sev-color': meta.color }}>
              <div className="insight-sev-bar" />
              <div className="insight-content">
                <div className="insight-top-row">
                  <span className="insight-city">{insight.city}</span>
                  <span className="insight-badge" style={{ color: meta.color, borderColor: meta.color }}>
                    {meta.label}
                  </span>
                </div>
                <p className="insight-message">{insight.message}</p>
                <div className="insight-meta">
                  <span><FiTrendingUp size={12} /> {insight.trend}</span>
                  <span><FiAlertCircle size={12} /> {insight.recommendation}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
