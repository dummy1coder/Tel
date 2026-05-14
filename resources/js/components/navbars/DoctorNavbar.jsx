import { useState } from "react";
import {
  BellIcon,
  MagnifyingGlassIcon,
  ChevronDownIcon,
} from "@heroicons/react/24/outline";

const Topbar = ({
  doctorName = "Doctor",

  onLogout = () => {
    console.log("Fallback logout used");
    localStorage.clear();
    window.location.href = "/login";
  },

  onProfile = () => {
    window.location.href = "/doctor/profile";
  },
}) => {
  const [open, setOpen] = useState(false);

  return (
    <header className="w-full bg-blue-600 text-white px-6 py-4 shadow relative">
      <div className="flex items-center justify-between max-w-7xl mx-auto">

        <div className="flex items-center gap-3">
          <img
            src="https://ui-avatars.com/api/?name=TeleMed&background=fff&color=2563eb"
            className="w-10 h-10 rounded-full"
          />
          <span className="font-bold text-xl">TeleMed</span>
        </div>

        <div className="flex-1 mx-6">
          <div className="flex items-center bg-white rounded-full px-4 py-2">
            <MagnifyingGlassIcon className="w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search"
              className="bg-transparent outline-none w-full ml-2 text-gray-700"
            />
          </div>
        </div>

        <div className="flex items-center gap-4 relative">
          <button className="relative p-2 hover:bg-blue-500 rounded-full">
            <BellIcon className="w-6 h-6" />
          </button>

          <div className="relative">
            <button
              onClick={() => setOpen(!open)}
              className="flex items-center gap-2 px-2 py-1 hover:bg-blue-500 rounded-full"
            >
              <img
                src={`https://ui-avatars.com/api/?name=${doctorName}`}
                className="w-9 h-9 rounded-full"
              />
              <span>{doctorName}</span>
              <ChevronDownIcon className="w-4 h-4" />
            </button>

            {open && (
              <div className="absolute right-0 mt-2 w-44 bg-white text-gray-700 rounded-xl shadow z-50">
                <button
                  onClick={() => {
                    setOpen(false);
                    onProfile();
                  }}
                  className="w-full text-left px-4 py-3 hover:bg-gray-100"
                >
                  Profile
                </button>

                <button
                  onClick={() => {
                    console.log("Topbar logout pressed");
                    onLogout();
                  }}
                  className="w-full text-left px-4 py-3 text-red-600 hover:bg-red-50"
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

export default Topbar;
