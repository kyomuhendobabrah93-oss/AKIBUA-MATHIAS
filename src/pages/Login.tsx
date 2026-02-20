import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { BookOpen, Eye, EyeOff, LogIn } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const { signIn, user, role, loading: authLoading, roleLoading } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  // Redirect when user + role are fully determined
  useEffect(() => {
    if (!authLoading && !roleLoading && user) {
      if (role === 'admin') navigate('/admin', { replace: true });
      else navigate('/library', { replace: true });
    }
  }, [user, role, authLoading, roleLoading, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      toast({ title: 'Error', description: 'Please fill in all fields', variant: 'destructive' });
      return;
    }
    setLoading(true);
    const { error } = await signIn(email, password);
    if (error) {
      toast({ title: 'Login Failed', description: error.message, variant: 'destructive' });
      setLoading(false);
    }
    // On success: onAuthStateChange fires → roleLoading → role set → useEffect above navigates
  };

  return (
    <div className="min-h-screen flex">
      {/* Left panel */}
      <div className="hidden lg:flex lg:w-1/2 gradient-hero flex-col items-center justify-center p-12 text-white">
        <div className="flex items-center gap-3 mb-8">
          <div className="p-3 rounded-xl bg-white/10 backdrop-blur">
            <BookOpen className="w-10 h-10 text-gold" />
          </div>
          <div>
            <h1 className="text-3xl font-bold">E-Library</h1>
            <p className="text-white/70 text-sm">Kinkizi Stewards College</p>
          </div>
        </div>
        <blockquote className="text-center max-w-sm">
          <p className="text-xl font-light italic text-white/90 leading-relaxed">
            "A reader lives a thousand lives before he dies. The man who never reads lives only one."
          </p>
          <footer className="mt-4 text-white/60 text-sm">— George R.R. Martin</footer>
        </blockquote>
        <div className="mt-12 grid grid-cols-3 gap-6 text-center">
          {[['500+', 'Books'], ['1000+', 'Students'], ['24/7', 'Access']].map(([num, label]) => (
            <div key={label} className="p-4 rounded-xl bg-white/10 backdrop-blur">
              <div className="text-2xl font-bold text-gold">{num}</div>
              <div className="text-white/70 text-sm">{label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Right panel */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-background">
        <div className="w-full max-w-md">
          {/* Mobile logo */}
          <div className="lg:hidden flex items-center gap-2 mb-8 justify-center">
            <BookOpen className="w-8 h-8 text-navy" />
            <span className="text-2xl font-bold text-navy">E-Library</span>
          </div>

          <div className="mb-8">
            <h2 className="text-3xl font-bold text-foreground mb-2">Welcome Back</h2>
            <p className="text-muted-foreground font-sans-ui">Sign in to access the library</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5 font-sans-ui">
                Email Address
              </label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="your@email.com"
                className="w-full px-4 py-3 rounded-lg border border-border bg-card text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary transition font-sans-ui"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5 font-sans-ui">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full px-4 py-3 pr-12 rounded-lg border border-border bg-card text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary transition font-sans-ui"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 px-6 bg-navy text-primary-foreground rounded-lg font-semibold font-sans-ui hover:bg-navy-light transition-all duration-200 flex items-center justify-center gap-2 shadow-md disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? (
                <span className="animate-spin w-5 h-5 border-2 border-white border-t-transparent rounded-full" />
              ) : (
                <>
                  <LogIn className="w-5 h-5" />
                  Sign In
                </>
              )}
            </button>
          </form>

          <div className="mt-8 pt-6 border-t border-border space-y-3">
            <p className="text-center text-sm text-muted-foreground font-sans-ui">
              Don't have an account?
            </p>
            <div className="grid grid-cols-2 gap-3">
              <Link
                to="/register/student"
                className="text-center py-2.5 px-4 rounded-lg border border-border text-sm font-medium font-sans-ui text-foreground hover:bg-secondary transition"
              >
                Register as Student
              </Link>
              <Link
                to="/register/admin"
                className="text-center py-2.5 px-4 rounded-lg border border-gold bg-gold/10 text-sm font-medium font-sans-ui text-foreground hover:bg-gold/20 transition"
              >
                Admin Register
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
