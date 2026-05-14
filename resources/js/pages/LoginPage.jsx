import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../utils/api";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("patient"); // role selector
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");

    try {
      // Send login request to backend including role
      const res = await api.post("/login", { email, password, role });

      const userData = res.data.user;
      const token = res.data.token;

      if (!token) {
        // Handle pending doctors
        if (userData.role === "doctor" && !userData.is_approved) {
          localStorage.setItem(
            "user",
            JSON.stringify({ ...userData, roles: ["doctor"] })
          );
          navigate("/doctor/pending");
          return;
        }

        setError("Login failed. Invalid credentials or pending approval.");
        return;
      }

      const roles = [userData.role.toLowerCase()];
      const normalizedUser = { ...userData, roles };

      localStorage.setItem("auth_token", token);
      localStorage.setItem("user", JSON.stringify(normalizedUser));

      if (roles.includes("admin")) navigate("/admin/dashboard");
      else if (roles.includes("doctor"))
        navigate(userData.is_approved ? "/doctor/dashboard" : "/doctor/pending");
      else navigate("/patient/dashboard");

    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || "Login failed. Check your credentials.");
    }
  };

  return (
    <form
      onSubmit={handleLogin}
      className="bg-white p-6 rounded-2xl shadow w-full max-w-md mx-auto space-y-4"
    >
      <h1 className="text-2xl font-bold text-gray-800">Login</h1>

      {error && <p className="text-red-500 text-sm">{error}</p>}

      <input
        type="email"
        placeholder="Email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        className="w-full p-3 border rounded-lg"
        required
      />

      <input
        type="password"
        placeholder="Password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        className="w-full p-3 border rounded-lg"
        required
      />

      <select
        value={role}
        onChange={(e) => setRole(e.target.value)}
        className="w-full p-3 border rounded-lg"
      >
        <option value="patient">Patient</option>
        <option value="doctor">Doctor</option>
        <option value="admin">Admin</option>
      </select>

      <button className="w-full py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition">
        Login
      </button>
    </form>
  );
};

export default Login;