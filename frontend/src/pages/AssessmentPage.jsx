import { useState } from 'react'
import { Brain, CheckCircle, AlertTriangle, ChevronRight, ChevronLeft } from 'lucide-react'
import axios from 'axios'
import toast from 'react-hot-toast'

const DEPARTMENTS = ['SDIA', 'GLSI', 'SSIR', 'DMWM', 'Embedded System & IOT', 'Pre-Engineering']

const STEPS = [
  {
    title: 'About You',
    fields: [
      { key: 'gender', label: 'Gender', type: 'select', options: ['Male', 'Female', 'Other'] },
      { key: 'age', label: 'Age', type: 'number', placeholder: 'Your age' },
      { key: 'department', label: 'Department', type: 'select', options: DEPARTMENTS },
      { key: 'occupation', label: 'Occupation', type: 'select', options: ['Student', 'Corporate', 'Housewife', 'Others'] },
      { key: 'selfEmployed', label: 'Are you self-employed?', type: 'select', options: ['Yes', 'No'] },
    ]
  },
  {
    title: 'Daily Life',
    fields: [
      {
        key: 'daysIndoors',
        label: 'How many days have you been staying indoors recently?',
        type: 'select',
        options: ['Go out Every day', '1-14 days', '15-30 days', '31-60 days', 'More than 2 months']
      },
      { key: 'changesHabits', label: 'Have your daily habits (sleep, eating, exercise) changed recently?', type: 'yesno' },
      { key: 'workInterest', label: 'Do you have interest in your work or studies?', type: 'yesno' },
      { key: 'socialWeakness', label: 'Do you feel socially weak or withdrawn?', type: 'yesno' },
    ]
  },
  {
    title: 'Mental Health',
    fields: [
      { key: 'growingStress', label: 'Is your stress level increasing over time?', type: 'yesno' },
      { key: 'copingStruggles', label: 'Do you struggle with coping with daily challenges?', type: 'yesno' },
      { key: 'mentalHealthHistory', label: 'Do you have a history of mental health issues?', type: 'yesno' },
      { key: 'familyHistory', label: 'Does your family have a history of mental health conditions?', type: 'select', options: ['Yes', 'No'] },
    ]
  },
  {
    title: 'Support & Treatment',
    fields: [
      { key: 'treatment', label: 'Are you currently receiving mental health treatment?', type: 'select', options: ['Yes', 'No'] },
      { key: 'mentalHealthInterview', label: 'Would you discuss mental health in a job/study interview?', type: 'yesno' },
      { key: 'careOptions', label: 'Are you aware of mental health care options available to you?', type: 'select', options: ['Yes', 'No', 'Not sure'] },
    ]
  }
]

const RISK_COLORS = {
  Low:      { bg: 'rgba(16,185,129,0.1)',  border: 'rgba(16,185,129,0.3)',  text: '#10b981', icon: '🟢' },
  Medium:   { bg: 'rgba(245,158,11,0.1)',  border: 'rgba(245,158,11,0.3)',  text: '#f59e0b', icon: '🟡' },
  High:     { bg: 'rgba(249,115,22,0.1)',  border: 'rgba(249,115,22,0.3)',  text: '#f97316', icon: '🟠' },
  Critical: { bg: 'rgba(239,68,68,0.1)',   border: 'rgba(239,68,68,0.3)',   text: '#ef4444', icon: '🔴' },
}

function YesNoMaybe({ value, onChange }) {
  return (
    <div style={{ display: 'flex', gap: '10px' }}>
      {['Yes', 'No', 'Maybe'].map(opt => (
        <button
          key={opt}
          type="button"
          onClick={() => onChange(opt)}
          style={{
            flex: 1, padding: '10px', borderRadius: '8px', border: '1px solid',
            borderColor: value === opt ? 'var(--teal)' : 'var(--border)',
            background: value === opt ? 'var(--teal-dim)' : 'var(--bg-secondary)',
            color: value === opt ? 'var(--teal)' : 'var(--text-secondary)',
            cursor: 'pointer', fontFamily: 'var(--font-sans)', fontSize: '14px',
            fontWeight: value === opt ? '600' : '400',
            transition: 'all 0.15s'
          }}
        >
          {opt}
        </button>
      ))}
    </div>
  )
}

