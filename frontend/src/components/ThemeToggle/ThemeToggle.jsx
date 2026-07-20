/**
 * ThemeToggle.jsx
 * Sun/moon switch. Kept as its own component (rather than inline in
 * Navbar) so it's independently reusable/testable.
 */
import { FiSun, FiMoon } from 'react-icons/fi';
import './ThemeToggle.css';

export default function ThemeToggle({ theme, onToggle }) {
  const isDark = theme === 'dark';
  return (
    <button
      className="theme-toggle"
      onClick={onToggle}
      aria-label={`Switch to ${isDark ? 'light' : 'dark'} mode`}
      title={`Switch to ${isDark ? 'light' : 'dark'} mode`}
    >
      <span className={`toggle-track ${isDark ? 'dark' : 'light'}`}>
        <span className="toggle-thumb">
          {isDark ? <FiMoon size={12} /> : <FiSun size={12} />}
        </span>
      </span>
    </button>
  );
}
