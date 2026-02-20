import React, { useState, useEffect } from 'react';
import { Users, GraduationCap, Mail, Calendar, Edit, Trash2, X, Save } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

interface Student {
  id: string;
  email: string;
  full_name: string | null;
  created_at: string;
}

const AdminStudents = () => {
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [editStudent, setEditStudent] = useState<Student | null>(null);
  const [editName, setEditName] = useState('');
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const { toast } = useToast();

  const fetchStudents = async () => {
    const { data: roles } = await supabase
      .from('user_roles')
      .select('user_id')
      .eq('role', 'student');

    if (roles && roles.length > 0) {
      const ids = roles.map(r => r.user_id);
      const { data: profiles } = await supabase
        .from('profiles')
        .select('*')
        .in('id', ids)
        .order('created_at', { ascending: false });
      setStudents(profiles ?? []);
    } else {
      setStudents([]);
    }
    setLoading(false);
  };

  useEffect(() => { fetchStudents(); }, []);

  const openEdit = (student: Student) => {
    setEditStudent(student);
    setEditName(student.full_name ?? '');
  };

  const saveEdit = async () => {
    if (!editStudent) return;
    setSaving(true);
    const { error } = await supabase
      .from('profiles')
      .update({ full_name: editName || null })
      .eq('id', editStudent.id);

    if (error) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    } else {
      toast({ title: 'Success', description: 'Student profile updated.' });
      setEditStudent(null);
      fetchStudents();
    }
    setSaving(false);
  };

  const deleteStudent = async (student: Student) => {
    if (!confirm(`Are you sure you want to delete ${student.full_name || student.email}? This cannot be undone.`)) return;
    setDeletingId(student.id);

    try {
      const { data: { session } } = await supabase.auth.getSession();
      const response = await supabase.functions.invoke('delete-user', {
        body: { userId: student.id },
        headers: { Authorization: `Bearer ${session?.access_token}` },
      });

      if (response.error) throw new Error(response.error.message);

      toast({ title: 'Deleted', description: 'Student has been removed.' });
      fetchStudents();
    } catch (err: any) {
      toast({ title: 'Error', description: err.message, variant: 'destructive' });
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground">Students</h1>
        <p className="text-muted-foreground font-sans-ui mt-1">{students.length} registered students</p>
      </div>

      {/* Edit Modal */}
      {editStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/30 backdrop-blur-sm p-4">
          <div className="bg-card rounded-2xl shadow-xl w-full max-w-md">
            <div className="flex items-center justify-between p-6 border-b border-border">
              <h2 className="text-xl font-bold text-foreground">Edit Student</h2>
              <button onClick={() => setEditStudent(null)} className="text-muted-foreground hover:text-foreground transition">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-1.5 font-sans-ui">Email</label>
                <input
                  type="text"
                  value={editStudent.email}
                  disabled
                  className="w-full px-4 py-2.5 rounded-lg border border-border bg-muted font-sans-ui text-muted-foreground cursor-not-allowed"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-1.5 font-sans-ui">Full Name</label>
                <input
                  type="text"
                  value={editName}
                  onChange={e => setEditName(e.target.value)}
                  placeholder="Enter full name"
                  className="w-full px-4 py-2.5 rounded-lg border border-border bg-background font-sans-ui focus:outline-none focus:ring-2 focus:ring-primary/30"
                />
              </div>
              <div className="flex gap-3 pt-2">
                <button
                  onClick={() => setEditStudent(null)}
                  className="flex-1 py-2.5 rounded-xl border border-border text-foreground font-sans-ui font-medium hover:bg-secondary transition"
                >
                  Cancel
                </button>
                <button
                  onClick={saveEdit}
                  disabled={saving}
                  className="flex-1 py-2.5 rounded-xl bg-navy text-primary-foreground font-sans-ui font-medium hover:bg-navy-light transition flex items-center justify-center gap-2 disabled:opacity-60"
                >
                  {saving
                    ? <span className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full" />
                    : <><Save className="w-4 h-4" /> Save Changes</>
                  }
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {loading ? (
        <div className="space-y-3">
          {[...Array(5)].map((_, i) => <div key={i} className="h-16 bg-muted rounded-xl animate-pulse" />)}
        </div>
      ) : students.length === 0 ? (
        <div className="text-center py-20 text-muted-foreground font-sans-ui">
          <Users className="w-16 h-16 mx-auto mb-4 opacity-20" />
          <p className="text-lg">No students registered yet</p>
        </div>
      ) : (
        <div className="bg-card rounded-2xl border border-border shadow-sm overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border bg-secondary/50">
                <th className="text-left px-6 py-4 text-sm font-semibold text-muted-foreground font-sans-ui">Student</th>
                <th className="text-left px-6 py-4 text-sm font-semibold text-muted-foreground font-sans-ui hidden md:table-cell">Email</th>
                <th className="text-left px-6 py-4 text-sm font-semibold text-muted-foreground font-sans-ui hidden lg:table-cell">Joined</th>
                <th className="text-left px-6 py-4 text-sm font-semibold text-muted-foreground font-sans-ui">Status</th>
                <th className="text-left px-6 py-4 text-sm font-semibold text-muted-foreground font-sans-ui">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {students.map(student => (
                <tr key={student.id} className="hover:bg-secondary/30 transition">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-navy flex items-center justify-center shrink-0">
                        <GraduationCap className="w-4 h-4 text-gold" />
                      </div>
                      <div>
                        <p className="font-medium text-foreground">{student.full_name || 'Unknown'}</p>
                        <p className="text-xs text-muted-foreground font-sans-ui md:hidden">{student.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 hidden md:table-cell">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground font-sans-ui">
                      <Mail className="w-4 h-4" />
                      {student.email}
                    </div>
                  </td>
                  <td className="px-6 py-4 hidden lg:table-cell">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground font-sans-ui">
                      <Calendar className="w-4 h-4" />
                      {new Date(student.created_at).toLocaleDateString()}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium font-sans-ui bg-secondary text-secondary-foreground">
                      Active
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => openEdit(student)}
                        className="p-1.5 rounded-lg hover:bg-secondary text-muted-foreground hover:text-foreground transition"
                        title="Edit student"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => deleteStudent(student)}
                        disabled={deletingId === student.id}
                        className="p-1.5 rounded-lg hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition disabled:opacity-50"
                        title="Delete student"
                      >
                        {deletingId === student.id
                          ? <span className="animate-spin w-4 h-4 border-2 border-destructive border-t-transparent rounded-full inline-block" />
                          : <Trash2 className="w-4 h-4" />
                        }
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default AdminStudents;
