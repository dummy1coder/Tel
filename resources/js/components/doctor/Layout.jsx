import React from "react";
import DoctorSidebar from "./Sidebar";
import Topbar from "../navbars/DoctorNavbar";

const DoctorLayout = ({ children, doctor, onLogout, onProfile }) => {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Topbar*/}
      <Topbar
        doctorName={doctor?.full_name}
        onLogout={onLogout}
        onProfile={onProfile}
      />

      <div className="flex flex-1">
        <DoctorSidebar isApproved={doctor?.is_approved} />

        <div className="flex-1 p-6">{children}</div>
      </div>
    </div>
  );
};

export default DoctorLayout;
