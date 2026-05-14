import React from "react";

const PendingApprovalPage = () => {

  const handleLogout = () => {
    localStorage.removeItem("authToken"); 
    window.location.href = "/login";
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 text-gray-800 p-6">
      <div className="bg-white shadow rounded-lg p-10 max-w-lg text-center">
        <h1 className="text-3xl font-bold mb-4">Account Pending Approval</h1>
        <p className="mb-6">
          Thank you for registering as a doctor. Your account is currently under review by our admin team.  
          You will receive an email notification once your account is approved.
        </p>
        <p className="mb-6 text-sm text-gray-600">
          If you need assistance, please contact support at <span className="font-semibold">support@telemed.com</span>
        </p>

        <button
          onClick={handleLogout}
          className="bg-blue-600 text-white py-2 px-6 rounded hover:bg-blue-700"
        >
          Logout
        </button>
      </div>
    </div>
  );
};

export default PendingApprovalPage;
