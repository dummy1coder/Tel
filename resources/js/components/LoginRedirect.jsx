import { Navigate } from "react-router-dom";
import LoginPage from "../pages/LoginPage";

const LoginRedirect = () => {
  const user = JSON.parse(localStorage.getItem("user"));

  // Show login page if no user, token, or role
  if (!user?.token || !user?.role) return <LoginPage />;

  // Redirect based on role
  switch (user.role) {
    case "patient":
      return <Navigate to="/patient/dashboard" replace />;
    case "doctor":
      return <Navigate to="/doctor/dashboard" replace />;
    case "admin":
      return <Navigate to="/admin/dashboard" replace />;
    default:
      return <LoginPage />;
  }
};

export default LoginRedirect;
