import { useEffect, useState } from "react";
import { MagnifyingGlassIcon, UserIcon } from "@heroicons/react/24/outline";
import { Link } from "react-router-dom";

const Patients = () => {
  const [patients, setPatients] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("auth_token");
    if (!token) return;

    fetch("/api/doctor/patients", {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/json",
      },
    })
      .then((res) => res.json())
      .then((data) => {
        const patientsList = Array.isArray(data) ? data : data?.patients || [];
        setPatients(patientsList);
        setFiltered(patientsList);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setPatients([]);
        setFiltered([]);
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    setFiltered(
      patients.filter((p) =>
        p.full_name.toLowerCase().includes(search.toLowerCase())
      )
    );
  }, [search, patients]);

  if (loading) return <p className="p-6 text-gray-500">Loading patients...</p>;

  return (
    <div className="p-6">
      <h2 className="text-xl font-semibold mb-4">My Patients</h2>

      {/* Search */}
      <div className="mb-4 max-w-md relative">
        <MagnifyingGlassIcon className="w-5 h-5 absolute top-3 left-3 text-gray-400" />
        <input
          type="text"
          placeholder="Search patient..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-10 pr-4 py-2 border rounded-xl"
        />
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white rounded-xl p-6 text-center text-gray-500">
          No patients found yet
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((patient) => (
            <div
              key={patient.id}
              className="bg-white p-4 rounded-xl border hover:shadow transition"
            >
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center">
                  <UserIcon className="w-6 h-6 text-blue-600" />
                </div>

                <div>
                  <p className="font-medium">{patient.full_name}</p>
                  <p className="text-sm text-gray-500">{patient.email}</p>
                </div>
              </div>

              <div className="mt-3 text-xs text-gray-400">
                Joined:{" "}
                {new Date(patient.created_at).toLocaleDateString()}
              </div>

              {/* ACTION BUTTONS */}
              <div className="mt-3 flex gap-2">
                <Link
                  to={`/doctor/patients/${patient.id}`}
                  className="flex-1 text-center text-sm bg-gray-200 py-2 rounded-lg hover:bg-gray-300"
                >
                  View Details
                </Link>

                <Link
                  to={`/doctor/messages/${patient.id}`}
                  className="flex-1 text-center text-sm bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700"
                >
                  Message
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Patients;