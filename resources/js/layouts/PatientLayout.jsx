import { Outlet, NavLink } from "react-router-dom";
import Topbar from "../components/navbars/PatientNavbar";

const PatientLayout = ({ children }) => {
  const baseLinkClass =
    "flex items-center gap-3 px-4 py-2 rounded hover:bg-gray-100 transition";
  const activeLinkClass = "bg-blue-100 text-blue-600 font-medium";

  const patientName =
    JSON.parse(localStorage.getItem("user"))?.full_name || "Patient";

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Topbar patientName={patientName} />

      <div className="flex flex-1">
        {/* Sidebar */}
        <aside className="w-64 bg-white border-r p-4 flex flex-col">
          <h1 className="text-2xl font-bold text-blue-600 mb-6">Patient</h1>
          <nav className="flex-1 space-y-2">
            {[
              { to: "/patient/dashboard", label: "Dashboard" },
              { to: "/patient/appointments", label: "Appointments" },
              { to: "/patient/medical-records", label: "Medical Records" },
              { to: "/patient/messages", label: "Messages" },
            ].map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                className={({ isActive }) =>
                  `${baseLinkClass} ${
                    isActive ? activeLinkClass : "text-gray-700"
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>
        </aside>

        {/* Main content */}
        <main className="flex-1 p-6">
          {children ? children : <Outlet />}
        </main>
      </div>
    </div>
  );
};

export default PatientLayout;
