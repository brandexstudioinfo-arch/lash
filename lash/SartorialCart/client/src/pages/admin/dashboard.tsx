import { useEffect } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useLocation } from "wouter";
import AdminTabs from "@/components/admin/admin-tabs";

export default function AdminDashboard() {
  const { user, logout, isAuthLoaded } = useAuth();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (isAuthLoaded && (!user || user.role !== "admin")) {
      setLocation("/admin/login");
    }
  }, [user, setLocation, isAuthLoaded]);

  if (!isAuthLoaded) {
    return (
      <div className="py-20 px-4 text-center">
        <p>Loading...</p>
      </div>
    );
  }

  if (!user || user.role !== "admin") {
    return null;
  }

  return (
    <section className="py-20 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-light tracking-wide">ADMIN DASHBOARD</h1>
          <button
            onClick={logout}
            className="text-muted-foreground hover:text-foreground transition-colors"
            data-testid="button-admin-logout"
          >
            Logout
          </button>
        </div>

        <AdminTabs />
      </div>
    </section>
  );
}
