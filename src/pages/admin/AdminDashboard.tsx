import React, { useState, useEffect } from 'react';
import { BookOpen, Library, Users, TrendingUp, Plus } from 'lucide-react';
import { Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';

const AdminDashboard = () => {
  const [stats, setStats] = useState({ books: 0, students: 0 });
  const [recentBooks, setRecentBooks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      const [{ count: bookCount }, { count: studentCount }, { data: books }] = await Promise.all([
        supabase.from('books').select('*', { count: 'exact', head: true }),
        supabase.from('user_roles').select('*', { count: 'exact', head: true }).eq('role', 'student'),
        supabase.from('books').select('*').order('created_at', { ascending: false }).limit(5),
      ]);
      setStats({ books: bookCount ?? 0, students: studentCount ?? 0 });
      setRecentBooks(books ?? []);
      setLoading(false);
    };
    fetchStats();
  }, []);

  const statCards = [
    { label: 'Total Books', value: stats.books, icon: BookOpen, color: 'bg-navy text-primary-foreground' },
    { label: 'Total Students', value: stats.students, icon: Users, color: 'bg-accent text-accent-foreground' },
    { label: 'Categories', value: 8, icon: TrendingUp, color: 'bg-secondary text-secondary-foreground' },
    { label: 'Active Today', value: stats.students, icon: Library, color: 'bg-muted text-muted-foreground' },
  ];

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground">Dashboard</h1>
        <p className="text-muted-foreground font-sans-ui mt-1">
          Welcome to the Library Management System
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-10">
        {statCards.map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="bg-card rounded-2xl p-6 shadow-sm border border-border">
            <div className="flex items-center justify-between mb-4">
              <span className="text-sm font-medium text-muted-foreground font-sans-ui">{label}</span>
              <div className={`p-2 rounded-xl ${color}`}>
                <Icon className="w-5 h-5" />
              </div>
            </div>
            <div className="text-3xl font-bold text-foreground">
              {loading ? '—' : value}
            </div>
          </div>
        ))}
      </div>

      {/* Quick actions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-card rounded-2xl p-6 shadow-sm border border-border">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold text-foreground">Recent Books</h2>
            <Link
              to="/admin/books"
              className="text-sm text-primary font-medium font-sans-ui hover:underline"
            >
              View all →
            </Link>
          </div>
          {loading ? (
            <div className="space-y-3">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="h-14 bg-muted rounded-xl animate-pulse" />
              ))}
            </div>
          ) : recentBooks.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground font-sans-ui">
              <BookOpen className="w-12 h-12 mx-auto mb-3 opacity-30" />
              <p>No books yet. Add your first book!</p>
            </div>
          ) : (
            <div className="space-y-3">
              {recentBooks.map(book => (
                <div key={book.id} className="flex items-center gap-4 p-3 rounded-xl hover:bg-secondary transition">
                  <div className="w-10 h-14 rounded-lg bg-navy flex items-center justify-center shrink-0 overflow-hidden">
                    {book.cover_image_url
                      ? <img src={book.cover_image_url} alt={book.title} className="w-full h-full object-cover" />
                      : <BookOpen className="w-5 h-5 text-gold" />
                    }
                  </div>
                  <div className="min-w-0">
                    <p className="font-medium text-foreground truncate">{book.title}</p>
                    <p className="text-sm text-muted-foreground font-sans-ui">{book.author}</p>
                  </div>
                  <span className="ml-auto shrink-0 text-xs font-sans-ui px-2 py-1 rounded-full bg-secondary text-secondary-foreground">
                    {book.category}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-card rounded-2xl p-6 shadow-sm border border-border">
          <h2 className="text-lg font-semibold text-foreground mb-6">Quick Actions</h2>
          <div className="space-y-3">
            <Link
              to="/admin/books"
              className="flex items-center gap-3 w-full p-4 rounded-xl bg-navy text-primary-foreground hover:bg-navy-light transition font-sans-ui font-medium"
            >
              <Plus className="w-5 h-5" />
              Add New Book
            </Link>
            <Link
              to="/admin/students"
              className="flex items-center gap-3 w-full p-4 rounded-xl bg-secondary text-secondary-foreground hover:bg-muted transition font-sans-ui font-medium"
            >
              <Users className="w-5 h-5" />
              View Students
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
