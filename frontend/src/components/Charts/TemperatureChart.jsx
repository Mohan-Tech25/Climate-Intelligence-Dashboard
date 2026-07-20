/**
 * TemperatureChart.jsx
 * Area chart comparing temperature and "feels like" across all tracked
 * cities -- the two lines diverging visually communicates humidity/wind
 * chill effects without a separate explanation.
 */
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts';
import ChartCard from './ChartCard';

export default function TemperatureChart({ cities }) {
  const data = (cities || [])
    .filter((c) => c.temperature !== undefined)
    .map((c) => ({
      name: c.location,
      Temperature: c.temperature,
      'Feels Like': c.feels_like,
    }));

  return (
    <ChartCard title="Temperature by City" subtitle="Actual vs. apparent temperature (°C)">
      <ResponsiveContainer width="100%" height={260}>
        <AreaChart data={data} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
          <defs>
            <linearGradient id="tempFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--c-temp)" stopOpacity={0.45} />
              <stop offset="100%" stopColor="var(--c-temp)" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="feelsFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--c-co2)" stopOpacity={0.35} />
              <stop offset="100%" stopColor="var(--c-co2)" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" vertical={false} />
          <XAxis dataKey="name" stroke="var(--text-tertiary)" fontSize={12} tickLine={false} axisLine={false} />
          <YAxis stroke="var(--text-tertiary)" fontSize={12} tickLine={false} axisLine={false} unit="°" />
          <Tooltip
            contentStyle={{
              background: 'var(--bg-card-solid)', border: '1px solid var(--border-subtle)',
              borderRadius: 10, fontSize: 12,
            }}
          />
          <Legend wrapperStyle={{ fontSize: 12 }} />
          <Area type="monotone" dataKey="Temperature" stroke="var(--c-temp)" fill="url(#tempFill)" strokeWidth={2} />
          <Area type="monotone" dataKey="Feels Like" stroke="var(--c-co2)" fill="url(#feelsFill)" strokeWidth={2} strokeDasharray="4 3" />
        </AreaChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}
