import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Bell, Menu, X, LayoutDashboard, MapPin, User, LogOut, ChevronDown, FileText, Mic } from 'lucide-react';
import { useApp } from '../context/AppContext';
import BOLLogo from './BOLLogo';

export default function Navbar() {
  const { user, logout, notifications } = useApp();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const unread = notifications.filter(n => !n.read).length;
  const isActive = (path) => location.pathname === path;

  const navLinks = [
    { to: '/feed',            label: 'Feed',         icon: <MapPin size={13} /> },
    { to: '/generate-letter', label: 'Write Letter',  icon: <FileText size={13} /> },
    ...(user?.role === 'admin' ? [{ to: '/admin', label: 'Dashboard', icon: <LayoutDashboard size={13} /> }] : []),
  ];

  const handleLogout = () => { setProfileOpen(false); logout(); navigate('/'); };

  return (
    <nav style={{
      position: 'sticky', top: 0, zIndex: 50,
      background: 'rgba(10,10,10,0.9)',
      backdropFilter: 'blur(16px)',
      WebkitBackdropFilter: 'blur(16px)',
      borderBottom: '1px solid var(--border-dim)',
    }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-14">

          {/* Logo */}
          <Link to={user ? '/feed' : '/'} className="flex items-center gap-3">
            <BOLLogo size={30} wordmark />
            <span style={{
              fontFamily: 'DM Sans, sans-serif',
              fontWeight: 400,
              fontSize: '0.65rem',
              color: 'var(--text-3)',
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
            }}>Voice × Map</span>
          </Link>

          {/* Desktop nav */}
          {user && (
            <div className="hidden md:flex items-center gap-1">
              {navLinks.map(link => (
                <Link key={link.to} to={link.to}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-display font-semibold transition-all duration-150"
                  style={isActive(link.to)
                    ? { background: 'var(--surface-2)', color: 'var(--text-1)', border: '1px solid var(--border-mid)' }
                    : { color: 'var(--text-3)', border: '1px solid transparent' }
                  }
                  onMouseEnter={e => { if (!isActive(link.to)) e.currentTarget.style.color = 'var(--text-2)'; }}
                  onMouseLeave={e => { if (!isActive(link.to)) e.currentTarget.style.color = 'var(--text-3)'; }}
                >
                  {link.icon}{link.label}
                </Link>
              ))}
            </div>
          )}

          {/* Right */}
          <div className="flex items-center gap-2">
            {user ? (
              <>
                {/* Report CTA */}
                <Link to="/report"
                  className="hidden sm:flex items-center gap-1.5 text-xs font-display font-bold px-3 py-2 rounded-lg transition-all"
                  style={{ background: 'var(--amber)', color: '#0a0a0a' }}
                  onMouseEnter={e => e.currentTarget.style.background = 'var(--amber-light)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'var(--amber)'}
                >
                  <Mic size={12} /> Report
                </Link>

                {/* Notifications */}
                <Link to="/notifications"
                  className="relative p-2 rounded-lg transition-colors"
                  style={{ color: 'var(--text-3)', border: '1px solid var(--border-dim)' }}
                  onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--border-mid)'}
                  onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border-dim)'}
                >
                  <Bell size={15} />
                  {unread > 0 && (
                    <span className="absolute top-1 right-1 w-3.5 h-3.5 text-white rounded-full flex items-center justify-center blink"
                      style={{ background: 'var(--amber)', fontSize: '0.55rem', fontWeight: 700, color: '#0a0a0a' }}>
                      {unread > 9 ? '9+' : unread}
                    </span>
                  )}
                </Link>

                {/* Profile */}
                <div className="relative">
                  <button onClick={() => setProfileOpen(!profileOpen)}
                    className="flex items-center gap-2 px-2 py-1.5 rounded-lg transition-colors"
                    style={{ border: '1px solid var(--border-dim)' }}
                    onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--border-mid)'}
                    onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border-dim)'}
                  >
                    <div className="w-6 h-6 rounded-md flex items-center justify-center text-xs font-display font-bold"
                      style={{ background: 'var(--amber)', color: '#0a0a0a' }}>
                      {user.avatar}
                    </div>
                    <ChevronDown size={11} style={{ color: 'var(--text-3)', transform: profileOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.15s' }} />
                  </button>

                  {profileOpen && (
                    <div className="absolute right-0 mt-1.5 w-52 py-1.5 z-50 animate-fade-in"
                      style={{
                        background: 'var(--surface-1)',
                        border: '1px solid var(--border-mid)',
                        borderRadius: 'var(--r-lg)',
                        boxShadow: '0 16px 48px rgba(0,0,0,0.6)',
                      }}>
                      <div className="px-4 py-3" style={{ borderBottom: '1px solid var(--border-dim)' }}>
                        <p className="font-display font-semibold text-sm" style={{ color: 'var(--text-1)' }}>{user.name}</p>
                        <p className="text-xs" style={{ color: 'var(--text-3)' }}>{user.email}</p>
                      </div>
                      {[
                        { to: '/profile', icon: <User size={13} />, label: 'Profile' },
                        ...(user.role === 'admin' ? [{ to: '/admin', icon: <LayoutDashboard size={13} />, label: 'Dashboard' }] : []),
                      ].map(item => (
                        <Link key={item.to} to={item.to} onClick={() => setProfileOpen(false)}
                          className="flex items-center gap-2.5 px-4 py-2 text-sm transition-colors"
                          style={{ color: 'var(--text-2)' }}
                          onMouseEnter={e => e.currentTarget.style.background = 'var(--surface-2)'}
                          onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                        >{item.icon}<span>{item.label}</span></Link>
                      ))}
                      <button onClick={handleLogout}
                        className="flex items-center gap-2.5 w-full px-4 py-2 text-sm transition-colors"
                        style={{ color: 'var(--status-rejected)' }}
                        onMouseEnter={e => e.currentTarget.style.background = 'var(--surface-2)'}
                        onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                      ><LogOut size={13} /><span>Log out</span></button>
                    </div>
                  )}
                </div>

                {/* Mobile hamburger */}
                <button onClick={() => setMenuOpen(!menuOpen)}
                  className="md:hidden p-2 rounded-lg"
                  style={{ color: 'var(--text-3)', border: '1px solid var(--border-dim)' }}>
                  {menuOpen ? <X size={16} /> : <Menu size={16} />}
                </button>
              </>
            ) : (
              <div className="flex items-center gap-2">
                <Link to="/login"
                  className="text-xs font-display font-semibold px-3 py-2 rounded-lg transition-colors"
                  style={{ color: 'var(--text-2)', border: '1px solid var(--border-dim)' }}
                  onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--border-mid)'}
                  onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border-dim)'}
                >
                  Sign in
                </Link>
                <Link to="/register"
                  className="text-xs font-display font-bold px-3 py-2 rounded-lg transition-all"
                  style={{ background: 'var(--amber)', color: '#0a0a0a' }}
                  onMouseEnter={e => e.currentTarget.style.background = 'var(--amber-light)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'var(--amber)'}
                >
                  Get started
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* Mobile menu */}
        {user && menuOpen && (
          <div className="md:hidden pb-3 pt-2 animate-fade-in" style={{ borderTop: '1px solid var(--border-dim)' }}>
            {navLinks.map(link => (
              <Link key={link.to} to={link.to} onClick={() => setMenuOpen(false)}
                className="flex items-center gap-2 px-3 py-2.5 text-sm font-display font-semibold rounded-lg"
                style={{ color: 'var(--text-2)' }}>
                {link.icon}{link.label}
              </Link>
            ))}
            <Link to="/report" onClick={() => setMenuOpen(false)}
              className="flex items-center gap-2 px-3 py-2.5 text-sm font-display font-bold rounded-lg mt-1"
              style={{ color: 'var(--amber)' }}>
              <Mic size={13} /> Report an issue
            </Link>
          </div>
        )}
      </div>
      {profileOpen && <div className="fixed inset-0 z-40" onClick={() => setProfileOpen(false)} />}
    </nav>
  );
}
