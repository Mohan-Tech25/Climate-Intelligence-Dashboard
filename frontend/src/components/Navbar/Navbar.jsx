/**
 * Navbar.jsx
 * Top bar: brand, city search (filters CityCards via callback), refresh
 * control (shows spinner while refreshing), export menu, theme toggle.
 */
import { useState } from 'react';
import { FiSearch, FiRefreshCw, FiDownload, FiActivity, FiX } from 'react-icons/fi';
import ThemeToggle from '../ThemeToggle/ThemeToggle';
import './Navbar.css';

export default function Navbar({
  theme,
  onToggleTheme,
  onRefresh,
  refreshing,
  onSearch,
  countries,
  selectedCountry,
  onCountryChange,
  onClearFilters,
  onExportJSON,
  onExportCSV,
  lastUpdated,
}) {
  const [query, setQuery] = useState('');
  const [exportOpen, setExportOpen] = useState(false);

  const handleSearchChange = (e) => {
    setQuery(e.target.value);
    onSearch(e.target.value);
  };

  const handleClearFilters = () => {
    setQuery('');
    onSearch('');
    onCountryChange('');
    onClearFilters?.();
  };

  return (
    <header className="navbar">
      <div className="navbar-left">
        <div className="brand">
          <span className="brand-icon"><FiActivity size={18} /></span>
          <div className="brand-text">
            <span className="brand-name">Climate Intelligence</span>
            <span className="brand-sub">Global Monitoring Dashboard</span>
          </div>
        </div>
      </div>

      <div className="navbar-center">
        <div className="search-toolbar">
          <div className="search-box">
            <FiSearch size={15} className="search-icon" />
            <input
              type="text"
              placeholder="Search city or country…"
              value={query}
              onChange={handleSearchChange}
              aria-label="Search city or country"
            />
          </div>
          {countries && countries.length > 0 && (
            <>
              <select
                className="country-select"
                value={selectedCountry}
                onChange={(event) => onCountryChange(event.target.value)}
                aria-label="Filter by country"
              >
                <option value="">All countries</option>
                {countries.map((country) => (
                  <option key={country} value={country}>
                    {country}
                  </option>
                ))}
              </select>
              {(query || selectedCountry) && (
                <button
                  type="button"
                  className="clear-filters-btn"
                  onClick={handleClearFilters}
                  title="Clear filters"
                  aria-label="Clear filters"
                >
                  <FiX size={16} />
                </button>
              )}
            </>
          )}
        </div>
      </div>

      <div className="navbar-right">
        {lastUpdated && (
          <span className="last-updated mono">
            Updated {lastUpdated.toLocaleTimeString()}
          </span>
        )}

        <button
          className={`icon-btn ${refreshing ? 'spinning' : ''}`}
          onClick={onRefresh}
          title="Refresh now"
          aria-label="Refresh data"
        >
          <FiRefreshCw size={16} />
        </button>

        <div className="export-wrapper">
          <button
            className="icon-btn"
            onClick={() => setExportOpen((v) => !v)}
            title="Export dashboard"
            aria-label="Export dashboard"
          >
            <FiDownload size={16} />
          </button>
          {exportOpen && (
            <div className="export-menu glass-card">
              <button onClick={() => { onExportJSON(); setExportOpen(false); }}>Download JSON</button>
              <button onClick={() => { onExportCSV(); setExportOpen(false); }}>Download CSV</button>
            </div>
          )}
        </div>

        <ThemeToggle theme={theme} onToggle={onToggleTheme} />
      </div>
    </header>
  );
}
