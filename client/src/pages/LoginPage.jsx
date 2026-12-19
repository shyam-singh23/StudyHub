import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import CasBadge from '../components/CasBadge';
import {
  Lock,
  Mail,
  AlertCircle,
  ArrowRight
} from 'lucide-react';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectNotice = location.state?.message || '';
  const redirectTo = location.state?.from || '';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email || !password) {
      setError('Please provide your email and password.');
      return;
    }

    setLoading(true);
    try {
      const res = await login(email, password);
      if (res.user.role === 'admin') {
        navigate(redirectTo || '/admin');
      } else {
        navigate(redirectTo || '/dashboard');
      }
    } catch (err) {
      setError(err.message || 'Invalid credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="relative min-h-screen flex items-center justify-center pt-28 pb-12 px-4 sm:px-6 lg:px-8 bg-cover bg-center bg-no-repeat"
      style={{
        backgroundImage: `url('/cas-campus.jpg')`,
        backgroundPosition: 'center 40%'
      }}
    >
      <div className="absolute inset-0 bg-gradient-to-b from-slate-950/45 via-slate-950/35 to-[#041426]/70"></div>

      <div className="relative z-10 max-w-md w-full space-y-6">
        {/* CAS Identity Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-white p-1 shadow-xl shadow-slate-950/40 ring-2 ring-amber-300/70 mb-2">
            <img src="/cas-logo.png" alt="CAS Emblem" className="w-full h-full object-contain rounded-full" />
          </div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight font-heading drop-shadow-lg">
            Sign In to Study<span className="text-amber-400">Hub</span>
          </h1>
          <p className="text-xs font-bold uppercase tracking-wider text-amber-200 drop-shadow-md">
            Centre for Advanced Studies, AKTU Lucknow
          </p>
          <p className="text-xs text-slate-100 italic drop-shadow-md">
            "Your Campus. Your Resources. Your Success."
          </p>
        </div>

        {/* Login Form Container */}
        <div className="bg-white/95 backdrop-blur-md rounded-2xl border border-white/80 p-6 sm:p-8 shadow-2xl">
          {redirectNotice && !error && (
            <div className="mb-5 p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-center gap-2 font-medium">
              <Lock className="w-4 h-4 text-amber-600 shrink-0" />
              <span>{redirectNotice}</span>
            </div>
          )}

          {error && (
            <div className="mb-5 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2 font-medium">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                College or Personal Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                <input
                  type="email"
                  required
                  placeholder="aman.cas@gmail.com or roll@cas.res.in"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 focus:border-cas-600 focus:ring-2 focus:ring-cas-100 text-sm outline-hidden transition-all"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                  Password
                </label>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 focus:border-cas-600 focus:ring-2 focus:ring-cas-100 text-sm outline-hidden transition-all"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-sm font-bold text-white bg-cas-950 hover:bg-cas-900 active:scale-98 transition-all shadow-md shadow-cas-950/20 disabled:opacity-70 cursor-pointer"
            >
              {loading ? (
                <span>Verifying credentials...</span>
              ) : (
                <>
                  <span>Sign In to Dashboard</span>
                  <ArrowRight className="w-4 h-4 text-gold-400" />
                </>
              )}
            </button>
          </form>

          {/* Signup Link */}
          <div className="mt-6 text-center text-xs text-slate-600">
            New CAS student?{' '}
            <Link to="/signup" className="font-bold text-cas-700 hover:text-cas-950 underline underline-offset-2">
              Register with CAS StudyHub
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
