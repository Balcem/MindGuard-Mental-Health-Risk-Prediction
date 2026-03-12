import { useEffect, useState } from 'react'
import { dashboardApi } from '../services/api'
import KpiCard from '../components/dashboard/KpiCard'
import { Users, AlertTriangle, Activity, TrendingUp } from 'lucide-react'
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts'
import { useNavigate } from 'react-router-dom'

const RISK_COLORS = { Low: '#10b981', Medium: '#f59e0b', High: '#f97316', Critical: '#ef4444' }

export default function DashboardPage() {
  const [kpis, setKpis] = useState(null)
  const [deptRisk, setDeptRisk] = useState([])
  const [distribution, setDistribution] = useState([])
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    Promise.all([
      dashboardApi.getKpis(),
      dashboardApi.getDepartmentRisk(),
      dashboardApi.getRiskDistribution()
    ]).then(([k, d, dist]) => {
      setKpis(k.data)
      setDeptRisk(d.data)
      setDistribution(dist.data)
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
        <h1 className="page-title">Overview Dashboard</h1>
        <p className="page-subtitle">Real-time mental health risk monitoring across your organization</p>
      </div>

      {/* KPIs */}
      <div className="grid-4" style={{ marginBottom: '28px' }}>
        <KpiCard title="Total Individuals" value={kpis?.totalPatients ?? 0} subtitle="Active assessments" icon={Users} color="blue" />
        <KpiCard title="High Risk" value={kpis?.highRiskCount ?? 0} subtitle={`${kpis ? ((kpis.highRiskCount / kpis.totalPatients) * 100).toFixed(1) : 0}% of total`} icon={AlertTriangle} color="amber" />
        <KpiCard title="Critical Cases" value={kpis?.criticalCount ?? 0} subtitle="Immediate attention needed" icon={AlertTriangle} color="red" trend={kpis?.riskChangePercent} />
        <KpiCard title="Avg Risk Score" value={`${kpis?.averageRiskScore ?? 0}/10`} subtitle="Platform average" icon={Activity} color="teal" />
      </div>

      {/* Charts */}
      <div className="grid-2" style={{ marginBottom: '28px' }}>
        {/* Risk Distribution Pie */}
        <div className="card">
          <h3 style={{ fontSize: '15px', fontWeight: '600', marginBottom: '20px' }}>Risk Distribution</h3>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={distribution} dataKey="count" nameKey="level" cx="50%" cy="50%" outerRadius={80} innerRadius={45}>
                {distribution.map((entry) => (
                  <Cell key={entry.level} fill={RISK_COLORS[entry.level]} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '8px', color: 'var(--text-primary)', fontSize: '13px' }}
                formatter={(v, n, p) => [`${v} (${p.payload.percentage}%)`, p.payload.level]}
              />
            </PieChart>
          </ResponsiveContainer>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', justifyContent: 'center', marginTop: '8px' }}>
            {distribution.map(d => (
              <div key={d.level} style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px' }}>
                <div style={{ width: '8px', height: '8px', borderRadius: '2px', background: RISK_COLORS[d.level] }} />
                <span style={{ color: 'var(--text-secondary)' }}>{d.level}: {d.count}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Department Risk Bar */}
        <div className="card">
          <h3 style={{ fontSize: '15px', fontWeight: '600', marginBottom: '20px' }}>Department Risk Levels</h3>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={deptRisk} layout="vertical" margin={{ left: 10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" horizontal={false} />
              <XAxis type="number" domain={[0, 10]} tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis type="category" dataKey="department" tick={{ fill: 'var(--text-secondary)', fontSize: 12 }} axisLine={false} tickLine={false} width={90} />
              <Tooltip contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '8px', color: 'var(--text-primary)', fontSize: '13px' }} />
              <Bar dataKey="averageRisk" name="Avg Risk" radius={[0, 4, 4, 0]}>
                {deptRisk.map(d => (
                  <Cell key={d.department} fill={d.averageRisk >= 7 ? '#ef4444' : d.averageRisk >= 5 ? '#f97316' : d.averageRisk >= 3.5 ? '#f59e0b' : '#10b981'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="card">
        <h3 style={{ fontSize: '15px', fontWeight: '600', marginBottom: '16px' }}>Quick Actions</h3>
        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
          <button className="btn btn-primary" onClick={() => navigate('/patients')}>View All Individuals</button>
          <button className="btn btn-secondary" onClick={() => navigate('/analytics')}>Analytics Dashboard</button>
          <button className="btn btn-secondary" onClick={() => navigate('/chatbot')}>Ask AI Assistant</button>
          <button className="btn btn-secondary" onClick={() => navigate('/reports')}>Generate Report</button>
        </div>
      </div>
    </div>
  )
}
