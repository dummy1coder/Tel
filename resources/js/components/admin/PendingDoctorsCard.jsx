import { useState, useEffect } from "react";
import axios from "axios";
import DoctorApprovalModal from "./DoctorApprovalModal";

const PendingDoctorsCard = () => {
  const [pendingDoctors, setPendingDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedDoctor, setSelectedDoctor] = useState(null);

  useEffect(() => {
    const fetchPendingDoctors = async () => {
      setLoading(true);
      try {
        const res = await axios.get("/api/admin/pending-doctors", {
          headers: { Authorization: `Bearer ${localStorage.getItem("auth_token")}` },
        });
        setPendingDoctors(res.data.doctors || []);
      } catch (err) {
        console.error(err);
        setError("Failed to fetch pending doctors");
      } finally {
        setLoading(false);
      }
    };

    fetchPendingDoctors();
  }, []);

  if (loading) return <p className="p-4 text-center">Loading pending doctors...</p>;
  if (error) return <p className="p-4 text-center text-red-600">{error}</p>;
  if (pendingDoctors.length === 0) return <p className="p-4 text-center">No pending doctors.</p>;

  return (
    <>
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-bold text-blue-900 mb-4">
          Pending Doctor Approvals
        </h3>

        <ul className="space-y-3">
          {pendingDoctors.map((doctor) => (
            <li
              key={doctor.id}
              className="flex justify-between items-center p-3 border rounded hover:bg-blue-50"
            >
              <div>
                <p className="font-semibold">{doctor.full_name}</p>
                <p className="text-sm text-gray-500">{doctor.specialty || "N/A"}</p>
                <p className="text-xs text-gray-400">Joined: {new Date(doctor.created_at).toLocaleDateString()}</p>
              </div>

              <button
                onClick={() => setSelectedDoctor(doctor)}
                className="text-sm px-3 py-1 bg-blue-600 text-white rounded hover:bg-blue-700"
              >
                Review
              </button>
            </li>
          ))}
        </ul>
      </div>

      {/* Modal */}
      <DoctorApprovalModal
        doctor={selectedDoctor}
        onClose={() => setSelectedDoctor(null)}
      />
    </>
  );
};

export default PendingDoctorsCard;
