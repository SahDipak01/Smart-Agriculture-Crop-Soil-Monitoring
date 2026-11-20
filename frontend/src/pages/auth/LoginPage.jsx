import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Sprout, Lock, Mail, ArrowRight, Shield, Briefcase, User, Sparkles } from 'lucide-react';
import Button from '../../components/common/Button';
import AlertBanner from '../../components/common/AlertBanner';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const { redirectUrl } = await login(email, password);
      navigate(redirectUrl || '/farmer/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const setDemoCredentials = (demoEmail, demoPass) => {
    setEmail(demoEmail);
    setPassword(demoPass);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <Link to="/" className="inline-flex items-center gap-2 mb-4">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-500 to-green-700 flex items-center justify-center text-white shadow-lg shadow-emerald-600/30">
            <Sprout className="w-7 h-7" />
          </div>
        </Link>
        <h2 className="text-2xl lg:text-3xl font-black text-slate-900 tracking-tight">
          Welcome to AgriSmart
        </h2>
        <p className="mt-1 text-xs text-slate-500">
          Sign in to access your farm records, soil tests, and agricultural advisories
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-4 shadow-xl shadow-slate-200/50 sm:rounded-3xl sm:px-10 border border-slate-200">
          {error && (
            <div className="mb-5">
              <AlertBanner type="error" message={error} onDismiss={() => setError(null)} />
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1">
                Email Address
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Mail className="w-4 h-4" />
                </div>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="e.g. farmer.ramesh@smartagri.com"
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1">
                Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white transition-all"
                />
              </div>
            </div>

            <div className="pt-2">
              <Button type="submit" loading={loading} className="w-full">
                Sign In to Platform <ArrowRight className="w-4 h-4 ml-1" />
              </Button>
            </div>
          </form>

          {/* Quick Demo Credentials Strip */}
          <div className="mt-6 pt-5 border-t border-slate-100">
            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700 mb-2.5">
              <Sparkles className="w-3.5 h-3.5 text-emerald-600" /> One-Click Quick Fill Demo Logins:
            </div>
            <div className="grid grid-cols-2 gap-2 text-[11px]">
              <button
                type="button"
                onClick={() => setDemoCredentials('farmer.ramesh@smartagri.com', 'farmer123')}
                className="p-2 text-left bg-emerald-50/60 hover:bg-emerald-100/60 border border-emerald-200/60 rounded-xl transition-colors text-emerald-900"
              >
                <span className="font-bold block flex items-center gap-1"><User className="w-3 h-3 text-emerald-700" /> Farmer Ramesh</span>
                <span className="text-[10px] text-emerald-700">farmer.ramesh@smartagri.com</span>
              </button>

              <button
                type="button"
                onClick={() => setDemoCredentials('officer@smartagri.com', 'officer123')}
                className="p-2 text-left bg-blue-50/60 hover:bg-blue-100/60 border border-blue-200/60 rounded-xl transition-colors text-blue-900"
              >
                <span className="font-bold block flex items-center gap-1"><Briefcase className="w-3 h-3 text-blue-700" /> Agri Officer</span>
                <span className="text-[10px] text-blue-700">officer@smartagri.com</span>
              </button>

              <button
                type="button"
                onClick={() => setDemoCredentials('admin@smartagri.com', 'admin123')}
                className="p-2 text-left bg-purple-50/60 hover:bg-purple-100/60 border border-purple-200/60 rounded-xl transition-colors text-purple-900"
              >
                <span className="font-bold block flex items-center gap-1"><Shield className="w-3 h-3 text-purple-700" /> System Admin</span>
                <span className="text-[10px] text-purple-700">admin@smartagri.com</span>
              </button>

              <button
                type="button"
                onClick={() => setDemoCredentials('farmer.sunita@smartagri.com', 'farmer123')}
                className="p-2 text-left bg-amber-50/60 hover:bg-amber-100/60 border border-amber-200/60 rounded-xl transition-colors text-amber-900"
              >
                <span className="font-bold block flex items-center gap-1"><User className="w-3 h-3 text-amber-700" /> Farmer Sunita</span>
                <span className="text-[10px] text-amber-700">Organic farming profile</span>
              </button>
            </div>
          </div>

          {/* Registration Links */}
          <div className="mt-6 pt-4 border-t border-slate-100 text-center space-y-2">
            <p className="text-xs text-slate-500">
              New farmer?{' '}
              <Link to="/register" className="font-bold text-emerald-600 hover:text-emerald-700">
                Register free account
              </Link>
            </p>
            <p className="text-xs text-slate-500">
              Agricultural Extension Officer?{' '}
              <Link to="/register/officer" className="font-bold text-blue-600 hover:text-blue-700">
                Submit officer application
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
