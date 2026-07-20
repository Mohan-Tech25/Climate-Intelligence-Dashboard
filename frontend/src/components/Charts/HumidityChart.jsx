/**
 * HumidityChart.jsx
 * Bar chart of relative humidity per city.
 */
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell,
} from 'recharts';
import ChartCard from './ChartCard';

export default function HumidityChart({ cities }) {
  const data = (cities || [])
    .filter((c) => c.humidity !== undefined)
    .map((c) => ({ name: c.location, Humidity: c.humidity }));

  return (
    <ChartCard title="Humidity by City" subtitle="Relative humidity (%)">
      <ResponsiveContainer width="100%" height={240}>
        <BarChart data={data} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" vertical={false} />
          <XAxis dataKey="name" stroke="var(--text-tertiary)" fontSize={12} tickLine={false} axisLine={false} />
          <YAxis stroke="var(--text-tertiary)" fontSize={12} tickLine={false} axisLine={false} unit="%" />
          <Tooltip
            contentStyle={{
              background: 'var(--bg-card-solid)', border: '1px solid var(--border-subtle)',
              borderRadius: 10, fontSize: 12,
            }}
          />
          <Bar dataKey="Humidity" radius={[6, 6, 0, 0]}>
            {data.map((_, i) => <Cell key={i} fill="var(--c-humidity)" fillOpacity={0.85} />)}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}
