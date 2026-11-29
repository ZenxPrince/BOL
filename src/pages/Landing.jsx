import { useState } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Camera, Bell, BarChart3, ArrowRight, ChevronRight, Sparkles, Loader } from 'lucide-react';
import { askClaude } from '../lib/claude';
import AIBadge from '../components/AIBadge';
import BOLLogo from '../components/BOLLogo';

const STATS = [
  { label: 'Issues Reported', value: '12,400+' },
  { label: 'Resolved',        value: '8,900+'  },
  { label: 'Active Cities',   value: '24'       },
  { label: 'Citizens',        value: '50K+'     },
];

const HOW_IT_WORKS = [
  { step: '01', title: 'Spot an Issue', desc: 'See a civic problem? Take a photo and note the location.', icon: '📸' },
  { step: '02', title: 'Report It',     desc: 'Fill in details, select category, and pin it on the map.',   icon: '📍' },
  { step: '03', title: 'We Track It',   desc: 'Authorities get notified and update status in real time.',   icon: '🔔' },
  { step: '04', title: 'Problem Solved',desc: 'Get notified when your issue is marked resolved!',           icon: '✅' },
];

const FEATURES = [
  { icon: <Camera size={20} />, title: 'Photo Evidence',      desc: 'Attach images directly from your device for clearer reports.', color: '#7C6EFF' },
  { icon: <MapPin size={20} />, title: 'Location Pinning',    desc: 'Tag the exact location with our integrated map tool.',          color: '#c084fc' },
  { icon: <Bell   size={20} />, title: 'Live Notifications',  desc: 'Get real-time updates when your issue status changes.',         color: '#63b3ed' },
  { icon: <BarChart3 size={20} />, title: 'Transparent Tracking', desc: 'Follow every step from reported → in-progress → resolved.', color: '#4ade80' },
];

const PREDICTOR_SYSTEM = `You are BOL AI, a civic analyst for Delhi localities.
Based on your knowledge of the locality name provided, generate a realistic civic prediction report.
Return ONLY valid JSON:
{"civicScore":0-100,"scoreLabel":"Poor|Fair|Good|Excellent","topIssues":["issue1","issue2","issue3"],"monsoonRisks":["risk1","risk2"],"riskLevel":"Low|Medium|High","funFact":"one interesting civic fact about this area or type of area"}`;

