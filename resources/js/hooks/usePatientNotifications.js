import { useEffect, useState } from "react";

const usePatientNotifications = () => {
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    const fetchNotifications = () => {
      const user = JSON.parse(localStorage.getItem("user"));
      if (!user?.token) return;

      fetch("/api/patient/notifications", {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("auth_token")}`,
          Accept: "application/json",
        },
      })
        .then((res) => res.json())
        .then((data) => {
          setNotifications(data.notifications || []);
        })
        .catch((err) => {
          console.error("Notification error:", err);
        });
    };

    // Fetch immediately
    fetchNotifications();

    // Poll every 10 seconds
    const interval = setInterval(fetchNotifications, 10000);

    return () => clearInterval(interval);
  }, []);

  return notifications;
};

export default usePatientNotifications;
