import { useEffect, useState } from "react";
import axios from "axios";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const Admin = () => {
  const [admins, setAdmins] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newAdmin, setNewAdmin] = useState({
    full_name: "",
    email: "",
    password: "",
    password_confirmation: "",
  });
  const [actionLoading, setActionLoading] = useState(false);

  const token = localStorage.getItem("auth_token"); 
  if (!token) {
    window.location.href = "/login"; 
  }

  // Axios instance with Bearer token
  const api = axios.create({
    baseURL: "/api",
    headers: { Authorization: `Bearer ${token}` },
  });

  // ------------------ FETCH ADMINS ------------------
  const fetchAdmins = async () => {
    try {
      setLoading(true);
      const res = await api.get("/admin/admins");
      setAdmins(res.data.admins || []);
    } catch (err) {
      console.error("Fetch admins error:", err.toJSON());
      if (err.response && (err.response.status === 401 || err.response.status === 403)) {
        toast.error("Unauthorized. Please login again.");
        localStorage.removeItem("auth_token");
        window.location.href = "/login";
      } else {
        toast.error("Failed to fetch admins");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdmins();
  }, []);

  // ------------------ CREATE ADMIN ------------------
  const handleCreateAdmin = async (e) => {
    e.preventDefault();

    if (newAdmin.password !== newAdmin.password_confirmation) {
      toast.error("Passwords do not match");
      return;
    }

    setActionLoading(true);
    try {
      const res = await api.post("/admin/create-admin", newAdmin);
      // Add newly created admin to state
      if (res.data?.message === "Admin created") {
        setAdmins((prev) => [...prev, { ...newAdmin, id: Date.now() }]);
        setNewAdmin({ full_name: "", email: "", password: "", password_confirmation: "" });
        toast.success("Admin created successfully");
      }
    } catch (err) {
      console.error("Create admin error:", err.toJSON());
      if (err.response && err.response.status === 422) {
        const messages = Object.values(err.response.data.errors).flat().join("\n");
        toast.error(messages);
      } else if (err.response && err.response.status === 403) {
        toast.error("Forbidden: Only super-admin can create admins");
      } else {
        toast.error("Failed to create admin");
      }
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) return <p className="p-6 text-center">Loading admins...</p>;

  return (
    <div className="p-6 bg-gray-50 min-h-[calc(100vh-64px)]">
      <h1 className="text-3xl font-bold mb-6 text-gray-900">Admins Management</h1>

      {/* Add New Admin Form */}
      <form onSubmit={handleCreateAdmin} className="mb-6 bg-white p-4 rounded shadow space-y-4">
        <h2 className="text-xl font-semibold">Add New Admin</h2>
        <div className="flex flex-col md:flex-row gap-4">
          <input
            type="text"
            placeholder="Full Name"
            value={newAdmin.full_name}
            onChange={(e) => setNewAdmin({ ...newAdmin, full_name: e.target.value })}
            className="border rounded px-3 py-2 flex-1"
            required
          />
          <input
            type="email"
            placeholder="Email"
            value={newAdmin.email}
            onChange={(e) => setNewAdmin({ ...newAdmin, email: e.target.value })}
            className="border rounded px-3 py-2 flex-1"
            required
          />
          <input
            type="password"
            placeholder="Password"
            value={newAdmin.password}
            onChange={(e) => setNewAdmin({ ...newAdmin, password: e.target.value })}
            className="border rounded px-3 py-2 flex-1"
            required
          />
          <input
            type="password"
            placeholder="Confirm Password"
            value={newAdmin.password_confirmation}
            onChange={(e) =>
              setNewAdmin({ ...newAdmin, password_confirmation: e.target.value })
            }
            className="border rounded px-3 py-2 flex-1"
            required
          />
          <button
            type="submit"
            disabled={actionLoading}
            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
          >
            {actionLoading ? "Creating..." : "Add Admin"}
          </button>
        </div>
      </form>

      {/* Admins Table */}
      <div className="overflow-x-auto bg-white rounded shadow">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-100">
            <tr>
              <th className="px-4 py-2 text-left">Name</th>
              <th className="px-4 py-2 text-left">Email</th>
              <th className="px-4 py-2 text-left">Created At</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {admins.map((admin) => (
              <tr key={admin.id}>
                <td className="px-4 py-2">{admin.full_name}</td>
                <td className="px-4 py-2">{admin.email}</td>
                <td className="px-4 py-2">
                  {new Date(admin.created_at).toLocaleString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ToastContainer position="top-right" autoClose={3000} hideProgressBar />
    </div>
  );
};

export default Admin;