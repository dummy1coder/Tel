import { Link } from "react-router-dom";

const Navbar = () => (
  <nav className="bg-white shadow">
    <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
      
      <Link
        to="/"
        className="text-xl font-bold text-blue-600 hover:text-blue-700"
      >
        TeleMed
      </Link>

      <div className="space-x-4">
        <Link
          to="/login"
          className="text-gray-700 hover:text-blue-600"
        >
          Login
        </Link>

        <Link
          to="/register"
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
        >
          Register
        </Link>
      </div>
    </div>
  </nav>
);

export default Navbar;
