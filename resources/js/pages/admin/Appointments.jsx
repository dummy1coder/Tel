import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../utils/api";

const Appointments = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem("auth_token");
    if (!token) {
      navigate("/login");
      return;
    }

    const fetchAppointments = async () => {
      try {
        const res = await api.get("/admin/appointments"); 
        setAppointments(res.data);
      } catch (error) {
        console.error("Failed to fetch appointments", error);
      } finally {
        setLoading(false);
      }
    };

    fetchAppointments();
  }, [navigate]);

  if (loading) {
    return (
      <p className="p-6 text-center text-gray-500 text-lg">
        Loading appointments...
      </p>
    );
  }

  return (
    <div className="p-6 bg-blue-50 min-h-[calc(100vh-64px)]">
      <h1 className="text-3xl font-bold mb-6 text-blue-900">
        Appointments
      </h1>

      <div className="bg-white rounded shadow overflow-x-auto">
        <table className="min-w-full divide-y">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-2 text-left">Patient</th>
              <th className="px-4 py-2 text-left">Doctor</th>
              <th className="px-4 py-2 text-left">Date</th>
              <th className="px-4 py-2 text-left">Time</th>
              <th className="px-4 py-2 text-left">Status</th>
            </tr>
          </thead>

          <tbody>
            {appointments.length === 0 ? (
              <tr>
                <td
                  colSpan="5"
                  className="px-4 py-6 text-center text-gray-500"
                >
                  No appointments found
                </td>
              </tr>
            ) : (
              appointments.map((appt) => (
                <tr key={appt.id} className="border-t">
                  <td className="px-4 py-2">
                    {appt.patient?.full_name ?? "N/A"}
                  </td>
                  <td className="px-4 py-2">
                    {appt.doctor?.full_name ?? "N/A"}
                  </td>
                  <td className="px-4 py-2">
                    {new Date(appt.appointment_date).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-2">
                    {appt.appointment_time.slice(0, 5)}
                  </td>
                  <td className="px-4 py-2">
                    <span
                      className={`px-2 py-1 rounded text-sm font-medium
                        ${
                          appt.status === "approved"
                            ? "bg-blue-100 text-blue-700"
                            : appt.status === "completed"
                            ? "bg-green-100 text-green-700"
                            : appt.status === "cancelled"
                            ? "bg-red-100 text-red-700"
                            : "bg-yellow-100 text-yellow-700"
                        }`}
                    >
                      {appt.status}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Appointments;
