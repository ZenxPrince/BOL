export default function AIBadge({ text = 'AI Powered' }) {
  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium"
      style={{
        background: 'rgba(124,110,255,0.12)',
        border: '1px solid rgba(124,110,255,0.3)',
        color: '#a78bfa',
      }}>
      ✦ {text}
    </span>
  );
}
