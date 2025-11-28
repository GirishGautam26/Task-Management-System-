import React from 'react';
import { BrowserRouter as Router, Routes, Route, useNavigate, Navigate, useLocation } from 'react-router-dom';
import { SidebarProvider } from './components/ui/sidebar.jsx';
import { AuthProvider } from './hooks/use-auth.jsx';
import './App.css';

// Import your main pages/components
import AdminDashboard from './components/admin/admin-dashboard.jsx';
import TaskAssignment from './components/admin/task-assignment-fixed.jsx';
import UserManagement from './components/admin/user-management.jsx';
import UserDashboard from './components/dashboard/user-dashboard.jsx';
import StatsOverview from './components/dashboard/stats-overview.jsx';
import TaskCard from './components/dashboard/task-card.jsx';
import LoginForm from './components/auth/login-form.jsx';
import RegisterForm from './components/auth/register-form.jsx';
import Sidebar from './components/ui/sidebar.jsx';
import { useAuth } from './hooks/use-auth.jsx';
import Home from './components/home/home.jsx';
import { ToastProvider, ToastViewport, Toast, ToastTitle, ToastDescription, ToastClose } from './components/ui/toast.jsx';

function RequireAuth({ children }) {
  const { authState } = useAuth();
  const location = useLocation();
  // Show a simple loader while auth initializes to avoid a blank page
  if (authState.isLoading) {
    return (
      <div className="min-h-screen grid place-items-center">
        <div className="flex items-center gap-3 text-muted-foreground">
          <div className="h-5 w-5 rounded-full border-2 border-primary border-t-transparent animate-spin" />
          <span>Loading…</span>
        </div>
      </div>
    );
  }
  if (!authState.isAuthenticated) {
    // Go to /login so the proper route renders and the layout centers the page
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }
  return children;
}

function AdminOnly({ children }) {
  const { authState } = useAuth();
  if (!authState.isAuthenticated) return <Navigate to="/login" replace />;
  if (authState.user?.role?.toString().toUpperCase() !== 'ADMIN') return <Navigate to="/dashboard" replace />;
  return children;
}

function UserOnly({ children }) {
  const { authState } = useAuth();
  if (!authState.isAuthenticated) return <Navigate to="/login" replace />;
  if (authState.user?.role?.toString().toUpperCase() === 'ADMIN') return <Navigate to="/admin" replace />;
  return children;
}

function App() {
  return (
    <>
      <SidebarProvider>
        <AuthProvider>
          <Router>
            <AuthAwareLayout>
              <Routes>
                {/* Public Home */}
                <Route path="/" element={<Home />} />

                {/* Auth pages with navigation wiring */}
                <Route
                  path="/login"
                  element={<LoginRoute />}
                />
                <Route
                  path="/register"
                  element={<RegisterRoute />}
                />

                {/* Protected app pages */}
                <Route path="/dashboard" element={
                  <UserOnly>
                    <UserDashboard />
                  </UserOnly>
                } />
                <Route path="/admin" element={
                  <AdminOnly>
                    <AdminDashboard />
                  </AdminOnly>
                } />
                <Route path="/admin/tasks" element={
                  <AdminOnly>
                    <TaskAssignment />
                  </AdminOnly>
                } />
                <Route path="/admin/users" element={
                  <AdminOnly>
                    <UserManagement />
                  </AdminOnly>
                } />
                <Route path="/stats" element={
                  <UserOnly>
                    <StatsOverview />
                  </UserOnly>
                } />
                <Route path="/task/:id" element={
                  <UserOnly>
                    <TaskCard />
                  </UserOnly>
                } />
                {/* 404 Not Found */}
                <Route path="*" element={<NotFoundRoute />} />
              </Routes>
            </AuthAwareLayout>
          </Router>
        </AuthProvider>
      </SidebarProvider>
    </>
  );
}

// Wraps children with a clean layout
function AuthAwareLayout({ children }) {
  const { authState } = useAuth();
  const location = useLocation();
  const centerWhenLoggedOut = ["/login", "/register"];
  const isPublic = !authState.isAuthenticated && centerWhenLoggedOut.includes(location.pathname);

  return (
    <div className="w-full min-h-screen bg-background">
      <main className="w-full h-full">
        {children}
      </main>
    </div>
  );
}

// Route elements that wire up navigation between auth pages
function LoginRoute() {
  const navigate = useNavigate();
  const [toastOpen, setToastOpen] = React.useState(false);
  const [toastMsg, setToastMsg] = React.useState('');
  return (
    <ToastProvider>
      <div className="auth-card">
      <LoginForm
        onSuccess={() => {
          setToastMsg('Signed in successfully');
          setToastOpen(true);
          setTimeout(() => {
            try {
              const raw = localStorage.getItem('current_user');
              const user = raw ? JSON.parse(raw) : null;
              console.log('Navigation check - User:', user);
              console.log('Navigation check - User role:', user?.role);
              console.log('Navigation check - Role type:', typeof user?.role);
              if (user?.role?.toString().toUpperCase() === 'ADMIN') {
                console.log('Navigating to admin dashboard');
                navigate('/admin');
              } else {
                console.log('Navigating to user dashboard');
                navigate('/dashboard');
              }
            } catch (_) {
              console.log('Error parsing user, going to dashboard');
              navigate('/dashboard');
            }
          }, 700);
        }}
        onSwitchToRegister={() => navigate('/register')}
      />
      </div>
      <Toast open={toastOpen} onOpenChange={setToastOpen}>
        <ToastTitle>Success</ToastTitle>
        <ToastDescription>{toastMsg}</ToastDescription>
        <ToastClose />
      </Toast>
      <ToastViewport />
    </ToastProvider>
  );
}

function RegisterRoute() {
  const navigate = useNavigate();
  const [toastOpen, setToastOpen] = React.useState(false);
  const [toastMsg, setToastMsg] = React.useState('');
  return (
    <ToastProvider>
      <div className="auth-card">
      <RegisterForm
        onSuccess={() => {
          setToastMsg('Registration successful');
          setToastOpen(true);
          setTimeout(() => navigate('/login'), 1000);
        }}
        onSwitchToLogin={() => navigate('/login')}
      />
      </div>
      <Toast open={toastOpen} onOpenChange={setToastOpen}>
        <ToastTitle>Success</ToastTitle>
        <ToastDescription>{toastMsg}</ToastDescription>
        <ToastClose />
      </Toast>
      <ToastViewport />
    </ToastProvider>
  );
}

function NotFoundRoute() {
  const navigate = useNavigate();
  const { authState } = useAuth();
  return (
    <div className="min-h-screen grid place-items-center p-6 text-center">
      <div className="space-y-4">
        <h1 className="text-3xl font-semibold">404 - Page not found</h1>
        <p className="text-muted-foreground">The page you’re looking for doesn’t exist.</p>
        <div className="flex gap-3 justify-center">
          <button className="border rounded-md px-4 py-2" onClick={() => navigate('/')}>Go Home</button>
          {authState.isAuthenticated && (
            authState.user?.role?.toString().toUpperCase() === 'ADMIN' ? (
              <button className="border rounded-md px-4 py-2" onClick={() => navigate('/admin')}>Open Admin</button>
            ) : (
              <button className="border rounded-md px-4 py-2" onClick={() => navigate('/dashboard')}>Open Dashboard</button>
            )
          )}
        </div>
      </div>
    </div>
  );
}

export default App;
