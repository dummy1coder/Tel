import { Outlet, NavLink, useNavigate } from "react-router-dom";
import {
  HomeIcon,
  UserGroupIcon,
  BellIcon,
  CalendarDaysIcon,
  ChatBubbleLeftRightIcon,
  Cog6ToothIcon,
  DocumentTextIcon
} from "@heroicons/react/24/outline";

import Topbar from "../components/navbars/DoctorNavbar";

const DoctorLayout = () => {
  const navigate = useNavigate();

  const linkClass =
    "flex items-center gap-3 px-4 py-3 text-gray-600 hover:bg-blue-50 hover:text-blue-600 rounded-lg transition";
  const activeClass = "bg-blue-100 text-blue-600 font-medium";

  const doctorName =
    JSON.parse(localStorage.getItem("user"))?.full_name || "Doctor";

  // 🔴 LOGOUT
  const handleLogout = async () => {
    try {
      const user = JSON.parse(localStorage.getItem("user"));
      await fetch("/api/logout", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${user?.token}`,
          "Content-Type": "application/json",
        },
      });
    } catch (err) {
      console.log("Logout API failed, clearing locally");
    }
    localStorage.clear();
    window.location.href = "/login";
  };

  const handleProfile = () => navigate("/doctor/profile");

  return (
    <div className="flex flex-col min-h-screen bg-gray-100">
      <Topbar doctorName={doctorName} onLogout={handleLogout} onProfile={handleProfile} />

      <div className="flex flex-1 overflow-hidden">
        <aside className="w-64 bg-white border-r p-4 flex flex-col overflow-y-auto">
          <h1 className="text-2xl font-bold text-blue-600 mb-6">TeleMed</h1>

          <NavLink
            to="/doctor/dashboard"
            className={({ isActive }) => `${linkClass} ${isActive ? activeClass : ""}`}
          >
            <HomeIcon className="w-5 h-5" /> Dashboard
          </NavLink>

          <NavLink
            to="/doctor/patients"
            className={({ isActive }) => `${linkClass} ${isActive ? activeClass : ""}`}
          >
            <UserGroupIcon className="w-5 h-5" /> My Patients
          </NavLink>

          <NavLink
            to="/doctor/appointments"
            className={({ isActive }) => `${linkClass} ${isActive ? activeClass : ""}`}
          >
            <CalendarDaysIcon className="w-5 h-5" /> Appointments
          </NavLink>

          <NavLink
            to="/doctor/messages"
            className={({ isActive }) => `${linkClass} ${isActive ? activeClass : ""}`}
          >
            <ChatBubbleLeftRightIcon className="w-5 h-5" /> Messages
          </NavLink>

          <NavLink
            to="/doctor/medical-records"
            className={({ isActive }) => `${linkClass} ${isActive ? activeClass : ""}`}
          >
            <DocumentTextIcon className="w-5 h-5" /> Medical Records
          </NavLink>

          <NavLink
            to="/doctor/settings"
            className={({ isActive }) => `${linkClass} ${isActive ? activeClass : ""}`}
          >
            <Cog6ToothIcon className="w-5 h-5" /> Settings
          </NavLink>

          {/* Logout */}
          <div className="mt-auto p-2">
            <button
              onClick={handleLogout}
              className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg transition"
            >
              Logout
            </button>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto bg-gray-50 p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default DoctorLayout;
