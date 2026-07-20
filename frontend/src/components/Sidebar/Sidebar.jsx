/**
 * Sidebar.jsx
 * Static section navigation for the single-page dashboard (anchors into
 * the page). Collapsible on mobile via the `open` prop lifted from App.
 */
import { FiGrid, FiBarChart2, FiGlobe, FiCpu, FiX } from 'react-icons/fi';
import './Sidebar.css';

const SECTIONS = [
  { id: 'overview', label: 'Overview', icon: FiGrid },
  { id: 'charts', label: 'Visualizations', icon: FiBarChart2 },
  { id: 'cities', label: 'City Weather', icon: FiGlobe },
  { id: 'insights', label: 'AI Insights', icon: FiCpu },
];

export default function Sidebar({ open, onClose }) {
  const scrollTo = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    onClose?.();
  };

  return (
    <>
      <aside className={`sidebar ${open ? 'open' : ''}`}>
        <button className="sidebar-close" onClick={onClose} aria-label="Close menu">
          <FiX size={18} />
        </button>
        <nav>
          {SECTIONS.map(({ id, label, icon: Icon }) => (
            <button key={id} className="sidebar-link" onClick={() => scrollTo(id)}>
              <Icon size={16} />
              <span>{label}</span>
            </button>
          ))}
        </nav>
        <div className="sidebar-footer-note">
          <span className="dot" /> Live data via Open-Meteo
        </div>
      </aside>
      {open && <div className="sidebar-scrim" onClick={onClose} />}
    </>
  );
}
