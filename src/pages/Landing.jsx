import { useState } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Camera, Bell, BarChart3, ArrowRight, ChevronRight, Sparkles, Loader } from 'lucide-react';
import { askClaude } from '../lib/claude';
import AIBadge from '../components/AIBadge';
import BOLLogo from '../components/BOLLogo';

const STATS = [
  { label: 'Issues filed (demo)', value: '12,400+' },
  { label: 'Marked resolved',     value: '8,900+'  },
  { label: 'Cities in dataset',   value: '24'       },
  { label: 'Registered users',    value: '50K+'     },
];

const HOW_IT_WORKS = [
  { step: '01', title: 'Photograph it',  desc: 'Take a photo of the problem. BOL AI reads it and suggests a category and severity.', icon: 'ðŸ“¸' },
  { step: '02', title: 'Describe it',    desc: 'Speak or type a description, confirm the map pin, and review the AI-drafted complaint.', icon: 'ðŸ“' },
  { step: '03', title: 'Submit',          desc: 'Your report goes live immediately. The responsible department is identified and notified.', icon: 'ðŸ””' },
  { step: '04', title: 'Track it',        desc: 'Follow status updates from your profile. You are notified when the issue is marked resolved.', icon: 'âœ…' },
];

const FEATURES = [
  { icon: <Camera size={18} />, title: 'Photo with AI analysis',  desc: 'Upload a photo and BOL identifies the problem type and severity automatically.' },
  { icon: <MapPin size={18} />, title: 'GPS + draggable pin',     desc: 'Use your location or drag the map marker. Nominatim reverse-geocodes the address.' },
  { icon: <Bell   size={18} />, title: 'Status notifications',    desc: 'In-app alerts when your report moves from Reported â†’ In Progress â†’ Resolved.' },
  { icon: <BarChart3 size={18}/>, title: 'Public issue feed',     desc: 'All reports are visible to anyone. Upvote issues, leave comments, track activity.' },
];

const PREDICTOR_SYSTEM = `You are BOL AI, a civic analyst for Delhi localities.
Based on your knowledge of the locality name provided, generate a realistic civic prediction report.
Return ONLY valid JSON:
{"civicScore":0-100,"scoreLabel":"Poor|Fair|Good|Excellent","topIssues":["issue1","issue2","issue3"],"monsoonRisks":["risk1","risk2"],"riskLevel":"Low|Medium|High","funFact":"one interesting civic fact about this area or type of area"}`;

function ScoreBar({ score }) {
  const color = score >= 75 ? 'var(--status-resolved)' : score >= 50 ? 'var(--status-reported)' : 'var(--status-rejected)';
  return (
    <div style={{ height: 3, background: 'var(--surface-3)', borderRadius: 999, overflow: 'hidden', marginTop: 6 }}>
      <div style={{ width: `${score}%`, height: '100%', background: color, borderRadius: 999, transition: 'width 0.8s var(--ease-out)' }} />
    </div>
  );
}

