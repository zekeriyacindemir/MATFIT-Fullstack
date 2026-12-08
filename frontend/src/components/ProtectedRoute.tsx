import { Navigate, useLocation } from "react-router-dom";
import type { ReactNode } from "react";
import { useAuth } from "../context/AuthContext";
import { PageLoader } from "./States";

/** Giriş yapmamış kullanıcıyı giriş sayfasına yönlendirir, sonra geri döndürür */
export default function ProtectedRoute({ children }: { children: ReactNode }) {
  const { isAuthed, loading } = useAuth();
  const location = useLocation();
  if (loading) return <PageLoader />;
  if (!isAuthed) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  return <>{children}</>;
}

/** Sadece yöneticiler girebilir; diğerleri panele döner */
export function AdminRoute({ children }: { children: ReactNode }) {
  const { isAuthed, loading, user } = useAuth();
  const location = useLocation();
  if (loading) return <PageLoader />;
  if (!isAuthed) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (user?.role !== "admin") return <Navigate to="/dashboard" replace />;
  return <>{children}</>;
}

/** Giriş yapmış kullanıcı giriş/kayıt sayfalarına girmesin */
export function GuestRoute({ children }: { children: ReactNode }) {
  const { isAuthed, loading } = useAuth();
  if (loading) return <PageLoader />;
  if (isAuthed) return <Navigate to="/dashboard" replace />;
  return <>{children}</>;
}
