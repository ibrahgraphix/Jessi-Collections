// src/components/ProtectedRoute.tsx
import React from "react";
import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/authContext";

type ProtectedRouteProps = {
  redirectTo?: string;
  children?: React.ReactNode;
};

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  redirectTo = "/login",
  children,
}) => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return <div className="p-4 text-center text-white">Loading...</div>;
  }

  if (!isAuthenticated) {
    return <Navigate to={redirectTo} replace />;
  }

  if (children) return <>{children}</>;
  return <Outlet />;
};