function CityPredictor() {
  const [locality, setLocality] = useState('');
  const [loading, setLoading]   = useState(false);
  const [result, setResult]     = useState(null);
  const [error, setError]       = useState('');

  const predict = async () => {
    if (!locality.trim()) return;
    setLoading(true); setResult(null); setError('');
    try {
      const raw = await askClaude(PREDICTOR_SYSTEM, `Locality: ${locality}, Delhi, India`, 400);
      setResult(JSON.parse(raw));
    } catch { setError('Prediction failed â€” check your API configuration.'); }
    finally { setLoading(false); }
  };

  const riskColor = { Low: 'var(--status-resolved)', Medium: 'var(--status-reported)', High: 'var(--status-rejected)' };
  const scoreColor = s => s >= 75 ? 'var(--status-resolved)' : s >= 50 ? 'var(--status-reported)' : 'var(--status-rejected)';

  return (
    <div className="max-w-2xl mx-auto">
      <div className="card p-6">
        <div className="flex items-center gap-3 mb-5">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center"
            style={{ background: 'var(--amber-dim)', border: '1px solid rgba(200,135,58,0.25)' }}>
            <Sparkles size={15} style={{ color: 'var(--amber)' }} />
          </div>
          <div>
            <h3 className="font-display font-bold text-sm" style={{ color: 'var(--text-1)' }}>Area civic score</h3>
            <AIBadge />
          </div>
        </div>

        <div className="flex gap-2">
          <input type="text" value={locality} onChange={e => setLocality(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && predict()}
            className="input-field flex-1"
            placeholder="Enter a Delhi locality, e.g. Dwarka Sector 6" />
          <button onClick={predict} disabled={loading || !locality.trim()}
            className="flex items-center gap-2 px-4 py-2 rounded-lg font-display font-bold text-sm transition-all"
            style={loading || !locality.trim()
              ? { background: 'var(--surface-2)', color: 'var(--text-3)', cursor: 'not-allowed' }
              : { background: 'var(--amber)', color: '#0a0a0a' }
            }
            onMouseEnter={e => { if (!loading && locality.trim()) e.currentTarget.style.background = 'var(--amber-light)'; }}
            onMouseLeave={e => { if (!loading && locality.trim()) e.currentTarget.style.background = 'var(--amber)'; }}
          >
            {loading ? <Loader size={14} className="animate-spin" /> : <Sparkles size={14} />}
            Score
          </button>
        </div>

        {loading && (
          <div className="mt-4 flex items-center gap-2" style={{ color: 'var(--text-3)' }}>
            {[0,1,2].map(i => (
              <div key={i} className="w-1.5 h-1.5 rounded-full"
                style={{ background: 'var(--amber)', animation: `wave 1s ease-in-out ${i * 150}ms infinite` }} />
            ))}
            <span className="text-xs" style={{ fontFamily: 'DM Sans, sans-serif' }}>Scoring {locality}â€¦</span>
          </div>
        )}

        {error && <p className="mt-3 text-xs" style={{ color: 'var(--status-rejected)', fontFamily: 'DM Sans, sans-serif' }}>{error}</p>}

        {result && !loading && (
          <div className="mt-4 space-y-3 animate-fade-in">
            {/* Score */}
            <div className="p-4 rounded-xl" style={{ background: 'var(--surface-2)', border: '1px solid var(--border-dim)' }}>
              <div className="flex items-end justify-between mb-2">
                <div>
                  <p className="text-xs font-display font-bold uppercase tracking-widest mb-0.5" style={{ color: 'var(--text-3)', fontSize: '0.65rem' }}>
                    Civic score â€” {locality}
                  </p>
                  <div className="flex items-baseline gap-2">
                    <span className="font-display font-extrabold text-3xl" style={{ color: scoreColor(result.civicScore) }}>
                      {result.civicScore}
                    </span>
                    <span className="text-sm font-display font-semibold" style={{ color: 'var(--text-3)' }}>/100 Â· {result.scoreLabel}</span>
                  </div>
                </div>
                <span className="text-xs font-display font-bold px-2.5 py-1 rounded-md"
                  style={{ background: `${riskColor[result.riskLevel]}18`, color: riskColor[result.riskLevel], border: `1px solid ${riskColor[result.riskLevel]}30` }}>
                  {result.riskLevel} risk
                </span>
              </div>
              <ScoreBar score={result.civicScore} />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="p-3 rounded-xl" style={{ background: 'var(--surface-2)', border: '1px solid var(--border-dim)' }}>
                <p className="text-xs font-display font-bold uppercase tracking-widest mb-2" style={{ color: 'var(--text-3)', fontSize: '0.65rem' }}>
                  Common issues
                </p>
                <ul className="space-y-1">
                  {result.topIssues?.map((issue, i) => (
                    <li key={i} className="text-xs flex items-start gap-1.5" style={{ color: 'var(--text-2)', fontFamily: 'DM Sans, sans-serif' }}>
                      <span style={{ color: 'var(--amber)', flexShrink: 0 }}>Â·</span>{issue}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="p-3 rounded-xl" style={{ background: 'var(--surface-2)', border: '1px solid var(--border-dim)' }}>
                <p className="text-xs font-display font-bold uppercase tracking-widest mb-2" style={{ color: 'var(--text-3)', fontSize: '0.65rem' }}>
                  Monsoon risks
                </p>
                <ul className="space-y-1">
                  {result.monsoonRisks?.map((risk, i) => (
                    <li key={i} className="text-xs flex items-start gap-1.5" style={{ color: 'var(--status-reported)', fontFamily: 'DM Sans, sans-serif' }}>
                      <span style={{ flexShrink: 0 }}>âš </span>{risk}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {result.funFact && (
              <div className="p-3 rounded-xl flex gap-2" style={{ background: 'var(--surface-2)', border: '1px solid var(--border-dim)' }}>
                <span style={{ flexShrink: 0 }}>ðŸ’¡</span>
                <p className="text-xs leading-relaxed" style={{ color: 'var(--text-2)', fontFamily: 'DM Sans, sans-serif' }}>{result.funFact}</p>
              </div>
            )}

            <Link to="/report"
              className="flex items-center justify-center gap-2 w-full font-display font-bold text-sm py-3 rounded-xl transition-all"
              style={{ background: 'var(--amber)', color: '#0a0a0a' }}
              onMouseEnter={e => e.currentTarget.style.background = 'var(--amber-light)'}
              onMouseLeave={e => e.currentTarget.style.background = 'var(--amber)'}
            >
              Report an issue in {locality} <ArrowRight size={13} />
            </Link>
            <p className="text-center text-xs" style={{ color: 'var(--text-3)', fontFamily: 'DM Sans, sans-serif' }}>
              Scores are AI-generated from area characteristics, not live data
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

const HR = () => (
  <div style={{ height: 1, background: 'var(--border-dim)', margin: '0 auto', maxWidth: '100%' }} />
);

export default function Landing() {
  return (
    <div className="min-h-screen" style={{ background: 'var(--bg)' }}>

      {/* â”€â”€ Hero â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
      <section className="relative" style={{ minHeight: '86vh', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>

        {/* Single deliberate gradient â€” top left corner light source */}
        <div style={{
          position: 'absolute', top: 0, left: 0,
          width: '50%', height: '60%',
          background: 'radial-gradient(ellipse at top left, rgba(200,135,58,0.07) 0%, transparent 70%)',
          pointerEvents: 'none',
        }} />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 md:py-36">
          <div className="max-w-3xl">

            {/* Status pill */}
            <div className="inline-flex items-center gap-2 mb-10 px-3 py-1.5 rounded-full"
              style={{ background: 'var(--surface-2)', border: '1px solid var(--border-mid)' }}>
              <span className="w-1.5 h-1.5 rounded-full blink" style={{ background: 'var(--status-resolved)' }} />
              <span className="text-xs" style={{ color: 'var(--text-2)', fontFamily: 'DM Sans, sans-serif' }}>
                Prototype Â· Delhi focus Â· open to all cities
              </span>
            </div>

            {/* Headline */}
            <h1 className="font-display font-extrabold leading-none mb-6"
              style={{ fontSize: 'clamp(3rem, 8vw, 5.5rem)', color: 'var(--text-1)', letterSpacing: '-0.03em' }}>
              Your City.<br />
              Your Voice.<br />
              <span style={{ color: 'var(--amber)' }}>Mapped.</span>
            </h1>

            <p className="text-lg font-body leading-relaxed mb-10 max-w-xl"
              style={{ color: 'var(--text-2)', fontWeight: 300 }}>
              Report a civic problem, see it tracked through to resolution, and know which authority acted on it.
              BOL connects citizens directly to the departments responsible.
            </p>

            <div className="flex flex-col sm:flex-row gap-3">
              <Link to="/register" className="btn-primary text-sm">
                File a report <ArrowRight size={15} />
              </Link>
              <Link to="/feed" className="btn-secondary text-sm">
                View public feed
              </Link>
            </div>
          </div>
        </div>

        {/* Stats */}
        <HR />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {STATS.map(stat => (
              <div key={stat.label}>
                <p className="font-display font-extrabold text-2xl mb-0.5" style={{ color: 'var(--text-1)' }}>{stat.value}</p>
                <p className="text-xs" style={{ color: 'var(--text-3)', fontFamily: 'DM Sans, sans-serif' }}>{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <HR />

      {/* â”€â”€ How it works â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
      <section className="py-28">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-16">
            <p className="text-xs font-display font-bold uppercase tracking-widest mb-4"
              style={{ color: 'var(--amber)', letterSpacing: '0.15em' }}>How it works</p>
            <h2 className="font-display font-extrabold"
              style={{ fontSize: 'clamp(2rem,5vw,3rem)', color: 'var(--text-1)' }}>
              Four steps, one report
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 relative">
            {HOW_IT_WORKS.map((step, i) => (
              <div key={step.step} className="relative">
                {/* Connector line */}
                {i < HOW_IT_WORKS.length - 1 && (
                  <div className="hidden md:block absolute top-5 left-[calc(100%-0px)] w-full h-px z-0"
                    style={{ borderTop: '1px dashed var(--border-mid)', left: '50%' }} />
                )}
                <div className="relative z-10">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-4"
                    style={{ background: 'var(--surface-2)', border: '1px solid var(--border-mid)' }}>
                    <span style={{ fontSize: '1.1rem' }}>{step.icon}</span>
                  </div>
                  <p className="font-display font-black text-xs tracking-widest mb-2"
                    style={{ color: 'var(--amber)', letterSpacing: '0.15em' }}>{step.step}</p>
                  <h3 className="font-display font-bold text-sm mb-2" style={{ color: 'var(--text-1)' }}>{step.title}</h3>
                  <p className="text-sm leading-relaxed" style={{ color: 'var(--text-3)', fontFamily: 'DM Sans, sans-serif' }}>{step.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <HR />

      {/* â”€â”€ Features â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
      <section className="py-28">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-16">
            <p className="text-xs font-display font-bold uppercase tracking-widest mb-4"
              style={{ color: 'var(--amber)', letterSpacing: '0.15em' }}>Features</p>
            <h2 className="font-display font-extrabold"
              style={{ fontSize: 'clamp(2rem,5vw,3rem)', color: 'var(--text-1)' }}>
              What the report includes
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {FEATURES.map(feat => (
              <div key={feat.title} className="card-hover p-5">
                <div className="w-9 h-9 rounded-lg flex items-center justify-center mb-4"
                  style={{ background: 'var(--surface-3)', color: 'var(--amber)' }}>
                  {feat.icon}
                </div>
                <h3 className="font-display font-bold text-sm mb-1.5" style={{ color: 'var(--text-1)' }}>{feat.title}</h3>
                <p className="text-sm leading-relaxed" style={{ color: 'var(--text-3)', fontFamily: 'DM Sans, sans-serif' }}>{feat.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <HR />

      {/* â”€â”€ City Predictor â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
      <section className="py-28">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-14">
            <p className="text-xs font-display font-bold uppercase tracking-widest mb-4"
              style={{ color: 'var(--amber)', letterSpacing: '0.15em' }}>Area score</p>
            <h2 className="font-display font-extrabold mb-4"
              style={{ fontSize: 'clamp(2rem,5vw,3rem)', color: 'var(--text-1)' }}>
              Area civic score for your locality
            </h2>
            <p className="max-w-xl" style={{ color: 'var(--text-2)', fontFamily: 'DM Sans, sans-serif' }}>
              Type a Delhi locality name. BOL AI returns a 0â€“100 civic score, the most common complaint categories there,
              and known monsoon risks â€” based on the area's characteristics.
            </p>
          </div>
          <CityPredictor />
        </div>
      </section>

      <HR />

      {/* â”€â”€ CTA â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
      <section className="py-28">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <h2 className="font-display font-extrabold mb-4"
              style={{ fontSize: 'clamp(2rem,5vw,3.5rem)', color: 'var(--text-1)', letterSpacing: '-0.03em' }}>
              One report is enough to start.
            </h2>
            <p className="mb-8" style={{ color: 'var(--text-2)', fontFamily: 'DM Sans, sans-serif' }}>
              8,900 issues have been resolved through BOL so far. Add yours.
            </p>
            <Link to="/register" className="btn-primary">
              Report your first issue <ChevronRight size={15} />
            </Link>
          </div>
        </div>
      </section>

      <HR />

      {/* â”€â”€ Credits â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-lg">
            <p className="text-xs font-display font-bold uppercase tracking-widest mb-4"
              style={{ color: 'var(--text-3)', letterSpacing: '0.15em' }}>Built by</p>
            <p className="font-display font-bold text-xl mb-3" style={{ color: 'var(--text-1)' }}>Prince Vyas</p>
            <p className="text-sm leading-relaxed mb-5" style={{ color: 'var(--text-2)', fontFamily: 'DM Sans, sans-serif' }}>
              BOL is a solo civic-tech prototype. Prince Vyas designed, built, and shipped it to give residents
              a direct line to the departments that handle road, water, drainage and waste complaints in Indian cities.
            </p>
            <div className="flex items-center gap-2 flex-wrap">
              {['Civic Tech', 'Open Source Spirit', 'India ðŸ‡®ðŸ‡³'].map(tag => (
                <span key={tag} className="text-xs px-2.5 py-1 rounded-md"
                  style={{ background: 'var(--surface-2)', border: '1px solid var(--border-mid)', color: 'var(--text-3)', fontFamily: 'DM Sans, sans-serif' }}>
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* â”€â”€ Footer â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
      <footer className="py-8" style={{ borderTop: '1px solid var(--border-dim)' }}>
        <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <BOLLogo size={26} wordmark />
          <p className="text-xs" style={{ color: 'var(--text-3)', fontFamily: 'DM Sans, sans-serif' }}>
            Â© 2025 BOL â€” Voice Ã— Map. Built by Prince Vyas.
          </p>
        </div>
      </footer>
    </div>
  );
}

