import { CheckCircle, AlertCircle, Info } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function Toast() {
  const { toast } = useApp();
  if (!toast) return null;
  const cfg = {
    success: { icon: <CheckCircle size={15} />, color: 'var(--status-resolved)' },
    error:   { icon: <AlertCircle size={15} />, color: 'var(--status-rejected)' },
    info:    { icon: <Info size={15} />,         color: 'var(--status-progress)' },
  };
  const c = cfg[toast.type] || cfg.success;
  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[9999] toast">
      <div className="flex items-center gap-3 px-4 py-3 min-w-[240px]"
        style={{
          background: 'var(--surface-1)',
          border: `1px solid ${c.color}30`,
          borderRadius: 'var(--r-lg)',
          boxShadow: '0 8px 32px rgba(0,0,0,0.5)',
        }}>
        <span style={{ color: c.color, flexShrink: 0 }}>{c.icon}</span>
        <span className="text-sm" style={{ color: 'var(--text-1)', fontFamily: 'DM Sans, sans-serif' }}>{toast.message}</span>
      </div>
    </div>
  );
}
