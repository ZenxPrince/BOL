import AIBadge from './AIBadge';

export default function AIAnalysisCard({ title, children, className = '' }) {
  return (
    <div className={`overflow-hidden ${className}`}
      style={{
        background: 'var(--surface-1)',
        border: '1px solid rgba(200,135,58,0.2)',
        borderRadius: 'var(--r-xl)',
      }}>
      <div className="px-5 py-3.5 flex items-center justify-between"
        style={{ borderBottom: '1px solid var(--border-dim)' }}>
        <span className="font-display font-bold text-sm" style={{ color: 'var(--text-1)' }}>{title}</span>
        <AIBadge />
      </div>
      <div className="px-5 py-4">{children}</div>
      <div className="px-5 pb-3.5 flex items-center gap-1.5"
        style={{ borderTop: '1px solid var(--border-dim)', marginTop: '0.25rem' }}>
        <span style={{ color: 'var(--amber)', fontSize: '0.7rem' }}>◆</span>
        <span className="text-xs" style={{ color: 'var(--text-3)', fontFamily: 'DM Sans, sans-serif' }}>
          BOL AI · AI-generated suggestions
        </span>
      </div>
    </div>
  );
}
