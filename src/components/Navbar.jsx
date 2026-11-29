import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Bell, Menu, X, Plus, LayoutDashboard, MapPin, User, LogOut, ChevronDown, FileText } from 'lucide-react';
import { useApp } from '../context/AppContext';
import BOLLogo from './BOLLogo';

export default function Navbar() {
  const { user, logout, notifications } = useApp();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const unread = notifications.filter(n => !n.read).length;

  const navLinks = [
    { to: '/feed',             label: 'Public Feed',  icon: <MapPin size={15} /> },
    { to: '/generate-letter',  label: 'Write Letter', icon: <FileText size={15} /> },
    ...(user?.role === 'admin' ? [{ to: '/admin', label: 'Dashboard', icon: <LayoutDashboard size={15} /> }] : []),
  ];

  const handleLogout = () => { setProfileOpen(false); logout(); navigate('/'); };
  const isActive = (path) => location.pathname === path;

  return (
    <nav style={{
      position: 'sticky', top: 0, zIndex: 50,
      background: 'rgba(7,7,15,0.75)',
      backdropFilter: 'blur(24px) saturate(1.6)',
      WebkitBackdropFilter: 'blur(24px) saturate(1.6)',
      borderBottom: '1px solid rgba(255,255,255,0.08)',
      boxShadow: '0 1px 0 rgba(124,110,255,0.08)',
    }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">

          {/* Logo */}
          <Link to={user ? '/feed' : '/'} className="flex items-center gap-0.5 group">
            <BOLLogo size={34} wordmark />
            <span style={{
              fontFamily: 'Syne, sans-serif',
              fontWeight: 500,
              fontSize: '0.65rem',
              color: 'rgba(255,255,255,0.3)',
              letterSpacing: '0.08em',
              marginLeft: '0.4rem',
              marginTop: '0.1rem',
              textTransform: 'uppercase',
            }}>Voice × Map</span>
          </Link>

          {/* Desktop Nav */}
          {user && (
            <div className="hidden md:flex items-center gap-1">
              {navLinks.map(link => (
                <Link key={link.to} to={link.to}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-display font-semibold transition-all duration-200"
                  style={isActive(link.to)
                    ? { background: 'rgba(124,110,255,0.15)', color: '#a78bfa', border: '1px solid rgba(124,110,255,0.25)' }
                    : { color: 'rgba(240,238,255,0.5)', border: '1px solid transparent' }
                  }
                  onMouseEnter={e => { if(!isActive(link.to)) e.currentTarget.style.color='rgba(240,238,255,0.9)'; }}
                  onMouseLeave={e => { if(!isActive(link.to)) e.currentTarget.style.color='rgba(240,238,255,0.5)'; }}
                >
                  {link.icon}{link.label}
                </Link>
              ))}
            </div>
          )}

          {/* Right side */}
          <div className="flex items-center gap-3">
            {user ? (
              <>
                <Link to="/report"
                  className="hidden sm:flex items-center gap-2 text-sm font-display font-bold px-4 py-2 rounded-xl transition-all"
                  style={{
                    background: 'linear-gradient(135deg,#7C6EFF,#9d6fdf)',
                    color: '#fff',
                    boxShadow: '0 0 0 1px rgba(124,110,255,0.4), 0 4px 16px rgba(124,110,255,0.3)',
                  }}
                >
                  <Plus size={15} /><span>Report Issue</span>
                </Link>

                <Link to="/notifications"
                  className="relative p-2 rounded-xl transition-colors"
                  style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)' }}
                >
                  <Bell size={18} style={{ color: 'rgba(240,238,255,0.6)' }} />
                  {unread > 0 && (
                    <span className="absolute top-1 right-1 w-4 h-4 text-white text-xs font-bold rounded-full flex items-center justify-center animate-pulse-soft"
                      style={{ background: 'linear-gradient(135deg,#7C6EFF,#c084fc)', fontSize: '0.6rem' }}>
                      {unread > 9 ? '9+' : unread}
                    </span>
                  )}
                </Link>

                <div className="relative">
                  <button onClick={() => setProfileOpen(!profileOpen)}
                    className="flex items-center gap-2 p-1.5 rounded-xl transition-colors"
                    style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)' }}
                  >
                    <div className="w-7 h-7 rounded-full flex items-center justify-center text-sm font-display font-bold text-white"
                      style={{ background: 'linear-gradient(135deg,#7C6EFF,#c084fc)' }}>
                      {user.avatar}
                    </div>
                    <ChevronDown size={13} style={{ color: 'rgba(240,238,255,0.4)', transform: profileOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }} />
                  </button>

                  {profileOpen && (
                    <div className="absolute right-0 mt-2 w-56 py-2 z-50 animate-fade-in"
                      style={{
                        background: 'rgba(14,14,26,0.95)',
                        backdropFilter: 'blur(24px)',
                        border: '1px solid rgba(255,255,255,0.12)',
                        borderRadius: '16px',
                        boxShadow: '0 16px 48px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,255,255,0.1)',
                      }}>
                      <div className="px-4 py-3" style={{ borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
                        <p className="font-display font-semibold text-sm" style={{ color: '#f0eeff' }}>{user.name}</p>
                        <p className="text-xs" style={{ color: 'rgba(240,238,255,0.4)' }}>{user.email}</p>
                        {user.role === 'admin' && (
                          <span className="inline-flex items-center mt-1 px-2 py-0.5 text-xs font-semibold rounded-full"
                            style={{ background: 'rgba(124,110,255,0.15)', color: '#a78bfa', border: '1px solid rgba(124,110,255,0.3)' }}>Admin</span>
                        )}
                      </div>
                      {[
                        { to: '/profile', icon: <User size={14} />, label: 'My Profile' },
                        ...(user.role === 'admin' ? [{ to: '/admin', icon: <LayoutDashboard size={14} />, label: 'Admin Dashboard' }] : []),
                      ].map(item => (
                        <Link key={item.to} to={item.to} onClick={() => setProfileOpen(false)}
                          className="flex items-center gap-3 px-4 py-2.5 text-sm transition-colors"
                          style={{ color: 'rgba(240,238,255,0.65)' }}
                          onMouseEnter={e => e.currentTarget.style.background='rgba(255,255,255,0.05)'}
                          onMouseLeave={e => e.currentTarget.style.background='transparent'}
                        >{item.icon}<span>{item.label}</span></Link>
                      ))}
                      <button onClick={handleLogout}
                        className="flex items-center gap-3 w-full px-4 py-2.5 text-sm transition-colors"
                        style={{ color: 'rgba(248,113,113,0.8)' }}
                        onMouseEnter={e => e.currentTarget.style.background='rgba(248,113,113,0.07)'}
                        onMouseLeave={e => e.currentTarget.style.background='transparent'}
                      ><LogOut size={14} /><span>Log out</span></button>
                    </div>
                  )}
                </div>

                <button onClick={() => setMenuOpen(!menuOpen)} className="md:hidden p-2 rounded-xl"
                  style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)', color: 'rgba(240,238,255,0.6)' }}>
                  {menuOpen ? <X size={18} /> : <Menu size={18} />}
                </button>
              </>
            ) : (
              <div className="flex items-center gap-2">
                <Link to="/generate-letter"
                  className="hidden sm:flex items-center gap-1.5 text-sm font-display font-semibold px-3 py-2 rounded-xl transition-colors"
                  style={{ color: 'rgba(240,238,255,0.5)' }}>
                  <FileText size={14} /> Write Letter
                </Link>
                <Link to="/login"
                  className="text-sm font-display font-semibold px-4 py-2 rounded-xl transition-all"
                  style={{ color: 'rgba(240,238,255,0.6)', border: '1px solid rgba(255,255,255,0.1)' }}>
                  Sign in
                </Link>
                <Link to="/register"
                  className="text-sm font-display font-bold px-4 py-2 rounded-xl transition-all"
                  style={{ background: 'linear-gradient(135deg,#7C6EFF,#9d6fdf)', color: '#fff', boxShadow: '0 4px 16px rgba(124,110,255,0.35)' }}>
                  Get started
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* Mobile menu */}
        {user && menuOpen && (
          <div className="md:hidden pb-4 pt-2 animate-fade-in" style={{ borderTop: '1px solid rgba(255,255,255,0.07)' }}>
            {navLinks.map(link => (
              <Link key={link.to} to={link.to} onClick={() => setMenuOpen(false)}
                className="flex items-center gap-2 px-4 py-3 text-sm font-display font-semibold rounded-xl transition-colors"
                style={{ color: 'rgba(240,238,255,0.65)' }}>
                {link.icon}{link.label}
              </Link>
            ))}
            <Link to="/report" onClick={() => setMenuOpen(false)}
              className="flex items-center gap-2 px-4 py-3 text-sm font-display font-semibold rounded-xl transition-colors"
              style={{ color: '#a78bfa' }}>
              <Plus size={15} />Report an Issue
            </Link>
          </div>
        )}
      </div>
      {profileOpen && <div className="fixed inset-0 z-40" onClick={() => setProfileOpen(false)} />}
    </nav>
  );
}
