import React, { useEffect, useState } from "react";

const DoctorSettings = () => {
  const [doctor, setDoctor] = useState({
    full_name: "",
    email: "",
    specialization: "",
  });
  const [loading, setLoading] = useState(true);

  // Change password state
  const [passwordData, setPasswordData] = useState({
    current_password: "",
    new_password: "",
    new_password_confirmation: "",
  });

  const [profileMessage, setProfileMessage] = useState("");
  const [passwordMessage, setPasswordMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    const fetchDoctor = async () => {
      const user = JSON.parse(localStorage.getItem("user"));
      if (!user) return;

      const res = await fetch("/api/doctor/profile", {
        headers: { Authorization: `Bearer ${localStorage.getItem("auth_token")}` }
      });
      const data = await res.json();

      setDoctor({
        full_name: data.doctor.full_name || "",
        email: data.doctor.email || "",
        specialization: data.doctor.specialization || "",
      });
      setLoading(false);
    };

    fetchDoctor();
  }, []);

  const handleProfileChange = (e) => {
    setDoctor({ ...doctor, [e.target.name]: e.target.value });
  };

  const handlePasswordChange = (e) => {
    setPasswordData({ ...passwordData, [e.target.name]: e.target.value });
  };

  const updateProfile = async (e) => {
    e.preventDefault();
    setProfileMessage("");
    setErrorMessage("");

    try {
      const user = JSON.parse(localStorage.getItem("user"));
      const res = await fetch("/api/doctor/profile", {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${localStorage.getItem("auth_token")}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(doctor),
      });

      const data = await res.json();

      if (res.ok) {
        setProfileMessage(data.message || "Profile updated successfully");
      } else {
        setErrorMessage(data.errors ? JSON.stringify(data.errors) : data.message);
      }
    } catch (err) {
      setErrorMessage("An error occurred while updating profile.");
    }
  };

  const changePassword = async (e) => {
    e.preventDefault();
    setPasswordMessage("");
    setErrorMessage("");

    try {
      const user = JSON.parse(localStorage.getItem("user"));
      const res = await fetch("/api/doctor/change-password", {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${localStorage.getItem("auth_token")}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(passwordData),
      });

      const data = await res.json();

      if (res.ok) {
        setPasswordMessage(data.message || "Password updated successfully");
        setPasswordData({
          current_password: "",
          new_password: "",
          new_password_confirmation: "",
        });
      } else {
        setErrorMessage(data.error || JSON.stringify(data.errors));
      }
    } catch (err) {
      setErrorMessage("An error occurred while changing password.");
    }
  };

  if (loading)
    return <p className="p-6 text-gray-500 text-center">Loading...</p>;

  return (
    <div className="p-6 min-h-screen bg-gray-50">
      <h2 className="text-2xl font-semibold mb-6">Settings</h2>

      {/* Profile Update */}
      <div className="bg-white p-6 rounded-xl shadow-md mb-6">
        <h3 className="text-lg font-semibold mb-4">Update Profile</h3>
        {profileMessage && (
          <p className="text-green-600 mb-3">{profileMessage}</p>
        )}
        <form onSubmit={updateProfile} className="space-y-4">
          <div>
            <label className="block text-gray-700 mb-1">Full Name</label>
            <input
              type="text"
              name="full_name"
              value={doctor.full_name}
              onChange={handleProfileChange}
              className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring"
            />
          </div>
          <div>
            <label className="block text-gray-700 mb-1">Email</label>
            <input
              type="email"
              name="email"
              value={doctor.email}
              onChange={handleProfileChange}
              className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring"
            />
          </div>
          <div>
            <label className="block text-gray-700 mb-1">Specialization</label>
            <input
              type="text"
              name="specialization"
              value={doctor.specialization}
              onChange={handleProfileChange}
              className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
          >
            Update Profile
          </button>
        </form>
      </div>

      {/* Change Password */}
      <div className="bg-white p-6 rounded-xl shadow-md">
        <h3 className="text-lg font-semibold mb-4">Change Password</h3>
        {passwordMessage && (
          <p className="text-green-600 mb-3">{passwordMessage}</p>
        )}
        <form onSubmit={changePassword} className="space-y-4">
          <div>
            <label className="block text-gray-700 mb-1">Current Password</label>
            <input
              type="password"
              name="current_password"
              value={passwordData.current_password}
              onChange={handlePasswordChange}
              className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring"
            />
          </div>
          <div>
            <label className="block text-gray-700 mb-1">New Password</label>
            <input
              type="password"
              name="new_password"
              value={passwordData.new_password}
              onChange={handlePasswordChange}
              className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring"
            />
          </div>
          <div>
            <label className="block text-gray-700 mb-1">Confirm New Password</label>
            <input
              type="password"
              name="new_password_confirmation"
              value={passwordData.new_password_confirmation}
              onChange={handlePasswordChange}
              className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
          >
            Change Password
          </button>
        </form>
      </div>

      {/* Error Message */}
      {errorMessage && (
        <p className="text-red-600 mt-4">{errorMessage}</p>
      )}
    </div>
  );
};

export default DoctorSettings;
