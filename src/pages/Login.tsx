import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Shield, Eye, EyeOff, ArrowRight, Building2 } from 'lucide-react';

interface LoginProps {
  onSwitchToRegister: () => void;
}

export default function Login({ onSwitchToRegister }: LoginProps) {
  const { dispatch } = useApp();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!email || !password) {
      setError('Please fill in all fields');
      return;
    }

    setLoading(true);

    // Simulate API call
    await new Promise(res => setTimeout(res, 1200));

    // Demo credentials check
    if (email === 'demo@healthlinka.com' && password === 'demo123') {
      dispatch({
        type: 'LOGIN',
        payload: {
          user: {
            id: 'u1',
            hospitalId: 'h1',
            hospitalName: 'Metro General Hospital',
            email: 'demo@healthlinka.com',
            role: 'admin',
            token: 'jwt-mock-token-' + Date.now(),
          },
          hospital: {
            id: 'h1',
            name: 'Metro General Hospital',
            email: 'demo@healthlinka.com',
            phone: '+1 (555) 123-4567',
            address: '1234 Medical Center Blvd, New York, NY 10001',
            status: 'Approved',
            credentials: [
              { id: 'cr1', name: 'Hospital License.pdf', type: 'application/pdf', size: 2400000, uploadedAt: '2025-01-01' },
              { id: 'cr2', name: 'Accreditation Certificate.pdf', type: 'application/pdf', size: 1800000, uploadedAt: '2025-01-01' },
            ],
            createdAt: '2025-01-01',
          },
        },
      });
    } else {
      // Allow any non-empty credentials for demo
      dispatch({
        type: 'LOGIN',
        payload: {
          user: {
            id: 'u2',
            hospitalId: 'h2',
            hospitalName: email.split('@')[0].replace(/[._]/g, ' ').replace(/\b\w/g, c => c.toUpperCase()) + ' Hospital',
            email,
            role: 'admin',
            token: 'jwt-mock-token-' + Date.now(),
          },
          hospital: {
            id: 'h2',
            name: email.split('@')[0].replace(/[._]/g, ' ').replace(/\b\w/g, c => c.toUpperCase()) + ' Hospital',
            email,
            phone: '+1 (555) 000-0000',
            address: '100 Healthcare Drive',
            status: 'Approved',
            credentials: [],
            createdAt: new Date().toISOString().split('T')[0],
          },
        },
      });
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-emerald-900 flex items-center justify-center p-4">
      {/* Background pattern */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 -left-20 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 -right-20 w-96 h-96 bg-teal-500/10 rounded-full blur-3xl" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-emerald-500/5 rounded-full blur-3xl" />
      </div>

      <div className="w-full max-w-md relative">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-500 shadow-2xl shadow-emerald-500/30 mb-4">
            <Shield className="w-9 h-9 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-white tracking-tight">HealthLinka</h1>
          <p className="text-slate-400 mt-1">Hospital Management Portal</p>
        </div>

        {/* Login Card */}
        <div className="bg-white/10 backdrop-blur-xl rounded-3xl p-8 border border-white/10 shadow-2xl">
          <div className="text-center mb-6">
            <h2 className="text-xl font-bold text-white">Welcome Back</h2>
            <p className="text-sm text-slate-400 mt-1">Sign in to your hospital dashboard</p>
          </div>

          {error && (
            <div className="mb-4 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-300 text-sm text-center">
              {error}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">Email Address</label>
              <div className="relative">
                <Building2 className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-400" />
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  className="w-full pl-11 pr-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500/50 transition-all"
                  placeholder="admin@hospital.com"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">Password</label>
              <div className="relative">
                <Shield className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-400" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  className="w-full pl-11 pr-11 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500/50 transition-all"
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-300"
                >
                  {showPassword ? <EyeOff className="w-4.5 h-4.5" /> : <Eye className="w-4.5 h-4.5" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white font-semibold rounded-xl shadow-lg shadow-emerald-500/25 flex items-center justify-center gap-2 transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed mt-6"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  Sign In
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-sm text-slate-400">
              Don't have an account?{' '}
              <button onClick={onSwitchToRegister} className="text-emerald-400 hover:text-emerald-300 font-semibold transition-colors">
                Register Hospital
              </button>
            </p>
          </div>

          {/* Demo credentials */}
          <div className="mt-6 p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
            <p className="text-xs font-semibold text-emerald-400 mb-2">🔑 Demo Credentials</p>
            <div className="space-y-1">
              <p className="text-xs text-slate-400">Email: <span className="text-emerald-300 font-mono">demo@healthlinka.com</span></p>
              <p className="text-xs text-slate-400">Password: <span className="text-emerald-300 font-mono">demo123</span></p>
            </div>
            <p className="text-xs text-slate-500 mt-2 italic">Or use any email/password to sign in</p>
          </div>
        </div>
      </div>
    </div>
  );
}
