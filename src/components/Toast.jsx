import { CheckCircle, AlertCircle, Info } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function Toast() {
  const { toast } = useApp();
  if (!toast) return null;

  const config = {
    success: { icon: <CheckCircle size={16} />, color: '#4ade80' },
    error:   { icon: <AlertCircle size={16} />, color: '#f87171' },
    info:    { icon: <Info size={16} />,         color: '#63b3ed' },
  };
  const c = config[toast.type] || config.success;

  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[9999] toast">
      <div className="flex items-center gap-3 px-5 py-3.5 min-w-[260px] max-w-sm"
        style={{
          background: 'rgba(14,14,26,0.95)',
          backdropFilter: 'blur(20px)',
          border: `1px solid ${c.color}30`,
          borderRadius: '16px',
          boxShadow: `0 8px 32px rgba(0,0,0,0.5), 0 0 0 1px rgba(255,255,255,0.06)`,
        }}>
        <span style={{ color: c.color, flexShrink: 0 }}>{c.icon}</span>
        <span className="text-sm font-body font-medium" style={{ color: '#f0eeff' }}>{toast.message}</span>
      </div>
    </div>
  );
}
