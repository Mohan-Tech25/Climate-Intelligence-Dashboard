/**
 * App.jsx
 * Top-level shell: navbar + sidebar layout, theme state, and the one
 * shared data hook (useClimateData) whose results are threaded down to
 * both the Dashboard (to render) and the Navbar (to export).
 */
import { useState } from 'react';
import Navbar from './components/Navbar/Navbar';
import Sidebar from './components/Sidebar/Sidebar';
import Footer from './components/Footer/Footer';
import Dashboard from './pages/Dashboard';
import useTheme from './hooks/useTheme';
import useClimateData from './hooks/useClimateData';
import { exportAsJSON, exportCitiesAsCSV } from './utils/export';
import { FiMenu } from 'react-icons/fi';
import './styles/global.css';
import './App.css';

export default function App() {
  const { theme, toggleTheme } = useTheme();
  const climateData = useClimateData();
  const [searchQuery, setSearchQuery] = useState('');
  const [countryFilter, setCountryFilter] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const countries = Array.from(
    new Set((climateData.cities || []).map((city) => city.country).filter(Boolean))
  ).sort();

  const clearFilters = () => {
    setSearchQuery('');
    setCountryFilter('');
  };

  return (
    <div className="app-shell">
      <Navbar
        theme={theme}
        onToggleTheme={toggleTheme}
        onRefresh={climateData.refresh}
        refreshing={climateData.refreshing}
        onSearch={setSearchQuery}
        countries={countries}
        selectedCountry={countryFilter}
        onCountryChange={setCountryFilter}
        onClearFilters={clearFilters}
        onExportJSON={() => exportAsJSON({ summary: climateData.summary, cities: climateData.cities, insights: climateData.insights })}
        onExportCSV={() => exportCitiesAsCSV(climateData.cities)}
        lastUpdated={climateData.lastUpdated}
      />
      <div className="app-body">
        <button className="mobile-menu-btn" onClick={() => setSidebarOpen(true)} aria-label="Open menu">
          <FiMenu size={18} />
        </button>
        <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
        <main className="app-main">
          <Dashboard {...climateData} searchQuery={searchQuery} countryFilter={countryFilter} />
          <Footer />
        </main>
      </div>
    </div>
  );
}
