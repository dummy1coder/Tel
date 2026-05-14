import { Link } from "react-router-dom";

const UsersCard = () => {
  return (
    <div className="bg-white p-6 rounded shadow">
      <h2 className="text-xl font-semibold mb-2">Users</h2>
      <p className="text-gray-600 mb-4">Manage patients and doctors.</p>
      <Link
        to="/admin/users"
        className="text-blue-600 font-semibold"
      >
        Manage Users →
      </Link>
    </div>
  );
};

export default UsersCard;
