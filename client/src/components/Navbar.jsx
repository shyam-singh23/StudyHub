import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import CasBadge from './CasBadge';
import {
  GraduationCap,
  BookOpen,
  FileText,
  Layers,
  ShieldAlert,
  User,
  LogOut,
  Menu,
  X,
  Compass,
  Sparkles
} from 'lucide-react';

export default function Navbar() {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const isHeroImagePage = ['/', '/login', '/signin', '/signup', '/register'].includes(location.pathname);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
    setUserDropdownOpen(false);
  }, [location.pathname]);

  const isActive = (path) => location.pathname === path;

  const handleLogout = () => {
    logout();
    navigate('/');
    setUserDropdownOpen(false);
  };

  const navLinks = [
    { name: 'Subjects', path: '/subjects', icon: BookOpen },
    { name: 'Minor & Sem PYQs', path: '/pyqs', icon: FileText },
    { name: 'Unit Notes', path: '/notes', icon: Layers },
    ...(user ? [{ name: 'My Dashboard', path: '/dashboard', icon: Compass }] : []),
    ...(isAdmin ? [{ name: 'Admin Portal', path: '/admin', icon: ShieldAlert, highlight: true }] : []),
  ];

  const headerPositionClass = isHeroImagePage ? 'fixed top-0 left-0 right-0' : 'sticky top-0';
  const headerSurfaceClass = isHeroImagePage
    ? scrolled
      ? 'bg-[#041426]/80 backdrop-blur-xl border-b border-sky-400/20 shadow-lg shadow-slate-950/20'
      : 'bg-transparent border-b border-white/15'
    : 'bg-white/80 backdrop-blur-xl border-b border-slate-200/80 shadow-2xs';

  const useLightText = isHeroImagePage;

  return (
    <header className={`${headerPositionClass} z-40 transition-all duration-300 ${headerSurfaceClass}`}>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Platform Name */}
          <Link to="/" className="flex items-center gap-3 group">
            <div className={`w-10 h-10 rounded-full bg-white p-0.5 flex items-center justify-center shadow-md group-hover:scale-105 transition-transform duration-200 ${useLightText ? 'ring-2 ring-amber-300/70 shadow-sky-500/20' : 'ring-2 ring-cas-900/15 shadow-cas-950/15'}`}>
              <img src="/cas-logo.png" alt="CAS Emblem" className="w-full h-full object-contain rounded-full" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className={`text-xl font-black tracking-tight font-heading ${useLightText ? 'text-white drop-shadow-sm' : 'text-cas-950'}`}>
                  Study<span className={useLightText ? 'text-amber-400' : 'text-gold-600'}>Hub</span>
                </span>
                <span className={`text-[10px] font-extrabold uppercase tracking-wider px-1.5 py-0.5 rounded border ${useLightText ? 'bg-white/20 text-white border-white/30' : 'bg-cas-100 text-cas-800 border-cas-300'}`}>
                  CAS
                </span>
              </div>
              <p className={`text-[11px] font-medium -mt-0.5 tracking-tight truncate max-w-[200px] sm:max-w-none ${useLightText ? 'text-slate-100/90 drop-shadow-xs' : 'text-slate-500'}`}>
                Centre for Advanced Studies, AKTU
              </p>
            </div>
          </Link>

          {/* Desktop Nav Links */}
          <nav className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => {
              const Icon = link.icon;
              const active = isActive(link.path);
              const linkClass = useLightText
                ? active
                  ? 'bg-white/20 text-white font-semibold border border-white/30 backdrop-blur-xs'
                  : link.highlight
                    ? 'text-amber-200 bg-amber-500/20 hover:bg-amber-500/30 border border-amber-300/30'
                    : 'text-white/90 hover:text-white hover:bg-white/15 drop-shadow-xs'
                : active
                  ? 'bg-cas-50 text-cas-900 font-semibold border border-cas-200'
                  : link.highlight
                    ? 'text-amber-700 bg-amber-50 hover:bg-amber-100 border border-amber-200'
                    : 'text-slate-700 hover:text-cas-950 hover:bg-white/60';
              const iconClass = useLightText
                ? active
                  ? 'text-amber-300'
                  : link.highlight
                    ? 'text-amber-300'
                    : 'text-white/80'
                : active
                  ? 'text-cas-600'
                  : link.highlight
                    ? 'text-amber-600'
                    : 'text-slate-500';
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-medium transition-colors ${linkClass}`}
                >
                  <Icon className={`w-4 h-4 ${iconClass}`} />
                  {link.name}
                </Link>
              );
            })}
          </nav>

          {/* Auth & Profile Actions */}
          <div className="hidden md:flex items-center gap-3">
            {user ? (
              <div className="relative">
                <button
                  onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                  className={`flex items-center gap-2.5 p-1.5 pr-3 rounded-full border transition-all text-left ${useLightText
                    ? 'border-white/30 bg-slate-950/35 hover:bg-slate-950/55 text-white'
                    : 'border-slate-200 hover:border-slate-300 hover:bg-white/70'
                    }`}
                >
                  <div className="w-8 h-8 rounded-full bg-cas-900 text-gold-400 font-bold flex items-center justify-center text-xs shadow-sm">
                    {user.full_name.charAt(0).toUpperCase()}
                  </div>
                  <div className="text-xs">
                    <p className={`font-semibold leading-tight truncate max-w-[120px] ${useLightText ? 'text-white' : 'text-slate-800'}`}>
                      {user.full_name}
                    </p>
                    <p className={`text-[10px] uppercase font-bold ${useLightText ? 'text-amber-200' : 'text-slate-500'}`}>
                      {user.branch_code || 'CAS'} • Sem {user.current_semester}
                    </p>
                  </div>
                </button>

                {/* Dropdown Menu */}
                {userDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-xl border border-slate-200 py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                    <div className="px-4 py-2 border-b border-slate-100">
                      <p className="text-xs font-semibold text-slate-800">{user.full_name}</p>
                      <p className="text-[11px] text-slate-500 truncate">{user.personal_email}</p>
                      <span className="inline-block mt-1 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-cas-100 text-cas-900">
                        {user.role === 'admin' ? 'Curriculum Administrator' : 'CAS Student'}
                      </span>
                    </div>

                    <Link
                      to="/dashboard"
                      onClick={() => setUserDropdownOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                    >
                      <Compass className="w-4 h-4 text-cas-600" />
                      Student Dashboard
                    </Link>

                    {isAdmin && (
                      <Link
                        to="/admin"
                        onClick={() => setUserDropdownOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-amber-700 hover:bg-amber-50"
                      >
                        <ShieldAlert className="w-4 h-4 text-amber-600" />
                        Curriculum Management
                      </Link>
                    )}

                    <div className="border-t border-slate-100 mt-1 pt-1">
                      <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-red-600 hover:bg-red-50"
                      >
                        <LogOut className="w-4 h-4 text-red-500" />
                        Sign Out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-2.5">
                <Link
                  to="/login"
                  className={`px-3.5 py-2 text-sm font-medium transition-colors ${useLightText ? 'text-white/95 hover:text-white drop-shadow-xs' : 'text-slate-700 hover:text-cas-950'}`}
                >
                  Sign In
                </Link>
                <Link
                  to="/signup"
                  className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold shadow-sm hover:shadow transition-all ${useLightText
                    ? 'bg-amber-400 hover:bg-amber-300 text-slate-950'
                    : 'bg-cas-950 hover:bg-cas-900 text-white'
                    }`}
                >
                  <Sparkles className={`w-4 h-4 ${useLightText ? 'text-slate-950' : 'text-gold-400'}`} />
                  Join CAS StudyHub
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="flex md:hidden items-center gap-2">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className={`p-2 rounded-lg ${useLightText ? 'text-white hover:bg-white/15' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'}`}
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className={`w-6 h-6 ${useLightText ? 'text-white' : 'text-cas-950'}`} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white/95 backdrop-blur-md px-4 pt-3 pb-6 space-y-2 animate-in slide-in-from-top-3 fade-in duration-200 shadow-xl">
          <div className="pb-3 border-b border-slate-100">
            <CasBadge size="sm" />
          </div>

          {navLinks.map((link) => {
            const Icon = link.icon;
            const active = isActive(link.path);
            return (
              <Link
                key={link.path}
                to={link.path}
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium ${active ? 'bg-cas-50 text-cas-950 font-bold' : 'text-slate-700 hover:bg-slate-50'
                  }`}
              >
                <Icon className={`w-4 h-4 ${active ? 'text-cas-600' : 'text-slate-400'}`} />
                {link.name}
              </Link>
            );
          })}

          <div className="pt-3 border-t border-slate-100 space-y-2">
            {user ? (
              <>
                <div className="px-3 py-2 bg-slate-50 rounded-lg text-xs">
                  <p className="font-semibold text-slate-800">{user.full_name}</p>
                  <p className="text-slate-500">{user.branch_name} • Sem {user.current_semester}</p>
                </div>
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium text-red-600 bg-red-50"
                >
                  <LogOut className="w-4 h-4" />
                  Sign Out
                </button>
              </>
            ) : (
              <div className="grid grid-cols-2 gap-2 pt-1">
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-center px-4 py-2.5 rounded-lg text-sm font-medium text-slate-700 bg-slate-100"
                >
                  Sign In
                </Link>
                <Link
                  to="/signup"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-center px-4 py-2.5 rounded-lg text-sm font-semibold bg-cas-950 text-white"
                >
                  Join CAS
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
