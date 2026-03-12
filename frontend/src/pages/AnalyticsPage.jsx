import { useEffect, useState } from 'react'
import { dashboardApi } from '../services/api'
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, Radar
} from 'recharts'

const tooltipStyle = {
  contentStyle: { background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '8px', color: 'var(--text-primary)', fontSize: '13px' }
}

export default function AnalyticsPage() {
  const [trends, setTrends] = useState([])
  const [deptRisk, setDeptRisk] = useState([])
  const [features, setFeatures] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      dashboardApi.getTrends(),
      dashboardApi.getDepartmentRisk(),
      dashboardApi.getFeatureImportance()
    ]).then(([t, d, f]) => {
      setTrends(t.data)
      setDeptRisk(d.data)
      setFeatures(f.data)
    }).finally(() => setLoading(false))
  }, [])

  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '60vh' }}>
      <div className="spinner" style={{ width: '32px', height: '32px' }} />
    </div>
  )

  return (
    <div className="animate-in">
      <div className="page-header">
        <h1 className="page-title">Analytics Dashboard</h1>
        <p className="page-subtitle">Trend analysis, department comparisons, and predictive insights</p>
      </div>

      {/* Trend Line */}
      <div className="card" style={{ marginBottom: '24px' }}>
        <h3 style={{ fontSize: '15px', fontWeight: '600', marginBottom: '20px' }}>Risk Score Trend — Last 6 Months</h3>
        <ResponsiveContainer width="100%" height={280}>
          <LineChart data={trends}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
            <XAxis dataKey="period" tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
            <YAxis domain={[0, 10]} tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
            <Tooltip {...tooltipStyle} />
            <Line type="monotone" dataKey="averageRisk" name="Avg Risk" stroke="var(--teal)" strokeWidth={2.5} dot={{ fill: 'var(--teal)', r: 4 }} activeDot={{ r: 6 }} />
            <Line type="monotone" dataKey="highRiskCount" name="High Risk Count" stroke="var(--red)" strokeWidth={2} dot={{ fill: 'var(--red)', r: 3 }} strokeDasharray="5 5" />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className="grid-2" style={{ marginBottom: '24px' }}>
        {/* Feature Importance */}
        <div className="card">
          <h3 style={{ fontSize: '15px', fontWeight: '600', marginBottom: '20px' }}>Feature Importance</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {features.map((f, i) => (
              <div key={f.feature}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                  <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>{f.feature}</span>
                  <span style={{ fontSize: '13px', fontWeight: '600', color: 'var(--text-primary)' }}>{f.importance}%</span>
                </div>
                <div className="risk-bar">
                  <div className="risk-bar-fill" style={{
                    width: `${f.importance}%`,
                    background: i === 0 ? 'var(--red)' : i === 1 ? 'var(--amber)' : i === 2 ? 'var(--blue)' : 'var(--teal)'
                  }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Department Radar */}
        <div className="card">
          <h3 style={{ fontSize: '15px', fontWeight: '600', marginBottom: '20px' }}>Department Risk Overview</h3>
          <ResponsiveContainer width="100%" height={280}>
            <RadarChart data={deptRisk.slice(0, 6)}>
              <PolarGrid stroke="var(--border)" />
              <PolarAngleAxis dataKey="department" tick={{ fill: 'var(--text-secondary)', fontSize: 11 }} />
              <Radar name="Avg Risk" dataKey="averageRisk" stroke="var(--teal)" fill="var(--teal)" fillOpacity={0.15} strokeWidth={2} />
              <Tooltip {...tooltipStyle} />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Dept detail table */}
      <div className="card">
        <h3 style={{ fontSize: '15px', fontWeight: '600', marginBottom: '20px' }}>Department Breakdown</h3>
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Department</th>
                <th>Total</th>
                <th>High Risk</th>
                <th>Critical</th>
                <th>Avg Risk Score</th>
                <th>Risk Level</th>
              </tr>
            </thead>
            <tbody>
              {deptRisk.map(d => (
                <tr key={d.department}>
                  <td>{d.department}</td>
                  <td>{d.total}</td>
                  <td style={{ color: 'var(--amber)' }}>{d.highRisk}</td>
                  <td style={{ color: 'var(--red)' }}>{d.critical}</td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <div className="risk-bar" style={{ width: '80px' }}>
                        <div className="risk-bar-fill" style={{ width: `${d.averageRisk * 10}%`, background: d.averageRisk >= 6 ? 'var(--red)' : d.averageRisk >= 4 ? 'var(--amber)' : 'var(--teal)' }} />
                      </div>
                      <span style={{ color: 'var(--text-primary)' }}>{d.averageRisk}</span>
                    </div>
                  </td>
                  <td>
                    <span className={`badge badge-${d.averageRisk >= 7.5 ? 'critical' : d.averageRisk >= 5.5 ? 'high' : d.averageRisk >= 3.5 ? 'medium' : 'low'}`}>
                      {d.averageRisk >= 7.5 ? 'Critical' : d.averageRisk >= 5.5 ? 'High' : d.averageRisk >= 3.5 ? 'Medium' : 'Low'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
