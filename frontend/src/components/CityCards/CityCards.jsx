/**
 * CityCards.jsx
 * Grid of per-city weather cards. Accepts a `filter` string (from the
 * navbar search box) so search works without a network round-trip --
 * cities are already loaded client-side.
 */
import {
  WiDaySunny, WiCloud, WiRain, WiSnow, WiThunderstorm, WiFog, WiCloudy,
} from 'react-icons/wi';
import { FiDroplet, FiWind, FiThermometer, FiCloudRain } from 'react-icons/fi';
import './CityCards.css';

function weatherIcon(status = '') {
  const s = status.toLowerCase();
  if (s.includes('clear')) return WiDaySunny;
  if (s.includes('thunder')) return WiThunderstorm;
  if (s.includes('snow')) return WiSnow;
  if (s.includes('rain') || s.includes('drizzle') || s.includes('shower')) return WiRain;
  if (s.includes('fog')) return WiFog;
  if (s.includes('overcast')) return WiCloudy;
  return WiCloud;
}

function CityCard({ city }) {
  if (city.error) {
    return (
      <div className="city-card glass-card city-card-error">
        <span className="city-name">{city.location}</span>
        <span className="city-error-msg">Data temporarily unavailable</span>
      </div>
    );
  }

  const Icon = weatherIcon(city.weather_status);

  return (
    <div className="city-card glass-card">
      <div className="city-card-top">
        <div>
          <span className="city-name">{city.location}</span>
          <span className="city-country">{city.country}</span>
        </div>
        <Icon size={40} className="weather-icon" />
      </div>

      <div className="city-temp mono">
        {city.temperature}°<span className="unit">C</span>
      </div>
      <div className="city-status">{city.weather_status}</div>

      <div className="city-metrics">
        <div className="metric">
          <FiThermometer size={13} /> <span>Feels {city.feels_like}°</span>
        </div>
        <div className="metric">
          <FiDroplet size={13} /> <span>{city.humidity}%</span>
        </div>
        <div className="metric">
          <FiWind size={13} /> <span>{city.wind_speed} km/h</span>
        </div>
        <div className="metric">
          <FiCloudRain size={13} /> <span>{city.precipitation} mm</span>
        </div>
      </div>
    </div>
  );
}

export default function CityCards({ cities, filter, countryFilter }) {
  const query = (filter || '').toLowerCase().trim();
  const filtered = (cities || []).filter((c) => {
    const matchesQuery =
      !query ||
      c.location.toLowerCase().includes(query) ||
      c.country?.toLowerCase().includes(query);

    const matchesCountry =
      !countryFilter || countryFilter === '' || c.country === countryFilter;

    return matchesQuery && matchesCountry;
  });

  if (filtered.length === 0) {
    return (
      <p className="no-results">
        No tracked cities match “{filter}”{countryFilter ? ` in ${countryFilter}` : ''}.
      </p>
    );
  }

  return (
    <div className="city-cards-grid">
      {filtered.map((city) => (
        <CityCard key={city.location} city={city} />
      ))}
    </div>
  );
}
