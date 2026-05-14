import { NavLink } from "react-router-dom";
import {
HomeIcon,
UsersIcon,
BellIcon,
CalendarDaysIcon,
ChatBubbleLeftRightIcon,
Cog6ToothIcon,
DocumentTextIcon,
} from "@heroicons/react/24/outline";


const Sidebar = () => {
const linkClass = ({ isActive }) =>
`flex items-center gap-3 px-4 py-3 rounded-xl transition text-sm font-medium ${
isActive
? "bg-blue-100 text-blue-600"
: "text-gray-600 hover:bg-gray-100"
}`;


return (
<aside className="w-64 bg-white h-screen shadow-lg p-4 flex flex-col">
<div className="flex items-center gap-2 mb-8 px-2">
<div className="w-8 h-8 bg-blue-600 rounded-full" />
<span className="font-bold text-lg text-gray-700">TeleMed</span>
</div>


<nav className="flex flex-col gap-2">
<NavLink to="/doctor/dashboard" className={linkClass}>
<HomeIcon className="w-5 h-5" /> Home
</NavLink>
<NavLink to="/doctor/patients" className={linkClass}>
<UsersIcon className="w-5 h-5" /> My Patients
</NavLink>

<NavLink to="/doctor/appointments" className={linkClass}>
<CalendarDaysIcon className="w-5 h-5" /> Appointments
</NavLink>
<NavLink to="/doctor/messages" className={linkClass}>
<ChatBubbleLeftRightIcon className="w-5 h-5" /> Messages
</NavLink>
<NavLink to="/doctor/medical-records" className={linkClass}>
<DocumentTextIcon className="w-5 h-5" /> Medical Records
</NavLink>
<NavLink to="/doctor/settings" className={linkClass}>
<Cog6ToothIcon className="w-5 h-5" /> Settings
</NavLink>
</nav>
</aside>
);
};


export default Sidebar;