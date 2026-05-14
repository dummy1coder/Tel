const HealthReminders = ({ reminders }) => {

  const statusColors = {
    pending: "bg-red-100 text-red-700",
    upcoming: "bg-yellow-100 text-yellow-700",
    info: "bg-blue-100 text-blue-700",
  };

  return (
    <div className="bg-white rounded-xl p-5 shadow-sm">
      <h3 className="text-lg font-semibold mb-4">
        Health Reminders
      </h3>

      <ul className="space-y-3">
        {reminders.map((r, idx) => (
          <li key={idx} className="border p-3 rounded-lg">
            <p className="font-medium">{r.title}</p>
            <p className="text-sm text-gray-500">{r.message}</p>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default HealthReminders;
