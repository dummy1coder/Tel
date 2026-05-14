import { useState, useEffect } from "react";
import axios from "axios";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const SystemSettings = () => {
  const [settings, setSettings] = useState({
    siteName: "",
    emailNotifications: true,
    smsNotifications: false,
    allowPatientRegistration: true,
    maintenanceMode: false,
    requireEmailVerification: true,
    maxDailyAppointments: 50,
    autoApproveDoctors: false,
  });

  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [editMode, setEditMode] = useState(false);

  // Fetch settings from API
  const fetchSettings = async () => {
    try {
      const res = await axios.get("/api/admin/system-settings", {
        headers: { Authorization: `Bearer ${localStorage.getItem("auth_token")}` },
      });
      setSettings(res.data);
    } catch (err) {
      console.error(err);
      toast.error("Failed to fetch settings");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  const handleChange = (e) => {
    const { name, type, checked, value } = e.target;
    setSettings((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSave = async () => {
    setActionLoading(true);
    try {
      await axios.post("/api/admin/system-settings", settings, {
        headers: { Authorization: `Bearer ${localStorage.getItem("auth_token")}` },
      });
      toast.success("Settings saved successfully");
      setEditMode(false);
      fetchSettings(); // refresh settings after save
    } catch (err) {
      console.error(err);
      toast.error("Failed to save settings");
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) return <p className="p-6 text-center">Loading settings...</p>;

  return (
    <div className="p-6 bg-gray-100 min-h-[calc(100vh-64px)]">
      <h1 className="text-3xl font-bold mb-6">System Settings</h1>

      <div className="bg-white p-6 rounded shadow max-w-xl space-y-4">
        {/* Display Mode */}
        {!editMode && (
          <div className="space-y-3">
            <p><strong>Site Name:</strong> {settings.siteName}</p>
            <p><strong>Email Notifications:</strong> {settings.emailNotifications ? "Enabled" : "Disabled"}</p>
            <p><strong>SMS Notifications:</strong> {settings.smsNotifications ? "Enabled" : "Disabled"}</p>
            <p><strong>Allow Patient Registration:</strong> {settings.allowPatientRegistration ? "Yes" : "No"}</p>
            <p><strong>Maintenance Mode:</strong> {settings.maintenanceMode ? "Active" : "Inactive"}</p>
            <p><strong>Require Email Verification:</strong> {settings.requireEmailVerification ? "Yes" : "No"}</p>
            <p><strong>Max Daily Appointments:</strong> {settings.maxDailyAppointments}</p>
            <p><strong>Auto Approve Doctors:</strong> {settings.autoApproveDoctors ? "Yes" : "No"}</p>

            <button
              onClick={() => setEditMode(true)}
              className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
            >
              Update Settings
            </button>
          </div>
        )}

        {/* Edit Mode */}
        {editMode && (
          <div className="space-y-4">
            <div>
              <label className="block font-semibold mb-1">Site Name</label>
              <input
                type="text"
                name="siteName"
                value={settings.siteName}
                onChange={handleChange}
                className="w-full border px-3 py-2 rounded"
              />
            </div>

            <div className="flex flex-col gap-2">
              <label className="font-semibold">Notifications</label>
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  name="emailNotifications"
                  checked={settings.emailNotifications}
                  onChange={handleChange}
                />
                <span>Email Notifications</span>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  name="smsNotifications"
                  checked={settings.smsNotifications}
                  onChange={handleChange}
                />
                <span>SMS Notifications</span>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <label className="font-semibold">User & System Options</label>
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  name="allowPatientRegistration"
                  checked={settings.allowPatientRegistration}
                  onChange={handleChange}
                />
                <span>Allow Patient Registration</span>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  name="maintenanceMode"
                  checked={settings.maintenanceMode}
                  onChange={handleChange}
                />
                <span>Maintenance Mode</span>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  name="requireEmailVerification"
                  checked={settings.requireEmailVerification}
                  onChange={handleChange}
                />
                <span>Require Email Verification</span>
              </div>
              <div className="flex items-center gap-2">
                <label>Max Daily Appointments:</label>
                <input
                  type="number"
                  name="maxDailyAppointments"
                  value={settings.maxDailyAppointments}
                  onChange={handleChange}
                  className="border px-2 py-1 rounded w-24"
                  min={1}
                />
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  name="autoApproveDoctors"
                  checked={settings.autoApproveDoctors}
                  onChange={handleChange}
                />
                <span>Auto Approve Doctors</span>
              </div>
            </div>

            <div className="flex gap-2">
              <button
                onClick={handleSave}
                disabled={actionLoading}
                className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
              >
                {actionLoading ? "Saving..." : "Save"}
              </button>
              <button
                onClick={() => setEditMode(false)}
                className="bg-gray-400 text-white px-4 py-2 rounded hover:bg-gray-500"
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Toast Container */}
      <ToastContainer position="top-right" autoClose={3000} hideProgressBar />
    </div>
  );
};

export default SystemSettings;
