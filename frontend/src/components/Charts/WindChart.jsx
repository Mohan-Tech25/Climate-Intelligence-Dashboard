/**
 * WindChart.jsx
 * Radar chart plotting wind speed + precipitation together per city --
 * a radar shape makes "which city is stormiest overall" readable at a
 * glance across two dimensions at once.
 */
import {
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, ResponsiveContainer, Tooltip, Legend,
} from 'recharts';
import ChartCard from './ChartCard';

export default function WindChart({ cities }) {
  const data = (cities || [])
    .filter((c) => c.wind_speed !== undefined)
    .map((c) => ({
      city: c.location,
      'Wind (km/h)': c.wind_speed,
      'Precipitation (mm)': c.precipitation ?? 0,
    }));

  return (
    <ChartCard title="Wind & Precipitation" subtitle="Comparative conditions across cities">
      <ResponsiveContainer width="100%" height={260}>
        <RadarChart data={data} outerRadius="70%">
          <PolarGrid stroke="var(--border-subtle)" />
          <PolarAngleAxis dataKey="city" stroke="var(--text-tertiary)" fontSize={12} />
          <PolarRadiusAxis stroke="var(--text-tertiary)" fontSize={10} />
          <Radar name="Wind (km/h)" dataKey="Wind (km/h)" stroke="var(--c-wind)" fill="var(--c-wind)" fillOpacity={0.35} />
          <Radar name="Precipitation (mm)" dataKey="Precipitation (mm)" stroke="var(--c-precip)" fill="var(--c-precip)" fillOpacity={0.25} />
          <Legend wrapperStyle={{ fontSize: 12 }} />
          <Tooltip
            contentStyle={{
              background: 'var(--bg-card-solid)', border: '1px solid var(--border-subtle)',
              borderRadius: 10, fontSize: 12,
            }}
          />
        </RadarChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}
