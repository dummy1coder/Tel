import React, { useEffect, useState } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";

// Public Pages
import Login from "./pages/LoginPage";
import Register from "./pages/RegisterPage";
import LandingPage from "./pages/LandingPage";
import PublicLayout from "./layouts/PublicLayout";
import AuthLayout from "./layouts/AuthLayout";

// Doctor Pages
import DoctorDashboard from "./pages/doctor/Dashboard";
import DoctorAppointments from "./pages/doctor/Appointments";
import DoctorProfile from "./pages/doctor/Profile";
import DoctorPatients from "./pages/doctor/Patients";
import PatientDetails from "./pages/doctor/PatientDetails";
import DoctorMessages from "./pages/doctor/Messages";
import DoctorMedicalRecords from "./pages/doctor/Medical-Records";
import DoctorSettings from "./pages/doctor/Settings";
import DoctorPending from "./pages/doctor/PendingApproval";

// Patient Pages
import PatientDashboard from "./pages/patient/Dashboard";
import PatientDashboardOverview from "./pages/patient/DashboardOverview";
import PatientAppointments from "./pages/patient/Appointments";
import PatientRecords from "./pages/patient/MedicalRecords";
import PatientMessages from "./pages/patient/Messages";

// Admin Pages
import AdminDashboard from "./pages/admin/Dashboard";
import Doctors from "./pages/admin/Doctors";
import AdminUsers from "./pages/admin/Users";
import AdminAppointments from "./pages/admin/Appointments";
import AdminSettings from "./pages/admin/SystemSettings";
import Admins from "./pages/admin/Admin";
import AuditLogs from "./pages/admin/AuditLogs";

// Layouts
import DoctorLayout from "./layouts/DoctorLayout";
import PatientLayout from "./layouts/PatientLayout";
import AdminLayout from "./layouts/AdminLayout";

// Components
import ProtectedRoute from "./components/ProtectedRoute";

const App = () => {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const storedUser = JSON.parse(localStorage.getItem("user"));
    if (storedUser) setUser(storedUser);
  }, []);

  return (
    <Router>
      <Routes>
        {/* ---------------- PUBLIC ROUTES ---------------- */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={<LandingPage />} />
        </Route>

        <Route element={<AuthLayout />}>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
        </Route>

        {/* ---------------- DOCTOR ROUTES ---------------- */}
        <Route
          path="/doctor/pending"
          element={
            <ProtectedRoute role="doctor" allowPending={true}>
              <DoctorPending />
            </ProtectedRoute>
          }
        />

        <Route
          path="/doctor/*"
          element={
            <ProtectedRoute role="doctor">
              <DoctorLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<DoctorDashboard />} />
          <Route path="dashboard" element={<DoctorDashboard />} />
          <Route path="appointments" element={<DoctorAppointments />} />
          <Route path="profile" element={<DoctorProfile />} />
          <Route path="patients" element={<DoctorPatients />} />
          <Route path="patients/:id" element={<PatientDetails />} />
          <Route path="messages" element={<DoctorMessages />} />
          <Route path="messages/:patientId" element={<DoctorMessages />} />
          <Route path="medical-records" element={<DoctorMedicalRecords />} />
          <Route path="settings" element={<DoctorSettings />} />
        </Route>

        {/* ---------------- PATIENT ROUTES ---------------- */}
        <Route
          path="/patient/*"
          element={
            <ProtectedRoute role="patient">
              <PatientLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<PatientDashboard />} />
          <Route path="dashboard" element={<PatientDashboard />} />
          <Route path="dashboard/overview" element={<PatientDashboardOverview />} />
          <Route path="appointments" element={<PatientAppointments />} />
          <Route path="messages" element={<PatientMessages />} />
          <Route path="medical-records" element={<PatientRecords />} />
        </Route>

        {/* ---------------- ADMIN ROUTES ---------------- */}
        <Route
          path="/admin/*"
          element={
            <ProtectedRoute role="admin">
              <AdminLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<AdminDashboard />} />
          <Route path="dashboard" element={<AdminDashboard />} />
          <Route path="admins" element={<Admins />} />
          <Route path="doctors" element={<Doctors />} />
          <Route path="users" element={<AdminUsers />} />
          <Route path="appointments" element={<AdminAppointments />} />
          <Route path="systemsettings" element={<AdminSettings />} />
          <Route path="audit-logs" element={<AuditLogs />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
};

export default App;
