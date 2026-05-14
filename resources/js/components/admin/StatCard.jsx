const StatCard = ({
  title,
  value,
  icon,
  bgColor = "bg-white",
  iconBg = "bg-gray-100",
  textColor = "text-gray-900",
}) => {
  return (
    <div
      className={`${bgColor} p-8 rounded-2xl shadow-md hover:shadow-lg transition`}
    >
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium opacity-90">{title}</p>
          <h2 className={`text-4xl font-bold mt-2 ${textColor}`}>
            {value}
          </h2>
        </div>

        <div
          className={`w-14 h-14 rounded-full flex items-center justify-center text-3xl ${iconBg}`}
        >
          {icon}
        </div>
      </div>
    </div>
  );
};

export default StatCard;
