import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { FiMail, FiLock, FiEye, FiEyeOff } from 'react-icons/fi';

const demoAccounts = [
  { role: 'Admin', email: 'admin@gmail.com', password: 'admin123', color: 'from-primary-600 to-primary-800', icon: '⚙️' },
  { role: 'Coach', email: 'coach@gmail.com', password: 'coach123', color: 'from-emerald-600 to-emerald-800', icon: '🎯' },
  { role: 'Player', email: 'player@gmail.com', password: 'player123', color: 'from-orange-500 to-orange-700', icon: '⚽' },
  { role: 'Accountant', email: 'accountant@gmail.com', password: 'accountant123', color: 'from-purple-600 to-purple-800', icon: '💰' },
];

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const { login, user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      const routes = { admin: '/admin', coach: '/coach', player: '/player', accountant: '/accountant' };
      navigate(routes[user.role] || '/');
    }
  }, [user, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    const result = await login(email, password);
    setLoading(false);
    if (result.success) {
      const routes = { admin: '/admin', coach: '/coach', player: '/player', accountant: '/accountant' };
      navigate(routes[result.user.role] || '/');
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* Left Panel */}
      <div className="hidden lg:flex flex-col w-1/2 relative overflow-hidden" style={{ background: 'linear-gradient(135deg, #0d0f1e 0%, #111955 50%, #1e2139 100%)' }}>
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-32 -left-32 w-96 h-96 rounded-full bg-primary-600/20 blur-3xl" />
          <div className="absolute bottom-0 right-0 w-80 h-80 rounded-full bg-accent-500/10 blur-3xl" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 rounded-full bg-primary-500/5 blur-2xl" />
          {/* Grid pattern */}
          <svg className="absolute inset-0 w-full h-full opacity-5" xmlns="http://www.w3.org/2000/svg">
            <defs><pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M 40 0 L 0 0 0 40" fill="none" stroke="white" strokeWidth="0.5"/></pattern></defs>
            <rect width="100%" height="100%" fill="url(#grid)" />
          </svg>
        </div>
        <div className="relative z-10 flex flex-col justify-between h-full p-12">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-primary-500/30 backdrop-blur border border-primary-500/30 flex items-center justify-center text-2xl">⚽</div>
            <div>
              <div className="font-display text-2xl tracking-widest text-white">FC UNITED</div>
              <div className="text-white/30 text-xs tracking-wider uppercase">Club Management System</div>
            </div>
          </div>
          <div>
            <h1 className="font-display text-7xl text-white leading-none mb-6">
              MANAGE<br />
              <span className="text-transparent" style={{ WebkitTextStroke: '2px rgba(59,103,255,0.7)' }}>YOUR</span><br />
              <span className="text-primary-400">CLUB</span>
            </h1>
            <p className="text-white/40 text-lg max-w-sm mb-10">Complete football club management platform for administrators, coaches, players, and accountants.</p>
            <div className="grid grid-cols-2 gap-3 max-w-sm">
              {[['🏆','Win Tracking'],['👥','Team Roster'],['📊','Analytics'],['💰','Finance']].map(([icon, label]) => (
                <div key={label} className="flex items-center gap-3 bg-white/5 rounded-xl px-4 py-3 border border-white/10">
                  <span className="text-xl">{icon}</span>
                  <span className="text-white/60 text-sm font-medium">{label}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="text-white/20 text-xs">© 2024 FC United Management System</div>
        </div>
      </div>

      {/* Right Panel */}
      <div className="flex-1 flex flex-col items-center justify-center p-8" style={{ background: '#0d0f1e' }}>
        <div className="w-full max-w-md">
          <div className="lg:hidden text-center mb-8">
            <div className="text-5xl mb-2">⚽</div>
            <h2 className="font-display text-2xl text-white tracking-widest">FC UNITED</h2>
          </div>

          <h2 className="text-3xl font-bold text-white mb-1">Welcome back</h2>
          <p className="text-white/40 mb-8">Sign in to your account</p>

          <form onSubmit={handleSubmit} className="space-y-5 mb-8">
            <div>
              <label className="block text-sm font-medium text-white/50 mb-2">Email Address</label>
              <div className="relative">
                <FiMail className="absolute left-4 top-1/2 -translate-y-1/2 text-white/25" size={17} />
                <input type="email" value={email} onChange={e => setEmail(e.target.value)} className="input pl-12" placeholder="you@example.com" required />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-white/50 mb-2">Password</label>
              <div className="relative">
                <FiLock className="absolute left-4 top-1/2 -translate-y-1/2 text-white/25" size={17} />
                <input type={showPw ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)} className="input pl-12 pr-12" placeholder="••••••••" required />
                <button type="button" onClick={() => setShowPw(!showPw)} className="absolute right-4 top-1/2 -translate-y-1/2 text-white/25 hover:text-white/60 transition-colors">
                  {showPw ? <FiEyeOff size={17} /> : <FiEye size={17} />}
                </button>
              </div>
            </div>
            <button type="submit" disabled={loading} className="btn-primary w-full py-3.5 text-base font-semibold">
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Signing in...
                </span>
              ) : 'Sign In'}
            </button>
          </form>

          <div className="border-t border-white/10 pt-6">
            <p className="text-white/30 text-xs text-center mb-4 uppercase tracking-wider">Quick Demo Access</p>
            <div className="grid grid-cols-2 gap-3">
              {demoAccounts.map((acc) => (
                <button key={acc.role} onClick={() => { setEmail(acc.email); setPassword(acc.password); }}
                  className="flex items-center gap-3 p-3 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 hover:border-white/20 transition-all text-left group">
                  <div className={`w-9 h-9 rounded-lg bg-gradient-to-br ${acc.color} flex items-center justify-center text-base flex-shrink-0`}>{acc.icon}</div>
                  <div className="min-w-0">
                    <div className="text-white text-sm font-semibold">{acc.role}</div>
                    <div className="text-white/30 text-xs truncate">{acc.email}</div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
