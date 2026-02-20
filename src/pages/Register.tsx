import React, { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { BookOpen, Eye, EyeOff, UserPlus, Shield, GraduationCap } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

const Register = () => {
  const { type } = useParams<{ type: 'admin' | 'student' }>();
  const isAdmin = type === 'admin';
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      toast({ title: 'Error', description: 'Passwords do not match', variant: 'destructive' });
      return;
    }
    if (password.length < 6) {
      toast({ title: 'Error', description: 'Password must be at least 6 characters', variant: 'destructive' });
      return;
    }

    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('register-user', {
        body: { email, password, full_name: fullName, role: isAdmin ? 'admin' : 'student' },
      });

      if (error) throw error;
      if (data?.error) throw new Error(data.error);

      toast({
        title: 'Account Created!',
        description: `Your ${isAdmin ? 'admin' : 'student'} account has been created. You can now log in.`,
      });
      navigate('/login');
    } catch (err: any) {
      toast({ title: 'Registration Failed', description: err.message, variant: 'destructive' });
    } finally {
      setLoading(false);
    }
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

        <div className="p-8 rounded-2xl bg-white/10 backdrop-blur text-center max-w-sm">
          <div className="p-4 rounded-full bg-white/10 inline-flex mb-4">
            {isAdmin
              ? <Shield className="w-12 h-12 text-gold" />
              : <GraduationCap className="w-12 h-12 text-gold" />
            }
          </div>
          <h3 className="text-2xl font-bold mb-2">
            {isAdmin ? 'Admin Account' : 'Student Account'}
          </h3>
          <p className="text-white/70 text-sm leading-relaxed">
            {isAdmin
              ? 'As an admin, you can manage the entire library — add books, manage students, and maintain the system.'
              : 'As a student, you can browse the library, read books, and access all available learning materials.'}
          </p>
        </div>
      </div>

      {/* Right panel */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-background">
        <div className="w-full max-w-md">
          <div className="lg:hidden flex items-center gap-2 mb-8 justify-center">
            <BookOpen className="w-8 h-8 text-navy" />
            <span className="text-2xl font-bold text-navy">E-Library</span>
          </div>

          <div className="mb-8">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-secondary mb-4">
              {isAdmin
                ? <Shield className="w-4 h-4 text-gold" />
                : <GraduationCap className="w-4 h-4 text-primary" />
              }
              <span className="text-sm font-medium font-sans-ui">
                {isAdmin ? 'Administrator' : 'Student'}
              </span>
            </div>
            <h2 className="text-3xl font-bold text-foreground mb-2">Create Account</h2>
            <p className="text-muted-foreground font-sans-ui">
              {isAdmin ? 'Register as a library administrator' : 'Join the e-library today'}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5 font-sans-ui">
                Full Name
              </label>
              <input
                type="text"
                value={fullName}
                onChange={e => setFullName(e.target.value)}
                placeholder="John Doe"
                className="w-full px-4 py-3 rounded-lg border border-border bg-card text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary transition font-sans-ui"
                required
              />
            </div>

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
                  placeholder="Min. 6 characters"
                  className="w-full px-4 py-3 pr-12 rounded-lg border border-border bg-card text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary transition font-sans-ui"
                  required
                  minLength={6}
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

            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5 font-sans-ui">
                Confirm Password
              </label>
              <input
                type="password"
                value={confirmPassword}
                onChange={e => setConfirmPassword(e.target.value)}
                placeholder="Repeat password"
                className="w-full px-4 py-3 rounded-lg border border-border bg-card text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary transition font-sans-ui"
                required
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 px-6 bg-navy text-primary-foreground rounded-lg font-semibold font-sans-ui hover:bg-navy-light transition-all duration-200 flex items-center justify-center gap-2 shadow-md disabled:opacity-60 disabled:cursor-not-allowed mt-2"
            >
              {loading ? (
                <span className="animate-spin w-5 h-5 border-2 border-white border-t-transparent rounded-full" />
              ) : (
                <>
                  <UserPlus className="w-5 h-5" />
                  Create Account
                </>
              )}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-muted-foreground font-sans-ui">
            Already have an account?{' '}
            <Link to="/login" className="text-primary font-medium hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Register;
