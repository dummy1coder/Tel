import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Calendar from "react-calendar";
import "react-calendar/dist/Calendar.css";

const DoctorAppointments = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [selectedDate, setSelectedDate] = useState(null);


  const navigate = useNavigate();

  // Fetch appointments
  useEffect(() => {
    const token = localStorage.getItem("auth_token");
    if (!token) return;

    const fetchAppointments = async () => {
      try {
        const res = await fetch("/api/doctor/appointments", {
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
          },
        });

        if (!res.ok) throw new Error("Failed to fetch appointments");

        const data = await res.json();
        setAppointments(data);
      } catch (err) {
        console.error(err);
        alert("Could not load appointments. Try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchAppointments();
  }, []);

  // Update appointment status
  const updateStatus = async (id, status) => {
  try {
    const res = await fetch(`/api/doctor/appointments/${id}/${status}`, {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${localStorage.getItem("auth_token")}`,
        "Content-Type": "application/json",
      },
    });
    // rest stays the same

      const data = await res.json();

      if (!res.ok) {
        alert(data.error || "Failed to update appointment");
        return;
      }

      // Update local state
      setAppointments((prev) =>
        prev.map((a) => (a.id === id ? { ...a, status } : a))
      );
    } catch (err) {
      console.error(err);
      alert("An error occurred while updating appointment");
    }
  };

  if (loading)
    return (
      <p className="p-6 text-gray-500 text-center text-lg">Loading appointments...</p>
    );

  // Filter appointments
  const filteredAppointments = appointments;
  // .filter((a) => (filter === "all" ? true : a.status === filter))
  // .filter((a) =>
  //   a.patient?.full_name?.toLowerCase().includes(search.toLowerCase())
  // )
  // .filter((a) => {
  //   if (!selectedDate) return true;

  //   const apptDate = new Date(a.appointment_date);
  //   return (
  //     apptDate.getFullYear() === selectedDate.getFullYear() &&
  //     apptDate.getMonth() === selectedDate.getMonth() &&
  //     apptDate.getDate() === selectedDate.getDate()
  //   );
  // });


  // Status colors
  const statusColors = {
    pending: "bg-yellow-100 text-yellow-800",
    approved: "bg-green-100 text-green-800",
    completed: "bg-purple-100 text-purple-800",
    cancelled: "bg-red-100 text-red-800",
  };

  return (
    <div className="p-4 md:p-6 flex flex-col gap-6 bg-gray-50 min-h-screen">
      <h2 className="text-2xl font-semibold mb-4">Appointments</h2>

      {/* Search + Filters */}
      <div className="flex flex-col md:flex-row md:items-center gap-3 mb-4">
        <input
          type="text"
          placeholder="Search by patient name..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1 px-4 py-2 border rounded-lg focus:outline-none focus:ring focus:border-blue-400"
        />

        <div className="flex gap-2 flex-wrap">
          {["all", "pending", "approved", "completed", "cancelled"].map((s) => (
            <button
              key={s}
              onClick={() => setFilter(s)}
              className={`px-3 py-1 rounded ${filter === s
                ? "bg-blue-600 text-white"
                : "bg-gray-200 text-gray-700"
                }`}
            >
              {s.charAt(0).toUpperCase() + s.slice(1)}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-6">
        {/* Calendar */}
        <div className="bg-white rounded-xl shadow p-4 md:w-1/3 order-2 md:order-1">
          <h3 className="text-lg font-semibold mb-2 text-gray-700 text-center md:text-left">
            Select Date
          </h3>
          <Calendar
            value={selectedDate}
            onChange={(date) => setSelectedDate(date)}
            className="rounded-xl overflow-hidden"
          />
        </div>

        {/* Appointments Table */}
        <div className="flex-1 order-1 md:order-2">
          <h3 className="text-lg font-semibold mb-2 text-gray-700">
            {selectedDate
              ? `Appointments on ${selectedDate.toDateString()}`
              : "All Appointments"}
          </h3>


          <div className="bg-white rounded-xl shadow overflow-x-auto">
            <table className="w-full min-w-[600px]">
              <thead className="bg-gray-100">
                <tr>
                  <th className="p-3 text-left">Patient</th>
                  <th className="p-3 text-center">Time</th>
                  <th className="p-3 text-center">Reason</th>
                  <th className="p-3 text-center">Status</th>
                  <th className="p-3 text-center">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredAppointments.length === 0 && (
                  <tr>
                    <td colSpan="5" className="p-4 text-center text-gray-500 text-sm">
                      No appointments found for this date.
                    </td>
                  </tr>
                )}

                {filteredAppointments.map((a) => (
                  <tr key={a.id} className="border-t hover:bg-gray-50 transition">
                    <td className="p-3">{a.patient?.full_name || "N/A"}</td>
                    <td className="p-3 text-center">
                      {new Date(a.appointment_date).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </td>
                    <td className="p-3 text-center">{a.reason || "—"}</td>
                    <td className="p-3 text-center">
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-semibold ${statusColors[a.status]}`}
                      >
                        {a.status}
                      </span>
                    </td>
                    <td className="p-3 flex gap-2 justify-center flex-wrap">
                      {a.status === "pending" && (
                        <>
                          <button
                            onClick={() => updateStatus(a.id, "approved")}
                            className="bg-green-600 text-white px-2 py-1 rounded"
                          >
                            Approve
                          </button>
                          <button
                            onClick={() => updateStatus(a.id, "cancelled")}
                            className="bg-red-600 text-white px-2 py-1 rounded"
                          >
                            Cancel
                          </button>
                        </>
                      )}
                      {a.status === "approved" && (
                        <button
                          onClick={() => updateStatus(a.id, "completed")}
                          className="bg-purple-600 text-white px-2 py-1 rounded"
                        >
                          Complete
                        </button>
                      )}
                      <button
                        onClick={() => navigate(`/doctor/patients/${a.patient_id}`)}
                        className="bg-blue-600 text-white px-2 py-1 rounded"
                      >
                        Patient
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DoctorAppointments;
