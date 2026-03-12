import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { patientsApi } from '../services/api'
import { useAuth } from '../context/AuthContext'
import { Plus, Search, Eye, Pencil, Trash2, X } from 'lucide-react'
import toast from 'react-hot-toast'

const DEPARTMENTS = ['SDIA', 'GLSI', 'SSIR', 'DMWM', 'Embedded System & IOT', 'Pre-Engineering']
const GENDERS = ['Male', 'Female', 'Other']
const RISK_LEVELS = ['', 'Low', 'Medium', 'High', 'Critical']

function ScoreInput({ label, name, value, onChange }) {
  return (
    <div className="form-group">
      <label className="form-label">{label} ({value}/10)</label>
      <input type="range" min="0" max="10" step="0.1" value={value} name={name} onChange={onChange}
        style={{ accentColor: 'var(--teal)', width: '100%' }} />
    </div>
  )
}

const defaultForm = { department: 'Engineering', age: 25, gender: 'Male', stressLevel: 5, anxietyScore: 5, depressionScore: 5, workLifeBalance: 5, socialSupport: 5, sleepQuality: 5, workHoursPerWeek: 40, notes: '' }

export default function PatientsPage() {
  const [patients, setPatients] = useState([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [filters, setFilters] = useState({ department: '', riskLevel: '' })
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(null) // 'create' | 'edit'
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(defaultForm)
  const [saving, setSaving] = useState(false)
  const navigate = useNavigate()
  const { user } = useAuth()
  const canEdit = user?.role === 'Admin' || user?.role === 'Analyst'

  const load = async () => {
    setLoading(true)
    try {
      const { data } = await patientsApi.getAll({ ...filters, page, pageSize: 20 })
      setPatients(data.items)
      setTotal(data.total)
    } finally { setLoading(false) }
  }

  useEffect(() => { load() }, [page, filters])

  const handleChange = e => {
    const { name, value, type } = e.target
    setForm(p => ({ ...p, [name]: type === 'range' || name === 'age' || name === 'workHoursPerWeek' ? Number(value) : value }))
  }

  const openCreate = () => { setForm(defaultForm); setEditing(null); setModal('create') }
  const openEdit = (p) => {
    setForm({ department: p.department, age: p.age, gender: p.gender, stressLevel: p.stressLevel, anxietyScore: p.anxietyScore, depressionScore: p.depressionScore, workLifeBalance: p.workLifeBalance, socialSupport: p.socialSupport, sleepQuality: p.sleepQuality, workHoursPerWeek: p.workHoursPerWeek, notes: p.notes, isActive: p.isActive })
    setEditing(p)
    setModal('edit')
  }

  const handleSubmit = async (e) => {
    e.preventDefault(); setSaving(true)
    try {
      if (modal === 'create') {
        await patientsApi.create(form)
        toast.success('Individual added successfully')
      } else {
        await patientsApi.update(editing.id, { ...form, isActive: true })
        toast.success('Record updated')
      }
      setModal(null); load()
    } catch { toast.error('Failed to save') } finally { setSaving(false) }
  }

  const handleDelete = async (id) => {
    if (!confirm('Deactivate this individual?')) return
    try { await patientsApi.delete(id); toast.success('Deactivated'); load() }
    catch { toast.error('Failed') }
  }

  const filtered = patients.filter(p =>
    !search || p.patientCode.toLowerCase().includes(search.toLowerCase()) || p.department.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="animate-in">
      <div className="page-header" style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 className="page-title">Individuals</h1>
          <p className="page-subtitle">{total} total records</p>
        </div>
        {canEdit && <button className="btn btn-primary" onClick={openCreate}><Plus size={16} />Add Individual</button>}
      </div>

      {/* Filters */}
      <div className="card" style={{ marginBottom: '20px', display: 'flex', gap: '16px', flexWrap: 'wrap', alignItems: 'center' }}>
        <div style={{ position: 'relative', flex: '1', minWidth: '200px' }}>
          <Search size={15} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input className="form-input" style={{ paddingLeft: '36px' }} placeholder="Search by code or department..."
            value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <select className="form-input form-select" style={{ width: '160px' }} value={filters.department} onChange={e => setFilters(p => ({ ...p, department: e.target.value }))}>
          <option value="">All Departments</option>
          {DEPARTMENTS.map(d => <option key={d}>{d}</option>)}
        </select>
        <select className="form-input form-select" style={{ width: '140px' }} value={filters.riskLevel} onChange={e => setFilters(p => ({ ...p, riskLevel: e.target.value }))}>
          {RISK_LEVELS.map(r => <option key={r} value={r}>{r || 'All Risk Levels'}</option>)}
        </select>
      </div>

      {/* Table */}
      <div className="card">
        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '40px' }}><div className="spinner" /></div>
        ) : (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Code</th><th>Department</th><th>Age</th><th>Gender</th>
                  <th>Risk Score</th><th>Risk Level</th><th>Stress</th><th>Depression</th><th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(p => (
                  <tr key={p.id}>
                    <td style={{ fontFamily: 'monospace', color: 'var(--teal)', fontWeight: '600' }}>{p.patientCode}</td>
                    <td>{p.department}</td>
                    <td>{p.age}</td>
                    <td>{p.gender}</td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <div className="risk-bar" style={{ width: '60px' }}>
                          <div className="risk-bar-fill" style={{ width: `${p.riskScore * 10}%`, background: p.riskLevel === 'Critical' ? 'var(--red)' : p.riskLevel === 'High' ? '#f97316' : p.riskLevel === 'Medium' ? 'var(--amber)' : 'var(--green)' }} />
                        </div>
                        <span style={{ color: 'var(--text-primary)', fontWeight: '600' }}>{p.riskScore}</span>
                      </div>
                    </td>
                    <td><span className={`badge badge-${p.riskLevel.toLowerCase()}`}>{p.riskLevel}</span></td>
                    <td>{p.stressLevel}/10</td>
                    <td>{p.depressionScore}/10</td>
                    <td>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <button className="btn btn-secondary btn-sm" onClick={() => navigate(`/patients/${p.id}`)} title="View"><Eye size={14} /></button>
                        {canEdit && <button className="btn btn-secondary btn-sm" onClick={() => openEdit(p)} title="Edit"><Pencil size={14} /></button>}
                        {user?.role === 'Admin' && <button className="btn btn-danger btn-sm" onClick={() => handleDelete(p.id)} title="Delete"><Trash2 size={14} /></button>}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filtered.length === 0 && <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>No records found</div>}
          </div>
        )}
        {/* Pagination */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '16px', paddingTop: '16px', borderTop: '1px solid var(--border)' }}>
          <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>Page {page} of {Math.ceil(total / 20)}</span>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button className="btn btn-secondary btn-sm" disabled={page === 1} onClick={() => setPage(p => p - 1)}>Previous</button>
            <button className="btn btn-secondary btn-sm" disabled={page * 20 >= total} onClick={() => setPage(p => p + 1)}>Next</button>
          </div>
        </div>
      </div>

      {/* Modal */}
      {modal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '20px' }}>
          <div className="card" style={{ width: '100%', maxWidth: '600px', maxHeight: '90vh', overflowY: 'auto', padding: '28px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
              <h2 style={{ fontSize: '18px', fontWeight: '600' }}>{modal === 'create' ? 'Add Individual' : 'Edit Record'}</h2>
              <button onClick={() => setModal(null)} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}><X size={20} /></button>
            </div>
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Department</label>
                  <select className="form-input form-select" name="department" value={form.department} onChange={handleChange}>
                    {DEPARTMENTS.map(d => <option key={d}>{d}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Gender</label>
                  <select className="form-input form-select" name="gender" value={form.gender} onChange={handleChange}>
                    {GENDERS.map(g => <option key={g}>{g}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Age</label>
                  <input type="number" className="form-input" name="age" min="18" max="80" value={form.age} onChange={handleChange} />
                </div>
                <div className="form-group">
                  <label className="form-label">Work Hours/Week</label>
                  <input type="number" className="form-input" name="workHoursPerWeek" min="0" max="100" value={form.workHoursPerWeek} onChange={handleChange} />
                </div>
              </div>
              <ScoreInput label="Stress Level" name="stressLevel" value={form.stressLevel} onChange={handleChange} />
              <ScoreInput label="Anxiety Score" name="anxietyScore" value={form.anxietyScore} onChange={handleChange} />
              <ScoreInput label="Depression Score" name="depressionScore" value={form.depressionScore} onChange={handleChange} />
              <ScoreInput label="Work-Life Balance" name="workLifeBalance" value={form.workLifeBalance} onChange={handleChange} />
              <ScoreInput label="Social Support" name="socialSupport" value={form.socialSupport} onChange={handleChange} />
              <ScoreInput label="Sleep Quality" name="sleepQuality" value={form.sleepQuality} onChange={handleChange} />
              <div className="form-group">
                <label className="form-label">Notes</label>
                <textarea className="form-input" name="notes" value={form.notes} onChange={handleChange} rows={3} style={{ resize: 'vertical' }} />
              </div>
              <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setModal(null)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? <span className="spinner" style={{ width: '16px', height: '16px', borderWidth: '2px' }} /> : modal === 'create' ? 'Add Individual' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
