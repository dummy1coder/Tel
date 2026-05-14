import React from "react";
import PublicNavbar from "../components/navbars/PublicNavbar";
import { Outlet } from "react-router-dom";


const AuthLayout = () => {
  return (
    <div className="h-screen bg-gray-50 flex flex-col overflow-hidden">
      
      <PublicNavbar />

      <div className="flex-1 flex items-center justify-center p-4">
        <div className="w-full max-w-sm">
          <Outlet />
        </div>
      </div>

    </div>
  );
};



export default AuthLayout;