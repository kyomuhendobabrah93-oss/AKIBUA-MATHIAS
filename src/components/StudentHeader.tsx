import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { BookOpen, Library, User, LogOut, GraduationCap, Search } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

const navItems = [
  { href: '/library', icon: Library, label: 'Browse Books' },
  { href: '/library/profile', icon: User, label: 'My Profile' },
];

const StudentHeader: React.FC = () => {
  const location = useLocation();
  const { user, signOut } = useAuth();

  return (
    <header className="sticky top-0 z-50 bg-card border-b border-border shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 rounded-lg bg-navy">
              <BookOpen className="w-5 h-5 text-gold" />
            </div>
            <div>
              <span className="font-bold text-foreground">E-Library</span>
              <span className="hidden sm:inline text-xs text-muted-foreground font-sans-ui ml-2">
                Kinkizi Stewards College
              </span>
            </div>
          </div>

          {/* Nav */}
          <nav className="hidden md:flex items-center gap-1">
            {navItems.map(({ href, icon: Icon, label }) => {
              const active = location.pathname === href;
              return (
                <Link
                  key={href}
                  to={href}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg font-sans-ui text-sm font-medium transition-all ${
                    active
                      ? 'bg-navy text-primary-foreground'
                      : 'text-muted-foreground hover:text-foreground hover:bg-secondary'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {label}
                </Link>
              );
            })}
          </nav>

          {/* User */}
          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-2 text-sm">
              <div className="w-8 h-8 rounded-full bg-navy flex items-center justify-center">
                <GraduationCap className="w-4 h-4 text-gold" />
              </div>
              <span className="font-sans-ui text-muted-foreground text-xs truncate max-w-[120px]">
                {user?.email}
              </span>
            </div>
            <button
              onClick={signOut}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-sans-ui text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

export default StudentHeader;
