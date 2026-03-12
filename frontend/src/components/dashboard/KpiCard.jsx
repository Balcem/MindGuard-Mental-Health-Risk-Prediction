export default function KpiCard({ title, value, subtitle, icon: Icon, color = 'teal', trend }) {
  const colors = {
    teal: { bg: 'var(--teal-dim)', border: 'rgba(0,212,180,0.2)', icon: 'var(--teal)' },
    blue: { bg: 'var(--blue-dim)', border: 'rgba(59,130,246,0.2)', icon: 'var(--blue)' },
    red: { bg: 'var(--red-dim)', border: 'rgba(239,68,68,0.2)', icon: 'var(--red)' },
    amber: { bg: 'rgba(245,158,11,0.1)', border: 'rgba(245,158,11,0.2)', icon: 'var(--amber)' },
    purple: { bg: 'rgba(139,92,246,0.1)', border: 'rgba(139,92,246,0.2)', icon: 'var(--purple)' },
  }
  const c = colors[color] || colors.teal

  return (
    <div className="card animate-in" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
        <div>
          <div style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: '500', letterSpacing: '0.04em', textTransform: 'uppercase', marginBottom: '8px' }}>{title}</div>
          <div style={{ fontSize: '32px', fontFamily: 'var(--font-serif)', color: 'var(--text-primary)', lineHeight: 1 }}>{value}</div>
          {subtitle && <div style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '6px' }}>{subtitle}</div>}
        </div>
        {Icon && (
          <div style={{ width: '40px', height: '40px', background: c.bg, border: `1px solid ${c.border}`, borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: c.icon, flexShrink: 0 }}>
            <Icon size={20} />
          </div>
        )}
      </div>
      {trend !== undefined && (
        <div style={{ fontSize: '12px', color: trend < 0 ? 'var(--green)' : 'var(--red)' }}>
          {trend < 0 ? '↓' : '↑'} {Math.abs(trend)}% from last month
        </div>
      )}
    </div>
  )
}
