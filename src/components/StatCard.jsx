export default function StatCard({ label, value, icon, color, change }) {
  return (
    <div className="card p-5 flex items-center gap-4">
      <div className="w-11 h-11 rounded-xl flex items-center justify-center text-xl flex-shrink-0"
        style={{ background: 'var(--surface-2)', border: '1px solid var(--border-dim)' }}>
        {icon}
      </div>
      <div>
        <p className="text-2xl font-display font-extrabold" style={{ color: 'var(--text-1)' }}>{value}</p>
        <p className="text-xs" style={{ color: 'var(--text-2)', fontFamily: 'DM Sans, sans-serif' }}>{label}</p>
        {change !== undefined && (
          <p className="text-xs font-semibold mt-0.5"
            style={{ color: change >= 0 ? 'var(--status-resolved)' : 'var(--status-rejected)' }}>
            {change >= 0 ? '↑' : '↓'} {Math.abs(change)}%
          </p>
        )}
      </div>
    </div>
  );
}
