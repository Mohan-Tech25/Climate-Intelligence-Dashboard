/**
 * Loading.jsx
 * A full-panel loading state with a signature "aurora sweep" ring,
 * rather than a generic spinner -- ties back to the app's atmospheric
 * visual identity even in the empty/loading state.
 */
import './Loading.css';

export default function Loading({ label = 'Fetching live climate data…' }) {
  return (
    <div className="loading-screen" role="status" aria-live="polite">
      <div className="loading-ring" />
      <p className="loading-label">{label}</p>
    </div>
  );
}
