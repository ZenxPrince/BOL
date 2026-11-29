/**
 * BOL — Voice × Map
 * Logo component: the lettermark "B" inscribed in a rounded hexagon-ish shape,
 * with a subtle violet-to-indigo gradient and inner glow.
 * Usage: <BOLLogo size={32} /> or <BOLLogo size={32} wordmark />
 */
export default function BOLLogo({ size = 32, wordmark = false, className = '' }) {
  const s = size;
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`} style={{ lineHeight: 1 }}>
      {/* Mark */}
      <svg
        width={s}
        height={s}
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        style={{ flexShrink: 0 }}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="bol-g1" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%"   stopColor="#8B7FFF" />
            <stop offset="100%" stopColor="#C084FC" />
          </linearGradient>
          <linearGradient id="bol-g2" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%"   stopColor="rgba(255,255,255,0.22)" />
            <stop offset="100%" stopColor="rgba(255,255,255,0)" />
          </linearGradient>
          <filter id="bol-glow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="2.5" result="blur"/>
            <feComposite in="SourceGraphic" in2="blur" operator="over"/>
          </filter>
        </defs>

        {/* Background shape — squircle-ish rect */}
        <rect x="2" y="2" width="44" height="44" rx="13" fill="url(#bol-g1)" />

        {/* Inner shine */}
        <rect x="2" y="2" width="44" height="22" rx="13"
          fill="url(#bol-g2)" style={{ mixBlendMode: 'overlay' }} />

        {/* Border ring */}
        <rect x="2" y="2" width="44" height="44" rx="13"
          fill="none" stroke="rgba(255,255,255,0.25)" strokeWidth="1" />

        {/* The B lettermark — custom drawn for legibility */}
        {/* Left stem */}
        <rect x="13" y="11" width="4.5" height="26" rx="2.25" fill="white" />
        {/* Top bowl */}
        <path
          d="M17.5 11 H26 C30.4 11 33.5 13.6 33.5 17.5 C33.5 21.4 30.4 24 26 24 H17.5 Z"
          fill="white"
          fillOpacity="0.95"
        />
        {/* Bottom bowl — slightly wider for classic B proportion */}
        <path
          d="M17.5 24 H27 C31.9 24 35 26.9 35 31.5 C35 36.1 31.9 37 27 37 H17.5 Z"
          fill="white"
        />
      </svg>

      {/* Wordmark */}
      {wordmark && (
        <span
          style={{
            fontFamily: 'Syne, sans-serif',
            fontWeight: 800,
            fontSize: s * 0.56,
            letterSpacing: '-0.01em',
            background: 'linear-gradient(135deg, #f0eeff 30%, #c084fc 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
            lineHeight: 1,
          }}
        >
          BOL
        </span>
      )}
    </span>
  );
}
