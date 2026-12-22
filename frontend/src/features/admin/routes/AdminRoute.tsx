import { useEffect } from "react";
import { isAxiosError } from "axios";
import { Link, Navigate, Outlet, useLocation } from "react-router-dom";
import { RefreshCw } from "lucide-react";
import { useAuthStore } from "../../auth/stores/auth.store";
import { useCurrentUser } from "../../user/hooks/useCurrentUser";

export function AdminRoute() {
  const location = useLocation();
  const storedUser = useAuthStore((state) => state.user);
  const setUser = useAuthStore((state) => state.setUser);
  const currentUserQuery = useCurrentUser(!storedUser);
  const user = storedUser ?? currentUserQuery.data ?? null;
  const status = isAxiosError(currentUserQuery.error)
    ? currentUserQuery.error.response?.status
    : undefined;

  useEffect(() => {
    if (currentUserQuery.data) setUser(currentUserQuery.data);
  }, [currentUserQuery.data, setUser]);

  if (!user && currentUserQuery.isPending) {
    return (
      <main className="veyora-admin-access-state" role="status" aria-live="polite">
        <span className="veyora-admin-access-state__eyebrow">veyora. admin</span>
        <p>Checking your account…</p>
      </main>
    );
  }

  if (!user && (status === 401 || status === 403)) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  if (!user && currentUserQuery.isError) {
    return (
      <main className="veyora-admin-access-state" role="alert">
        <span className="veyora-admin-access-state__eyebrow">veyora. admin</span>
        <h1>We couldn’t verify your account</h1>
        <p>Check your connection and try again.</p>
        <button type="button" onClick={() => void currentUserQuery.refetch()}>
          <RefreshCw size={15} aria-hidden="true" /> Try again
        </button>
        <Link to="/">Return to the store</Link>
      </main>
    );
  }

  if (!user) return <Navigate to="/login" replace state={{ from: location }} />;
  if (user.role !== "ADMIN") return <Navigate to="/" replace />;

  return <Outlet />;
}
