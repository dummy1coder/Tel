import { CalendarDaysIcon, ClockIcon } from "@heroicons/react/24/outline";
import { useEffect, useState } from "react";
import BookAppointmentModal from "../../components/patient/BookAppointment";

const statusStyles = {
  pending: "bg-yellow-100 text-yellow-700",
  approved: "bg-blue-100 text-blue-700",
  completed: "bg-green-100 text-green-700",
  cancelled: "bg-red-100 text-red-700",
};

// ... keep your imports and statusStyles as-is

const Appointments = () => {
  const [appointments, setAppointments] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [tab, setTab] = useState("All");
  const [loading, setLoading] = useState(true);
  const [openModal, setOpenModal] = useState(false);

  const loadAppointments = () => {
    const token = localStorage.getItem("auth_token");
    if (!token) return; // ← check the right thing

    fetch("http://127.0.0.1:8000/api/patient/appointments", {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/json",
      },
    })
      .then((res) => res.json())
      .then((data) => {
        if (!Array.isArray(data)) data = [];
        const mapped = data.map((a) => ({
          id: a.id,
          doctor: a.doctor?.full_name || "Unknown Doctor",
          specialty: a.doctor?.specialization || "General",
          date: a.appointment_date,
          time: a.appointment_time,
          status: a.status || "pending",
          reason: a.reason || "",
        }));
        setAppointments(mapped);
        setFiltered(mapped);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  useEffect(() => {
    loadAppointments();
  }, []);

  const handleFilter = (selected) => {
    setTab(selected);
    if (selected === "All") {
      setFiltered(appointments);
    } else {
      setFiltered(
        appointments.filter(
          (a) => a.status.toLowerCase() === selected.toLowerCase()
        )
      );
    }
  };

  const handleNewAppointment = (appt) => {
    if (!appt) return;

    const doctorName =
      typeof appt.doctor === "object"
        ? appt.doctor.full_name
        : appt.doctor || "Unknown Doctor";

    const newAppt = {
      id: appt.id,
      doctor: doctorName,
      specialty: appt.doctor?.specialization || "General",
      date: appt.appointment_date,
      time: appt.appointment_time,
      status: appt.status || "pending",
    };

    setAppointments((prev) => [newAppt, ...prev]);
    setFiltered((prev) => [newAppt, ...prev]);
  };

  // Cancel an appointment
  const handleCancel = async (id) => {
    if (!window.confirm("Are you sure you want to cancel this appointment?")) return;

    const user = JSON.parse(localStorage.getItem("user"));

    try {
      const res = await fetch(
        `http://127.0.0.1:8000/api/patient/appointments/${id}/cancel`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${localStorage.getItem("auth_token")}`,
            "Content-Type": "application/json",
            Accept: "application/json",
          },
        }
      );

      const data = await res.json();

      if (!res.ok) {
        alert(data.message || "Failed to cancel appointment");
        return;
      }

      // Update appointment status in state
      setAppointments((prev) =>
        prev.map((a) => (a.id === id ? { ...a, status: "cancelled" } : a))
      );
      setFiltered((prev) =>
        prev.map((a) => (a.id === id ? { ...a, status: "cancelled" } : a))
      );

      alert("Appointment cancelled successfully!");
    } catch (err) {
      console.error(err);
      alert("Error cancelling appointment");
    }
  };

  // Delete a cancelled appointment
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this cancelled appointment?")) return;

    const user = JSON.parse(localStorage.getItem("user"));

    try {
      const res = await fetch(
        `http://127.0.0.1:8000/api/patient/appointments/${id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${localStorage.getItem("auth_token")}`,
            Accept: "application/json",
          },
        }
      );

      const data = await res.json();

      if (!res.ok) {
        alert(data.message || "Failed to delete appointment");
        return;
      }

      // Remove appointment from state
      setAppointments((prev) => prev.filter((a) => a.id !== id));
      setFiltered((prev) => prev.filter((a) => a.id !== id));

      alert("Appointment deleted successfully!");
    } catch (err) {
      console.error(err);
      alert("Error deleting appointment");
    }
  };

  const formatDate = (d) =>
    new Date(d).toLocaleDateString("en-GB", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });

  if (loading) return <p className="p-6">Loading appointments...</p>;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Appointments</h1>
          <p className="text-sm text-gray-500">Manage your medical appointments</p>
        </div>

        <button
          onClick={() => setOpenModal(true)}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
        >
          Book Appointment
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-3">
        {["All", "pending", "approved", "completed", "cancelled"].map((t) => (
          <button
            key={t}
            onClick={() => handleFilter(t)}
            className={`px-4 py-2 rounded-full text-sm capitalize ${tab === t ? "bg-blue-600 text-white" : "bg-gray-100 hover:bg-gray-200"
              }`}
          >
            {t}
          </button>
        ))}
      </div>

      {/* Appointment List */}
      <div className="space-y-4">
        {filtered.length > 0 ? (
          filtered.map((appt) => (
            <div
              key={appt.id}
              className="bg-white rounded-xl border p-5 hover:shadow-md"
            >
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                  <h3 className="text-lg font-semibold">
                    {appt.doctor || "Unknown Doctor"}
                  </h3>
                  <p className="text-sm text-gray-500">{appt.specialty || "General"}</p>
                  <div className="flex items-center gap-4 text-sm text-gray-600 mt-2">
                    <span className="flex items-center gap-1">
                      <CalendarDaysIcon className="w-4 h-4" />
                      {formatDate(appt.date)}
                    </span>
                    <span className="flex items-center gap-1">
                      <ClockIcon className="w-4 h-4" />
                      {appt.time}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span
                    className={`text-xs px-3 py-1 rounded-full capitalize ${statusStyles[appt.status]
                      }`}
                  >
                    {appt.status}
                  </span>

                  {/* Cancel button */}
                  {appt.status !== "cancelled" && (
                    <button
                      onClick={() => handleCancel(appt.id)}
                      className="px-3 py-1 bg-red-500 text-white rounded-lg text-xs hover:bg-red-600"
                    >
                      Cancel
                    </button>
                  )}

                  {/* Delete button for cancelled appointments */}
                  {appt.status === "cancelled" && (
                    <button
                      onClick={() => handleDelete(appt.id)}
                      className="px-3 py-1 bg-gray-400 text-white rounded-lg text-xs hover:bg-gray-500"
                    >
                      Delete
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))
        ) : (
          <p className="text-gray-500 text-sm">No appointments found.</p>
        )}
      </div>

      <BookAppointmentModal
        isOpen={openModal}
        onClose={() => setOpenModal(false)}
        onBooked={handleNewAppointment}
      />
    </div>
  );
};

export default Appointments;
