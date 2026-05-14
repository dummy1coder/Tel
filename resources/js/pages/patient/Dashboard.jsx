import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../utils/api";
import DashboardOverview from "./DashboardOverview";
import AppointmentChart from "../../components/patient/AppointmentChart";
import MiniCalendar from "../../components/patient/MiniCalendar";

const PatientDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem("auth_token");
    if (!token) return navigate("/login");

    const fetchData = async () => {
      try {
        const res = await api.get("/patient/dashboard");
        setData(res.data);
      } catch (err) {
        console.error(err);
        localStorage.removeItem("auth_token");
        localStorage.removeItem("user");
        navigate("/login");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [navigate]);

  if (loading) return <p className="p-6 text-gray-500 text-center">Loading dashboard...</p>;
  if (!data) return <p className="p-6 text-red-600">Failed to load dashboard data</p>;

  const cancelledAppointments = data.cancelled_appointments || [];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-800">Patient Dashboard</h1>
      <DashboardOverview stats={data.stats || {}} />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <AppointmentChart chart={data.appointments_chart || []} />
        </div>
        <MiniCalendar appointments={data.calendar_dates || []} />
      </div>

      {cancelledAppointments.length > 0 && (
        <div className="bg-white p-5 rounded-xl shadow-sm">
          <h3 className="text-lg font-semibold mb-4">Cancelled Appointments</h3>
          <ul className="space-y-2">
            {cancelledAppointments.map((appt) => (
              <li
                key={appt.id}
                className="flex justify-between bg-red-50 p-3 rounded-lg border border-red-100"
              >
                <span>{appt.date} - {appt.doctor_name}</span>
                <span className="text-red-600 font-medium">{appt.status}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export default PatientDashboard;