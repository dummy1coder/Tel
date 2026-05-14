import { useEffect, useState } from "react";
import { XMarkIcon } from "@heroicons/react/24/outline";

export default function DoctorMedicalRecords() {
  const [patients, setPatients] = useState([]);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [records, setRecords] = useState([]);
  const [newRecord, setNewRecord] = useState({
    type: "Other",
    diagnosis: "",
    medications: "",
    notes: "",
    files: [],
  });
  const [loading, setLoading] = useState(false);

  const token = localStorage.getItem("auth_token");

  // Fetch patients
  useEffect(() => {
    if (!token) return;
    fetch("/api/doctor/patients", { headers: { Authorization: `Bearer ${token}` } })
      .then((res) => res.json())
      .then((data) => setPatients(Array.isArray(data) ? data : []))
      .catch(console.error);
  }, []);

  // Fetch records for selected patient
  useEffect(() => {
    if (!selectedPatient?.id || !token) return;
    fetch(`/api/doctor/medical-records/${selectedPatient.id}`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((data) => setRecords(Array.isArray(data) ? data : []))
      .catch(console.error);
  }, [selectedPatient]);

  const handleFileChange = (e) => setNewRecord((prev) => ({ ...prev, files: Array.from(e.target.files) }));

  const handleSaveRecord = async (e) => {
    e.preventDefault();
    if (!selectedPatient?.id) return;

    if (!newRecord.diagnosis && !newRecord.medications && !newRecord.notes && newRecord.files.length === 0) {
      return alert("Please add information before saving.");
    }

    setLoading(true);

    try {
      const formData = new FormData();
      formData.append("type", newRecord.type);
      formData.append("diagnosis", newRecord.diagnosis);
      formData.append("medications", newRecord.medications);
      formData.append("notes", newRecord.notes);
      newRecord.files.forEach((f) => formData.append("files[]", f));

      const res = await fetch(`/api/doctor/medical-records/${selectedPatient.id}`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) return alert(data.message || "Failed to save record");

      alert("Medical record saved!");
      setRecords((prev) => [data.record, ...prev]);
      setNewRecord({ type: "Other", diagnosis: "", medications: "", notes: "", files: [] });
    } catch (err) {
      console.error(err);
      alert("Error saving record");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteRecord = async (id) => {
    if (!window.confirm("Delete this record?")) return;
    try {
      const res = await fetch(`/api/doctor/medical-records/${selectedPatient.id}/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) return alert("Failed to delete record");
      setRecords((prev) => prev.filter((r) => r.id !== id));
    } catch (err) {
      console.error(err);
      alert("Error deleting record");
    }
  };

  return (
    <div className="flex min-h-screen gap-6 p-4 bg-gray-50">
      {/* Patients Sidebar */}
      <div className="w-1/4 bg-white rounded-lg shadow p-4">
        <h2 className="text-lg font-semibold mb-3">Patients</h2>
        {patients.map((p) => (
          <div
            key={p.id}
            onClick={() => setSelectedPatient(p)}
            className={`p-2 cursor-pointer rounded mb-2 ${selectedPatient?.id === p.id ? "bg-blue-200" : "hover:bg-gray-100"}`}
          >
            <p className="font-medium">{p.full_name}</p>
            <p className="text-sm text-gray-500">{p.email}</p>
          </div>
        ))}
      </div>

      {/* Records Main Section */}
      <div className="flex-1 bg-white rounded-lg shadow p-6 flex flex-col gap-6">
        {!selectedPatient ? (
          <p className="text-gray-500 text-center mt-10">Select a patient to view medical records</p>
        ) : (
          <>
            <h2 className="text-xl font-semibold">{selectedPatient.full_name}'s Records</h2>

            {/* Add Record */}
            <form className="space-y-4" onSubmit={handleSaveRecord}>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Record Type</label>
                <select
                  className="w-full border rounded-lg p-2"
                  value={newRecord.type}
                  onChange={(e) => setNewRecord((prev) => ({ ...prev, type: e.target.value }))}
                >
                  {["Lab", "Prescription", "Imaging", "Other"].map((type) => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Diagnosis</label>
                <input
                  type="text"
                  className="w-full border rounded-lg p-2"
                  value={newRecord.diagnosis}
                  onChange={(e) => setNewRecord((prev) => ({ ...prev, diagnosis: e.target.value }))}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Medications</label>
                <input
                  type="text"
                  className="w-full border rounded-lg p-2"
                  value={newRecord.medications}
                  onChange={(e) => setNewRecord((prev) => ({ ...prev, medications: e.target.value }))}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
                <textarea
                  rows="3"
                  className="w-full border rounded-lg p-2"
                  value={newRecord.notes}
                  onChange={(e) => setNewRecord((prev) => ({ ...prev, notes: e.target.value }))}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Upload Files</label>
                <input type="file" multiple onChange={(e) => setNewRecord((prev) => ({ ...prev, files: Array.from(e.target.files) }))} />
              </div>

              <button
                type="submit"
                className={`px-4 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 ${loading ? "opacity-50 cursor-not-allowed" : ""}`}
                disabled={loading}
              >
                {loading ? "Saving..." : "Save Record"}
              </button>
            </form>

            {/* Records List */}
            <div className="mt-6 space-y-4">
              {records.length === 0 ? (
                <p className="text-gray-500">No records yet.</p>
              ) : (
                records.map((r) => (
                  <div key={r.id} className="border rounded-lg p-4 bg-gray-50">
                    <div className="flex justify-between items-start">
                      <div className="space-y-1">
                        <p><strong>Type:</strong> {r.type}</p>
                        <p><strong>Diagnosis:</strong> {r.diagnosis || "—"}</p>
                        <p><strong>Medications:</strong> {r.medications || "—"}</p>
                        <p><strong>Notes:</strong> {r.notes || "—"}</p>
                        {r.files?.length > 0 && (
                          <div>
                            <strong>Files:</strong>
                            <ul className="list-disc list-inside">
                              {r.files.map((f, i) => (
                                <li key={i}>
                                  <a href={f.url} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">{f.name}</a>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                      <button onClick={() => handleDeleteRecord(r.id)} className="text-red-500 hover:text-red-700">
                        <XMarkIcon className="w-5 h-5" />
                      </button>
                    </div>
                    <p className="text-xs text-gray-400 mt-2">Last updated: {new Date(r.updated_at).toLocaleString()}</p>
                  </div>
                ))
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}