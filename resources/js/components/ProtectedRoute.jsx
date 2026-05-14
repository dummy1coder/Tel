import React, { useEffect, useState } from "react";
import { Navigate, useLocation } from "react-router-dom";

const ProtectedRoute = ({ role, children, allowPending = false }) => {
  const location = useLocation();
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);

  useEffect(() => {
    const storedUser = JSON.parse(localStorage.getItem("user"));
    const storedToken = localStorage.getItem("auth_token");

    setUser(storedUser);
    setToken(storedToken);
    setLoading(false);
  }, []);

  if (loading) return null;

  // Not logged in
  if (!user || !token) return <Navigate to="/login" state={{ from: location }} replace />;

  const roles = user.roles || [user.role.toLowerCase()];
  const isDoctorPending = roles.includes("doctor") && !user.is_approved;

  // Pending doctor can access pending page
  if (isDoctorPending && location.pathname === "/doctor/pending") return children;

  // Redirect pending doctors to pending page
  if (isDoctorPending && !allowPending) return <Navigate to="/doctor/pending" replace />;

  // Role mismatch: redirect to appropriate dashboard
  if (role && !roles.includes(role)) {
    if (roles.includes("admin")) return <Navigate to="/admin/dashboard" replace />;
    if (roles.includes("doctor"))
      return user.is_approved
        ? <Navigate to="/doctor/dashboard" replace />
        : <Navigate to="/doctor/pending" replace />;
    if (roles.includes("patient")) return <Navigate to="/patient/dashboard" replace />;

    return <Navigate to="/login" replace />;
  }

  return children;
};

export default ProtectedRoute;