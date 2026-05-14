import { useState, useEffect, useRef } from "react";
import { useParams } from "react-router-dom";
import echo from "../../utils/echo";

export default function DoctorMessages() {
  const { patientId } = useParams();

  const [patients, setPatients] = useState([]);
  const [messages, setMessages] = useState([]);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [newMessage, setNewMessage] = useState("");
  const [loadingMessages, setLoadingMessages] = useState(false);

  const chatEndRef = useRef(null);
  const doctor = JSON.parse(localStorage.getItem("user") || "{}");
  const token = localStorage.getItem("auth_token");

  /* FETCH PATIENTS */
  useEffect(() => {
    if (!token) return;

    fetch("/api/doctor/messages", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((data) => {
        const list = Array.isArray(data) ? data : [];
        setPatients(list);

        // AUTO SELECT PATIENT FROM URL
        if (patientId) {
          const found = list.find((p) => p.id === parseInt(patientId));
          if (found) setSelectedPatient(found);
        }
      })
      .catch(console.error);
  }, [token, patientId]);

  /* FETCH MESSAGES */
  useEffect(() => {
    if (!selectedPatient?.id || !token) return;

    setLoadingMessages(true);

    fetch(`/api/doctor/messages/conversation/${selectedPatient.id}`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((data) => setMessages(data))
      .catch(console.error)
      .finally(() => setLoadingMessages(false));
  }, [selectedPatient, token]);

  /* AUTO SCROLL */
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  /* SEND MESSAGE */
  const handleSend = async () => {
    if (!selectedPatient?.id || !newMessage.trim()) return;

    try {
      const res = await fetch(`/api/doctor/messages/${selectedPatient.id}`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ content: newMessage }),
      });

      const data = await res.json();
      setMessages((prev) => [...prev, data.message || data]);
      setNewMessage("");
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="flex gap-4 p-4 min-h-screen bg-gray-50">
      {/* Sidebar */}
      <div className="w-1/3 bg-white p-3 rounded shadow">
        {patients.map((p) => (
          <div
            key={p.id}
            onClick={() => setSelectedPatient(p)}
            className={`p-2 cursor-pointer rounded ${
              selectedPatient?.id === p.id
                ? "bg-blue-200"
                : "hover:bg-blue-100"
            }`}
          >
            {p.full_name}
          </div>
        ))}
      </div>

      {/* Chat */}
      <div className="flex-1 bg-white p-4 rounded shadow flex flex-col">
        {selectedPatient ? (
          <>
            <h3 className="font-semibold mb-3">
              Chat with {selectedPatient.full_name}
            </h3>

            <div className="flex-1 overflow-y-auto space-y-2">
              {loadingMessages ? (
                <p>Loading...</p>
              ) : messages.length ? (
                messages.map((m) => (
                  <div
                    key={m.id}
                    className={`p-2 rounded max-w-[70%] ${
                      m.sender_id === doctor.id
                        ? "bg-blue-600 text-white ml-auto"
                        : "bg-gray-200"
                    }`}
                  >
                    {m.content}
                  </div>
                ))
              ) : (
                <p className="text-gray-400">No messages</p>
              )}
              <div ref={chatEndRef} />
            </div>

            {/* INPUT */}
            <div className="mt-3 flex gap-2">
              <input
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                placeholder="Type message..."
                className="flex-1 border p-2 rounded"
              />
              <button
                onClick={handleSend}
                className="bg-blue-600 text-white px-4 rounded"
              >
                Send
              </button>
            </div>
          </>
        ) : (
          <p>Select a patient</p>
        )}
      </div>
    </div>
  );
}