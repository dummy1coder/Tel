import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";

const AppointmentChart = ({ chart }) => {
  // Ensure chart is always an array to avoid Recharts errors
  const safeData = Array.isArray(chart) ? chart : [];

  return (
    <div className="bg-white rounded-xl p-5 shadow-sm">
      <h3 className="text-lg font-semibold mb-4">Appointments Overview</h3>

      <ResponsiveContainer width="100%" height={250}>
        <LineChart data={safeData}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis
            dataKey="month"
            tick={{ fontSize: 12, fill: "#4B5563" }}
            axisLine={{ stroke: "#CBD5E1" }}
            tickLine={false}
          />
          <YAxis
            tick={{ fontSize: 12, fill: "#4B5563" }}
            axisLine={{ stroke: "#CBD5E1" }}
            tickLine={false}
            allowDecimals={false}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "#F9FAFB",
              borderRadius: "8px",
              border: "1px solid #E5E7EB",
              fontSize: 12,
            }}
          />
          <Line
            type="monotone"
            dataKey="count"
            stroke="#2563EB"
            strokeWidth={3}
            dot={{ r: 4 }}
            activeDot={{ r: 6 }}
          />
        </LineChart>
      </ResponsiveContainer>

      {safeData.length === 0 && (
        <p className="text-sm text-gray-500 mt-2">No appointment data available.</p>
      )}
    </div>
  );
};

export default AppointmentChart;