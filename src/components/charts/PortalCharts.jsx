import { useId } from 'react'
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

/**
 * Chart wrappers with a shared visual language.
 * Colours come from the palette tokens so the charts stay legible in both the
 * light portals and the dark police command centre.
 */
const AXIS = { fontSize: 11, fill: 'var(--text-muted)' }
const GRID = 'var(--border)'
const TOOLTIP = {
  background: 'var(--surface)',
  border: '1px solid var(--border)',
  borderRadius: 8,
  fontSize: 12,
  color: 'var(--text)',
  boxShadow: '0 8px 20px rgba(15,23,42,0.12)',
  padding: '8px 10px',
}
const LEGEND = { fontSize: 11, color: 'var(--text-muted)', paddingTop: 6 }

export function CasesByMonthChart({ data, height = 250 }) {
  const id = useId().replace(/:/g, '')
  return (
    <div style={{ width: '100%', height }}>
      <ResponsiveContainer>
        <AreaChart data={data} margin={{ top: 6, right: 8, left: -20, bottom: 0 }}>
          <defs>
            <linearGradient id={`fill-${id}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#2563eb" stopOpacity={0.28} />
              <stop offset="100%" stopColor="#2563eb" stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke={GRID} vertical={false} />
          <XAxis dataKey="month" tick={AXIS} axisLine={false} tickLine={false} />
          <YAxis tick={AXIS} axisLine={false} tickLine={false} width={40} />
          <Tooltip contentStyle={TOOLTIP} cursor={{ stroke: 'var(--border-strong)' }} />
          <Legend wrapperStyle={LEGEND} iconType="plainline" />
          <Area type="monotone" dataKey="reports" name="Reports" stroke="#2563eb" strokeWidth={2} fill={`url(#fill-${id})`} />
          <Area type="monotone" dataKey="resolved" name="Resolved" stroke="#16a34a" strokeWidth={2} fill="transparent" strokeDasharray="4 3" />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}

export function DetectionPerformanceChart({ data, height = 250 }) {
  return (
    <div style={{ width: '100%', height }}>
      <ResponsiveContainer>
        <BarChart data={data} margin={{ top: 6, right: 8, left: -20, bottom: 0 }} barGap={2}>
          <CartesianGrid strokeDasharray="3 3" stroke={GRID} vertical={false} />
          <XAxis dataKey="month" tick={AXIS} axisLine={false} tickLine={false} />
          <YAxis tick={AXIS} axisLine={false} tickLine={false} width={40} />
          <Tooltip contentStyle={TOOLTIP} cursor={{ fill: 'rgba(37,99,235,0.06)' }} />
          <Legend wrapperStyle={LEGEND} />
          <Bar dataKey="candidates" name="Candidates" fill="#2563eb" radius={[3, 3, 0, 0]} maxBarSize={18} />
          <Bar dataKey="verified" name="Verified" fill="#16a34a" radius={[3, 3, 0, 0]} maxBarSize={18} />
          <Bar dataKey="falseMatches" name="False matches" fill="#f59e0b" radius={[3, 3, 0, 0]} maxBarSize={18} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}

export function CaseStatusPie({ data, height = 230 }) {
  return (
    <div style={{ width: '100%', height }}>
      <ResponsiveContainer>
        <PieChart>
          <Pie data={data} dataKey="value" nameKey="name" innerRadius="52%" outerRadius="78%" paddingAngle={2} stroke="var(--surface)" strokeWidth={2}>
            {data.map((entry) => (
              <Cell key={entry.name} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip contentStyle={TOOLTIP} />
          <Legend wrapperStyle={LEGEND} iconType="circle" />
        </PieChart>
      </ResponsiveContainer>
    </div>
  )
}

export function CameraUptimeChart({ data, height = 240 }) {
  return (
    <div style={{ width: '100%', height }}>
      <ResponsiveContainer>
        <BarChart data={data} layout="vertical" margin={{ top: 4, right: 20, left: 0, bottom: 0 }} barSize={12}>
          <CartesianGrid strokeDasharray="3 3" stroke={GRID} horizontal={false} />
          <XAxis type="number" domain={[0, 100]} tick={AXIS} axisLine={false} tickLine={false} unit="%" />
          <YAxis type="category" dataKey="camera" tick={AXIS} axisLine={false} tickLine={false} width={66} />
          <Tooltip contentStyle={TOOLTIP} formatter={(value) => `${value}% uptime`} cursor={{ fill: 'rgba(37,99,235,0.06)' }} />
          <Bar dataKey="uptime" name="Uptime" fill="#2563eb" radius={[0, 3, 3, 0]}>
            {data.map((entry) => (
              <Cell key={entry.camera} fill={entry.uptime < 90 ? '#f59e0b' : '#2563eb'} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}

export function DetectionTrendChart({ data, height = 210 }) {
  return (
    <div style={{ width: '100%', height }}>
      <ResponsiveContainer>
        <LineChart data={data} margin={{ top: 6, right: 10, left: -24, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={GRID} vertical={false} />
          <XAxis dataKey="month" tick={AXIS} axisLine={false} tickLine={false} />
          <YAxis tick={AXIS} axisLine={false} tickLine={false} width={40} />
          <Tooltip contentStyle={TOOLTIP} />
          <Line type="monotone" dataKey="pending" name="Awaiting review" stroke="#f59e0b" strokeWidth={2} dot={false} />
          <Line type="monotone" dataKey="verified" name="Verified" stroke="#16a34a" strokeWidth={2} dot={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
