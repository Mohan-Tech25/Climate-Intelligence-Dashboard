/**
 * ErrorScreen.jsx
 * Shown when the initial data load fails entirely (e.g. backend down).
 * States what happened and offers the one useful action: retry.
 */
import { FiAlertTriangle } from 'react-icons/fi';
import './ErrorScreen.css';

export default function ErrorScreen({ message, onRetry }) {
  return (
    <div className="error-screen">
      <div className="error-icon"><FiAlertTriangle size={28} /></div>
      <h2>Couldn't reach the climate service</h2>
      <p>{message || 'The backend API is unreachable. Check that it is running and try again.'}</p>
      <button className="retry-btn" onClick={onRetry}>Retry</button>
    </div>
  );
}
