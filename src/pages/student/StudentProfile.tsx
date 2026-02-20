import React, { useState, useEffect } from 'react';
import { User, Save, Loader2, GraduationCap, Mail, BadgeCheck } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import StudentHeader from '@/components/StudentHeader';

const StudentProfile = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetchProfile = async () => {
      if (!user) return;
      const { data } = await supabase
        .from('profiles')
        .select('full_name, email')
        .eq('id', user.id)
        .maybeSingle();
      if (data) {
        setFullName(data.full_name ?? '');
        setEmail(data.email ?? user.email ?? '');
      } else {
        setEmail(user.email ?? '');
      }
      setLoading(false);
    };
    fetchProfile();
  }, [user]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSaving(true);
    const { error } = await supabase
      .from('profiles')
      .update({ full_name: fullName })
      .eq('id', user.id);

    if (error) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    } else {
      toast({ title: 'Profile updated', description: 'Your name has been saved successfully.' });
    }
    setSaving(false);
  };

  return (
    <div className="min-h-screen bg-background">
      <StudentHeader />

      <main className="max-w-2xl mx-auto px-4 sm:px-6 py-10">
        {/* Header banner */}
        <div className="gradient-hero rounded-2xl p-8 mb-8 text-white flex items-center gap-5">
          <div className="w-16 h-16 rounded-full bg-white/20 flex items-center justify-center flex-shrink-0">
            <GraduationCap className="w-8 h-8 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">My Profile</h1>
            <p className="text-white/70 font-sans-ui text-sm mt-0.5">
              Manage your personal information
            </p>
          </div>
        </div>

        {loading ? (
          <div className="bg-card rounded-2xl border border-border p-8 flex justify-center">
            <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
          </div>
        ) : (
          <form onSubmit={handleSave} className="bg-card rounded-2xl border border-border shadow-sm overflow-hidden">
            <div className="p-6 border-b border-border">
              <h2 className="text-lg font-semibold text-foreground flex items-center gap-2">
                <User className="w-5 h-5 text-muted-foreground" />
                Account Details
              </h2>
            </div>

            <div className="p-6 space-y-5">
              {/* Full Name */}
              <div>
                <label className="block text-sm font-medium text-foreground mb-1.5 font-sans-ui">
                  Full Name
                </label>
                <input
                  type="text"
                  value={fullName}
                  onChange={e => setFullName(e.target.value)}
                  placeholder="Enter your full name"
                  className="w-full px-4 py-2.5 rounded-lg border border-border bg-background font-sans-ui text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 transition"
                />
              </div>

              {/* Email (read-only) */}
              <div>
                <label className="block text-sm font-medium text-foreground mb-1.5 font-sans-ui">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <input
                    type="email"
                    value={email}
                    readOnly
                    className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-border bg-muted font-sans-ui text-muted-foreground cursor-not-allowed"
                  />
                </div>
                <p className="text-xs text-muted-foreground font-sans-ui mt-1">
                  Email cannot be changed. Contact your administrator if needed.
                </p>
              </div>

              {/* Role badge */}
              <div className="flex items-center gap-2 p-3 rounded-xl bg-secondary border border-border">
                <BadgeCheck className="w-4 h-4 text-navy" />
                <span className="text-sm font-sans-ui text-foreground">Role: <strong>Student</strong></span>
              </div>
            </div>

            <div className="p-6 border-t border-border">
              <button
                type="submit"
                disabled={saving}
                className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-navy text-primary-foreground font-sans-ui font-medium hover:bg-navy-light transition disabled:opacity-60"
              >
                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>
        )}
      </main>
    </div>
  );
};

export default StudentProfile;
