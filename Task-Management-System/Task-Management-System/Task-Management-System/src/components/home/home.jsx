import React from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "../ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../ui/card";
import { Separator } from "../ui/separator";
import { useAuth } from "../../hooks/use-auth";

export default function Home() {
  const navigate = useNavigate();
  const { authState } = useAuth();
  const { logout } = useAuth();

  // Auto-redirect authenticated users to their respective dashboards
  React.useEffect(() => {
    if (authState.isLoading) return;
    if (authState.isAuthenticated) {
      if (authState.user?.role?.toString().toUpperCase() === 'ADMIN') navigate('/admin', { replace: true });
      else navigate('/dashboard', { replace: true });
    }
  }, [authState.isLoading, authState.isAuthenticated, authState.user, navigate]);

  return (
    <div className="w-full h-full bg-background" style={{minHeight: '100vh'}}>
      <header className="border-b bg-card w-full">
        <div className="w-full h-14 flex items-center justify-between px-6">
          <h1 className="text-xl font-semibold">Task Management System</h1>
          <div className="flex gap-2">
            {authState.isAuthenticated ? (
              <>
                {authState.user?.role?.toString().toUpperCase() === 'ADMIN' ? (
                  <Button onClick={() => navigate("/admin")}>Go to Admin</Button>
                ) : (
                  <Button onClick={() => navigate("/dashboard")}>Go to Dashboard</Button>
                )}
                <Button variant="outline" onClick={() => { logout(); navigate('/'); }}>Sign Out</Button>
              </>
            ) : (
              <>
                <Button variant="outline" onClick={() => navigate("/login")}>Sign In</Button>
                <Button onClick={() => navigate("/register")}>Create Account</Button>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="w-full bg-background flex items-center justify-center" style={{height: 'calc(100vh - 3.5rem)', overflowY: 'auto'}}>
        <div className="w-full max-w-4xl px-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-3xl">Organize. Collaborate. Deliver.</CardTitle>
              <CardDescription>Modern task tracking with team collaboration, progress insights, and role-based access.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-3">
                {authState.isAuthenticated ? (
                  authState.user?.role?.toString().toUpperCase() === 'ADMIN' ? (
                    <Button onClick={() => navigate("/admin")}>Open Admin</Button>
                  ) : (
                    <Button onClick={() => navigate("/dashboard")}>Open Dashboard</Button>
                  )
                ) : (
                  <>
                    <Button onClick={() => navigate("/login")}>
                      Get Started
                    </Button>
                    <Button variant="outline" onClick={() => navigate("/register")}>
                      Create a free account
                    </Button>
                  </>
                )}
              </div>
              <Separator className="my-6" />
              <ul className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-muted-foreground">
                <li className="border rounded-md p-4 bg-card/50">
                  ✓ Create and manage your daily tasks efficiently
                </li>
                <li className="border rounded-md p-4 bg-card/50">
                  ✓ Track progress and update task status in real-time
                </li>
                <li className="border rounded-md p-4 bg-card/50">
                  ✓ Collaborate with team members on shared projects
                </li>
                <li className="border rounded-md p-4 bg-card/50">
                  ✓ Get insights into your productivity and performance
                </li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
