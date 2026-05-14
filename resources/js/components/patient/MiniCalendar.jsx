import Calendar from "react-calendar";
import "react-calendar/dist/Calendar.css";

const MiniCalendar = ({ appointments }) => {

  const tileClassName = ({ date }) => {
    const formatted = date.toISOString().slice(0, 10);

    return appointments?.includes(formatted)
      ? "bg-blue-100 text-blue-700 rounded-lg"
      : null;
  };

  return (
    <div className="bg-white rounded-xl p-5 shadow-sm">
      <h3 className="text-lg font-semibold mb-4">
        Appointment Calendar
      </h3>

      <Calendar tileClassName={tileClassName} />
    </div>
  );
};

export default MiniCalendar;
