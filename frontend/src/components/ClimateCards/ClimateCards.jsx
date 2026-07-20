/**
 * ClimateCards.jsx
 * A secondary strip beneath the summary stats: last-updated timestamp
 * and a plain-language snapshot line. Split from SummaryCards because
 * it's metadata about the *read*, not a climate metric itself -- mixing
 * the two would blur what each grid is for.
 */
import { FiClock } from 'react-icons/fi';
import './ClimateCards.css';

export default function ClimateCards({ summary, lastUpdated }) {
  if (!summary) return null;

  return (
    <div className="climate-meta-strip glass-card">
      <FiClock size={14} />
      <span>
        Snapshot generated <strong className="mono">{new Date(summary.last_updated).toLocaleString()}</strong>
        {lastUpdated && (
          <> — last refreshed <strong className="mono">{lastUpdated.toLocaleTimeString()}</strong></>
        )}
      </span>
    </div>
  );
}
