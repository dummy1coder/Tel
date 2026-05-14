import { useEffect, useState } from "react";
import axios from "axios";

// Axios instance with auth token
const api = axios.create({
  baseURL: "http://127.0.0.1:8000/api",
  headers: {
    Accept: "application/json",
  },
});

// Attach token from localStorage
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("auth_token"); // make sure admin token is stored here
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(null);
  const [error, setError] = useState("");

  // Fetch all users (doctors + patients)
  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const res = await api.get("/admin/users"); // endpoint in AdminController
        setUsers(Array.isArray(res.data.users) ? res.data.users : []);
      } catch (err) {
        console.error("Failed to fetch users:", err);
        setError("Failed to fetch users. Make sure you are logged in as admin.");
      } finally {
        setLoading(false);
      }
    };
    fetchUsers();
  }, []);

  // Toggle user active status
  const toggleStatus = async (id, active, role) => {
  // Block super admin
  if (role === "super-admin") {
    alert("Super admin cannot be deactivated.");
    return;
  }

  const action = active ? "deactivate" : "activate";
  const reason = prompt(`Please provide a reason to ${action} this user:`);

  if (!reason || reason.length < 5) {
    alert("Reason must be at least 5 characters.");
    return;
  }

  setActionLoading(id);

  try {
    await api.post(`/admin/users/${id}/status`, {
      active: !active,
      reason,
    });

    setUsers((prev) =>
      prev.map((u) =>
        u.id === id ? { ...u, active: !u.active } : u
      )
    );
  } catch (err) {
    console.error(err.response?.data || err);
    alert(err.response?.data?.message || "Failed to update status");
  } finally {
    setActionLoading(null);
  }
};

  if (loading) return <p className="p-6 text-center">Loading users...</p>;
  if (error) return <p className="p-6 text-center text-red-600">{error}</p>;

  return (
    <div className="p-6 bg-gray-100 min-h-[calc(100vh-64px)]">
      <h1 className="text-3xl font-bold mb-6">Manage Users</h1>

      <div className="overflow-x-auto bg-white rounded shadow">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-2 text-left">Name</th>
              <th className="px-4 py-2 text-left">Email</th>
              <th className="px-4 py-2 text-left">Role</th>
              <th className="px-4 py-2 text-left">Status</th>
              <th className="px-4 py-2 text-left">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {users.map((u) => (
              <tr key={u.id}>
                <td className="px-4 py-2">{u.full_name}</td>
                <td className="px-4 py-2">{u.email}</td>
                <td className="px-4 py-2 capitalize">{u.role}</td>
                <td className="px-4 py-2">
                  <span
                    className={`px-2 py-1 rounded text-sm ${
                      u.active ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
                    }`}
                  >
                    {u.active ? "Active" : "Inactive"}
                  </span>
                </td>
                <td className="px-4 py-2">
                  <button
                    onClick={() => toggleStatus(u.id, u.active, u.role)}
                    disabled={actionLoading === u.id}
                    className={`px-3 py-1 rounded ${
                      u.active
                        ? "bg-red-600 text-white hover:bg-red-700"
                        : "bg-green-600 text-white hover:bg-green-700"
                    }`}
                  >
                    {u.active ? "Deactivate" : "Activate"}
                  </button>
                </td>
              </tr>
            ))}
            {users.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-2 text-center">
                  No users found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminUsers;
