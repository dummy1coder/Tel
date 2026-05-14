import { useEffect, useState } from "react";
import { XMarkIcon } from "@heroicons/react/24/outline";

const BookAppointment = ({ isOpen, onClose, onBooked }) => {
  const [doctors, setDoctors] = useState([]);
  const [selectedDoctor, setSelectedDoctor] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [reason, setReason] = useState("");
  const [loading, setLoading] = useState(false);

  // Fetch approved doctors
  useEffect(() => {
    const token = localStorage.getItem("auth_token");
    if (!token) return;

    fetch("http://127.0.0.1:8000/api/doctors", {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/json",
      },
    })
      .then((res) => res.json())
      .then((data) => setDoctors(Array.isArray(data) ? data : []))
      .catch(console.error);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!selectedDoctor || !date || !time) {
      alert("Please fill all required fields.");
      return;
    }

    const now = new Date();
    const selectedDate = new Date(date + "T" + time);

    // Prevent booking past date or time
    if (selectedDate < now) {
      alert("You cannot book an appointment in the past.");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("http://127.0.0.1:8000/api/patient/appointments", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${localStorage.getItem("auth_token")}`,
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          doctor_id: selectedDoctor,
          appointment_date: date,
          appointment_time: time,
          reason,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        alert(data.message || "Failed to book appointment");
      } else {
        alert("Appointment booked successfully!");
        setSelectedDoctor("");
        setDate("");
        setTime("");
        setReason("");
        onBooked && onBooked(data.appointment);
        onClose();
      }
    } catch (err) {
      console.error(err);
      alert("Error booking appointment");
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="bg-white w-full max-w-lg rounded-xl shadow-lg p-6 relative">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-gray-800">
            Book Appointment
          </h2>
          <button onClick={onClose}>
            <XMarkIcon className="w-6 h-6 text-gray-500 hover:text-gray-700" />
          </button>
        </div>

        <form className="space-y-4" onSubmit={handleSubmit}>
          {/* Doctor */}
          <div>
            <label htmlFor="doctor" className="block text-sm font-medium text-gray-700 mb-1">
              Select Doctor
            </label>
            <select
              id="doctor"
              name="doctor"
              className="w-full border rounded-lg p-2"
              value={selectedDoctor}
              onChange={(e) => setSelectedDoctor(e.target.value)}
              required
            >
              <option value="">Choose a doctor</option>
              {doctors.map((doc) => (
                <option key={doc.id} value={doc.id}>
                  {doc.full_name} — {doc.specialization || "General"}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="appointment-date" className="block text-sm font-medium text-gray-700 mb-1">
                Date
              </label>
              <input
                id="appointment-date"
                name="appointment-date"
                type="date"
                className="w-full border rounded-lg p-2"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                min={new Date().toISOString().split("T")[0]} 
                required
              />
            </div>

            <div>
              <label htmlFor="appointment-time" className="block text-sm font-medium text-gray-700 mb-1">
                Time
              </label>
              <input
                id="appointment-time"
                name="appointment-time"
                type="time"
                className="w-full border rounded-lg p-2"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                required
              />
            </div>
          </div>

          <div>
            <label htmlFor="reason" className="block text-sm font-medium text-gray-700 mb-1">
              Reason / Notes
            </label>
            <textarea
              id="reason"
              name="reason"
              rows="3"
              className="w-full border rounded-lg p-2"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Brief description (optional)"
            />
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg border hover:bg-gray-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              className={`px-4 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 ${loading ? "opacity-50 cursor-not-allowed" : ""
                }`}
              disabled={loading}
            >
              {loading ? "Booking..." : "Confirm Booking"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default BookAppointment;