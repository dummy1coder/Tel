import { useNavigate } from "react-router-dom";

const SystemSettingsCard = () => {
  const navigate = useNavigate();

  return (
    <div
      onClick={() => navigate("/admin/systemsettings")}
      className="bg-white p-6 rounded shadow hover:shadow-md cursor-pointer"
    >
      <h3 className="text-lg font-semibold mb-2">System Settings</h3>
      <p className="text-gray-600">Manage platform settings</p>
    </div>
  );
};

export default SystemSettingsCard;