export default function AssessmentPage() {
  const [step, setStep] = useState(0)
  const [form, setForm] = useState({
    gender: '', age: '', department: '', occupation: 'Student',
    selfEmployed: 'No', daysIndoors: '', changesHabits: '',
    workInterest: '', socialWeakness: '', growingStress: '',
    copingStruggles: '', mentalHealthHistory: '', familyHistory: 'No',
    treatment: 'No', mentalHealthInterview: '', careOptions: 'Not sure'
  })
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)

  const currentStep = STEPS[step]

  const isStepValid = () => {
    return currentStep.fields.every(f => form[f.key] !== '')
  }

  const handleChange = (key, value) => {
    setForm(p => ({ ...p, [key]: value }))
  }

  const handleSubmit = async () => {
    setLoading(true)
    try {
      const { data } = await axios.post('/api/assessment', {
        gender:                form.gender,
        occupation:            form.occupation,
        department:            form.department,
        age:                   parseInt(form.age),
        daysIndoors:           form.daysIndoors,
        growingStress:         form.growingStress,
        changesHabits:         form.changesHabits,
        mentalHealthHistory:   form.mentalHealthHistory,
        copingStruggles:       form.copingStruggles,
        workInterest:          form.workInterest,
        socialWeakness:        form.socialWeakness,
        familyHistory:         form.familyHistory,
        treatment:             form.treatment,
        selfEmployed:          form.selfEmployed,
        mentalHealthInterview: form.mentalHealthInterview,
        careOptions:           form.careOptions
      })
      setResult(data)
    } catch {
      toast.error('Submission failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  // Result screen
  if (result) {
    const colors = RISK_COLORS[result.riskLevel] || RISK_COLORS.Low
    return (
      <div style={{
        minHeight: '100vh', background: 'var(--bg-primary)', display: 'flex',
        alignItems: 'center', justifyContent: 'center', padding: '24px',
        backgroundImage: 'radial-gradient(ellipse at 30% 50%, rgba(0,212,180,0.04) 0%, transparent 60%)'
      }}>
        <div style={{ width: '100%', maxWidth: '560px' }}>
          {/* Header */}
          <div style={{ textAlign: 'center', marginBottom: '32px' }}>
            <div style={{ fontSize: '48px', marginBottom: '8px' }}>{colors.icon}</div>
            <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: '28px', marginBottom: '6px' }}>
              Assessment Complete
            </h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>
              Your reference code: <span style={{ fontFamily: 'monospace', color: 'var(--teal)', fontWeight: '600' }}>{result.patientCode}</span>
            </p>
          </div>

          {/* Risk result card */}
          <div className="card" style={{ background: colors.bg, borderColor: colors.border, textAlign: 'center', padding: '32px', marginBottom: '20px' }}>
            <div style={{ fontSize: '13px', color: 'var(--text-muted)', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: '8px' }}>
              Your Risk Level
            </div>
            <div style={{ fontSize: '48px', fontFamily: 'var(--font-serif)', color: colors.text, lineHeight: 1 }}>
              {result.riskLevel}
            </div>
            <div style={{ fontSize: '14px', color: 'var(--text-secondary)', marginTop: '6px' }}>
              Risk Score: {result.riskScore}/10
            </div>
            <p style={{ marginTop: '16px', fontSize: '14px', color: 'var(--text-primary)', lineHeight: '1.65', maxWidth: '420px', margin: '16px auto 0' }}>
              {result.message}
            </p>
          </div>

          {/* Recommendations */}
          <div className="card" style={{ marginBottom: '20px' }}>
            <h3 style={{ fontSize: '15px', fontWeight: '600', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <CheckCircle size={16} style={{ color: 'var(--teal)' }} /> Personalized Recommendations
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {result.recommendations.map((rec, i) => (
                <div key={i} style={{ display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
                  <div style={{ width: '20px', height: '20px', borderRadius: '50%', background: 'var(--teal-dim)', border: '1px solid rgba(0,212,180,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: '1px' }}>
                    <span style={{ fontSize: '10px', color: 'var(--teal)', fontWeight: '700' }}>{i + 1}</span>
                  </div>
                  <p style={{ fontSize: '14px', color: 'var(--text-secondary)', lineHeight: '1.55', margin: 0 }}>{rec}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Crisis info for high risk */}
          {(result.riskLevel === 'Critical' || result.riskLevel === 'High') && (
            <div className="card" style={{ background: 'var(--red-dim)', borderColor: 'rgba(239,68,68,0.3)', marginBottom: '20px' }}>
              <div style={{ display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
                <AlertTriangle size={18} style={{ color: 'var(--red)', flexShrink: 0, marginTop: '2px' }} />
                <div>
                  <div style={{ fontSize: '14px', fontWeight: '600', color: 'var(--red)', marginBottom: '4px' }}>Immediate Support Available</div>
                  <p style={{ fontSize: '13px', color: 'var(--text-secondary)', margin: 0, lineHeight: '1.55' }}>
                    Please reach out to your institution's mental health services or contact a professional counselor.
                    Your result has been securely recorded and a counselor may follow up with you.
                  </p>
                </div>
              </div>
            </div>
          )}

          <div style={{ textAlign: 'center' }}>
            <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
              Your responses are anonymous and securely stored. This assessment is not a clinical diagnosis.
            </p>
          </div>
        </div>
      </div>
    )
  }

  // Assessment form
  return (
    <div style={{
      minHeight: '100vh', background: 'var(--bg-primary)', display: 'flex',
      alignItems: 'center', justifyContent: 'center', padding: '24px',
      backgroundImage: 'radial-gradient(ellipse at 70% 30%, rgba(59,130,246,0.04) 0%, transparent 60%)'
    }}>
      <div style={{ width: '100%', maxWidth: '540px' }}>
        {/* Brand header */}
        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <div style={{
            width: '48px', height: '48px', background: 'var(--teal-dim)',
            border: '1px solid rgba(0,212,180,0.3)', borderRadius: '14px',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            margin: '0 auto 12px', color: 'var(--teal)'
          }}>
            <Brain size={24} />
          </div>
          <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: '26px', marginBottom: '4px' }}>MindGuard Assessment</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '13px' }}>
            Anonymous · Takes 2 minutes · No login required
          </p>
        </div>

        {/* Progress bar */}
        <div style={{ marginBottom: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
            {STEPS.map((s, i) => (
              <div key={i} style={{ fontSize: '11px', color: i <= step ? 'var(--teal)' : 'var(--text-muted)', fontWeight: i === step ? '600' : '400' }}>
                {s.title}
              </div>
            ))}
          </div>
          <div className="risk-bar" style={{ height: '4px' }}>
            <div className="risk-bar-fill" style={{ width: `${((step + 1) / STEPS.length) * 100}%`, background: 'var(--teal)', transition: 'width 0.4s ease' }} />
          </div>
        </div>

        {/* Step card */}
        <div className="card" style={{ padding: '28px', marginBottom: '16px' }}>
          <h2 style={{ fontSize: '17px', fontWeight: '600', marginBottom: '24px', color: 'var(--text-primary)' }}>
            Step {step + 1} of {STEPS.length} — {currentStep.title}
          </h2>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {currentStep.fields.map(field => (
              <div key={field.key} className="form-group">
                <label className="form-label" style={{ fontSize: '14px', lineHeight: '1.4', marginBottom: '8px' }}>
                  {field.label}
                </label>

                {field.type === 'yesno' && (
                  <YesNoMaybe
                    value={form[field.key]}
                    onChange={val => handleChange(field.key, val)}
                  />
                )}

                {field.type === 'select' && (
                  <select
                    className="form-input form-select"
                    value={form[field.key]}
                    onChange={e => handleChange(field.key, e.target.value)}
                  >
                    <option value="">Select an option...</option>
                    {field.options.map(o => <option key={o}>{o}</option>)}
                  </select>
                )}

                {field.type === 'number' && (
                  <input
                    type="number"
                    className="form-input"
                    placeholder={field.placeholder}
                    value={form[field.key]}
                    min="10" max="100"
                    onChange={e => handleChange(field.key, e.target.value)}
                  />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Navigation */}
        <div style={{ display: 'flex', gap: '12px', justifyContent: 'space-between' }}>
          <button
            className="btn btn-secondary"
            onClick={() => setStep(s => s - 1)}
            disabled={step === 0}
            style={{ visibility: step === 0 ? 'hidden' : 'visible' }}
          >
            <ChevronLeft size={16} /> Previous
          </button>

          {step < STEPS.length - 1 ? (
            <button
              className="btn btn-primary"
              onClick={() => setStep(s => s + 1)}
              disabled={!isStepValid()}
            >
              Next <ChevronRight size={16} />
            </button>
          ) : (
            <button
              className="btn btn-primary"
              onClick={handleSubmit}
              disabled={!isStepValid() || loading}
            >
              {loading
                ? <span className="spinner" style={{ width: '16px', height: '16px', borderWidth: '2px' }} />
                : <><CheckCircle size={16} /> Submit Assessment</>
              }
            </button>
          )}
        </div>

        <p style={{ textAlign: 'center', fontSize: '11px', color: 'var(--text-muted)', marginTop: '16px' }}>
          Your responses are anonymous and confidential. This is not a clinical diagnosis.
        </p>
      </div>
    </div>
  )
}
