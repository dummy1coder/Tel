import { Link, useLocation } from "react-router-dom";

const Navbar = () => {
  const location = useLocation();

  const isActive = (path) =>
    location.pathname === path
      ? "text-blue-200"
      : "text-white hover:text-blue-100";

  return (
    <nav className="bg-blue-700 shadow-md">
      <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
        
        <Link
          to="/"
          className="text-xl font-bold text-white hover:text-blue-100"
        >
          TeleMed
        </Link>

        <div className="space-x-4 flex items-center">
          <Link to="/login" className={isActive("/login")}>
            Login
          </Link>

          <Link
            to="/register"
            className="bg-white text-blue-700 px-4 py-2 rounded-lg font-semibold hover:bg-blue-50 transition"
          >
            Register
          </Link>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
