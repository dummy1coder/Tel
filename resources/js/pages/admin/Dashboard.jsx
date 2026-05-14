import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../utils/api";

import StatCard from "../../components/admin/StatCard";
import PendingDoctorsCard from "../../components/admin/PendingDoctorsCard";
import UsersCard from "../../components/admin/UsersCard";
import SystemSettingsCard from "../../components/admin/SystemSettingsCard";

const AdminDashboard = () => {
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const fetchStats = async () => {
      setLoading(true);
      setError("");

      try {
        const res = await api.get("/admin/dashboard-stats");

        console.log("✅ Dashboard stats API response:", res.data);

        // If your API wraps the stats in a `data` object, adjust here:
        // setStats(res.data.data);
        setStats(res.data);

      } catch (err) {
        console.error("❌ Error fetching dashboard stats:", err);

        if (err.response?.status === 401) {
          // Token invalid or missing
          localStorage.removeItem("auth_token");
          localStorage.removeItem("user");
          navigate("/login");
        } else if (err.response?.status === 403) {
          setError(err.response.data.message);
        } else {
          setError("Failed to load dashboard data");
        }
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, [navigate]);

  if (loading) return <p className="p-6 text-gray-500 text-center">Loading dashboard...</p>;
  if (error) return <p className="p-6 text-red-600">{error}</p>;

  return (
    <>
      <h1 className="text-3xl font-bold text-blue-900 mb-6">Admin Dashboard</h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">
        <StatCard
          title="Total Users"
          value={stats?.total_users ?? 0}
          icon="👥"
          bgColor="bg-blue-600"
          iconBg="bg-blue-500"
          textColor="text-white"
        />
        <StatCard
          title="Total Doctors"
          value={stats?.total_doctors ?? 0}
          icon="🧑‍⚕️"
          bgColor="bg-sky-600"
          iconBg="bg-sky-500"
          textColor="text-white"
        />
        <StatCard
          title="Pending Approvals"
          value={stats?.pending_doctors ?? 0}
          icon="⏳"
          bgColor="bg-indigo-600"
          iconBg="bg-indigo-500"
          textColor="text-white"
        />
        <StatCard
          title="Appointments Today"
          value={stats?.appointments_today ?? 0}
          icon="📅"
          bgColor="bg-cyan-600"
          iconBg="bg-cyan-500"
          textColor="text-white"
        />
      </div>

      <div className="grid md:grid-cols-3 gap-6 mt-10">
        <PendingDoctorsCard />
        <UsersCard />
        <SystemSettingsCard />
      </div>
    </>
  );
};

export default AdminDashboard;