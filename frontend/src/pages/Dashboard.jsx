/**
 * Dashboard.jsx
 * The single dashboard page. Purely a composition layer: it owns almost
 * no logic itself -- data comes from useClimateData(), each section is
 * its own component. This is what keeps the page readable as the app
 * grows (adding a new panel means adding one line here, not editing a
 * monolithic file).
 */
import Loading from '../components/Loading/Loading';
import ErrorScreen from '../components/ErrorScreen/ErrorScreen';
import SummaryCards from '../components/SummaryCards/SummaryCards';
import ClimateCards from '../components/ClimateCards/ClimateCards';
import TemperatureChart from '../components/Charts/TemperatureChart';
import HumidityChart from '../components/Charts/HumidityChart';
import WindChart from '../components/Charts/WindChart';
import CO2Gauge from '../components/Charts/CO2Gauge';
import CityCards from '../components/CityCards/CityCards';
import AIInsights from '../components/AIInsights/AIInsights';
import './Dashboard.css';

export default function Dashboard({ summary, cities, insights, loading, error, lastUpdated, refresh, searchQuery, countryFilter }) {
  if (loading) return <Loading />;
  if (error && !summary) return <ErrorScreen message={error} onRetry={refresh} />;

  return (
    <div className="dashboard">
      <section id="overview" className="dashboard-section">
        <ClimateCards summary={summary} lastUpdated={lastUpdated} />
        <SummaryCards summary={summary} />
      </section>

      <section id="charts" className="dashboard-section">
        <h2 className="section-title">Visualizations</h2>
        <div className="charts-layout">
          <TemperatureChart cities={cities} />
          <div className="charts-layout-side">
            <HumidityChart cities={cities} />
            <CO2Gauge value={summary?.average_co2} />
          </div>
          <WindChart cities={cities} />
        </div>
      </section>

      <section id="cities" className="dashboard-section">
        <h2 className="section-title">City Weather</h2>
        <CityCards cities={cities} filter={searchQuery} countryFilter={countryFilter} />
      </section>

      <section id="insights" className="dashboard-section">
        <h2 className="section-title">AI Insights</h2>
        <AIInsights insights={insights} />
      </section>
    </div>
  );
}
