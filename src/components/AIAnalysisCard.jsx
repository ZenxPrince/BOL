import AIBadge from './AIBadge';

export default function AIAnalysisCard({ title, children, className = '' }) {
  return (
    <div className={`overflow-hidden ${className}`}
      style={{
        background: 'rgba(124,110,255,0.06)',
        border: '1px solid rgba(124,110,255,0.25)',
        borderRadius: '16px',
        boxShadow: '0 4px 24px rgba(124,110,255,0.12), inset 0 1px 0 rgba(255,255,255,0.08)',
      }}>
      <div className="px-5 py-3.5 flex items-center justify-between"
        style={{ borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
        <span className="font-display font-bold text-sm" style={{ color: '#f0eeff' }}>{title}</span>
        <AIBadge />
      </div>
      <div className="px-5 py-4">{children}</div>
      <div className="px-5 pb-3.5 flex items-center gap-1.5" style={{ borderTop: '1px solid rgba(255,255,255,0.05)', marginTop: '0.25rem' }}>
        <span style={{ color: '#a78bfa', fontSize: '0.75rem' }}>⚡</span>
        <span className="text-xs font-body" style={{ color: 'rgba(240,238,255,0.25)' }}>Powered by BOL AI · Results are AI-generated suggestions</span>
      </div>
    </div>
  );
}
