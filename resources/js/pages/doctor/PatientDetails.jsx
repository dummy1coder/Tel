import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";

const PatientDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [patient, setPatient] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [tab, setTab] = useState("appointments");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Load patient profile
    fetch(`/api/doctor/patients/${id}`, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("auth_token")}`,
      },
    })
      .then((res) => res.json())
      .then((data) => setPatient(data.patient));

    // Load appointments
    fetch(`/api/doctor/patients/${id}/appointments`, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("auth_token")}`,
      },
    })
      .then((res) => res.json())
      .then((data) => {
        setAppointments(data.appointments);
        setLoading(false);
      });
  }, [id]);

  // 🔥 HANDLE TAB CHANGE
  const handleTabChange = (selectedTab) => {
    if (selectedTab === "messages") {
      // 👉 Redirect to chat page
      navigate(`/doctor/messages/${id}`);
      return;
    }
    setTab(selectedTab);
  };

  if (loading) return <p className="p-6">Loading...</p>;

  return (
    <div className="p-6 space-y-6">
      {/* Patient Header */}
      <div className="bg-white rounded-xl p-5 shadow">
        <h2 className="text-xl font-semibold">{patient?.full_name}</h2>
        <p className="text-gray-500">{patient?.email}</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-3">
        {["appointments", "history", "messages"].map((t) => (
          <button
            key={t}
            onClick={() => handleTabChange(t)}
            className={`px-4 py-2 rounded-lg ${
              tab === t ? "bg-blue-600 text-white" : "bg-gray-100"
            }`}
          >
            {t.charAt(0).toUpperCase() + t.slice(1)}
          </button>
        ))}
      </div>

      {/* APPOINTMENTS TAB */}
      {tab === "appointments" && (
        <div className="bg-white p-4 rounded-xl">
          <h3 className="font-semibold mb-3">Appointments</h3>

          {appointments.length === 0 ? (
            <p className="text-gray-500">No appointments</p>
          ) : (
            appointments.map((a) => (
              <div key={a.id} className="border p-3 rounded mb-2">
                <p>Date: {a.appointment_date}</p>
                <p>Status: {a.status}</p>
              </div>
            ))
          )}
        </div>
      )}

      {/* HISTORY TAB */}
      {tab === "history" && (
        <div className="bg-white p-4 rounded-xl">
          <h3 className="font-semibold mb-3">Medical History</h3>

          <textarea
            className="w-full border rounded p-2"
            rows="5"
            placeholder="Doctor notes about patient..."
          />
        </div>
      )}
    </div>
  );
};

export default PatientDetails;