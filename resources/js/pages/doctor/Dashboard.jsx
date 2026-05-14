import { useEffect, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
  UserGroupIcon,
  ChatBubbleLeftEllipsisIcon,
  BellIcon,
  CalendarDaysIcon,
} from "@heroicons/react/24/outline";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import api from "../../utils/api";

const DoctorDashboard = () => {
  const [doctor, setDoctor] = useState(null);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  // --- 1. Check token before rendering ---
  useEffect(() => {
    const token = localStorage.getItem("auth_token");
    if (!token) {
      navigate("/login");
    }
  }, [navigate]);

  // --- 2. Fetch profile + stats ---
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [profileRes, statsRes] = await Promise.all([
          api.get("/doctor/profile"),
          api.get("/doctor/dashboard-stats"),
        ]);

        console.log("Stats from API:", statsRes.data);

        // Backend is the source of truth
        setDoctor(profileRes.data.doctor);
        setStats(statsRes.data);
      } catch (err) {
        console.error("Error fetching dashboard:", err);

        if (err.response?.status === 401) {
          // Only clear session on auth failure
          localStorage.removeItem("auth_token");
          localStorage.removeItem("user");
          navigate("/login");
        }
        // For 500s, just stop loading — don't kick the user out
      } finally {
      setLoading(false);
    }
  };

  fetchData();
}, [navigate]);

if (loading)
  return (
    <p className="p-6 text-gray-500 text-center text-lg">Loading dashboard...</p>
  );

if (!doctor) return null; // token missing or redirecting

// --- 3. Pending approval handling ---
if (!doctor.is_approved) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-6">
      <div className="bg-white rounded-2xl shadow p-8 max-w-lg text-center">
        <h2 className="text-2xl font-bold text-gray-800 mb-3">
          Account Pending Approval
        </h2>
        <p className="text-gray-600 mb-4">
          Hello <span className="font-medium">{doctor.full_name}</span>, your account is under review.
        </p>
        <span className="inline-block mt-6 px-4 py-2 bg-yellow-100 text-yellow-700 rounded-xl">
          Status: Pending Verification
        </span>
      </div>
    </div>
  );
}

// --- 4. Prepare chart data ---
const appointmentData = [
  { name: "Today's", value: stats.todaysAppointments || 0 },
  { name: "Pending", value: stats.pendingAppointments || 0 },
  { name: "Cancelled", value: stats.cancelledAppointments || 0 },
];

// --- 5. Stat card component ---
const StatCard = ({ title, value, color, bgColor, Icon }) => (
  <div className={`rounded-xl shadow-sm p-5 flex items-center gap-3 ${bgColor}`}>
    {Icon && <Icon className={`w-8 h-8 ${color}`} />}
    <div>
      <p className="text-sm text-gray-700">{title}</p>
      <p className={`text-2xl font-bold ${color}`}>{value || 0}</p>
    </div>
  </div>
);

// --- 6. Render dashboard ---
return (
  <div className="min-h-screen bg-gray-50">
    <div className="p-6 flex flex-col gap-6">
      {/* Profile */}
      <div className="bg-white p-5 rounded-xl shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <img
            src={`https://ui-avatars.com/api/?name=${doctor.full_name}`}
            alt="Doctor Avatar"
            className="w-16 h-16 rounded-full border"
          />
          <div>
            <h2 className="text-lg font-semibold">{doctor.full_name}</h2>
            <p className="text-sm text-gray-500">{doctor.email}</p>
            <span className="inline-block mt-1 px-3 py-1 rounded-full text-xs bg-green-100 text-green-700">
              Approved
            </span>
          </div>
        </div>
        <div className="flex gap-3 mt-3 md:mt-0">
          <NavLink
            to="/doctor/appointments"
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition flex items-center gap-2"
          >
            <CalendarDaysIcon className="w-5 h-5" /> View Appointments
          </NavLink>
          <NavLink
            to="/doctor/patients"
            className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 transition flex items-center gap-2"
          >
            <UserGroupIcon className="w-5 h-5" /> View Patients
          </NavLink>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
        <StatCard
          title="My Patients"
          value={stats.myPatients}
          color="text-blue-600"
          bgColor="bg-blue-50"
          Icon={UserGroupIcon}
        />
        <StatCard
          title="New Patients"
          value={stats.newPatients}
          color="text-green-600"
          bgColor="bg-green-50"
          Icon={UserGroupIcon}
        />
        <StatCard
          title="Unread Messages"
          value={stats.unreadMessages}
          color="text-red-600"
          bgColor="bg-red-50"
          Icon={ChatBubbleLeftEllipsisIcon}
        />
        <StatCard
          title="Unread Notifications"
          value={stats.unreadNotifications}
          color="text-purple-600"
          bgColor="bg-purple-50"
          Icon={BellIcon}
        />
        <StatCard
          title="Pending Appointments"
          value={stats.pendingAppointments}
          color="text-yellow-600"
          bgColor="bg-yellow-50"
          Icon={CalendarDaysIcon}
        />
        <StatCard
          title="Cancelled Appointments"
          value={stats.cancelledAppointments}
          color="text-pink-600"
          bgColor="bg-pink-50"
          Icon={CalendarDaysIcon}
        />
      </div>

      {/* Chart */}
      <div className="bg-white rounded-xl shadow-sm p-5 mt-6">
        <h3 className="text-lg font-semibold text-gray-700 mb-3">
          Appointments Overview
        </h3>
        <div className="w-full h-56">
          <ResponsiveContainer width="100%" height="100%" minHeight={200}>
            <BarChart
              data={appointmentData}
              margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="value" fill="#3b82f6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  </div>
);
};

export default DoctorDashboard;
