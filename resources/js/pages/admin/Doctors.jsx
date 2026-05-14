import { useEffect, useState } from "react";
import axios from "axios";

// Axios instance
const api = axios.create({
  baseURL: "http://127.0.0.1:8000/api",
  headers: {
    Accept: "application/json",
  },
});

// Attach token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("auth_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

const Doctors = () => {
  const [doctors, setDoctors] = useState([]);
  const [filter, setFilter] = useState("pending");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionLoading, setActionLoading] = useState(null);

  // Fetch all doctors
  useEffect(() => {
    const fetchDoctors = async () => {
      try {
        const res = await api.get("/admin/doctors"); // all doctors endpoint
        // res.data.doctors should be an array
        setDoctors(Array.isArray(res.data.doctors) ? res.data.doctors : []);
      } catch (err) {
        console.error("Failed to fetch doctors:", err);
        setError("Failed to fetch doctors");
      } finally {
        setLoading(false);
      }
    };

    fetchDoctors();
  }, []);

  // Approve a doctor
  const handleApprove = async (id) => {
    setActionLoading(id);
    try {
      const res = await api.post(`/admin/approve-doctor/${id}`);
      setDoctors((prev) =>
        prev.map((d) =>
          d.id === id ? { ...d, status: "approved" } : d
        )
      );
    } catch (err) {
      console.error(err);
      alert("Failed to approve doctor");
    } finally {
      setActionLoading(null);
    }
  };

  // Reject a doctor
  const handleReject = async (id) => {
    setActionLoading(id);
    try {
      await api.delete(`/admin/reject-doctor/${id}`);
      setDoctors((prev) => prev.filter((d) => d.id !== id));
    } catch (err) {
      console.error(err);
      alert("Failed to reject doctor");
    } finally {
      setActionLoading(null);
    }
  };

  // Filter doctors safely
  const filteredDoctors = Array.isArray(doctors)
    ? doctors.filter((d) => d.status === filter)
    : [];

  if (loading) return <p className="p-6 text-center">Loading doctors...</p>;
  if (error) return <p className="p-6 text-center text-red-600">{error}</p>;

  return (
    <div className="p-6 bg-blue-50 min-h-[calc(100vh-64px)]">
      <h1 className="text-3xl font-bold mb-6 text-blue-900">
        Doctors Management
      </h1>

      {/* FILTER TABS */}
      <div className="flex gap-4 mb-6">
        <button
          onClick={() => setFilter("pending")}
          className={`px-4 py-2 rounded ${
            filter === "pending"
              ? "bg-blue-600 text-white"
              : "bg-white border"
          }`}
        >
          Pending
        </button>
        <button
          onClick={() => setFilter("approved")}
          className={`px-4 py-2 rounded ${
            filter === "approved"
              ? "bg-blue-600 text-white"
              : "bg-white border"
          }`}
        >
          Approved
        </button>
      </div>

      {filteredDoctors.length === 0 ? (
        <p>No doctors found.</p>
      ) : (
        <div className="overflow-x-auto bg-white rounded shadow">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-2 text-left">Name</th>
                <th className="px-4 py-2 text-left">Email</th>
                <th className="px-4 py-2 text-left">Specialty</th>
                <th className="px-4 py-2 text-left">Status</th>
                <th className="px-4 py-2 text-left">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {filteredDoctors.map((doctor) => (
                <tr key={doctor.id}>
                  <td className="px-4 py-2">{doctor.full_name}</td>
                  <td className="px-4 py-2">{doctor.email}</td>
                  <td className="px-4 py-2">{doctor.specialty || "N/A"}</td>
                  <td className="px-4 py-2 capitalize">
                    <span
                      className={`px-2 py-1 rounded text-sm ${
                        doctor.status === "approved"
                          ? "bg-green-100 text-green-700"
                          : "bg-yellow-100 text-yellow-700"
                      }`}
                    >
                      {doctor.status}
                    </span>
                  </td>
                  <td className="px-4 py-2">
                    {doctor.status === "pending" && (
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleApprove(doctor.id)}
                          disabled={actionLoading === doctor.id}
                          className="bg-green-600 text-white px-3 py-1 rounded"
                        >
                          Approve
                        </button>
                        <button
                          onClick={() => handleReject(doctor.id)}
                          disabled={actionLoading === doctor.id}
                          className="bg-red-600 text-white px-3 py-1 rounded"
                        >
                          Reject
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default Doctors;
