const DoctorApprovalModal = ({ doctor, onClose }) => {
  if (!doctor) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white w-full max-w-lg rounded-lg shadow-lg">
        {/* Header */}
        <div className="flex justify-between items-center px-6 py-4 border-b">
          <h2 className="text-xl font-bold text-blue-900">
            Doctor Approval
          </h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-red-500 text-xl"
          >
            ✕
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-3 text-sm">
          <p><strong>Name:</strong> {doctor.name}</p>
          <p><strong>Email:</strong> {doctor.email}</p>
          <p><strong>Specialization:</strong> {doctor.specialization}</p>
          <p><strong>License Number:</strong> {doctor.license}</p>
          <p><strong>Experience:</strong> {doctor.experience} years</p>
          <p>
            <strong>Status:</strong>{" "}
            <span className="text-yellow-600 font-semibold">
              Pending Approval
            </span>
          </p>
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-3 px-6 py-4 border-t">
          <button
            className="px-4 py-2 rounded bg-red-100 text-red-700 hover:bg-red-200"
            onClick={() => {
              alert("Doctor Rejected");
              onClose();
            }}
          >
            Reject
          </button>

          <button
            className="px-4 py-2 rounded bg-blue-600 text-white hover:bg-blue-700"
            onClick={() => {
              alert("Doctor Approved");
              onClose();
            }}
          >
            Approve
          </button>
        </div>
      </div>
    </div>
  );
};

export default DoctorApprovalModal;
