import { useState } from "react";
import { BellIcon, MagnifyingGlassIcon, ChevronDownIcon } from "@heroicons/react/24/outline";
import { useNavigate } from "react-router-dom";

const PatientNavbar = ({ patientName }) => {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.clear();
    navigate("/login", { replace: true });
  };

  const handleProfile = () => {
    navigate("/patient/profile");
  };

  const name = patientName || JSON.parse(localStorage.getItem("user"))?.full_name || "Patient";

  return (
    <header className="w-full bg-blue-600 text-white px-6 py-4 shadow relative">
      <div className="flex items-center justify-between max-w-7xl mx-auto">
        <div className="flex items-center gap-3">
          <img
            src="https://ui-avatars.com/api/?name=TeleMed&background=fff&color=2563eb"
            alt="TeleMed Logo"
            className="w-10 h-10 rounded-full object-cover"
          />
          <span className="font-bold text-xl">TeleMed</span>
        </div>

        <div className="flex-1 mx-6">
          <div className="flex items-center bg-white rounded-full px-4 py-2 text-gray-700 w-full max-w-md mx-auto">
            <MagnifyingGlassIcon className="w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search"
              className="bg-transparent outline-none text-sm w-full ml-2 text-gray-700"
            />
          </div>
        </div>

        {/* Right: Notifications + Profile */}
        <div className="flex items-center gap-4 relative">
          {/* <button className="relative p-2 rounded-full hover:bg-blue-500 transition">
            <BellIcon className="w-6 h-6 text-white" />
            <span className="absolute -top-1 -right-1 w-2 h-2 bg-red-500 rounded-full" />
          </button> */}

          <div className="relative">
            <button
              onClick={() => setOpen(!open)}
              className="flex items-center gap-2 px-2 py-1 rounded-full hover:bg-blue-500 transition"
            >
              <img
                src={`https://ui-avatars.com/api/?name=${name}&background=fff&color=2563eb`}
                alt="Patient Avatar"
                className="w-9 h-9 rounded-full border"
              />
              <span className="hidden sm:block">{name}</span>
              <ChevronDownIcon className="w-4 h-4 text-white" />
            </button>

            {open && (
              <div className="absolute right-0 mt-2 w-44 bg-white text-gray-700 rounded-xl shadow-lg border z-50">
                <button
                  onClick={() => {
                    setOpen(false);
                    handleProfile();
                  }}
                  className="w-full text-left px-4 py-3 text-sm hover:bg-gray-100 rounded-t-xl"
                >
                  Profile
                </button>
                <button
                  onClick={() => {
                    setOpen(false);
                    handleLogout();
                  }}
                  className="w-full text-left px-4 py-3 text-sm text-red-600 hover:bg-red-50 rounded-b-xl"
                >
                  Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default PatientNavbar;
