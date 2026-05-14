const PendingApproval = () => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="bg-white p-8 rounded-2xl shadow max-w-md text-center">
        <h1 className="text-xl font-bold text-gray-800 mb-2">
          Account Pending Approval
        </h1>
        <p className="text-gray-600">
          Your doctor account is awaiting admin approval.
          You will be notified once approved.
        </p>
      </div>
    </div>
  );
};

export default PendingApproval;