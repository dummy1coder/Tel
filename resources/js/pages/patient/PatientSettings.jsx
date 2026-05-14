import { useState } from "react";
import axios from "axios";

const PatientSettings = () => {
  const [passwords, setPasswords] = useState({
    current_password: "",
    new_password: "",
    confirm_password: "",
  });
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setPasswords({ ...passwords, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSuccess("");
    setError("");

    if (passwords.new_password !== passwords.confirm_password) {
      setError("New password and confirm password do not match");
      return;
    }

    try {
      const user = JSON.parse(localStorage.getItem("user"));
      await axios.post(
        "/api/patient/change-password",
        {
          current_password: passwords.current_password,
          new_password: passwords.new_password,
        },
        {
          headers: { Authorization: `Bearer ${user?.token}` },
        }
      );
      setSuccess("Password changed successfully!");
      setPasswords({
        current_password: "",
        new_password: "",
        confirm_password: "",
      });
    } catch (err) {
      setError(err.response?.data?.message || "Password change failed");
    }
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Settings</h1>

      {success && <p className="text-green-600 mb-4">{success}</p>}
      {error && <p className="text-red-600 mb-4">{error}</p>}

      <form onSubmit={handleSubmit} className="space-y-4 max-w-md">
        <div>
          <label className="block text-sm font-medium text-gray-700">
            Current Password
          </label>
          <input
            type="password"
            name="current_password"
            value={passwords.current_password}
            onChange={handleChange}
            className="mt-1 w-full p-2 border rounded"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">
            New Password
          </label>
          <input
            type="password"
            name="new_password"
            value={passwords.new_password}
            onChange={handleChange}
            className="mt-1 w-full p-2 border rounded"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">
            Confirm New Password
          </label>
          <input
            type="password"
            name="confirm_password"
            value={passwords.confirm_password}
            onChange={handleChange}
            className="mt-1 w-full p-2 border rounded"
            required
          />
        </div>

        <button className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">
          Change Password
        </button>
      </form>
    </div>
  );
};

export default PatientSettings;
