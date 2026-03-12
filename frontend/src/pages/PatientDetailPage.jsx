import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { patientsApi } from '../services/api'
import { ArrowLeft, User, Brain, Heart, Moon, Clock, Users } from 'lucide-react'
import { RadarChart, PolarGrid, PolarAngleAxis, Radar, ResponsiveContainer, Tooltip } from 'recharts'

function MetricCard({ label, value, max = 10, icon: Icon, color }) {
  const pct = (value / max) * 100
  return (
    <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
      <div style={{ width: '40px', height: '40px', background: `${color}20`, border: `1px solid ${color}40`, borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', color, flexShrink: 0 }}>
        <Icon size={18} />
      </div>
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '4px' }}>{label}</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div className="risk-bar" style={{ flex: 1 }}>
            <div className="risk-bar-fill" style={{ width: `${pct}%`, background: color }} />
          </div>
          <span style={{ fontWeight: '600', color: 'var(--text-primary)', minWidth: '32px', textAlign: 'right' }}>{value}</span>
        </div>
      </div>
    </div>
  )
}

export default function PatientDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [patient, setPatient] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    patientsApi.getById(id).then(r => setPatient(r.data)).finally(() => setLoading(false))
  }, [id])

  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', padding: '80px' }}><div className="spinner" style={{ width: '32px', height: '32px' }} /></div>
  if (!patient) return <div style={{ textAlign: 'center', padding: '80px', color: 'var(--text-muted)' }}>Patient not found</div>

  const radarData = [
    { metric: 'Stress', value: patient.stressLevel },
    { metric: 'Anxiety', value: patient.anxietyScore },
    { metric: 'Depression', value: patient.depressionScore },
    { metric: 'Work-Life', value: patient.workLifeBalance },
    { metric: 'Social', value: patient.socialSupport },
    { metric: 'Sleep', value: patient.sleepQuality },
  ]

  const riskColor = patient.riskLevel === 'Critical' ? 'var(--red)' : patient.riskLevel === 'High' ? '#f97316' : patient.riskLevel === 'Medium' ? 'var(--amber)' : 'var(--green)'

  return (
    <div className="animate-in">
      <button className="btn btn-secondary btn-sm" onClick={() => navigate(-1)} style={{ marginBottom: '20px' }}>
        <ArrowLeft size={14} /> Back
      </button>

      <div className="page-header" style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
        <div style={{ width: '52px', height: '52px', background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-secondary)' }}>
          <User size={24} />
        </div>
        <div>
          <h1 className="page-title" style={{ fontFamily: 'monospace' }}>{patient.patientCode}</h1>
          <div style={{ display: 'flex', gap: '12px', alignItems: 'center', marginTop: '4px' }}>
            <span style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>{patient.department} · {patient.age}y · {patient.gender}</span>
            <span className={`badge badge-${patient.riskLevel.toLowerCase()}`}>{patient.riskLevel} Risk</span>
          </div>
        </div>
      </div>

      {/* Risk Score Hero */}
      <div className="card" style={{ marginBottom: '24px', background: `${riskColor}08`, borderColor: `${riskColor}25`, textAlign: 'center', padding: '32px' }}>
        <div style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '8px', letterSpacing: '0.08em', textTransform: 'uppercase' }}>Overall Risk Score</div>
        <div style={{ fontSize: '72px', fontFamily: 'var(--font-serif)', color: riskColor, lineHeight: 1 }}>{patient.riskScore}</div>
        <div style={{ fontSize: '16px', color: 'var(--text-secondary)', marginTop: '8px' }}>out of 10</div>
        <div style={{ marginTop: '16px', fontSize: '13px', color: 'var(--text-secondary)', maxWidth: '500px', margin: '16px auto 0' }}>
          {patient.riskLevel === 'Critical' && 'Immediate intervention required. This individual needs urgent professional support and follow-up within 24-48 hours.'}
          {patient.riskLevel === 'High' && 'High risk detected. Proactive outreach and counseling referral recommended within the next 7 days.'}
          {patient.riskLevel === 'Medium' && 'Moderate risk indicators present. Regular monitoring and preventive support programs are advised.'}
          {patient.riskLevel === 'Low' && 'Low risk profile. Continue regular wellness check-ins and maintain current support structures.'}
        </div>
      </div>

      <div className="grid-2" style={{ marginBottom: '24px' }}>
        {/* Radar */}
        <div className="card">
          <h3 style={{ fontSize: '15px', fontWeight: '600', marginBottom: '16px' }}>Mental Health Profile</h3>
          <ResponsiveContainer width="100%" height={260}>
            <RadarChart data={radarData}>
              <PolarGrid stroke="var(--border)" />
              <PolarAngleAxis dataKey="metric" tick={{ fill: 'var(--text-secondary)', fontSize: 12 }} />
              <Radar dataKey="value" stroke={riskColor} fill={riskColor} fillOpacity={0.15} strokeWidth={2} />
              <Tooltip contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '8px', color: 'var(--text-primary)', fontSize: '13px' }} />
            </RadarChart>
          </ResponsiveContainer>
        </div>

        {/* Metrics */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <MetricCard label="Stress Level" value={patient.stressLevel} icon={Brain} color="var(--red)" />
          <MetricCard label="Anxiety Score" value={patient.anxietyScore} icon={Heart} color="var(--amber)" />
          <MetricCard label="Depression Score" value={patient.depressionScore} icon={Brain} color="var(--purple)" />
          <MetricCard label="Sleep Quality" value={patient.sleepQuality} icon={Moon} color="var(--blue)" />
          <MetricCard label="Social Support" value={patient.socialSupport} icon={Users} color="var(--teal)" />
        </div>
      </div>

      {/* Work info + notes */}
      <div className="grid-2">
        <div className="card">
          <h3 style={{ fontSize: '15px', fontWeight: '600', marginBottom: '16px' }}>Work Factors</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>Work Hours/Week</span>
              <span style={{ fontWeight: '600', color: patient.workHoursPerWeek > 50 ? 'var(--red)' : 'var(--text-primary)' }}>{patient.workHoursPerWeek}h</span>
            </div>
            <MetricCard label="Work-Life Balance" value={patient.workLifeBalance} icon={Clock} color="var(--green)" />
          </div>
        </div>
        <div className="card">
          <h3 style={{ fontSize: '15px', fontWeight: '600', marginBottom: '16px' }}>Clinical Notes</h3>
          <p style={{ fontSize: '14px', color: 'var(--text-secondary)', lineHeight: '1.6' }}>{patient.notes || 'No clinical notes recorded for this individual.'}</p>
          <div style={{ marginTop: '16px', fontSize: '12px', color: 'var(--text-muted)' }}>
            Last assessed: {new Date(patient.assessmentDate).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
          </div>
        </div>
      </div>
    </div>
  )
}
