import type { ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../AuthContext";

function Loading() {
  return (
    <div className="loading" role="status" aria-label="Loading">
      <span className="loading-bar" />
    </div>
  );
}

// Only for logged-in people. Everyone else goes to the login page.
export function ProtectedRoute({ children }: { children: ReactNode }) {
  const { status } = useAuth();
  if (status === "loading") return <Loading />;
  if (status === "guest") return <Navigate to="/login" replace />;
  return <>{children}</>;
}

// Only for people who are not logged in (login and register pages).
export function PublicOnly({ children }: { children: ReactNode }) {
  const { status } = useAuth();
  if (status === "loading") return <Loading />;
  if (status === "authenticated") return <Navigate to="/welcome" replace />;
  return <>{children}</>;
}
