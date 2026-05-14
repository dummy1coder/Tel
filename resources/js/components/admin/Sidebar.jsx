import { NavLink } from "react-router-dom";
import { FaUserMd, FaUsers, FaCalendarAlt, FaCog } from "react-icons/fa";
import { MdDashboard } from "react-icons/md";
import { HiDocumentText } from "react-icons/hi";

const linkBase =
  "flex items-center gap-3 px-4 py-2 rounded transition";

const Sidebar = () => {
  return (
    <aside className="w-64 min-h-screen bg-blue-900 text-white flex flex-col">
      
      <div className="p-6 text-2xl font-bold border-b border-blue-700">
        TeleMed Admin
      </div>

      <nav className="flex-1 p-4 space-y-1">
        
        <NavLink to="/admin/dashboard" className={({ isActive }) =>
          `${linkBase} ${isActive ? "bg-blue-700 font-semibold" : "hover:bg-blue-800"}`
        }>
          <MdDashboard /> Dashboard
        </NavLink>

        <NavLink to="/admin/doctors" className={({ isActive }) =>
          `${linkBase} ${isActive ? "bg-blue-700 font-semibold" : "hover:bg-blue-800"}`
        }>
          <FaUserMd /> Doctors
        </NavLink>

        <NavLink to="/admin/users" className={({ isActive }) =>
          `${linkBase} ${isActive ? "bg-blue-700 font-semibold" : "hover:bg-blue-800"}`
        }>
          <FaUsers /> Users
        </NavLink>

        <NavLink to="/admin/appointments" className={({ isActive }) =>
          `${linkBase} ${isActive ? "bg-blue-700 font-semibold" : "hover:bg-blue-800"}`
        }>
          <FaCalendarAlt /> Appointments
        </NavLink>

        <NavLink to="/admin/audit-logs" className={({ isActive }) =>
          `${linkBase} ${isActive ? "bg-blue-700 font-semibold" : "hover:bg-blue-800"}`
        }>
          <HiDocumentText /> Audit Logs
        </NavLink>

        <NavLink to="/admin/systemsettings" className={({ isActive }) =>
          `${linkBase} ${isActive ? "bg-blue-700 font-semibold" : "hover:bg-blue-800"}`
        }>
          <FaCog /> Settings
        </NavLink>

      </nav>

      <div className="p-4 text-sm text-blue-300 border-t border-blue-700">
        © 2026 TeleMed
      </div>
    </aside>
  );
};

export default Sidebar;