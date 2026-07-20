/**
 * SummaryCards.jsx
 * The dashboard's headline row: average/high/low temperature, humidity,
 * wind, CO2, cities tracked. Each stat is an animated counter with a
 * metric-specific accent color, matching the design token system.
 */
import { FiThermometer, FiDroplet, FiWind, FiCloud, FiTrendingUp, FiTrendingDown, FiGlobe } from 'react-icons/fi';
import useAnimatedNumber from './useAnimatedNumber';
import './SummaryCards.css';

function StatCard({ icon: Icon, label, value, unit, accentVar, sublabel }) {
  const animated = useAnimatedNumber(typeof value === 'number' ? value : null);
  return (
    <div className="stat-card glass-card" style={{ '--accent': `var(${accentVar})`, '--accent-soft': `var(${accentVar}-soft)` }}>
      <div className="stat-icon"><Icon size={17} /></div>
      <div className="stat-body">
        <span className="stat-label">{label}</span>
        <span className="stat-value mono">
          {typeof value === 'number' ? animated : (value ?? '—')}
          {unit && <span className="stat-unit">{unit}</span>}
        </span>
        {sublabel && <span className="stat-sublabel">{sublabel}</span>}
      </div>
    </div>
  );
}

export default function SummaryCards({ summary }) {
  if (!summary) return null;

  return (
    <div className="summary-grid">
      <StatCard
        icon={FiThermometer}
        label="Average Temperature"
        value={summary.average_temperature}
        unit="°C"
        accentVar="--c-temp"
      />
      <StatCard
        icon={FiTrendingUp}
        label="Highest Temperature"
        value={summary.highest_temperature?.value}
        unit="°C"
        accentVar="--c-temp"
        sublabel={summary.highest_temperature?.city}
      />
      <StatCard
        icon={FiTrendingDown}
        label="Lowest Temperature"
        value={summary.lowest_temperature?.value}
        unit="°C"
        accentVar="--c-precip"
        sublabel={summary.lowest_temperature?.city}
      />
      <StatCard
        icon={FiDroplet}
        label="Average Humidity"
        value={summary.average_humidity}
        unit="%"
        accentVar="--c-humidity"
      />
      <StatCard
        icon={FiWind}
        label="Average Wind Speed"
        value={summary.average_wind_speed}
        unit=" km/h"
        accentVar="--c-wind"
      />
      <StatCard
        icon={FiCloud}
        label="Average CO₂"
        value={summary.average_co2}
        unit=" ppm"
        accentVar="--c-co2"
      />
      <StatCard
        icon={FiGlobe}
        label="Cities Tracked"
        value={summary.cities_tracked}
        unit=""
        accentVar="--c-humidity"
      />
    </div>
  );
}
