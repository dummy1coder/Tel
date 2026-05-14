import { NavLink } from "react-router-dom";

const PatientSidebar = () => {
  const baseLinkClass = "block p-2 rounded hover:bg-gray-100 cursor-pointer";
  const activeLinkClass = "bg-blue-100 text-blue-700 font-medium";

  const links = [
    { to: "/patient/dashboard", label: "Dashboard" },
    { to: "/patient/appointments", label: "Appointments" },
    { to: "/patient/medical-records", label: "Medical Records" },
    { to: "/patient/messages", label: "Messages" },
    { to: "/patient/settings", label: "Settings" },
  ];

  return (
    <aside className="w-64 bg-white border-r">
      <div className="p-6">
        <h2 className="text-2xl font-bold text-blue-600">TeleMed</h2>
        <p className="text-sm text-gray-500 mt-1">Patient Panel</p>
      </div>

      <nav className="px-6 space-y-2">
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            className={({ isActive }) =>
              `${baseLinkClass} ${isActive ? activeLinkClass : "text-gray-600"}`
            }
          >
            {link.label}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
};

export default PatientSidebar;
