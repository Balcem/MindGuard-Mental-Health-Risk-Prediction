import { useEffect, useState } from 'react'
import { reportsApi } from '../services/api'
import { Download, FileText, BarChart3, AlertTriangle } from 'lucide-react'
import toast from 'react-hot-toast'

export default function ReportsPage() {
  const [summary, setSummary] = useState(null)
  const [loading, setLoading] = useState(true)
  const [downloading, setDownloading] = useState(false)
  const [filters, setFilters] = useState({ department: '', riskLevel: '' })

  useEffect(() => {
    reportsApi.getSummary().then(r => setSummary(r.data)).finally(() => setLoading(false))
  }, [])

  const handleCsvDownload = async () => {
    setDownloading(true)
    try {
      const params = {}
      if (filters.department) params.department = filters.department
      if (filters.riskLevel) params.riskLevel = filters.riskLevel
      const { data } = await reportsApi.downloadCsv(params)
      const url = URL.createObjectURL(new Blob([data]))
      const a = document.createElement('a')
      a.href = url; a.download = `mindguard_report_${new Date().toISOString().slice(0, 10)}.csv`
      document.body.appendChild(a); a.click(); document.body.removeChild(a)
      URL.revokeObjectURL(url)
      toast.success('CSV downloaded successfully')
    } catch { toast.error('Download failed') } finally { setDownloading(false) }
  }

  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', padding: '80px' }}><div className="spinner" style={{ width: '32px', height: '32px' }} /></div>

  return (
    <div className="animate-in">
      <div className="page-header">
        <h1 className="page-title">Reports</h1>
        <p className="page-subtitle">Export data and generate summaries for stakeholders</p>
      </div>

      {/* Export Section */}
      <div className="card" style={{ marginBottom: '24px' }}>
        <h3 style={{ fontSize: '15px', fontWeight: '600', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Download size={16} style={{ color: 'var(--teal)' }} /> Export Data
        </h3>
        <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', alignItems: 'flex-end' }}>
          <div className="form-group" style={{ minWidth: '160px' }}>
            <label className="form-label">Department Filter</label>
            <select className="form-input form-select" value={filters.department} onChange={e => setFilters(p => ({ ...p, department: e.target.value }))}>
              <option value="">All Departments</option>
              {['SDIA', 'GLSI', 'SSIR', 'DMWM', 'Embedded System & IOT', 'Pre-Engineering'].map(d => <option key={d}>{d}</option>)}
            </select>
          </div>
          <div className="form-group" style={{ minWidth: '150px' }}>
            <label className="form-label">Risk Level Filter</label>
            <select className="form-input form-select" value={filters.riskLevel} onChange={e => setFilters(p => ({ ...p, riskLevel: e.target.value }))}>
              <option value="">All Risk Levels</option>
              {['Low', 'Medium', 'High', 'Critical'].map(r => <option key={r}>{r}</option>)}
            </select>
          </div>
          <button className="btn btn-primary" onClick={handleCsvDownload} disabled={downloading}>
            {downloading ? <span className="spinner" style={{ width: '16px', height: '16px', borderWidth: '2px' }} /> : <Download size={16} />}
            Export CSV
          </button>
        </div>
      </div>

      {/* Summary */}
      {summary && (
        <>
          <div className="grid-4" style={{ marginBottom: '24px' }}>
            <div className="card" style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '36px', fontFamily: 'var(--font-serif)', color: 'var(--teal)' }}>{summary.totalPatients}</div>
              <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '4px' }}>Total Assessed</div>
            </div>
            <div className="card" style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '36px', fontFamily: 'var(--font-serif)', color: 'var(--amber)' }}>{summary.averageRiskScore}</div>
              <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '4px' }}>Avg Risk Score</div>
            </div>
            <div className="card" style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '36px', fontFamily: 'var(--font-serif)', color: '#f97316' }}>{summary.highCount}</div>
              <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '4px' }}>High Risk</div>
            </div>
            <div className="card" style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '36px', fontFamily: 'var(--font-serif)', color: 'var(--red)' }}>{summary.criticalCount}</div>
              <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '4px' }}>Critical Cases</div>
            </div>
          </div>

          {/* Dept summary table */}
          <div className="card">
            <h3 style={{ fontSize: '15px', fontWeight: '600', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <BarChart3 size={16} style={{ color: 'var(--blue)' }} /> Department Summary Report
            </h3>
            <div className="table-container">
              <table>
                <thead>
                  <tr><th>Department</th><th>Total</th><th>Avg Risk</th><th>High Risk Count</th><th>Status</th></tr>
                </thead>
                <tbody>
                  {summary.departmentSummary?.map(d => (
                    <tr key={d.department}>
                      <td>{d.department}</td>
                      <td>{d.total}</td>
                      <td style={{ fontWeight: '600' }}>{d.averageRisk}</td>
                      <td>{d.highRiskCount}</td>
                      <td>
                        {d.highRiskCount > 5 ? (
                          <span style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', color: 'var(--red)' }}>
                            <AlertTriangle size={13} /> Intervention Recommended
                          </span>
                        ) : (
                          <span style={{ fontSize: '13px', color: 'var(--green)' }}>Monitoring</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div style={{ marginTop: '16px', padding: '12px', background: 'var(--bg-secondary)', borderRadius: '8px', fontSize: '12px', color: 'var(--text-muted)' }}>
              Report generated: {new Date(summary.generatedAt).toLocaleString()}
            </div>
          </div>
        </>
      )}
    </div>
  )
}
