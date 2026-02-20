import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { BookOpen, LayoutDashboard, Library, Users, LogOut, Shield } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

const navItems = [
  { href: '/admin', icon: LayoutDashboard, label: 'Dashboard' },
  { href: '/admin/books', icon: Library, label: 'Books' },
  { href: '/admin/students', icon: Users, label: 'Students' },
];

const AdminSidebar: React.FC = () => {
  const location = useLocation();
  const { user, signOut } = useAuth();

  return (
    <aside className="w-64 h-screen gradient-sidebar flex flex-col fixed left-0 top-0 z-50">
      {/* Logo */}
      <div className="p-6 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-white/10">
            <BookOpen className="w-6 h-6 text-gold" />
          </div>
          <div>
            <h1 className="text-white font-bold text-lg leading-none">E-Library</h1>
            <p className="text-white/50 text-xs">Admin Panel</p>
          </div>
        </div>
      </div>

      {/* Admin badge */}
      <div className="px-4 py-3 mx-4 mt-4 rounded-xl bg-gold/15 border border-gold/20 flex items-center gap-2">
        <Shield className="w-4 h-4 text-gold shrink-0" />
        <div>
          <p className="text-white text-xs font-semibold font-sans-ui truncate">{user?.email}</p>
          <p className="text-gold text-xs font-sans-ui">Administrator</p>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-4 py-6 space-y-1">
        {navItems.map(({ href, icon: Icon, label }) => {
          const active = location.pathname === href;
          return (
            <Link
              key={href}
              to={href}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl font-sans-ui font-medium text-sm transition-all duration-200 ${
                active
                  ? 'bg-gold text-navy-light shadow-gold'
                  : 'text-white/70 hover:text-white hover:bg-white/10'
              }`}
            >
              <Icon className="w-5 h-5" />
              {label}
            </Link>
          );
        })}
      </nav>

      {/* Logout */}
      <div className="p-4 border-t border-white/10">
        <button
          onClick={signOut}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-white/70 hover:text-white hover:bg-red-500/20 transition-all font-sans-ui font-medium text-sm"
        >
          <LogOut className="w-5 h-5" />
          Sign Out
        </button>
      </div>
    </aside>
  );
};

export default AdminSidebar;
