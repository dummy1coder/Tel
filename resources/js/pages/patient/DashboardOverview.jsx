const DashboardOverview = ({ stats = {} }) => {
  const cards = [
    {
      title: "Appointments",
      value: stats.total_appointments ?? 0,
    },
    {
      title: "Upcoming",
      value: stats.upcoming ?? 0,
    },
    {
      title: "Completed",
      value: stats.completed ?? 0,
    },
    {
      title: "Messages",
      value: stats.messages ?? 0,
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
      {cards.map((item) => (
        <div
          key={item.title}
          className="rounded-xl p-5 border bg-white shadow-sm"
        >
          <p className="text-sm text-gray-600">{item.title}</p>
          <h3 className="text-xl font-semibold">{item.value}</h3>
        </div>
      ))}
    </div>
  );
};

export default DashboardOverview;