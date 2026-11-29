import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Mail, Lock, AlertCircle, Shield, User } from 'lucide-react';
import { useApp } from '../context/AppContext';
import BOLLogo from '../components/BOLLogo';

export default function Login() {
  const { login } = useApp();
  const navigate = useNavigate();
  const [role, setRole] = useState('citizen');
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    await new Promise(r => setTimeout(r, 600));
    const result = login(form.email, form.password);
    setLoading(false);
    if (result.success) {
      if (result.user.role !== role) {
        const correct = result.user.role === 'admin' ? 'Admin' : 'Citizen';
        setError(`This account is a ${correct} account. Please select "${correct}" above and try again.`);
        return;
      }
      navigate(result.user.role === 'admin' ? '/admin' : '/feed');
    } else {
      setError(result.error);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12" style={{ background: '#07070f' }}>
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div style={{ position:'absolute', top:'-20%', right:'-10%', width:'60%', height:'60%',
          background:'radial-gradient(ellipse, rgba(124,110,255,0.18) 0%, transparent 65%)' }} />
        <div style={{ position:'absolute', bottom:'-20%', left:'-10%', width:'50%', height:'50%',
          background:'radial-gradient(ellipse, rgba(192,132,252,0.1) 0%, transparent 60%)' }} />
      </div>

      <div className="relative w-full max-w-md page-enter">
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center justify-center gap-0.5 mb-4">
            <BOLLogo size={40} wordmark />
          </Link>
          <p className="text-sm font-body" style={{ color:'rgba(240,238,255,0.35)' }}>Sign in to your account to continue</p>
        </div>

        <div className="card p-8"
          style={{ background:'rgba(255,255,255,0.04)', borderColor:'rgba(255,255,255,0.1)', boxShadow:'0 24px 64px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,255,255,0.1)' }}>

          {/* Role toggle */}
          <div className="flex gap-2 mb-8 p-1 rounded-2xl" style={{ background:'rgba(255,255,255,0.04)', border:'1px solid rgba(255,255,255,0.08)' }}>
            {['citizen','admin'].map(r => (
              <button key={r} type="button" onClick={() => { setRole(r); setError(''); }}
                className="flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl font-display font-semibold text-sm transition-all"
                style={role===r
                  ? { background:'linear-gradient(135deg,#7C6EFF,#9d6fdf)', color:'#fff', boxShadow:'0 4px 16px rgba(124,110,255,0.4)' }
                  : { color:'rgba(240,238,255,0.4)' }
                }>
                {r==='citizen' ? <User size={14}/> : <Shield size={14}/>}
                {r.charAt(0).toUpperCase()+r.slice(1)}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="flex items-center gap-2 rounded-xl px-4 py-3"
                style={{ background:'rgba(248,113,113,0.1)', border:'1px solid rgba(248,113,113,0.25)' }}>
                <AlertCircle size={15} style={{ color:'#f87171', flexShrink:0 }} />
                <span className="text-sm font-body" style={{ color:'rgba(248,113,113,0.9)' }}>{error}</span>
              </div>
            )}

            {[
              { label:'Email address', type:'email', key:'email', icon:<Mail size={14}/>, placeholder:'you@example.com' },
              { label:'Password', type: showPass?'text':'password', key:'password', icon:<Lock size={14}/>, placeholder:'••••••••',
                suffix: <button type="button" onClick={() => setShowPass(!showPass)}
                  style={{ position:'absolute', right:'0.875rem', top:'50%', transform:'translateY(-50%)', color:'rgba(240,238,255,0.3)' }}>
                  {showPass ? <EyeOff size={14}/> : <Eye size={14}/>}
                </button>
              },
            ].map(f => (
              <div key={f.key}>
                <label className="label">{f.label}</label>
                <div style={{ position:'relative' }}>
                  <span style={{ position:'absolute', left:'0.875rem', top:'50%', transform:'translateY(-50%)', color:'rgba(240,238,255,0.25)' }}>{f.icon}</span>
                  <input type={f.type} required value={form[f.key]}
                    onChange={e => setForm(p=>({...p,[f.key]:e.target.value}))}
                    className="input-field" style={{ paddingLeft:'2.5rem', paddingRight: f.suffix ? '2.5rem' : '1rem' }}
                    placeholder={f.placeholder} />
                  {f.suffix}
                </div>
              </div>
            ))}

            <button type="submit" disabled={loading}
              className="w-full font-display font-bold py-3.5 rounded-xl transition-all flex items-center justify-center gap-2 mt-2"
              style={{ background:'linear-gradient(135deg,#7C6EFF,#9d6fdf)', color:'#fff',
                boxShadow:'0 4px 20px rgba(124,110,255,0.4)', opacity: loading ? 0.7 : 1 }}>
              {loading
                ? <><span className="w-4 h-4 rounded-full animate-spin" style={{ border:'2px solid rgba(255,255,255,0.3)', borderTopColor:'#fff' }} />Signing in…</>
                : role === 'admin' ? 'Login as Admin' : 'Login as Citizen'
              }
            </button>
          </form>

          {role === 'admin' && (
            <p className="mt-4 text-center text-xs font-body flex items-center justify-center gap-1.5" style={{ color:'rgba(240,238,255,0.25)' }}>
              <Shield size={10} /> Admin access is restricted to municipal staff
            </p>
          )}
          {role === 'citizen' && (
            <p className="text-center text-sm font-body mt-5" style={{ color:'rgba(240,238,255,0.35)' }}>
              Don't have an account?{' '}
              <Link to="/register" className="font-display font-semibold transition-colors" style={{ color:'#a78bfa' }}>Register</Link>
            </p>
          )}
        </div>

        <div className="mt-5 p-4 rounded-2xl" style={{ background:'rgba(255,255,255,0.02)', border:'1px solid rgba(255,255,255,0.06)' }}>
          <p className="text-xs font-body text-center mb-2" style={{ color:'rgba(240,238,255,0.2)' }}>Demo accounts</p>
          <div className="flex gap-3 text-xs font-body" style={{ color:'rgba(240,238,255,0.2)' }}>
            <div className="flex-1"><span style={{ color:'rgba(240,238,255,0.4)' }}>Citizen:</span> arjun@example.com / password</div>
            <div className="flex-1"><span style={{ color:'rgba(240,238,255,0.4)' }}>Admin:</span> admin@bol.in / admin123</div>
          </div>
        </div>
      </div>
    </div>
  );
}