function CityPredictor() {
  const [locality, setLocality] = useState('');
  const [loading, setLoading] = useState(false);
  const [prediction, setPrediction] = useState(null);
  const [error, setError] = useState('');

  const predict = async () => {
    if (!locality.trim()) return;
    setLoading(true); setPrediction(null); setError('');
    try {
      const raw = await askClaude(PREDICTOR_SYSTEM, `Locality: ${locality}, Delhi, India`, 400);
      setPrediction(JSON.parse(raw));
    } catch { setError('Prediction failed. Check your API key.'); }
    finally { setLoading(false); }
  };

  const riskColor  = { Low: '#4ade80', Medium: '#fbbf24', High: '#f87171' };
  const scoreColor = (s) => s >= 75 ? '#4ade80' : s >= 50 ? '#fbbf24' : '#f87171';

  return (
    <div className="max-w-2xl mx-auto">
      <div className="card p-7" style={{ boxShadow: '0 8px 48px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,255,255,0.12)' }}>
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center"
            style={{ background: 'rgba(124,110,255,0.15)', border: '1px solid rgba(124,110,255,0.3)' }}>
            <Sparkles size={18} style={{ color: '#a78bfa' }} />
          </div>
          <div>
            <h3 className="font-display font-bold text-lg" style={{ color: '#f0eeff' }}>AI City Predictor</h3>
            <AIBadge text="Powered by BOL AI" />
          </div>
        </div>

        <div className="flex gap-3">
          <input type="text" value={locality} onChange={e => setLocality(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && predict()}
            className="input-field flex-1"
            placeholder="Enter your locality (e.g. Dwarka Sector 6, Lajpat Nagar)" />
          <button onClick={predict} disabled={loading || !locality.trim()}
            className="flex items-center gap-2 px-5 py-3 rounded-xl font-display font-bold text-sm transition-all"
            style={loading || !locality.trim()
              ? { background: 'rgba(255,255,255,0.05)', color: 'rgba(240,238,255,0.25)', cursor: 'not-allowed' }
              : { background: 'linear-gradient(135deg,#7C6EFF,#9d6fdf)', color: '#fff', boxShadow: '0 4px 20px rgba(124,110,255,0.4)' }
            }>
            {loading ? <Loader size={15} className="animate-spin" /> : <Sparkles size={15} />}
            Predict
          </button>
        </div>

        {loading && (
          <div className="mt-5 flex items-center gap-2 justify-center py-4" style={{ color: '#a78bfa' }}>
            {[0,150,300].map(d => (
              <div key={d} className="w-2 h-2 rounded-full animate-bounce"
                style={{ background: '#a78bfa', animationDelay: `${d}ms` }} />
            ))}
            <span className="text-sm font-body ml-1">BOL AI is thinking…</span>
          </div>
        )}

        {error && <p className="mt-3 text-sm text-center font-body" style={{ color: '#f87171' }}>{error}</p>}

        {prediction && !loading && (
          <div className="mt-5 space-y-4 animate-fade-in">
            <div className="flex items-center gap-4 p-4 rounded-2xl"
              style={{ background: 'rgba(14,14,26,0.8)', border: '1px solid rgba(255,255,255,0.08)' }}>
              <div className="text-center">
                <div className="font-display font-extrabold text-4xl" style={{ color: scoreColor(prediction.civicScore) }}>{prediction.civicScore}</div>
                <div className="text-xs font-body" style={{ color: 'rgba(240,238,255,0.3)' }}>/100</div>
              </div>
              <div className="flex-1">
                <p className="font-display font-bold" style={{ color: '#f0eeff' }}>{locality} Civic Score</p>
                <p className="font-display font-semibold text-sm" style={{ color: scoreColor(prediction.civicScore) }}>{prediction.scoreLabel}</p>
                <div className="mt-2 h-1.5 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.08)' }}>
                  <div className="h-full rounded-full transition-all duration-700"
                    style={{ width: `${prediction.civicScore}%`, background: scoreColor(prediction.civicScore) }} />
                </div>
              </div>
              <div className="text-right">
                <div className="text-xs font-body mb-1" style={{ color: 'rgba(240,238,255,0.35)' }}>Risk</div>
                <span className="font-display font-bold text-sm px-2.5 py-1 rounded-lg"
                  style={{ background: `${riskColor[prediction.riskLevel]}1a`, color: riskColor[prediction.riskLevel], border: `1px solid ${riskColor[prediction.riskLevel]}40` }}>
                  {prediction.riskLevel}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl p-4" style={{ background: 'rgba(124,110,255,0.07)', border: '1px solid rgba(124,110,255,0.15)' }}>
                <p className="text-xs font-display font-bold uppercase tracking-wider mb-2" style={{ color: 'rgba(167,139,250,0.7)' }}>Top Issues</p>
                <ul className="space-y-1">
                  {prediction.topIssues?.map((issue, i) => (
                    <li key={i} className="text-xs font-body flex items-start gap-1.5" style={{ color: 'rgba(240,238,255,0.6)' }}>
                      <span style={{ color: '#a78bfa', fontWeight: 700, marginTop: '0.1rem' }}>·</span>{issue}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="rounded-xl p-4" style={{ background: 'rgba(251,191,36,0.07)', border: '1px solid rgba(251,191,36,0.2)' }}>
                <p className="text-xs font-display font-bold uppercase tracking-wider mb-2" style={{ color: 'rgba(251,191,36,0.7)' }}>🌧 Monsoon Risks</p>
                <ul className="space-y-1">
                  {prediction.monsoonRisks?.map((risk, i) => (
                    <li key={i} className="text-xs font-body flex items-start gap-1.5" style={{ color: 'rgba(251,191,36,0.75)' }}>
                      <span style={{ fontWeight: 700, marginTop: '0.1rem' }}>⚠</span>{risk}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {prediction.funFact && (
              <div className="rounded-xl p-3 flex items-start gap-2"
                style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
                <span className="text-lg flex-shrink-0">💡</span>
                <p className="text-xs font-body leading-relaxed" style={{ color: 'rgba(240,238,255,0.55)' }}>{prediction.funFact}</p>
              </div>
            )}

            <Link to="/report"
              className="flex items-center justify-center gap-2 w-full font-display font-bold text-sm py-3 rounded-xl transition-all"
              style={{ background: 'linear-gradient(135deg,#7C6EFF,#9d6fdf)', color: '#fff', boxShadow: '0 4px 20px rgba(124,110,255,0.35)' }}>
              🚨 Be the first to report in {locality} <ArrowRight size={14} />
            </Link>
            <p className="text-center font-body" style={{ fontSize: '0.65rem', color: 'rgba(240,238,255,0.25)' }}>
              ⚡ Powered by BOL AI · Predictions are AI-generated estimates
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

/* ── Divider gradient ─── */
const Divider = () => (
  <div style={{ height: 1, background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.08) 20%, rgba(124,110,255,0.2) 50%, rgba(255,255,255,0.08) 80%, transparent)' }} />
);

export default function Landing() {
  return (
    <div className="min-h-screen" style={{ background: '#07070f' }}>

      {/* ── Hero ─────────────────────────────────────────────── */}
      <section className="relative overflow-hidden" style={{ minHeight: '88vh', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
        {/* Ambient glows */}
        <div style={{ position: 'absolute', top: '-15%', left: '-10%', width: '70%', height: '70%',
          background: 'radial-gradient(ellipse, rgba(124,110,255,0.22) 0%, transparent 65%)', pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', bottom: '-20%', right: '-5%', width: '55%', height: '60%',
          background: 'radial-gradient(ellipse, rgba(192,132,252,0.14) 0%, transparent 60%)', pointerEvents: 'none' }} />

        {/* Grid overlay */}
        <div style={{
          position: 'absolute', inset: 0, pointerEvents: 'none', opacity: 0.04,
          backgroundImage: `linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)`,
          backgroundSize: '64px 64px',
        }} />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-28 md:py-36">
          <div className="max-w-3xl">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 mb-10 px-4 py-2 rounded-full"
              style={{ background: 'rgba(124,110,255,0.1)', border: '1px solid rgba(124,110,255,0.25)', backdropFilter: 'blur(12px)' }}>
              <span className="w-2 h-2 rounded-full animate-pulse" style={{ background: '#4ade80' }} />
              <span className="text-sm font-body" style={{ color: 'rgba(240,238,255,0.65)' }}>Active in 24 cities across India</span>
            </div>

            {/* Headline */}
            <h1 className="font-display font-extrabold leading-tight mb-6"
              style={{ fontSize: 'clamp(2.75rem, 7vw, 5rem)', color: '#f0eeff', letterSpacing: '-0.02em' }}>
              Your City.<br />
              <span style={{ background: 'linear-gradient(135deg, #a78bfa 0%, #c084fc 60%, #818cf8 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
                Your Voice.
              </span><br />
              Mapped.
            </h1>

            <p className="text-lg md:text-xl font-body font-light leading-relaxed mb-10 max-w-xl"
              style={{ color: 'rgba(240,238,255,0.5)' }}>
              BOL bridges citizens and local authorities. Report civic issues, track resolutions, and make your neighbourhood better — one report at a time.
            </p>

            <div className="flex flex-col sm:flex-row gap-4">
              <Link to="/register" className="btn-primary text-base">
                Start Reporting <ArrowRight size={17} />
              </Link>
              <Link to="/feed" className="btn-secondary text-base">
                View Public Feed
              </Link>
            </div>
          </div>
        </div>

        {/* Stats bar */}
        <Divider />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {STATS.map(stat => (
              <div key={stat.label} className="text-center">
                <div className="font-display font-extrabold text-3xl mb-1"
                  style={{ background: 'linear-gradient(135deg,#f0eeff,#a78bfa)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
                  {stat.value}
                </div>
                <div className="text-sm font-body" style={{ color: 'rgba(240,238,255,0.35)' }}>{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Divider />

      {/* ── How it works ─────────────────────────────────────── */}
      <section className="py-28">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-20">
            <span className="text-xs font-display font-bold uppercase tracking-widest px-3 py-1 rounded-full"
              style={{ color: '#a78bfa', background: 'rgba(124,110,255,0.1)', border: '1px solid rgba(124,110,255,0.2)', letterSpacing: '0.15em' }}>
              How it works
            </span>
            <h2 className="font-display font-extrabold mt-5" style={{ fontSize: 'clamp(2rem,5vw,3rem)', color: '#f0eeff', letterSpacing: '-0.02em' }}>
              Simple as 1-2-3
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 relative">
            {HOW_IT_WORKS.map((step, i) => (
              <div key={step.step} className="relative text-center group">
                {i < HOW_IT_WORKS.length - 1 && (
                  <div className="hidden md:block absolute top-8 left-[62%] w-full h-px z-0"
                    style={{ borderTop: '1px dashed rgba(124,110,255,0.2)' }} />
                )}
                <div className="relative z-10 w-16 h-16 rounded-2xl flex items-center justify-center text-3xl mx-auto mb-5 transition-all group-hover:-translate-y-1"
                  style={{ background: 'rgba(124,110,255,0.08)', border: '1px solid rgba(124,110,255,0.2)', boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.08)' }}>
                  {step.icon}
                </div>
                <div className="font-display font-extrabold text-xs tracking-widest mb-2" style={{ color: '#7C6EFF', letterSpacing: '0.15em' }}>{step.step}</div>
                <h3 className="font-display font-bold text-base mb-2" style={{ color: '#f0eeff' }}>{step.title}</h3>
                <p className="text-sm font-body leading-relaxed" style={{ color: 'rgba(240,238,255,0.4)' }}>{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Divider />

      {/* ── Features ─────────────────────────────────────────── */}
      <section className="py-28">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-20">
            <span className="text-xs font-display font-bold uppercase tracking-widest px-3 py-1 rounded-full"
              style={{ color: '#a78bfa', background: 'rgba(124,110,255,0.1)', border: '1px solid rgba(124,110,255,0.2)', letterSpacing: '0.15em' }}>
              Features
            </span>
            <h2 className="font-display font-extrabold mt-5" style={{ fontSize: 'clamp(2rem,5vw,3rem)', color: '#f0eeff', letterSpacing: '-0.02em' }}>
              Built for Citizens
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {FEATURES.map(feat => (
              <div key={feat.title} className="card-hover p-6 group">
                <div className="w-11 h-11 rounded-2xl flex items-center justify-center mb-5 transition-transform group-hover:scale-110"
                  style={{ background: feat.color + '1a', border: `1px solid ${feat.color}30` }}>
                  <span style={{ color: feat.color }}>{feat.icon}</span>
                </div>
                <h3 className="font-display font-bold text-sm mb-2" style={{ color: '#f0eeff' }}>{feat.title}</h3>
                <p className="text-sm font-body leading-relaxed" style={{ color: 'rgba(240,238,255,0.4)' }}>{feat.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Divider />

      {/* ── City Predictor ────────────────────────────────────── */}
      <section className="py-28 relative overflow-hidden">
        <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%,-50%)', width: '80%', height: '80%',
          background: 'radial-gradient(ellipse, rgba(124,110,255,0.09) 0%, transparent 65%)', pointerEvents: 'none' }} />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <span className="text-xs font-display font-bold uppercase tracking-widest px-3 py-1 rounded-full"
              style={{ color: '#c084fc', background: 'rgba(192,132,252,0.08)', border: '1px solid rgba(192,132,252,0.2)', letterSpacing: '0.15em' }}>
              AI Prediction Engine
            </span>
            <h2 className="font-display font-extrabold mt-5" style={{ fontSize: 'clamp(2rem,5vw,3rem)', color: '#f0eeff', letterSpacing: '-0.02em' }}>
              What's Happening in <span style={{ color: '#a78bfa' }}>Your Area?</span>
            </h2>
            <p className="font-body mt-4 max-w-xl mx-auto" style={{ color: 'rgba(240,238,255,0.4)' }}>
              Enter your locality and BOL AI predicts civic issues, seasonal risks, and your area's health score.
            </p>
          </div>
          <CityPredictor />
        </div>
      </section>

      <Divider />

      {/* ── CTA ──────────────────────────────────────────────── */}
      <section className="py-28 relative overflow-hidden">
        <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none',
          background: 'radial-gradient(ellipse 60% 60% at 50% 50%, rgba(124,110,255,0.12) 0%, transparent 70%)' }} />
        <div className="relative max-w-3xl mx-auto text-center px-4">
          <h2 className="font-display font-extrabold mb-6"
            style={{ fontSize: 'clamp(2rem,5vw,3.25rem)', color: '#f0eeff', letterSpacing: '-0.02em' }}>
            Ready to Make a <span style={{ color: '#a78bfa' }}>Difference?</span>
          </h2>
          <p className="font-body text-lg mb-10" style={{ color: 'rgba(240,238,255,0.4)' }}>
            Join thousands of citizens already improving their communities.
          </p>
          <Link to="/register" className="btn-primary text-base">
            Get Started Free <ChevronRight size={17} />
          </Link>
        </div>
      </section>

      <Divider />

      {/* ── Credits ──────────────────────────────────────────── */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mx-auto text-center">
            <div className="card p-8"
              style={{ background: 'rgba(124,110,255,0.05)', borderColor: 'rgba(124,110,255,0.2)' }}>
              <div className="w-14 h-14 mx-auto mb-5 rounded-2xl flex items-center justify-center"
                style={{ background: 'linear-gradient(135deg, rgba(124,110,255,0.2), rgba(192,132,252,0.2))', border: '1px solid rgba(124,110,255,0.3)' }}>
                <span style={{ fontSize: '1.5rem' }}>⚡</span>
              </div>
              <p className="text-xs font-display font-bold uppercase tracking-widest mb-4" style={{ color: 'rgba(167,139,250,0.6)', letterSpacing: '0.15em' }}>
                Independently Built
              </p>
              <p className="font-display font-bold text-xl mb-2" style={{ color: '#f0eeff' }}>
                Prince Vyas
              </p>
              <p className="font-body text-sm leading-relaxed mb-5" style={{ color: 'rgba(240,238,255,0.45)' }}>
                BOL — Voice × Map is an independent civic-tech prototype, conceived, designed and built by Prince Vyas.
                Built to give citizens a direct, clear channel to their local authorities.
              </p>
              <div className="flex items-center justify-center gap-2 flex-wrap">
                <span className="px-3 py-1 rounded-full text-xs font-body"
                  style={{ background: 'rgba(124,110,255,0.1)', border: '1px solid rgba(124,110,255,0.2)', color: 'rgba(167,139,250,0.8)' }}>
                  Civic Tech
                </span>
                <span className="px-3 py-1 rounded-full text-xs font-body"
                  style={{ background: 'rgba(192,132,252,0.1)', border: '1px solid rgba(192,132,252,0.2)', color: 'rgba(192,132,252,0.8)' }}>
                  Open Source Spirit
                </span>
                <span className="px-3 py-1 rounded-full text-xs font-body"
                  style={{ background: 'rgba(99,179,237,0.1)', border: '1px solid rgba(99,179,237,0.2)', color: 'rgba(99,179,237,0.8)' }}>
                  India 🇮🇳
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Footer ───────────────────────────────────────────── */}
      <footer className="py-10" style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
        <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-5">
          <BOLLogo size={28} wordmark />
          <p className="text-xs font-body text-center" style={{ color: 'rgba(240,238,255,0.25)' }}>
            © 2025 BOL — Voice × Map. Built by Prince Vyas for a better India.
          </p>
          <p className="text-xs font-body" style={{ color: 'rgba(240,238,255,0.2)' }}>
            Voice × Map
          </p>
        </div>
      </footer>

    </div>
  );
}
