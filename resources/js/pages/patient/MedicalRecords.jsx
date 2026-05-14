import { useEffect, useState } from "react";
import {
  DocumentTextIcon,
  BeakerIcon,
  ClipboardDocumentListIcon,
  XCircleIcon,
} from "@heroicons/react/24/outline";

export default function PatientMedicalRecords() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterType, setFilterType] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const recordsPerPage = 6;

  useEffect(() => {
    const token = localStorage.getItem("auth_token");
    if (!token) return;

    fetch("/api/patient/medical-records", { headers: { Authorization: `Bearer ${token}` } })
      .then((res) => res.json())
      .then((data) => setRecords(Array.isArray(data) ? data : []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const typeStyles = {
    Lab: { bg: "bg-blue-50", icon: BeakerIcon, iconBg: "bg-blue-100 text-blue-600" },
    Prescription: { bg: "bg-green-50", icon: ClipboardDocumentListIcon, iconBg: "bg-green-100 text-green-600" },
    Imaging: { bg: "bg-purple-50", icon: DocumentTextIcon, iconBg: "bg-purple-100 text-purple-600" },
    Other: { bg: "bg-gray-50", icon: XCircleIcon, iconBg: "bg-gray-100 text-gray-600" },
  };

  const filteredRecords = records.filter((r) => {
    const matchesType = filterType === "All" || r.type === filterType;
    const matchesSearch = r.doctor_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (r.notes && r.notes.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesType && matchesSearch;
  });

  const totalPages = Math.ceil(filteredRecords.length / recordsPerPage);
  const paginatedRecords = filteredRecords.slice((currentPage - 1) * recordsPerPage, currentPage * recordsPerPage);

  return (
    <div className="space-y-6 p-4">
      <h1 className="text-3xl font-bold text-gray-800">My Medical Records</h1>

      {/* Filter + Search */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="flex gap-2">
          {["All", "Lab", "Prescription", "Imaging", "Other"].map((type) => (
            <button
              key={type}
              onClick={() => { setFilterType(type); setCurrentPage(1); }}
              className={`px-3 py-1 rounded-full text-sm font-medium transition ${filterType === type ? "bg-blue-600 text-white" : "bg-gray-100 hover:bg-gray-200 text-gray-700"}`}
            >
              {type}
            </button>
          ))}
        </div>
        <input
          type="text"
          placeholder="Search by doctor or notes..."
          value={searchQuery}
          onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
          className="border rounded-lg px-3 py-2 w-full md:w-64"
        />
      </div>

      {loading ? <p className="text-gray-500">Loading medical records...</p> :
        paginatedRecords.length === 0 ? <p className="text-gray-500">No records found.</p> :
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {paginatedRecords.map((r) => {
            const { bg, icon: Icon, iconBg } = typeStyles[r.type] || typeStyles["Other"];
            return (
              <div key={r.id} className={`rounded-xl p-5 shadow-sm hover:shadow-md transition ${bg}`}>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-full ${iconBg}`}><Icon className="w-6 h-6" /></div>
                    <h2 className="text-lg font-semibold text-gray-800">{r.type}</h2>
                  </div>
                  <p className="text-gray-500 text-sm">{new Date(r.date).toLocaleDateString()}</p>
                </div>
                <p className="text-gray-600 mb-1"><span className="font-medium">Doctor:</span> {r.doctor_name}</p>
                {r.notes && <p className="text-gray-600 mb-2"><span className="font-medium">Notes:</span> {r.notes}</p>}
                {r.files?.length > 0 && (
  <div className="mt-2 space-y-1">
    {r.files.map((f, i) => (
      <a
        key={i}
        href={f.url}
        target="_blank"
        rel="noopener noreferrer"
        className="block text-blue-600 hover:underline text-sm"
      >
        📎 {f.name}
      </a>
    ))}
  </div>
)}
              </div>
            );
          })}
        </div>
      }

      {totalPages > 1 && (
        <div className="flex justify-center gap-2 mt-4">
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
            <button key={page} onClick={() => setCurrentPage(page)}
              className={`px-3 py-1 rounded-full text-sm font-medium transition ${currentPage === page ? "bg-blue-600 text-white" : "bg-gray-100 hover:bg-gray-200 text-gray-700"}`}>
              {page}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}