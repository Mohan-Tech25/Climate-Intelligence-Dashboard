/**
 * Footer.jsx
 */
import './Footer.css';

export default function Footer() {
  return (
    <footer className="app-footer">
      <span>Climate Intelligence Dashboard — data via Open-Meteo (open-meteo.com)</span>
      <span className="footer-sep">•</span>
      <span>Built with React &amp; Flask</span>
    </footer>
  );
}
