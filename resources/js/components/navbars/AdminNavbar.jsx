import { useNavigate } from "react-router-dom";

const AdminNavbar = () => {
  const navigate = useNavigate();

  const logout = () => {
    localStorage.clear();
    navigate("/");
  };

  return (
    <nav className="h-16 bg-gray-900 text-white flex items-center px-6 justify-between">
      <h1 className="font-bold">Admin Panel</h1>
      <button onClick={logout} className="text-sm bg-red-600 px-3 py-1 rounded">
        Logout
      </button>
    </nav>
  );
};

export default AdminNavbar;
