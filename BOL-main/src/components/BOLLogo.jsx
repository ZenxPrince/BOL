export default function BOLLogo({ size = 32, wordmark = false, className = '' }) {
  const s = size;
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`} style={{ lineHeight: 1 }}>
      <svg width={s} height={s} viewBox="0 0 48 48" fill="none"
        xmlns="http://www.w3.org/2000/svg" style={{ flexShrink: 0 }} aria-hidden="true">
        <defs>
          <linearGradient id="bol-bg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#1a1a1a" />
            <stop offset="100%" stopColor="#111111" />
          </linearGradient>
          <linearGradient id="bol-b" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#E8A050" />
            <stop offset="100%" stopColor="#C8873A" />
          </linearGradient>
        </defs>
        {/* Background */}
        <rect x="1" y="1" width="46" height="46" rx="12" fill="url(#bol-bg)" />
        <rect x="1" y="1" width="46" height="46" rx="12" fill="none"
          stroke="rgba(255,255,255,0.1)" strokeWidth="1" />
        {/* B mark — amber */}
        <rect x="13" y="11" width="4" height="26" rx="2" fill="url(#bol-b)" />
        <path d="M17 11 H25.5 C29.6 11 32.5 13.5 32.5 17.5 C32.5 21.5 29.6 24 25.5 24 H17 Z"
          fill="url(#bol-b)" fillOpacity="0.95" />
        <path d="M17 24 H26.5 C31.2 24 34 27 34 31.5 C34 36 31.2 37 26.5 37 H17 Z"
          fill="url(#bol-b)" />
      </svg>

      {wordmark && (
        <span style={{
          fontFamily: 'Syne, sans-serif',
          fontWeight: 800,
          fontSize: s * 0.52,
          letterSpacing: '-0.03em',
          color: '#f0ede6',
          lineHeight: 1,
        }}>
          BOL
        </span>
      )}
    </span>
  );
}
