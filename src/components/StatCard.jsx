export default function StatCard({ label, value, icon, color = '#7C6EFF', change }) {
  return (
    <div className="card p-5 flex items-center gap-4">
      <div className="w-12 h-12 rounded-2xl flex items-center justify-center text-xl flex-shrink-0"
        style={{ background: color + '1a', border: `1px solid ${color}30` }}>
        {icon}
      </div>
      <div>
        <p className="text-2xl font-display font-extrabold" style={{ color: '#f0eeff' }}>{value}</p>
        <p className="text-sm font-body" style={{ color: 'rgba(240,238,255,0.45)' }}>{label}</p>
        {change !== undefined && (
          <p className={`text-xs font-semibold mt-0.5`}
            style={{ color: change >= 0 ? '#4ade80' : '#f87171' }}>
            {change >= 0 ? '↑' : '↓'} {Math.abs(change)}% this week
          </p>
        )}
      </div>
    </div>
  );
}
