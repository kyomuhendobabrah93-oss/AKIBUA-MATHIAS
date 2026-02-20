import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import Login from "./pages/Login";
import Register from "./pages/Register";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminBooks from "./pages/admin/AdminBooks";
import AdminStudents from "./pages/admin/AdminStudents";
import StudentLibrary from "./pages/student/StudentLibrary";
import StudentProfile from "./pages/student/StudentProfile";
import AdminSidebar from "./components/AdminSidebar";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const AdminLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="flex min-h-screen bg-background">
    <AdminSidebar />
    <main className="flex-1 ml-64 min-h-screen overflow-auto">
      {children}
    </main>
  </div>
);

const ProtectedAdmin: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, role, loading, roleLoading } = useAuth();
  if (loading || roleLoading) return <div className="min-h-screen flex items-center justify-center"><span className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" /></div>;
  if (!user) return <Navigate to="/login" replace />;
  if (role !== 'admin') return <Navigate to="/library" replace />;
  return <AdminLayout>{children}</AdminLayout>;
};

const ProtectedStudent: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, role, loading, roleLoading } = useAuth();
  if (loading || roleLoading) return <div className="min-h-screen flex items-center justify-center"><span className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" /></div>;
  if (!user) return <Navigate to="/login" replace />;
  if (role === 'admin') return <Navigate to="/admin" replace />;
  return <>{children}</>;
};

const HomeRedirect = () => {
  const { user, role, loading, roleLoading } = useAuth();
  if (loading || roleLoading) return <div className="min-h-screen flex items-center justify-center"><span className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" /></div>;
  if (!user) return <Navigate to="/login" replace />;
  if (role === 'admin') return <Navigate to="/admin" replace />;
  return <Navigate to="/library" replace />;
};

import React from "react";

const AppRoutes = () => (
  <Routes>
    <Route path="/" element={<HomeRedirect />} />
    <Route path="/login" element={<Login />} />
    <Route path="/register/:type" element={<Register />} />

    {/* Admin routes */}
    <Route path="/admin" element={<ProtectedAdmin><AdminDashboard /></ProtectedAdmin>} />
    <Route path="/admin/books" element={<ProtectedAdmin><AdminBooks /></ProtectedAdmin>} />
    <Route path="/admin/students" element={<ProtectedAdmin><AdminStudents /></ProtectedAdmin>} />

    {/* Student routes */}
    <Route path="/library" element={<ProtectedStudent><StudentLibrary /></ProtectedStudent>} />
    <Route path="/library/profile" element={<ProtectedStudent><StudentProfile /></ProtectedStudent>} />

    <Route path="*" element={<NotFound />} />
  </Routes>
);

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
