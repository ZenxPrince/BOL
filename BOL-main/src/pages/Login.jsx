import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Mail, Lock, AlertCircle, Shield, User } from 'lucide-react';
import { useApp } from '../context/AppContext';
import BOLLogo from '../components/BOLLogo';

export default function Login() {
  const { login } = useApp();
  const navigate = useNavigate();
  const [role, setRole]     = useState('citizen');
  const [form, setForm]     = useState({ email: '', password: '' });
  const [showPass, setShowPass] = useState(false);
  const [error, setError]   = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setLoading(true);
    await new Promise(r => setTimeout(r, 500));
    const result = login(form.email, form.password);
    setLoading(false);
    if (result.success) {
      if (result.user.role !== role) {
        setError(`This is a ${result.user.role === 'admin' ? 'Admin' : 'Citizen'} account. Switch the tab above.`);
        return;
      }
      navigate(result.user.role === 'admin' ? '/admin' : '/feed');
    } else {
      setError(result.error);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12 page-enter"
      style={{ background: 'var(--bg)' }}>

      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center justify-center mb-5">
            <BOLLogo size={36} wordmark />
          </Link>
          <p className="text-sm" style={{ color: 'var(--text-3)', fontFamily: 'DM Sans, sans-serif' }}>
            Sign in to report issues and track your submissions
          </p>
        </div>

        <div className="card p-7">
          {/* Role toggle */}
          <div className="flex gap-1 mb-7 p-1 rounded-xl" style={{ background: 'var(--surface-0)' }}>
            {['citizen', 'admin'].map(r => (
              <button key={r} type="button" onClick={() => { setRole(r); setError(''); }}
                className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg font-display font-semibold text-xs transition-all"
                style={role === r
                  ? { background: 'var(--amber)', color: '#0a0a0a' }
                  : { color: 'var(--text-3)' }
                }>
                {r === 'citizen' ? <User size={12} /> : <Shield size={12} />}
                {r.charAt(0).toUpperCase() + r.slice(1)}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="flex items-center gap-2 rounded-xl px-4 py-3"
                style={{ background: 'rgba(224,92,92,0.08)', border: '1px solid rgba(224,92,92,0.2)' }}>
                <AlertCircle size={14} style={{ color: 'var(--status-rejected)', flexShrink: 0 }} />
                <span className="text-xs" style={{ color: 'var(--status-rejected)', fontFamily: 'DM Sans, sans-serif' }}>{error}</span>
              </div>
            )}

            {/* Email */}
            <div>
              <label className="label">Email</label>
              <div style={{ position: 'relative' }}>
                <Mail size={13} style={{ position: 'absolute', left: '0.875rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-3)' }} />
                <input type="email" required value={form.email}
                  onChange={e => setForm(p => ({ ...p, email: e.target.value }))}
                  className="input-field" style={{ paddingLeft: '2.5rem' }}
                  placeholder="you@example.com" />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="label">Password</label>
              <div style={{ position: 'relative' }}>
                <Lock size={13} style={{ position: 'absolute', left: '0.875rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-3)' }} />
                <input type={showPass ? 'text' : 'password'} required value={form.password}
                  onChange={e => setForm(p => ({ ...p, password: e.target.value }))}
                  className="input-field" style={{ paddingLeft: '2.5rem', paddingRight: '2.5rem' }}
                  placeholder="••••••••" />
                <button type="button" onClick={() => setShowPass(!showPass)}
                  style={{ position: 'absolute', right: '0.875rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-3)' }}>
                  {showPass ? <EyeOff size={13} /> : <Eye size={13} />}
                </button>
              </div>
            </div>

            <button type="submit" disabled={loading}
              className="w-full font-display font-bold py-3 rounded-xl transition-all flex items-center justify-center gap-2 mt-2"
              style={{ background: loading ? 'var(--surface-3)' : 'var(--amber)', color: loading ? 'var(--text-3)' : '#0a0a0a', cursor: loading ? 'not-allowed' : 'pointer' }}
              onMouseEnter={e => { if (!loading) e.currentTarget.style.background = 'var(--amber-light)'; }}
              onMouseLeave={e => { if (!loading) e.currentTarget.style.background = 'var(--amber)'; }}
            >
              {loading
                ? <><span className="w-4 h-4 rounded-full border-2 animate-spin"
                    style={{ borderColor: 'var(--text-3)', borderTopColor: 'var(--text-1)' }} />
                  Signing in…</>
                : `Sign in as ${role === 'admin' ? 'Admin' : 'Citizen'}`
              }
            </button>
          </form>

          {role === 'citizen' && (
            <p className="text-center text-xs mt-5" style={{ color: 'var(--text-3)', fontFamily: 'DM Sans, sans-serif' }}>
              No account?{' '}
              <Link to="/register" className="font-semibold transition-colors"
                style={{ color: 'var(--amber-light)' }}>Register</Link>
            </p>
          )}
          {role === 'admin' && (
            <p className="text-center text-xs mt-4 flex items-center justify-center gap-1"
              style={{ color: 'var(--text-3)', fontFamily: 'DM Sans, sans-serif' }}>
              <Shield size={10} /> Admin access is restricted to municipal staff
            </p>
          )}
        </div>

        {/* Demo credentials */}
        <div className="mt-4 p-4 rounded-xl" style={{ background: 'var(--surface-1)', border: '1px solid var(--border-dim)' }}>
          <p className="text-xs font-display font-bold uppercase tracking-widest mb-2"
            style={{ color: 'var(--text-3)', fontSize: '0.65rem', letterSpacing: '0.1em' }}>Demo accounts</p>
          <div className="space-y-1 text-xs" style={{ color: 'var(--text-3)', fontFamily: 'DM Sans, sans-serif' }}>
            <p><span style={{ color: 'var(--text-2)' }}>Citizen —</span> arjun@example.com / password</p>
            <p><span style={{ color: 'var(--text-2)' }}>Admin —</span> admin@bol.in / admin123</p>
          </div>
        </div>
      </div>
    </div>
  );
}
