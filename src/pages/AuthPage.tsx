import { useState } from 'react';
import { Leaf, Mail, Lock, User, Loader2, AlertCircle, Sprout, TrendingUp, Shield } from 'lucide-react';
import { useAuth } from '../lib/auth';

export default function AuthPage() {
  const { signIn, signUp } = useAuth();
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const result =
      mode === 'signin'
        ? await signIn(email, password)
        : await signUp(email, password, name);

    if (result.error) {
      setError(result.error);
      setLoading(false);
    }
    // On success, onAuthStateChange in AuthProvider will update the session
  };

  return (
    <div className="min-h-screen flex">
      {/* Left side - branding */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-brand-600 via-brand-700 to-brand-800 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full -translate-y-40 translate-x-40" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-sky-400/20 rounded-full translate-y-32 -translate-x-32" />
        <div className="absolute top-1/3 left-1/4 w-32 h-32 bg-amber-400/10 rounded-full" />

        <div className="relative z-10 flex flex-col justify-center px-16 text-white">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-14 h-14 rounded-2xl bg-white/20 backdrop-blur flex items-center justify-center">
              <Leaf className="w-8 h-8 text-white" />
            </div>
            <div>
              <h1 className="font-display font-bold text-2xl">AgriVision AI</h1>
              <p className="text-brand-100 text-sm">Crop Intelligence Platform</p>
            </div>
          </div>

          <h2 className="font-display font-bold text-4xl leading-tight mb-4">
            Smart Farming<br />Starts Here
          </h2>
          <p className="text-brand-100 text-lg mb-8 max-w-md">
            Upload crop images, get AI-powered health analysis, disease detection, and yield predictions in seconds.
          </p>

          <div className="space-y-4">
            {[
              { icon: Sprout, text: 'AI crop type & growth stage detection' },
              { icon: TrendingUp, text: 'Yield predictions & health scoring' },
              { icon: Shield, text: 'Secure server-side authentication' },
            ].map((f, i) => {
              const Icon = f.icon;
              return (
                <div key={i} className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-white/15 backdrop-blur flex items-center justify-center">
                    <Icon className="w-5 h-5 text-white" />
                  </div>
                  <span className="text-brand-50">{f.text}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Right side - form */}
      <div className="flex-1 flex items-center justify-center p-8 bg-gray-50">
        <div className="w-full max-w-md">
          <div className="lg:hidden flex items-center gap-3 mb-8 justify-center">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center shadow-md">
              <Leaf className="w-7 h-7 text-white" />
            </div>
            <div>
              <h1 className="font-display font-bold text-xl text-gray-900">AgriVision AI</h1>
              <p className="text-xs text-brand-600">Crop Intelligence</p>
            </div>
          </div>

          <div className="card p-8">
            <h2 className="font-display font-bold text-2xl text-gray-900 mb-1">
              {mode === 'signin' ? 'Welcome Back' : 'Create Account'}
            </h2>
            <p className="text-sm text-gray-500 mb-6">
              {mode === 'signin'
                ? 'Sign in to access your farm dashboard'
                : 'Start your smart farming journey today'}
            </p>

            {error && (
              <div className="flex items-center gap-2 p-3 mb-4 bg-red-50 border border-red-100 rounded-xl text-sm text-red-600 animate-fade-in">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {mode === 'signup' && (
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-1.5 block">Full Name</label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                      className="input-field pl-10"
                      placeholder="Rajesh Kumar"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="text-sm font-medium text-gray-700 mb-1.5 block">Email</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="input-field pl-10"
                    placeholder="rajesh@farm.com"
                  />
                </div>
              </div>

              <div>
                <label className="text-sm font-medium text-gray-700 mb-1.5 block">Password</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    minLength={6}
                    className="input-field pl-10"
                    placeholder="••••••••"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-gradient-to-r from-brand-600 to-brand-700 text-white font-semibold rounded-xl hover:from-brand-700 hover:to-brand-800 active:scale-95 transition-all shadow-md disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    {mode === 'signin' ? 'Signing in...' : 'Creating account...'}
                  </>
                ) : (
                  mode === 'signin' ? 'Sign In' : 'Create Account'
                )}
              </button>

              {mode === 'signin' && (
                <button
                  type="button"
                  onClick={() => {
                    localStorage.setItem('agrivision_demo_mode', 'true');
                    window.location.reload();
                  }}
                  className="w-full mt-3 flex items-center justify-center gap-2 px-4 py-3 bg-white border border-gray-200 text-gray-700 font-semibold rounded-xl hover:bg-gray-50 active:scale-95 transition-all shadow-sm border-dashed"
                >
                  <Leaf className="w-5 h-5 text-brand-600 animate-pulse" />
                  <span>Demo Mode (Offline)</span>
                </button>
              )}
            </form>

            <div className="mt-6 text-center">
              <button
                onClick={() => {
                  setMode(mode === 'signin' ? 'signup' : 'signin');
                  setError(null);
                }}
                className="text-sm text-brand-600 hover:text-brand-700 font-medium"
              >
                {mode === 'signin'
                  ? "Don't have an account? Sign up"
                  : 'Already have an account? Sign in'}
              </button>
            </div>
          </div>

          <p className="text-center text-xs text-gray-400 mt-4">
            Protected by Supabase Auth with JWT validation on both client and server
          </p>
        </div>
      </div>
    </div>
  );
}
